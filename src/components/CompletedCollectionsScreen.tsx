import React from 'react';
import { motion } from 'motion/react';
import type { CollectionView } from '../types/iz';
import { CheckCircleIcon, ChevronLeftIcon } from './Icons';

interface CompletedCollectionsScreenProps {
  collections: CollectionView[];
  onBack: () => void;
  onOpenCollection: (collectionId: string) => void;
}

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

function formatTimestampTr(ts: number | null): string {
  if (!ts) return '';
  const d = new Date(ts);
  return `${d.getDate()} ${TR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const CompletedCollectionsScreen: React.FC<CompletedCollectionsScreenProps> = ({
  collections,
  onBack,
  onOpenCollection,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full bg-[#FAF8F8] pb-[64px]"
    >
      {/* Sticky Header for iOS Standalone */}
      <div
        className="sticky top-0 z-30 w-full bg-[#FAF8F8]/88 backdrop-blur-md"
        style={{
          paddingTop: 'max(14px, calc(10px + env(safe-area-inset-top, 0px)))',
        }}
      >
        <div className="w-full max-w-[460px] md:max-w-[740px] mx-auto px-[24px] md:px-10 pb-3">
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
              <h1 className="text-[25px] md:text-[30px] font-bold leading-[1.12] tracking-[-0.025em] text-[#18181A]">
                Tamamladığım Koleksiyonlar
              </h1>
              <p className="mt-[2px] text-[14.5px] text-[#666465]">
                {collections.length} koleksiyon
              </p>
            </div>
          </header>
        </div>
      </div>

      <div className="w-full max-w-[460px] md:max-w-[740px] mx-auto px-[24px] md:px-10">

        {collections.length === 0 ? (
          <div className="mt-[42px] rounded-[28px] bg-white/82 border border-white shadow-[0_14px_34px_-14px_rgba(24,20,20,0.08)] px-7 py-14 flex flex-col items-center text-center">
            <span className="w-[54px] h-[54px] rounded-[18px] bg-[#F2EFEA] flex items-center justify-center text-[#4A4644]">
              <CheckCircleIcon size={25} />
            </span>
            <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-[#18181A]">
              Henüz tamamlanan koleksiyon yok
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.45] text-[#666465] max-w-[250px]">
              Bir koleksiyonun tüm hedeflerini tamamladığında burada sakin bir arşiv olarak yer alır.
            </p>
          </div>
        ) : (
          <section
            aria-label="Tamamlanan koleksiyonlar"
            className="mt-[24px] grid grid-cols-2 md:grid-cols-3 gap-[12px] md:gap-[16px]"
          >
            {collections.map((col) => (
              <motion.button
                key={col.id}
                type="button"
                data-testid={`completed-col-${col.id}`}
                whileTap={{ scale: 0.975 }}
                onClick={() => onOpenCollection(col.id)}
                className="group flex flex-col text-left cursor-pointer focus:outline-none rounded-[22px]"
              >
                <div className="relative aspect-[3/3.6] w-full rounded-[22px] overflow-hidden bg-[#ECE9E8] shadow-[0_12px_26px_-12px_rgba(24,20,20,0.18)]">
                  <img
                    src={col.coverUrl}
                    alt={col.coverAlt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="glass-badge-dark absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white">
                    <CheckCircleIcon size={17} />
                  </span>
                </div>
                <p className="mt-[9px] px-1 text-[15.5px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#18181A] truncate">
                  {col.title}
                </p>
                <p className="mt-[2px] px-1 text-[13px] text-[#6E6C6D]">
                  {formatTimestampTr(col.completedAt)}
                </p>
              </motion.button>
            ))}
          </section>
        )}
      </div>
    </motion.div>
  );
};
