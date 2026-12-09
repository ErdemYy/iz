import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type {
  CollectionTargetView,
  CollectionView,
  IzItemView,
  TargetFilterOption,
} from '../types/iz';
import {
  CategoryGlyph,
  CheckCircleIcon,
  ChevronLeftIcon,
  MoreDotsIcon,
  PlusIcon,
} from './Icons';

interface CollectionDetailScreenProps {
  collection: CollectionView;
  hasOtherItemsToLink: boolean;
  onBack: () => void;
  onOpenIz: (item: IzItemView) => void;
  onOpenNewIz: (target?: CollectionTargetView) => void;
  onRequestLinkExisting: (target: CollectionTargetView) => void;
  onEditCollection: () => void;
  onChangeCover: () => void;
  onRequestDelete: () => void;
}

const FILTER_OPTIONS: { id: TargetFilterOption; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'completed', label: 'Tamamlananlar' },
  { id: 'pending', label: 'Bekleyenler' },
];

export const CollectionDetailScreen: React.FC<CollectionDetailScreenProps> = ({
  collection,
  hasOtherItemsToLink,
  onBack,
  onOpenIz,
  onOpenNewIz,
  onRequestLinkExisting,
  onEditCollection,
  onChangeCover,
  onRequestDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [targetFilter, setTargetFilter] = useState<TargetFilterOption>('all');
  const [pendingActionTarget, setPendingActionTarget] =
    useState<CollectionTargetView | null>(null);

  const isChecklist = collection.collectionType === 'checklist';

  const filteredTargets = useMemo(() => {
    if (!isChecklist) return [];
    if (targetFilter === 'completed') {
      return collection.targets.filter((t) => t.isCompleted);
    }
    if (targetFilter === 'pending') {
      return collection.targets.filter((t) => !t.isCompleted);
    }
    return collection.targets;
  }, [isChecklist, targetFilter, collection.targets]);

  // Any memories in a checklist collection that aren't tied to a target (e.g., preserved after target deletion)
  const unlinkedItems = useMemo(() => {
    if (!isChecklist) return [];
    return collection.items.filter((i) => !i.targetId);
  }, [isChecklist, collection.items]);

  const handleTargetCardClick = (target: CollectionTargetView) => {
    if (target.isCompleted && target.linkedItems[0]) {
      onOpenIz(target.linkedItems[0]);
      return;
    }
    if (hasOtherItemsToLink) {
      setPendingActionTarget(target);
    } else {
      onOpenNewIz(target);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="relative min-h-[100dvh] w-full bg-[#FAF8F8]"
    >
      {/* Top Hero Image Section */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          height: 'clamp(334px, 41dvh, 410px)',
        }}
      >
        <img
          src={collection.heroUrl}
          alt={collection.heroAlt}
          className="w-full h-full object-cover object-[50%_38%]"
        />

        {/* Soft natural atmospheric fade into page background */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[118px] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,248,248,0) 0%, rgba(250,248,248,0.4) 44%, rgba(250,248,248,0.86) 76%, #FAF8F8 100%)',
          }}
        />

        {/* Top Navigation Controls — fixed & frosted so Back is always visible in iOS standalone */}
        <div
          className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-[16px] md:px-10 max-w-[820px] mx-auto pointer-events-none"
          style={{
            paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
          }}
        >
          <button
            type="button"
            aria-label="Geri dön"
            onClick={onBack}
            className="pointer-events-auto w-[42px] h-[42px] rounded-full bg-white/82 backdrop-blur-md border border-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.10)] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
          >
            <ChevronLeftIcon size={22} strokeWidth={2.05} />
          </button>

          <div className="pointer-events-auto relative">
            <button
              type="button"
              aria-label="Koleksiyon seçenekleri"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-[42px] h-[42px] rounded-full bg-white/82 backdrop-blur-md border border-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.10)] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
            >
              <MoreDotsIcon size={21} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setMenuOpen(false)}
                  />
                  <motion.div
                    role="menu"
                    aria-label="Koleksiyon menüsü"
                    initial={{ opacity: 0, scale: 0.94, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-1.5 w-[196px] rounded-[18px] bg-white/95 backdrop-blur-xl border border-black/[0.06] shadow-[0_14px_36px_rgba(0,0,0,0.12)] py-1.5 z-30"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onEditCollection();
                      }}
                      className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                    >
                      Koleksiyonu Düzenle
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onChangeCover();
                      }}
                      className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                    >
                      Kapağı Değiştir
                    </button>
                    <div className="my-1 mx-3 h-px bg-black/[0.06]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onRequestDelete();
                      }}
                      className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#C63D3D] hover:bg-[#C63D3D]/[0.05] cursor-pointer"
                    >
                      Koleksiyonu Sil
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Content Container */}
      <main className="relative z-10 w-full max-w-[460px] md:max-w-[740px] mx-auto px-[24px] md:px-10 pb-[96px]">
        {/* Category Icon Squircle spanning the boundary between photo and content */}
        <div className="-mt-[58px] w-[58px] h-[58px] rounded-[19px] glass-badge-warm flex items-center justify-center">
          <CategoryGlyph type={collection.category} variant="detail" size={32} />
        </div>

        {/* Title & Count / Progress Summary */}
        <div className="mt-[14px]">
          <h1 className="text-[31px] md:text-[34px] font-bold leading-[1.1] tracking-[-0.026em] text-[#18181A]">
            {collection.title}
          </h1>
          <p
            data-testid="collection-progress-summary"
            className="mt-[6px] text-[16px] font-normal leading-[1.25] text-[#666465]"
          >
            {isChecklist
              ? `${collection.completedTargetCount} / ${collection.totalTargetCount}`
              : `${collection.itemCount} İz`}
          </p>
        </div>

        {/* Thin Minimal Progress Indicator — ONLY shown for numeric or checklist collections */}
        {collection.progress !== null && (
          <div
            role="progressbar"
            aria-label="Koleksiyon hedef ilerlemesi"
            aria-valuenow={collection.completedTargetCount}
            aria-valuemin={0}
            aria-valuemax={collection.totalTargetCount}
            className="mt-[16px] w-full h-[3px] rounded-full bg-[#E7E4E4] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[#616062] transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(
                    collection.completedTargetCount > 0 ? 6 : 0,
                    Math.round(collection.progress * 100)
                  )
                )}%`,
              }}
            />
          </div>
        )}

        {/* CHECKLIST MODE: Completable Cards Grid + Minimal Filter */}
        {isChecklist ? (
          <>
            <div
              role="tablist"
              aria-label="Hedef filtresi"
              className="mt-[18px] inline-flex p-[3px] rounded-full bg-[#EFECEB]"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = targetFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTargetFilter(opt.id)}
                    className={`h-[32px] px-3.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#18181A] shadow-[0_1px_5px_rgba(0,0,0,0.08)]'
                        : 'text-[#666465]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {filteredTargets.length === 0 ? (
              <div className="mt-[22px] rounded-[22px] bg-white/75 border border-black/[0.04] px-6 py-10 text-center">
                <p className="text-[15px] text-[#666465]">
                  {targetFilter === 'completed'
                    ? 'Henüz tamamlanan hedef yok.'
                    : targetFilter === 'pending'
                      ? 'Tüm hedefler tamamlandı.'
                      : 'Bu listede henüz hedef bulunmuyor.'}
                </p>
              </div>
            ) : (
              <section
                aria-label={`${collection.title} hedefleri`}
                className="mt-[16px] grid grid-cols-2 md:grid-cols-3 gap-[11px] md:gap-[14px]"
              >
                {filteredTargets.map((target) =>
                  target.isCompleted && target.coverUrl ? (
                    <button
                      key={target.id}
                      type="button"
                      data-testid={`target-card-${target.id}`}
                      data-completed="true"
                      onClick={() => handleTargetCardClick(target)}
                      aria-label={`${target.title} — Tamamlandı`}
                      className="group relative aspect-[1/1.02] w-full rounded-[20px] overflow-hidden bg-[#ECE9E8] text-left cursor-pointer active:scale-[0.98] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
                    >
                      <img
                        src={target.coverUrl}
                        alt={target.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(14,14,18,0) 48%, rgba(12,12,16,0.64) 100%)',
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="glass-badge-dark absolute top-[11px] right-[11px] w-[28px] h-[28px] rounded-full flex items-center justify-center text-white"
                      >
                        <CheckCircleIcon size={15} />
                      </span>
                      <div className="absolute inset-x-[13px] bottom-[12px]">
                        <p className="text-[15px] font-semibold leading-[1.2] tracking-[-0.015em] text-white line-clamp-2">
                          {target.title}
                        </p>
                      </div>
                    </button>
                  ) : (
                    <button
                      key={target.id}
                      type="button"
                      data-testid={`target-card-${target.id}`}
                      data-completed="false"
                      onClick={() => handleTargetCardClick(target)}
                      aria-label={`${target.title} — Bekliyor`}
                      className="relative aspect-[1/1.02] w-full rounded-[20px] bg-[#F2EFED] border border-black/[0.045] p-[15px] flex flex-col justify-between text-left cursor-pointer hover:bg-[#ECE8E5] active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
                    >
                      <span className="w-[34px] h-[34px] rounded-[11px] bg-white/85 flex items-center justify-center text-[#5A5756]">
                        <CategoryGlyph type={collection.category} variant="ink" size={17} />
                      </span>

                      <div>
                        <p className="text-[15px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#222122] line-clamp-3">
                          {target.title}
                        </p>
                        <p className="mt-[4px] text-[12px] text-[#7D7A7B]">Bekliyor</p>
                      </div>
                    </button>
                  )
                )}
              </section>
            )}

            {/* Preserved unlinked memories (e.g., if a completed target was later removed) */}
            {unlinkedItems.length > 0 && (
              <section aria-label="Diğer izler" className="mt-[28px]">
                <h2 className="text-[15px] font-semibold text-[#5B595A] mb-3">
                  Diğer İzler ({unlinkedItems.length})
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-[11px] md:gap-[14px]">
                  {unlinkedItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`iz-grid-card-${item.id}`}
                      onClick={() => onOpenIz(item)}
                      aria-label={item.title}
                      className="group relative aspect-[1/1.02] w-full rounded-[20px] overflow-hidden bg-[#ECE9E8] cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          /* FREE & NUMERIC MODES: Exact Phase 01–03 Photo Gallery */
          <>
            {collection.items.length === 0 ? (
              <div className="mt-[28px] rounded-[24px] bg-white/70 border border-black/[0.04] px-6 py-12 text-center">
                <p className="text-[16px] font-medium text-[#18181A]">Henüz iz eklenmedi</p>
                <p className="mt-1.5 text-[14px] text-[#6E6C6D]">
                  Sağ alttaki artı butonuna dokunarak bu koleksiyona ilk izini ekleyebilirsin.
                </p>
              </div>
            ) : (
              <section
                aria-label={`${collection.title} fotoğrafları`}
                className="mt-[20px] grid grid-cols-2 md:grid-cols-3 gap-[11px] md:gap-[14px]"
              >
                {collection.items.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    data-testid={`iz-grid-card-${item.id}`}
                    whileTap={{ scale: 0.975 }}
                    onClick={() => onOpenIz(item)}
                    aria-label={item.title}
                    className="group relative aspect-[1/1.02] w-full rounded-[20px] overflow-hidden bg-[#ECE9E8] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </motion.button>
                ))}
              </section>
            )}
          </>
        )}
      </main>

      {/* Bottom-right Floating White Squircle Plus Button (opens Yeni İz) */}
      <div
        className="fixed z-20 pointer-events-none inset-x-0"
        style={{
          bottom: 'max(22px, calc(14px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        <div className="w-full max-w-[460px] md:max-w-[740px] mx-auto px-[24px] md:px-10 flex justify-end">
          <button
            type="button"
            aria-label="Koleksiyona yeni iz ekle"
            onClick={() => onOpenNewIz()}
            className="squircle-fab-light pointer-events-auto w-[56px] h-[56px] rounded-[20px] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-[0.93] transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
          >
            <PlusIcon size={23} strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Pending Target Action Sheet (Complete with New Photo OR Link Existing İz) */}
      <AnimatePresence>
        {pendingActionTarget && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Hedef tamamlama seçenekleri"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPendingActionTarget(null)}
            className="fixed inset-0 z-[65] bg-black/26 backdrop-blur-[2px] flex items-end md:items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 32, opacity: 0.94 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] bg-[#FAF8F8] rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.16)] px-6 pt-6"
              style={{
                paddingBottom: 'max(22px, calc(14px + env(safe-area-inset-bottom, 0px)))',
              }}
            >
              <p className="text-[13px] font-medium text-[#6E6C6D]">Hedefi Tamamla</p>
              <h2 className="mt-1 text-[20px] font-bold tracking-[-0.02em] text-[#18181A]">
                {pendingActionTarget.title}
              </h2>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const t = pendingActionTarget;
                    setPendingActionTarget(null);
                    onOpenNewIz(t);
                  }}
                  className="w-full h-[50px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium cursor-pointer active:scale-[0.98] transition-transform"
                >
                  Yeni Fotoğraf ile Tamamla
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const t = pendingActionTarget;
                    setPendingActionTarget(null);
                    onRequestLinkExisting(t);
                  }}
                  className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer active:scale-[0.98] transition-transform"
                >
                  Mevcut İz&apos;i Bağla
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
