import { izDb, CURRENT_SCHEMA_VERSION, mapStorageError } from '../db/izDatabase';
import { INITIAL_SEED_COLLECTIONS, INITIAL_SEED_ITEMS } from '../data/demoCollections';

export interface StorageSummary {
  collectionCount: number;
  itemCount: number;
  targetCount: number;
  mediaCount: number;
  /** Exact sum of local IndexedDB media Blob sizes */
  measuredMediaBytes: number;
  /** Measured JSON data size approximation (UTF-8 bytes of structured records) */
  measuredDataBytes: number;
  /** Origin-level browser estimate via StorageManager API (null if unsupported) */
  originUsageBytes: number | null;
  originQuotaBytes: number | null;
  storagePersisted: boolean | null;
  lastBackupCreatedAt: number | null;
  lastRestoreAt: number | null;
  backupReminderEnabled: boolean;
}

export interface DemoCleanupPreview {
  removableCollectionIds: string[];
  removableCollectionTitles: string[];
  removableItemIds: string[];
  protectedDemoCollectionTitles: string[];
}

const SEED_COLLECTION_MAP = new Map(INITIAL_SEED_COLLECTIONS.map((c) => [c.id, c]));
const SEED_ITEM_MAP = new Map(INITIAL_SEED_ITEMS.map((i) => [i.id, i]));

export function formatBytesTr(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export async function getStorageSummary(): Promise<StorageSummary> {
  try {
    const [collections, targets, items, itemMedia, media, meta] = await Promise.all([
      izDb.collections.toArray(),
      izDb.collectionTargets.toArray(),
      izDb.items.toArray(),
      izDb.itemMedia.toArray(),
      izDb.media.toArray(),
      izDb.meta.toArray(),
    ]);

    const measuredMediaBytes = media.reduce((sum, m) => sum + (m.blob?.size || 0), 0);
    const encoder = new TextEncoder();
    const measuredDataBytes = encoder.encode(
      JSON.stringify({ collections, targets, items, itemMedia })
    ).byteLength;

    let originUsageBytes: number | null = null;
    let originQuotaBytes: number | null = null;
    let storagePersisted: boolean | null = null;

    if (typeof navigator !== 'undefined' && navigator.storage) {
      if (typeof navigator.storage.estimate === 'function') {
        try {
          const est = await navigator.storage.estimate();
          if (typeof est.usage === 'number') originUsageBytes = est.usage;
          if (typeof est.quota === 'number') originQuotaBytes = est.quota;
        } catch {
          // Ignore estimate failures on restricted contexts
        }
      }
      if (typeof navigator.storage.persisted === 'function') {
        try {
          storagePersisted = await navigator.storage.persisted();
        } catch {
          storagePersisted = null;
        }
      }
    }

    const metaMap = new Map(meta.map((m) => [m.key, m.value]));
    const lastBackupRaw = metaMap.get('lastBackupCreatedAt');
    const lastRestoreRaw = metaMap.get('lastRestoreAt');
    const reminderRaw = metaMap.get('backupReminderEnabled');

    return {
      collectionCount: collections.length,
      itemCount: items.length,
      targetCount: targets.length,
      mediaCount: media.length,
      measuredMediaBytes,
      measuredDataBytes,
      originUsageBytes,
      originQuotaBytes,
      storagePersisted,
      lastBackupCreatedAt: typeof lastBackupRaw === 'number' ? lastBackupRaw : null,
      lastRestoreAt: typeof lastRestoreRaw === 'number' ? lastRestoreRaw : null,
      backupReminderEnabled: reminderRaw === undefined ? true : Boolean(reminderRaw),
    };
  } catch (err) {
    throw mapStorageError(err);
  }
}

export async function setBackupReminderEnabled(enabled: boolean): Promise<void> {
  try {
    await izDb.meta.put({ key: 'backupReminderEnabled', value: enabled });
  } catch (err) {
    throw mapStorageError(err);
  }
}

export async function requestPersistentStorage(): Promise<boolean | null> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return null;
  }
  try {
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}

/**
 * Inspects which seeded demo records can be safely removed without touching
 * any user-edited demo collections or personal memories added inside them.
 */
