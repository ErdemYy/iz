import { broadcastCrossTabEvent, isCrossTabRestoreLocked } from '../backup/crossTabLock';

export const APP_VERSION = '1.1.0';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export interface PwaRuntimeState {
  supported: boolean;
  isProduction: boolean;
  isStandalone: boolean;
  isIosDevice: boolean;
  isAndroidDevice: boolean;
  canInstallPrompt: boolean;
  installing: boolean;
  isOnline: boolean;
  offlineReady: boolean;
  cachedCount: number;
  expectedCount: number;
  updateAvailable: boolean;
  updating: boolean;
  cacheName: string | null;
}

type Listener = (state: PwaRuntimeState) => void;

const listeners = new Set<Listener>();
let activeRegistration: ServiceWorkerRegistration | null = null;
let waitingWorker: ServiceWorker | null = null;
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let reloadScheduled = false;

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
  const iosStandalone = Boolean(
    (window.navigator as Navigator & { standalone?: boolean }).standalone
  );
  return mq || iosStandalone;
}

function detectIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isClassicIos = /iPhone|iPad|iPod/i.test(ua);
  const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isClassicIos || isIpadOs;
}

function detectAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua);
}

let state: PwaRuntimeState = {
  supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  isProduction: import.meta.env.PROD,
  isStandalone: detectStandalone(),
  isIosDevice: detectIosDevice(),
  isAndroidDevice: detectAndroidDevice(),
  canInstallPrompt: false,
  installing: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  offlineReady: false,
  cachedCount: 0,
  expectedCount: 0,
  updateAvailable: false,
  updating: false,
  cacheName: null,
};

function setState(patch: Partial<PwaRuntimeState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) {
    listener(state);
  }
}

export function getPwaState(): PwaRuntimeState {
  return state;
}

export function subscribePwaState(listener: Listener): () => void {
  listeners.add(listener);
  listener(state);
  return () => {
    listeners.delete(listener);
  };
}

async function queryActiveSwStatus(): Promise<void> {
  if (!state.supported) return;
  const controller = navigator.serviceWorker.controller;
  if (!controller) {
    setState({ offlineReady: false, cachedCount: 0 });
    return;
  }

  try {
    const status = await new Promise<{
      offlineReady: boolean;
      cachedCount: number;
      expectedCount: number;
      cacheName: string;
    }>((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = window.setTimeout(() => reject(new Error('SW status timeout')), 3000);
      channel.port1.onmessage = (event) => {
        window.clearTimeout(timer);
        resolve(event.data);
      };
      controller.postMessage({ type: 'GET_SW_STATUS' }, [channel.port2]);
    });

    setState({
      offlineReady: Boolean(status.offlineReady),
      cachedCount: status.cachedCount ?? 0,
      expectedCount: status.expectedCount ?? 0,
      cacheName: status.cacheName ?? null,
    });
  } catch {
    // Keep conservative offlineReady = false if status could not be verified
  }
}

function trackRegistration(reg: ServiceWorkerRegistration): void {
  activeRegistration = reg;

  if (reg.waiting && navigator.serviceWorker.controller) {
    waitingWorker = reg.waiting;
    setState({ updateAvailable: true });
  }

  reg.addEventListener('updatefound', () => {
    const installing = reg.installing;
    if (!installing) return;

    installing.addEventListener('statechange', () => {
      if (installing.state === 'installed') {
        if (navigator.serviceWorker.controller) {
          // New version installed and waiting safely for user confirmation
          waitingWorker = installing;
          setState({ updateAvailable: true });
        } else {
          // First-time install completed; verify cache contents
          void queryActiveSwStatus();
        }
      }
    });
  });
}

export function initPwaManager(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('online', () => setState({ isOnline: true }));
  window.addEventListener('offline', () => setState({ isOnline: false }));

  // Capture real Chromium/Android beforeinstallprompt event without faking UI
  window.addEventListener('beforeinstallprompt', (event) => {
    const installEvent = event as BeforeInstallPromptEvent;
    if (typeof installEvent.prompt !== 'function') return;
    installEvent.preventDefault();
    deferredInstallPrompt = installEvent;
    setState({ canInstallPrompt: !detectStandalone() });
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    setState({ isStandalone: true, canInstallPrompt: false, installing: false });
  });

  const standaloneMq = window.matchMedia?.('(display-mode: standalone)');
  if (standaloneMq && typeof standaloneMq.addEventListener === 'function') {
    standaloneMq.addEventListener('change', (e) => {
      if (e.matches) {
        deferredInstallPrompt = null;
        setState({ isStandalone: true, canInstallPrompt: false });
      }
    });
  }

  if (!state.supported) return;

  // Development safety: unregister any stale Service Worker so Vite HMR never breaks
  if (!import.meta.env.PROD) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    return;
  }

  navigator.serviceWorker.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'SW_OFFLINE_READY') {
      void queryActiveSwStatus();
    }
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (state.updating && !reloadScheduled) {
      reloadScheduled = true;
      window.location.reload();
    } else {
      void queryActiveSwStatus();
    }
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        trackRegistration(reg);
        return navigator.serviceWorker.ready;
      })
      .then(() => queryActiveSwStatus())
      .catch(() => {
        // Progressive enhancement: app still runs normally
      });
  });
}

export async function checkForPwaUpdate(): Promise<'update-found' | 'up-to-date' | 'unavailable'> {
  if (!state.supported || !import.meta.env.PROD || !activeRegistration) {
    return 'unavailable';
  }
  try {
    await activeRegistration.update();
    if (activeRegistration.waiting || waitingWorker) {
      waitingWorker = activeRegistration.waiting ?? waitingWorker;
      setState({ updateAvailable: true });
      return 'update-found';
    }
    return 'up-to-date';
  } catch {
    return 'unavailable';
  }
}

/**
 * Safely activates the waiting Service Worker ONLY when no blocking user work
 * (open form, photo optimization, backup, or restore) is active.
 */
export function applySafePwaUpdate(hasActiveBlockingWork: boolean): {
  started: boolean;
  reason?: string;
} {
  if (hasActiveBlockingWork || isCrossTabRestoreLocked()) {
    return {
      started: false,
      reason: 'Devam eden form, yedekleme veya geri yükleme işlemi tamamlandıktan sonra güncellenebilir.',
    };
  }

  const target = waitingWorker ?? activeRegistration?.waiting;
  if (!target) {
    return { started: false, reason: 'Bekleyen yeni sürüm bulunamadı.' };
  }

  setState({ updating: true });
  broadcastCrossTabEvent('sw-update-activating');
  target.postMessage({ type: 'SKIP_WAITING' });
  return { started: true };
}

/**
 * Triggers the real browser PWA install prompt when `beforeinstallprompt` has been received.
 * Never fabricates a fake installation dialog when unsupported.
 */
export async function triggerPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredInstallPrompt || state.isStandalone) {
    return 'unavailable';
  }
  setState({ installing: true });
  try {
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      deferredInstallPrompt = null;
      setState({ canInstallPrompt: false, installing: false });
      return 'accepted';
    }
    setState({ installing: false });
    return 'dismissed';
  } catch {
    setState({ installing: false });
    return 'unavailable';
  }
}
