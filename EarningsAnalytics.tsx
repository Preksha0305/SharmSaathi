import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { PaymentRecord, WorkRecord } from '../types';
import { computeEarningsAnalytics, formatINR } from '../utils/calculations';

interface EarningsAnalyticsProps {
  t: UIStrings;
  records: WorkRecord[];
  payments: PaymentRecord[];
  todayDate: string;
  hideAmounts?: boolean;
}

export const EarningsAnalytics: React.FC<EarningsAnalyticsProps> = ({
  t,
  records,
  payments,
  todayDate,
  hideAmounts = false,
}) => {
  const [granularity, setGranularity] = useState<'weekly' | 'monthly'>('weekly');

  const analytics = useMemo(
    () => computeEarningsAnalytics(records, payments, granularity, todayDate, 6),
    [records, payments, granularity, todayDate]
  );

  const maskINR = (amount: number) => (hideAmounts ? '₹••••' : formatINR(amount));

  const maxChartValue = useMemo(() => {
    const vals = analytics.buckets.flatMap((b) => [b.expectedWages, b.receivedPayments]);
    return Math.max(100, ...vals);
  }, [analytics.buckets]);

  const hasAnyActivity = records.length > 0 || payments.length > 0;

  return (
    <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F3F5F8]">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#172B4D]/10 text-[#172B4D] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              {t.analytics.title}
            </h2>
            <p className="text-sm text-[#5A677D]">{t.analytics.subtitle}</p>
          </div>
        </div>

        {/* Segmented Weekly / Monthly Toggle */}
        <div
          role="group"
          aria-label={t.analytics.title}
          className="flex items-center gap-1 p-1 bg-[#F3F5F8] rounded-xl border border-[#E3E1D8] self-start"
        >
          <button
            type="button"
            onClick={() => setGranularity('weekly')}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              granularity === 'weekly'
                ? 'bg-[#172B4D] text-white shadow-xs'
                : 'text-[#5A677D] hover:text-[#172B4D]'
            }`}
          >
            {t.analytics.weeklyTab}
          </button>
          <button
            type="button"
            onClick={() => setGranularity('monthly')}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              granularity === 'monthly'
                ? 'bg-[#172B4D] text-white shadow-xs'
                : 'text-[#5A677D] hover:text-[#172B4D]'
            }`}
          >
            {t.analytics.monthlyTab}
          </button>
        </div>
      </div>

      {!hasAnyActivity ? (
        <p className="py-6 text-center text-sm text-[#5A677D]">{t.analytics.emptyState}</p>
      ) : (
        <>
          {/* Period Totals Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8]">
              <p className="text-xs font-medium text-[#5A677D]">{t.analytics.hoursLabel}</p>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#172B4D]">
                {analytics.totals.hoursWorked}h
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8]">
              <p className="text-xs font-medium text-[#5A677D]">{t.analytics.expectedLabel}</p>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#172B4D]">
                {maskINR(analytics.totals.expectedWages)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8]">
              <p className="text-xs font-medium text-[#5A677D]">{t.analytics.receivedLabel}</p>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#167D78]">
                {maskINR(analytics.totals.receivedPayments)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8]">
              <p className="text-xs font-medium text-[#5A677D]">{t.analytics.outstandingLabel}</p>
              <p
                className={`mt-1 font-mono-tabular text-xl font-bold ${
                  analytics.totals.outstandingWages > 0 ? 'text-[#B87314]' : 'text-[#167D78]'
                }`}
              >
                {maskINR(analytics.totals.outstandingWages)}
              </p>
            </div>
          </div>

          {/* Visual Comparison Bar Chart (Expected vs Received) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#5A677D]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#172B4D] inline-block" />
                <span>{t.analytics.expectedLabel}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#167D78] inline-block" />
                <span>{t.analytics.receivedLabel}</span>
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-44 pt-4 pb-2 px-2 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8]">
              {analytics.buckets.map((bucket) => {
                const expectedPct = Math.round((bucket.expectedWages / maxChartValue) * 100);
                const receivedPct = Math.round((bucket.receivedPayments / maxChartValue) * 100);
                return (
                  <div
                    key={bucket.key}
                    className="flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
                    title={`${bucket.label}: ${maskINR(bucket.expectedWages)} / ${maskINR(bucket.receivedPayments)} (${bucket.hoursWorked}h)`}
                  >
                    <div className="w-full flex-1 flex items-end justify-center gap-1 sm:gap-1.5 px-1">
                      <div
                        className="w-3 sm:w-5 rounded-t-md bg-[#172B4D] transition-all"
                        style={{
                          height: `${bucket.expectedWages > 0 ? Math.max(8, expectedPct) : 2}%`,
                        }}
                      />
                      <div
                        className="w-3 sm:w-5 rounded-t-md bg-[#167D78] transition-all"
                        style={{
                          height: `${bucket.receivedPayments > 0 ? Math.max(8, receivedPct) : 2}%`,
                        }}
                      />
                    </div>
                    <span className="text-[11px] font-mono-tabular font-medium text-[#5A677D] truncate max-w-full">
                      {bucket.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Period Breakdown Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E3E1D8] text-xs font-semibold text-[#5A677D]">
                  <th className="py-2 pr-3">{t.analytics.periodCol}</th>
                  <th className="py-2 px-3 text-right">{t.analytics.hoursLabel}</th>
                  <th className="py-2 px-3 text-right">{t.analytics.expectedLabel}</th>
                  <th className="py-2 px-3 text-right">{t.analytics.receivedLabel}</th>
                  <th className="py-2 pl-3 text-right">{t.analytics.outstandingLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F5F8]">
                {analytics.buckets.map((bucket) => (
                  <tr key={bucket.key} className="hover:bg-[#F3F5F8]/70">
                    <td className="py-2.5 pr-3 font-mono-tabular font-medium text-[#172B4D]">
                      {bucket.label}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#5A677D]">
                      {bucket.hoursWorked}h
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#172B4D] font-medium">
                      {maskINR(bucket.expectedWages)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#167D78] font-medium">
                      {maskINR(bucket.receivedPayments)}
                    </td>
                    <td
                      className={`py-2.5 pl-3 text-right font-mono-tabular font-semibold ${
                        bucket.outstandingWages > 0 ? 'text-[#B87314]' : 'text-[#167D78]'
                      }`}
                    >
                      {maskINR(bucket.outstandingWages)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};
