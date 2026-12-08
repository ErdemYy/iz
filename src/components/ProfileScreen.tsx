import React from 'react';
import { motion } from 'motion/react';
import type { CollectionView, UserProfile } from '../types/iz';
import {
  CategoryGlyph,
  CheckCircleIcon,
  ChevronRightIcon,
  EditPencilIcon,
  HeartIcon,
  InfoIcon,
  NavProfileIcon,
  ShieldIcon,
} from './Icons';

interface ProfileScreenProps {
  user: UserProfile;
  collections: CollectionView[];
  favoriteCount: number;
  completedCount: number;
  onOpenCollection: (collectionId: string) => void;
  onOpenFavorites: () => void;
  onOpenCompleted: () => void;
  onOpenMyData: () => void;
  onOpenAbout: () => void;
  onEditProfile: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  collections,
  favoriteCount,
  completedCount,
  onOpenCollection,
  onOpenFavorites,
  onOpenCompleted,
  onOpenMyData,
  onOpenAbout,
  onEditProfile,
}) => {
  const totalIzCount = collections.reduce((acc, col) => acc + col.itemCount, 0);
  const trimmedName = user.displayName.trim();
  const initial = trimmedName ? trimmedName.charAt(0).toLocaleUpperCase('tr') : '';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full pb-[110px]"
      style={{
        paddingTop: 'max(22px, calc(12px + env(safe-area-inset-top, 0px)))',
      }}
    >
      <div className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[26px] md:px-10 pt-3">
        <header className="flex items-center justify-between">
          <h1 className="text-[32px] md:text-[36px] font-bold leading-[1.1] tracking-[-0.028em] text-[#18181A]">
            Profil
          </h1>
          <button
            type="button"
            aria-label="Profili düzenle"
            data-testid="edit-profile-btn"
            onClick={onEditProfile}
            className="squircle-btn-light w-[42px] h-[42px] rounded-[14px] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-[0.94] transition-transform"
          >
            <EditPencilIcon size={18} />
          </button>
        </header>

        {/* Minimal Serene Personal Identity Card */}
        <section className="mt-[26px] flex items-center gap-[18px]">
          <button
            type="button"
            aria-label="Profil fotoğrafını düzenle"
            onClick={onEditProfile}
            className="w-[74px] h-[74px] rounded-full overflow-hidden bg-white/90 border border-white shadow-[0_10px_24px_rgba(24,20,20,0.08)] flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.96] transition-transform"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={trimmedName || 'Profil fotoğrafı'}
                className="w-full h-full object-cover"
              />
            ) : initial ? (
              <span className="text-[28px] font-semibold text-[#18181A]">{initial}</span>
            ) : (
              <NavProfileIcon size={30} className="text-[#8B8889]" />
            )}
          </button>
          <div className="min-w-0">
            <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-[#18181A] truncate">
              {trimmedName || 'Kişisel Profil'}
            </h2>
            {user.bio.trim() && (
              <p className="mt-[2px] text-[14px] leading-[1.4] text-[#5B595A] line-clamp-2">
                {user.bio.trim()}
              </p>
            )}
            <p className="mt-[4px] text-[13.5px] text-[#6F6D6E]">
              {collections.length} koleksiyon · {totalIzCount} İz · {completedCount} tamamlanan
            </p>
          </div>
        </section>

        {/* Quiet Favorites & Completed Collections Rows */}
        <section aria-label="Öne çıkan listeler" className="mt-[28px] flex flex-col gap-[10px]">
          <button
            type="button"
            onClick={onOpenFavorites}
            className="w-full px-[16px] py-[14px] rounded-[18px] bg-white/86 border border-white/95 shadow-[0_4px_14px_rgba(24,20,20,0.04)] flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-[14px]">
              <span className="w-[42px] h-[42px] rounded-[14px] bg-[#F7ECEC] flex items-center justify-center text-[#C84B55] shrink-0">
                <HeartIcon filled={favoriteCount > 0} size={20} />
              </span>
              <div>
                <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#18181A]">
                  Favori İzler
                </p>
                <p className="text-[13.5px] text-[#6F6D6E]">{favoriteCount} İz</p>
              </div>
            </div>
            <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
          </button>

          <button
            type="button"
            onClick={onOpenCompleted}
            className="w-full px-[16px] py-[14px] rounded-[18px] bg-white/86 border border-white/95 shadow-[0_4px_14px_rgba(24,20,20,0.04)] flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-[14px]">
              <span className="w-[42px] h-[42px] rounded-[14px] bg-[#F1EEEA] flex items-center justify-center text-[#3D3B3A] shrink-0">
                <CheckCircleIcon size={20} />
              </span>
              <div>
                <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#18181A]">
                  Tamamladığım Koleksiyonlar
                </p>
                <p className="text-[13.5px] text-[#6F6D6E]">{completedCount} koleksiyon</p>
              </div>
            </div>
            <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
          </button>

          <button
            type="button"
            onClick={onOpenMyData}
            data-testid="profile-my-data-btn"
            className="w-full px-[16px] py-[14px] rounded-[18px] bg-white/86 border border-white/95 shadow-[0_4px_14px_rgba(24,20,20,0.04)] flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-[14px]">
              <span className="w-[42px] h-[42px] rounded-[14px] bg-[#EEF1F5] flex items-center justify-center text-[#3B424E] shrink-0">
                <ShieldIcon size={20} />
              </span>
              <div>
                <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#18181A]">
                  Verilerim
                </p>
                <p className="text-[13.5px] text-[#6F6D6E]">Yedekleme ve depolama</p>
              </div>
            </div>
            <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            data-testid="profile-about-btn"
            className="w-full px-[16px] py-[14px] rounded-[18px] bg-white/86 border border-white/95 shadow-[0_4px_14px_rgba(24,20,20,0.04)] flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-[14px]">
              <span className="w-[42px] h-[42px] rounded-[14px] bg-[#F3F0EE] flex items-center justify-center text-[#454241] shrink-0">
                <InfoIcon size={20} />
              </span>
              <div>
                <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#18181A]">
                  İz Hakkında
                </p>
                <p className="text-[13.5px] text-[#6F6D6E]">Sürüm ve kurulum rehberi</p>
              </div>
            </div>
            <ChevronRightIcon size={16} strokeWidth={1.85} className="text-[#888586]" />
          </button>
        </section>

        {/* Quiet Summary List of Collections */}
        <section aria-label="Koleksiyon özeti" className="mt-[22px]">
          {collections.length === 0 ? (
            <div className="rounded-[20px] bg-white/70 border border-white/90 px-5 py-8 text-center">
              <p className="text-[14.5px] text-[#6F6D6E]">
                Henüz kayıtlı koleksiyon bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onOpenCollection(col.id)}
                  className="w-full px-[16px] py-[14px] rounded-[18px] bg-white/80 border border-white/90 shadow-[0_4px_14px_rgba(24,20,20,0.035)] flex items-center justify-between text-left cursor-pointer active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center gap-[14px] min-w-0">
                    <span className="w-[42px] h-[42px] rounded-[14px] bg-[#F4ECE8] flex items-center justify-center text-[#3E3B3A] shrink-0">
                      <CategoryGlyph type={col.category} variant="ink" size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-[#18181A] truncate">
                        {col.title}
                      </p>
                      <p className="text-[13.5px] text-[#6F6D6E]">
                        {col.collectionType === 'checklist'
                          ? `${col.completedTargetCount} / ${col.totalTargetCount}`
                          : `${col.itemCount} İz`}
                      </p>
                    </div>
                  </div>
                  <img
                    src={col.coverUrl}
                    alt=""
                    aria-hidden="true"
                    className="w-[42px] h-[42px] rounded-[12px] object-cover shrink-0 ml-3"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
};
