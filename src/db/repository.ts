import type {
  CollectionCategoryId,
  CollectionRecord,
  CollectionSortOption,
  CollectionTargetRecord,
  CollectionTargetView,
  CollectionType,
  CollectionView,
  ItemMediaRecord,
  IzItemView,
  IzPhotoView,
  IzRecord,
  UserProfile,
  UserProfileRecord,
} from '../types/iz';
import { MAX_CUSTOM_TARGETS, MAX_PHOTOS_PER_IZ } from '../types/iz';
import {
  getCategoryDefinition,
  PRESET_IMAGE_MAP,
} from '../data/categoriesAndCovers';
import { getCollectionTemplate } from '../data/collectionTemplates';
import {
  CURRENT_SCHEMA_VERSION,
  izDb,
  IzStorageError,
  mapStorageError,
  optimizeImageFileToBlob,
} from './izDatabase';

const mediaUrlCache = new Map<string, string>();
const inFlightTemplateStarts = new Set<string>();

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function resolveAssetUrl(
  assetId: string | null | undefined,
  fallbackAssetId: string
): Promise<{ url: string; alt: string }> {
  const effectiveId = assetId || fallbackAssetId;

  if (effectiveId.startsWith('media:')) {
    const cached = mediaUrlCache.get(effectiveId);
    if (cached) {
      return { url: cached, alt: 'Kullanıcı fotoğrafı' };
    }
    const record = await izDb.media.get(effectiveId);
    if (record?.blob) {
      const objectUrl = URL.createObjectURL(record.blob);
      mediaUrlCache.set(effectiveId, objectUrl);
      return { url: objectUrl, alt: 'Kullanıcı fotoğrafı' };
    }
  }

  const preset = PRESET_IMAGE_MAP[effectiveId] ?? PRESET_IMAGE_MAP[fallbackAssetId];
  if (preset) {
    return preset;
  }

  return {
    url: '/images/hero-seyahatler.jpg',
    alt: 'Koleksiyon kapağı',
  };
}

function revokeMediaCache(assetId: string) {
  const cached = mediaUrlCache.get(assetId);
  if (cached) {
    URL.revokeObjectURL(cached);
    mediaUrlCache.delete(assetId);
  }
}

export function validateCollectionTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new IzStorageError('Lütfen bir koleksiyon adı girin.', 'VALIDATION');
  }
  if (trimmed.length > 60) {
    throw new IzStorageError('Koleksiyon adı en fazla 60 karakter olabilir.', 'VALIDATION');
  }
  return trimmed;
}

export function validateGoalCount(goalCount: number | null | undefined): number | null {
  if (goalCount === null || goalCount === undefined) return null;
  if (!Number.isInteger(goalCount) || goalCount < 1 || goalCount > 9999) {
    throw new IzStorageError(
      'Hedef sayısı 1 ile 9999 arasında pozitif bir tam sayı olmalıdır.',
      'VALIDATION'
    );
  }
  return goalCount;
}

export interface TargetDraftInput {
  id?: string;
  title: string;
  description?: string;
}

export function validateCustomTargets(targets: TargetDraftInput[]): TargetDraftInput[] {
  const cleaned = targets
    .map((t) => ({
      id: t.id,
      title: t.title.trim(),
      description: (t.description ?? '').trim(),
    }))
    .filter((t) => t.title.length > 0);

  if (cleaned.length === 0) {
    throw new IzStorageError(
      'Liste tabanlı koleksiyon için en az bir geçerli hedef eklemelisiniz.',
      'VALIDATION'
    );
  }
  if (cleaned.length > MAX_CUSTOM_TARGETS) {
    throw new IzStorageError(
      `Bir listede en fazla ${MAX_CUSTOM_TARGETS} hedef bulunabilir.`,
      'VALIDATION'
    );
  }
  return cleaned;
}

/**
 * Initializes the local IndexedDB database for production v1.0.0.
 * NEVER auto-seeds demo collections, sample items, or fake profile data.
 * Brand-new installs start 100% empty; existing users with collections keep onboardingCompleted = true.
 */
