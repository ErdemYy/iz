import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  deleteAllPersonalDataAtomic,
  formatBytesTr,
  getStorageSummary,
  inspectRemovableDemoData,
  removeDemoDataSafely,
  requestPersistentStorage,
  setBackupReminderEnabled,
  type DemoCleanupPreview,
  type StorageSummary,
} from '../backup/dataProtectionService';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  ShieldIcon,
  UploadIcon,
} from './Icons';
import { CreateBackupModal } from './CreateBackupModal';
import { RestoreBackupModal } from './RestoreBackupModal';

interface MyDataScreenProps {
  onBack: () => void;
  onDataMutated: () => Promise<void>;
  onFeedback: (msg: string) => void;
}

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const REMINDER_DAYS = 30;

function formatDateTr(ts: number | null): string {
  if (!ts) return 'Henüz oluşturulmadı';
  const d = new Date(ts);
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const MyDataScreen: React.FC<MyDataScreenProps> = ({
  onBack,
  onDataMutated,
  onFeedback,
}) => {
  const [summary, setSummary] = useState<StorageSummary | null>(null);
  const [demoPreview, setDemoPreview] = useState<DemoCleanupPreview | null>(null);

  const [isCreateBackupOpen, setIsCreateBackupOpen] = useState(false);
  const [isRestoreBackupOpen, setIsRestoreBackupOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // Confirmation sheets
  const [isRemoveDemoConfirmOpen, setIsRemoveDemoConfirmOpen] = useState(false);
  const [deleteAllStep, setDeleteAllStep] = useState<0 | 1 | 2>(0);
  const [busyAction, setBusyAction] = useState(false);

  const refreshSummary = useCallback(async () => {
    const [s, d] = await Promise.all([getStorageSummary(), inspectRemovableDemoData()]);
    setSummary(s);
    setDemoPreview(d);
  }, []);

  useEffect(() => {
    refreshSummary().catch(() => {});
  }, [refreshSummary]);

  const showReminderBanner = (() => {
    if (!summary || !summary.backupReminderEnabled || summary.collectionCount === 0) {
      return false;
    }
    if (!summary.lastBackupCreatedAt) return true;
    const elapsedDays = (Date.now() - summary.lastBackupCreatedAt) / (1000 * 60 * 60 * 24);
    return elapsedDays >= REMINDER_DAYS;
  })();

  const handleToggleReminder = async () => {
    if (!summary) return;
    const next = !summary.backupReminderEnabled;
    await setBackupReminderEnabled(next);
    await refreshSummary();
    onFeedback(next ? 'Yedekleme hatırlatıcısı açıldı' : 'Yedekleme hatırlatıcısı kapatıldı');
  };

  const handleRequestPersist = async () => {
    const granted = await requestPersistentStorage();
    await refreshSummary();
    if (granted === true) {
      onFeedback('Tarayıcı kalıcı depolama izni verdi');
    } else if (granted === false) {
      onFeedback('Tarayıcı kalıcı depolama garantisi vermedi');
    } else {
      onFeedback('Bu tarayıcı kalıcı depolama API desteklemiyor');
    }
  };

  const handleConfirmRemoveDemo = async () => {
    if (busyAction) return;
    setBusyAction(true);
    try {
      const res = await removeDemoDataSafely();
      setIsRemoveDemoConfirmOpen(false);
      await onDataMutated();
      await refreshSummary();
      onFeedback(
        res.removedCollections > 0 || res.removedItems > 0
          ? `${res.removedCollections} demo koleksiyon kaldırıldı`
          : 'Kaldırılacak demo içerik bulunamadı'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDeleteAll = async () => {
    if (busyAction) return;
    setBusyAction(true);
    try {
      await deleteAllPersonalDataAtomic();
      setDeleteAllStep(0);
      await onDataMutated();
      await refreshSummary();
      onFeedback('Tüm kişisel veriler silindi');
    } finally {
      setBusyAction(false);
    }
  };

  const measuredTotalBytes = summary
    ? summary.measuredMediaBytes + summary.measuredDataBytes
    : 0;

  const originRatio =
    summary?.originUsageBytes !== null &&
    summary?.originUsageBytes !== undefined &&
    summary?.originQuotaBytes &&
    summary.originQuotaBytes > 0
      ? Math.min(1, summary.originUsageBytes / summary.originQuotaBytes)
      : null;

  const hasRemovableDemo =
    demoPreview !== null &&
    (demoPreview.removableCollectionIds.length > 0 ||
      demoPreview.removableItemIds.length > 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full bg-[#F7F5F4] pb-[64px]"
    >
      {/* Sticky Header for iOS Standalone */}
      <div
        className="sticky top-0 z-30 w-full bg-[#F7F5F4]/88 backdrop-blur-md"
        style={{
          paddingTop: 'max(14px, calc(10px + env(safe-area-inset-top, 0px)))',
        }}
      >
        <div className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[24px] md:px-10 pb-3">
          <header className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Geri dön"
              onClick={onBack}
              className="-ml-[10px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform"
            >
              <ChevronLeftIcon size={23} strokeWidth={2.05} />
            </button>
            <div>
              <h1 className="text-[28px] md:text-[32px] font-bold leading-[1.12] tracking-[-0.026em] text-[#18181A]">
                Verilerim
              </h1>
            </div>
          </header>
        </div>
      </div>

      <div className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[24px] md:px-10">

        {/* Quiet Backup Reminder Banner */}
        {showReminderBanner && (
          <div className="mt-5 rounded-[18px] bg-white/88 border border-white px-4 py-3.5 shadow-[0_4px_14px_rgba(24,20,20,0.035)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-[11px] bg-[#F4ECE8] text-[#474342] flex items-center justify-center shrink-0">
                <ShieldIcon size={18} />
              </span>
              <p className="text-[13.5px] leading-[1.4] text-[#454344]">
                Anılarını korumak için yeni bir yedek oluşturabilirsin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsCreateBackupOpen(true)}
              className="px-3.5 h-[32px] rounded-full bg-[#1C1C1E] text-white text-[12.5px] font-medium shrink-0 cursor-pointer"
            >
              Yedekle
            </button>
          </div>
        )}

        {/* SECTION 1: DEPOLAMA */}
        <section aria-label="Depolama" className="mt-6">
          <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
            Depolama
          </h2>

          <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] space-y-3.5">
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] text-[#5B595A]">Uygulama verisi</span>
              <span className="text-[18px] font-bold text-[#18181A] tabular-nums">
                {formatBytesTr(measuredTotalBytes)}
              </span>
            </div>

            <div className="flex items-baseline justify-between text-[14px]">
              <span className="text-[#6E6C6D]">
                Yerel fotoğraflar ({summary?.mediaCount ?? 0} dosya)
              </span>
              <span className="font-medium text-[#18181A] tabular-nums">
                {formatBytesTr(summary?.measuredMediaBytes ?? 0)}
              </span>
            </div>

            {originRatio !== null && summary?.originUsageBytes !== null && summary?.originQuotaBytes && (
              <div className="pt-1 space-y-1.5">
                <div className="w-full h-[4px] rounded-full bg-[#ECE8E7] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#5D5B5C]"
                    style={{ width: `${Math.max(3, Math.round(originRatio * 100))}%` }}
                  />
                </div>
                <div className="flex justify-between text-[12px] text-[#7D7A7B]">
                  <span>Tarayıcı tahmini: {formatBytesTr(summary.originUsageBytes)}</span>
                  <span>Kota: {formatBytesTr(summary.originQuotaBytes)}</span>
                </div>
              </div>
            )}

            <div className="pt-1 border-t border-black/[0.05] flex items-center justify-between text-[13px]">
              <span className="text-[#6E6C6D]">
                Kalıcı depolama:{' '}
                <strong className="font-medium text-[#18181A]">
                  {summary?.storagePersisted === true
                    ? 'Tarayıcı onaylı'
                    : summary?.storagePersisted === false
                      ? 'Garanti edilmiyor'
                      : 'Bilinmiyor'}
                </strong>
              </span>
              {summary?.storagePersisted === false && (
                <button
                  type="button"
                  onClick={handleRequestPersist}
                  className="text-[13px] font-medium text-[#18181A] underline underline-offset-2 cursor-pointer"
                >
                  İzin İste
                </button>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: YEDEKLEME */}
        <section aria-label="Yedekleme" className="mt-7">
          <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
            Yedekleme
          </h2>

          <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white overflow-hidden shadow-[0_6px_18px_rgba(24,20,20,0.04)] divide-y divide-black/[0.05]">
            <button
              type="button"
              onClick={() => setIsCreateBackupOpen(true)}
              className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-black/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-[13px] bg-[#F4ECE8] text-[#18181A] flex items-center justify-center">
                  <DownloadIcon size={19} />
                </span>
                <div>
                  <p className="text-[15.5px] font-semibold text-[#18181A]">Yedek Oluştur</p>
                  <p className="text-[13px] text-[#6E6C6D]">
                    Tüm koleksiyon ve fotoğrafları .izbackup olarak kaydet
                  </p>
                </div>
              </div>
              <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
            </button>

            <button
              type="button"
              onClick={() => setIsRestoreBackupOpen(true)}
              className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-black/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-[13px] bg-[#F1EFEF] text-[#18181A] flex items-center justify-center">
                  <UploadIcon size={19} />
                </span>
                <div>
                  <p className="text-[15.5px] font-semibold text-[#18181A]">
                    Yedekten Geri Yükle
                  </p>
                  <p className="text-[13px] text-[#6E6C6D]">
                    Doğrulanmış bir .izbackup dosyasını yükle
                  </p>
                </div>
              </div>
              <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
            </button>

            <div className="px-5 py-3.5 flex items-center justify-between text-[14px]">
              <span className="text-[#6E6C6D]">Son oluşturulan yedek</span>
              <span className="font-medium text-[#18181A]">
                {formatDateTr(summary?.lastBackupCreatedAt ?? null)}
              </span>
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between">
              <div>
                <p className="text-[14.5px] font-medium text-[#18181A]">
                  Yedekleme hatırlatıcısı
                </p>
                <p className="text-[12.5px] text-[#6E6C6D]">30 günde bir sakin hatırlatma</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={summary?.backupReminderEnabled ?? true}
                aria-label="Yedekleme hatırlatıcısı"
                onClick={handleToggleReminder}
                className={`w-[44px] h-[26px] rounded-full p-[3px] transition-colors flex items-center cursor-pointer ${
                  summary?.backupReminderEnabled ? 'bg-[#1C1C1E]' : 'bg-[#D6D3D6]'
                }`}
              >
                <span
                  className={`w-[20px] h-[20px] rounded-full bg-white shadow-sm transition-transform ${
                    summary?.backupReminderEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 3: VERİ YÖNETİMİ */}
        <section aria-label="Veri yönetimi" className="mt-7">
          <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
            Veri Yönetimi
          </h2>

          <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white overflow-hidden shadow-[0_6px_18px_rgba(24,20,20,0.04)] divide-y divide-black/[0.05]">
            <button
              type="button"
              disabled={!hasRemovableDemo}
              onClick={() => setIsRemoveDemoConfirmOpen(true)}
              className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-black/[0.02] disabled:opacity-50 disabled:cursor-default"
            >
              <div>
                <p className="text-[15px] font-medium text-[#18181A]">
                  Demo İçeriklerini Kaldır
                </p>
                <p className="text-[13px] text-[#6E6C6D]">
                  {hasRemovableDemo
                    ? `${demoPreview?.removableCollectionIds.length ?? 0} başlangıç koleksiyonu kaldırılabilir`
                    : 'Kaldırılacak başlangıç demo içeriği yok'}
                </p>
              </div>
              {hasRemovableDemo && (
                <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
              )}
            </button>

            {/* Advanced Section (Collapsed by default so destructive action is tucked away) */}
            <div>
              <button
                type="button"
                aria-expanded={isAdvancedOpen}
                onClick={() => setIsAdvancedOpen((prev) => !prev)}
                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-black/[0.02]"
              >
                <span className="text-[15px] font-medium text-[#5B595A]">
                  Gelişmiş Veri Yönetimi
                </span>
                <span
                  className={`text-[#787576] transition-transform duration-200 ${
                    isAdvancedOpen ? 'rotate-180' : ''
                  }`}
                >
                  <ChevronDownIcon size={16} />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isAdvancedOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-4 pt-1 border-t border-black/[0.04] space-y-3">
                      <p className="text-[13px] leading-[1.45] text-[#6E6C6D]">
                        Tüm koleksiyonlarını, anılarını ve fotoğraflarını bu cihazdan kalıcı olarak silebilirsin. Hazır keşif şablonları etkilenmez.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDeleteAllStep(1)}
                        className="w-full h-[46px] rounded-full bg-[#FCEFEF] text-[#B83232] text-[14.5px] font-medium cursor-pointer active:scale-[0.98] transition-transform"
                      >
                        Tüm Verilerimi Sil
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>

      {/* Create Backup Modal */}
      <CreateBackupModal
        isOpen={isCreateBackupOpen}
        summary={summary}
        onClose={() => setIsCreateBackupOpen(false)}
        onBackupCompleted={refreshSummary}
        onFeedback={onFeedback}
      />

      {/* Restore Backup Modal */}
      <RestoreBackupModal
        isOpen={isRestoreBackupOpen}
        hasExistingData={(summary?.collectionCount ?? 0) > 0}
        onClose={() => setIsRestoreBackupOpen(false)}
        onRestoreSuccess={async () => {
          await onDataMutated();
          await refreshSummary();
        }}
        onFeedback={onFeedback}
      />

      {/* Safe Remove Demo Confirmation Sheet */}
      <AnimatePresence>
        {isRemoveDemoConfirmOpen && demoPreview && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Demo içeriklerini kaldırma onayı"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={busyAction ? undefined : () => setIsRemoveDemoConfirmOpen(false)}
            className="fixed inset-0 z-[80] bg-black/28 backdrop-blur-[3px] flex items-end md:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 32, opacity: 0.94 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] bg-[#FAF8F8] rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.18)] px-6 pt-6"
              style={{
                paddingBottom: 'max(24px, calc(16px + env(safe-area-inset-bottom, 0px)))',
              }}
            >
              <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#18181A]">
                Demo içerikleri kaldırılsın mı?
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.48] text-[#555354]">
                Değiştirilmemiş{' '}
                <strong className="font-semibold text-[#18181A]">
                  {demoPreview.removableCollectionIds.length} demo koleksiyon
                </strong>{' '}
                ve{' '}
                <strong className="font-semibold text-[#18181A]">
                  {demoPreview.removableItemIds.length} demo iz
                </strong>{' '}
                kaldırılacak. Kendi eklediğin anılar ve düzenlediğin koleksiyonlar korunur.
              </p>

              {demoPreview.protectedDemoCollectionTitles.length > 0 && (
                <p className="mt-2 text-[13px] text-[#666465]">
                  Korunan koleksiyonlar:{' '}
                  {demoPreview.protectedDemoCollectionTitles.join(', ')}
                </p>
              )}

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleConfirmRemoveDemo}
                  className="w-full h-[50px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium cursor-pointer"
                >
                  {busyAction ? 'Kaldırılıyor...' : 'Demo İçeriklerini Kaldır'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsRemoveDemoConfirmOpen(false)}
                  className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Two-Step Delete All Personal Data Confirmation Sheet */}
      <AnimatePresence>
        {deleteAllStep > 0 && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tüm verileri silme onayı"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={busyAction ? undefined : () => setDeleteAllStep(0)}
            className="fixed inset-0 z-[80] bg-black/30 backdrop-blur-[3px] flex items-end md:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 32, opacity: 0.94 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] bg-[#FAF8F8] rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.18)] px-6 pt-6"
              style={{
                paddingBottom: 'max(24px, calc(16px + env(safe-area-inset-bottom, 0px)))',
              }}
            >
              {deleteAllStep === 1 ? (
                <>
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#18181A]">
                    Tüm verilerin silinsin mi?
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.48] text-[#555354]">
                    Bu işlem cihazındaki{' '}
                    <strong className="font-semibold text-[#18181A]">
                      {summary?.collectionCount ?? 0} koleksiyonu
                    </strong>
                    ,{' '}
                    <strong className="font-semibold text-[#18181A]">
                      {summary?.itemCount ?? 0} İz&apos;i
                    </strong>{' '}
                    ve{' '}
                    <strong className="font-semibold text-[#18181A]">
                      {summary?.mediaCount ?? 0} fotoğrafı
                    </strong>{' '}
                    kalıcı olarak siler.
                  </p>

                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteAllStep(0);
                        setIsCreateBackupOpen(true);
                      }}
                      className="w-full h-[48px] rounded-full bg-[#EFECEB] text-[#18181A] text-[14.5px] font-medium cursor-pointer"
                    >
                      Önce Yedek Oluştur
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAllStep(2)}
                      className="w-full h-[50px] rounded-full bg-[#C63D3D] text-white text-[15.5px] font-medium cursor-pointer"
                    >
                      Devam Et
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteAllStep(0)}
                      className="w-full h-[46px] rounded-full text-[#5B595A] text-[14.5px] font-medium cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#B83232]">
                    Son Onay
                  </h2>
                  <p className="mt-2.5 text-[14.5px] leading-[1.48] text-[#555354]">
                    Tüm kişisel koleksiyonların ve fotoğrafların geri alınamaz şekilde silinecek. Emin misin?
                  </p>

                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={handleConfirmDeleteAll}
                      className="w-full h-[50px] rounded-full bg-[#C63D3D] text-white text-[15.5px] font-medium cursor-pointer disabled:opacity-60"
                    >
                      {busyAction ? 'Siliniyor...' : 'Evet, Tüm Verilerimi Sil'}
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => setDeleteAllStep(0)}
                      className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer"
                    >
                      Vazgeç
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
