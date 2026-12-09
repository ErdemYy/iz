import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionView, IzItemView } from '../types/iz';
import {
  CategoryGlyph,
  ChevronLeftIcon,
  HeartIcon,
  MapPinIcon,
  MoreDotsIcon,
} from './Icons';

interface IzDetailScreenProps {
  item: IzItemView;
  collection: CollectionView;
  onBack: () => void;
  onToggleFavorite: () => Promise<void>;
  onOpenViewer: (photoIndex: number) => void;
  onEdit: () => void;
  onMove: () => void;
  onShare: () => void;
  onRequestDelete: () => void;
}

export const IzDetailScreen: React.FC<IzDetailScreenProps> = ({
  item,
  collection,
  onBack,
  onToggleFavorite,
  onOpenViewer,
  onEdit,
  onMove,
  onShare,
  onRequestDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);

  const handleFavoriteClick = async () => {
    if (togglingFav) return;
    setTogglingFav(true);
    try {
      await onToggleFavorite();
    } finally {
      setTogglingFav(false);
    }
  };

  const additionalPhotos = item.photos.slice(1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="relative min-h-[100dvh] w-full bg-[#FAF8F8]"
    >
      {/* Full-width Hero Photograph */}
      <div
        className="relative w-full overflow-hidden bg-[#ECE9E8]"
        style={{
          height: 'clamp(368px, 49dvh, 500px)',
        }}
      >
        <button
          type="button"
          aria-label={`${item.title} fotoğrafını tam ekranda aç`}
          onClick={() => onOpenViewer(0)}
          className="block w-full h-full cursor-pointer focus:outline-none"
        >
          <img
            src={item.imageUrl}
            alt={item.imageAlt}
            className="w-full h-full object-cover object-center"
          />
        </button>

        {/* Soft natural fade into light background */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[116px] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,248,248,0) 0%, rgba(250,248,248,0.44) 48%, rgba(250,248,248,0.88) 80%, #FAF8F8 100%)',
          }}
        />

        {/* Top Bar Overlay Actions — fixed so Back is always reachable in iOS standalone */}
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

          <div className="pointer-events-auto flex items-center gap-[10px]">
            {/* Minimal Favorite Heart Action */}
            <motion.button
              type="button"
              aria-label={item.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
              aria-pressed={item.isFavorite}
              whileTap={{ scale: 0.86 }}
              onClick={handleFavoriteClick}
              className="w-[42px] h-[42px] rounded-full bg-white/76 backdrop-blur-md border border-white/60 shadow-[0_4px_14px_rgba(0,0,0,0.08)] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
            >
              <motion.span
                key={item.isFavorite ? 'fav-on' : 'fav-off'}
                initial={{ scale: 0.82 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className={item.isFavorite ? 'text-[#C84B55]' : 'text-[#18181A]'}
              >
                <HeartIcon filled={item.isFavorite} size={20} />
              </motion.span>
            </motion.button>

            {/* Three-dot Menu */}
            <div className="relative">
              <button
                type="button"
                aria-label="İz seçenekleri"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-[42px] h-[42px] rounded-full bg-white/76 backdrop-blur-md border border-white/60 shadow-[0_4px_14px_rgba(0,0,0,0.08)] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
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
                      aria-label="İz menüsü"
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
                          onEdit();
                        }}
                        className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                      >
                        İz&apos;i Düzenle
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onMove();
                        }}
                        className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                      >
                        Koleksiyona Taşı
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onShare();
                        }}
                        className="w-full px-4 py-2.5 text-left text-[14.5px] text-[#18181A] hover:bg-black/[0.03] cursor-pointer"
                      >
                        Paylaş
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
                        İz&apos;i Sil
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Content */}
      <main
        className="relative z-10 w-full max-w-[460px] md:max-w-[680px] mx-auto px-[24px] md:px-10"
        style={{
          paddingBottom: 'max(48px, calc(32px + env(safe-area-inset-bottom, 0px)))',
        }}
      >
        {/* Subtle Collection Label */}
        <div className="-mt-[12px] flex items-center gap-[7px] text-[#666465]">
          <span className="w-[24px] h-[24px] rounded-[8px] bg-[#F2EAE6] flex items-center justify-center text-[#494544]">
            <CategoryGlyph type={collection.category} variant="ink" size={14} />
          </span>
          <span className="text-[13.5px] font-medium tracking-[-0.005em]">
            {collection.title}
          </span>
        </div>

        {/* Large Title */}
        <h1 className="mt-[10px] text-[30px] md:text-[34px] font-bold leading-[1.12] tracking-[-0.026em] text-[#18181A]">
          {item.title}
        </h1>

        {/* Date & Optional Location */}
        <div className="mt-[8px] flex flex-wrap items-center gap-x-[10px] gap-y-[4px] text-[15px] text-[#666465]">
          <time dateTime={item.date}>{item.formattedDate}</time>
          {item.locationLabel && (
            <>
              <span aria-hidden="true" className="text-[#C2BDBE]">
                ·
              </span>
              <span className="inline-flex items-center gap-[4px] text-[#5B595A]">
                <MapPinIcon size={15} className="text-[#787576] shrink-0" />
                <span>{item.locationLabel}</span>
              </span>
            </>
          )}
        </div>

        {/* Optional Memory Story — rendered ONLY when present */}
        {item.story && (
          <p className="mt-[22px] text-[16px] leading-[1.68] font-normal tracking-[-0.005em] text-[#2F2D2E] whitespace-pre-line">
            {item.story}
          </p>
        )}

        {/* Additional Photos Gallery — rendered ONLY when multiple photos exist */}
        {additionalPhotos.length > 0 && (
          <section
            aria-label="Ek fotoğraflar"
            className="mt-[28px]"
          >
            <div className="grid grid-cols-2 md:grid-cols-3 gap-[10px] md:gap-[12px]">
              {additionalPhotos.map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  whileTap={{ scale: 0.975 }}
                  aria-label={`${item.title} fotoğraf ${idx + 2}`}
                  onClick={() => onOpenViewer(idx + 1)}
                  className="group relative aspect-square w-full rounded-[18px] overflow-hidden bg-[#ECE9E8] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
                >
                  <img
                    src={photo.url}
                    alt={photo.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </motion.button>
              ))}
            </div>
          </section>
        )}
      </main>
    </motion.div>
  );
};
