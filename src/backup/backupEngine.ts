import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';
import type {
  CollectionRecord,
  CollectionTargetRecord,
  ItemMediaRecord,
  IzRecord,
  MediaBlobRecord,
  MetaRecord,
  UserProfileRecord,
} from '../types/iz';
import { CURRENT_SCHEMA_VERSION, izDb, mapStorageError } from '../db/izDatabase';
import {
  decryptBytesWithPassword,
  ENCRYPTION_TYPE_AES_GCM,
  ENCRYPTION_TYPE_NONE,
  encryptBytesWithPassword,
  sha256Hex,
  type BackupEncryptionType,
  type EncryptionMetadata,
} from './backupCrypto';

export const BACKUP_FORMAT_VERSION = 1;
export const APPLICATION_VERSION = '1.1.0';
export const SUPPORTED_BACKUP_FORMAT_VERSIONS = [1];
export const SUPPORTED_DB_SCHEMA_VERSIONS = [3, 4];

// Documented safety limits for untrusted .izbackup archives
export const MAX_ARCHIVE_BYTES = 150 * 1024 * 1024; // 150 MB compressed
export const MAX_UNCOMPRESSED_BYTES = 350 * 1024 * 1024; // 350 MB uncompressed
export const MAX_ARCHIVE_ENTRIES = 2500;
export const MAX_SINGLE_MEDIA_BYTES = 25 * 1024 * 1024; // 25 MB per photo

export interface BackupManifest {
  formatVersion: number;
  databaseSchemaVersion: number;
  applicationVersion: string;
  createdAt: string; // ISO-8601
  collectionCount: number;
  itemCount: number;
  targetCount: number;
  mediaCount: number;
  encryptionType: BackupEncryptionType;
}

export interface EncryptedOuterManifest {
  formatVersion: number;
  databaseSchemaVersion: number;
  applicationVersion: string;
  createdAt: string;
  encryptionType: typeof ENCRYPTION_TYPE_AES_GCM;
  encryption: EncryptionMetadata;
}

interface MediaIndexEntry {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: number;
}

interface ChecksumsFile {
  algorithm: 'SHA-256';
  files: Record<string, string>;
}

export interface BackupProgressInfo {
  phase: 'snapshot' | 'media' | 'checksums' | 'archive' | 'encrypt' | 'done';
  message: string;
  processedMedia: number;
  totalMedia: number;
}

export interface CreatedBackupResult {
  blob: Blob;
  filename: string;
  manifest: BackupManifest;
  byteLength: number;
  encrypted: boolean;
}

export interface BackupInspectionResult {
  needsPassword: boolean;
  outerCreatedAt: string;
  encryptionType: BackupEncryptionType;
  preview?: ValidatedBackupPackage;
}

export interface ValidatedBackupPackage {
  manifest: BackupManifest;
  collections: CollectionRecord[];
  collectionTargets: CollectionTargetRecord[];
  items: IzRecord[];
  itemMedia: ItemMediaRecord[];
  media: MediaBlobRecord[];
  meta: MetaRecord[];
  profile: UserProfileRecord | null;
  checksumCount: number;
}

import {
  isCrossTabRestoreLocked,
  withCrossTabRestoreLock,
} from './crossTabLock';

export function isRestoreLocked(): boolean {
  return isCrossTabRestoreLocked();
}

function formatBackupFilename(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `Iz-Yedek-${y}-${m}-${d}.izbackup`;
}

function extensionForMime(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('gif')) return 'gif';
  return 'jpg';
}

function sanitizeArchiveMediaFilename(id: string, index: number, mimeType: string): string {
  const safeBase = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return `m_${String(index).padStart(4, '0')}_${safeBase}.${extensionForMime(mimeType)}`;
}

function isSafeArchivePath(entryPath: string): boolean {
  if (!entryPath || entryPath.length > 240) return false;
  if (entryPath.includes('\0') || entryPath.includes('\\')) return false;
  if (entryPath.startsWith('/') || entryPath.startsWith('.')) return false;
  if (/^[a-zA-Z]:/.test(entryPath)) return false;
  const segments = entryPath.split('/');
  return segments.every((s) => s.length > 0 && s !== '.' && s !== '..');
}

function looksLikeValidImageBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.byteLength < 8) return false;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return true;
  }
  // WebP: RIFF....WEBP
  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  // GIF: GIF87a / GIF89a
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return true;

  // Fallback check if mime claims image and non-empty
  return mimeType.toLowerCase().startsWith('image/') && bytes.byteLength > 16;
}