export async function inspectRemovableDemoData(): Promise<DemoCleanupPreview> {
  const [collections, items] = await Promise.all([
    izDb.collections.toArray(),
    izDb.items.toArray(),
  ]);

  const removableItemIds: string[] = [];
  const itemsByCollection = new Map<string, typeof items>();

  for (const item of items) {
    const list = itemsByCollection.get(item.collectionId) ?? [];
    list.push(item);
    itemsByCollection.set(item.collectionId, list);

    const seedItem = SEED_ITEM_MAP.get(item.id);
    if (
      seedItem &&
      item.title === seedItem.title &&
      item.date === seedItem.date &&
      item.imageAssetId === seedItem.imageAssetId &&
      !item.story &&
      !item.locationLabel &&
      !item.isFavorite &&
      item.updatedAt === seedItem.updatedAt
    ) {
      removableItemIds.push(item.id);
    }
  }

  const removableItemSet = new Set(removableItemIds);
  const removableCollectionIds: string[] = [];
  const removableCollectionTitles: string[] = [];
  const protectedDemoCollectionTitles: string[] = [];

  for (const col of collections) {
    const seedCol = SEED_COLLECTION_MAP.get(col.id);
    if (!seedCol) continue;

    const colItems = itemsByCollection.get(col.id) ?? [];
    const hasPersonalOrEditedItems = colItems.some((i) => !removableItemSet.has(i.id));
    const isUnmodifiedCollection =
      col.title === seedCol.title &&
      col.category === seedCol.category &&
      col.coverAssetId === seedCol.coverAssetId &&
      col.goalCount === seedCol.goalCount &&
      !hasPersonalOrEditedItems;

    if (isUnmodifiedCollection) {
      removableCollectionIds.push(col.id);
      removableCollectionTitles.push(col.title);
    } else {
      protectedDemoCollectionTitles.push(col.title);
    }
  }

  const removableCollectionIdSet = new Set(removableCollectionIds);
  const safeRemovableItemIds = removableItemIds.filter((itemId) => {
    const item = items.find((i) => i.id === itemId);
    return item ? removableCollectionIdSet.has(item.collectionId) : false;
  });

  return {
    removableCollectionIds,
    removableCollectionTitles,
    removableItemIds: safeRemovableItemIds,
    protectedDemoCollectionTitles,
  };
}

/**
 * Atomically removes ONLY verified unmodified demo records while preserving
 * all user collections, edited demo collections, and personal memories.
 * Keeps meta.demoSeeded = true so demos never return on refresh.
 */
export async function removeDemoDataSafely(): Promise<{
  removedCollections: number;
  removedItems: number;
}> {
  try {
    const preview = await inspectRemovableDemoData();
    if (
      preview.removableCollectionIds.length === 0 &&
      preview.removableItemIds.length === 0
    ) {
      return { removedCollections: 0, removedItems: 0 };
    }

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      izDb.itemMedia,
      izDb.meta,
      async () => {
        if (preview.removableItemIds.length > 0) {
          await izDb.itemMedia
            .where('itemId')
            .anyOf(preview.removableItemIds)
            .delete();
          await izDb.items.bulkDelete(preview.removableItemIds);
        }

        if (preview.removableCollectionIds.length > 0) {
          await izDb.collectionTargets
            .where('collectionId')
            .anyOf(preview.removableCollectionIds)
            .delete();
          await izDb.collections.bulkDelete(preview.removableCollectionIds);
        }

        await izDb.meta.put({ key: 'demoSeeded', value: true });
      }
    );

    return {
      removedCollections: preview.removableCollectionIds.length,
      removedItems: preview.removableItemIds.length,
    };
  } catch (err) {
    throw mapStorageError(err);
  }
}

/**
 * Atomically deletes ALL personal data in IndexedDB.
 * Preserves demoSeeded = true so demo collections do NOT resurrect on reload.
 */
export async function deleteAllPersonalDataAtomic(): Promise<void> {
  try {
    await izDb.transaction(
      'rw',
      [
        izDb.collections,
        izDb.collectionTargets,
        izDb.items,
        izDb.itemMedia,
        izDb.media,
        izDb.meta,
        izDb.profile,
      ],
      async () => {
        const now = Date.now();
        await Promise.all([
          izDb.collections.clear(),
          izDb.collectionTargets.clear(),
          izDb.items.clear(),
          izDb.itemMedia.clear(),
          izDb.media.clear(),
          izDb.meta.clear(),
          izDb.profile.clear(),
        ]);

        await izDb.meta.bulkPut([
          { key: 'demoSeeded', value: true },
          { key: 'schemaVersion', value: CURRENT_SCHEMA_VERSION },
          { key: 'backupReminderEnabled', value: true },
        ]);
        await izDb.profile.put({
          id: 'local-user',
          displayName: '',
          bio: '',
          avatarMediaId: null,
          onboardingCompleted: true,
          createdAt: now,
          updatedAt: now,
        });
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}
