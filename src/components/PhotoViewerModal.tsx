import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { IzPhotoView } from '../types/iz';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';

interface PhotoViewerModalProps {
  isOpen: boolean;
  photos: IzPhotoView[];
  initialIndex: number;
  onClose: () => void;
}

export const PhotoViewerModal: React.FC<PhotoViewerModalProps> = ({
  isOpen,
  photos,
  initialIndex,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const pointerStartX = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    if (isOpen) {
      setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1)));
      setZoomed(false);
    }
  }, [isOpen, initialIndex, photos.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && index < photos.length - 1) {
        setIndex((i) => i + 1);
        setZoomed(false);
      } else if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((i) => i - 1);
        setZoomed(false);
      } else if (e.key === '+' || e.key === '=') {
        setZoomed(true);
      } else if (e.key === '-') {
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, index, photos.length, onClose]);

  const current = photos[index];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomed) return;
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomed || pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (dx <= -45 && index < photos.length - 1) {
      setIndex((i) => i + 1);
      setZoomed(false);
    } else if (dx >= 45 && index > 0) {
      setIndex((i) => i - 1);
      setZoomed(false);
    }
  };

  const handleImageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      setZoomed((z) => !z);
    }
    lastTapRef.current = now;
  };

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Tam ekran fotoğraf görüntüleyici"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] bg-[#161618]/96 backdrop-blur-xl flex flex-col select-none"
        >
          {/* Minimal Top Bar */}
          <div
            className="flex items-center justify-between px-5 z-20"
            style={{
              paddingTop: 'max(18px, calc(12px + env(safe-area-inset-top, 0px)))',
            }}
          >
            <button
              type="button"
              aria-label="Görüntüleyiciyi kapat"
              onClick={onClose}
              className="w-[42px] h-[42px] rounded-full bg-white/12 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <CloseIcon size={20} />
            </button>

            <span
              aria-live="polite"
              className="text-[14.5px] font-medium text-white/86 tabular-nums"
            >
              {index + 1} / {photos.length}
            </span>

            <button
              type="button"
              aria-label={zoomed ? 'Yakınlaştırmayı sıfırla' : 'Fotoğrafı yakınlaştır'}
              onClick={() => setZoomed((z) => !z)}
              className="h-[36px] px-3.5 rounded-full bg-white/12 text-white text-[13px] font-medium cursor-pointer active:scale-95 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              {zoomed ? '1×' : '2×'}
            </button>
          </div>

          {/* Photo Stage */}
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="relative flex-1 flex items-center justify-center overflow-hidden px-4 py-6 touch-pan-y"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: zoomed ? 1.85 : 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                onClick={handleImageTap}
                className="max-w-full max-h-full flex items-center justify-center cursor-zoom-in"
              >
                <img
                  src={current.url}
                  alt={current.alt}
                  draggable={false}
                  className="max-w-[92vw] max-h-[78dvh] object-contain rounded-[14px]"
                />
              </motion.div>
            </AnimatePresence>

            {/* Desktop / Tablet Prev & Next Arrows */}
            {photos.length > 1 && index > 0 && (
              <button
                type="button"
                aria-label="Önceki fotoğraf"
                onClick={() => {
                  setIndex((i) => i - 1);
                  setZoomed(false);
                }}
                className="hidden sm:flex absolute left-5 w-[44px] h-[44px] rounded-full bg-white/14 text-white items-center justify-center cursor-pointer hover:bg-white/22 transition-colors"
              >
                <ChevronLeftIcon size={22} />
              </button>
            )}
            {photos.length > 1 && index < photos.length - 1 && (
              <button
                type="button"
                aria-label="Sonraki fotoğraf"
                onClick={() => {
                  setIndex((i) => i + 1);
                  setZoomed(false);
                }}
                className="hidden sm:flex absolute right-5 w-[44px] h-[44px] rounded-full bg-white/14 text-white items-center justify-center cursor-pointer hover:bg-white/22 transition-colors"
              >
                <ChevronRightIcon size={20} />
              </button>
            )}
          </div>

          {/* Minimal Dots when multiple photos */}
          {photos.length > 1 && (
            <div
              className="flex items-center justify-center gap-[7px]"
              style={{
                paddingBottom: 'max(26px, calc(16px + env(safe-area-inset-bottom, 0px)))',
              }}
            >
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Fotoğraf ${i + 1}`}
                  onClick={() => {
                    setIndex(i);
                    setZoomed(false);
                  }}
                  className={`w-[7px] h-[7px] rounded-full transition-colors cursor-pointer ${
                    i === index ? 'bg-white' : 'bg-white/32'
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
