import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, LogIn, PlayCircle } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { DataPrivacyModal } from './components/DataPrivacyModal';
import { LanguageBar } from './components/LanguageBar';
import { Navigation } from './components/Navigation';
import { PaymentTrackerView } from './components/PaymentTrackerView';
import { RightsAssistantView } from './components/RightsAssistantView';
import { VoiceDiaryView } from './components/VoiceDiaryView';
import { WageCalculatorView } from './components/WageCalculatorView';
import { WageReceiptModal } from './components/WageReceiptModal';
import { WorkHistoryView } from './components/WorkHistoryView';
import { createDemoRecords } from './data/rightsContent';
import { TRANSLATIONS } from './i18n/translations';
import {
  AuthStatusInfo,
  AuthUser,
  ExtractedVoicePayment,
  LanguageCode,
  PaymentRecord,
  PendingSyncOperation,
  SyncStatus,
  TabId,
  WorkRecord,
} from './types';
import {
  computeEmployerSummaries,
  computeRecordsWithStatus,
  isDuplicatePaymentEntry,
  isDuplicateWorkRecord,
} from './utils/calculations';
import { parseJsonApiResponse } from './utils/api';

const GLOBAL_PREF_KEYS = {
  language: 'shramsaathi_lang_v1',
  hideAmounts: 'shramsaathi_hide_amounts_v1',
};

const LEGACY_UNSCOPED_KEYS = [
  'shramsaathi_worker_name_v1',
  'shramsaathi_work_records_v1',
  'shramsaathi_payments_v1',
  'shramsaathi_sync_queue_v1',
];

