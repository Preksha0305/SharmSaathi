export type LanguageCode = 'en' | 'kn' | 'hi' | 'ta' | 'te';

export type TabId =
  | 'dashboard'
  | 'diary'
  | 'calculator'
  | 'payments'
  | 'history'
  | 'rights';

export type PaymentType = 'advance' | 'partial' | 'full';

export type RecordPaymentStatus = 'paid' | 'partial' | 'unpaid';

export interface WorkRecord {
  id: string;
  employerName: string;
  workType: string;
  date: string; // YYYY-MM-DD
  workingDays?: number; // Number of working days represented by this entry (defaults to 1)
  hoursWorked: number; // Total hours worked for this entry
  agreedDailyWage: number; // Agreed wage for a standard 8-hour day (INR)
  expectedWage: number; // Computed expected earnings
  notes?: string;
  rawTranscript?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  employerName: string;
  workRecordId?: string;
  date: string; // YYYY-MM-DD
  amount: number; // INR
  type: PaymentType;
  notes?: string;
  isDemo?: boolean;
  createdAt: string;
}

export type VoiceStatus =
  | 'ready'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'completed'
  | 'needs-correction'
  | 'error';

export interface ExtractedVoicePayment {
  amount: number;
  type: PaymentType;
  date?: string | null;
  note?: string | null;
}

export interface VoiceParseResult {
  transcript: string;
  workerName: string | null;
  employerName: string | null;
  workType: string | null;
  date: string | null; // YYYY-MM-DD
  workingDays: number | null;
  hoursWorked: number | null; // Hours worked per day (or for the shift)
  agreedDailyWage: number | null;
  agreedHourlyWage?: number | null;
  totalWageExplicit: number | null; // Explicitly stated total earnings if spoken
  advanceReceived: number | null;
  additionalPaymentReceived: number | null;
  extractedPayments: ExtractedVoicePayment[];
  remainingAmountDue: number | null; // Calculated only when enough wage info is present
  notes: string | null;
  missingFields: Array<
    'employerName' | 'workType' | 'date' | 'workingDays' | 'hoursWorked' | 'agreedDailyWage'
  >;
  clarificationQuestions: string[];
  followUpPrompt: string;
  confirmationSummary: string;
  isUnclear: boolean;
  extractionSource?: 'gemini' | 'local-fallback';
  extractionModel?: string;
}

export interface VoiceCapabilities {
  geminiConfigured: boolean;
  sttModels: string[];
  extractionModels: string[];
  ttsModelConfigured: boolean;
  supportedLanguages: LanguageCode[];
}

export interface EmployerSummary {
  employerName: string;
  totalDays: number;
  totalHours: number;
  totalExpected: number;
  totalPaid: number;
  advancePaid: number;
  additionalPaid: number;
  outstanding: number;
  status: RecordPaymentStatus;
}

export interface WorkRecordWithStatus extends WorkRecord {
  allocatedPaid: number;
  remainingDue: number;
  paymentStatus: RecordPaymentStatus;
}

export interface ReceiptBreakdown {
  receiptNumber: string;
  issueDate: string;
  record: WorkRecordWithStatus;
  employerTotalDays: number;
  employerTotalHours: number;
  employerWorkDateRange: string;
  employerTotalExpected: number;
  employerAdvancesReceived: number;
  employerAdditionalPayments: number;
  employerTotalPaid: number;
  employerOutstandingBalance: number;
}

export type SyncOperationType =
  | 'upsert_work'
  | 'delete_work'
  | 'upsert_payment'
  | 'delete_payment'
  | 'update_profile';

export interface PendingSyncOperation {
  opId: string;
  type: SyncOperationType;
  entityId: string;
  payload?: unknown;
  queuedAt: string;
}

export type SyncStatus = 'synced' | 'offline' | 'pending' | 'syncing' | 'error';

export interface AnalyticsBucket {
  key: string;
  label: string;
  hoursWorked: number;
  expectedWages: number;
  receivedPayments: number;
  outstandingWages: number;
}

export interface AuthUser {
  workerId: string;
  workerName: string;
  mobile: string;
  mobileMasked: string;
}

export interface AuthStatusInfo {
  authConfigured: boolean;
  authMode: 'server-pin' | 'firebase';
  firebaseConfigured: boolean;
  phoneOtpConfigured: boolean;
  demoModeAvailable: boolean;
}