export async function ensureInitialSeed(): Promise<void> {
  try {
    await izDb.open();

    await izDb.transaction(
      'rw',
      [izDb.collections, izDb.profile, izDb.meta],
      async () => {
        const existingProfile = await izDb.profile.get('local-user');
        if (!existingProfile) {
          const existingCollectionsCount = await izDb.collections.count();
          const now = Date.now();
          await izDb.profile.put({
            id: 'local-user',
            displayName: '',
            avatarMediaId: null,
            bio: '',
            onboardingCompleted: existingCollectionsCount > 0,
            createdAt: now,
            updatedAt: now,
          });
        }

        await izDb.meta.put({ key: 'demoSeeded', value: true });
        await izDb.meta.put({ key: 'schemaVersion', value: CURRENT_SCHEMA_VERSION });
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}

export async function getUserProfile(): Promise<UserProfile> {
  try {
    let record = await izDb.profile.get('local-user');
    if (!record) {
      const existingCollectionsCount = await izDb.collections.count();
      const now = Date.now();
      record = {
        id: 'local-user',
        displayName: '',
        avatarMediaId: null,
        bio: '',
        onboardingCompleted: existingCollectionsCount > 0,
        createdAt: now,
        updatedAt: now,
      };
      await izDb.profile.put(record);
    }

    let avatarUrl: string | null = null;
    if (record.avatarMediaId && record.avatarMediaId.startsWith('media:')) {
      const cached = mediaUrlCache.get(record.avatarMediaId);
      if (cached) {
        avatarUrl = cached;
      } else {
        const mediaRec = await izDb.media.get(record.avatarMediaId);
        if (mediaRec?.blob) {
          avatarUrl = URL.createObjectURL(mediaRec.blob);
          mediaUrlCache.set(record.avatarMediaId, avatarUrl);
        }
      }
    }

    return {
      displayName: record.displayName,
      bio: record.bio,
      avatarMediaId: record.avatarMediaId,
      avatarUrl,
      onboardingCompleted: record.onboardingCompleted,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  } catch (err) {
    throw mapStorageError(err);
  }
}

export interface SaveProfileInput {
  displayName: string;
  bio: string;
  avatarAction: 'keep' | 'replace' | 'remove';
  avatarFile?: File | null;
  onboardingCompleted?: boolean;
}

export async function saveUserProfile(input: SaveProfileInput): Promise<UserProfile> {
  const displayName = input.displayName.trim();
  const bio = input.bio.trim();

  if (displayName.length > 40) {
    throw new IzStorageError('İsim en fazla 40 karakter olabilir.', 'VALIDATION');
  }
  if (bio.length > 140) {
    throw new IzStorageError('Kısa açıklama en fazla 140 karakter olabilir.', 'VALIDATION');
  }

  let newMediaId: string | null = null;
  let optimizedAvatar: { blob: Blob; mimeType: string; width: number; height: number } | null = null;

  if (input.avatarAction === 'replace' && input.avatarFile) {
    optimizedAvatar = await optimizeImageFileToBlob(input.avatarFile, 720, 0.88);
    newMediaId = `media:${generateId('avatar')}`;
  }

  let orphanedOldAvatarId: string | null = null;

  try {
    await izDb.transaction(
      'rw',
      [izDb.profile, izDb.media, izDb.collections, izDb.items, izDb.itemMedia],
      async () => {
        const now = Date.now();
        const existing = await izDb.profile.get('local-user');
        const prevAvatarId = existing?.avatarMediaId ?? null;

        let nextAvatarId: string | null = prevAvatarId;
        if (input.avatarAction === 'remove') {
          nextAvatarId = null;
        } else if (input.avatarAction === 'replace' && newMediaId && optimizedAvatar) {
          await izDb.media.put({
            id: newMediaId,
            blob: optimizedAvatar.blob,
            mimeType: optimizedAvatar.mimeType,
            width: optimizedAvatar.width,
            height: optimizedAvatar.height,
            createdAt: now,
          });
          nextAvatarId = newMediaId;
        }

        const nextRecord: UserProfileRecord = {
          id: 'local-user',
          displayName,
          bio,
          avatarMediaId: nextAvatarId,
          onboardingCompleted:
            input.onboardingCompleted ?? existing?.onboardingCompleted ?? true,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        await izDb.profile.put(nextRecord);

        // Safely clean up replaced/removed old avatar Blob ONLY if unreferenced elsewhere
        if (prevAvatarId && prevAvatarId !== nextAvatarId && prevAvatarId.startsWith('media:')) {
          const [usedInCol, usedInItem, usedInItemMedia] = await Promise.all([
            izDb.collections.filter((c) => c.coverAssetId === prevAvatarId || c.heroAssetId === prevAvatarId).count(),
            izDb.items.filter((i) => i.imageAssetId === prevAvatarId).count(),
            izDb.itemMedia.where('mediaId').equals(prevAvatarId).count(),
          ]);
          if (usedInCol === 0 && usedInItem === 0 && usedInItemMedia === 0) {
            await izDb.media.delete(prevAvatarId);
            orphanedOldAvatarId = prevAvatarId;
          }
        }
      }
    );

    if (orphanedOldAvatarId) {
      revokeMediaCache(orphanedOldAvatarId);
    }

    return getUserProfile();
  } catch (err) {
    throw mapStorageError(err);
  }
}

export async function listCollectionsWithItems(
  sortOption: CollectionSortOption = 'newest'
): Promise<CollectionView[]> {
  try {
    const [rawCollections, rawTargets, rawItems, rawItemMedia] = await Promise.all([
      izDb.collections.toArray(),
      izDb.collectionTargets.toArray(),
      izDb.items.toArray(),
      izDb.itemMedia.toArray(),
    ]);

    const itemsByCollection = new Map<string, IzRecord[]>();
    for (const item of rawItems) {
      const list = itemsByCollection.get(item.collectionId) ?? [];
      list.push(item);
      itemsByCollection.set(item.collectionId, list);
    }

    const targetsByCollection = new Map<string, CollectionTargetRecord[]>();
    for (const target of rawTargets) {
      const list = targetsByCollection.get(target.collectionId) ?? [];
      list.push(target);
      targetsByCollection.set(target.collectionId, list);
    }

    const mediaByItem = new Map<string, ItemMediaRecord[]>();
    for (const link of rawItemMedia) {
      const list = mediaByItem.get(link.itemId) ?? [];
      list.push(link);
      mediaByItem.set(link.itemId, list);
    }

    const views: CollectionView[] = await Promise.all(
      rawCollections.map(async (col) => {
        const catDef = getCategoryDefinition(col.category);
        const colTargets = (targetsByCollection.get(col.id) ?? []).sort(
          (a, b) => a.sortOrder - b.sortOrder
        );
        const validTargetIds = new Set(colTargets.map((t) => t.id));

        const colType: CollectionType =
          col.collectionType ??
          (colTargets.length > 0
            ? 'checklist'
            : col.goalCount !== null && col.goalCount > 0
              ? 'numeric'
              : 'free');

        const colItems = (itemsByCollection.get(col.id) ?? []).sort(
          (a, b) => b.createdAt - a.createdAt
        );

        const resolvedItems: IzItemView[] = await Promise.all(
          colItems.map(async (item) => {
            const links = (mediaByItem.get(item.id) ?? []).sort(
              (a, b) => a.sortOrder - b.sortOrder
            );

            const photos: IzPhotoView[] =
              links.length > 0
                ? await Promise.all(
                    links.map(async (link, idx) => {
                      const resolved = await resolveAssetUrl(
                        link.mediaId,
                        catDef.defaultCoverAssetId
                      );
                      return {
                        id: link.id,
                        mediaId: link.mediaId,
                        url: resolved.url,
                        alt: idx === 0 ? item.imageAlt || item.title : `${item.title} — ${idx + 1}`,
                        sortOrder: link.sortOrder,
                      };
                    })
                  )
                : [
                    await (async () => {
                      const resolved = await resolveAssetUrl(
                        item.imageAssetId,
                        catDef.defaultCoverAssetId
                      );
                      return {
                        id: `im-fallback-${item.id}`,
                        mediaId: item.imageAssetId,
                        url: resolved.url,
                        alt: item.imageAlt || item.title,
                        sortOrder: 0,
                      };
                    })(),
                  ];

            const primaryPhoto = photos[0];
            const safeTargetId =
              item.targetId && validTargetIds.has(item.targetId) ? item.targetId : null;

            return {
              id: item.id,
              collectionId: item.collectionId,
              targetId: safeTargetId,
              collectionTitle: col.title,
              collectionCategory: col.category,
              title: item.title,
              date: item.date,
              formattedDate: item.formattedDate,
              imageAssetId: primaryPhoto.mediaId,
              imageUrl: primaryPhoto.url,
              imageAlt: item.imageAlt || item.title,
              story: item.story ?? '',
              locationLabel: item.locationLabel ?? '',
              isFavorite: Boolean(item.isFavorite),
              favoriteAt: item.favoriteAt ?? null,
              photos,
              createdAt: item.createdAt,
              updatedAt: item.updatedAt,
            };
          })
        );

        // Group items by targetId for checklist progress derivation
        const itemsByTarget = new Map<string, IzItemView[]>();
        for (const item of resolvedItems) {
          if (item.targetId) {
            const list = itemsByTarget.get(item.targetId) ?? [];
            list.push(item);
            itemsByTarget.set(item.targetId, list);
          }
        }

        const targetViews: CollectionTargetView[] = colTargets.map((t) => {
          const linked = itemsByTarget.get(t.id) ?? [];
          const isCompleted = linked.length > 0;
          const completedAt = isCompleted
            ? Math.min(...linked.map((i) => i.createdAt))
            : null;
          return {
            id: t.id,
            collectionId: t.collectionId,
            templateTargetId: t.templateTargetId,
            title: t.title,
            description: t.description ?? '',
            sortOrder: t.sortOrder,
            isCompleted,
            linkedItems: linked,
            coverUrl: linked[0]?.imageUrl ?? null,
            completedAt,
          };
        });

        const resolvedCover = await resolveAssetUrl(
          col.coverAssetId,
          catDef.defaultCoverAssetId
        );
        const resolvedHero = col.heroAssetId
          ? await resolveAssetUrl(col.heroAssetId, catDef.defaultCoverAssetId)
          : resolvedCover;

        const itemCount = resolvedItems.length;

        // Derive completion & progress strictly from real records
        let completedTargetCount = 0;
        let totalTargetCount = 0;
        let progress: number | null = null;
        let isCompleted = false;
        let completedAt: number | null = null;

        if (colType === 'checklist') {
          completedTargetCount = targetViews.filter((t) => t.isCompleted).length;
          totalTargetCount = targetViews.length;
          progress =
            totalTargetCount > 0
              ? Math.min(1, completedTargetCount / totalTargetCount)
              : 0;
          isCompleted = totalTargetCount > 0 && completedTargetCount >= totalTargetCount;
          if (isCompleted) {
            const times = targetViews
              .map((t) => t.completedAt ?? 0)
              .filter((ts) => ts > 0);
            completedAt = times.length > 0 ? Math.max(...times) : col.updatedAt;
          }
        } else if (colType === 'numeric' && col.goalCount !== null && col.goalCount > 0) {
          completedTargetCount = itemCount;
          totalTargetCount = col.goalCount;
          progress = Math.min(1, itemCount / col.goalCount);
          isCompleted = itemCount >= col.goalCount;
          if (isCompleted) {
            const asc = [...resolvedItems].sort((a, b) => a.createdAt - b.createdAt);
            completedAt = asc[col.goalCount - 1]?.createdAt ?? col.updatedAt;
          }
        }

        return {
          id: col.id,
          title: col.title,
          category: col.category,
          collectionType: colType,
          templateId: col.templateId ?? null,
          templateVersion: col.templateVersion ?? null,
          celebratedAt: col.celebratedAt ?? null,
          coverAssetId: col.coverAssetId,
          heroAssetId: col.heroAssetId,
          coverUrl: resolvedCover.url,
          coverAlt: resolvedCover.alt,
          heroUrl: resolvedHero.url,
          heroAlt: resolvedHero.alt,
          goalCount: colType === 'numeric' ? col.goalCount : null,
          sortOrder: col.sortOrder,
          createdAt: col.createdAt,
          updatedAt: col.updatedAt,
          itemCount,
          targets: targetViews,
          completedTargetCount,
          totalTargetCount,
          progress,
          isCompleted,
          completedAt,
          items: resolvedItems,
        };
      })
    );

    return sortCollections(views, sortOption);
  } catch (err) {
    throw mapStorageError(err);
  }
}

export function sortCollections(
  collections: CollectionView[],
  sortOption: CollectionSortOption
): CollectionView[] {
  const copy = [...collections];
  switch (sortOption) {
    case 'newest':
      return copy.sort((a, b) => b.createdAt - a.createdAt || a.sortOrder - b.sortOrder);
    case 'oldest':
      return copy.sort((a, b) => a.createdAt - b.createdAt || a.sortOrder - b.sortOrder);
    case 'alphabetical':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'tr'));
    case 'most_items':
      return copy.sort((a, b) => b.itemCount - a.itemCount || b.createdAt - a.createdAt);
  }
}

/**
 * Starts a personal collection from one of the 12 curated local templates atomically.
 * Guards against accidental double-tap duplicates via in-flight lock.
 */
export async function startCollectionFromTemplate(
  templateId: string,
  options?: { year?: number; forceDuplicate?: boolean }
): Promise<CollectionRecord> {
  const template = getCollectionTemplate(templateId);
  if (!template) {
    throw new IzStorageError('Seçilen koleksiyon şablonu bulunamadı.', 'VALIDATION');
  }

  const lockKey = `${templateId}:${options?.year ?? ''}`;
  if (inFlightTemplateStarts.has(lockKey)) {
    const existing = await izDb.collections.where('templateId').equals(templateId).last();
    if (existing) return existing;
  }

  inFlightTemplateStarts.add(lockKey);
  try {
    const now = Date.now();
    const title =
      template.supportsYearSelection && options?.year
        ? `${template.title} · ${options.year}`
        : template.title;

    const record: CollectionRecord = {
      id: generateId('col'),
      title,
      category: template.category,
      collectionType: template.collectionType,
      templateId: template.templateId,
      templateVersion: template.templateVersion,
      celebratedAt: null,
      coverAssetId: template.coverAssetId,
      heroAssetId: null,
      goalCount: template.collectionType === 'numeric' ? template.defaultGoalCount : null,
      sortOrder: 0,
      createdAt: now,
      updatedAt: now,
    };

    const targetRecords: CollectionTargetRecord[] =
      template.collectionType === 'checklist' && template.targets
        ? template.targets.map((t, idx) => ({
            id: generateId('tgt'),
            collectionId: record.id,
            templateTargetId: t.templateTargetId,
            title: t.title,
            description: t.description ?? '',
            sortOrder: idx,
            createdAt: now + idx,
            updatedAt: now + idx,
          }))
        : [];

    await izDb.transaction('rw', izDb.collections, izDb.collectionTargets, async () => {
      if (!options?.forceDuplicate) {
        // Guard against near-simultaneous accidental double-tap within 2 seconds
        const recentSame = await izDb.collections
          .where('templateId')
          .equals(templateId)
          .toArray();
        const duplicateHit = recentSame.find(
          (c) => c.title === title && now - c.createdAt < 2500
        );
        if (duplicateHit) {
          record.id = duplicateHit.id;
          return;
        }
      }

      const existing = await izDb.collections.toArray();
      const minOrder = existing.reduce((min, c) => Math.min(min, c.sortOrder), 0);
      record.sortOrder = minOrder - 1;

      await izDb.collections.add(record);
      if (targetRecords.length > 0) {
        await izDb.collectionTargets.bulkAdd(targetRecords);
      }
    });

    const saved = await izDb.collections.get(record.id);
    return saved ?? record;
  } catch (err) {
    throw mapStorageError(err);
  } finally {
    inFlightTemplateStarts.delete(lockKey);
  }
}

export interface CreateCollectionInput {
  title: string;
  category: CollectionCategoryId;
  collectionType?: CollectionType;
  coverPresetId?: string | null;
  coverFile?: File | null;
  goalCount: number | null;
  targets?: TargetDraftInput[];
}

export async function createCollection(input: CreateCollectionInput): Promise<CollectionRecord> {
  const title = validateCollectionTitle(input.title);
  const collectionType: CollectionType =
    input.collectionType ??
    (input.goalCount !== null && input.goalCount > 0 ? 'numeric' : 'free');

  const goalCount =
    collectionType === 'numeric' ? validateGoalCount(input.goalCount) : null;
  if (collectionType === 'numeric' && !goalCount) {
    throw new IzStorageError(
      'Sayısal hedefli koleksiyon için geçerli bir hedef sayısı girin.',
      'VALIDATION'
    );
  }

  const validatedTargets =
    collectionType === 'checklist' ? validateCustomTargets(input.targets ?? []) : [];

  try {
    let coverAssetId: string | null = input.coverPresetId ?? null;
    let optimizedMedia:
      | { id: string; blob: Blob; mimeType: string; width?: number; height?: number }
      | null = null;

    if (input.coverFile) {
      const optimized = await optimizeImageFileToBlob(input.coverFile);
      const mediaId = generateId('media');
      coverAssetId = `media:${mediaId}`;
      optimizedMedia = {
        id: coverAssetId,
        ...optimized,
      };
    }

    const now = Date.now();
    const record: CollectionRecord = {
      id: generateId('col'),
      title,
      category: input.category,
      collectionType,
      templateId: null,
      templateVersion: null,
      celebratedAt: null,
      coverAssetId,
      heroAssetId: null,
      goalCount,
      sortOrder: 0,
      createdAt: now,
      updatedAt: now,
    };

    const targetRecords: CollectionTargetRecord[] = validatedTargets.map((t, idx) => ({
      id: generateId('tgt'),
      collectionId: record.id,
      templateTargetId: null,
      title: t.title,
      description: t.description ?? '',
      sortOrder: idx,
      createdAt: now + idx,
      updatedAt: now + idx,
    }));

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.media,
      async () => {
        const existing = await izDb.collections.toArray();
        const minOrder = existing.reduce((min, c) => Math.min(min, c.sortOrder), 0);
        record.sortOrder = minOrder - 1;

        if (optimizedMedia) {
          await izDb.media.put({
            id: optimizedMedia.id,
            blob: optimizedMedia.blob,
            mimeType: optimizedMedia.mimeType,
            width: optimizedMedia.width,
            height: optimizedMedia.height,
            createdAt: now,
          });
        }
        await izDb.collections.add(record);
        if (targetRecords.length > 0) {
          await izDb.collectionTargets.bulkAdd(targetRecords);
        }
      }
    );

    return record;
  } catch (err) {
    throw mapStorageError(err);
  }
}

export interface UpdateCollectionInput {
  title: string;
  category: CollectionCategoryId;
  collectionType?: CollectionType;
  coverMode: 'keep' | 'default' | 'preset' | 'file';
  coverPresetId?: string | null;
  coverFile?: File | null;
  goalCount: number | null;
  /** Provided when editing a checklist collection's targets */
  targets?: TargetDraftInput[];
}

export async function updateCollection(
  id: string,
  input: UpdateCollectionInput
): Promise<CollectionRecord> {
  const title = validateCollectionTitle(input.title);

  try {
    const existing = await izDb.collections.get(id);
    if (!existing) {
      throw new IzStorageError('Düzenlenecek koleksiyon bulunamadı.', 'VALIDATION');
    }

    const nextType: CollectionType =
      input.collectionType ??
      existing.collectionType ??
      (input.goalCount !== null && input.goalCount > 0 ? 'numeric' : 'free');

    const nextGoalCount =
      nextType === 'numeric' ? validateGoalCount(input.goalCount) : null;
    if (nextType === 'numeric' && !nextGoalCount) {
      throw new IzStorageError('Lütfen geçerli bir hedef sayısı girin.', 'VALIDATION');
    }

    const validatedTargets =
      nextType === 'checklist' && input.targets
        ? validateCustomTargets(input.targets)
        : null;

    let nextCoverAssetId: string | null = existing.coverAssetId;
    let nextHeroAssetId: string | null | undefined = existing.heroAssetId;
    let newMedia:
      | { id: string; blob: Blob; mimeType: string; width?: number; height?: number }
      | null = null;

    if (input.coverMode === 'default') {
      nextCoverAssetId = null;
      nextHeroAssetId = null;
    } else if (input.coverMode === 'preset') {
      nextCoverAssetId = input.coverPresetId ?? null;
      nextHeroAssetId = null;
    } else if (input.coverMode === 'file' && input.coverFile) {
      const optimized = await optimizeImageFileToBlob(input.coverFile);
      const mediaId = `media:${generateId('cover')}`;
      nextCoverAssetId = mediaId;
      nextHeroAssetId = null;
      newMedia = { id: mediaId, ...optimized };
    }

    const oldMediaCandidate =
      existing.coverAssetId &&
      existing.coverAssetId.startsWith('media:') &&
      existing.coverAssetId !== nextCoverAssetId
        ? existing.coverAssetId
        : null;

    const now = Date.now();
    const updated: CollectionRecord = {
      ...existing,
      title,
      category: input.category,
      collectionType: nextType,
      coverAssetId: nextCoverAssetId,
      heroAssetId: nextHeroAssetId,
      goalCount: nextGoalCount,
      updatedAt: now,
    };

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      izDb.itemMedia,
      izDb.media,
      async () => {
        if (newMedia) {
          await izDb.media.put({
            id: newMedia.id,
            blob: newMedia.blob,
            mimeType: newMedia.mimeType,
            width: newMedia.width,
            height: newMedia.height,
            createdAt: now,
          });
        }

        // Sync checklist targets if provided, preserving all existing linked İz items!
        if (validatedTargets) {
          const existingTargets = await izDb.collectionTargets
            .where('collectionId')
            .equals(id)
            .toArray();
          const existingMap = new Map(existingTargets.map((t) => [t.id, t]));
          const keptIds = new Set<string>();

          const upserts: CollectionTargetRecord[] = validatedTargets.map((draft, idx) => {
            const prev = draft.id ? existingMap.get(draft.id) : undefined;
            const targetId = prev ? prev.id : generateId('tgt');
            keptIds.add(targetId);
            return {
              id: targetId,
              collectionId: id,
              templateTargetId: prev?.templateTargetId ?? null,
              title: draft.title,
              description: draft.description ?? '',
              sortOrder: idx,
              createdAt: prev?.createdAt ?? now + idx,
              updatedAt: now,
            };
          });

          const removedIds = existingTargets
            .filter((t) => !keptIds.has(t.id))
            .map((t) => t.id);

          if (removedIds.length > 0) {
            await izDb.collectionTargets.bulkDelete(removedIds);
            // Unlink items from deleted targets WITHOUT deleting the user's memories!
            const colItems = await izDb.items.where('collectionId').equals(id).toArray();
            const removedSet = new Set(removedIds);
            for (const item of colItems) {
              if (item.targetId && removedSet.has(item.targetId)) {
                await izDb.items.update(item.id, { targetId: null, updatedAt: now });
              }
            }
          }

          await izDb.collectionTargets.bulkPut(upserts);
        }

        // Reset celebration marker if collection is no longer complete
        const stillComplete = await computeIsCompleteInTx(id, updated);
        if (!stillComplete) {
          updated.celebratedAt = null;
        }

        await izDb.collections.put(updated);

        if (oldMediaCandidate) {
          await cleanupOrphanedMedia([oldMediaCandidate]);
        }
      }
    );

    return updated;
  } catch (err) {
    throw mapStorageError(err);
  }
}

async function computeIsCompleteInTx(
  collectionId: string,
  colRecord?: CollectionRecord
): Promise<boolean> {
  const col = colRecord ?? (await izDb.collections.get(collectionId));
  if (!col) return false;
  const colType =
    col.collectionType ??
    (col.goalCount !== null && col.goalCount > 0 ? 'numeric' : 'free');

  if (colType === 'free') return false;
  const items = await izDb.items.where('collectionId').equals(collectionId).toArray();
  if (colType === 'numeric') {
    return col.goalCount !== null && col.goalCount > 0 && items.length >= col.goalCount;
  }
  const targets = await izDb.collectionTargets
    .where('collectionId')
    .equals(collectionId)
    .toArray();
  if (targets.length === 0) return false;
  const completedIds = new Set(items.map((i) => i.targetId).filter(Boolean));
  return targets.every((t) => completedIds.has(t.id));
}

export async function markCollectionCelebrated(collectionId: string): Promise<void> {
  try {
    await izDb.collections.update(collectionId, { celebratedAt: Date.now() });
  } catch (err) {
    throw mapStorageError(err);
  }
}

/**
 * Atomically deletes a collection, all related targets, items, itemMedia links,
 * and orphaned user media Blobs inside one IndexedDB readwrite transaction.
 */
export async function deleteCollectionAtomic(id: string): Promise<void> {
  try {
    const candidateMediaIds: string[] = [];

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      izDb.itemMedia,
      izDb.media,
      async () => {
        const col = await izDb.collections.get(id);
        if (!col) return;

        if (col.coverAssetId?.startsWith('media:')) {
          candidateMediaIds.push(col.coverAssetId);
        }
        if (col.heroAssetId?.startsWith('media:')) {
          candidateMediaIds.push(col.heroAssetId);
        }

        const relatedItems = await izDb.items.where('collectionId').equals(id).toArray();
        const itemIds = relatedItems.map((i) => i.id);

        if (itemIds.length > 0) {
          const relatedMediaLinks = await izDb.itemMedia
            .where('itemId')
            .anyOf(itemIds)
            .toArray();

          for (const link of relatedMediaLinks) {
            if (link.mediaId.startsWith('media:')) {
              candidateMediaIds.push(link.mediaId);
            }
          }
          for (const item of relatedItems) {
            if (item.imageAssetId.startsWith('media:')) {
              candidateMediaIds.push(item.imageAssetId);
            }
          }

          await izDb.itemMedia.where('itemId').anyOf(itemIds).delete();
          await izDb.items.where('collectionId').equals(id).delete();
        }

        await izDb.collectionTargets.where('collectionId').equals(id).delete();
        await izDb.collections.delete(id);

        if (candidateMediaIds.length > 0) {
          await cleanupOrphanedMedia(candidateMediaIds);
        }
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}

async function cleanupOrphanedMedia(candidateIds: string[]): Promise<void> {
  const uniqueCandidates = [...new Set(candidateIds)];
  if (uniqueCandidates.length === 0) return;

  const [remainingCollections, remainingItems, remainingLinks] = await Promise.all([
    izDb.collections.toArray(),
    izDb.items.toArray(),
    izDb.itemMedia.toArray(),
  ]);

  const inUse = new Set<string>();
  for (const c of remainingCollections) {
    if (c.coverAssetId) inUse.add(c.coverAssetId);
    if (c.heroAssetId) inUse.add(c.heroAssetId);
  }
  for (const i of remainingItems) {
    if (i.imageAssetId) inUse.add(i.imageAssetId);
  }
  for (const l of remainingLinks) {
    inUse.add(l.mediaId);
  }

  const orphaned = uniqueCandidates.filter((id) => !inUse.has(id));
  if (orphaned.length > 0) {
    await izDb.media.bulkDelete(orphaned);
    orphaned.forEach(revokeMediaCache);
  }
}

export interface CreateIzInput {
  collectionId: string;
  targetId?: string | null;
  title: string;
  date: string;
  formattedDate: string;
  photoFiles: File[];
  story?: string;
  locationLabel?: string;
}

export async function createIz(input: CreateIzInput): Promise<IzRecord> {
  const title = input.title.trim();
  if (!title) {
    throw new IzStorageError('Lütfen iz başlığını girin.', 'VALIDATION');
  }
  if (!input.date) {
    throw new IzStorageError('Lütfen bir tarih seçin.', 'VALIDATION');
  }
  if (input.photoFiles.length === 0) {
    throw new IzStorageError('Lütfen en az bir fotoğraf seçin.', 'VALIDATION');
  }
  if (input.photoFiles.length > MAX_PHOTOS_PER_IZ) {
    throw new IzStorageError(
      `Bir iz için en fazla ${MAX_PHOTOS_PER_IZ} fotoğraf ekleyebilirsiniz.`,
      'VALIDATION'
    );
  }

  try {
    const targetCol = await izDb.collections.get(input.collectionId);
    if (!targetCol) {
      throw new IzStorageError('İz eklenecek koleksiyon bulunamadı.', 'VALIDATION');
    }

    let safeTargetId: string | null = null;
    if (input.targetId) {
      const targetRow = await izDb.collectionTargets.get(input.targetId);
      if (!targetRow || targetRow.collectionId !== input.collectionId) {
        throw new IzStorageError(
          'Seçilen hedef bu koleksiyona ait değil.',
          'VALIDATION'
        );
      }
      safeTargetId = targetRow.id;
    }

    const optimizedPhotos = await Promise.all(
      input.photoFiles.map(async (file) => {
        const optimized = await optimizeImageFileToBlob(file);
        return {
          id: `media:${generateId('izimg')}`,
          ...optimized,
        };
      })
    );

    const now = Date.now();
    const itemId = generateId('iz');
    const primaryMediaId = optimizedPhotos[0].id;

    const record: IzRecord = {
      id: itemId,
      collectionId: input.collectionId,
      targetId: safeTargetId,
      title,
      date: input.date,
      formattedDate: input.formattedDate,
      imageAssetId: primaryMediaId,
      imageAlt: title,
      story: (input.story ?? '').trim(),
      locationLabel: (input.locationLabel ?? '').trim(),
      isFavorite: false,
      favoriteAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const mediaLinks: ItemMediaRecord[] = optimizedPhotos.map((photo, index) => ({
      id: generateId('im'),
      itemId,
      mediaId: photo.id,
      sortOrder: index,
      createdAt: now + index,
    }));

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.items,
      izDb.itemMedia,
      izDb.media,
      async () => {
        await izDb.media.bulkPut(
          optimizedPhotos.map((p, idx) => ({
            id: p.id,
            blob: p.blob,
            mimeType: p.mimeType,
            width: p.width,
            height: p.height,
            createdAt: now + idx,
          }))
        );
        await izDb.items.add(record);
        await izDb.itemMedia.bulkPut(mediaLinks);
        await izDb.collections.update(input.collectionId, { updatedAt: now });
      }
    );

    return record;
  } catch (err) {
    throw mapStorageError(err);
  }
}

export type EditablePhotoDraft =
  | { kind: 'existing'; mediaId: string }
  | { kind: 'new'; file: File };

export interface UpdateIzInput {
  title: string;
  date: string;
  formattedDate: string;
  story: string;
  locationLabel: string;
  photos: EditablePhotoDraft[];
}

export async function updateIz(itemId: string, input: UpdateIzInput): Promise<IzRecord> {
  const title = input.title.trim();
  if (!title) {
    throw new IzStorageError('Lütfen iz başlığını girin.', 'VALIDATION');
  }
  if (!input.date) {
    throw new IzStorageError('Lütfen bir tarih seçin.', 'VALIDATION');
  }
  if (input.photos.length === 0) {
    throw new IzStorageError('Bir iz en az bir fotoğraf içermelidir.', 'VALIDATION');
  }
  if (input.photos.length > MAX_PHOTOS_PER_IZ) {
    throw new IzStorageError(
      `Bir iz için en fazla ${MAX_PHOTOS_PER_IZ} fotoğraf ekleyebilirsiniz.`,
      'VALIDATION'
    );
  }

  try {
    const existing = await izDb.items.get(itemId);
    if (!existing) {
      throw new IzStorageError('Düzenlenecek iz bulunamadı.', 'VALIDATION');
    }

    const preparedPhotos: Array<{
      mediaId: string;
      newMedia?: { id: string; blob: Blob; mimeType: string; width: number; height: number };
    }> = [];

    for (const draft of input.photos) {
      if (draft.kind === 'existing') {
        preparedPhotos.push({ mediaId: draft.mediaId });
      } else {
        const optimized = await optimizeImageFileToBlob(draft.file);
        const mediaId = `media:${generateId('izimg')}`;
        preparedPhotos.push({
          mediaId,
          newMedia: { id: mediaId, ...optimized },
        });
      }
    }

    const now = Date.now();
    const nextPrimaryMediaId = preparedPhotos[0].mediaId;

    const updatedRecord: IzRecord = {
      ...existing,
      title,
      date: input.date,
      formattedDate: input.formattedDate,
      imageAssetId: nextPrimaryMediaId,
      imageAlt: title,
      story: input.story.trim(),
      locationLabel: input.locationLabel.trim(),
      updatedAt: now,
    };

    const nextLinks: ItemMediaRecord[] = preparedPhotos.map((p, idx) => ({
      id: generateId('im'),
      itemId,
      mediaId: p.mediaId,
      sortOrder: idx,
      createdAt: now + idx,
    }));

    const newBlobs = preparedPhotos
      .map((p) => p.newMedia)
      .filter((m): m is NonNullable<typeof m> => Boolean(m));

    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.items,
      izDb.itemMedia,
      izDb.media,
      async () => {
        const oldLinks = await izDb.itemMedia.where('itemId').equals(itemId).toArray();
        const oldMediaIds = [
          ...oldLinks.map((l) => l.mediaId),
          existing.imageAssetId,
        ].filter((id) => id.startsWith('media:'));

        if (newBlobs.length > 0) {
          await izDb.media.bulkPut(
            newBlobs.map((b, idx) => ({
              id: b.id,
              blob: b.blob,
              mimeType: b.mimeType,
              width: b.width,
              height: b.height,
              createdAt: now + idx,
            }))
          );
        }

        await izDb.itemMedia.where('itemId').equals(itemId).delete();
        await izDb.itemMedia.bulkPut(nextLinks);
        await izDb.items.put(updatedRecord);
        await izDb.collections.update(existing.collectionId, { updatedAt: now });

        const nextMediaSet = new Set(preparedPhotos.map((p) => p.mediaId));
        const removedMediaIds = oldMediaIds.filter((id) => !nextMediaSet.has(id));
        if (removedMediaIds.length > 0) {
          await cleanupOrphanedMedia(removedMediaIds);
        }
      }
    );

    return updatedRecord;
  } catch (err) {
    throw mapStorageError(err);
  }
}

export async function toggleIzFavorite(itemId: string): Promise<boolean> {
  try {
    let nextState = false;
    await izDb.transaction('rw', izDb.items, async () => {
      const existing = await izDb.items.get(itemId);
      if (!existing) {
        throw new IzStorageError('İz bulunamadı.', 'VALIDATION');
      }
      nextState = !Boolean(existing.isFavorite);
      await izDb.items.update(itemId, {
        isFavorite: nextState,
        favoriteAt: nextState ? Date.now() : null,
        updatedAt: Date.now(),
      });
    });
    return nextState;
  } catch (err) {
    throw mapStorageError(err);
  }
}

/**
 * Atomically moves an İz to another collection without duplicating any media Blobs.
 * Clears any previous targetId because targets belong strictly to one collection.
 */
export async function moveIzToCollection(
  itemId: string,
  targetCollectionId: string
): Promise<void> {
  try {
    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      async () => {
        const [item, targetCol] = await Promise.all([
          izDb.items.get(itemId),
          izDb.collections.get(targetCollectionId),
        ]);
        if (!item) {
          throw new IzStorageError('Taşınacak iz bulunamadı.', 'VALIDATION');
        }
        if (!targetCol) {
          throw new IzStorageError('Hedef koleksiyon bulunamadı.', 'VALIDATION');
        }
        if (item.collectionId === targetCollectionId) {
          return;
        }

        const sourceCollectionId = item.collectionId;
        const now = Date.now();
        await izDb.items.update(itemId, {
          collectionId: targetCollectionId,
          targetId: null,
          updatedAt: now,
        });

        const sourceStillComplete = await computeIsCompleteInTx(sourceCollectionId);
        await izDb.collections.update(sourceCollectionId, {
          updatedAt: now,
          ...(sourceStillComplete ? {} : { celebratedAt: null }),
        });
        await izDb.collections.update(targetCollectionId, { updatedAt: now });
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}

/**
 * Atomically links an existing İz to a specific checklist target.
 * If the İz currently belongs to a different collection, moves it atomically
 * without duplicating any photo Blobs.
 */
export async function linkExistingIzToTarget(
  itemId: string,
  targetCollectionId: string,
  targetId: string
): Promise<void> {
  try {
    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      async () => {
        const [item, targetRow] = await Promise.all([
          izDb.items.get(itemId),
          izDb.collectionTargets.get(targetId),
        ]);

        if (!item) {
          throw new IzStorageError('Bağlanacak iz bulunamadı.', 'VALIDATION');
        }
        if (!targetRow || targetRow.collectionId !== targetCollectionId) {
          throw new IzStorageError(
            'Seçilen hedef bu koleksiyona ait değil.',
            'VALIDATION'
          );
        }

        const sourceCollectionId = item.collectionId;
        const now = Date.now();
        await izDb.items.update(itemId, {
          collectionId: targetCollectionId,
          targetId,
          updatedAt: now,
        });

        if (sourceCollectionId !== targetCollectionId) {
          const sourceStillComplete = await computeIsCompleteInTx(sourceCollectionId);
          await izDb.collections.update(sourceCollectionId, {
            updatedAt: now,
            ...(sourceStillComplete ? {} : { celebratedAt: null }),
          });
        }
        await izDb.collections.update(targetCollectionId, { updatedAt: now });
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}

/**
 * Atomically deletes a single İz, its itemMedia links, recalculates completion state,
 * and cleans up ONLY unreferenced media Blobs.
 */
export async function deleteIzAtomic(itemId: string): Promise<void> {
  try {
    await izDb.transaction(
      'rw',
      izDb.collections,
      izDb.collectionTargets,
      izDb.items,
      izDb.itemMedia,
      izDb.media,
      async () => {
        const item = await izDb.items.get(itemId);
        if (!item) return;

        const links = await izDb.itemMedia.where('itemId').equals(itemId).toArray();
        const candidateMediaIds = [
          ...links.map((l) => l.mediaId),
          item.imageAssetId,
        ].filter((id) => id.startsWith('media:'));

        await izDb.itemMedia.where('itemId').equals(itemId).delete();
        await izDb.items.delete(itemId);

        const stillComplete = await computeIsCompleteInTx(item.collectionId);
        await izDb.collections.update(item.collectionId, {
          updatedAt: Date.now(),
          ...(stillComplete ? {} : { celebratedAt: null }),
        });

        if (candidateMediaIds.length > 0) {
          await cleanupOrphanedMedia(candidateMediaIds);
        }
      }
    );
  } catch (err) {
    throw mapStorageError(err);
  }
}