/**
 * Safely unpacks an untrusted ZIP buffer while enforcing entry count,
 * duplicate path, path traversal, and ZIP-bomb decompression bounds.
 */
function safeUnzipUntrusted(archiveBytes: Uint8Array): Record<string, Uint8Array> {
  if (archiveBytes.byteLength === 0) {
    throw new Error('Seçilen yedek dosyası boş.');
  }
  if (archiveBytes.byteLength > MAX_ARCHIVE_BYTES) {
    throw new Error('Yedek dosyası izin verilen maksimum boyutu (150 MB) aşıyor.');
  }

  let entryCount = 0;
  let totalUncompressed = 0;
  const seenNames = new Set<string>();
  let rejectionReason: string | null = null;

  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(archiveBytes, {
      filter(file) {
        entryCount += 1;
        if (entryCount > MAX_ARCHIVE_ENTRIES) {
          rejectionReason = 'Yedek arşivi izin verilen dosya sayısı sınırını aşıyor.';
          return false;
        }
        if (!isSafeArchivePath(file.name)) {
          rejectionReason = 'Yedek arşivinde geçersiz veya güvensiz dosya yolu tespit edildi.';
          return false;
        }
        if (seenNames.has(file.name)) {
          rejectionReason = 'Yedek arşivinde yinelenen dosya adı tespit edildi.';
          return false;
        }
        seenNames.add(file.name);

        const orig = file.originalSize || 0;
        const comp = Math.max(1, file.size || 1);
        if (orig > MAX_SINGLE_MEDIA_BYTES * 2) {
          rejectionReason = 'Yedek arşivindeki tek bir dosya izin verilen boyut sınırını aşıyor.';
          return false;
        }
        if (orig > 20 * 1024 * 1024 && orig / comp > 80) {
          rejectionReason = 'Yedek dosyası olağandışı sıkıştırma oranı nedeniyle reddedildi.';
          return false;
        }

        totalUncompressed += orig;
        if (totalUncompressed > MAX_UNCOMPRESSED_BYTES) {
          rejectionReason = 'Yedek arşivinin açılmış boyutu güvenli sınırı (350 MB) aşıyor.';
          return false;
        }
        return true;
      },
    });
  } catch {
    throw new Error('Geçersiz veya bozuk yedek dosyası. Lütfen geçerli bir .izbackup dosyası seçin.');
  }

  if (rejectionReason) {
    throw new Error(rejectionReason);
  }

  // Secondary check on actual decompressed bytes
  let actualTotal = 0;
  for (const data of Object.values(files)) {
    actualTotal += data.byteLength;
    if (actualTotal > MAX_UNCOMPRESSED_BYTES) {
      throw new Error('Yedek arşivinin açılmış boyutu güvenli sınırı aşıyor.');
    }
  }

  return files;
}

function parseJsonSafe<T>(bytes: Uint8Array | undefined, label: string): T {
  if (!bytes) {
    throw new Error(`Yedek dosyasında zorunlu bölüm eksik: ${label}`);
  }
  try {
    return JSON.parse(strFromU8(bytes)) as T;
  } catch {
    throw new Error(`Yedek dosyasındaki ${label} bölümü okunamadı veya bozuk.`);
  }
}

/**
 * Creates a consistent, verified .izbackup ZIP archive from a single readonly IndexedDB snapshot.
 */
