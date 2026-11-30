import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  Trash2,
  X,
} from 'lucide-react';
import { UIStrings } from '../i18n/translations';
import { PaymentRecord, WorkRecord, WorkRecordWithStatus } from '../types';
import { exportWorkRecordsToCsv } from '../utils/calculations';

interface DataPrivacyModalProps {
  t: UIStrings;
  workerName: string;
  workRecords: WorkRecord[];
  recordsWithStatus: WorkRecordWithStatus[];
  payments: PaymentRecord[];
  onDeleteAllData: () => Promise<void>;
  onClose: () => void;
}

export const DataPrivacyModal: React.FC<DataPrivacyModalProps> = ({
  t,
  workerName,
  workRecords,
  recordsWithStatus,
  payments,
  onDeleteAllData,
  onClose,
}) => {
  const [confirmStep, setConfirmStep] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletedBanner, setDeletedBanner] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      application: 'ShramSaathi',
      workerName: workerName || undefined,
      workRecords,
      payments,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `shramsaathi-backup-${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = exportWorkRecordsToCsv(recordsWithStatus);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `shramsaathi-work-history-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteAll = async () => {
    setIsDeleting(true);
    try {
      await onDeleteAllData();
      setConfirmStep(false);
      setDeletedBanner(true);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 bg-[#172B4D]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
    >
      <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl border border-[#E3E1D8] shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#172B4D] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#5CE1D7] shrink-0" />
            <h2 id="privacy-modal-title" className="font-display text-lg font-bold">
              {t.privacy.modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.receipt.closeBtn}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {deletedBanner && (
            <div
              role="status"
              className="p-4 rounded-xl bg-[#167D78]/10 border border-[#167D78]/30 text-sm text-[#172B4D] flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-[#167D78] shrink-0" />
              <span className="font-medium">{t.privacy.deletedSuccess}</span>
            </div>
          )}

          {/* Privacy Notice */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              {t.privacy.noticeHeading}
            </h3>
            <ul className="space-y-2 text-sm text-[#5A677D] list-disc pl-5">
              {t.privacy.noticePoints.map((pt, idx) => (
                <li key={idx} className="leading-relaxed">
                  {pt}
                </li>
              ))}
            </ul>
          </section>

          {/* Data Export */}
          <section className="pt-4 border-t border-[#E3E1D8] space-y-3">
            <h3 className="font-display text-sm font-bold text-[#172B4D]">
              {t.privacy.exportHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#F3F5F8] hover:bg-[#EAEEF4] border border-[#E3E1D8] text-[#172B4D] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-[#167D78] shrink-0" />
                <span>{t.privacy.exportJsonBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={recordsWithStatus.length === 0}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F3F5F8] disabled:opacity-40 border border-[#E3E1D8] text-[#172B4D] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#167D78] shrink-0" />
                <span>{t.privacy.exportCsvBtn}</span>
              </button>
            </div>
          </section>

          {/* Delete All Data */}
          <section className="pt-4 border-t border-[#E3E1D8] space-y-3">
            <h3 className="font-display text-sm font-bold text-red-700">
              {t.privacy.deleteHeading}
            </h3>
            <p className="text-sm text-[#5A677D]">{t.privacy.deleteWarning}</p>

            {!confirmStep ? (
              <button
                type="button"
                onClick={() => setConfirmStep(true)}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t.privacy.deleteBtn}</span>
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
                <div className="flex items-start gap-2 text-sm text-red-900 font-medium">
                  <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  <span>{t.privacy.confirmDeletePrompt}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleConfirmDeleteAll()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
                  >
                    {t.privacy.confirmDeleteBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStep(false)}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#E3E1D8] text-[#172B4D] text-sm font-medium transition-colors"
                  >
                    {t.privacy.cancelBtn}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
