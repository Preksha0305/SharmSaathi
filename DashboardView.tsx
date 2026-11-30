import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Database,
  FileText,
  IndianRupee,
  Mic,
  PenLine,
  Scale,
  Trash2,
} from 'lucide-react';
import voiceLedgerImg from '../assets/images/voice_ledger_emblem_1795942517137.jpg';
import { LANGUAGES, UIStrings } from '../i18n/translations';
import { LanguageCode, PaymentRecord, TabId, WorkRecordWithStatus } from '../types';
import { formatINR } from '../utils/calculations';
import { EarningsAnalytics } from './EarningsAnalytics';

interface DashboardViewProps {
  t: UIStrings;
  language: LanguageCode;
  workerName?: string;
  records: WorkRecordWithStatus[];
  payments: PaymentRecord[];
  todayDate: string;
  hasDemoData: boolean;
  hideAmounts?: boolean;
  onNavigate: (tab: TabId) => void;
  onLoadDemo: () => void;
  onClearDemo: () => void;
  onOpenReceipt: (record: WorkRecordWithStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  t,
  language,
  workerName = '',
  records,
  payments,
  todayDate,
  hasDemoData,
  hideAmounts = false,
  onNavigate,
  onLoadDemo,
  onClearDemo,
  onOpenReceipt,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const maskINR = (amount: number) => (hideAmounts ? '₹••••' : formatINR(amount));
  const totalDays = records.reduce((acc, r) => acc + (r.workingDays || 1), 0);
  const totalHours = records.reduce((acc, r) => acc + r.hoursWorked, 0);
  const totalExpected = records.reduce((acc, r) => acc + r.expectedWage, 0);
  const totalReceived = payments.reduce((acc, p) => acc + p.amount, 0);
  const balanceDue = Math.max(0, totalExpected - totalReceived);

  const todayRecords = records.filter((r) => r.date === todayDate);
  const todayHours = todayRecords.reduce((acc, r) => acc + r.hoursWorked, 0);
  const todayExpected = todayRecords.reduce((acc, r) => acc + r.expectedWage, 0);
  const recentRecords = records.slice(0, 4);

  const locale = LANGUAGES.find((l) => l.code === language)?.speechLocale || 'en-IN';
  const formattedToday = (() => {
    try {
      const parsed = new Date(`${todayDate}T00:00:00`);
      return new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(parsed);
    } catch {
      return todayDate;
    }
  })();

  const greetingHeading = workerName.trim()
    ? `${t.dashboard.greetingPrefix}, ${workerName.trim()}`
    : t.dashboard.welcomeTitle;

  return (
    <div className="space-y-7">
      {/* Demo Data Notice (Only when clearly labelled demo records exist) */}
      {hasDemoData && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/40 text-sm text-[#172B4D]">
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 text-[#B87314] shrink-0" />
            <span>{t.dashboard.demoBanner}</span>
          </div>
          <button
            type="button"
            onClick={onClearDemo}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-white border border-[#E9A23B]/50 text-[#172B4D] hover:bg-[#F5F2E9] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#B87314]" />
            <span>{t.dashboard.clearDemoButton}</span>
          </button>
        </div>
      )}

      {/* Deep Navy FinTech Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#172B4D] text-white p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-white/75">
              <span className="text-[#E9A23B] font-semibold">{t.appTagline}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formattedToday}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight text-balance">
              {greetingHeading}
            </h1>

            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
              {t.dashboard.welcomeSubtitle}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('diary')}
                className="min-h-[54px] px-6 py-3 rounded-xl bg-[#167D78] hover:bg-[#126863] active:scale-[0.98] text-white font-semibold text-base inline-flex items-center justify-center gap-3 shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E9A23B]"
              >
                <span className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Mic className="w-5 h-5 text-white" />
                </span>
                <span className="whitespace-nowrap">{t.dashboard.speakButton}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('diary')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <PenLine className="w-4 h-4 text-[#E9A23B]" />
                <span>{t.dashboard.quickLogManual}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="w-full max-w-[260px] rounded-2xl bg-[#F5F2E9] p-2.5 border border-white/15 shadow-sm">
              {!imgFailed ? (
                <img
                  src={voiceLedgerImg}
                  alt="ShramSaathi voice-to-ledger digital wage passbook emblem"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-[4/3] object-cover rounded-xl"
                />
              ) : (
                <div className="w-full aspect-[4/3] rounded-xl bg-[#F3F5F8] flex flex-col items-center justify-center gap-2 text-[#172B4D]">
                  <Mic className="w-8 h-8 text-[#167D78]" />
                  <span className="text-xs font-semibold">ShramSaathi</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Tabular FinTech KPI Strip */}
      <section aria-label="Wage summary metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#E3E1D8] p-5 shadow-xs">
            <p className="text-xs sm:text-sm font-medium text-[#5A677D]">
              {t.dashboard.kpiWorkingDays}
            </p>
            <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#172B4D]">
              {Number(totalDays.toFixed(1))}
            </p>
            <p className="mt-1 text-xs font-mono-tabular text-[#5A677D]">
              {t.dashboard.kpiHours} · {Number(totalHours.toFixed(1))}h
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E1D8] p-5 shadow-xs">
            <p className="text-xs sm:text-sm font-medium text-[#5A677D]">
              {t.dashboard.kpiExpected}
            </p>
            <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#172B4D]">
              {maskINR(totalExpected)}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E1D8] p-5 shadow-xs">
            <p className="text-xs sm:text-sm font-medium text-[#5A677D]">
              {t.dashboard.kpiReceived}
            </p>
            <p className="mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold text-[#167D78]">
              {maskINR(totalReceived)}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3E1D8] p-5 shadow-xs">
            <p className="text-xs sm:text-sm font-medium text-[#5A677D]">
              {t.dashboard.kpiOutstanding}
            </p>
            <p
              className={`mt-2 font-mono-tabular text-2xl sm:text-3xl font-bold ${
                balanceDue > 0 ? 'text-[#B87314]' : 'text-[#167D78]'
              }`}
            >
              {maskINR(balanceDue)}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('diary')}
          className="min-h-[68px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E3E1D8] hover:border-[#167D78] hover:bg-[#167D78]/5 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#167D78]/10 text-[#167D78] flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </span>
            <span className="font-semibold text-[#172B4D] text-sm sm:text-base truncate">
              {t.nav.diary}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A677D] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="min-h-[68px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E3E1D8] hover:border-[#167D78] hover:bg-[#167D78]/5 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#172B4D]/10 text-[#172B4D] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
            <span className="font-semibold text-[#172B4D] text-sm sm:text-base truncate">
              {t.dashboard.quickCalculate}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A677D] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('payments')}
          className="min-h-[68px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E3E1D8] hover:border-[#167D78] hover:bg-[#167D78]/5 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#E9A23B]/20 text-[#945A0A] flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </span>
            <span className="font-semibold text-[#172B4D] text-sm sm:text-base truncate">
              {t.dashboard.quickAddPayment}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A677D] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('rights')}
          className="min-h-[68px] flex items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-[#E3E1D8] hover:border-[#167D78] hover:bg-[#167D78]/5 text-left transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F3F5F8] text-[#172B4D] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </span>
            <span className="font-semibold text-[#172B4D] text-sm sm:text-base truncate">
              {t.dashboard.quickRights}
            </span>
          </div>
          <ArrowRight className="w-4 h-4 text-[#5A677D] shrink-0" />
        </button>
      </section>

      {/* Today's Summary & Recent Records */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E3E1D8] p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F3F5F8]">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                {t.dashboard.todaySummaryTitle}
              </h2>
              <span className="font-mono-tabular text-xs text-[#5A677D]">{todayDate}</span>
            </div>

            {todayRecords.length === 0 ? (
              <p className="mt-5 text-sm text-[#5A677D] leading-relaxed">
                {t.dashboard.noWorkToday}
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#5A677D]">
                    {todayRecords.length} {t.dashboard.todayRecordsCount}
                  </span>
                  <span className="font-mono-tabular text-2xl font-bold text-[#172B4D]">
                    {maskINR(todayExpected)}
                  </span>
                </div>
                <p className="text-sm text-[#5A677D] font-mono-tabular">
                  {Number(todayHours.toFixed(1))}h
                </p>
                <div className="divide-y divide-[#F3F5F8] border-t border-[#F3F5F8]">
                  {todayRecords.map((rec) => (
                    <div key={rec.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#172B4D] truncate">
                          {rec.employerName}
                        </p>
                        <p className="text-xs text-[#5A677D] truncate">
                          {rec.workType} · {rec.hoursWorked}h
                        </p>
                      </div>
                      <span className="font-mono-tabular text-sm font-semibold text-[#172B4D] shrink-0">
                        {maskINR(rec.expectedWage)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {records.length === 0 && (
            <div className="mt-6 pt-5 border-t border-[#F3F5F8]">
              <button
                type="button"
                onClick={onLoadDemo}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F3F5F8] hover:bg-[#EAEEF4] text-[#172B4D] text-sm font-semibold transition-colors"
              >
                {t.dashboard.loadDemoButton}
              </button>
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E3E1D8] p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F3F5F8]">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              {t.dashboard.recentEntriesTitle}
            </h2>
            {records.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-sm font-semibold text-[#167D78] hover:underline whitespace-nowrap"
              >
                {t.dashboard.viewAllHistory}
              </button>
            )}
          </div>

          {recentRecords.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="font-display text-base font-bold text-[#172B4D]">
                {t.dashboard.emptyTitle}
              </p>
              <p className="text-sm text-[#5A677D] max-w-md mx-auto">
                {t.dashboard.emptyDesc}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('diary')}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#167D78] hover:bg-[#126863] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Mic className="w-4 h-4" />
                  <span>{t.dashboard.speakButton}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#F3F5F8] mt-2">
              {recentRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#172B4D] text-sm truncate">
                        {rec.employerName}
                      </span>
                      {rec.isDemo && (
                        <span className="text-xs font-medium text-[#B87314]">
                          · {t.history.demoTag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5A677D] mt-0.5">
                      {rec.workType} · <span className="font-mono-tabular">{rec.date}</span> ·{' '}
                      <span className="font-mono-tabular">{rec.hoursWorked}h</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <span className="font-mono-tabular text-sm font-bold text-[#172B4D]">
                      {maskINR(rec.expectedWage)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        rec.paymentStatus === 'paid'
                          ? 'text-[#167D78]'
                          : rec.paymentStatus === 'partial'
                            ? 'text-[#B87314]'
                            : 'text-[#5A677D]'
                      }`}
                    >
                      {rec.paymentStatus === 'paid' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>
                        {rec.paymentStatus === 'paid'
                          ? t.history.statusPaid
                          : rec.paymentStatus === 'partial'
                            ? t.history.statusPartial
                            : t.history.statusUnpaid}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(rec)}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#F3F5F8] hover:bg-[#EAEEF4] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#167D78]" />
                      <span>{t.receipt.buttonLabel}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Weekly & Monthly Earnings Analytics */}
      <EarningsAnalytics
        t={t}
        records={records}
        payments={payments}
        todayDate={todayDate}
        hideAmounts={hideAmounts}
      />
    </div>
  );
};
