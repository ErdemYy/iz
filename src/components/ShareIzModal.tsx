import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionView, IzItemView, ShareCardStyle } from '../types/iz';
import { generateShareCardPng } from '../utils/shareCardGenerator';
import { CloseIcon, DownloadIcon, ShareIcon } from './Icons';

interface ShareIzModalProps {
  isOpen: boolean;
  item: IzItemView | null;
  collection: CollectionView | null;
  onClose: () => void;
  onFeedback: (message: string) => void;
}

function toSafeFilename(title: string, style: ShareCardStyle): string {
  const base = title
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `iz-${base || 'kart'}-${style === 'classic' ? 'klasik' : 'tam-fotograf'}.png`;
}

export const ShareIzModal: React.FC<ShareIzModalProps> = ({
  isOpen,
  item,
  collection,
  onClose,
  onFeedback,
}) => {
  const [style, setStyle] = useState<ShareCardStyle>('classic');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  const revokePreview = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      revokePreview();
      setPreviewUrl('');
      setPngBlob(null);
      setError(null);
      setStyle('classic');
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !item || !collection) return;
    let cancelled = false;
    setGenerating(true);
    setError(null);

    (async () => {
      try {
        const blob = await generateShareCardPng({
          style,
          imageUrl: item.imageUrl,
          title: item.title,
          collectionTitle: collection.title,
          formattedDate: item.formattedDate,
        });
        if (cancelled) return;
        revokePreview();
        const url = URL.createObjectURL(blob);
        previewObjectUrlRef.current = url;
        setPngBlob(blob);
        setPreviewUrl(url);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : 'Paylaşım kartı oluşturulamadı.'
        );
      } finally {
        if (!cancelled) setGenerating(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, item, collection, style]);

  useEffect(() => {
    return () => revokePreview();
  }, []);

  const canNativeShareFile = (() => {
    if (!pngBlob || !item) return false;
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return false;
    }
    try {
      const file = new File([pngBlob], toSafeFilename(item.title, style), {
        type: 'image/png',
      });
      return typeof navigator.canShare === 'function'
        ? navigator.canShare({ files: [file] })
        : false;
    } catch {
      return false;
    }
  })();

  const handleDownloadPng = () => {
    if (!pngBlob || !item) return;
    const url = URL.createObjectURL(pngBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = toSafeFilename(item.title, style);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onFeedback('PNG kartı kaydedildi');
  };

  const handleNativeShare = async () => {
    if (!pngBlob || !item) return;
    try {
      const file = new File([pngBlob], toSafeFilename(item.title, style), {
        type: 'image/png',
      });
      await navigator.share({
        title: item.title,
        files: [file],
      });
      onFeedback('Paylaşıldı');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      handleDownloadPng();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && item && collection && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-card-heading"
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
            className="relative flex flex-col w-full h-[100dvh] md:h-auto md:max-h-[92dvh] md:max-w-[440px] bg-[#F7F5F4] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(24,20,20,0.18)] overflow-y-auto no-scrollbar"
            style={{
              paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
              paddingBottom: 'max(24px, calc(16px + env(safe-area-inset-bottom, 0px)))',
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
                id="share-card-heading"
                className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]"
              >
                Paylaşım Kartı
              </h1>
              <span className="w-[34px]" aria-hidden="true" />
            </div>

            {/* Style Segmented Control */}
            <div className="mt-[14px] px-[24px]">
              <div
                role="tablist"
                aria-label="Kart stili"
                className="p-[4px] rounded-full bg-[#ECE9E8] flex items-center"
              >
                {(
                  [
                    { id: 'classic', label: 'Klasik' },
                    { id: 'full_photo', label: 'Tam Fotoğraf' },
                  ] as const
                ).map((opt) => {
                  const active = style === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStyle(opt.id)}
                      className={`flex-1 h-[38px] rounded-full text-[14px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#18181A] shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                          : 'text-[#666465]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Card Preview (4:5 aspect ratio matching 1080x1350 PNG) */}
            <div className="mt-[20px] px-[28px] flex-1 flex flex-col items-center justify-center">
              <div className="relative w-full max-w-[330px] aspect-[4/5] rounded-[24px] overflow-hidden bg-[#ECE8E4] shadow-[0_20px_44px_-14px_rgba(24,20,20,0.2)]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`${item.title} paylaşım kartı önizlemesi`}
                    data-testid="share-card-preview-img"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[14px] text-[#6E6C6D]">
                    {generating ? 'Kart hazırlanıyor...' : ''}
                  </div>
                )}
              </div>

              <p className="mt-3 text-[12.5px] text-[#787576] text-center">
                1080 × 1350 PNG · Anı hikâyesi ve konum paylaşılmaz
              </p>

              {error && (
                <p role="alert" className="mt-2 text-[13.5px] text-[#B83B3B] text-center">
                  {error}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-[20px] px-[28px] flex flex-col gap-2.5">
              {canNativeShareFile ? (
                <>
                  <button
                    type="button"
                    disabled={!pngBlob || generating}
                    onClick={handleNativeShare}
                    className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
                  >
                    <ShareIcon size={18} />
                    <span>Paylaş</span>
                  </button>
                  <button
                    type="button"
                    disabled={!pngBlob || generating}
                    onClick={handleDownloadPng}
                    className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
                  >
                    <DownloadIcon size={17} />
                    <span>PNG Olarak Kaydet</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!pngBlob || generating}
                  onClick={handleDownloadPng}
                  className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
                >
                  <DownloadIcon size={18} />
                  <span>PNG Olarak Kaydet</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
