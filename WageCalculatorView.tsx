import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { EmployerSummary, WorkRecord } from '../types';
import { formatINR } from '../utils/calculations';

interface WageCalculatorViewProps {
  t: UIStrings;
  records: WorkRecord[];
  employerSummaries: EmployerSummary[];
}

export const WageCalculatorView: React.FC<WageCalculatorViewProps> = ({
  t,
  records,
  employerSummaries,
}) => {
  const [mode, setMode] = useState<'manual' | 'records'>('manual');
  const [selectedEmployer, setSelectedEmployer] = useState<string>('ALL');

  const [workingDays, setWorkingDays] = useState('6');
  const [hoursPerDay, setHoursPerDay] = useState('8');
  const [standardHours, setStandardHours] = useState('8');
  const [agreedWage, setAgreedWage] = useState('800');
  const [overtimeMultiplier, setOvertimeMultiplier] = useState<number>(1);
  const [paymentsReceived, setPaymentsReceived] = useState('4000');

  const handleLoadFromEmployer = useCallback(
    (empKey: string) => {
      setSelectedEmployer(empKey);
      const filteredRecords =
        empKey === 'ALL'
          ? records
          : records.filter((r) => r.employerName.trim().toLowerCase() === empKey.trim().toLowerCase());

      if (filteredRecords.length === 0) {
        if (empKey !== 'ALL') {
          const empSum = employerSummaries.find(
            (e) => e.employerName.trim().toLowerCase() === empKey.trim().toLowerCase()
          );
          setWorkingDays('0');
          setHoursPerDay('8');
          setAgreedWage('0');
          setPaymentsReceived(String(Math.round(empSum?.totalPaid || 0)));
        }
        return;
      }

      const totalDays = filteredRecords.reduce(
        (acc, r) => acc + Math.max(1, Number(r.workingDays) || 1),
        0
      );
      const totalHours = filteredRecords.reduce((acc, r) => acc + r.hoursWorked, 0);
      const avgHours = totalDays > 0 ? totalHours / totalDays : 8;
      const weightedWage =
        totalDays > 0
          ? filteredRecords.reduce(
              (acc, r) => acc + r.agreedDailyWage * Math.max(1, Number(r.workingDays) || 1),
              0
            ) / totalDays
          : 0;

      const paidTotal =
        empKey === 'ALL'
          ? employerSummaries.reduce((acc, e) => acc + e.totalPaid, 0)
          : employerSummaries.find(
              (e) => e.employerName.trim().toLowerCase() === empKey.trim().toLowerCase()
            )?.totalPaid || 0;

      setWorkingDays(String(Number(totalDays.toFixed(1))));
      setHoursPerDay(String(Number(avgHours.toFixed(2))));
      setAgreedWage(String(Math.round(weightedWage)));
      setPaymentsReceived(String(Math.round(paidTotal)));
    },
    [employerSummaries, records]
  );

  useEffect(() => {
    if (mode === 'records') {
      handleLoadFromEmployer(selectedEmployer);
    }
  }, [mode, selectedEmployer, handleLoadFromEmployer]);

  const selectedRecordPaymentBreakdown = useMemo(() => {
    if (mode !== 'records') return null;
    const isAll = selectedEmployer === 'ALL';
    const matching = isAll
      ? employerSummaries
      : employerSummaries.filter(
          (e) => e.employerName.trim().toLowerCase() === selectedEmployer.trim().toLowerCase()
        );
    return {
      advances: matching.reduce((acc, e) => acc + e.advancePaid, 0),
      additional: matching.reduce((acc, e) => acc + e.additionalPaid, 0),
      expectedFromSaved: matching.reduce((acc, e) => acc + e.totalExpected, 0),
    };
  }, [employerSummaries, mode, selectedEmployer]);

  const calculation = useMemo(() => {
    const days = Math.max(0, Number(workingDays) || 0);
    const hrs = Math.max(0, Number(hoursPerDay) || 0);
    const std = Math.max(1, Number(standardHours) || 8);
    const wage = Math.max(0, Number(agreedWage) || 0);
    const paid = Math.max(0, Number(paymentsReceived) || 0);

    const hourlyRate = wage / std;
    const regularHoursPerDay = Math.min(hrs, std);
    const overtimeHoursPerDay = Math.max(0, hrs - std);

    const regularTotal = Math.round(days * regularHoursPerDay * hourlyRate);
    const overtimeTotal = Math.round(
      days * overtimeHoursPerDay * hourlyRate * overtimeMultiplier
    );
    const totalExpected = regularTotal + overtimeTotal;
    const difference = totalExpected - paid;

    return {
      regularTotal,
      overtimeTotal,
      totalExpected,
      paid,
      difference,
    };
  }, [workingDays, hoursPerDay, standardHours, agreedWage, overtimeMultiplier, paymentsReceived]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D]">
            {t.calculator.title}
          </h1>
          <p className="mt-1 text-base text-[#5A677D]">{t.calculator.subtitle}</p>
        </div>

        {/* Mode Switch */}
        <div className="flex items-center gap-1 p-1 bg-[#F3F5F8] rounded-xl border border-[#E3E1D8] self-start">
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              mode === 'manual'
                ? 'bg-[#172B4D] text-white shadow-xs'
                : 'text-[#5A677D] hover:text-[#172B4D]'
            }`}
          >
            {t.calculator.modeManual}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('records');
              handleLoadFromEmployer(selectedEmployer);
            }}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
              mode === 'records'
                ? 'bg-[#172B4D] text-white shadow-xs'
                : 'text-[#5A677D] hover:text-[#172B4D]'
            }`}
          >
            {t.calculator.modeFromRecords}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Inputs */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E3E1D8] p-6 space-y-5 shadow-xs">
          {mode === 'records' && (
            <div className="pb-4 border-b border-[#F3F5F8]">
              <label
                htmlFor="calc-employer-select"
                className="block text-sm font-medium text-[#172B4D] mb-1.5"
              >
                {t.calculator.selectEmployerLabel}
              </label>
              <select
                id="calc-employer-select"
                value={selectedEmployer}
                onChange={(e) => handleLoadFromEmployer(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              >
                <option value="ALL">{t.calculator.allEmployersOption}</option>
                {employerSummaries.map((emp) => (
                  <option key={emp.employerName} value={emp.employerName}>
                    {emp.employerName} ({emp.totalDays}d)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-days" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.workingDaysLabel}
              </label>
              <input
                id="calc-days"
                type="number"
                min="0"
                step="1"
                value={workingDays}
                onChange={(e) => setWorkingDays(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>

            <div>
              <label htmlFor="calc-hours" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.hoursPerDayLabel}
              </label>
              <input
                id="calc-hours"
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>

            <div>
              <label htmlFor="calc-std" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.standardDayLabel}
              </label>
              <input
                id="calc-std"
                type="number"
                min="1"
                max="16"
                step="1"
                value={standardHours}
                onChange={(e) => setStandardHours(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>

            <div>
              <label htmlFor="calc-wage" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.agreedWageLabel}
              </label>
              <input
                id="calc-wage"
                type="number"
                min="0"
                step="10"
                value={agreedWage}
                onChange={(e) => setAgreedWage(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>

            <div>
              <label htmlFor="calc-ot" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.overtimeRateLabel}
              </label>
              <select
                id="calc-ot"
                value={overtimeMultiplier}
                onChange={(e) => setOvertimeMultiplier(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              >
                <option value={1}>{t.calculator.overtimeNormal}</option>
                <option value={1.5}>{t.calculator.overtime15}</option>
                <option value={2}>{t.calculator.overtime2x}</option>
              </select>
            </div>

            <div>
              <label htmlFor="calc-paid" className="block text-sm font-medium text-[#172B4D] mb-1">
                {t.calculator.paymentsReceivedLabel}
              </label>
              <input
                id="calc-paid"
                type="number"
                min="0"
                step="10"
                value={paymentsReceived}
                onChange={(e) => setPaymentsReceived(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>
          </div>

          <p className="text-xs text-[#5A677D] flex items-center gap-1.5 pt-1">
            <Info className="w-3.5 h-3.5 text-[#167D78] shrink-0" />
            <span>{t.calculator.formulaNote}</span>
          </p>
        </section>

        {/* High-Contrast Deep Navy Result Breakdown */}
        <section className="lg:col-span-5 bg-[#172B4D] text-white rounded-2xl p-6 space-y-5 shadow-sm">
          <h2 className="font-display text-lg font-bold text-white">
            {t.calculator.balanceTitle}
          </h2>

          <div className="divide-y divide-white/10 text-sm">
            <div className="py-3 flex items-center justify-between">
              <span className="text-white/75">{t.calculator.regularWagesLabel}</span>
              <span className="font-mono-tabular font-semibold text-white">
                {formatINR(calculation.regularTotal)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-white/75">{t.calculator.overtimeWagesLabel}</span>
              <span className="font-mono-tabular font-semibold text-white">
                {formatINR(calculation.overtimeTotal)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="font-semibold text-white">{t.calculator.totalExpectedLabel}</span>
              <span className="font-mono-tabular text-base font-bold text-white">
                {formatINR(calculation.totalExpected)}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between">
              <span className="text-white/75">{t.calculator.actualPaidLabel}</span>
              <span className="font-mono-tabular font-semibold text-[#5CE1D7]">
                {formatINR(calculation.paid)}
              </span>
            </div>
            {selectedRecordPaymentBreakdown && (
              <>
                <div className="py-2.5 flex items-center justify-between text-xs">
                  <span className="text-white/65">{t.receipt.advancesReceivedLabel}</span>
                  <span className="font-mono-tabular font-medium text-[#5CE1D7]">
                    {formatINR(selectedRecordPaymentBreakdown.advances)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between text-xs">
                  <span className="text-white/65">{t.receipt.additionalPaymentsLabel}</span>
                  <span className="font-mono-tabular font-medium text-[#5CE1D7]">
                    {formatINR(selectedRecordPaymentBreakdown.additional)}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Highlighted Discrepancy / Settlement Status */}
          <div
            className={`p-5 rounded-xl border ${
              calculation.difference > 0
                ? 'bg-[#E9A23B]/15 border-[#E9A23B]/50 text-white'
                : 'bg-[#167D78]/25 border-[#5CE1D7]/40 text-white'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              {calculation.difference > 0 ? (
                <AlertTriangle className="w-5 h-5 text-[#E9A23B] shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#5CE1D7] shrink-0" />
              )}
              <span>
                {calculation.difference > 0
                  ? t.calculator.statusUnderpaid
                  : calculation.difference === 0
                    ? t.calculator.statusSettled
                    : t.calculator.statusOverpaid}
              </span>
            </div>
            <p
              className={`mt-2 font-mono-tabular text-3xl font-bold ${
                calculation.difference > 0 ? 'text-[#E9A23B]' : 'text-[#5CE1D7]'
              }`}
            >
              {formatINR(Math.abs(calculation.difference))}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
