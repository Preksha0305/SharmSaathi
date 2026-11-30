import React from 'react';
import {
  Calculator,
  History,
  Home,
  IndianRupee,
  Mic,
  Scale,
} from 'lucide-react';
import { TabId } from '../types';
import { UIStrings } from '../i18n/translations';

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onQuickSpeak: () => void;
  t: UIStrings;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  onQuickSpeak,
  t,
}) => {
  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <Home className="w-5 h-5" /> },
    { id: 'diary', label: t.nav.diary, icon: <Mic className="w-5 h-5" /> },
    { id: 'calculator', label: t.nav.calculator, icon: <Calculator className="w-5 h-5" /> },
    { id: 'payments', label: t.nav.payments, icon: <IndianRupee className="w-5 h-5" /> },
    { id: 'history', label: t.nav.history, icon: <History className="w-5 h-5" /> },
    { id: 'rights', label: t.nav.rights, icon: <Scale className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Desktop & Tablet Top Navigation Bar — 3-Zone FinTech Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E3E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="font-display text-xl font-extrabold tracking-tight text-[#172B4D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167D78] rounded-md"
          >
            ShramSaathi
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2.5 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#167D78] rounded ${
                    isActive
                      ? 'text-[#172B4D] font-bold'
                      : 'text-[#526077] hover:text-[#172B4D] font-medium'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#167D78] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Voice CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onQuickSpeak}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#167D78] hover:bg-[#116460] active:scale-[0.98] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-all shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#167D78]"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>{t.nav.speakToLog}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar — Compact <= 64px height */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E3E1D8]"
      >
        <div className="grid grid-cols-6 items-center h-16">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors ${
                  isActive
                    ? 'text-[#167D78] font-bold'
                    : 'text-[#526077] hover:text-[#172B4D] font-medium'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-3 right-3 h-0.5 bg-[#167D78] rounded-b-full"
                  />
                )}
                <span className={isActive ? 'text-[#167D78]' : 'text-[#526077]'}>
                  {item.icon}
                </span>
                <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
