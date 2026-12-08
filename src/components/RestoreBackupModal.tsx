import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  createFullBackup,
  inspectBackupFile,
  restoreValidatedBackupAtomic,
  saveOrShareBackupFile,
  type ValidatedBackupPackage,
} from '../backup/backupEngine';
import { ENCRYPTION_TYPE_AES_GCM } from '../backup/backupCrypto';
import { CheckCircleIcon, CloseIcon, LockIcon, UploadIcon } from './Icons';

interface RestoreBackupModalProps {
  isOpen: boolean;
  hasExistingData: boolean;
  onClose: () => void;
  onRestoreSuccess: () => Promise<void>;
  onFeedback: (msg: string) => void;
}

type RestoreStep =
  | 'pick'
  | 'password'
  | 'preview'
  | 'confirm'
  | 'restoring'
  | 'success';

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

function formatIsoDateTr(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const RestoreBackupModal: React.FC<RestoreBackupModalProps> = ({
  isOpen,
  hasExistingData,
  onClose,
  onRestoreSuccess,
  onFeedback,
}) => {
  const [step, setStep] = useState<RestoreStep>('pick');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [validatedPkg, setValidatedPkg] = useState<ValidatedBackupPackage | null>(null);
  const [restoredCounts, setRestoredCounts] = useState<{
    collections: number;
    items: number;
    targets: number;
    media: number;
  } | null>(null);

  const [busy, setBusy] = useState(false);
  const [safetyBackupBusy, setSafetyBackupBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep('pick');
      setSelectedFile(null);
      setPassword('');
      setValidatedPkg(null);
      setRestoredCounts(null);
      setBusy(false);
      setSafetyBackupBusy(false);
      setError(null);
    }
  }, [isOpen]);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setSelectedFile(file);
    setPassword('');
    setError(null);
    setBusy(true);

    try {
      const inspection = await inspectBackupFile(file);
      if (inspection.needsPassword) {
        setStep('password');
      } else if (inspection.preview) {
        setValidatedPkg(inspection.preview);
        setStep('preview');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Yedek dosyası doğrulanamadı.'
      );
      setStep('pick');
    } finally {
      setBusy(false);
    }
  };

  const handleDecryptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !password || busy) return;

    setBusy(true);
    setError(null);
    try {
      const inspection = await inspectBackupFile(selectedFile, password);
      if (inspection.preview) {
        setPassword('');
        setValidatedPkg(inspection.preview);
        setStep('preview');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Parola doğrulanamadı veya dosya bozuk.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSafetyBackupFirst = async () => {
    if (safetyBackupBusy) return;
    setSafetyBackupBusy(true);
    setError(null);
    try {
      const created = await createFullBackup();
      await saveOrShareBackupFile(created.blob, created.filename);
      onFeedback('Mevcut verilerin güvenlik yedeği oluşturuldu');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(
        err instanceof Error
          ? err.message
          : 'Güvenlik yedeği oluşturulamadı.'
      );
    } finally {
      setSafetyBackupBusy(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!validatedPkg || busy) return;
    setBusy(true);
    setError(null);
    setStep('restoring');
    try {
      const counts = await restoreValidatedBackupAtomic(validatedPkg);
      setRestoredCounts(counts);
      await onRestoreSuccess();
      setStep('success');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Geri yükleme tamamlanamadı. Mevcut verilerin korundu.'
      );
      setStep('confirm');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-backup-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#F7F5F4] md:bg-black/22 md:backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 24, opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative flex flex-col w-full h-[100dvh] md:h-auto md:max-h-[90dvh] md:max-w-[436px] bg-[#F7F5F4] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(24,20,20,0.18)] overflow-y-auto no-scrollbar"
            style={{
              paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
              paddingBottom: 'max(26px, calc(16px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            {/* Header */}
            <div className="px-[24px] pt-1 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 'restoring'}
                aria-label="Kapat"
                onClick={onClose}
                className="-ml-[8px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer disabled:opacity-40"
              >
                <CloseIcon size={21} />
              </button>
              <h1
                id="restore-backup-heading"
                className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]"
              >
                Yedekten Geri Yükle
              </h1>
              <span className="w-[34px]" aria-hidden="true" />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".izbackup,application/octet-stream,application/zip"
              aria-label="Yedek dosyası seç"
              onChange={handleFilePicked}
              className="sr-only"
            />

            {/* STEP 1: Pick File */}
            {step === 'pick' && (
              <div className="px-[24px] mt-6 flex-1 flex flex-col">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-[24px] bg-white/86 border border-dashed border-[#CFC9CA] px-6 py-12 flex flex-col items-center text-center cursor-pointer hover:bg-white transition-colors"
                >
                  <span className="w-[52px] h-[52px] rounded-[16px] bg-[#F3EFEF] text-[#18181A] flex items-center justify-center">
                    <UploadIcon size={22} />
                  </span>
                  <p className="mt-4 text-[16px] font-semibold text-[#18181A]">
                    {busy ? 'Yedek doğrulanıyor...' : '.izbackup Dosyası Seç'}
                  </p>
                  <p className="mt-1.5 text-[13.5px] leading-[1.45] text-[#666465] max-w-[260px]">
                    Dosya önce bütünlük ve şema açısından kontrol edilir; onaylamadan verilerin değişmez.
                  </p>
                </button>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-[16px] bg-[#FCEFEF] border border-[#C63D3D]/20 px-4 py-3 text-[13.5px] leading-[1.45] text-[#A22E2E]"
                  >
                    {error}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Password Prompt for Encrypted Backups */}
            {step === 'password' && (
              <form
                onSubmit={handleDecryptSubmit}
                className="px-[24px] mt-6 flex-1 flex flex-col"
              >
                <div className="rounded-[22px] bg-white/86 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)]">
                  <div className="flex items-center gap-2.5 text-[#18181A]">
                    <LockIcon size={20} />
                    <h2 className="text-[17px] font-semibold">Şifreli Yedek</h2>
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.45] text-[#666465]">
                    Bu yedek dosyası parola ile korunuyor. İçeriği doğrulamak ve önizlemek için parolanı gir.
                  </p>
                  <input
                    type="password"
                    autoFocus
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    placeholder="Yedek parolası"
                    aria-label="Geri yükleme parolası"
                    className="mt-4 w-full h-[48px] px-4 rounded-[14px] bg-[#F2EEEF] border border-[#E5E0E1] text-[15px] text-[#18181A] focus:outline-none focus:border-[#BFB9BB]"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-[16px] bg-[#FCEFEF] border border-[#C63D3D]/20 px-4 py-3 text-[13.5px] text-[#A22E2E]"
                  >
                    {error}
                  </div>
                )}

                <div className="mt-auto pt-8 flex flex-col gap-2.5">
                  <button
                    type="submit"
                    disabled={!password || busy}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium cursor-pointer disabled:bg-[#D3D2DA]"
                  >
                    {busy ? 'Çözülüyor...' : 'Doğrula ve Önizle'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('pick');
                      setError(null);
                    }}
                    className="w-full h-[46px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[14.5px] font-medium cursor-pointer"
                  >
                    Farklı Dosya Seç
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: Validated Backup Preview */}
            {step === 'preview' && validatedPkg && (
              <div className="px-[24px] mt-5 flex-1 flex flex-col">
                <div className="rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] space-y-3">
                  <div className="flex items-center gap-2 text-[#18181A]">
                    <CheckCircleIcon size={19} />
                    <span className="text-[14.5px] font-semibold">
                      Yedek Bütünlüğü Doğrulandı
                    </span>
                  </div>

                  <div className="h-px bg-black/[0.05]" />

                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">Oluşturulma tarihi</span>
                    <span className="font-medium text-[#18181A]">
                      {formatIsoDateTr(validatedPkg.manifest.createdAt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">Koleksiyon</span>
                    <span className="font-medium text-[#18181A]">
                      {validatedPkg.manifest.collectionCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">İz</span>
                    <span className="font-medium text-[#18181A]">
                      {validatedPkg.manifest.itemCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">Fotoğraf</span>
                    <span className="font-medium text-[#18181A]">
                      {validatedPkg.manifest.mediaCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">Hedef</span>
                    <span className="font-medium text-[#18181A]">
                      {validatedPkg.manifest.targetCount}
                    </span>
                  </div>
                  <div className="flex justify-between text-[14.5px]">
                    <span className="text-[#6E6C6D]">Şifreleme</span>
                    <span className="font-medium text-[#18181A]">
                      {validatedPkg.manifest.encryptionType === ENCRYPTION_TYPE_AES_GCM
                        ? 'AES-256-GCM Şifreli'
                        : 'Şifresiz'}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-8 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('confirm')}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer"
                  >
                    Devam Et
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[46px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[14.5px] font-medium cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Explicit Replace Confirmation + Optional Pre-Restore Safety Backup */}
            {step === 'confirm' && validatedPkg && (
              <div className="px-[24px] mt-5 flex-1 flex flex-col">
                <div className="rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)]">
                  <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]">
                    Mevcut veriler değiştirilecek
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.5] text-[#555354]">
                    Bu işlem cihazındaki mevcut koleksiyon ve anıların yerine seçtiğin yedek dosyasındaki{' '}
                    <strong className="font-semibold text-[#18181A]">
                      {validatedPkg.manifest.collectionCount} koleksiyonu
                    </strong>{' '}
                    ve{' '}
                    <strong className="font-semibold text-[#18181A]">
                      {validatedPkg.manifest.itemCount} İz&apos;i
                    </strong>{' '}
                    yükler.
                  </p>

                  {hasExistingData && (
                    <button
                      type="button"
                      disabled={safetyBackupBusy}
                      onClick={handleCreateSafetyBackupFirst}
                      className="mt-4 w-full h-[44px] rounded-[14px] bg-[#F2EEED] text-[#18181A] text-[14px] font-medium cursor-pointer hover:bg-[#EAE5E4] transition-colors disabled:opacity-50"
                    >
                      {safetyBackupBusy
                        ? 'Güvenlik yedeği hazırlanıyor...'
                        : 'Önce Mevcut Verilerin Güvenlik Yedeğini Al'}
                    </button>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-[16px] bg-[#FCEFEF] border border-[#C63D3D]/20 px-4 py-3 text-[13.5px] text-[#A22E2E]"
                  >
                    {error}
                  </div>
                )}

                <div className="mt-auto pt-8 flex flex-col gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConfirmRestore}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    Geri Yüklemeyi Onayla
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Restoring */}
            {step === 'restoring' && (
              <div className="px-[24px] pt-16 flex-1 flex flex-col items-center text-center">
                <p className="text-[16.5px] font-semibold text-[#18181A]">
                  Veriler atomik olarak geri yükleniyor...
                </p>
                <p className="mt-2 text-[14px] text-[#666465]">
                  Lütfen bu pencereyi kapatmayın.
                </p>
              </div>
            )}

            {/* STEP 6: Restore Success */}
            {step === 'success' && restoredCounts && (
              <div className="px-[24px] pt-10 flex-1 flex flex-col items-center text-center">
                <span className="w-[54px] h-[54px] rounded-full bg-[#EFEBE7] text-[#18181A] flex items-center justify-center">
                  <CheckCircleIcon size={26} />
                </span>
                <h2 className="mt-5 text-[22px] font-bold tracking-[-0.02em] text-[#18181A]">
                  Geri Yükleme Tamamlandı
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.48] text-[#5B595A]">
                  {restoredCounts.collections} koleksiyon, {restoredCounts.items} İz ve{' '}
                  {restoredCounts.media} fotoğraf başarıyla doğrulandı ve yüklendi.
                </p>

                <div className="mt-auto pt-8 w-full">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer"
                  >
                    Uygulamaya Dön
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
