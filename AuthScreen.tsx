import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Globe,
  Info,
  KeyRound,
  Lock,
  Phone,
  PlayCircle,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import authWorkerImg from '../assets/images/auth_worker_fintech_1795942516307.jpg';
import { LANGUAGES, UIStrings } from '../i18n/translations';
import { AuthStatusInfo, AuthUser, LanguageCode } from '../types';
import { ApiResponseError, getFriendlyApiErrorMessage, parseJsonApiResponse } from '../utils/api';

interface AuthScreenProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  t: UIStrings;
  authStatus: AuthStatusInfo | null;
  sessionNotice?: string | null;
  onAuthenticated: (user: AuthUser, token: string) => void;
  onEnterDemoMode: () => void;
}

function sanitizeMobileTyping(raw: string): string {
  return raw.replace(/[^\d+\-\s()]/g, '').slice(0, 20);
}

function normalizeMobileNumber(raw: string): string {
  let digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('0091') && digits.length === 14) {
    digits = digits.slice(4);
  } else if (digits.startsWith('910') && digits.length === 13) {
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  return digits;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  language,
  onChangeLanguage,
  t,
  authStatus,
  sessionNotice,
  onAuthenticated,
  onEnterDemoMode,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [workerName, setWorkerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrorMsg(null);
    setPin('');
    setConfirmPin('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanMobile = normalizeMobileNumber(mobile);
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setErrorMsg(t.auth.mobileInvalidError);
      return;
    }

    const cleanPin = pin.trim();
    if (cleanPin.length < 4 || cleanPin.length > 64) {
      setErrorMsg(t.auth.pinShortError);
      return;
    }

    if (mode === 'register') {
      const cleanName = workerName.trim();
      if (cleanName.length < 2) {
        setErrorMsg(t.auth.nameRequiredError);
        return;
      }
      if (cleanPin !== confirmPin.trim()) {
        setErrorMsg(t.auth.pinMismatchError);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { workerName: workerName.trim(), mobile: cleanMobile, pin: cleanPin }
          : { mobile: cleanMobile, pin: cleanPin };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await parseJsonApiResponse<{
        token?: string;
        user?: AuthUser;
      }>(res, t.errors.networkError);

      if (!data.token || !data.user) {
        setErrorMsg(t.errors.networkError);
        return;
      }

      onAuthenticated(data.user, data.token);
    } catch (err) {
      if (err instanceof ApiResponseError) {
        if (err.code === 'ACCOUNT_NOT_FOUND') {
          setErrorMsg(t.auth.accountNotFoundError);
          return;
        }
        if (err.code === 'INVALID_PIN') {
          setErrorMsg(t.auth.incorrectPinError);
          return;
        }
        if (err.code === 'MOBILE_ALREADY_REGISTERED') {
          setErrorMsg(t.auth.mobileAlreadyRegisteredError);
          return;
        }
      }
      setErrorMsg(getFriendlyApiErrorMessage(err, t.errors.networkError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2E9] text-[#172B4D] flex flex-col">
      {/* Top Bar with Brand Wordmark & Language Switcher */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E3E1D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#172B4D] whitespace-nowrap">
              ShramSaathi
            </span>
            <span className="text-xs text-[#526077] hidden sm:inline">
              · {t.appTagline}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526077]">
              <Globe className="w-3.5 h-3.5 text-[#167D78]" />
              <span>{t.languageLabel}</span>
            </span>
            <div
              role="group"
              aria-label={t.languageLabel}
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F5F8] rounded-xl border border-[#DFDDD2]"
            >
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onChangeLanguage(lang.code)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#172B4D] text-white font-semibold shadow-xs'
                        : 'text-[#42526E] hover:text-[#172B4D]'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Auth Form Card */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DFDDD2] shadow-xs p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#167D78]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{t.auth.isolationNote}</span>
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D] tracking-tight text-balance">
                  {t.auth.screenTitle}
                </h1>
                <p className="text-sm sm:text-base text-[#526077]">{t.auth.screenSubtitle}</p>
              </div>

              {sessionNotice && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-[#E9A23B]/15 border border-[#E9A23B]/50 text-sm text-[#5C3A08] flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-[#9A6310] shrink-0 mt-0.5" />
                  <span>{sessionNotice}</span>
                </div>
              )}

              {/* Login / Register Toggle */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3F5F8] rounded-xl border border-[#DFDDD2]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                    mode === 'login'
                      ? 'bg-[#172B4D] text-white shadow-xs'
                      : 'text-[#42526E] hover:text-[#172B4D]'
                  }`}
                >
                  <KeyRound className="w-4 h-4 shrink-0" />
                  <span>{t.auth.loginTab}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                    mode === 'register'
                      ? 'bg-[#172B4D] text-white shadow-xs'
                      : 'text-[#42526E] hover:text-[#172B4D]'
                  }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>{t.auth.registerTab}</span>
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-worker-name"
                      className="block text-sm font-semibold text-[#172B4D]"
                    >
                      {t.auth.workerNameLabel}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#526077] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-worker-name"
                        type="text"
                        autoComplete="name"
                        value={workerName}
                        onChange={(e) => setWorkerName(e.target.value)}
                        placeholder={t.auth.workerNamePlaceholder}
                        required
                        className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D4D2C7] bg-white text-base text-[#172B4D] placeholder:text-[#8993A4] focus:outline-none focus:ring-2 focus:ring-[#167D78]/30 focus:border-[#167D78]"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-mobile"
                    className="block text-sm font-semibold text-[#172B4D]"
                  >
                    {t.auth.mobileLabel}
                  </label>
                  <div className="flex items-stretch">
                    <span className="inline-flex items-center gap-1.5 px-3.5 rounded-l-xl border border-r-0 border-[#D4D2C7] bg-[#F3F5F8] text-[#172B4D] font-mono-tabular text-sm font-semibold">
                      <Phone className="w-3.5 h-3.5 text-[#167D78]" />
                      +91
                    </span>
                    <input
                      id="auth-mobile"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={20}
                      value={mobile}
                      onChange={(e) => setMobile(sanitizeMobileTyping(e.target.value))}
                      onBlur={() => {
                        const normalized = normalizeMobileNumber(mobile);
                        if (/^[6-9]\d{9}$/.test(normalized)) {
                          setMobile(normalized);
                        }
                      }}
                      placeholder={t.auth.mobilePlaceholder}
                      required
                      className="w-full min-h-[48px] px-4 py-2.5 rounded-r-xl border border-[#D4D2C7] bg-white font-mono-tabular text-base text-[#172B4D] placeholder:text-[#8993A4] focus:outline-none focus:ring-2 focus:ring-[#167D78]/30 focus:border-[#167D78]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-pin" className="block text-sm font-semibold text-[#172B4D]">
                    {t.auth.pinLabel}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#526077] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-pin"
                      type={showPin ? 'text' : 'password'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder={t.auth.pinPlaceholder}
                      required
                      minLength={4}
                      maxLength={64}
                      className="w-full min-h-[48px] pl-10 pr-24 py-2.5 rounded-xl border border-[#D4D2C7] bg-white text-base text-[#172B4D] placeholder:text-[#8993A4] focus:outline-none focus:ring-2 focus:ring-[#167D78]/30 focus:border-[#167D78]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-[#42526E] hover:bg-[#F3F5F8] inline-flex items-center gap-1"
                    >
                      {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPin ? t.auth.hidePinBtn : t.auth.showPinBtn}</span>
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-confirm-pin"
                      className="block text-sm font-semibold text-[#172B4D]"
                    >
                      {t.auth.confirmPinLabel}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#526077] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-confirm-pin"
                        type={showPin ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        placeholder={t.auth.confirmPinPlaceholder}
                        required
                        minLength={4}
                        maxLength={64}
                        className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-xl border border-[#D4D2C7] bg-white text-base text-[#172B4D] placeholder:text-[#8993A4] focus:outline-none focus:ring-2 focus:ring-[#167D78]/30 focus:border-[#167D78]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] disabled:opacity-60 text-white font-semibold text-base inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <span>
                    {isSubmitting
                      ? mode === 'register'
                        ? t.auth.registeringText
                        : t.auth.loggingInText
                      : mode === 'register'
                        ? t.auth.registerBtn
                        : t.auth.loginBtn}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </form>
            </div>
          </section>

          {/* Right Column: FinTech Illustration Showcase + Demo Mode + Honest OTP Status */}
          <aside className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-[#172B4D] text-white rounded-2xl overflow-hidden shadow-xs flex-1 flex flex-col justify-between">
              <div className="relative aspect-[4/3] w-full bg-[#10203B] overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={authWorkerImg}
                    alt="Worker checking digital rupee wage passbook on mobile phone"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#172B4D]">
                    <ShieldCheck className="w-12 h-12 text-[#E9A23B] mb-2" />
                    <p className="font-display font-bold text-lg text-white">ShramSaathi</p>
                  </div>
                )}
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#E9A23B]">{t.auth.demoActiveBadge}</p>
                  <p className="text-sm text-white/85 leading-relaxed">{t.auth.demoSubtext}</p>
                </div>

                <button
                  type="button"
                  onClick={onEnterDemoMode}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#167D78] hover:bg-[#116460] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <PlayCircle className="w-4 h-4 shrink-0" />
                  <span>{t.auth.demoButton}</span>
                </button>
              </div>
            </div>

            {!authStatus?.phoneOtpConfigured && (
              <div className="bg-white rounded-2xl border border-[#DFDDD2] p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#172B4D]">
                  <Info className="w-4 h-4 text-[#E9A23B] shrink-0" />
                  <span>{t.auth.otpNoticeTitle}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#526077] leading-relaxed">
                  {t.auth.otpNoticeBody}
                </p>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
};
