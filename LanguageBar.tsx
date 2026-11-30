import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogIn,
  LogOut,
  PlayCircle,
  RefreshCw,
  UserCheck,
  WifiOff,
} from 'lucide-react';
import { LANGUAGES, UIStrings } from '../i18n/translations';
import { AuthUser, LanguageCode, SyncStatus } from '../types';

interface LanguageBarProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  label: string;
  t: UIStrings;
  isOnline: boolean;
  syncStatus: SyncStatus;
  pendingCount: number;
  onSyncNow: () => void;
  hideAmounts: boolean;
  onToggleHideAmounts: () => void;
  onOpenPrivacy: () => void;
  authUser: AuthUser | null;
  isDemoMode: boolean;
  onLogout: () => void;
  onExitDemoToAuth: () => void;
}

export const LanguageBar: React.FC<LanguageBarProps> = ({
  language,
  onChangeLanguage,
  label,
  t,
  isOnline,
  syncStatus,
  pendingCount,
  onSyncNow,
  hideAmounts,
  onToggleHideAmounts,
  onOpenPrivacy,
  authUser,
  isDemoMode,
  onLogout,
  onExitDemoToAuth,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 py-3.5 border-b border-[#E3E1D8]">
      {/* Language Selector */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#526077]">
          <Globe className="w-4 h-4 text-[#167D78] shrink-0" />
          <span>{label}</span>
        </div>
        <div
          role="group"
          aria-label={label}
          className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F5F8] rounded-xl border border-[#DFDDD2]"
        >
          {LANGUAGES.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-[#167D78] ${
                  active
                    ? 'bg-[#172B4D] text-white font-semibold shadow-xs'
                    : 'text-[#42526E] hover:text-[#172B4D] hover:bg-white/70'
                }`}
              >
                {lang.nativeName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sync Status, Privacy Controls & Account */}
      <div className="flex flex-wrap items-center gap-2">
        {isDemoMode ? (
          <div className="min-h-[38px] px-3 py-1.5 rounded-xl border bg-[#167D78]/10 border-[#167D78]/30 text-[#0F5955] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap">
            <PlayCircle className="w-3.5 h-3.5 text-[#167D78] shrink-0" />
            <span>{t.auth.demoActiveBadge}</span>
          </div>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap ${
              !isOnline || syncStatus === 'offline'
                ? 'bg-[#E9A23B]/15 border-[#E9A23B]/50 text-[#5C3A08]'
                : syncStatus === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : syncStatus === 'pending' || syncStatus === 'syncing'
                    ? 'bg-[#172B4D]/5 border-[#172B4D]/20 text-[#172B4D]'
                    : 'bg-[#167D78]/10 border-[#167D78]/25 text-[#0F5955]'
            }`}
          >
            {syncStatus === 'syncing' ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>{t.sync.syncingLabel}</span>
              </>
            ) : !isOnline || syncStatus === 'offline' ? (
              <>
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t.sync.offlineMode}
                  {pendingCount > 0 ? ` · ${pendingCount} ${t.sync.pendingLabel}` : ''}
                </span>
              </>
            ) : syncStatus === 'error' || syncStatus === 'pending' ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono-tabular">
                  {pendingCount} {t.sync.pendingLabel}
                </span>
                <button
                  type="button"
                  onClick={onSyncNow}
                  className="ml-1 px-2.5 py-0.5 rounded-md bg-[#172B4D] hover:bg-[#0F1E38] text-white text-xs font-semibold transition-colors"
                >
                  {t.sync.syncNowBtn}
                </button>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#167D78]" />
                <span>{t.sync.onlineSynced}</span>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleHideAmounts}
          aria-pressed={hideAmounts}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
            hideAmounts
              ? 'bg-[#172B4D] border-[#172B4D] text-white'
              : 'bg-white hover:bg-[#F3F5F8] border-[#D7D5C8] text-[#172B4D]'
          }`}
        >
          {hideAmounts ? (
            <>
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{t.privacy.showAmountsBtn}</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 shrink-0 text-[#526077]" />
              <span>{t.privacy.hideAmountsBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenPrivacy}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#D7D5C8] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
        >
          <Lock className="w-3.5 h-3.5 text-[#167D78] shrink-0" />
          <span>{t.privacy.buttonLabel}</span>
        </button>

        {authUser ? (
          <div className="inline-flex items-center gap-1.5">
            <span className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#D7D5C8] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#167D78] shrink-0" />
              <span className="max-w-[130px] truncate">{authUser.workerName}</span>
              <span className="font-mono-tabular text-[#526077] hidden sm:inline">
                · {authUser.mobileMasked}
              </span>
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 border border-[#D7D5C8] hover:border-red-300 text-[#172B4D] hover:text-red-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>{t.auth.logoutBtn}</span>
            </button>
          </div>
        ) : isDemoMode ? (
          <button
            type="button"
            onClick={onExitDemoToAuth}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 shrink-0" />
            <span>{t.auth.signInFromDemoBtn}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
};