export async function createFullBackup(options?: {
  password?: string;
  onProgress?: (info: BackupProgressInfo) => void;
}): Promise<CreatedBackupResult> {
  if (isRestoreLocked()) {
    throw new Error('Geri yükleme devam ederken yedek oluşturulamaz.');
  }

  const password = options?.password?.trim() || '';
  const encrypted = password.length > 0;
  const emit = options?.onProgress;

  try {
    emit?.({
      phase: 'snapshot',
      message: 'Veri anlık görüntüsü alınıyor...',
      processedMedia: 0,
      totalMedia: 0,
    });

    // Single atomic readonly transaction guarantees relational consistency across all 7 tables
    const snapshot = await izDb.transaction(
      'r',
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
        const [collections, collectionTargets, items, itemMedia, media, meta, profile] =
          await Promise.all([
            izDb.collections.toArray(),
            izDb.collectionTargets.toArray(),
            izDb.items.toArray(),
            izDb.itemMedia.toArray(),
            izDb.media.toArray(),
            izDb.meta.toArray(),
            izDb.profile.get('local-user'),
          ]);
        return {
          collections,
          collectionTargets,
          items,
          itemMedia,
          media,
          meta,
          profile: profile ?? null,
        };
      }
    );

    const createdAtIso = new Date().toISOString();
    const innerManifest: BackupManifest = {
      formatVersion: BACKUP_FORMAT_VERSION,
      databaseSchemaVersion: CURRENT_SCHEMA_VERSION,
      applicationVersion: APPLICATION_VERSION,
      createdAt: createdAtIso,
      collectionCount: snapshot.collections.length,
      itemCount: snapshot.items.length,
      targetCount: snapshot.collectionTargets.length,
      mediaCount: snapshot.media.length,
      encryptionType: encrypted ? ENCRYPTION_TYPE_AES_GCM : ENCRYPTION_TYPE_NONE,
    };

    // Only export safe metadata (never secrets)
    const safeMeta = snapshot.meta.filter(
      (m) =>
        m.key === 'demoSeeded' ||
        m.key === 'schemaVersion' ||
        m.key === 'backupReminderEnabled'
    );

    const archiveEntries: Zippable = {};
    const checksumFiles: Record<string, string> = {};

    const addFile = async (entryPath: string, bytes: Uint8Array, compress: boolean) => {
      checksumFiles[entryPath] = await sha256Hex(bytes);
      archiveEntries[entryPath] = compress ? [bytes, { level: 6 }] : [bytes, { level: 0 }];
    };

    const mediaIndex: MediaIndexEntry[] = [];
    const totalMedia = snapshot.media.length;

    for (let i = 0; i < totalMedia; i++) {
      const m = snapshot.media[i];
      emit?.({
        phase: 'media',
        message: `Fotoğraflar hazırlanıyor (${i + 1}/${totalMedia})...`,
        processedMedia: i + 1,
        totalMedia,
      });

      const buffer = await m.blob.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const filename = sanitizeArchiveMediaFilename(m.id, i, m.mimeType || 'image/jpeg');
      const mediaPath = `media/${filename}`;

      mediaIndex.push({
        id: m.id,
        filename,
        mimeType: m.mimeType || 'image/jpeg',
        size: bytes.byteLength,
        width: m.width,
        height: m.height,
        createdAt: m.createdAt,
      });

      // Store binary photo without wasteful re-compression (level: 0)
      await addFile(mediaPath, bytes, false);
    }

    emit?.({
      phase: 'checksums',
      message: 'Bütünlük doğrulama kodları hesaplanıyor...',
      processedMedia: totalMedia,
      totalMedia,
    });

    await addFile('manifest.json', strToU8(JSON.stringify(innerManifest, null, 2)), true);
    await addFile('data/collections.json', strToU8(JSON.stringify(snapshot.collections)), true);
    await addFile(
      'data/profile.json',
      strToU8(JSON.stringify(snapshot.profile)),
      true
    );
    await addFile(
      'data/collectionTargets.json',
      strToU8(JSON.stringify(snapshot.collectionTargets)),
      true
    );
    await addFile('data/items.json', strToU8(JSON.stringify(snapshot.items)), true);
    await addFile('data/itemMedia.json', strToU8(JSON.stringify(snapshot.itemMedia)), true);
    await addFile('data/mediaIndex.json', strToU8(JSON.stringify(mediaIndex)), true);
    await addFile('data/meta.json', strToU8(JSON.stringify(safeMeta)), true);

    const checksumsDoc: ChecksumsFile = {
      algorithm: 'SHA-256',
      files: checksumFiles,
    };
    archiveEntries['checksums.json'] = [strToU8(JSON.stringify(checksumsDoc, null, 2)), { level: 6 }];

    emit?.({
      phase: 'archive',
      message: 'Yedek arşivi paketleniyor...',
      processedMedia: totalMedia,
      totalMedia,
    });

    const innerZipBytes = zipSync(archiveEntries);
    let finalBytes: Uint8Array = innerZipBytes;

    if (encrypted) {
      emit?.({
        phase: 'encrypt',
        message: 'Yedek AES-256-GCM ile şifreleniyor...',
        processedMedia: totalMedia,
        totalMedia,
      });

      const { ciphertext, metadata } = await encryptBytesWithPassword(innerZipBytes, password);
      const outerManifest: EncryptedOuterManifest = {
        formatVersion: BACKUP_FORMAT_VERSION,
        databaseSchemaVersion: CURRENT_SCHEMA_VERSION,
        applicationVersion: APPLICATION_VERSION,
        createdAt: createdAtIso,
        encryptionType: ENCRYPTION_TYPE_AES_GCM,
        encryption: metadata,
      };

      finalBytes = zipSync({
        'manifest.json': [strToU8(JSON.stringify(outerManifest, null, 2)), { level: 6 }],
        'payload.enc': [ciphertext, { level: 0 }],
      });
    }

    const finalCopy = new Uint8Array(finalBytes.byteLength);
    finalCopy.set(finalBytes);
    const blob = new Blob([finalCopy.buffer], { type: 'application/octet-stream' });
    const filename = formatBackupFilename(new Date(createdAtIso));

    // Persist lastBackupCreatedAt metadata ONLY after archive generation succeeds
    await izDb.meta.bulkPut([
      { key: 'lastBackupCreatedAt', value: Date.now() },
      { key: 'backupFormatVersion', value: BACKUP_FORMAT_VERSION },
    ]);

    emit?.({
      phase: 'done',
      message: 'Yedek hazır.',
      processedMedia: totalMedia,
      totalMedia,
    });

    return {
      blob,
      filename,
      manifest: innerManifest,
      byteLength: blob.size,
      encrypted,
    };
  } catch (err) {
    if (err instanceof Error && !('name' in err && err.name === 'QuotaExceededError')) {
      throw err;
    }
    throw mapStorageError(err);
  }
}

