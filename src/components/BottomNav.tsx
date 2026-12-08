import React from 'react';
import { motion } from 'motion/react';
import type { TabId } from '../types/iz';
import { NavHomeIcon, NavLayersIcon, NavProfileIcon } from './Icons';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'Ana Sayfa' },
  { id: 'collections', label: 'Koleksiyonlar' },
  { id: 'profile', label: 'Profil' },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      aria-label="Ana navigasyon"
      className="fixed inset-x-0 z-30 flex justify-center pointer-events-none"
      style={{
        bottom: 'max(18px, calc(10px + env(safe-area-inset-bottom, 0px)))',
      }}
    >
      <div className="nav-floating-pill pointer-events-auto flex items-center justify-between w-[calc(100%-46px)] max-w-[344px] md:max-w-[360px] h-[62px] px-[6px] rounded-full">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className="relative flex-1 h-[50px] flex items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20 active:scale-[0.96] transition-transform"
            >
              {isActive && (
                <motion.span
                  layoutId="izActiveNavSurface"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="nav-active-surface absolute inset-0 rounded-full"
                />
              )}
              <span
                className={`relative z-10 flex items-center justify-center transition-colors duration-200 ${
                  isActive ? 'text-[#353434]' : 'text-[#6F6D6E]'
                }`}
              >
                {tab.id === 'home' && <NavHomeIcon active={isActive} size={24} />}
                {tab.id === 'collections' && <NavLayersIcon active={isActive} size={24} />}
                {tab.id === 'profile' && <NavProfileIcon active={isActive} size={24} />}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
