/**
 * Cross-tab coordination & write lock for İz (Phase 06).
 * Combines:
 * 1. Web Locks API (`navigator.locks`) when available for strict mutual exclusion.
 * 2. `localStorage` lease with TTL fallback for synchronous `isCrossTabRestoreLocked()` checks.
 * 3. `BroadcastChannel` (with `storage` event fallback) to notify open tabs on restore/update events.
 */

const LOCK_NAME = 'iz-db-restore-lock';
const LEASE_KEY = 'iz-restore-lock-lease-v1';
const LEASE_TTL_MS = 45_000;
const CHANNEL_NAME = 'iz-app-sync-v1';
const TAB_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export type CrossTabEvent =
  | { type: 'restore-started'; tabId: string; ts: number }
  | { type: 'restore-finished'; tabId: string; ts: number }
  | { type: 'restore-aborted'; tabId: string; ts: number }
  | { type: 'sw-update-activating'; tabId: string; ts: number };

let localRestoreLock = false;

interface LeasePayload {
  tabId: string;
  expiresAt: number;
}

function readLease(): LeasePayload | null {
  try {
    const raw = window.localStorage.getItem(LEASE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LeasePayload>;
    if (
      typeof parsed.tabId === 'string' &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now()
    ) {
      return { tabId: parsed.tabId, expiresAt: parsed.expiresAt };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLease(): void {
  try {
    const payload: LeasePayload = {
      tabId: TAB_ID,
      expiresAt: Date.now() + LEASE_TTL_MS,
    };
    window.localStorage.setItem(LEASE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage restriction in private contexts
  }
}

function clearLease(): void {
  try {
    const existing = readLease();
    if (!existing || existing.tabId === TAB_ID) {
      window.localStorage.removeItem(LEASE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function broadcastCrossTabEvent(type: CrossTabEvent['type']): void {
  const payload: CrossTabEvent = { type, tabId: TAB_ID, ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }
  try {
    window.localStorage.setItem('iz-last-sync-event', JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

/**
 * Synchronous check usable by UI handlers and repository guards across all tabs.
 */
export function isCrossTabRestoreLocked(): boolean {
  if (localRestoreLock) return true;
  const lease = readLease();
  return lease !== null;
}

/**
 * Acquires a cross-tab exclusive restore lock before executing `fn`.
 * Rejects immediately if another tab or operation is already restoring.
 */
export async function withCrossTabRestoreLock<T>(fn: () => Promise<T>): Promise<T> {
  if (localRestoreLock) {
    throw new Error('Başka bir geri yükleme işlemi zaten devam ediyor.');
  }

  const existingLease = readLease();
  if (existingLease && existingLease.tabId !== TAB_ID) {
    throw new Error('Başka bir sekmede geri yükleme işlemi devam ediyor. Lütfen tamamlanmasını bekleyin.');
  }

  const execute = async (): Promise<T> => {
    localRestoreLock = true;
    writeLease();
    const heartbeat = window.setInterval(writeLease, 10_000);
    broadcastCrossTabEvent('restore-started');

    try {
      const result = await fn();
      broadcastCrossTabEvent('restore-finished');
      return result;
    } catch (err) {
      broadcastCrossTabEvent('restore-aborted');
      throw err;
    } finally {
      window.clearInterval(heartbeat);
      clearLease();
      localRestoreLock = false;
    }
  };

  if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
    return navigator.locks.request(LOCK_NAME, { ifAvailable: true }, async (lock) => {
      if (!lock) {
        throw new Error('Başka bir sekmede geri yükleme işlemi devam ediyor. Lütfen tamamlanmasını bekleyin.');
      }
      return execute();
    });
  }

  // Fallback when Web Locks API is unavailable: write lease + verify exclusive tab ownership
  writeLease();
  await new Promise((r) => window.setTimeout(r, 25));
  const verified = readLease();
  if (verified && verified.tabId !== TAB_ID) {
    throw new Error('Başka bir sekmede geri yükleme işlemi devam ediyor. Lütfen tamamlanmasını bekleyin.');
  }
  return execute();
}

/**
 * Subscribes to cross-tab restore & SW update events from OTHER tabs.
 */
export function subscribeToCrossTabEvents(
  onEvent: (event: CrossTabEvent) => void
): () => void {
  const handlePayload = (payload: unknown) => {
    if (!payload || typeof payload !== 'object') return;
    const ev = payload as Partial<CrossTabEvent>;
    if (!ev.type || !ev.tabId || ev.tabId === TAB_ID) return;
    onEvent(ev as CrossTabEvent);
  };

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (msg) => handlePayload(msg.data);
    }
  } catch {
    channel = null;
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === 'iz-last-sync-event' && e.newValue) {
      try {
        handlePayload(JSON.parse(e.newValue));
      } catch {
        // Ignore malformed storage payload
      }
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    if (channel) {
      channel.close();
    }
    window.removeEventListener('storage', onStorage);
  };
}
