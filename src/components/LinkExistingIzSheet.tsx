import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CollectionTargetView, CollectionView, IzItemView } from '../types/iz';
import { CloseIcon } from './Icons';

interface LinkExistingIzSheetProps {
  target: CollectionTargetView | null;
  targetCollection: CollectionView | null;
  allCollections: CollectionView[];
  onClose: () => void;
  onLink: (item: IzItemView) => Promise<void>;
}

export const LinkExistingIzSheet: React.FC<LinkExistingIzSheetProps> = ({
  target,
  targetCollection,
  allCollections,
  onClose,
  onLink,
}) => {
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLinkingId(null);
    setError(null);
  }, [target?.id]);

  // Eligible existing items: all items not already linked to this exact target
  const eligibleItems: IzItemView[] = target
    ? allCollections
        .flatMap((c) => c.items)
        .filter((item) => item.targetId !== target.id)
    : [];

  const handleSelect = async (item: IzItemView) => {
    if (linkingId) return;
    setLinkingId(item.id);
    setError(null);
    try {
      await onLink(item);
      setLinkingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İz bağlanırken bir sorun oluştu.');
      setLinkingId(null);
    }
  };

  return (
    <AnimatePresence>
      {target && targetCollection && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="link-existing-iz-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={linkingId ? undefined : onClose}
          className="fixed inset-0 z-[72] bg-black/28 backdrop-blur-[3px] flex items-end md:items-center justify-center"
        >
          <motion.div
            initial={{ y: 36, opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] md:max-w-[420px] max-h-[78dvh] bg-[#FAF8F8] rounded-t-[28px] md:rounded-[28px] shadow-[0_-12px_40px_rgba(0,0,0,0.14)] flex flex-col overflow-hidden"
            style={{
              paddingBottom: 'max(22px, env(safe-area-inset-bottom, 0px))',
            }}
          >
            <div className="flex flex-col items-center pt-3 pb-3 px-6 border-b border-black/[0.05]">
              <span className="w-9 h-1 rounded-full bg-black/12 mb-3 md:hidden" />
              <div className="w-full flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <h2
                    id="link-existing-iz-title"
                    className="text-[18px] font-semibold tracking-[-0.02em] text-[#18181A] truncate"
                  >
                    Mevcut İz&apos;i Bağla
                  </h2>
                  <p className="text-[13px] text-[#666465] truncate">
                    Hedef: {target.title}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5859] cursor-pointer shrink-0"
                >
                  <CloseIcon size={18} />
                </button>
              </div>
            </div>

            <p className="px-5 pt-3 text-[12.5px] leading-[1.45] text-[#6E6C6D]">
              Başka bir koleksiyondaki izi seçersen fotoğraf kopyalanmadan bu koleksiyona taşınır ve seçili hedefe bağlanır.
            </p>

            {error && (
              <p role="alert" className="px-5 pt-2 text-[13px] text-[#B83B3B]">
                {error}
              </p>
            )}

            <div className="overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-1.5">
              {eligibleItems.length === 0 ? (
                <p className="py-8 text-center text-[14px] text-[#6E6C6D]">
                  Bağlanabilecek mevcut iz bulunmuyor.
                </p>
              ) : (
                eligibleItems.map((item) => {
                  const willMove = item.collectionId !== targetCollection.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={Boolean(linkingId)}
                      onClick={() => handleSelect(item)}
                      className="w-full px-3.5 py-2.5 rounded-[16px] flex items-center justify-between text-left hover:bg-black/[0.035] cursor-pointer active:scale-[0.99] transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          loading="lazy"
                          className="w-11 h-11 rounded-[12px] object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[15px] font-medium text-[#18181A] truncate">
                            {item.title}
                          </p>
                          <p className="text-[12.5px] text-[#6E6C6D] truncate">
                            {item.collectionTitle}
                            {willMove ? ' · Taşınır' : ''}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
