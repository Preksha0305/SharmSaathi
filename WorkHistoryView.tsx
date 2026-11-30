import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { RecordPaymentStatus, WorkRecord, WorkRecordWithStatus } from '../types';
import {
  calculateExpectedWage,
  exportWorkRecordsToCsv,
  formatINR,
} from '../utils/calculations';

interface WorkHistoryViewProps {
  t: UIStrings;
  records: WorkRecordWithStatus[];
  hideAmounts?: boolean;
  onUpdateRecord: (record: WorkRecord) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenReceipt: (record: WorkRecordWithStatus) => void;
}

export const WorkHistoryView: React.FC<WorkHistoryViewProps> = ({
  t,
  records,
  hideAmounts = false,
  onUpdateRecord,
  onDeleteRecord,
  onOpenReceipt,
}) => {
  const maskINR = (amount: number) => (hideAmounts ? '₹••••' : formatINR(amount));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | RecordPaymentStatus>('all');
  const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.paymentStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.employerName.toLowerCase().includes(q) ||
        rec.workType.toLowerCase().includes(q) ||
        rec.date.includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const handleExportCsv = () => {
    const csv = exportWorkRecordsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `shramsaathi-work-history-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    setEditError(null);

    const days = Math.max(1, Number(editingRecord.workingDays) || 1);
    if (
      !editingRecord.employerName.trim() ||
      !editingRecord.workType.trim() ||
      !editingRecord.date ||
      days <= 0 ||
      days > 365 ||
      editingRecord.hoursWorked <= 0 ||
      editingRecord.hoursWorked > 24 * days ||
      editingRecord.agreedDailyWage <= 0
    ) {
      setEditError(t.diary.validationError);
      return;
    }

    const hoursPerDay = editingRecord.hoursWorked / days;
    const updated: WorkRecord = {
      ...editingRecord,
      employerName: editingRecord.employerName.trim(),
      workType: editingRecord.workType.trim(),
      workingDays: Number(days.toFixed(1)),
      expectedWage: Math.round(
        days * calculateExpectedWage(hoursPerDay, editingRecord.agreedDailyWage)
      ),
      updatedAt: new Date().toISOString(),
    };

    await onUpdateRecord(updated);
    setEditingRecord(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D]">
            {t.history.title}
          </h1>
          <p className="mt-1 text-base text-[#5A677D]">{t.history.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-[#172B4D] text-sm font-semibold disabled:opacity-40 self-start transition-colors"
        >
          <Download className="w-4 h-4 text-[#167D78]" />
          <span>{t.history.exportCsvBtn}</span>
        </button>
      </div>

      {/* Search and Status Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5A677D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#D4D2C7] bg-white text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F5F8] rounded-xl border border-[#E3E1D8] self-start">
          {(
            [
              { id: 'all', label: t.history.filterAll },
              { id: 'unpaid', label: t.history.filterUnpaid },
              { id: 'partial', label: t.history.filterPartial },
              { id: 'paid', label: t.history.filterPaid },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#172B4D] text-white shadow-xs'
                  : 'text-[#5A677D] hover:text-[#172B4D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Edit Modal / Drawer */}
      {editingRecord && (
        <section className="bg-white rounded-2xl border border-[#167D78]/40 p-6 space-y-4 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#172B4D]">
            {t.history.editBtn}: {editingRecord.employerName}
          </h2>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.employerLabel}
                </label>
                <input
                  type="text"
                  value={editingRecord.employerName}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, employerName: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.workTypeLabel}
                </label>
                <input
                  type="text"
                  value={editingRecord.workType}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, workType: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.dateLabel}
                </label>
                <input
                  type="date"
                  value={editingRecord.date}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, date: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.workingDaysLabel}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="365"
                  value={editingRecord.workingDays ?? 1}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      workingDays: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.hoursLabel}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={editingRecord.hoursWorked}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      hoursWorked: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.wageLabel}
                </label>
                <input
                  type="number"
                  min="1"
                  value={editingRecord.agreedDailyWage}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      agreedDailyWage: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A677D] mb-1">
                  {t.diary.notesLabel}
                </label>
                <input
                  type="text"
                  value={editingRecord.notes || ''}
                  onChange={(e) =>
                    setEditingRecord({ ...editingRecord, notes: e.target.value })
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4D2C7] px-3 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
                />
              </div>
            </div>

            {editError && (
              <p role="alert" className="text-sm text-red-700">
                {editError}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#167D78] hover:bg-[#126863] text-white text-sm font-semibold transition-colors"
              >
                {t.history.saveEditBtn}
              </button>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F3F5F8] hover:bg-[#EAEEF4] text-[#172B4D] text-sm font-medium transition-colors"
              >
                {t.history.cancelBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Records List */}
      <section className="bg-white rounded-2xl border border-[#E3E1D8] overflow-hidden shadow-xs">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5A677D]">{t.history.noRecords}</div>
        ) : (
          <div className="divide-y divide-[#F3F5F8]">
            {filtered.map((rec) => (
              <div
                key={rec.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F3F5F8]/60 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#172B4D] text-base">
                      {rec.employerName}
                    </h3>
                    {rec.isDemo && (
                      <span className="text-xs font-semibold text-[#B87314]">
                        · {t.history.demoTag}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#5A677D]">
                    {rec.workType} · <span className="font-mono-tabular">{rec.date}</span> ·{' '}
                    {rec.workingDays && rec.workingDays > 1 ? (
                      <>
                        <span className="font-mono-tabular">{rec.workingDays}d</span> ·{' '}
                      </>
                    ) : null}
                    <span className="font-mono-tabular">{rec.hoursWorked}h</span> ·{' '}
                    <span className="font-mono-tabular">
                      {maskINR(rec.agreedDailyWage)}/day
                    </span>
                  </p>
                  {rec.notes && <p className="text-xs text-[#5A677D]">{rec.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center justify-between md:justify-end gap-5 shrink-0">
                  <div className="text-left md:text-right">
                    <p className="font-mono-tabular text-base font-bold text-[#172B4D]">
                      {maskINR(rec.expectedWage)}
                    </p>
                    <p
                      className={`inline-flex items-center gap-1 text-xs font-semibold mt-0.5 ${
                        rec.paymentStatus === 'paid'
                          ? 'text-[#167D78]'
                          : rec.paymentStatus === 'partial'
                            ? 'text-[#B87314]'
                            : 'text-[#5A677D]'
                      }`}
                    >
                      {rec.paymentStatus === 'paid' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : rec.paymentStatus === 'partial' ? (
                        <Clock className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {rec.paymentStatus === 'paid'
                          ? t.history.statusPaid
                          : rec.paymentStatus === 'partial'
                            ? `${t.history.statusPartial} (${maskINR(rec.allocatedPaid)})`
                            : t.history.statusUnpaid}
                      </span>
                    </p>
                  </div>

                  {deleteTargetId === rec.id ? (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5">
                      <span className="text-xs font-medium text-red-900">
                        {t.history.confirmDeleteTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          void onDeleteRecord(rec.id);
                          setDeleteTargetId(null);
                        }}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold"
                      >
                        {t.history.deleteBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(null)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white border border-[#E3E1D8] text-[#172B4D] text-xs font-medium"
                      >
                        {t.history.cancelBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenReceipt(rec)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F3F5F8] hover:bg-[#EAEEF4] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#167D78] shrink-0" />
                        <span>{t.receipt.buttonLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRecord(rec);
                          setEditError(null);
                        }}
                        aria-label={t.history.editBtn}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A677D] hover:text-[#167D78] hover:bg-[#167D78]/10 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(rec.id)}
                        aria-label={t.history.deleteBtn}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5A677D] hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