function getWorkerStorageKeys(workerId: string) {
  return {
    workerName: `shramsaathi_${workerId}_worker_name_v1`,
    workRecords: `shramsaathi_${workerId}_work_records_v1`,
    payments: `shramsaathi_${workerId}_payments_v1`,
    syncQueue: `shramsaathi_${workerId}_sync_queue_v1`,
  };
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readLocalArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function coalesceSyncQueue(
  existing: PendingSyncOperation[],
  incoming: PendingSyncOperation
): PendingSyncOperation[] {
  let next = [...existing];
  if (incoming.type === 'delete_work') {
    next = next.filter(
      (op) =>
        !(
          (op.type === 'upsert_work' || op.type === 'delete_work') &&
          op.entityId === incoming.entityId
        )
    );
  } else if (incoming.type === 'upsert_work') {
    next = next.filter(
      (op) =>
        !(
          (op.type === 'upsert_work' || op.type === 'delete_work') &&
          op.entityId === incoming.entityId
        )
    );
  } else if (incoming.type === 'delete_payment') {
    next = next.filter(
      (op) =>
        !(
          (op.type === 'upsert_payment' || op.type === 'delete_payment') &&
          op.entityId === incoming.entityId
        )
    );
  } else if (incoming.type === 'upsert_payment') {
    next = next.filter(
      (op) =>
        !(
          (op.type === 'upsert_payment' || op.type === 'delete_payment') &&
          op.entityId === incoming.entityId
        )
    );
  } else if (incoming.type === 'update_profile') {
    next = next.filter((op) => op.type !== 'update_profile');
  }
  next.push(incoming);
  return next;
}

function mergeById<T extends { id: string }>(localItems: T[], serverItems: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of serverItems) {
    if (item && typeof item.id === 'string') map.set(item.id, item);
  }
  for (const item of localItems) {
    if (item && typeof item.id === 'string' && !map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(GLOBAL_PREF_KEYS.language) as LanguageCode | null;
    return saved && saved in TRANSLATIONS ? saved : 'en';
  });
  const [hideAmounts, setHideAmounts] = useState<boolean>(() => {
    return localStorage.getItem(GLOBAL_PREF_KEYS.hideAmounts) === 'true';
  });

  const [authStatus, setAuthStatus] = useState<AuthStatusInfo | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [workerName, setWorkerName] = useState<string>('');
  const [receiptRecordId, setReceiptRecordId] = useState<string | null>(null);
  const [workRecords, setWorkRecords] = useState<WorkRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [syncQueue, setSyncQueue] = useState<PendingSyncOperation[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const syncingRef = useRef(false);
  const syncQueueRef = useRef<PendingSyncOperation[]>(syncQueue);
  syncQueueRef.current = syncQueue;

  const authUserRef = useRef<AuthUser | null>(authUser);
  authUserRef.current = authUser;

  const authTokenRef = useRef<string | null>(authToken);
  authTokenRef.current = authToken;

  const todayDate = useMemo(() => getTodayDateString(), []);
  const t = TRANSLATIONS[language];

  // Purge legacy unscoped localStorage keys once so shared devices cannot leak data across workers
  useEffect(() => {
    for (const legacyKey of LEGACY_UNSCOPED_KEYS) {
      localStorage.removeItem(legacyKey);
    }
  }, []);

  // Fetch genuine server auth capabilities on mount
  useEffect(() => {
    fetch('/api/auth/status')
      .then((res) => parseJsonApiResponse<AuthStatusInfo>(res))
      .then((data) => {
        setAuthStatus(data);
      })
      .catch(() => null);
  }, []);

  const resetSessionState = useCallback(() => {
    setAuthUser(null);
    setAuthToken(null);
    setIsDemoMode(false);
    setWorkRecords([]);
    setPayments([]);
    setSyncQueue([]);
    setWorkerName('');
    setReceiptRecordId(null);
    setIsPrivacyOpen(false);
    setIsLoaded(false);
    setSyncError(false);
    setActiveTab('dashboard');
  }, []);

  const handleSessionExpired = useCallback(() => {
    resetSessionState();
    setSessionNotice(TRANSLATIONS[language].auth.sessionExpiredError);
  }, [language, resetSessionState]);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}): Promise<Response> => {
      const token = authTokenRef.current;
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(input, { ...init, headers });
      if (res.status === 401 && token) {
        handleSessionExpired();
      }
      return res;
    },
    [handleSessionExpired]
  );

  const enqueueSyncOp = useCallback((op: Omit<PendingSyncOperation, 'opId' | 'queuedAt'>) => {
    const activeUser = authUserRef.current;
    if (!activeUser) return;
    const keys = getWorkerStorageKeys(activeUser.workerId);
    const fullOp: PendingSyncOperation = {
      ...op,
      opId: `op-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      queuedAt: new Date().toISOString(),
    };
    setSyncQueue((prev) => {
      const updated = coalesceSyncQueue(prev, fullOp);
      localStorage.setItem(keys.syncQueue, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const flushSyncQueue = useCallback(async () => {
    const activeUser = authUserRef.current;
    const activeToken = authTokenRef.current;
    const queue = syncQueueRef.current;
    if (!activeUser || !activeToken || syncingRef.current || queue.length === 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;

    syncingRef.current = true;
    setIsSyncing(true);
    setSyncError(false);

    const snapshotOps = [...queue];
    const snapshotOpIds = new Set(snapshotOps.map((op) => op.opId));

    const workMap = new Map<string, WorkRecord>();
    const paymentMap = new Map<string, PaymentRecord>();
    const deletedWorkIds = new Set<string>();
    const deletedPaymentIds = new Set<string>();
    let latestWorkerName: string | undefined;

    for (const op of snapshotOps) {
      if (op.type === 'upsert_work' && op.payload) {
        deletedWorkIds.delete(op.entityId);
        workMap.set(op.entityId, op.payload as WorkRecord);
      } else if (op.type === 'delete_work') {
        workMap.delete(op.entityId);
        deletedWorkIds.add(op.entityId);
      } else if (op.type === 'upsert_payment' && op.payload) {
        deletedPaymentIds.delete(op.entityId);
        paymentMap.set(op.entityId, op.payload as PaymentRecord);
      } else if (op.type === 'delete_payment') {
        paymentMap.delete(op.entityId);
        deletedPaymentIds.add(op.entityId);
      } else if (op.type === 'update_profile' && typeof op.payload === 'string') {
        latestWorkerName = op.payload;
      }
    }

    try {
      const res = await authFetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workRecords: Array.from(workMap.values()),
          payments: Array.from(paymentMap.values()),
          deletedWorkIds: Array.from(deletedWorkIds),
          deletedPaymentIds: Array.from(deletedPaymentIds),
          workerName: latestWorkerName,
        }),
      });
      const syncedStore = await parseJsonApiResponse<{
        workerName?: string;
        workRecords?: WorkRecord[];
        payments?: PaymentRecord[];
      }>(res, 'Sync failed');

      // Guard against worker switch during async request
      if (authUserRef.current?.workerId !== activeUser.workerId) return;

      const keys = getWorkerStorageKeys(activeUser.workerId);
      const remainingOps = syncQueueRef.current.filter((op) => !snapshotOpIds.has(op.opId));
      const pendingWorkIds = new Set(
        remainingOps.filter((op) => op.type === 'upsert_work').map((op) => op.entityId)
      );
      const pendingPayIds = new Set(
        remainingOps.filter((op) => op.type === 'upsert_payment').map((op) => op.entityId)
      );

      setSyncQueue((prev) => {
        const remaining = prev.filter((op) => !snapshotOpIds.has(op.opId));
        localStorage.setItem(keys.syncQueue, JSON.stringify(remaining));
        return remaining;
      });

      if (typeof syncedStore.workerName === 'string') {
        setWorkerName(syncedStore.workerName);
      }
      if (Array.isArray(syncedStore.workRecords)) {
        setWorkRecords((prev) =>
          mergeById(
            prev.filter((r) => pendingWorkIds.has(r.id)),
            syncedStore.workRecords!
          )
        );
      }
      if (Array.isArray(syncedStore.payments)) {
        setPayments((prev) =>
          mergeById(
            prev.filter((p) => pendingPayIds.has(p.id)),
            syncedStore.payments!
          )
        );
      }
    } catch {
      setSyncError(true);
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [authFetch]);

  // Listen to browser online / offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void flushSyncQueue();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [flushSyncQueue]);

  // Hydrate worker-specific records whenever an authenticated worker signs in
  const authWorkerId = authUser?.workerId ?? null;
  useEffect(() => {
    if (!authWorkerId || !authToken || isDemoMode) {
      return;
    }

    let cancelled = false;
    const currentWorkerId = authWorkerId;
    const currentWorkerName = authUserRef.current?.workerName || '';
    const keys = getWorkerStorageKeys(currentWorkerId);

    const localWork = readLocalArray<WorkRecord>(keys.workRecords);
    const localPayments = readLocalArray<PaymentRecord>(keys.payments);
    const localQueue = readLocalArray<PendingSyncOperation>(keys.syncQueue);
    const localWorkerName = localStorage.getItem(keys.workerName) || currentWorkerName;

    setWorkRecords(localWork);
    setPayments(localPayments);
    setSyncQueue(localQueue);
    syncQueueRef.current = localQueue;
    setWorkerName(localWorkerName);
    setIsLoaded(false);

    async function loadWorkerData() {
      try {
        if (localQueue.length > 0 && navigator.onLine) {
          await flushSyncQueue();
          if (!cancelled) setIsLoaded(true);
          return;
        }
        const res = await authFetch('/api/data');
        if (!res.ok) return;
        const data = await parseJsonApiResponse<{
          workerName?: string;
          workRecords?: WorkRecord[];
          payments?: PaymentRecord[];
        }>(res);
        if (cancelled || authUserRef.current?.workerId !== currentWorkerId) return;

        if (typeof data.workerName === 'string' && data.workerName.trim()) {
          setWorkerName(data.workerName);
        } else {
          setWorkerName(currentWorkerName);
        }

        if (Array.isArray(data.workRecords)) {
          setWorkRecords(mergeById([], data.workRecords));
        }
        if (Array.isArray(data.payments)) {
          setPayments(mergeById([], data.payments));
        }
      } catch {
        // Retain worker-scoped offline cache if unreachable
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }

    void loadWorkerData();
    return () => {
      cancelled = true;
    };
  }, [authWorkerId, authToken, isDemoMode, authFetch, flushSyncQueue]);

  // Mirror UI preferences
  useEffect(() => {
    localStorage.setItem(GLOBAL_PREF_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem(GLOBAL_PREF_KEYS.hideAmounts, String(hideAmounts));
  }, [hideAmounts]);

  // Mirror authenticated worker records strictly under workerId-scoped keys (never in Demo Mode)
  useEffect(() => {
    if (!authUser || isDemoMode || !isLoaded) return;
    const keys = getWorkerStorageKeys(authUser.workerId);
    localStorage.setItem(keys.workerName, workerName);
    localStorage.setItem(keys.workRecords, JSON.stringify(workRecords));
    localStorage.setItem(keys.payments, JSON.stringify(payments));
    localStorage.setItem(keys.syncQueue, JSON.stringify(syncQueue));
  }, [authUser, isDemoMode, isLoaded, workerName, workRecords, payments, syncQueue]);

  const handleAuthenticated = (user: AuthUser, token: string) => {
    setSessionNotice(null);
    setIsDemoMode(false);
    setActiveTab('dashboard');
    setReceiptRecordId(null);
    setAuthToken(token);
    setAuthUser(user);
    authTokenRef.current = token;
    authUserRef.current = user;
  };

  const handleEnterDemoMode = () => {
    const demo = createDemoRecords();
    setSessionNotice(null);
    setAuthUser(null);
    setAuthToken(null);
    authTokenRef.current = null;
    authUserRef.current = null;
    setIsDemoMode(true);
    setWorkerName('');
    setWorkRecords(demo.workRecords);
    setPayments(demo.payments);
    setSyncQueue([]);
    setReceiptRecordId(null);
    setActiveTab('dashboard');
    setIsLoaded(true);
  };

  const handleLogout = async () => {
    const activeUser = authUserRef.current;
    const activeToken = authTokenRef.current;

    if (activeToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      }).catch(() => null);
    }

    if (activeUser && syncQueueRef.current.length === 0) {
      const keys = getWorkerStorageKeys(activeUser.workerId);
      localStorage.removeItem(keys.workerName);
      localStorage.removeItem(keys.workRecords);
      localStorage.removeItem(keys.payments);
      localStorage.removeItem(keys.syncQueue);
    }

    setSessionNotice(null);
    resetSessionState();
  };

  const handleExitDemoToAuth = () => {
    setSessionNotice(null);
    resetSessionState();
  };

  const syncStatus: SyncStatus = useMemo(() => {
    if (isSyncing) return 'syncing';
    if (!isOnline) return 'offline';
    if (syncError && syncQueue.length > 0) return 'error';
    if (syncQueue.length > 0) return 'pending';
    return 'synced';
  }, [isSyncing, isOnline, syncError, syncQueue.length]);

  const sortedWorkRecords = useMemo(
    () =>
      [...workRecords].sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [workRecords]
  );

  const sortedPayments = useMemo(
    () =>
      [...payments].sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [payments]
  );

  const recordsWithStatus = useMemo(
    () => computeRecordsWithStatus(sortedWorkRecords, sortedPayments),
    [sortedWorkRecords, sortedPayments]
  );

  const employerSummaries = useMemo(
    () => computeEmployerSummaries(sortedWorkRecords, sortedPayments),
    [sortedWorkRecords, sortedPayments]
  );

  const knownEmployers = useMemo(() => {
    const set = new Set<string>();
    workRecords.forEach((r) => set.add(r.employerName.trim()));
    payments.forEach((p) => set.add(p.employerName.trim()));
    return Array.from(set).filter(Boolean).sort();
  }, [workRecords, payments]);

  const hasDemoData = useMemo(
    () => workRecords.some((r) => r.isDemo) || payments.some((p) => p.isDemo),
    [workRecords, payments]
  );

  const handleSaveRecord = async (
    record: WorkRecord,
    initialPayments?: {
      advanceReceived?: number;
      additionalPaymentReceived?: number;
      paymentEntries?: ExtractedVoicePayment[];
    },
    detectedWorkerName?: string
  ): Promise<'synced' | 'offline'> => {
    const finalRecord = isDemoMode ? { ...record, isDemo: true } : record;
    if (isDuplicateWorkRecord(finalRecord, workRecords)) {
      throw new Error(t.diary.duplicateRecordError);
    }

    setWorkRecords((prev) => [finalRecord, ...prev.filter((r) => r.id !== finalRecord.id)]);

    let syncState: 'synced' | 'offline' = 'synced';
    if (!isDemoMode) {
      if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        enqueueSyncOp({ type: 'upsert_work', entityId: finalRecord.id, payload: finalRecord });
        syncState = 'offline';
      } else {
        let isClientError = false;
        try {
          const res = await authFetch('/api/work-records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(finalRecord),
          });
          if (res.status >= 400 && res.status < 500) {
            const err = await res.json().catch(() => ({}));
            setWorkRecords((prev) => prev.filter((r) => r.id !== finalRecord.id));
            isClientError = true;
            throw new Error(err.error || t.errors.networkError);
          }
          if (!res.ok) {
            throw new Error('Server error');
          }
        } catch (err) {
          if (isClientError) throw err;
          enqueueSyncOp({ type: 'upsert_work', entityId: finalRecord.id, payload: finalRecord });
          syncState = 'offline';
        }
      }
    }

    if (detectedWorkerName && detectedWorkerName.trim().length >= 2 && !workerName.trim()) {
      void handleSaveWorkerName(detectedWorkerName.trim());
    }

    const paymentsToSave: PaymentRecord[] = [];
    const customEntries = (initialPayments?.paymentEntries || []).filter(
      (entry) => Number.isFinite(entry.amount) && entry.amount > 0
    );

    if (customEntries.length > 0) {
      customEntries.forEach((entry, index) => {
        const cleanAmount = Math.round(entry.amount);
        const noteText = entry.note?.trim()
          ? `${entry.note.trim()} · ${finalRecord.workType}`
          : `${finalRecord.workType} (${finalRecord.date})`;
        paymentsToSave.push({
          id: `pay-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
          employerName: finalRecord.employerName,
          workRecordId: finalRecord.id,
          date:
            entry.date && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
              ? entry.date
              : finalRecord.date,
          amount: cleanAmount,
          type: entry.type || 'partial',
          notes: noteText,
          isDemo: isDemoMode ? true : undefined,
          createdAt: new Date(Date.now() + index).toISOString(),
        });
      });
    } else {
      const advanceAmt = Math.round(initialPayments?.advanceReceived || 0);
      const additionalAmt = Math.round(initialPayments?.additionalPaymentReceived || 0);
      const totalInitPaid = advanceAmt + additionalAmt;

      if (advanceAmt > 0) {
        paymentsToSave.push({
          id: `pay-${Date.now()}-adv-${Math.random().toString(36).slice(2, 6)}`,
          employerName: finalRecord.employerName,
          workRecordId: finalRecord.id,
          date: finalRecord.date,
          amount: advanceAmt,
          type: 'advance',
          notes: `${finalRecord.workType} (${finalRecord.date})`,
          isDemo: isDemoMode ? true : undefined,
          createdAt: new Date().toISOString(),
        });
      }
      if (additionalAmt > 0) {
        paymentsToSave.push({
          id: `pay-${Date.now()}-add-${Math.random().toString(36).slice(2, 6)}`,
          employerName: finalRecord.employerName,
          workRecordId: finalRecord.id,
          date: finalRecord.date,
          amount: additionalAmt,
          type: totalInitPaid >= finalRecord.expectedWage ? 'full' : 'partial',
          notes: `${finalRecord.workType} (${finalRecord.date})`,
          isDemo: isDemoMode ? true : undefined,
          createdAt: new Date().toISOString(),
        });
      }
    }

    const runningPayments = [...payments];
    for (const p of paymentsToSave) {
      if (!isDuplicatePaymentEntry(p, runningPayments)) {
        runningPayments.push(p);
        const finalPayment = isDemoMode ? { ...p, isDemo: true } : p;
        setPayments((prev) => [finalPayment, ...prev.filter((item) => item.id !== finalPayment.id)]);
        if (!isDemoMode) {
          if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
            enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
          } else {
            try {
              const payRes = await authFetch('/api/payments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalPayment),
              });
              if (!payRes.ok && payRes.status >= 500) {
                enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
              }
            } catch {
              enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
            }
          }
        }
      }
    }

    return syncState;
  };

  const handleUpdateRecord = async (record: WorkRecord) => {
    setWorkRecords((prev) => prev.map((r) => (r.id === record.id ? record : r)));
    if (isDemoMode) return;

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      enqueueSyncOp({ type: 'upsert_work', entityId: record.id, payload: record });
      return;
    }

    let isClientError = false;
    try {
      const res = await authFetch(`/api/work-records/${encodeURIComponent(record.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      if (res.status === 404) {
        enqueueSyncOp({ type: 'upsert_work', entityId: record.id, payload: record });
        return;
      }
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json().catch(() => ({}));
        isClientError = true;
        throw new Error(err.error || t.errors.networkError);
      }
      if (!res.ok) {
        enqueueSyncOp({ type: 'upsert_work', entityId: record.id, payload: record });
      }
    } catch (err) {
      if (isClientError) throw err;
      enqueueSyncOp({ type: 'upsert_work', entityId: record.id, payload: record });
    }
  };

  const handleDeleteRecord = async (id: string) => {
    setWorkRecords((prev) => prev.filter((r) => r.id !== id));
    if (isDemoMode) return;

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      enqueueSyncOp({ type: 'delete_work', entityId: id });
      return;
    }

    try {
      const res = await authFetch(`/api/work-records/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        enqueueSyncOp({ type: 'delete_work', entityId: id });
      }
    } catch {
      enqueueSyncOp({ type: 'delete_work', entityId: id });
    }
  };

  const handleAddPayment = async (payment: PaymentRecord) => {
    if (isDuplicatePaymentEntry(payment, payments)) {
      throw new Error(t.payments.duplicateError);
    }
    const finalPayment = isDemoMode ? { ...payment, isDemo: true } : payment;
    setPayments((prev) => [finalPayment, ...prev.filter((p) => p.id !== finalPayment.id)]);
    if (isDemoMode) return;

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
      return;
    }

    let isClientError = false;
    try {
      const res = await authFetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalPayment),
      });
      if (res.status >= 400 && res.status < 500) {
        const err = await res.json().catch(() => ({}));
        setPayments((prev) => prev.filter((p) => p.id !== finalPayment.id));
        isClientError = true;
        throw new Error(err.error || t.errors.networkError);
      }
      if (!res.ok) {
        enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
      }
    } catch (err) {
      if (isClientError) throw err;
      enqueueSyncOp({ type: 'upsert_payment', entityId: finalPayment.id, payload: finalPayment });
    }
  };

  const handleDeletePayment = async (id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
    if (isDemoMode) return;

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      enqueueSyncOp({ type: 'delete_payment', entityId: id });
      return;
    }

    try {
      const res = await authFetch(`/api/payments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        enqueueSyncOp({ type: 'delete_payment', entityId: id });
      }
    } catch {
      enqueueSyncOp({ type: 'delete_payment', entityId: id });
    }
  };

  const handleLoadDemo = async () => {
    const demo = createDemoRecords();
    if (!isDemoMode && authTokenRef.current) {
      await authFetch('/api/demo/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(demo),
      }).catch(() => null);
    }
    setWorkRecords((prev) => [
      ...demo.workRecords.filter((d) => !prev.some((p) => p.id === d.id)),
      ...prev,
    ]);
    setPayments((prev) => [
      ...demo.payments.filter((d) => !prev.some((p) => p.id === d.id)),
      ...prev,
    ]);
  };

  const handleClearDemo = async () => {
    if (!isDemoMode && authTokenRef.current) {
      await authFetch('/api/demo/clear', { method: 'POST' }).catch(() => null);
    }
    setWorkRecords((prev) => prev.filter((r) => !r.isDemo));
    setPayments((prev) => prev.filter((p) => !p.isDemo));
  };

  const handleSaveWorkerName = async (name: string) => {
    const clean = name.trim();
    setWorkerName(clean);
    if (isDemoMode) return;

    if (!isOnline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      enqueueSyncOp({ type: 'update_profile', entityId: 'profile', payload: clean });
      return;
    }

    try {
      const res = await authFetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerName: clean }),
      });
      if (res.ok && clean.length >= 2) {
        setAuthUser((prev) => (prev ? { ...prev, workerName: clean } : prev));
      } else if (!res.ok) {
        enqueueSyncOp({ type: 'update_profile', entityId: 'profile', payload: clean });
      }
    } catch {
      enqueueSyncOp({ type: 'update_profile', entityId: 'profile', payload: clean });
    }
  };

  const handleDeleteAllData = async () => {
    if (!isDemoMode && authTokenRef.current) {
      await authFetch('/api/data', { method: 'DELETE' }).catch(() => null);
    }
    setWorkRecords([]);
    setPayments([]);
    setWorkerName('');
    setSyncQueue([]);
    setReceiptRecordId(null);

    if (authUser) {
      const keys = getWorkerStorageKeys(authUser.workerId);
      localStorage.removeItem(keys.workRecords);
      localStorage.removeItem(keys.payments);
      localStorage.removeItem(keys.workerName);
      localStorage.removeItem(keys.syncQueue);
    }
  };

  const activeReceiptRecord = useMemo(
    () => recordsWithStatus.find((r) => r.id === receiptRecordId) || null,
    [recordsWithStatus, receiptRecordId]
  );

  // Require explicit sign-in OR explicit Demo Mode selection before showing personal ledger views
  if (!authUser && !isDemoMode) {
    return (
      <AuthScreen
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
        authStatus={authStatus}
        sessionNotice={sessionNotice}
        onAuthenticated={handleAuthenticated}
        onEnterDemoMode={handleEnterDemoMode}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2E9] text-[#172B4D] flex flex-col">
      <Navigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickSpeak={() => setActiveTab('diary')}
        t={t}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-24 md:pb-12">
        <LanguageBar
          language={language}
          onChangeLanguage={setLanguage}
          label={t.languageLabel}
          t={t}
          isOnline={isOnline}
          syncStatus={syncStatus}
          pendingCount={syncQueue.length}
          onSyncNow={() => void flushSyncQueue()}
          hideAmounts={hideAmounts}
          onToggleHideAmounts={() => setHideAmounts((prev) => !prev)}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
          authUser={authUser}
          isDemoMode={isDemoMode}
          onLogout={() => void handleLogout()}
          onExitDemoToAuth={handleExitDemoToAuth}
        />

        {isDemoMode && (
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#167D78]/30 text-sm text-[#172B4D]">
            <div className="flex items-center gap-2.5">
              <PlayCircle className="w-4 h-4 text-[#167D78] shrink-0" />
              <span className="font-medium">{t.auth.demoActiveBanner}</span>
            </div>
            <button
              type="button"
              onClick={handleExitDemoToAuth}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#172B4D] hover:bg-[#0F1E38] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.auth.signInFromDemoBtn}</span>
            </button>
          </div>
        )}

        <div className="pt-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              t={t}
              language={language}
              workerName={workerName || authUser?.workerName || ''}
              records={recordsWithStatus}
              payments={sortedPayments}
              todayDate={todayDate}
              hasDemoData={hasDemoData}
              hideAmounts={hideAmounts}
              onNavigate={setActiveTab}
              onLoadDemo={() => void handleLoadDemo()}
              onClearDemo={() => void handleClearDemo()}
              onOpenReceipt={(rec) => setReceiptRecordId(rec.id)}
            />
          )}

          {activeTab === 'diary' && (
            <VoiceDiaryView
              t={t}
              language={language}
              onChangeLanguage={setLanguage}
              todayDate={todayDate}
              knownEmployers={knownEmployers}
              workerName={workerName}
              isOnline={isOnline}
              onSaveRecord={handleSaveRecord}
            />
          )}

          {activeTab === 'calculator' && (
            <WageCalculatorView
              t={t}
              records={sortedWorkRecords}
              employerSummaries={employerSummaries}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentTrackerView
              t={t}
              todayDate={todayDate}
              knownEmployers={knownEmployers}
              employerSummaries={employerSummaries}
              payments={sortedPayments}
              hideAmounts={hideAmounts}
              onAddPayment={handleAddPayment}
              onDeletePayment={handleDeletePayment}
            />
          )}

          {activeTab === 'history' && (
            <WorkHistoryView
              t={t}
              records={recordsWithStatus}
              hideAmounts={hideAmounts}
              onUpdateRecord={handleUpdateRecord}
              onDeleteRecord={handleDeleteRecord}
              onOpenReceipt={(rec) => setReceiptRecordId(rec.id)}
            />
          )}

          {activeTab === 'rights' && (
            <RightsAssistantView t={t} language={language} isOnline={isOnline} />
          )}
        </div>
      </main>

      <footer className="border-t border-[#E3E1D8] bg-white py-5 mb-16 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#526077]">
          <span>ShramSaathi · {t.appTagline}</span>
          <button
            type="button"
            onClick={() => setIsPrivacyOpen(true)}
            className="inline-flex items-center gap-1.5 text-[#172B4D] hover:text-[#167D78] font-semibold transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-[#167D78]" />
            <span>{t.privacy.buttonLabel}</span>
          </button>
        </div>
      </footer>

      {activeReceiptRecord && (
        <WageReceiptModal
          t={t}
          record={activeReceiptRecord}
          allRecords={sortedWorkRecords}
          allPayments={sortedPayments}
          workerName={workerName}
          onSaveWorkerName={handleSaveWorkerName}
          onClose={() => setReceiptRecordId(null)}
        />
      )}

      {isPrivacyOpen && (
        <DataPrivacyModal
          t={t}
          workerName={workerName}
          workRecords={sortedWorkRecords}
          recordsWithStatus={recordsWithStatus}
          payments={sortedPayments}
          onDeleteAllData={handleDeleteAllData}
          onClose={() => setIsPrivacyOpen(false)}
        />
      )}
    </div>
  );
}