/**
 * Inspects an untrusted .izbackup File.
 * - If unencrypted, validates everything immediately and returns a full ValidatedBackupPackage.
 * - If encrypted, validates the outer envelope and returns needsPassword: true without leaking private info.
 */
export async function inspectBackupFile(
  file: File,
  password?: string
): Promise<BackupInspectionResult> {
  if (file.size === 0) {
    throw new Error('Seçilen dosya boş.');
  }
  if (file.size > MAX_ARCHIVE_BYTES) {
    throw new Error('Seçilen yedek dosyası çok büyük (en fazla 150 MB).');
  }

  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const outerFiles = safeUnzipUntrusted(rawBytes);

  const rawManifest = parseJsonSafe<Partial<BackupManifest & EncryptedOuterManifest>>(
    outerFiles['manifest.json'],
    'manifest.json'
  );

  if (
    typeof rawManifest.formatVersion !== 'number' ||
    !SUPPORTED_BACKUP_FORMAT_VERSIONS.includes(rawManifest.formatVersion)
  ) {
    throw new Error(
      `Desteklenmeyen yedek format sürümü (${String(rawManifest.formatVersion ?? 'bilinmiyor')}).`
    );
  }

  if (
    typeof rawManifest.databaseSchemaVersion !== 'number' ||
    !SUPPORTED_DB_SCHEMA_VERSIONS.includes(rawManifest.databaseSchemaVersion)
  ) {
    throw new Error(
      `Desteklenmeyen veritabanı şema sürümü (v${String(rawManifest.databaseSchemaVersion ?? '?')}).`
    );
  }

  if (rawManifest.encryptionType === ENCRYPTION_TYPE_AES_GCM) {
    if (!rawManifest.encryption || !outerFiles['payload.enc']) {
      throw new Error('Şifreli yedek dosyası eksik veya bozuk.');
    }

    if (!password) {
      return {
        needsPassword: true,
        outerCreatedAt: rawManifest.createdAt || '',
        encryptionType: ENCRYPTION_TYPE_AES_GCM,
      };
    }

    const decryptedZipBytes = await decryptBytesWithPassword(
      outerFiles['payload.enc'],
      password,
      rawManifest.encryption
    );

    const innerFiles = safeUnzipUntrusted(decryptedZipBytes);
    const validated = await validateUnencryptedBackupFiles(innerFiles);
    return {
      needsPassword: false,
      outerCreatedAt: validated.manifest.createdAt,
      encryptionType: ENCRYPTION_TYPE_AES_GCM,
      preview: validated,
    };
  }

  if (rawManifest.encryptionType !== ENCRYPTION_TYPE_NONE) {
    throw new Error('Bilinmeyen yedek şifreleme türü.');
  }

  const validated = await validateUnencryptedBackupFiles(outerFiles);
  return {
    needsPassword: false,
    outerCreatedAt: validated.manifest.createdAt,
    encryptionType: ENCRYPTION_TYPE_NONE,
    preview: validated,
  };
}

