import React, { useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { EmployerSummary, PaymentRecord, PaymentType } from '../types';
import { formatINR, isDuplicatePaymentEntry } from '../utils/calculations';

interface PaymentTrackerViewProps {
  t: UIStrings;
  todayDate: string;
  knownEmployers: string[];
  employerSummaries: EmployerSummary[];
  payments: PaymentRecord[];
  hideAmounts?: boolean;
  onAddPayment: (payment: PaymentRecord) => Promise<void>;
  onDeletePayment: (id: string) => Promise<void>;
}

export const PaymentTrackerView: React.FC<PaymentTrackerViewProps> = ({
  t,
  todayDate,
  knownEmployers,
  employerSummaries,
  payments,
  hideAmounts = false,
  onAddPayment,
  onDeletePayment,
}) => {
  const maskINR = (val: number) => (hideAmounts ? '₹••••' : formatINR(val));
  const [employerName, setEmployerName] = useState(knownEmployers[0] || '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayDate);
  const [type, setType] = useState<PaymentType>('partial');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const overallTotals = useMemo(() => {
    const expected = employerSummaries.reduce((sum, e) => sum + e.totalExpected, 0);
    const received = employerSummaries.reduce((sum, e) => sum + e.totalPaid, 0);
    const outstanding = expected - received;
    return { expected, received, outstanding };
  }, [employerSummaries]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const numAmount = Number(amount);
    if (!employerName.trim() || !Number.isFinite(numAmount) || numAmount <= 0 || !date) {
      setError(`${t.payments.employerLabel} & ${t.payments.amountLabel} (> 0)`);
      return;
    }

    const candidate: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      employerName: employerName.trim(),
      amount: Math.round(numAmount),
      date,
      type,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    if (isDuplicatePaymentEntry(candidate, payments)) {
      setError(t.payments.duplicateError);
      return;
    }

    setIsSaving(true);
    try {
      await onAddPayment(candidate);
      setAmount('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errors.networkError);
    } finally {
      setIsSaving(false);
    }
  };

  const getTypeLabel = (payType: PaymentType) => {
    if (payType === 'advance') return t.payments.typeAdvance;
    if (payType === 'partial') return t.payments.typePartial;
    return t.payments.typeFull;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D]">
          {t.payments.title}
        </h1>
        <p className="mt-1 text-base text-[#5A677D]">{t.payments.subtitle}</p>
      </div>

      {/* Separate Earnings, Received, and Outstanding Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E3E1D8] p-4 sm:p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#5A677D]">{t.payments.totalExpectedLabel}</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#172B4D]">
            {maskINR(overallTotals.expected)}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E3E1D8] p-4 sm:p-5 shadow-xs">
          <p className="text-xs font-semibold text-[#5A677D]">{t.payments.totalReceivedLabel}</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#167D78]">
            {maskINR(overallTotals.received)}
          </p>
        </div>
        <div
          className={`rounded-2xl border p-4 sm:p-5 shadow-xs ${
            overallTotals.outstanding > 0
              ? 'bg-[#FFF8EB] border-[#E9A23B]/50'
              : 'bg-[#167D78]/10 border-[#167D78]/30'
          }`}
        >
          <p className="text-xs font-semibold text-[#172B4D]">{t.payments.totalOutstandingLabel}</p>
          <p
            className={`mt-1 font-mono-tabular text-2xl font-bold ${
              overallTotals.outstanding > 0 ? 'text-[#B87314]' : 'text-[#167D78]'
            }`}
          >
            {maskINR(overallTotals.outstanding)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Payment Form */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E3E1D8] p-6 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#172B4D] pb-4 border-b border-[#F3F5F8]">
            {t.payments.addTitle}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="pay-employer"
                className="block text-sm font-medium text-[#172B4D] mb-1"
              >
                {t.payments.employerLabel} *
              </label>
              <input
                id="pay-employer"
                type="text"
                list="pay-employer-list"
                value={employerName}
                onChange={(e) => setEmployerName(e.target.value)}
                placeholder={t.payments.employerPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
              <datalist id="pay-employer-list">
                {knownEmployers.map((emp) => (
                  <option key={emp} value={emp} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pay-amount"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.payments.amountLabel} *
                </label>
                <input
                  id="pay-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="500"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-date"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.payments.dateLabel} *
                </label>
                <input
                  id="pay-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#172B4D] mb-1.5">
                {t.payments.typeLabel}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['advance', 'partial', 'full'] as PaymentType[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setType(item)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      type === item
                        ? 'bg-[#172B4D] border-[#172B4D] text-white'
                        : 'bg-[#F3F5F8] border-[#E3E1D8] text-[#172B4D] hover:bg-[#EAEEF4]'
                    }`}
                  >
                    {getTypeLabel(item)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="pay-notes"
                className="block text-sm font-medium text-[#172B4D] mb-1"
              >
                {t.payments.notesLabel}
              </label>
              <input
                id="pay-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Cash / UPI"
                className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#167D78] hover:bg-[#126863] disabled:opacity-50 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{t.payments.savePaymentBtn}</span>
            </button>
          </form>
        </section>

        {/* Employer Ledger & Payment History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Employer Ledger */}
          <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#172B4D] pb-4 border-b border-[#F3F5F8]">
              {t.payments.ledgerTitle}
            </h2>

            {employerSummaries.length === 0 ? (
              <p className="mt-4 text-sm text-[#5A677D]">{t.payments.noPayments}</p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E3E1D8] text-xs font-semibold text-[#5A677D]">
                      <th className="py-2.5 pr-3">{t.payments.employerLabel}</th>
                      <th className="py-2.5 px-3 text-right">{t.payments.expectedCol}</th>
                      <th className="py-2.5 px-3 text-right">{t.payments.paidCol}</th>
                      <th className="py-2.5 px-3 text-right">{t.payments.advanceCol}</th>
                      <th className="py-2.5 pl-3 text-right">{t.payments.outstandingCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F5F8]">
                    {employerSummaries.map((emp) => (
                      <tr key={emp.employerName} className="hover:bg-[#F3F5F8]/70">
                        <td className="py-3 pr-3 font-semibold text-[#172B4D]">
                          {emp.employerName}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#5A677D]">
                          {maskINR(emp.totalExpected)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#167D78] font-medium">
                          {maskINR(emp.totalPaid)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#5A677D]">
                          {maskINR(emp.advancePaid)}
                        </td>
                        <td
                          className={`py-3 pl-3 text-right font-mono-tabular font-bold ${
                            emp.outstanding > 0 ? 'text-[#B87314]' : 'text-[#167D78]'
                          }`}
                        >
                          {maskINR(emp.outstanding)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Payment Transactions List */}
          <section className="bg-white rounded-2xl border border-[#E3E1D8] p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#172B4D] pb-4 border-b border-[#F3F5F8]">
              {t.payments.transactionsTitle}
            </h2>

            {payments.length === 0 ? (
              <p className="mt-4 text-sm text-[#5A677D]">{t.payments.noPayments}</p>
            ) : (
              <div className="divide-y divide-[#F3F5F8] mt-2">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#172B4D] text-sm truncate">
                          {pay.employerName}
                        </span>
                        {pay.isDemo && (
                          <span className="text-xs font-medium text-[#B87314]">
                            · {t.history.demoTag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5A677D] mt-0.5">
                        {getTypeLabel(pay.type)} ·{' '}
                        <span className="font-mono-tabular">{pay.date}</span>
                        {pay.notes ? ` · ${pay.notes}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="font-mono-tabular text-base font-bold text-[#167D78]">
                        +{maskINR(pay.amount)}
                      </span>

                      {confirmDeleteId === pay.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void onDeletePayment(pay.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold"
                          >
                            {t.history.deleteBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#F3F5F8] text-[#172B4D] text-xs font-medium"
                          >
                            {t.history.cancelBtn}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(pay.id)}
                          aria-label={t.history.deleteBtn}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#5A677D] hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
