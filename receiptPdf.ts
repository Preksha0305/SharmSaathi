import { jsPDF } from 'jspdf';
import { UIStrings } from '../i18n/translations';
import { ReceiptBreakdown } from '../types';
import { formatINR } from './calculations';

export interface ReceiptExportOptions {
  breakdown: ReceiptBreakdown;
  workerName: string;
  t: UIStrings;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillStyle?: string,
  strokeStyle?: string,
  lineWidth = 2
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function getStatusText(status: ReceiptBreakdown['record']['paymentStatus'], t: UIStrings): string {
  if (status === 'paid') return t.history.statusPaid;
  if (status === 'partial') return t.history.statusPartial;
  return t.history.statusUnpaid;
}

export async function generateReceiptPdfBlob({
  breakdown,
  workerName,
  t,
}: ReceiptExportOptions): Promise<{ blob: Blob; fileName: string }> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with available fonts
    }
  }

  const width = 1240;
  const height = 1754; // A4 @ 150 DPI
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const margin = 84;
  const contentW = width - margin * 2;
  const sansFont = '"Public Sans", "Noto Sans", system-ui, -apple-system, sans-serif';
  const displayFont = '"Plus Jakarta Sans", "Noto Sans", system-ui, -apple-system, sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Top Header Band (Clean Blue)
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, width, 196);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 42px ${displayFont}`;
  ctx.fillText('ShramSaathi', margin, 82);

  ctx.fillStyle = '#DBEAFE';
  ctx.font = `500 22px ${sansFont}`;
  ctx.fillText(t.appTagline, margin, 122);

  // Right Header Receipt Title & Number
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 30px ${displayFont}`;
  ctx.fillText(t.receipt.title, width - margin, 78);

  ctx.fillStyle = '#DBEAFE';
  ctx.font = `500 20px ${monoFont}`;
  ctx.fillText(`${t.receipt.receiptNoLabel}: ${breakdown.receiptNumber}`, width - margin, 118);
  ctx.fillText(`${t.receipt.issueDateLabel}: ${breakdown.issueDate}`, width - margin, 150);
  ctx.textAlign = 'left';

  let y = 238;

  // Demo Banner if record is demo
  if (breakdown.record.isDemo) {
    drawRoundedRect(ctx, margin, y, contentW, 56, 12, '#EFF6FF', '#BFDBFE', 2);
    ctx.fillStyle = '#1E40AF';
    ctx.font = `600 20px ${sansFont}`;
    ctx.fillText(t.receipt.demoNotice, margin + 24, y + 35);
    y += 82;
  }

  // Worker & Employer Identity Box
  drawRoundedRect(ctx, margin, y, contentW, 168, 16, '#F8FAFC', '#E2E8F0', 2);
  const halfW = contentW / 2;

  ctx.fillStyle = '#475569';
  ctx.font = `600 18px ${sansFont}`;
  ctx.fillText(t.receipt.workerNameLabel, margin + 32, y + 46);
  ctx.fillText(t.receipt.employerLabel, margin + halfW + 24, y + 46);

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 28px ${displayFont}`;
  const workerLines = wrapTextLines(ctx, workerName.trim(), halfW - 56);
  workerLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, margin + 32, y + 92 + idx * 34);
  });

  const employerLines = wrapTextLines(ctx, breakdown.record.employerName, halfW - 56);
  employerLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, margin + halfW + 24, y + 92 + idx * 34);
  });

  // Vertical divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin + halfW, y + 24);
  ctx.lineTo(margin + halfW, y + 144);
  ctx.stroke();

  y += 208;

  // Section 1: Work Record Details
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 26px ${displayFont}`;
  ctx.fillText(t.receipt.workDetailsHeading, margin, y);
  y += 22;

  const workRows: Array<[string, string, boolean?]> = [
    [t.receipt.workDateLabel, breakdown.record.date, true],
    [t.receipt.workTypeLabel, breakdown.record.workType, false],
    [
      t.receipt.workingDaysHoursLabel,
      `${breakdown.record.workingDays || 1} d · ${breakdown.record.hoursWorked} hrs`,
      true,
    ],
    [t.receipt.agreedDailyWageLabel, formatINR(breakdown.record.agreedDailyWage), true],
    [t.receipt.recordExpectedLabel, formatINR(breakdown.record.expectedWage), true],
    [
      t.receipt.recordStatusLabel,
      `${getStatusText(breakdown.record.paymentStatus, t)} (${formatINR(breakdown.record.allocatedPaid)} / ${formatINR(breakdown.record.expectedWage)})`,
      false,
    ],
  ];

  const rowHeight = 58;
  const table1H = workRows.length * rowHeight;
  drawRoundedRect(ctx, margin, y, contentW, table1H, 16, '#FFFFFF', '#E2E8F0', 2);

  const labelMaxW = contentW * 0.46;
  const valMaxW = contentW * 0.46;

  workRows.forEach(([label, val, isMono], idx) => {
    const rowY = y + idx * rowHeight;
    if (idx > 0) {
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(margin + 24, rowY);
      ctx.lineTo(width - margin - 24, rowY);
      ctx.stroke();
    }

    ctx.fillStyle = '#475569';
    ctx.font = `500 21px ${sansFont}`;
    ctx.fillText(label, margin + 28, rowY + 37, labelMaxW);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0F172A';
    ctx.font = isMono ? `600 21px ${monoFont}` : `600 21px ${sansFont}`;
    ctx.fillText(val, width - margin - 28, rowY + 37, valMaxW);
    ctx.textAlign = 'left';
  });

  y += table1H + 40;

  // Section 2: Wage & Payment Ledger Summary (Actual saved records for Employer)
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 26px ${displayFont}`;
  ctx.fillText(t.receipt.wageSummaryHeading, margin, y, contentW);
  y += 28;
  ctx.fillStyle = '#64748B';
  ctx.font = `400 18px ${sansFont}`;
  ctx.fillText(`${t.receipt.wageSummaryScopeNote} (${breakdown.record.employerName})`, margin, y, contentW);
  y += 20;

  const isSettled = breakdown.employerOutstandingBalance <= 0;
  const balanceLabel =
    breakdown.employerOutstandingBalance < 0
      ? t.receipt.excessAdvanceLabel
      : t.receipt.outstandingBalanceLabel;

  const summaryRows: Array<{ label: string; value: string; accent?: 'green' | 'blue' | 'amber'; mono?: boolean }> = [
    {
      label: t.receipt.workDatesRangeLabel,
      value: breakdown.employerWorkDateRange,
      mono: true,
    },
    {
      label: t.receipt.employerTotalsHoursDaysLabel,
      value: `${breakdown.employerTotalDays} d · ${breakdown.employerTotalHours} hrs`,
      mono: true,
    },
    {
      label: t.receipt.totalExpectedWagesLabel,
      value: formatINR(breakdown.employerTotalExpected),
      mono: true,
    },
    {
      label: t.receipt.advancesReceivedLabel,
      value: formatINR(breakdown.employerAdvancesReceived),
      accent: 'green',
      mono: true,
    },
    {
      label: t.receipt.additionalPaymentsLabel,
      value: formatINR(breakdown.employerAdditionalPayments),
      accent: 'green',
      mono: true,
    },
  ];

  const table2H = summaryRows.length * rowHeight;
  drawRoundedRect(ctx, margin, y, contentW, table2H, 16, '#FFFFFF', '#E2E8F0', 2);

  summaryRows.forEach((row, idx) => {
    const rowY = y + idx * rowHeight;
    if (idx > 0) {
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(margin + 24, rowY);
      ctx.lineTo(width - margin - 24, rowY);
      ctx.stroke();
    }

    ctx.fillStyle = '#475569';
    ctx.font = `500 21px ${sansFont}`;
    ctx.fillText(row.label, margin + 28, rowY + 37, labelMaxW);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.accent === 'green' ? '#15803D' : '#0F172A';
    ctx.font = `700 22px ${monoFont}`;
    ctx.fillText(row.value, width - margin - 28, rowY + 37, valMaxW);
    ctx.textAlign = 'left';
  });

  y += table2H + 20;

  // Highlighted Outstanding Balance Box
  const balBg = isSettled ? '#ECFDF5' : '#EFF6FF';
  const balBorder = isSettled ? '#A7F3D0' : '#BFDBFE';
  const balText = isSettled ? '#15803D' : '#1D4ED8';

  drawRoundedRect(ctx, margin, y, contentW, 100, 16, balBg, balBorder, 2);
  ctx.fillStyle = balText;
  ctx.font = `700 24px ${displayFont}`;
  ctx.fillText(balanceLabel, margin + 32, y + 60, contentW * 0.52);

  ctx.textAlign = 'right';
  ctx.font = `700 34px ${monoFont}`;
  ctx.fillText(
    formatINR(Math.abs(breakdown.employerOutstandingBalance)),
    width - margin - 32,
    y + 62,
    contentW * 0.4
  );
  ctx.textAlign = 'left';

  y += 132;

  // Optional Notes from Work Record
  if (breakdown.record.notes && y < height - 170) {
    ctx.fillStyle = '#475569';
    ctx.font = `600 18px ${sansFont}`;
    ctx.fillText(t.diary.notesLabel, margin, y);
    y += 26;
    ctx.fillStyle = '#0F172A';
    ctx.font = `400 20px ${sansFont}`;
    const noteLines = wrapTextLines(ctx, breakdown.record.notes, contentW);
    noteLines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, margin, y + idx * 26);
    });
  }

  // Footer
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, height - 118);
  ctx.lineTo(width - margin, height - 118);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = `500 18px ${sansFont}`;
  const footerLines = wrapTextLines(ctx, t.receipt.footerNote, contentW);
  footerLines.slice(0, 2).forEach((line, idx) => {
    ctx.fillText(line, margin, height - 80 + idx * 26);
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');

  const blob = pdf.output('blob');
  const fileName = `ShramSaathi-Receipt-${breakdown.receiptNumber}.pdf`;
  return { blob, fileName };
}

export async function downloadReceiptPdf(options: ReceiptExportOptions): Promise<string> {
  const { blob, fileName } = await generateReceiptPdfBlob(options);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return fileName;
}

export function formatReceiptShareText({
  breakdown,
  workerName,
  t,
}: ReceiptExportOptions): string {
  const rec = breakdown.record;
  const balanceLabel =
    breakdown.employerOutstandingBalance < 0
      ? t.receipt.excessAdvanceLabel
      : t.receipt.outstandingBalanceLabel;

  return [
    `ShramSaathi — ${t.receipt.title}`,
    `${t.receipt.receiptNoLabel}: ${breakdown.receiptNumber}`,
    `${t.receipt.issueDateLabel}: ${breakdown.issueDate}`,
    ``,
    `${t.receipt.workerNameLabel}: ${workerName.trim()}`,
    `${t.receipt.employerLabel}: ${rec.employerName}`,
    `${t.receipt.workTypeLabel}: ${rec.workType}`,
    `${t.receipt.workDateLabel}: ${rec.date}`,
    `${t.receipt.workingDaysHoursLabel}: ${rec.workingDays || 1} d · ${rec.hoursWorked} hrs`,
    `${t.receipt.agreedDailyWageLabel}: ${formatINR(rec.agreedDailyWage)}`,
    `${t.receipt.recordExpectedLabel}: ${formatINR(rec.expectedWage)}`,
    ``,
    `${t.receipt.wageSummaryHeading} (${rec.employerName}):`,
    `- ${t.receipt.workDatesRangeLabel}: ${breakdown.employerWorkDateRange}`,
    `- ${t.receipt.employerTotalsHoursDaysLabel}: ${breakdown.employerTotalDays} d · ${breakdown.employerTotalHours} hrs`,
    `- ${t.receipt.totalExpectedWagesLabel}: ${formatINR(breakdown.employerTotalExpected)}`,
    `- ${t.receipt.advancesReceivedLabel}: ${formatINR(breakdown.employerAdvancesReceived)}`,
    `- ${t.receipt.additionalPaymentsLabel}: ${formatINR(breakdown.employerAdditionalPayments)}`,
    `- ${balanceLabel}: ${formatINR(Math.abs(breakdown.employerOutstandingBalance))}`,
    ``,
    t.receipt.footerNote,
  ].join('\n');
}
