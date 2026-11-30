import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Share2,
  X,
} from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { PaymentRecord, WorkRecord, WorkRecordWithStatus } from '../types';
import { computeReceiptBreakdown, formatINR } from '../utils/calculations';
import {
  downloadReceiptPdf,
  formatReceiptShareText,
  generateReceiptPdfBlob,
} from '../utils/receiptPdf';

interface WageReceiptModalProps {
  t: UIStrings;
  record: WorkRecordWithStatus;
  allRecords: WorkRecord[];
  allPayments: PaymentRecord[];
  workerName: string;
  onSaveWorkerName: (name: string) => Promise<void>;
  onClose: () => void;
}

export const WageReceiptModal: React.FC<WageReceiptModalProps> = ({
  t,
  record,
  allRecords,
  allPayments,
  workerName,
  onSaveWorkerName,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(workerName);
  const [nameSaved, setNameSaved] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(workerName);
  }, [workerName]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const breakdown = useMemo(
    () => computeReceiptBreakdown(record, allRecords, allPayments),
    [record, allRecords, allPayments]
  );

  const ensureWorkerName = async (): Promise<string | null> => {
    const clean = nameInput.trim();
    if (!clean) {
      setActionError(t.receipt.workerNameRequiredError);
      return null;
    }
    if (clean !== workerName) {
      await onSaveWorkerName(clean);
    }
    return clean;
  };

  const handleSaveNameOnly = async () => {
    setActionError(null);
    const clean = nameInput.trim();
    if (!clean) {
      setActionError(t.receipt.workerNameRequiredError);
      return;
    }
    await onSaveWorkerName(clean);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleDownloadPdf = async () => {
    setActionError(null);
    const validName = await ensureWorkerName();
    if (!validName) return;

    setIsGeneratingPdf(true);
    try {
      await downloadReceiptPdf({
        breakdown,
        workerName: validName,
        t,
      });
    } catch {
      setActionError(t.errors.networkError);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShareReceipt = async () => {
    setActionError(null);
    const validName = await ensureWorkerName();
    if (!validName) return;

    setIsSharing(true);
    try {
      const shareText = formatReceiptShareText({
        breakdown,
        workerName: validName,
        t,
      });

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          const { blob, fileName } = await generateReceiptPdfBlob({
            breakdown,
            workerName: validName,
            t,
          });
          const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
          if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
            await navigator.share({
              title: `ShramSaathi - ${t.receipt.title}`,
              text: shareText,
              files: [pdfFile],
            });
            return;
          }
        } catch {
          // Fall through to text share if file share is not supported
        }

        await navigator.share({
          title: `ShramSaathi - ${t.receipt.title}`,
          text: shareText,
        });
        return;
      }

      // Clipboard fallback when Web Share API is unavailable (e.g. desktop iframe)
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopiedText(true);
        setTimeout(() => setCopiedText(false), 2500);
      }
    } catch (err) {
      // User cancelling native share sheet is not an error
      if (err instanceof Error && err.name === 'AbortError') return;
      const shareText = formatReceiptShareText({
        breakdown,
        workerName: validName,
        t,
      });
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopiedText(true);
        setTimeout(() => setCopiedText(false), 2500);
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyText = async () => {
    setActionError(null);
    const validName = await ensureWorkerName();
    if (!validName) return;

    const shareText = formatReceiptShareText({
      breakdown,
      workerName: validName,
      t,
    });
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    }
  };

  const isSettled = breakdown.employerOutstandingBalance <= 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wage-receipt-modal-title"
      className="fixed inset-0 z-50 bg-[#172B4D]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[#E3E1D8] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#172B4D] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="w-5 h-5 text-[#E9A23B] shrink-0" />
            <div className="min-w-0">
              <h2 id="wage-receipt-modal-title" className="font-display text-lg font-bold truncate">
                {t.receipt.title}
              </h2>
              <p className="text-xs text-white/75 font-mono-tabular">
                {breakdown.receiptNumber} · {breakdown.issueDate}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.receipt.closeBtn}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Receipt Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {record.isDemo && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/45 text-xs font-medium text-[#172B4D]">
              {t.receipt.demoNotice}
            </div>
          )}

          {/* Worker Name Input (never fabricated; persisted when entered) */}
          <div className="p-4 rounded-xl bg-[#F5F2E9] border border-[#E3E1D8] space-y-2">
            <label
              htmlFor="receipt-worker-name"
              className="block text-xs font-semibold text-[#172B4D]"
            >
              {t.receipt.workerNameLabel} *
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="receipt-worker-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setActionError(null);
                }}
                placeholder={t.receipt.workerNamePlaceholder}
                className="flex-1 min-h-[44px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void handleSaveNameOnly()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-xs font-semibold text-[#172B4D] inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                {nameSaved ? (
                  <>
                    <Check className="w-4 h-4 text-[#167D78]" />
                    <span className="text-[#167D78]">{t.receipt.saveWorkerNameBtn}</span>
                  </>
                ) : (
                  <span>{t.receipt.saveWorkerNameBtn}</span>
                )}
              </button>
            </div>
          </div>

          {/* Work Record Details */}
          <div className="space-y-2">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              {t.receipt.workDetailsHeading}
            </h3>
            <div className="rounded-xl border border-[#E3E1D8] divide-y divide-[#F3F5F8] text-sm">
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.employerLabel}</span>
                <span className="font-semibold text-[#172B4D] text-right">
                  {record.employerName}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.workTypeLabel}</span>
                <span className="font-semibold text-[#172B4D] text-right">
                  {record.workType}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.workDateLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#172B4D]">
                  {record.date}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.workingDaysHoursLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#172B4D]">
                  {record.workingDays || 1} d · {record.hoursWorked} hrs
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.agreedDailyWageLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#172B4D]">
                  {formatINR(record.agreedDailyWage)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4 bg-[#F3F5F8]">
                <span className="font-medium text-[#172B4D]">{t.receipt.recordExpectedLabel}</span>
                <span className="font-mono-tabular font-bold text-[#172B4D]">
                  {formatINR(record.expectedWage)}
                </span>
              </div>
            </div>
          </div>

          {/* Wage & Payment Ledger Summary */}
          <div className="space-y-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[#172B4D]">
                {t.receipt.wageSummaryHeading}
              </h3>
              <p className="text-xs text-[#5A677D]">
                {t.receipt.wageSummaryScopeNote} ({record.employerName})
              </p>
            </div>

            <div className="rounded-xl border border-[#E3E1D8] divide-y divide-[#F3F5F8] text-sm">
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.workDatesRangeLabel}</span>
                <span className="font-mono-tabular font-medium text-[#172B4D] text-right">
                  {breakdown.employerWorkDateRange}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.employerTotalsHoursDaysLabel}</span>
                <span className="font-mono-tabular font-medium text-[#172B4D] text-right">
                  {breakdown.employerTotalDays} d · {breakdown.employerTotalHours} hrs
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.totalExpectedWagesLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#172B4D]">
                  {formatINR(breakdown.employerTotalExpected)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.advancesReceivedLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#167D78]">
                  {formatINR(breakdown.employerAdvancesReceived)}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[#5A677D]">{t.receipt.additionalPaymentsLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#167D78]">
                  {formatINR(breakdown.employerAdditionalPayments)}
                </span>
              </div>
            </div>

            {/* Highlighted Balance */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                isSettled
                  ? 'bg-[#167D78]/10 border-[#167D78]/35 text-[#172B4D]'
                  : 'bg-[#FFF8EB] border-[#E9A23B]/50 text-[#172B4D]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    isSettled ? 'text-[#167D78]' : 'text-[#B87314]'
                  }`}
                />
                <span>
                  {breakdown.employerOutstandingBalance < 0
                    ? t.receipt.excessAdvanceLabel
                    : t.receipt.outstandingBalanceLabel}
                </span>
              </div>
              <span
                className={`font-mono-tabular text-xl font-bold ${
                  isSettled ? 'text-[#167D78]' : 'text-[#B87314]'
                }`}
              >
                {formatINR(Math.abs(breakdown.employerOutstandingBalance))}
              </span>
            </div>
          </div>

          {actionError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/50 text-sm text-[#172B4D] flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-[#B87314] shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {copiedText && (
            <div
              role="status"
              className="p-3 rounded-xl bg-[#167D78]/10 border border-[#167D78]/30 text-xs font-semibold text-[#167D78] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.receipt.copiedTextSuccess}</span>
            </div>
          )}

          <p className="text-xs text-[#5A677D] bg-[#F3F5F8] border border-[#E3E1D8] rounded-xl px-3.5 py-2.5">
            {t.receipt.footerNote}
          </p>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-6 py-4 bg-[#F3F5F8] border-t border-[#E3E1D8] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={isGeneratingPdf}
            className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.receipt.generatingPdfText}</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>{t.receipt.downloadPdfBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleShareReceipt()}
            disabled={isSharing}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#167D78] hover:bg-[#126863] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {isSharing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
            <span>{t.receipt.shareReceiptBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyText()}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#EAEEF4] border border-[#E3E1D8] text-[#172B4D] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Copy className="w-4 h-4" />
            <span>{t.receipt.copyTextBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
