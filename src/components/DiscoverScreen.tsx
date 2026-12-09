import React from 'react';
import { motion } from 'motion/react';
import { COLLECTION_TEMPLATES, type CollectionTemplate } from '../data/collectionTemplates';
import { CategoryGlyph, ChevronLeftIcon } from './Icons';

interface DiscoverScreenProps {
  onBack: () => void;
  onSelectTemplate: (template: CollectionTemplate) => void;
}

export const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  onBack,
  onSelectTemplate,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full bg-[#F7F5F4] pb-[64px]"
    >
      {/* Sticky Back Bar for iOS Standalone */}
      <div
        className="sticky top-0 z-30 w-full bg-[#F7F5F4]/88 backdrop-blur-md"
        style={{
          paddingTop: 'max(14px, calc(10px + env(safe-area-inset-top, 0px)))',
        }}
      >
        <div className="w-full max-w-[460px] md:max-w-[780px] mx-auto px-[24px] md:px-10 pb-2 flex items-center">
          <button
            type="button"
            aria-label="Geri dön"
            onClick={onBack}
            className="-ml-[10px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
          >
            <ChevronLeftIcon size={23} strokeWidth={2.05} />
          </button>
        </div>
      </div>

      <div className="w-full max-w-[460px] md:max-w-[780px] lg:max-w-[960px] mx-auto px-[24px] md:px-10">
        {/* Header */}
        <header>
          <h1 className="mt-[4px] text-[32px] md:text-[36px] font-bold leading-[1.08] tracking-[-0.028em] text-[#18181A]">
            Keşfet
          </h1>
          <p className="mt-[8px] text-[15.5px] leading-[1.4] text-[#5B595A] max-w-[320px]">
            Hazır koleksiyonlarla gerçek hayat deneyimlerini biriktirmeye başla.
          </p>
        </header>

        {/* Photo-first 2-column (tablet 3-column, wide landscape 4-column) template grid */}
        <section
          aria-label="Hazır koleksiyonlar"
          className="mt-[24px] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[12px] md:gap-[16px]"
        >
          {COLLECTION_TEMPLATES.map((template) => (
            <motion.button
              key={template.templateId}
              type="button"
              data-testid={`discover-card-${template.templateId}`}
              whileTap={{ scale: 0.975 }}
              onClick={() => onSelectTemplate(template)}
              className="group relative aspect-[3/3.85] w-full rounded-[24px] overflow-hidden text-left cursor-pointer shadow-[0_14px_30px_-14px_rgba(24,20,20,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25"
            >
              <img
                src={template.coverUrl}
                alt={template.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16,16,20,0.03) 0%, rgba(16,16,20,0.08) 44%, rgba(12,12,16,0.72) 100%)',
                }}
              />

              <div className="glass-badge-dark absolute top-[13px] left-[13px] w-[38px] h-[38px] rounded-[13px] flex items-center justify-center">
                <CategoryGlyph type={template.category} variant="glass" size={19} />
              </div>

              <div className="absolute inset-x-[15px] bottom-[15px]">
                <h2 className="text-[17.5px] md:text-[18.5px] font-semibold leading-[1.18] tracking-[-0.02em] text-white line-clamp-2">
                  {template.title}
                </h2>
                <p className="mt-[4px] text-[13px] text-white/88">
                  {template.defaultGoalCount} hedef
                </p>
              </div>
            </motion.button>
          ))}
        </section>
      </div>
    </motion.div>
  );
};
