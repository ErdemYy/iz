export const ENCRYPTION_TYPE_NONE = 'none' as const;
export const ENCRYPTION_TYPE_AES_GCM = 'aes-256-gcm-pbkdf2-sha256' as const;

export type BackupEncryptionType =
  | typeof ENCRYPTION_TYPE_NONE
  | typeof ENCRYPTION_TYPE_AES_GCM;

export interface EncryptionMetadata {
  algorithm: 'AES-GCM';
  keyLengthBits: 256;
  kdf: 'PBKDF2';
  hash: 'SHA-256';
  iterations: number;
  saltBase64: string;
  ivBase64: string;
}

export const PBKDF2_DEFAULT_ITERATIONS = 600_000;
export const PBKDF2_MIN_ITERATIONS = 100_000;
export const PBKDF2_MAX_ITERATIONS = 1_000_000;

export function isWebCryptoSupported(): boolean {
  return (
    typeof crypto !== 'undefined' &&
    typeof crypto.subtle !== 'undefined' &&
    typeof crypto.getRandomValues === 'function'
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function sha256Hex(data: Uint8Array): Promise<string> {
  if (!isWebCryptoSupported()) {
    throw new Error('Bu tarayıcıda kriptografik bütünlük doğrulaması (Web Crypto) desteklenmiyor.');
  }
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const view = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < view.length; i++) {
    hex += view[i].toString(16).padStart(2, '0');
  }
  return hex;
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const saltCopy = new Uint8Array(salt.byteLength);
  saltCopy.set(salt);

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltCopy.buffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptBytesWithPassword(
  plaintext: Uint8Array,
  password: string
): Promise<{ ciphertext: Uint8Array; metadata: EncryptionMetadata }> {
  if (!isWebCryptoSupported()) {
    throw new Error(
      'Bu tarayıcıda güvenli şifreleme (Web Crypto API) desteklenmiyor. Şifreli yedek oluşturulamadı.'
    );
  }
  if (!password || password.length < 6) {
    throw new Error('Şifreli yedek için parola en az 6 karakter olmalıdır.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt, PBKDF2_DEFAULT_ITERATIONS);

  const plainCopy = new Uint8Array(plaintext.byteLength);
  plainCopy.set(plaintext);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plainCopy.buffer
  );

  return {
    ciphertext: new Uint8Array(encryptedBuffer),
    metadata: {
      algorithm: 'AES-GCM',
      keyLengthBits: 256,
      kdf: 'PBKDF2',
      hash: 'SHA-256',
      iterations: PBKDF2_DEFAULT_ITERATIONS,
      saltBase64: bytesToBase64(salt),
      ivBase64: bytesToBase64(iv),
    },
  };
}

export async function decryptBytesWithPassword(
  ciphertext: Uint8Array,
  password: string,
  metadata: EncryptionMetadata
): Promise<Uint8Array> {
  if (!isWebCryptoSupported()) {
    throw new Error(
      'Bu tarayıcıda güvenli şifre çözme (Web Crypto API) desteklenmiyor.'
    );
  }

  if (
    metadata.algorithm !== 'AES-GCM' ||
    metadata.keyLengthBits !== 256 ||
    metadata.kdf !== 'PBKDF2' ||
    metadata.hash !== 'SHA-256'
  ) {
    throw new Error('Desteklenmeyen veya geçersiz şifreleme parametreleri.');
  }

  if (
    !Number.isInteger(metadata.iterations) ||
    metadata.iterations < PBKDF2_MIN_ITERATIONS ||
    metadata.iterations > PBKDF2_MAX_ITERATIONS
  ) {
    throw new Error('Yedek dosyasındaki parola türetme parametreleri güvenli sınırların dışında.');
  }

  let salt: Uint8Array;
  let iv: Uint8Array;
  try {
    salt = base64ToBytes(metadata.saltBase64);
    iv = base64ToBytes(metadata.ivBase64);
  } catch {
    throw new Error('Şifreleme meta verisi bozuk.');
  }

  if (salt.byteLength < 16 || iv.byteLength !== 12) {
    throw new Error('Geçersiz salt veya IV uzunluğu.');
  }

  const key = await deriveAesKey(password, salt, metadata.iterations);
  const cipherCopy = new Uint8Array(ciphertext.byteLength);
  cipherCopy.set(ciphertext);
  const ivCopy = new Uint8Array(iv.byteLength);
  ivCopy.set(iv);

  try {
    const plainBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivCopy },
      key,
      cipherCopy.buffer
    );
    return new Uint8Array(plainBuffer);
  } catch {
    throw new Error('Parola hatalı veya yedek dosyası bozulmuş.');
  }
}
