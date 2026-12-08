import Dexie, { type EntityTable } from 'dexie';
import type {
  CollectionRecord,
  CollectionTargetRecord,
  ItemMediaRecord,
  IzRecord,
  MediaBlobRecord,
  MetaRecord,
  UserProfileRecord,
} from '../types/iz';

export const CURRENT_SCHEMA_VERSION = 4;
export const MAX_RAW_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap

export class IzStorageError extends Error {
  readonly code:
    | 'QUOTA_EXCEEDED'
    | 'DB_UNAVAILABLE'
    | 'VALIDATION'
    | 'UNSUPPORTED_FORMAT'
    | 'UNKNOWN';

  constructor(
    message: string,
    code:
      | 'QUOTA_EXCEEDED'
      | 'DB_UNAVAILABLE'
      | 'VALIDATION'
      | 'UNSUPPORTED_FORMAT'
      | 'UNKNOWN' = 'UNKNOWN'
  ) {
    super(message);
    this.name = 'IzStorageError';
    this.code = code;
  }
}

export class IzDatabase extends Dexie {
  collections!: EntityTable<CollectionRecord, 'id'>;
  collectionTargets!: EntityTable<CollectionTargetRecord, 'id'>;
  items!: EntityTable<IzRecord, 'id'>;
  itemMedia!: EntityTable<ItemMediaRecord, 'id'>;
  media!: EntityTable<MediaBlobRecord, 'id'>;
  meta!: EntityTable<MetaRecord, 'key'>;
  profile!: EntityTable<UserProfileRecord, 'id'>;

  constructor(name = 'iz-local-db') {
    super(name);

    // Schema v1 (Phase 02)
    this.version(1).stores({
      collections: 'id, category, sortOrder, createdAt, updatedAt',
      items: 'id, collectionId, date, createdAt',
      media: 'id, createdAt',
      meta: 'key',
    });

    // Schema v2 (Phase 03): lossless additive migration preserving all v1 data
    this.version(2)
      .stores({
        collections: 'id, category, sortOrder, createdAt, updatedAt',
        items: 'id, collectionId, date, createdAt, isFavorite, favoriteAt',
        itemMedia: 'id, itemId, mediaId, [itemId+sortOrder], createdAt',
        media: 'id, createdAt',
        meta: 'key',
      })
      .upgrade(async (tx) => {
        const itemsTable = tx.table<IzRecord, string>('items');
        const itemMediaTable = tx.table<ItemMediaRecord, string>('itemMedia');
        const metaTable = tx.table<MetaRecord, string>('meta');

        const existingItems = await itemsTable.toArray();
        const existingLinks = await itemMediaTable.toArray();
        const linkedItemIds = new Set(existingLinks.map((l) => l.itemId));

        const linksToAdd: ItemMediaRecord[] = [];
        for (const item of existingItems) {
          await itemsTable.update(item.id, {
            story: item.story ?? '',
            locationLabel: item.locationLabel ?? '',
            isFavorite: Boolean(item.isFavorite),
            favoriteAt: item.favoriteAt ?? null,
          });

          if (!linkedItemIds.has(item.id) && item.imageAssetId) {
            linksToAdd.push({
              id: `im-${item.id}-0`,
              itemId: item.id,
              mediaId: item.imageAssetId,
              sortOrder: 0,
              createdAt: item.createdAt ?? Date.now(),
            });
          }
        }

        if (linksToAdd.length > 0) {
          await itemMediaTable.bulkPut(linksToAdd);
        }

        await metaTable.put({ key: 'schemaVersion', value: 2 });
      });

    // Schema v3 (Phase 04): lossless migration adding collectionType, templates, collectionTargets, items.targetId
    this.version(3)
      .stores({
        collections: 'id, category, collectionType, templateId, sortOrder, createdAt, updatedAt',
        collectionTargets: 'id, collectionId, [collectionId+sortOrder], templateTargetId, createdAt',
        items: 'id, collectionId, targetId, date, createdAt, isFavorite, favoriteAt',
        itemMedia: 'id, itemId, mediaId, [itemId+sortOrder], createdAt',
        media: 'id, createdAt',
        meta: 'key',
      })
      .upgrade(async (tx) => {
        const collectionsTable = tx.table<CollectionRecord, string>('collections');
        const itemsTable = tx.table<IzRecord, string>('items');
        const metaTable = tx.table<MetaRecord, string>('meta');

        const existingCollections = await collectionsTable.toArray();
        for (const col of existingCollections) {
          const derivedType =
            col.collectionType ??
            (col.goalCount !== null && col.goalCount > 0 ? 'numeric' : 'free');
          await collectionsTable.update(col.id, {
            collectionType: derivedType,
            templateId: col.templateId ?? null,
            templateVersion: col.templateVersion ?? null,
            celebratedAt: col.celebratedAt ?? null,
          });
        }

        const existingItems = await itemsTable.toArray();
        for (const item of existingItems) {
          if (item.targetId === undefined) {
            await itemsTable.update(item.id, { targetId: null });
          }
        }

        await metaTable.put({ key: 'schemaVersion', value: 3 });
      });

    // Schema v4 (v1.0.0): lossless migration adding local `profile` table; never forces onboarding for existing users
    this.version(4)
      .stores({
        collections: 'id, category, collectionType, templateId, sortOrder, createdAt, updatedAt',
        collectionTargets: 'id, collectionId, [collectionId+sortOrder], templateTargetId, createdAt',
        items: 'id, collectionId, targetId, date, createdAt, isFavorite, favoriteAt',
        itemMedia: 'id, itemId, mediaId, [itemId+sortOrder], createdAt',
        media: 'id, createdAt',
        meta: 'key',
        profile: 'id',
      })
      .upgrade(async (tx) => {
        const collectionsTable = tx.table<CollectionRecord, string>('collections');
        const profileTable = tx.table<UserProfileRecord, string>('profile');
        const metaTable = tx.table<MetaRecord, string>('meta');

        const existingProfile = await profileTable.get('local-user');
        if (!existingProfile) {
          const existingCollectionsCount = await collectionsTable.count();
          const now = Date.now();
          await profileTable.put({
            id: 'local-user',
            displayName: '',
            avatarMediaId: null,
            bio: '',
            // Existing users who already have collections skip onboarding cleanly
            onboardingCompleted: existingCollectionsCount > 0,
            createdAt: now,
            updatedAt: now,
          });
        }

        await metaTable.put({ key: 'demoSeeded', value: true });
        await metaTable.put({ key: 'schemaVersion', value: CURRENT_SCHEMA_VERSION });
      });
  }
}

