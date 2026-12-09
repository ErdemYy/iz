import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { CollectionTemplate } from '../data/collectionTemplates';
import type { CollectionView } from '../types/iz';
import { CategoryGlyph, ChevronLeftIcon } from './Icons';

interface TemplatePreviewScreenProps {
  template: CollectionTemplate;
  existingCollection: CollectionView | null;
  onBack: () => void;
  onStartTemplate: (
    templateId: string,
    options?: { year?: number; forceDuplicate?: boolean }
  ) => Promise<void>;
  onOpenExisting: (collectionId: string) => void;
}

const YEAR_CHOICES = [2025, 2026, 2027];

export const TemplatePreviewScreen: React.FC<TemplatePreviewScreenProps> = ({
  template,
  existingCollection,
  onBack,
  onStartTemplate,
  onOpenExisting,
}) => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [starting, setStarting] = useState(false);

  const handleStart = async (forceDuplicate = false) => {
    if (starting) return;
    setStarting(true);
    try {
      await onStartTemplate(template.templateId, {
        year: template.supportsYearSelection ? selectedYear : undefined,
        forceDuplicate,
      });
    } finally {
      setStarting(false);
    }
  };

  const previewTargets = template.targets?.slice(0, 8) ?? [];
  const remainingTargetCount = (template.targets?.length ?? 0) - previewTargets.length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      className="relative min-h-[100dvh] w-full bg-[#FAF8F8] flex flex-col"
    >
      {/* Top Hero */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          height: 'clamp(310px, 38dvh, 390px)',
        }}
      >
        <img
          src={template.coverUrl}
          alt={template.title}
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[116px] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,248,248,0) 0%, rgba(250,248,248,0.44) 46%, rgba(250,248,248,0.88) 78%, #FAF8F8 100%)',
          }}
        />
        <div
          className="fixed inset-x-0 top-0 z-40 flex items-center px-[16px] md:px-10 max-w-[820px] mx-auto pointer-events-none"
          style={{
            paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
          }}
        >
          <button
            type="button"
            aria-label="Geri dön"
            onClick={onBack}
            className="pointer-events-auto w-[42px] h-[42px] rounded-full bg-white/82 backdrop-blur-md border border-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.10)] flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform"
          >
            <ChevronLeftIcon size={22} strokeWidth={2.05} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col w-full max-w-[460px] md:max-w-[700px] mx-auto px-[24px] md:px-10 pb-[34px]">
        <div className="-mt-[54px] w-[56px] h-[56px] rounded-[18px] glass-badge-warm flex items-center justify-center">
          <CategoryGlyph type={template.category} variant="detail" size={30} />
        </div>

        <h1 className="mt-[14px] text-[30px] md:text-[34px] font-bold leading-[1.12] tracking-[-0.026em] text-[#18181A]">
          {template.title}
        </h1>

        <p className="mt-[8px] text-[14.5px] font-medium text-[#666465]">
          {template.defaultGoalCount} hedef ·{' '}
          {template.collectionType === 'checklist'
            ? 'Tamamlanabilir liste'
            : 'Sayısal hedef'}
        </p>

        <p className="mt-[14px] text-[15.5px] leading-[1.58] text-[#3F3D3E]">
          {template.description}
        </p>

        {/* Optional Year Selector for "12 Ay, 12 Anı" */}
        {template.supportsYearSelection && (
          <div className="mt-[22px]">
            <p className="text-[13.5px] font-medium text-[#666465] mb-2">Yıl seç</p>
            <div className="inline-flex p-1 rounded-full bg-[#EFECEB] gap-1">
              {YEAR_CHOICES.map((year) => {
                const active = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => setSelectedYear(year)}
                    className={`h-[36px] px-5 rounded-full text-[14px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[#18181A] shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                        : 'text-[#666465]'
                    }`}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Short Preview List for Checklist Templates */}
        {previewTargets.length > 0 && (
          <section aria-label="Hedef önizlemesi" className="mt-[24px]">
            <p className="text-[13.5px] font-medium text-[#666465] mb-3">
              Örnek hedefler
            </p>
            <div className="flex flex-wrap gap-2">
              {previewTargets.map((t) => (
                <span
                  key={t.templateTargetId}
                  className="px-3.5 py-2 rounded-[13px] bg-white border border-black/[0.05] text-[13.5px] text-[#333132]"
                >
                  {t.title}
                </span>
              ))}
              {remainingTargetCount > 0 && (
                <span className="px-3.5 py-2 rounded-[13px] bg-[#F2EEED] text-[13.5px] text-[#666465]">
                  +{remainingTargetCount} hedef daha
                </span>
              )}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <div
          className="mt-auto pt-[32px] flex flex-col gap-2.5"
          style={{
            paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          }}
        >
          {existingCollection ? (
            <>
              <button
                type="button"
                onClick={() => onOpenExisting(existingCollection.id)}
                className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform"
              >
                Mevcut Koleksiyona Git
              </button>
              <button
                type="button"
                disabled={starting}
                onClick={() => handleStart(true)}
                className="w-full h-[48px] rounded-full bg-[#ECE9E9] text-[#18181A] text-[15px] font-medium cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
              >
                {starting ? 'Oluşturuluyor...' : 'Yeni Kopya Oluştur'}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={starting}
              onClick={() => handleStart(false)}
              className="w-full h-[52px] rounded-full bg-[#1C1C1E] text-white text-[15.5px] font-medium shadow-[0_10px_24px_rgba(24,24,26,0.18)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-50"
            >
              {starting ? 'Başlatılıyor...' : 'Koleksiyona Başla'}
            </button>
          )}
        </div>
      </main>
    </motion.div>
  );
};
