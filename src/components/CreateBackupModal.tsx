import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  createFullBackup,
  saveOrShareBackupFile,
  type BackupProgressInfo,
  type CreatedBackupResult,
} from '../backup/backupEngine';
import { isWebCryptoSupported } from '../backup/backupCrypto';
import { formatBytesTr, type StorageSummary } from '../backup/dataProtectionService';
import { CheckCircleIcon, CloseIcon, DownloadIcon, LockIcon } from './Icons';

interface CreateBackupModalProps {
  isOpen: boolean;
  summary: StorageSummary | null;
  onClose: () => void;
  onBackupCompleted: () => Promise<void>;
  onFeedback: (msg: string) => void;
}

export const CreateBackupModal: React.FC<CreateBackupModalProps> = ({
  isOpen,
  summary,
  onClose,
  onBackupCompleted,
  onFeedback,
}) => {
  const [protectWithPassword, setProtectWithPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [inProgress, setInProgress] = useState(false);
  const [progress, setProgress] = useState<BackupProgressInfo | null>(null);
  const [result, setResult] = useState<CreatedBackupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cryptoAvailable = isWebCryptoSupported();

  useEffect(() => {
    if (!isOpen) {
      setProtectWithPassword(false);
      setPassword('');
      setConfirmPassword('');
      setInProgress(false);
      setProgress(null);
      setResult(null);
      setError(null);
    }
  }, [isOpen]);

  const passwordValid =
    !protectWithPassword || (password.length >= 6 && password === confirmPassword);

  const estimatedBytes = summary
    ? summary.measuredMediaBytes + summary.measuredDataBytes
    : 0;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inProgress) return;

    if (protectWithPassword) {
      if (!cryptoAvailable) {
        setError('Bu tarayıcıda güvenli şifreleme desteklenmiyor.');
        return;
      }
      if (password.length < 6) {
        setError('Parola en az 6 karakter olmalıdır.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Girilen parolalar birbiriyle eşleşmiyor.');
        return;
      }
    }

    setError(null);
    setInProgress(true);
    setProgress({
      phase: 'snapshot',
      message: 'Yedek hazırlanıyor...',
      processedMedia: 0,
      totalMedia: summary?.mediaCount ?? 0,
    });

    try {
      const created = await createFullBackup({
        password: protectWithPassword ? password : undefined,
        onProgress: (info) => setProgress(info),
      });
      // Immediately clear plaintext password from component state
      setPassword('');
      setConfirmPassword('');
      setResult(created);
      await onBackupCompleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Yedek oluşturulurken bir sorun oluştu.'
      );
    } finally {
      setInProgress(false);
    }
  };

  const handleSaveFile = async () => {
    if (!result) return;
    try {
      const mode = await saveOrShareBackupFile(result.blob, result.filename);
      onFeedback(mode === 'shared' ? 'Paylaşım menüsü açıldı' : 'Yedek dosyası indirildi');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError('Yedek dosyası kaydedilemedi. Lütfen tekrar deneyin.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-backup-heading"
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
                disabled={inProgress}
                aria-label="Kapat"
                onClick={onClose}
                className="-ml-[8px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer disabled:opacity-40"
              >
                <CloseIcon size={21} />
              </button>
              <h1
                id="create-backup-heading"
                className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]"
              >
                Yedek Oluştur
              </h1>
              <span className="w-[34px]" aria-hidden="true" />
            </div>

            {result ? (
              /* Backup Created Success State */
              <div className="px-[24px] pt-8 flex-1 flex flex-col items-center text-center">
                <span className="w-[54px] h-[54px] rounded-full bg-[#EFEBE7] text-[#18181A] flex items-center justify-center">
                  <CheckCircleIcon size={26} />
                </span>
                <h2 className="mt-5 text-[22px] font-bold tracking-[-0.02em] text-[#18181A]">
                  Yedek Hazır
                </h2>
                <p className="mt-2 text-[14.5px] leading-[1.48] text-[#5B595A] max-w-[300px]">
                  {result.encrypted
                    ? 'AES-256-GCM ile şifrelenmiş yedek arşivin oluşturuldu.'
                    : 'Bütünlük kodlarıyla doğrulanmış yedek arşivin oluşturuldu.'}
                </p>

                <div className="mt-6 w-full rounded-[20px] bg-white/86 border border-white p-4 text-left space-y-2 shadow-[0_6px_18px_rgba(24,20,20,0.04)]">
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#6E6C6D]">Dosya adı</span>
                    <span className="font-medium text-[#18181A] truncate max-w-[205px]">
                      {result.filename}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#6E6C6D]">Dosya boyutu</span>
                    <span className="font-medium text-[#18181A]">
                      {formatBytesTr(result.byteLength)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#6E6C6D]">İçerik</span>
                    <span className="font-medium text-[#18181A]">
                      {result.manifest.collectionCount} koleksiyon · {result.manifest.itemCount} İz · {result.manifest.mediaCount} fotoğraf
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[14px]">
                    <span className="text-[#6E6C6D]">Koruma</span>
                    <span className="font-medium text-[#18181A]">
                      {result.encrypted ? 'Parola ile şifreli' : 'Standart (.izbackup)'}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-8 w-full flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveFile}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    <DownloadIcon size={18} />
                    <span>Dosyayı Kaydet / Paylaş</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer"
                  >
                    Tamam
                  </button>
                </div>
              </div>
            ) : inProgress && progress ? (
              /* Measurable Progress View */
              <div className="px-[24px] pt-14 flex-1 flex flex-col items-center text-center">
                <div className="w-full max-w-[300px]">
                  <p className="text-[16px] font-semibold text-[#18181A]">
                    {progress.message}
                  </p>
                  {progress.totalMedia > 0 && (
                    <p className="mt-2 text-[14px] text-[#666465] tabular-nums">
                      {progress.processedMedia} / {progress.totalMedia} fotoğraf işlendi
                    </p>
                  )}
                  <div className="mt-5 w-full h-[4px] rounded-full bg-[#E6E2E2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1C1C1E] transition-all duration-300"
                      style={{
                        width:
                          progress.totalMedia > 0
                            ? `${Math.max(
                                15,
                                Math.round((progress.processedMedia / progress.totalMedia) * 100)
                              )}%`
                            : '60%',
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Configuration Form */
              <form onSubmit={handleCreate} className="px-[24px] mt-5 flex-1 flex flex-col">
                {/* Summary Card */}
                <div className="rounded-[22px] bg-white/86 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)]">
                  <p className="text-[13.5px] font-medium text-[#666465]">Yedeklenecek İçerik</p>
                  <div className="mt-3.5 grid grid-cols-2 gap-3">
                    <div className="rounded-[15px] bg-[#F6F3F2] px-3.5 py-3">
                      <p className="text-[20px] font-bold text-[#18181A] tabular-nums">
                        {summary?.collectionCount ?? 0}
                      </p>
                      <p className="text-[13px] text-[#666465]">Koleksiyon</p>
                    </div>
                    <div className="rounded-[15px] bg-[#F6F3F2] px-3.5 py-3">
                      <p className="text-[20px] font-bold text-[#18181A] tabular-nums">
                        {summary?.itemCount ?? 0}
                      </p>
                      <p className="text-[13px] text-[#666465]">İz</p>
                    </div>
                    <div className="rounded-[15px] bg-[#F6F3F2] px-3.5 py-3">
                      <p className="text-[20px] font-bold text-[#18181A] tabular-nums">
                        {summary?.mediaCount ?? 0}
                      </p>
                      <p className="text-[13px] text-[#666465]">Fotoğraf</p>
                    </div>
                    <div className="rounded-[15px] bg-[#F6F3F2] px-3.5 py-3">
                      <p className="text-[20px] font-bold text-[#18181A] tabular-nums">
                        {formatBytesTr(estimatedBytes)}
                      </p>
                      <p className="text-[13px] text-[#666465]">Tahmini boyut</p>
                    </div>
                  </div>
                </div>

                {/* Optional Password Protection (Collapsed by default) */}
                <div className="mt-4 rounded-[18px] bg-[#F2EEEF] border border-[#E5E0E1] overflow-hidden">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={protectWithPassword}
                    aria-label="Parolayla Koru"
                    disabled={!cryptoAvailable}
                    onClick={() => {
                      setProtectWithPassword((prev) => !prev);
                      setError(null);
                    }}
                    className="w-full h-[52px] px-[16px] flex items-center justify-between cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <LockIcon size={18} className="text-[#595758]" />
                      <span className="text-[15px] font-medium text-[#18181A]">
                        Parolayla Koru
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-[44px] h-[26px] rounded-full p-[3px] transition-colors flex items-center ${
                        protectWithPassword ? 'bg-[#1C1C1E]' : 'bg-[#D6D3D6]'
                      }`}
                    >
                      <span
                        className={`w-[20px] h-[20px] rounded-full bg-white shadow-sm transition-transform ${
                          protectWithPassword ? 'translate-x-[18px]' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {protectWithPassword && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-2 border-t border-[#E5E0E1] space-y-2.5">
                          <input
                            type="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              setError(null);
                            }}
                            placeholder="Parola (en az 6 karakter)"
                            aria-label="Yedek parolası"
                            className="w-full h-[46px] px-3.5 rounded-[12px] bg-[#FAF8F8] border border-[#E5E0E1] text-[15px] text-[#18181A] focus:outline-none focus:border-[#BFB9BB]"
                          />
                          <input
                            type="password"
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              setError(null);
                            }}
                            placeholder="Parolayı tekrar gir"
                            aria-label="Yedek parolası tekrarı"
                            className="w-full h-[46px] px-3.5 rounded-[12px] bg-[#FAF8F8] border border-[#E5E0E1] text-[15px] text-[#18181A] focus:outline-none focus:border-[#BFB9BB]"
                          />
                          <p className="text-[12.5px] leading-[1.45] text-[#666465]">
                            Parola cihazında veya yedek dosyasında saklanmaz. Parolayı unutursan şifreli yedeği geri yükleyemezsin.
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {error && (
                  <p role="alert" className="mt-3 px-1 text-[13.5px] text-[#B83B3B]">
                    {error}
                  </p>
                )}

                <div className="mt-auto pt-8 px-[6px]">
                  <button
                    type="submit"
                    disabled={!passwordValid || inProgress}
                    className={`w-full h-[52px] rounded-full text-[15.5px] font-medium text-white transition-all ${
                      passwordValid
                        ? 'bg-[#1C1C1E] cursor-pointer shadow-[0_10px_24px_rgba(24,24,26,0.18)] active:scale-[0.98]'
                        : 'bg-[#D3D2DA] cursor-not-allowed'
                    }`}
                  >
                    Yedek Oluştur
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