async function validateUnencryptedBackupFiles(
  files: Record<string, Uint8Array>
): Promise<ValidatedBackupPackage> {
  const manifest = parseJsonSafe<BackupManifest>(files['manifest.json'], 'manifest.json');
  const checksums = parseJsonSafe<ChecksumsFile>(files['checksums.json'], 'checksums.json');

  if (checksums.algorithm !== 'SHA-256' || !checksums.files || typeof checksums.files !== 'object') {
    throw new Error('Yedek bütünlük doğrulama dosyası (checksums.json) geçersiz.');
  }

  // 1. Verify every SHA-256 checksum
  const checksumEntries = Object.entries(checksums.files);
  if (checksumEntries.length === 0) {
    throw new Error('Yedek bütünlük tablosu boş.');
  }
  for (const [entryPath, expectedHash] of checksumEntries) {
    if (!isSafeArchivePath(entryPath)) {
      throw new Error('Bütünlük tablosunda geçersiz dosya yolu tespit edildi.');
    }
    const fileBytes = files[entryPath];
    if (!fileBytes) {
      throw new Error(`Yedek dosyasında eksik veri bulundu: ${entryPath}`);
    }
    const actualHash = await sha256Hex(fileBytes);
    if (actualHash !== expectedHash) {
      throw new Error(
        `Yedek bütünlüğü doğrulanamadı (${entryPath}). Dosya bozulmuş veya değiştirilmiş olabilir.`
      );
    }
  }

  // Ensure all required core data files were covered by checksums
  for (const reqPath of [
    'manifest.json',
    'data/collections.json',
    'data/collectionTargets.json',
    'data/items.json',
    'data/itemMedia.json',
    'data/mediaIndex.json',
    'data/meta.json',
  ]) {
    if (!checksums.files[reqPath]) {
      throw new Error(`Zorunlu dosya bütünlük doğrulaması eksik: ${reqPath}`);
    }
  }

  // 2. Parse & validate records
  const collections = parseJsonSafe<CollectionRecord[]>(
    files['data/collections.json'],
    'data/collections.json'
  );
  const collectionTargets = parseJsonSafe<CollectionTargetRecord[]>(
    files['data/collectionTargets.json'],
    'data/collectionTargets.json'
  );
  const items = parseJsonSafe<IzRecord[]>(files['data/items.json'], 'data/items.json');
  const itemMedia = parseJsonSafe<ItemMediaRecord[]>(
    files['data/itemMedia.json'],
    'data/itemMedia.json'
  );
  const mediaIndex = parseJsonSafe<MediaIndexEntry[]>(
    files['data/mediaIndex.json'],
    'data/mediaIndex.json'
  );
  const meta = parseJsonSafe<MetaRecord[]>(files['data/meta.json'], 'data/meta.json');

  if (
    !Array.isArray(collections) ||
    !Array.isArray(collectionTargets) ||
    !Array.isArray(items) ||
    !Array.isArray(itemMedia) ||
    !Array.isArray(mediaIndex) ||
    !Array.isArray(meta)
  ) {
    throw new Error('Yedek veri yapısı beklenen şemayla uyuşmuyor.');
  }

  // 3. Verify manifest counts match actual records
  if (
    manifest.collectionCount !== collections.length ||
    manifest.itemCount !== items.length ||
    manifest.targetCount !== collectionTargets.length ||
    manifest.mediaCount !== mediaIndex.length
  ) {
    throw new Error('Yedek manifest kayıt sayıları arşiv içeriğiyle uyuşmuyor.');
  }

  // 4. Verify unique IDs & relational integrity
  const colIds = new Set<string>();
  for (const c of collections) {
    if (!c || typeof c.id !== 'string' || typeof c.title !== 'string') {
      throw new Error('Geçersiz koleksiyon kaydı tespit edildi.');
    }
    if (colIds.has(c.id)) {
      throw new Error('Yedekte yinelenen koleksiyon kimliği bulundu.');
    }
    colIds.add(c.id);
  }

  const targetById = new Map<string, CollectionTargetRecord>();
  for (const t of collectionTargets) {
    if (!t || typeof t.id !== 'string' || typeof t.collectionId !== 'string') {
      throw new Error('Geçersiz hedef kaydı tespit edildi.');
    }
    if (targetById.has(t.id)) {
      throw new Error('Yedekte yinelenen hedef kimliği bulundu.');
    }
    if (!colIds.has(t.collectionId)) {
      throw new Error('Yedekte geçersiz koleksiyon bağlantısına sahip hedef bulundu.');
    }
    targetById.set(t.id, t);
  }

  const itemIds = new Set<string>();
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || typeof item.collectionId !== 'string') {
      throw new Error('Geçersiz iz kaydı tespit edildi.');
    }
    if (itemIds.has(item.id)) {
      throw new Error('Yedekte yinelenen iz kimliği bulundu.');
    }
    if (!colIds.has(item.collectionId)) {
      throw new Error('Yedekte eksik koleksiyona bağlı iz kaydı bulundu.');
    }
    if (item.targetId) {
      const target = targetById.get(item.targetId);
      if (!target || target.collectionId !== item.collectionId) {
        throw new Error('Yedekte tutarsız hedef bağlantısı tespit edildi.');
      }
    }
    itemIds.add(item.id);
  }

  // 5. Reconstruct & validate binary media Blobs
  const mediaIds = new Set<string>();
  const mediaRecords: MediaBlobRecord[] = [];
  for (const entry of mediaIndex) {
    if (!entry || typeof entry.id !== 'string' || typeof entry.filename !== 'string') {
      throw new Error('Geçersiz medya dizin kaydı.');
    }
    if (mediaIds.has(entry.id)) {
      throw new Error('Yedekte yinelenen medya kimliği bulundu.');
    }
    const mediaPath = `media/${entry.filename}`;
    if (!isSafeArchivePath(mediaPath)) {
      throw new Error('Geçersiz medya dosya yolu.');
    }
    const mediaBytes = files[mediaPath];
    if (!mediaBytes) {
      throw new Error(`Yedekte eksik fotoğraf dosyası: ${entry.filename}`);
    }
    if (mediaBytes.byteLength > MAX_SINGLE_MEDIA_BYTES) {
      throw new Error('Yedekteki bir fotoğraf izin verilen boyut sınırını aşıyor.');
    }
    if (!looksLikeValidImageBytes(mediaBytes, entry.mimeType || '')) {
      throw new Error(`Desteklenmeyen veya bozuk görsel dosyası: ${entry.filename}`);
    }

    const byteCopy = new Uint8Array(mediaBytes.byteLength);
    byteCopy.set(mediaBytes);
    mediaIds.add(entry.id);
    mediaRecords.push({
      id: entry.id,
      blob: new Blob([byteCopy.buffer], { type: entry.mimeType || 'image/jpeg' }),
      mimeType: entry.mimeType || 'image/jpeg',
      width: entry.width,
      height: entry.height,
      createdAt: entry.createdAt || Date.now(),
    });
  }

  // 6. Validate all media:* references resolve cleanly
  const linkIds = new Set<string>();
  for (const link of itemMedia) {
    if (!link || typeof link.id !== 'string' || !itemIds.has(link.itemId)) {
      throw new Error('Yedekte geçersiz fotoğraf ilişkisi (itemMedia) bulundu.');
    }
    if (linkIds.has(link.id)) {
      throw new Error('Yedekte yinelenen fotoğraf ilişkisi kimliği bulundu.');
    }
    linkIds.add(link.id);
    if (link.mediaId.startsWith('media:') && !mediaIds.has(link.mediaId)) {
      throw new Error(`Yedekte eksik fotoğraf kaydı referansı: ${link.mediaId}`);
    }
  }

  for (const c of collections) {
    if (c.coverAssetId?.startsWith('media:') && !mediaIds.has(c.coverAssetId)) {
      throw new Error('Yedekte eksik koleksiyon kapağı fotoğrafı bulundu.');
    }
    if (c.heroAssetId?.startsWith('media:') && !mediaIds.has(c.heroAssetId)) {
      throw new Error('Yedekte eksik koleksiyon üst fotoğrafı bulundu.');
    }
  }
  for (const i of items) {
    if (i.imageAssetId?.startsWith('media:') && !mediaIds.has(i.imageAssetId)) {
      throw new Error('Yedekte eksik iz ana fotoğrafı bulundu.');
    }
  }

  // Optional profile record (present in v1.0.0+ backups; safely absent in legacy Phase 05/06 backups)
  let profile: UserProfileRecord | null = null;
  if (files['data/profile.json']) {
    const rawProfile = parseJsonSafe<UserProfileRecord | null>(
      files['data/profile.json'],
      'data/profile.json'
    );
    if (rawProfile && typeof rawProfile === 'object') {
      if (
        rawProfile.avatarMediaId &&
        rawProfile.avatarMediaId.startsWith('media:') &&
        !mediaIds.has(rawProfile.avatarMediaId)
      ) {
        throw new Error('Yedekte eksik profil fotoğrafı kaydı bulundu.');
      }
      profile = {
        id: 'local-user',
        displayName: typeof rawProfile.displayName === 'string' ? rawProfile.displayName.slice(0, 40) : '',
        bio: typeof rawProfile.bio === 'string' ? rawProfile.bio.slice(0, 140) : '',
        avatarMediaId: typeof rawProfile.avatarMediaId === 'string' ? rawProfile.avatarMediaId : null,
        onboardingCompleted: true,
        createdAt: typeof rawProfile.createdAt === 'number' ? rawProfile.createdAt : Date.now(),
        updatedAt: typeof rawProfile.updatedAt === 'number' ? rawProfile.updatedAt : Date.now(),
      };
    }
  }

  return {
    manifest,
    collections,
    collectionTargets,
    items,
    itemMedia,
    media: mediaRecords,
    meta,
    profile,
    checksumCount: checksumEntries.length,
  };
}