export const izDb = new IzDatabase();

export function mapStorageError(err: unknown): IzStorageError {
  if (err instanceof IzStorageError) return err;

  const name =
    typeof err === 'object' && err !== null && 'name' in err
      ? String((err as { name: unknown }).name)
      : '';
  const message =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : '';

  if (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    message.toLowerCase().includes('quota')
  ) {
    return new IzStorageError(
      'Cihaz depolama alanı dolu. Yeni fotoğraf kaydetmek için yer açın veya daha küçük bir görsel seçin.',
      'QUOTA_EXCEEDED'
    );
  }

  if (
    name === 'DatabaseClosedError' ||
    name === 'OpenFailedError' ||
    name === 'SecurityError' ||
    name === 'InvalidStateError'
  ) {
    return new IzStorageError(
      'Yerel depolama alanına erişilemedi. Gizli sekme veya tarayıcı depolama kısıtlamalarını kontrol edin.',
      'DB_UNAVAILABLE'
    );
  }

  return new IzStorageError(
    'Veriler kaydedilirken beklenmeyen bir sorun oluştu. Lütfen tekrar deneyin.',
    'UNKNOWN'
  );
}

function isHeicFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const lowerType = file.type.toLowerCase();
  return (
    lowerType === 'image/heic' ||
    lowerType === 'image/heif' ||
    lowerName.endsWith('.heic') ||
    lowerName.endsWith('.heif')
  );
}

/**
 * Validates and optimizes a user-selected image File into a compressed JPEG Blob
 * before saving to IndexedDB.
 * - Preserves aspect ratio and honors EXIF orientation.
 * - Re-encoding through Canvas strips EXIF/GPS metadata on-device.
 */
export async function optimizeImageFileToBlob(
  file: File,
  maxDimension = 1600,
  quality = 0.86
): Promise<{ blob: Blob; mimeType: string; width: number; height: number }> {
  const heic = isHeicFile(file);
  if (!file.type.startsWith('image/') && !heic) {
    throw new IzStorageError(
      'Yalnızca görsel dosyaları (JPEG, PNG, WebP) seçebilirsiniz.',
      'VALIDATION'
    );
  }

  if (file.size === 0) {
    throw new IzStorageError('Seçilen görsel dosyası boş görünüyor.', 'VALIDATION');
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new IzStorageError(
      'Fotoğraf boyutu çok büyük (en fazla 25 MB). Lütfen daha küçük bir görsel seçin.',
      'VALIDATION'
    );
  }

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      try {
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
        const targetW = Math.max(1, Math.round(bitmap.width * scale));
        const targetH = Math.max(1, Math.round(bitmap.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context unavailable');
        }
        ctx.drawImage(bitmap, 0, 0, targetW, targetH);

        const compressedBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
        );
        if (!compressedBlob) {
          throw new Error('Canvas toBlob returned null');
        }
        return {
          blob: compressedBlob,
          mimeType: 'image/jpeg',
          width: targetW,
          height: targetH,
        };
      } finally {
        bitmap.close();
      }
    } catch {
      // Fall through to HTMLImageElement decode
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await img.decode();

    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error('Zero dimensions');
    }

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
    const targetW = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetH = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        blob: file,
        mimeType: file.type || 'image/jpeg',
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
    );

    if (!compressedBlob) {
      return {
        blob: file,
        mimeType: file.type || 'image/jpeg',
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
    }

    return {
      blob: compressedBlob,
      mimeType: 'image/jpeg',
      width: targetW,
      height: targetH,
    };
  } catch {
    if (heic) {
      throw new IzStorageError(
        'HEIC/HEIF formatı bu tarayıcıda doğrudan desteklenmiyor. Lütfen fotoğrafı JPEG veya PNG olarak seçin.',
        'UNSUPPORTED_FORMAT'
      );
    }
    throw new IzStorageError(
      'Seçilen görsel okunamadı veya bozuk görünüyor. Lütfen başka bir fotoğraf deneyin.',
      'UNSUPPORTED_FORMAT'
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
