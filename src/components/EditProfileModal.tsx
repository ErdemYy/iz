import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { UserProfile } from '../types/iz';
import type { SaveProfileInput } from '../db/repository';
import { CameraIcon, CloseIcon, NavProfileIcon } from './Icons';

interface EditProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (input: SaveProfileInput) => Promise<void>;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  profile,
  onClose,
  onSave,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [avatarAction, setAvatarAction] = useState<'keep' | 'replace' | 'remove'>('keep');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(profile.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const localBlobRef = useRef<string | null>(null);

  const revokeLocalBlob = () => {
    if (localBlobRef.current) {
      URL.revokeObjectURL(localBlobRef.current);
      localBlobRef.current = null;
    }
  };

  useEffect(() => {
    if (isOpen) {
      revokeLocalBlob();
      setDisplayName(profile.displayName);
      setBio(profile.bio);
      setAvatarAction('keep');
      setAvatarFile(null);
      setPreviewUrl(profile.avatarUrl);
      setError(null);
      setSaving(false);
    } else {
      revokeLocalBlob();
    }
  }, [isOpen, profile.avatarUrl, profile.bio, profile.displayName]);

  useEffect(() => () => revokeLocalBlob(), []);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    revokeLocalBlob();
    const url = URL.createObjectURL(file);
    localBlobRef.current = url;
    setPreviewUrl(url);
    setAvatarFile(file);
    setAvatarAction('replace');
    setError(null);
  };

  const handleRemoveAvatar = () => {
    revokeLocalBlob();
    setPreviewUrl(null);
    setAvatarFile(null);
    setAvatarAction('remove');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        displayName: displayName.trim(),
        bio: bio.trim(),
        avatarAction,
        avatarFile,
        onboardingCompleted: true,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profil kaydedilirken bir sorun oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const initial = displayName.trim().charAt(0).toLocaleUpperCase('tr');

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-heading"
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
            className="relative flex flex-col w-full h-[var(--iz-vvh,100dvh)] md:h-auto md:max-h-[90dvh] md:max-w-[436px] bg-[#F7F5F4] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(24,20,20,0.18)] overflow-y-auto no-scrollbar"
            style={{
              paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
              paddingBottom: 'max(26px, calc(16px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            {/* Header */}
            <div className="px-[24px] pt-1 flex items-center justify-between">
              <button
                type="button"
                aria-label="Kapat"
                onClick={onClose}
                className="-ml-[8px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform"
              >
                <CloseIcon size={21} />
              </button>
              <h1
                id="edit-profile-heading"
                className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]"
              >
                Profili Düzenle
              </h1>
              <span className="w-[34px]" aria-hidden="true" />
            </div>

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              aria-label="Galeriden profil fotoğrafı seç"
              onChange={handleSelectFile}
              className="sr-only"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="user"
              aria-label="Kamerayla profil fotoğrafı çek"
              onChange={handleSelectFile}
              className="sr-only"
            />

            <form onSubmit={handleSubmit} className="px-[24px] mt-6 flex-1 flex flex-col">
              {/* Circular Avatar Editor */}
              <div className="flex flex-col items-center">
                <div className="w-[96px] h-[96px] rounded-full bg-white/90 border border-white shadow-[0_12px_28px_rgba(24,20,20,0.08)] flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Profil fotoğrafı önizlemesi"
                      className="w-full h-full object-cover"
                    />
                  ) : initial ? (
                    <span className="text-[34px] font-semibold text-[#18181A]">{initial}</span>
                  ) : (
                    <NavProfileIcon size={36} className="text-[#8B8889]" />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="h-[36px] px-4 rounded-full bg-white/90 border border-[#E6E1E2] text-[13.5px] font-medium text-[#18181A] cursor-pointer active:scale-95 transition-transform"
                  >
                    {previewUrl ? 'Fotoğrafı Değiştir' : 'Fotoğraf Ekle'}
                  </button>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="h-[36px] px-3.5 rounded-full bg-white/90 border border-[#E6E1E2] text-[13.5px] font-medium text-[#5B595A] inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
                  >
                    <CameraIcon size={14} />
                    <span>Kamera</span>
                  </button>
                  {previewUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="h-[36px] px-3.5 rounded-full text-[13.5px] font-medium text-[#B83232] hover:bg-[#FCEFEF] cursor-pointer transition-colors"
                    >
                      Kaldır
                    </button>
                  )}
                </div>
              </div>

              {/* Fields */}
              <div className="mt-7 flex flex-col gap-3">
                <div>
                  <label
                    htmlFor="profile-name-input"
                    className="block px-1 mb-1.5 text-[13px] font-medium text-[#666465]"
                  >
                    Görünen isim
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    value={displayName}
                    maxLength={40}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Adın"
                    className="w-full h-[52px] px-[16px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] text-[16px] text-[#18181A] placeholder:text-[#787576] focus:outline-none focus:border-[#C9C3C5] focus:bg-[#F8F5F6] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-bio-input"
                    className="block px-1 mb-1.5 text-[13px] font-medium text-[#666465]"
                  >
                    Kısa açıklama (isteğe bağlı)
                  </label>
                  <textarea
                    id="profile-bio-input"
                    rows={3}
                    value={bio}
                    maxLength={140}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Kendinden veya koleksiyonlarından kısa bir not..."
                    className="w-full px-[16px] py-[13px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] text-[16px] leading-[1.45] text-[#18181A] placeholder:text-[#787576] resize-none focus:outline-none focus:border-[#C9C3C5] focus:bg-[#F8F5F6] transition-colors"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-3 px-1 text-[13.5px] text-[#B83B3B]">
                  {error}
                </p>
              )}

              <div className="mt-auto pt-8">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[16px] font-medium tracking-[-0.01em] shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-60"
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
