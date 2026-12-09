import React from 'react';
import { motion } from 'motion/react';
import type { IzItemView } from '../types/iz';
import { ChevronLeftIcon, HeartIcon } from './Icons';

interface FavoritesScreenProps {
  favorites: IzItemView[];
  onBack: () => void;
  onOpenIz: (item: IzItemView) => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  favorites,
  onBack,
  onOpenIz,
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
              className="-ml-[10px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
            >
              <ChevronLeftIcon size={23} strokeWidth={2.05} />
            </button>
            <div>
              <h1 className="text-[26px] md:text-[30px] font-bold leading-[1.12] tracking-[-0.025em] text-[#18181A]">
                Favori İzler
              </h1>
              <p className="mt-[2px] text-[14.5px] text-[#666465]">
                {favorites.length} İz
              </p>
            </div>
          </header>
        </div>
      </div>

      <div className="w-full max-w-[460px] md:max-w-[740px] mx-auto px-[24px] md:px-10">

        {favorites.length === 0 ? (
          <div className="mt-[42px] rounded-[28px] bg-white/82 border border-white shadow-[0_14px_34px_-14px_rgba(24,20,20,0.08)] px-7 py-14 flex flex-col items-center text-center">
            <span className="w-[54px] h-[54px] rounded-[18px] bg-[#F6ECEC] flex items-center justify-center text-[#C84B55]">
              <HeartIcon size={24} />
            </span>
            <h2 className="mt-5 text-[19px] font-semibold tracking-[-0.02em] text-[#18181A]">
              Henüz favori iz yok
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.45] text-[#666465] max-w-[240px]">
              Senin için özel olan izleri kalp ikonuna dokunarak burada bir araya getirebilirsin.
            </p>
          </div>
        ) : (
          <section
            aria-label="Favori izler galerisi"
            className="mt-[24px] grid grid-cols-2 md:grid-cols-3 gap-[12px] md:gap-[16px]"
          >
            {favorites.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                data-testid={`favorite-card-${item.id}`}
                whileTap={{ scale: 0.975 }}
                onClick={() => onOpenIz(item)}
                className="group flex flex-col text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25 rounded-[20px]"
              >
                <div className="relative aspect-[1/1.05] w-full rounded-[20px] overflow-hidden bg-[#ECE9E8]">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-[8px] px-1 text-[15px] font-semibold leading-[1.22] tracking-[-0.015em] text-[#18181A] truncate">
                  {item.title}
                </p>
                <p className="mt-[2px] px-1 text-[13px] text-[#6E6C6D] truncate">
                  {item.collectionTitle}
                </p>
              </motion.button>
            ))}
          </section>
        )}
      </div>
    </motion.div>
  );
};
