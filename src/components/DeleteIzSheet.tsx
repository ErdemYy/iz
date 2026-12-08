import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { IzItemView } from '../types/iz';

interface DeleteIzSheetProps {
  item: IzItemView | null;
  onCancel: () => void;
  onConfirmDelete: (itemId: string) => Promise<void>;
}

export const DeleteIzSheet: React.FC<DeleteIzSheetProps> = ({
  item,
  onCancel,
  onConfirmDelete,
}) => {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDeleting(false);
    setError(null);
  }, [item?.id]);

  const handleConfirm = async () => {
    if (!item || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await onConfirmDelete(item.id);
      setDeleting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İz silinirken bir sorun oluştu.');
      setDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-iz-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={deleting ? undefined : onCancel}
          className="fixed inset-0 z-[70] bg-black/28 backdrop-blur-[3px] flex items-end md:items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 36, opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] bg-[#FAF8F8] rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.18)] px-6 pt-6"
            style={{
              paddingBottom: 'max(24px, calc(16px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            <h2
              id="delete-iz-title"
              className="text-[20px] font-bold tracking-[-0.02em] text-[#18181A]"
            >
              “{item.title}” silinsin mi?
            </h2>

            <p className="mt-2.5 text-[15px] leading-[1.45] text-[#555354]">
              Bu iz ve yalnızca ona bağlı olan fotoğraflar cihazından kalıcı olarak kaldırılacak.
            </p>

            {error && (
              <p role="alert" className="mt-3 text-[13.5px] text-[#B83B3B]">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirm}
                className="w-full h-[50px] rounded-full bg-[#C63D3D] text-white text-[15.5px] font-medium cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-60"
              >
                {deleting ? 'Siliniyor...' : "İz'i Sil"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={onCancel}
                className="w-full h-[50px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15.5px] font-medium cursor-pointer active:scale-[0.98] transition-transform"
              >
                Vazgeç
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
