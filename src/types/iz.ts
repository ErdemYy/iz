export type CollectionCategoryId =
  | 'seyahatler'
  | 'deneyimler'
  | 'kitaplar'
  | 'filmler'
  | 'projeler'
  | 'basarilar'
  | 'spor'
  | 'ogrenme'
  | 'anilar'
  | 'diger';

export type CollectionType = 'free' | 'numeric' | 'checklist';

export type CollectionSortOption = 'newest' | 'oldest' | 'alphabetical' | 'most_items';

export type TargetFilterOption = 'all' | 'completed' | 'pending';

export type TabId = 'home' | 'collections' | 'profile';

export type ShareCardStyle = 'classic' | 'full_photo';

export const MAX_PHOTOS_PER_IZ = 10;
export const MAX_CUSTOM_TARGETS = 200;

/** Persisted in IndexedDB `collections` table (v3 adds collectionType, templateId, templateVersion, celebratedAt) */
export interface CollectionRecord {
  id: string;
  title: string;
  category: CollectionCategoryId;
  collectionType?: CollectionType;
  templateId?: string | null;
  templateVersion?: number | null;
  celebratedAt?: number | null;
  /** 'preset:<id>', 'media:<id>', or null (uses category default cover) */
  coverAssetId: string | null;
  /** Optional distinct detail hero asset */
  heroAssetId?: string | null;
  /** Positive integer for numeric goal collections; null for free or checklist collections */
  goalCount: number | null;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

/** Persisted in IndexedDB `collectionTargets` table (v3 — ordered checklist targets) */
export interface CollectionTargetRecord {
  id: string;
  collectionId: string;
  templateTargetId: string | null;
  title: string;
  description?: string;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

/** Persisted in IndexedDB `items` table (v3 adds nullable targetId) */
export interface IzRecord {
  id: string;
  collectionId: string;
  targetId?: string | null;
  title: string;
  date: string; // YYYY-MM-DD
  formattedDate: string;
  /** Main photo asset ID synced with itemMedia[sortOrder=0] */
  imageAssetId: string;
  imageAlt: string;
  story?: string;
  locationLabel?: string;
  isFavorite?: boolean;
  favoriteAt?: number | null;
  createdAt: number;
  updatedAt: number;
}

/** Persisted in IndexedDB `itemMedia` table (v2 — ordered multi-photo gallery) */
export interface ItemMediaRecord {
  id: string;
  itemId: string;
  mediaId: string;
  sortOrder: number;
  createdAt: number;
}

/** Persisted in IndexedDB `media` table as native Blob */
export interface MediaBlobRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  width?: number;
  height?: number;
  createdAt: number;
}

export interface MetaRecord {
  key: string;
  value: string | number | boolean;
}

/** Persisted in IndexedDB `profile` table (v4 — local personal profile) */
export interface UserProfileRecord {
  id: 'local-user';
  displayName: string;
  avatarMediaId: string | null;
  bio: string;
  onboardingCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

/** Hydrated photo entry for UI rendering */
export interface IzPhotoView {
  id: string;
  mediaId: string;
  url: string;
  alt: string;
  sortOrder: number;
}

/** Hydrated UI view model for an individual İz */
export interface IzItemView {
  id: string;
  collectionId: string;
  targetId: string | null;
  collectionTitle?: string;
  collectionCategory?: CollectionCategoryId;
  title: string;
  date: string;
  formattedDate: string;
  imageAssetId: string;
  imageUrl: string;
  imageAlt: string;
  story: string;
  locationLabel: string;
  isFavorite: boolean;
  favoriteAt: number | null;
  photos: IzPhotoView[];
  createdAt: number;
  updatedAt: number;
}

/** Hydrated UI view model for a checklist target (completion derived from linkedItems) */
export interface CollectionTargetView {
  id: string;
  collectionId: string;
  templateTargetId: string | null;
  title: string;
  description: string;
  sortOrder: number;
  isCompleted: boolean;
  linkedItems: IzItemView[];
  coverUrl: string | null;
  completedAt: number | null;
}

/** Hydrated UI view model for a Collection */
export interface CollectionView {
  id: string;
  title: string;
  category: CollectionCategoryId;
  collectionType: CollectionType;
  templateId: string | null;
  templateVersion: number | null;
  celebratedAt: number | null;
  coverAssetId: string | null;
  heroAssetId?: string | null;
  coverUrl: string;
  coverAlt: string;
  heroUrl: string;
  heroAlt: string;
  goalCount: number | null;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
  itemCount: number;
  targets: CollectionTargetView[];
  /** For checklist: unique completed targets; for numeric: itemCount; for free: 0 */
  completedTargetCount: number;
  /** For checklist: targets.length; for numeric: goalCount; for free: 0 */
  totalTargetCount: number;
  /** Real visual progress 0..1 when goal-based or checklist; null for free */
  progress: number | null;
  /** Derived strictly from real items/targets */
  isCompleted: boolean;
  completedAt: number | null;
  items: IzItemView[];
}

export interface UserProfile {
  displayName: string;
  bio: string;
  avatarMediaId: string | null;
  avatarUrl: string | null;
  onboardingCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}