/**
 * Atomically replaces all local IndexedDB data with a fully validated backup package.
 * If ANY error occurs (including QuotaExceededError), IndexedDB automatically rolls back
 * the entire transaction, leaving the user's previous data 100% untouched.
 */
export async function restoreValidatedBackupAtomic(
  pkg: ValidatedBackupPackage
): Promise<{
  collections: number;
  items: number;
  targets: number;
  media: number;
}> {
  return withCrossTabRestoreLock(async () => {
    try {
      const now = Date.now();
      const nextMeta: MetaRecord[] = [
        ...pkg.meta.filter((m) => m.key !== 'lastRestoreAt' && m.key !== 'schemaVersion'),
        { key: 'demoSeeded', value: true },
        { key: 'schemaVersion', value: CURRENT_SCHEMA_VERSION },
        { key: 'lastRestoreAt', value: now },
        { key: 'backupFormatVersion', value: pkg.manifest.formatVersion },
      ];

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
          await Promise.all([
            izDb.collections.clear(),
            izDb.collectionTargets.clear(),
            izDb.items.clear(),
            izDb.itemMedia.clear(),
            izDb.media.clear(),
            izDb.meta.clear(),
            izDb.profile.clear(),
          ]);

          if (pkg.collections.length > 0) await izDb.collections.bulkAdd(pkg.collections);
          if (pkg.collectionTargets.length > 0) {
            await izDb.collectionTargets.bulkAdd(pkg.collectionTargets);
          }
          if (pkg.items.length > 0) await izDb.items.bulkAdd(pkg.items);
          if (pkg.itemMedia.length > 0) await izDb.itemMedia.bulkAdd(pkg.itemMedia);
          if (pkg.media.length > 0) await izDb.media.bulkAdd(pkg.media);
          await izDb.meta.bulkPut(nextMeta);
          await izDb.profile.put(
            pkg.profile ?? {
              id: 'local-user',
              displayName: '',
              bio: '',
              avatarMediaId: null,
              onboardingCompleted: true,
              createdAt: now,
              updatedAt: now,
            }
          );
        }
      );

      // Post-restore integrity verification
      const [cCount, iCount, tCount, mCount] = await Promise.all([
        izDb.collections.count(),
        izDb.items.count(),
        izDb.collectionTargets.count(),
        izDb.media.count(),
      ]);

      if (
        cCount !== pkg.collections.length ||
        iCount !== pkg.items.length ||
        tCount !== pkg.collectionTargets.length ||
        mCount !== pkg.media.length
      ) {
        throw new Error('Geri yükleme sonrası kayıt doğrulaması uyuşmadı.');
      }

      return {
        collections: cCount,
        items: iCount,
        targets: tCount,
        media: mCount,
      };
    } catch (err) {
      throw mapStorageError(err);
    }
  });
}

export async function saveOrShareBackupFile(
  blob: Blob,
  filename: string
): Promise<'shared' | 'downloaded'> {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  ) {
    try {
      const file = new File([blob], filename, { type: 'application/octet-stream' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'İz Yedek Dosyası',
          files: [file],
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw err;
      }
      // Fall through to standard download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
