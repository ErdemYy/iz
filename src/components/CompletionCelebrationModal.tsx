import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionView } from '../types/iz';
import { generateShareCardPng } from '../utils/shareCardGenerator';
import { CheckCircleIcon, ShareIcon } from './Icons';

interface CompletionCelebrationModalProps {
  collection: CollectionView | null;
  onDismiss: () => void;
  onFeedback: (msg: string) => void;
}

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

function formatCompletionDate(ts: number | null): string {
  const d = ts ? new Date(ts) : new Date();
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const CompletionCelebrationModal: React.FC<CompletionCelebrationModalProps> = ({
  collection,
  onDismiss,
  onFeedback,
}) => {
  const [exporting, setExporting] = useState(false);

  const handleShareCompletionCard = async () => {
    if (!collection || exporting) return;
    setExporting(true);
    try {
      const formattedDate = formatCompletionDate(collection.completedAt);
      const blob = await generateShareCardPng({
        style: 'classic',
        imageUrl: collection.coverUrl,
        title: collection.title,
        collectionTitle: `Tamamlandı · ${collection.completedTargetCount} / ${collection.totalTargetCount}`,
        formattedDate,
      });

      const file = new File([blob], `iz-tamamlandi-${collection.id}.png`, {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ title: collection.title, files: [file] });
        onFeedback('Tamamlanma kartı paylaşıldı');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `iz-tamamlandi-${collection.id}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        onFeedback('Tamamlanma kartı kaydedildi');
      }
    } catch {
      onFeedback('Tamamlanma kartı oluşturulamadı');
    } finally {
      setExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {collection && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="completion-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[82] bg-[#FAF8F7] flex flex-col items-center justify-center px-7"
          style={{
            paddingTop: 'max(24px, env(safe-area-inset-top, 0px))',
            paddingBottom: 'max(28px, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[360px] flex flex-col items-center text-center"
          >
            {/* Cover Photo */}
            <div className="w-[216px] aspect-[3/3.6] rounded-[28px] overflow-hidden shadow-[0_24px_48px_-16px_rgba(24,20,20,0.22)] bg-[#ECE8E4]">
              <img
                src={collection.coverUrl}
                alt={collection.coverAlt}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Subtle Completion Icon */}
            <div className="mt-7 w-[44px] h-[44px] rounded-full bg-[#EFEBE7] text-[#18181A] flex items-center justify-center">
              <CheckCircleIcon size={23} />
            </div>

            <p className="mt-4 text-[13.5px] font-medium tracking-[0.01em] text-[#6E6A68]">
              Koleksiyon Tamamlandı
            </p>

            <h1
              id="completion-heading"
              className="mt-1.5 text-[28px] font-bold leading-[1.14] tracking-[-0.025em] text-[#18181A]"
            >
              {collection.title}
            </h1>

            <p className="mt-2.5 text-[15px] text-[#666465]">
              {formatCompletionDate(collection.completedAt)} ·{' '}
              {collection.completedTargetCount} / {collection.totalTargetCount} hedef
            </p>

            {/* Actions */}
            <div className="mt-9 w-full flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onDismiss}
                className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform"
              >
                Koleksiyonumu Gör
              </button>

              <button
                type="button"
                disabled={exporting}
                onClick={handleShareCompletionCard}
                className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[14.5px] font-medium flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
              >
                <ShareIcon size={17} />
                <span>{exporting ? 'Hazırlanıyor...' : 'Tamamlanma Kartını Paylaş'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
