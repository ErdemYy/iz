import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { CollectionView } from '../types/iz';
import { CategoryGlyph, ChevronRightIcon, MountainIcon, PlusIcon } from './Icons';

interface HomeScreenProps {
  collections: CollectionView[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onOpenCollection: (collectionId: string) => void;
  onOpenNewCollection: () => void;
  onOpenDiscover: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  collections,
  activeIndex,
  onChangeIndex,
  onOpenCollection,
  onOpenNewCollection,
  onOpenDiscover,
}) => {
  const count = collections.length;
  const safeIndex = count > 0 ? Math.min(Math.max(0, activeIndex), count - 1) : 0;

  const pointerStartX = useRef<number | null>(null);
  const pointerStartY = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const isDraggingRef = useRef(false);
  const didSwipeRef = useRef(false);

  const mod = (n: number, m: number) => ((n % m) + m) % m;

  const goNext = () => {
    if (count <= 1) return;
    onChangeIndex(mod(safeIndex + 1, count));
  };

  const goPrev = () => {
    if (count <= 1) return;
    onChangeIndex(mod(safeIndex - 1, count));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    pointerStartX.current = e.clientX;
    pointerStartY.current = e.clientY;
    isDraggingRef.current = true;
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || pointerStartX.current === null || pointerStartY.current === null) {
      return;
    }
    const dx = e.clientX - pointerStartX.current;
    const dy = e.clientY - pointerStartY.current;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      setDragOffset(Math.max(-140, Math.min(140, dx * 0.55)));
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    isDraggingRef.current = false;
    pointerStartX.current = null;
    pointerStartY.current = null;
    setDragOffset(0);

    if (dx <= -42) {
      goNext();
    } else if (dx >= 42) {
      goPrev();
    }
  };

  // Relative slot around safeIndex: -1 (left peek), 0 (center hero), +1 (right peek)
  const getRelativeSlot = (idx: number): -1 | 0 | 1 | 2 => {
    if (idx === safeIndex) return 0;
    if (count === 2) {
      return idx === mod(safeIndex + 1, count) ? 1 : 2;
    }
    if (count >= 3) {
      if (idx === mod(safeIndex + 1, count)) return 1;
      if (idx === mod(safeIndex - 1, count)) return -1;
    }
    return 2;
  };

  // Windowed pagination dots (at most 5 visible dots so many collections never overflow)
  const visibleDotIndices = (() => {
    if (count <= 5) return Array.from({ length: count }, (_, i) => i);
    const start = Math.max(0, Math.min(safeIndex - 2, count - 5));
    return Array.from({ length: 5 }, (_, i) => start + i);
  })();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="relative flex flex-col min-h-[100dvh] w-full overflow-x-hidden pb-[96px]"
      style={{
        paddingTop: 'max(22px, calc(12px + env(safe-area-inset-top, 0px)))',
      }}
    >
      {/* Top Header */}
      <header className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[26px] md:px-10 pt-3">
        <div className="flex items-start justify-between">
          <h1 className="text-[42px] md:text-[46px] font-bold leading-[1.02] tracking-[-0.032em] text-[#18181A]">
            İz
          </h1>
          <button
            type="button"
            aria-label="Yeni koleksiyon oluştur"
            onClick={onOpenNewCollection}
            className="squircle-btn-light mt-[6px] w-[46px] h-[46px] rounded-[16px] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-[0.94] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
          >
            <PlusIcon size={21} strokeWidth={1.85} />
          </button>
        </div>

        <p className="mt-[14px] text-[16.5px] md:text-[17px] leading-[1.36] font-normal tracking-[-0.012em] text-[#4A4849] max-w-[260px] md:max-w-[310px]">
          Hayatındaki önemli anları
          <br />
          koleksiyonlara dönüştür.
        </p>
      </header>

      {/* Center Horizontal Peeking Carousel or Serene Empty State */}
      <section
        aria-label="Koleksiyonlar vitrini"
        className="flex-1 flex flex-col items-center justify-center w-full mt-[14px] md:mt-6"
      >
        {count === 0 ? (
          <div className="w-full max-w-[460px] px-[37px] flex flex-col items-center">
            <div
              className="w-full max-w-[328px] rounded-[30px] bg-white/82 border border-white shadow-[0_18px_40px_-16px_rgba(24,20,20,0.12)] px-7 py-12 flex flex-col items-center text-center"
              style={{ minHeight: 'clamp(360px, 46dvh, 420px)' }}
            >
              <div className="mt-auto mb-auto flex flex-col items-center">
                <span className="w-[58px] h-[58px] rounded-[19px] bg-[#F4ECE8] flex items-center justify-center text-[#454140]">
                  <MountainIcon variant="ink" size={28} />
                </span>
                <h2 className="mt-5 text-[21px] font-semibold tracking-[-0.02em] text-[#18181A]">
                  İlk koleksiyonun
                </h2>
                <p className="mt-2 text-[14.5px] leading-[1.45] text-[#666465] max-w-[230px]">
                  Hayatındaki anlamlı anları ve deneyimleri biriktirmek için ilk koleksiyonunu oluştur.
                </p>
                <button
                  type="button"
                  onClick={onOpenNewCollection}
                  className="mt-6 h-[48px] px-7 rounded-full bg-[#1C1C1E] text-white text-[15px] font-medium shadow-[0_10px_22px_rgba(24,24,26,0.16)] cursor-pointer active:scale-[0.97] transition-transform"
                >
                  Koleksiyon Oluştur
                </button>
                <button
                  type="button"
                  onClick={onOpenDiscover}
                  className="mt-3 px-4 py-1.5 text-[14px] font-medium text-[#5E5C5D] hover:text-[#18181A] transition-colors cursor-pointer"
                >
                  Koleksiyonları Keşfet
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="relative w-full max-w-[460px] md:max-w-[900px] flex items-center justify-center touch-pan-y select-none overflow-hidden py-3"
              style={{
                height: 'clamp(340px, 52dvh, 476px)',
              }}
            >
              {collections.map((collection, idx) => {
                const slot = getRelativeSlot(idx);
                if (slot === 2) return null;
                const isCenter = slot === 0;

                return (
                  <motion.article
                    key={collection.id}
                    data-testid={`carousel-card-${collection.id}`}
                    data-active={isCenter ? 'true' : 'false'}
                    initial={false}
                    animate={{
                      x: `calc(${slot * 93.5}% + ${slot * 13}px + ${dragOffset}px)`,
                      scale: isCenter ? 1 : 0.87,
                      opacity: isCenter ? 1 : 0.96,
                      zIndex: isCenter ? 20 : 10,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 330,
                      damping: 34,
                      mass: 0.9,
                    }}
                    onClick={() => {
                      if (didSwipeRef.current) return;
                      if (isCenter) {
                        onOpenCollection(collection.id);
                      } else if (slot === 1) {
                        goNext();
                      } else if (slot === -1) {
                        goPrev();
                      }
                    }}
                    className={`absolute w-[calc(100%-74px)] max-w-[328px] md:w-[366px] md:max-w-[366px] h-full overflow-hidden cursor-pointer ${
                      isCenter ? 'rounded-[30px]' : 'rounded-[22px]'
                    }`}
                    style={{
                      boxShadow: isCenter
                        ? '0 22px 44px -14px rgba(24, 20, 20, 0.25), 0 4px 12px rgba(24, 20, 20, 0.08)'
                        : '0 10px 24px -10px rgba(24, 20, 20, 0.14)',
                    }}
                  >
                    <img
                      src={collection.coverUrl}
                      alt={collection.coverAlt}
                      draggable={false}
                      className="w-full h-full object-cover object-center"
                    />

                    {/* Natural soft bottom photographic scrim */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(16,16,20,0.03) 0%, rgba(16,16,20,0) 48%, rgba(14,14,18,0.3) 73%, rgba(10,10,14,0.68) 100%)',
                      }}
                    />

                    {/* Top-left frosted glass category badge */}
                    <div
                      className={`glass-badge-dark absolute top-[20px] left-[20px] w-[48px] h-[48px] rounded-[16px] flex items-center justify-center transition-opacity duration-200 ${
                        isCenter ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <CategoryGlyph type={collection.category} variant="glass" size={27} />
                    </div>

                    {/* Bottom Card Details */}
                    <div className="absolute inset-x-[22px] bottom-[22px] flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[25px] font-semibold leading-[1.14] tracking-[-0.02em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.22)] truncate">
                          {collection.title}
                        </h2>
                        <p className="mt-[4px] text-[15.5px] font-normal leading-[1.2] text-white/92">
                          {collection.itemCount} İz
                        </p>
                      </div>

                      {isCenter && (
                        <span
                          aria-hidden="true"
                          className="glass-circle-arrow w-[38px] h-[38px] rounded-full flex items-center justify-center text-white shrink-0 transition-transform active:scale-90"
                        >
                          <ChevronRightIcon size={16} strokeWidth={2} />
                        </span>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Minimal pagination indicators (hidden if only 1 collection, windowed if > 5) */}
            {count > 1 && (
              <div
                role="tablist"
                aria-label="Koleksiyon sayfa göstergesi"
                className="mt-[18px] flex items-center justify-center gap-[9px]"
              >
                {visibleDotIndices.map((idx) => {
                  const col = collections[idx];
                  const active = idx === safeIndex;
                  const isEdgeCompressed =
                    count > 5 &&
                    ((idx === visibleDotIndices[0] && idx > 0) ||
                      (idx === visibleDotIndices[visibleDotIndices.length - 1] &&
                        idx < count - 1));

                  return (
                    <button
                      key={col.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${col.title} koleksiyonu`}
                      onClick={() => onChangeIndex(idx)}
                      className={`rounded-full transition-all duration-200 cursor-pointer ${
                        isEdgeCompressed ? 'w-[5.5px] h-[5.5px]' : 'w-[7.5px] h-[7.5px]'
                      } ${active ? 'bg-[#464546]' : 'bg-[#D5D2D3]'}`}
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </motion.div>
  );
};
