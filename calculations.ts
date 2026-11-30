import {
  AnalyticsBucket,
  EmployerSummary,
  PaymentRecord,
  ReceiptBreakdown,
  RecordPaymentStatus,
  WorkRecord,
  WorkRecordWithStatus,
} from '../types';

/**
 * Calculates expected wages for a work log.
 * Standard Indian workday = 8 hours.
 * - Up to standardHours: pro-rata (hours / standardHours) * agreedDailyWage
 * - Above standardHours: regular base + overtime hours * hourlyRate * overtimeMultiplier
 */
export function calculateExpectedWage(
  hoursWorked: number,
  agreedDailyWage: number,
  standardHours = 8,
  overtimeMultiplier = 1
): number {
  if (hoursWorked <= 0 || agreedDailyWage <= 0 || standardHours <= 0) {
    return 0;
  }
  const hourlyRate = agreedDailyWage / standardHours;
  if (hoursWorked <= standardHours) {
    return Math.round(hourlyRate * hoursWorked);
  }
  const regularPay = agreedDailyWage;
  const overtimeHours = hoursWorked - standardHours;
  const overtimePay = overtimeHours * hourlyRate * overtimeMultiplier;
  return Math.round(regularPay + overtimePay);
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

function normalizeEmployer(name: string): string {
  return name.trim().toLowerCase();
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (!item || typeof item.id !== 'string' || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function isDuplicatePaymentEntry(
  candidate: Pick<PaymentRecord, 'employerName' | 'date' | 'amount' | 'type' | 'notes'>,
  existing: PaymentRecord[]
): boolean {
  const emp = normalizeEmployer(candidate.employerName);
  const amt = Math.round(candidate.amount);
  const notes = (candidate.notes || '').trim().toLowerCase();
  return existing.some(
    (p) =>
      normalizeEmployer(p.employerName) === emp &&
      p.date === candidate.date &&
      Math.round(p.amount) === amt &&
      p.type === candidate.type &&
      (p.notes || '').trim().toLowerCase() === notes
  );
}

export function isDuplicateWorkRecord(
  candidate: Pick<
    WorkRecord,
    'id' | 'employerName' | 'workType' | 'date' | 'workingDays' | 'hoursWorked' | 'agreedDailyWage'
  >,
  existing: WorkRecord[]
): boolean {
  const emp = normalizeEmployer(candidate.employerName);
  const wt = candidate.workType.trim().toLowerCase();
  const days = Number(candidate.workingDays) || 1;
  return existing.some(
    (r) =>
      r.id !== candidate.id &&
      normalizeEmployer(r.employerName) === emp &&
      r.workType.trim().toLowerCase() === wt &&
      r.date === candidate.date &&
      (Number(r.workingDays) || 1) === days &&
      Math.round(r.hoursWorked * 10) === Math.round(candidate.hoursWorked * 10) &&
      Math.round(r.agreedDailyWage) === Math.round(candidate.agreedDailyWage)
  );
}

/**
 * Allocates employer payments chronologically (oldest work records settled first,
 * or directly linked workRecordId first) so each work record shows an honest,
 * mathematically accurate payment status: 'paid' | 'partial' | 'unpaid'.
 */
export function computeRecordsWithStatus(
  records: WorkRecord[],
  payments: PaymentRecord[]
): WorkRecordWithStatus[] {
  const uniqueRecords = dedupeById(records);
  const uniquePayments = dedupeById(payments);

  // Group payments by normalized employer name
  const directPaymentsByRecord = new Map<string, number>();
  const poolPaymentsByEmployer = new Map<string, number>();

  for (const payment of uniquePayments) {
    const amt = Math.max(0, payment.amount || 0);
    if (payment.workRecordId) {
      directPaymentsByRecord.set(
        payment.workRecordId,
        (directPaymentsByRecord.get(payment.workRecordId) || 0) + amt
      );
    } else {
      const empKey = normalizeEmployer(payment.employerName);
      poolPaymentsByEmployer.set(
        empKey,
        (poolPaymentsByEmployer.get(empKey) || 0) + amt
      );
    }
  }

  // Sort oldest-first for FIFO pool allocation, then map back to original order
  const sortedAsc = [...uniqueRecords].sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    return a.createdAt.localeCompare(b.createdAt);
  });

  const resultById = new Map<string, WorkRecordWithStatus>();

  for (const record of sortedAsc) {
    const expected = Math.max(0, record.expectedWage || 0);
    const directPaid = directPaymentsByRecord.get(record.id) || 0;
    const empKey = normalizeEmployer(record.employerName);
    const availablePool = poolPaymentsByEmployer.get(empKey) || 0;

    let allocated = Math.min(expected, directPaid);
    const stillNeeded = Math.max(0, expected - allocated);
    if (stillNeeded > 0 && availablePool > 0) {
      const fromPool = Math.min(stillNeeded, availablePool);
      allocated += fromPool;
      poolPaymentsByEmployer.set(empKey, availablePool - fromPool);
    }

    const remainingDue = Math.max(0, expected - allocated);
    let paymentStatus: RecordPaymentStatus = 'unpaid';
    if (expected > 0 && remainingDue === 0) {
      paymentStatus = 'paid';
    } else if (allocated > 0 && remainingDue > 0) {
      paymentStatus = 'partial';
    }

    resultById.set(record.id, {
      ...record,
      allocatedPaid: allocated,
      remainingDue,
      paymentStatus,
    });
  }

  return uniqueRecords.map((r) => resultById.get(r.id)!);
}

export function computeEmployerSummaries(
  records: WorkRecord[],
  payments: PaymentRecord[]
): EmployerSummary[] {
  const uniqueRecords = dedupeById(records);
  const uniquePayments = dedupeById(payments);

  const map = new Map<
    string,
    {
      displayName: string;
      totalDays: number;
      totalHours: number;
      totalExpected: number;
      totalPaid: number;
      advancePaid: number;
      additionalPaid: number;
    }
  >();

  for (const rec of uniqueRecords) {
    const key = normalizeEmployer(rec.employerName);
    const current = map.get(key) || {
      displayName: rec.employerName.trim(),
      totalDays: 0,
      totalHours: 0,
      totalExpected: 0,
      totalPaid: 0,
      advancePaid: 0,
      additionalPaid: 0,
    };
    current.totalDays += Math.max(1, Number(rec.workingDays) || 1);
    current.totalHours += rec.hoursWorked;
    current.totalExpected += rec.expectedWage;
    map.set(key, current);
  }

  for (const pay of uniquePayments) {
    const key = normalizeEmployer(pay.employerName);
    const current = map.get(key) || {
      displayName: pay.employerName.trim(),
      totalDays: 0,
      totalHours: 0,
      totalExpected: 0,
      totalPaid: 0,
      advancePaid: 0,
      additionalPaid: 0,
    };
    current.totalPaid += pay.amount;
    if (pay.type === 'advance') {
      current.advancePaid += pay.amount;
    } else {
      current.additionalPaid += pay.amount;
    }
    map.set(key, current);
  }

  return Array.from(map.values())
    .map((entry) => {
      const outstanding = entry.totalExpected - entry.totalPaid;
      let status: RecordPaymentStatus = 'unpaid';
      if (entry.totalExpected > 0 && outstanding <= 0) {
        status = 'paid';
      } else if (entry.totalPaid > 0) {
        status = 'partial';
      }
      return {
        employerName: entry.displayName,
        totalDays: Number(entry.totalDays.toFixed(1)),
        totalHours: Number(entry.totalHours.toFixed(1)),
        totalExpected: Math.round(entry.totalExpected),
        totalPaid: Math.round(entry.totalPaid),
        advancePaid: Math.round(entry.advancePaid),
        additionalPaid: Math.round(entry.additionalPaid),
        outstanding: Math.round(outstanding),
        status,
      };
    })
    .sort((a, b) => b.outstanding - a.outstanding);
}

export function exportWorkRecordsToCsv(records: WorkRecordWithStatus[]): string {
  const header = [
    'Date',
    'Employer Name',
    'Work Type',
    'Working Days',
    'Hours Worked',
    'Agreed Daily Wage (INR)',
    'Expected Wage (INR)',
    'Allocated Paid (INR)',
    'Remaining Due (INR)',
    'Status',
    'Notes',
  ];

  const escapeCell = (value: string | number | undefined) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) => [
    r.date,
    r.employerName,
    r.workType,
    r.workingDays || 1,
    r.hoursWorked,
    r.agreedDailyWage,
    r.expectedWage,
    r.allocatedPaid,
    r.remainingDue,
    r.paymentStatus,
    r.notes || '',
  ]);

  return [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
}

