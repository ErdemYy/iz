import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CameraIcon, NavProfileIcon } from './Icons';

interface WelcomeScreenProps {
  onComplete: (payload: { displayName: string; avatarFile: File | null }) => Promise<void>;
  onSkip: () => Promise<void>;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete, onSkip }) => {
  const [displayName, setDisplayName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    };
  }, [avatarPreviewUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setAvatarFile(file);
    setAvatarPreviewUrl(URL.createObjectURL(file));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onComplete({ displayName: displayName.trim(), avatarFile });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Profil kaydedilemedi.');
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSkip();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Devam edilirken bir sorun oluştu.');
      setSaving(false);
    }
  };

  const initial = displayName.trim().charAt(0).toLocaleUpperCase('tr');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      className="min-h-[100dvh] w-full bg-[#F7F5F4] flex flex-col items-center justify-center px-[28px]"
      style={{
        paddingTop: 'max(28px, calc(16px + env(safe-area-inset-top, 0px)))',
        paddingBottom: 'max(30px, calc(18px + env(safe-area-inset-bottom, 0px)))',
      }}
    >
      <div className="w-full max-w-[380px] flex flex-col items-center text-center">
        {/* Brand Icon & Wordmark */}
        <img
          src="/icons/apple-touch-icon.png"
          alt="İz uygulama ikonu"
          className="w-[56px] h-[56px] rounded-[16px] shadow-[0_10px_24px_rgba(24,20,20,0.09)]"
        />
        <p className="mt-3 text-[26px] font-bold tracking-[-0.03em] text-[#18181A]">İz</p>

        <h1 className="mt-5 text-[28px] md:text-[30px] font-bold leading-[1.15] tracking-[-0.026em] text-[#18181A]">
          Hikâyen burada başlıyor.
        </h1>
        <p className="mt-2.5 text-[15px] leading-[1.48] text-[#5B595A] max-w-[300px]">
          Hayatındaki anlamlı anıları yalnızca cihazında saklanan kişisel koleksiyonlara dönüştür.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 w-full flex flex-col items-center">
          {/* Optional Profile Photo Picker */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            aria-label="Profil fotoğrafı seç"
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative w-[88px] h-[88px] rounded-full bg-white/90 border border-white shadow-[0_10px_26px_rgba(24,20,20,0.07)] flex items-center justify-center overflow-hidden cursor-pointer active:scale-[0.96] transition-transform"
          >
            {avatarPreviewUrl ? (
              <img
                src={avatarPreviewUrl}
                alt="Seçilen profil fotoğrafı"
                className="w-full h-full object-cover"
              />
            ) : initial ? (
              <span className="text-[30px] font-semibold text-[#18181A]">{initial}</span>
            ) : (
              <NavProfileIcon size={32} className="text-[#8B8889]" />
            )}
            <span className="absolute bottom-1 right-1 w-[26px] h-[26px] rounded-full bg-[#1C1C1E] text-white flex items-center justify-center shadow-sm">
              <CameraIcon size={13} />
            </span>
          </button>
          <span className="mt-2 text-[12.5px] text-[#787576]">
            {avatarPreviewUrl ? 'Fotoğrafı değiştir' : 'Profil fotoğrafı (isteğe bağlı)'}
          </span>

          {/* Name Input */}
          <input
            type="text"
            value={displayName}
            maxLength={40}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Adın (isteğe bağlı)"
            aria-label="Adın"
            className="mt-5 w-full h-[52px] px-[18px] rounded-[16px] bg-white/88 border border-[#E6E1E2] text-[16px] text-[#18181A] placeholder:text-[#787576] text-center focus:outline-none focus:border-[#BFB9BB] transition-colors"
          />

          {error && (
            <p role="alert" className="mt-3 text-[13.5px] text-[#B83B3B]">
              {error}
            </p>
          )}

          {/* Primary Wide Pill Action */}
          <button
            type="submit"
            disabled={saving}
            className="mt-6 w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[16px] font-medium tracking-[-0.01em] shadow-[0_12px_26px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-60"
          >
            {saving ? 'Hazırlanıyor...' : 'Başlayalım'}
          </button>

          {/* Optional Skip Action */}
          <button
            type="button"
            disabled={saving}
            onClick={handleSkip}
            className="mt-3.5 px-4 py-2 text-[14.5px] font-medium text-[#666465] hover:text-[#18181A] transition-colors cursor-pointer disabled:opacity-50"
          >
            Şimdilik Atla
          </button>
        </form>
      </div>
    </motion.div>
  );
};
