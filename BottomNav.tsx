import React from 'react';
import { Home, BarChart2, Clock, User, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

import { useLanguage } from '../context/LanguageContext';

export type TabType = 'home' | 'analytics' | 'history' | 'profile';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onPlusClick?: () => void;
}

export function BottomNav({ activeTab, onTabChange, onPlusClick }: BottomNavProps) {
  const { t } = useLanguage();
  const tabs = [
    { id: 'home', label: t('home'), icon: Home },
    { id: 'analytics', label: t('analytics'), icon: BarChart2 },
    { id: 'spacer', label: '', icon: null }, // Spacer for the FAB
    { id: 'history', label: t('history'), icon: Clock },
    { id: 'profile', label: t('profile'), icon: User },
  ];

  return (
    <div className="relative">
      {/* FAB Button */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10">
        <button 
          onClick={onPlusClick}
          className="w-14 h-14 bg-brand-gold text-deep-navy rounded-full flex items-center justify-center shadow-[0_10px_25px_rgba(245,158,11,0.4)] active:scale-90 transition-transform"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      <div className="bg-deep-navy border border-white/10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] px-4 py-4 flex items-center justify-between">
          {tabs.map((tab, index) => {
            if (tab.id === 'spacer') return <div key="spacer" className="w-12" />;

            const isActive = activeTab === tab.id;
            const Icon = tab.icon!;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id as TabType)}
                className="relative group flex-1 flex flex-col items-center gap-1"
              >
                <div className={cn(
                  "p-2 rounded-2xl transition-all duration-300",
                  isActive ? "text-brand-gold" : "text-gray-500 hover:text-gray-300"
                )}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={cn(
                  "text-[8px] font-black uppercase tracking-widest transition-all",
                  isActive ? "text-brand-gold opacity-100" : "text-gray-500 opacity-60"
                )}>
                  {tab.label}
                </span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTab"
                    className="absolute -top-4 w-1.5 h-1.5 bg-brand-gold rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
}