export function computeReceiptBreakdown(
  record: WorkRecordWithStatus,
  allRecords: WorkRecord[],
  allPayments: PaymentRecord[]
): ReceiptBreakdown {
  const empKey = normalizeEmployer(record.employerName);
  const empRecords = dedupeById(allRecords).filter(
    (r) => normalizeEmployer(r.employerName) === empKey
  );
  const empPayments = dedupeById(allPayments).filter(
    (p) => normalizeEmployer(p.employerName) === empKey
  );

  const employerTotalDays = Number(
    empRecords.reduce((sum, r) => sum + Math.max(1, Number(r.workingDays) || 1), 0).toFixed(1)
  );
  const employerTotalHours = Number(
    empRecords.reduce((sum, r) => sum + Math.max(0, r.hoursWorked || 0), 0).toFixed(1)
  );
  const sortedDates = empRecords
    .map((r) => r.date)
    .filter(Boolean)
    .sort();
  const employerWorkDateRange =
    sortedDates.length > 1 && sortedDates[0] !== sortedDates[sortedDates.length - 1]
      ? `${sortedDates[0]} to ${sortedDates[sortedDates.length - 1]}`
      : sortedDates[0] || record.date;

  const employerTotalExpected = Math.round(
    empRecords.reduce((sum, r) => sum + Math.max(0, r.expectedWage || 0), 0)
  );
  const employerAdvancesReceived = Math.round(
    empPayments
      .filter((p) => p.type === 'advance')
      .reduce((sum, p) => sum + Math.max(0, p.amount || 0), 0)
  );
  const employerAdditionalPayments = Math.round(
    empPayments
      .filter((p) => p.type === 'partial' || p.type === 'full')
      .reduce((sum, p) => sum + Math.max(0, p.amount || 0), 0)
  );
  const employerTotalPaid = employerAdvancesReceived + employerAdditionalPayments;
  const employerOutstandingBalance = employerTotalExpected - employerTotalPaid;

  const shortId = record.id.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase() || 'REC001';
  const compactDate = record.date.replace(/-/g, '');
  const receiptNumber = `SS-${compactDate}-${shortId}`;
  const issueDate = new Date().toISOString().slice(0, 10);

  return {
    receiptNumber,
    issueDate,
    record,
    employerTotalDays,
    employerTotalHours,
    employerWorkDateRange,
    employerTotalExpected,
    employerAdvancesReceived,
    employerAdditionalPayments,
    employerTotalPaid,
    employerOutstandingBalance,
  };
}

