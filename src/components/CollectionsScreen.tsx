import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionSortOption, CollectionView } from '../types/iz';
import { SORT_OPTIONS } from '../data/categoriesAndCovers';
import {
  CategoryGlyph,
  CheckIcon,
  CompassIcon,
  MountainIcon,
  PlusIcon,
  SortIcon,
} from './Icons';

interface CollectionsScreenProps {
  collections: CollectionView[];
  sortOption: CollectionSortOption;
  onChangeSort: (option: CollectionSortOption) => void;
  onOpenCollection: (collectionId: string) => void;
  onOpenNewCollection: () => void;
  onOpenDiscover: () => void;
}

export const CollectionsScreen: React.FC<CollectionsScreenProps> = ({
  collections,
  sortOption,
  onChangeSort,
  onOpenCollection,
  onOpenNewCollection,
  onOpenDiscover,
}) => {
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full pb-[112px]"
      style={{
        paddingTop: 'max(22px, calc(12px + env(safe-area-inset-top, 0px)))',
      }}
    >
      <div className="w-full max-w-[460px] md:max-w-[760px] lg:max-w-[960px] mx-auto px-[20px] sm:px-[24px] md:px-10 pt-3">
        <header className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h1 className="text-[28px] sm:text-[32px] md:text-[36px] font-bold leading-[1.08] tracking-[-0.028em] text-[#18181A] truncate">
              Koleksiyonlar
            </h1>
            <p className="mt-[8px] text-[15px] text-[#5B595A]">
              {collections.length} koleksiyon
            </p>
          </div>

          <div className="flex items-center gap-[8px] sm:gap-[9px] mt-[2px] shrink-0">
            {/* Minimal Discover Access */}
            <button
              type="button"
              aria-label="Keşfet"
              onClick={onOpenDiscover}
              className="squircle-btn-light h-[44px] sm:h-[46px] px-[11px] sm:px-[14px] rounded-[16px] flex items-center justify-center gap-[6px] text-[#18181A] cursor-pointer active:scale-[0.94] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
            >
              <CompassIcon size={18} />
              <span className="hidden min-[360px]:inline text-[14px] font-medium">Keşfet</span>
            </button>

            {/* Compact Sort Menu Button */}
            {collections.length > 1 && (
              <div className="relative">
                <button
                  type="button"
                  aria-label="Koleksiyonları sırala"
                  aria-expanded={sortMenuOpen}
                  onClick={() => setSortMenuOpen((prev) => !prev)}
                  className="squircle-btn-light w-[46px] h-[46px] rounded-[16px] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-[0.94] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
                >
                  <SortIcon size={20} />
                </button>

                <AnimatePresence>
                  {sortMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-20"
                        onClick={() => setSortMenuOpen(false)}
                      />
                      <motion.div
                        role="menu"
                        aria-label="Sıralama seçenekleri"
                        initial={{ opacity: 0, scale: 0.94, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2 w-[196px] rounded-[18px] bg-white/95 backdrop-blur-xl border border-black/[0.06] shadow-[0_14px_36px_rgba(0,0,0,0.12)] py-1.5 z-30"
                      >
                        {SORT_OPTIONS.map((opt) => {
                          const active = sortOption === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={active}
                              onClick={() => {
                                onChangeSort(opt.id);
                                setSortMenuOpen(false);
                              }}
                              className="w-full px-4 py-2.5 flex items-center justify-between text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                            >
                              <span className={active ? 'font-semibold' : 'font-normal'}>
                                {opt.label}
                              </span>
                              {active && <CheckIcon size={16} className="text-[#18181A]" />}
                            </button>
                          );
                        })}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Existing Squircle Plus Button */}
            <button
              type="button"
              aria-label="Yeni koleksiyon oluştur"
              onClick={onOpenNewCollection}
              className="squircle-btn-light w-[46px] h-[46px] rounded-[16px] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-[0.94] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
            >
              <PlusIcon size={21} strokeWidth={1.85} />
            </button>
          </div>
        </header>

        {/* Empty State */}
        {collections.length === 0 ? (
          <div className="mt-[42px] rounded-[28px] bg-white/82 border border-white shadow-[0_14px_34px_-14px_rgba(24,20,20,0.09)] px-7 py-14 flex flex-col items-center text-center">
            <span className="w-[56px] h-[56px] rounded-[18px] bg-[#F4ECE8] flex items-center justify-center text-[#454140]">
              <MountainIcon variant="ink" size={26} />
            </span>
            <h2 className="mt-5 text-[20px] font-semibold tracking-[-0.02em] text-[#18181A]">
              Koleksiyonların burada görünür
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.45] text-[#666465] max-w-[250px]">
              Seyahatlerini, kitaplarını veya projelerini toplamak için ilk koleksiyonunu oluştur.
            </p>
            <button
              type="button"
              onClick={onOpenNewCollection}
              className="mt-6 h-[48px] px-7 rounded-full bg-[#1C1C1E] text-white text-[15px] font-medium shadow-[0_10px_22px_rgba(24,24,26,0.16)] cursor-pointer active:scale-[0.97] transition-transform"
            >
              Koleksiyon Oluştur
            </button>
          </div>
        ) : (
          /* Two-column visual grid on mobile, 3-column on portrait tablet, 4-column on wide landscape tablet */
          <div className="mt-[24px] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[12px] md:gap-[16px]">
            {collections.map((collection) => (
              <motion.button
                key={collection.id}
                type="button"
                data-testid={`collection-grid-card-${collection.id}`}
                whileTap={{ scale: 0.975 }}
                onClick={() => onOpenCollection(collection.id)}
                className="group relative aspect-[3/3.85] w-full rounded-[24px] overflow-hidden text-left cursor-pointer shadow-[0_14px_30px_-14px_rgba(24,20,20,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
              >
                <img
                  src={collection.coverUrl}
                  alt={collection.coverAlt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(16,16,20,0.03) 0%, rgba(16,16,20,0.06) 44%, rgba(12,12,16,0.7) 100%)',
                  }}
                />

                {/* Top-left frosted category icon */}
                <div className="glass-badge-dark absolute top-[13px] left-[13px] w-[38px] h-[38px] rounded-[13px] flex items-center justify-center">
                  <CategoryGlyph type={collection.category} variant="glass" size={19} />
                </div>

                {/* Bottom info */}
                <div className="absolute inset-x-[15px] bottom-[15px]">
                  <h2 className="text-[18px] md:text-[19px] font-semibold leading-[1.16] tracking-[-0.02em] text-white truncate">
                    {collection.title}
                  </h2>
                  <p className="mt-[3px] text-[13.5px] text-white/88">
                    {collection.collectionType === 'checklist'
                      ? `${collection.completedTargetCount} / ${collection.totalTargetCount}`
                      : `${collection.itemCount} İz`}
                  </p>

                  {/* Minimal progress line ONLY for goal-based or checklist collections */}
                  {collection.progress !== null && (
                    <div
                      aria-hidden="true"
                      className="mt-[8px] w-full h-[2.5px] rounded-full bg-white/30 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-white/95"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              collection.completedTargetCount > 0 ? 8 : 0,
                              Math.round(collection.progress * 100)
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
