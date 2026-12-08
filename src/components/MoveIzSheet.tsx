import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionView, IzItemView } from '../types/iz';
import { CategoryGlyph, CloseIcon } from './Icons';

interface MoveIzSheetProps {
  item: IzItemView | null;
  collections: CollectionView[];
  onClose: () => void;
  onMove: (targetCollectionId: string) => Promise<void>;
}

export const MoveIzSheet: React.FC<MoveIzSheetProps> = ({
  item,
  collections,
  onClose,
  onMove,
}) => {
  const [movingId, setMovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMovingId(null);
    setError(null);
  }, [item?.id]);

  const handleSelect = async (targetId: string) => {
    if (!item || movingId || targetId === item.collectionId) return;
    setMovingId(targetId);
    setError(null);
    try {
      await onMove(targetId);
      setMovingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İz taşınırken bir sorun oluştu.');
      setMovingId(null);
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="move-iz-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={movingId ? undefined : onClose}
          className="fixed inset-0 z-[70] bg-black/28 backdrop-blur-[3px] flex items-end md:items-center justify-center"
        >
          <motion.div
            initial={{ y: 36, opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] md:max-w-[420px] max-h-[76dvh] bg-[#FAF8F8] rounded-t-[28px] md:rounded-[28px] shadow-[0_-12px_40px_rgba(0,0,0,0.14)] flex flex-col overflow-hidden"
            style={{
              paddingBottom: 'max(22px, env(safe-area-inset-bottom, 0px))',
            }}
          >
            <div className="flex flex-col items-center pt-3 pb-3 px-6 border-b border-black/[0.05]">
              <span className="w-9 h-1 rounded-full bg-black/12 mb-3 md:hidden" />
              <div className="w-full flex items-center justify-between">
                <h2
                  id="move-iz-title"
                  className="text-[18px] font-semibold tracking-[-0.02em] text-[#18181A]"
                >
                  Koleksiyona Taşı
                </h2>
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5859] cursor-pointer"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="px-5 pt-3 text-[13.5px] text-[#B83B3B]">
                {error}
              </p>
            )}

            <div className="overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-1.5">
              {collections.map((col) => {
                const isCurrent = col.id === item.collectionId;
                return (
                  <button
                    key={col.id}
                    type="button"
                    disabled={isCurrent || Boolean(movingId)}
                    onClick={() => handleSelect(col.id)}
                    className={`w-full px-3.5 py-3 rounded-[16px] flex items-center justify-between text-left transition-colors ${
                      isCurrent
                        ? 'bg-[#F0ECEB]/80 opacity-70 cursor-default'
                        : 'hover:bg-black/[0.035] cursor-pointer active:scale-[0.99]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={col.coverUrl}
                        alt=""
                        aria-hidden="true"
                        className="w-11 h-11 rounded-[12px] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[15.5px] font-medium text-[#18181A] truncate">
                          {col.title}
                        </p>
                        <p className="text-[13px] text-[#6E6C6D] flex items-center gap-1.5">
                          <CategoryGlyph type={col.category} variant="ink" size={13} />
                          <span>{col.itemCount} İz</span>
                        </p>
                      </div>
                    </div>

                    {isCurrent && (
                      <span className="px-2.5 py-1 rounded-full bg-white text-[12px] font-medium text-[#666465] shrink-0">
                        Mevcut
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