function getMondayStart(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const day = d.getUTCDay(); // 0 = Sun, 1 = Mon...
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString().slice(0, 10);
}

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${parts[2]} ${months[(parts[1] - 1 + 12) % 12]}`;
}

function formatMonthLabel(monthKey: string): string {
  const parts = monthKey.split('-').map(Number);
  if (parts.length !== 2) return monthKey;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(parts[1] - 1 + 12) % 12]} ${String(parts[0]).slice(-2)}`;
}

export function computeEarningsAnalytics(
  records: WorkRecord[],
  payments: PaymentRecord[],
  granularity: 'weekly' | 'monthly',
  todayDate: string,
  maxBuckets = 6
): {
  buckets: AnalyticsBucket[];
  totals: {
    hoursWorked: number;
    expectedWages: number;
    receivedPayments: number;
    outstandingWages: number;
  };
} {
  const bucketMap = new Map<
    string,
    { hoursWorked: number; expectedWages: number; receivedPayments: number }
  >();

  // Pre-seed recent periods ending at todayDate so trends stay continuous
  if (granularity === 'weekly') {
    const currentMon = getMondayStart(todayDate);
    const parts = currentMon.split('-').map(Number);
    const base = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    for (let i = maxBuckets - 1; i >= 0; i--) {
      const d = new Date(base);
      d.setUTCDate(d.getUTCDate() - i * 7);
      const key = d.toISOString().slice(0, 10);
      bucketMap.set(key, { hoursWorked: 0, expectedWages: 0, receivedPayments: 0 });
    }
  } else {
    const parts = todayDate.split('-').map(Number);
    const baseYear = parts[0];
    const baseMonth = parts[1] - 1;
    for (let i = maxBuckets - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(baseYear, baseMonth - i, 1));
      const key = d.toISOString().slice(0, 7);
      bucketMap.set(key, { hoursWorked: 0, expectedWages: 0, receivedPayments: 0 });
    }
  }

  for (const rec of records) {
    if (!rec.date) continue;
    const key = granularity === 'weekly' ? getMondayStart(rec.date) : rec.date.slice(0, 7);
    const current = bucketMap.get(key) || {
      hoursWorked: 0,
      expectedWages: 0,
      receivedPayments: 0,
    };
    current.hoursWorked += Math.max(0, rec.hoursWorked || 0);
    current.expectedWages += Math.max(0, rec.expectedWage || 0);
    bucketMap.set(key, current);
  }

  for (const pay of payments) {
    if (!pay.date) continue;
    const key = granularity === 'weekly' ? getMondayStart(pay.date) : pay.date.slice(0, 7);
    const current = bucketMap.get(key) || {
      hoursWorked: 0,
      expectedWages: 0,
      receivedPayments: 0,
    };
    current.receivedPayments += Math.max(0, pay.amount || 0);
    bucketMap.set(key, current);
  }

  const sortedKeys = Array.from(bucketMap.keys()).sort();
  // Keep latest maxBuckets periods unless older ones have data, prioritizing recent active window
  const recentKeys = sortedKeys.slice(-maxBuckets);

  const buckets: AnalyticsBucket[] = recentKeys.map((key) => {
    const val = bucketMap.get(key)!;
    const expected = Math.round(val.expectedWages);
    const received = Math.round(val.receivedPayments);
    return {
      key,
      label: granularity === 'weekly' ? formatShortDate(key) : formatMonthLabel(key),
      hoursWorked: Number(val.hoursWorked.toFixed(1)),
      expectedWages: expected,
      receivedPayments: received,
      outstandingWages: Math.max(0, expected - received),
    };
  });

  const totals = buckets.reduce(
    (acc, b) => ({
      hoursWorked: Number((acc.hoursWorked + b.hoursWorked).toFixed(1)),
      expectedWages: acc.expectedWages + b.expectedWages,
      receivedPayments: acc.receivedPayments + b.receivedPayments,
      outstandingWages: Math.max(0, acc.expectedWages + b.expectedWages - (acc.receivedPayments + b.receivedPayments)),
    }),
    { hoursWorked: 0, expectedWages: 0, receivedPayments: 0, outstandingWages: 0 }
  );

  return { buckets, totals };
}


