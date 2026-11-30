import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit3,
  Globe,
  HelpCircle,
  Loader2,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { LANGUAGES, UIStrings } from '../i18n/translations';
import {
  ExtractedVoicePayment,
  LanguageCode,
  PaymentType,
  VoiceCapabilities,
  VoiceParseResult,
  VoiceStatus,
  WorkRecord,
} from '../types';
import { calculateExpectedWage, formatINR } from '../utils/calculations';
import {
  ApiResponseError,
  fetchJsonWithTimeout,
  getFriendlyApiErrorMessage,
  parseJsonApiResponse,
} from '../utils/api';
import { parseTranscriptLocally } from '../utils/localWageParser';
import { useVoiceEngine } from '../hooks/useVoiceEngine';

interface VoiceDiaryViewProps {
  t: UIStrings;
  language: LanguageCode;
  onChangeLanguage?: (lang: LanguageCode) => void;
  todayDate: string;
  knownEmployers: string[];
  workerName?: string;
  isOnline: boolean;
  onSaveRecord: (
    record: WorkRecord,
    initialPayments?: {
      advanceReceived?: number;
      additionalPaymentReceived?: number;
      paymentEntries?: ExtractedVoicePayment[];
    },
    detectedWorkerName?: string
  ) => Promise<'synced' | 'offline'>;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VoiceDiaryView: React.FC<VoiceDiaryViewProps> = ({
  t,
  language,
  onChangeLanguage,
  todayDate,
  knownEmployers,
  workerName = '',
  isOnline,
  onSaveRecord,
}) => {
  const voice = useVoiceEngine(language);
  const currentLangObj = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
    [language]
  );

  const employerInputRef = useRef<HTMLInputElement | null>(null);
  const formSectionRef = useRef<HTMLElement | null>(null);
  const saveLockRef = useRef(false);
  const lastSavedSignatureRef = useRef<string | null>(null);
  const draftIdRef = useRef<string>(
    `work-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );

  const [capabilities, setCapabilities] = useState<VoiceCapabilities | null>(null);
  const [transcript, setTranscript] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [parseResult, setParseResult] = useState<VoiceParseResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // Editable draft fields (never invented automatically)
  const [draftWorkerName, setDraftWorkerName] = useState(workerName);
  const [employerName, setEmployerName] = useState('');
  const [workType, setWorkType] = useState('');
  const [date, setDate] = useState(todayDate);
  const [workingDays, setWorkingDays] = useState('1');
  const [hoursInputMode, setHoursInputMode] = useState<'per-day' | 'total'>('per-day');
  const [hoursWorked, setHoursWorked] = useState('');
  const [agreedDailyWage, setAgreedDailyWage] = useState('');
  const [agreedHourlyWage, setAgreedHourlyWage] = useState('');
  const [advanceReceived, setAdvanceReceived] = useState('');
  const [additionalPaymentReceived, setAdditionalPaymentReceived] = useState('');
  const [extractedPayments, setExtractedPayments] = useState<ExtractedVoicePayment[]>([]);
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [postSaveSummary, setPostSaveSummary] = useState<{
    employer: string;
    expectedWage: number;
    receivedTotal: number;
    remainingDue: number;
    spokenText: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch('/api/voice/capabilities', { headers: { Accept: 'application/json' } })
      .then((res) => parseJsonApiResponse<VoiceCapabilities>(res))
      .then((data) => {
        setCapabilities(data);
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (workerName && !draftWorkerName) {
      setDraftWorkerName(workerName);
    }
  }, [workerName, draftWorkerName]);

  const effectiveStatus: VoiceStatus = useMemo(() => {
    if (isAnalyzing) return 'processing';
    if (voice.isPaused) return 'paused';
    if (voice.isRecording) return 'recording';
    if (apiError || voice.voiceError) return 'error';
    if (
      parseResult &&
      (parseResult.isUnclear ||
        parseResult.missingFields.length > 0 ||
        parseResult.extractionSource === 'local-fallback')
    ) {
      return 'needs-correction';
    }
    return voice.voiceStatus;
  }, [
    isAnalyzing,
    voice.isPaused,
    voice.isRecording,
    voice.voiceError,
    voice.voiceStatus,
    apiError,
    parseResult,
  ]);

  const statusMeta = useMemo(() => {
    switch (effectiveStatus) {
      case 'recording':
        return {
          label: t.diary.statusRecording,
          badgeClass: 'bg-red-50 text-red-700 border-red-200',
          icon: <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />,
        };
      case 'paused':
        return {
          label: t.diary.statusPaused,
          badgeClass: 'bg-[#FFF8EB] text-[#945A0A] border-[#E9A23B]/50',
          icon: <Pause className="w-3.5 h-3.5 text-[#B87314]" />,
        };
      case 'processing':
        return {
          label: t.diary.statusProcessing,
          badgeClass: 'bg-[#172B4D]/10 text-[#172B4D] border-[#172B4D]/20',
          icon: <Loader2 className="w-3.5 h-3.5 text-[#172B4D] animate-spin" />,
        };
      case 'completed':
        return {
          label: t.diary.statusCompleted,
          badgeClass: 'bg-[#167D78]/10 text-[#167D78] border-[#167D78]/25',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#167D78]" />,
        };
      case 'needs-correction':
        return {
          label: t.diary.statusNeedsCorrection,
          badgeClass: 'bg-[#FFF8EB] text-[#945A0A] border-[#E9A23B]/50',
          icon: <AlertCircle className="w-3.5 h-3.5 text-[#B87314]" />,
        };
      case 'error':
        return {
          label: t.diary.statusError,
          badgeClass: 'bg-red-50 text-red-700 border-red-200',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-red-600" />,
        };
      default:
        return {
          label: t.diary.statusReady,
          badgeClass: 'bg-[#F3F5F8] text-[#172B4D] border-[#E3E1D8]',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-[#167D78]" />,
        };
    }
  }, [effectiveStatus, t]);

  const syncPaymentsFromEntries = (entries: ExtractedVoicePayment[]) => {
    const adv = entries
      .filter((p) => p.type === 'advance')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const add = entries
      .filter((p) => p.type !== 'advance')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    setAdvanceReceived(adv > 0 ? String(Math.round(adv)) : '');
    setAdditionalPaymentReceived(add > 0 ? String(Math.round(add)) : '');
  };

  const applyParsedResult = (result: VoiceParseResult, fallbackTranscript?: string) => {
    setParseResult(result);
    if (result.transcript && result.transcript.trim()) {
      setTranscript(result.transcript);
    } else if (fallbackTranscript && fallbackTranscript.trim()) {
      setTranscript(fallbackTranscript.trim());
    }
    if (result.workerName && result.workerName.trim()) {
      setDraftWorkerName(result.workerName.trim());
    }
    setEmployerName(result.employerName ?? '');
    setWorkType(result.workType ?? '');
    setDate(result.date ?? todayDate);
    setWorkingDays(
      result.workingDays !== null && result.workingDays > 0 ? String(result.workingDays) : '1'
    );
    setHoursInputMode('per-day');
    setHoursWorked(result.hoursWorked !== null ? String(result.hoursWorked) : '');

    if (result.agreedHourlyWage !== null && result.agreedHourlyWage !== undefined && result.agreedHourlyWage > 0) {
      setAgreedHourlyWage(String(Math.round(result.agreedHourlyWage)));
      setAgreedDailyWage(
        result.agreedDailyWage !== null
          ? String(Math.round(result.agreedDailyWage))
          : String(Math.round(result.agreedHourlyWage * 8))
      );
    } else {
      setAgreedHourlyWage('');
      setAgreedDailyWage(result.agreedDailyWage !== null ? String(result.agreedDailyWage) : '');
    }

    const cleanEntries: ExtractedVoicePayment[] = Array.isArray(result.extractedPayments)
      ? result.extractedPayments
          .filter((p) => p && Number(p.amount) > 0)
          .map((p) => ({
            amount: Math.round(Number(p.amount)),
            type: p.type === 'advance' || p.type === 'full' ? p.type : 'partial',
            date: p.date || result.date || todayDate,
            note: p.note || null,
          }))
      : [];

    if (cleanEntries.length > 0) {
      setExtractedPayments(cleanEntries);
      syncPaymentsFromEntries(cleanEntries);
    } else {
      const synthesized: ExtractedVoicePayment[] = [];
      if (result.advanceReceived !== null && result.advanceReceived > 0) {
        synthesized.push({
          amount: Math.round(result.advanceReceived),
          type: 'advance',
          date: result.date || todayDate,
          note: null,
        });
      }
      if (result.additionalPaymentReceived !== null && result.additionalPaymentReceived > 0) {
        synthesized.push({
          amount: Math.round(result.additionalPaymentReceived),
          type: 'partial',
          date: result.date || todayDate,
          note: null,
        });
      }
      setExtractedPayments(synthesized);
      setAdvanceReceived(
        result.advanceReceived !== null && result.advanceReceived > 0
          ? String(Math.round(result.advanceReceived))
          : ''
      );
      setAdditionalPaymentReceived(
        result.additionalPaymentReceived !== null && result.additionalPaymentReceived > 0
          ? String(Math.round(result.additionalPaymentReceived))
          : ''
      );
    }

    setNotes(result.notes ?? '');
    setConfirmed(false);
    setFormError(null);
    setSaveSuccess(null);
    setPostSaveSummary(null);
    voice.setVoiceStatus(
      result.isUnclear || result.missingFields.length > 0 ? 'needs-correction' : 'completed'
    );
  };

  const handleAnalyzeTranscript = async (
    textToParse: string,
    options?: { forceLocalFallback?: boolean }
  ) => {
    const clean = textToParse.trim();
    if (!clean) {
      setApiError(t.errors.noSpeechDetected);
      voice.setVoiceStatus('error');
      return;
    }

    setTranscript(textToParse);
    setSaveSuccess(null);
    setPostSaveSummary(null);
    setApiError(null);
    setFallbackNotice(null);
    voice.setVoiceError(null);

    if (options?.forceLocalFallback || !isOnline) {
      const localResult = parseTranscriptLocally(clean, language, todayDate);
      applyParsedResult(localResult, clean);
      if (!isOnline) {
        setFallbackNotice(t.sync.offlineAiNote);
      }
      return;
    }

    setIsAnalyzing(true);
    try {
      const data = await fetchJsonWithTimeout<VoiceParseResult>(
        '/api/voice/parse-transcript',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            transcript: clean,
            language,
            todayDate,
          }),
        },
        t.errors.networkError,
        30000
      );
      applyParsedResult({ ...data, extractionSource: 'gemini' }, clean);
    } catch (err) {
      const friendlyMsg = getFriendlyApiErrorMessage(err, t.errors.networkError);
      const localFallback = parseTranscriptLocally(clean, language, todayDate);
      applyParsedResult(localFallback, clean);
      const isHtmlOrTimeout =
        err instanceof ApiResponseError &&
        (err.code === 'HTML_INSTEAD_OF_JSON' ||
          err.code === 'REQUEST_TIMEOUT' ||
          err.code === 'AI_TIMEOUT' ||
          err.code === 'QUOTA_EXCEEDED' ||
          err.status === 429);
      setFallbackNotice(
        isHtmlOrTimeout
          ? friendlyMsg
          : `${friendlyMsg}`
      );
      voice.setVoiceStatus('needs-correction');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAudioClipReady = async (
    audioBase64: string,
    mimeType: string,
    liveTranscriptFallback?: string
  ) => {
    const preservedLiveText = liveTranscriptFallback?.trim() || '';
    if (preservedLiveText) {
      setTranscript(preservedLiveText);
      await handleAnalyzeTranscript(preservedLiveText);
      return;
    }

    if (!audioBase64 || audioBase64.length < 2000) {
      voice.setVoiceError(t.errors.noSpeechDetected);
      voice.setVoiceStatus('error');
      return;
    }

    if (!isOnline) {
      setFallbackNotice(t.sync.offlineAiNote);
      voice.setVoiceStatus('needs-correction');
      return;
    }

    setIsAnalyzing(true);
    setApiError(null);
    setFallbackNotice(null);
    voice.setVoiceError(null);
    setSaveSuccess(null);
    setPostSaveSummary(null);

    try {
      const sttData = await fetchJsonWithTimeout<{ transcript: string }>(
        '/api/voice/transcribe-audio',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            audioBase64,
            mimeType,
            language,
            todayDate,
            transcribeOnly: true,
          }),
        },
        t.errors.genericMicError,
        30000
      );

      const recognizedText = (sttData.transcript || '').trim();
      if (!recognizedText) {
        voice.setVoiceError(t.errors.noSpeechDetected);
        voice.setVoiceStatus('error');
        setIsAnalyzing(false);
        return;
      }

      setTranscript(recognizedText);
      setIsAnalyzing(false);
      await handleAnalyzeTranscript(recognizedText);
    } catch (err) {
      const msg = getFriendlyApiErrorMessage(err, t.errors.networkError);
      voice.setVoiceError(msg);
      voice.setVoiceStatus('error');
      setIsAnalyzing(false);
    }
  };

  const handleStartRecording = () => {
    setApiError(null);
    setFallbackNotice(null);
    setSaveSuccess(null);
    setPostSaveSummary(null);
    void voice.startVoiceRecording({
      onAudioReady: (base64, mimeType, liveTranscriptFallback) => {
        if (liveTranscriptFallback) {
          setTranscript(liveTranscriptFallback);
        }
        void handleAudioClipReady(base64, mimeType, liveTranscriptFallback);
      },
      onTranscriptOnlyReady: (captured) => {
        setTranscript(captured);
        void handleAnalyzeTranscript(captured);
      },
    });
  };

  const handleStopRecording = () => {
    voice.stopVoiceRecording();
  };

  const handlePauseRecording = () => {
    voice.pauseVoiceRecording();
  };

  const handleResumeRecording = () => {
    voice.resumeVoiceRecording();
  };

  const handleCancelRecording = () => {
    setApiError(null);
    voice.cancelVoiceRecording();
  };

  const handleRetryRecording = () => {
    setApiError(null);
    setFallbackNotice(null);
    voice.resetVoiceStatus();
    handleStartRecording();
  };

  const handleUseSamplePhrase = () => {
    const phrase = currentLangObj.sampleVoicePhrase;
    setTranscript(phrase);
    void handleAnalyzeTranscript(phrase);
  };

  const handleAddPaymentRow = () => {
    const next: ExtractedVoicePayment[] = [
      ...extractedPayments,
      { amount: 0, type: 'partial', date, note: '' },
    ];
    setExtractedPayments(next);
  };

  const handleUpdatePaymentRow = (
    index: number,
    patch: Partial<ExtractedVoicePayment>
  ) => {
    const next = extractedPayments.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    setExtractedPayments(next);
    syncPaymentsFromEntries(next);
  };

  const handleRemovePaymentRow = (index: number) => {
    const next = extractedPayments.filter((_, idx) => idx !== index);
    setExtractedPayments(next);
    syncPaymentsFromEntries(next);
  };

  const handleAdvanceInputChange = (val: string) => {
    setAdvanceReceived(val);
    const numeric = Math.max(0, Math.round(Number(val) || 0));
    const nonAdvance = extractedPayments.filter((p) => p.type !== 'advance');
    const updated =
      numeric > 0
        ? [{ amount: numeric, type: 'advance' as PaymentType, date, note: null }, ...nonAdvance]
        : nonAdvance;
    setExtractedPayments(updated);
  };

  const handleAdditionalInputChange = (val: string) => {
    setAdditionalPaymentReceived(val);
    const numeric = Math.max(0, Math.round(Number(val) || 0));
    const advancesOnly = extractedPayments.filter((p) => p.type === 'advance');
    const updated =
      numeric > 0
        ? [...advancesOnly, { amount: numeric, type: 'partial' as PaymentType, date, note: null }]
        : advancesOnly;
    setExtractedPayments(updated);
  };

  const handleHourlyWageChange = (val: string) => {
    setAgreedHourlyWage(val);
    const num = Number(val);
    if (Number.isFinite(num) && num > 0) {
      setAgreedDailyWage(String(Math.round(num * 8)));
    }
  };

  const handleDailyWageChange = (val: string) => {
    setAgreedDailyWage(val);
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) {
      setAgreedHourlyWage('');
    } else if (agreedHourlyWage) {
      const hrNum = Number(agreedHourlyWage);
      if (Math.round(hrNum * 8) !== Math.round(num)) {
        setAgreedHourlyWage('');
      }
    }
  };

  const parsedDays = Number(workingDays);
  const validDays = Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : 0;
  const rawHoursInput = Number(hoursWorked);

  const effectiveHoursPerDay = useMemo(() => {
    if (!Number.isFinite(rawHoursInput) || rawHoursInput <= 0) return 0;
    if (hoursInputMode === 'total' && validDays > 0) {
      return Number((rawHoursInput / validDays).toFixed(2));
    }
    return rawHoursInput;
  }, [rawHoursInput, hoursInputMode, validDays]);

  const totalHoursLogged = useMemo(() => {
    if (validDays <= 0 || effectiveHoursPerDay <= 0) return 0;
    return Number((validDays * effectiveHoursPerDay).toFixed(2));
  }, [validDays, effectiveHoursPerDay]);

  const handleSwitchHoursMode = (nextMode: 'per-day' | 'total') => {
    if (nextMode === hoursInputMode) return;
    const days = validDays > 0 ? validDays : 1;
    if (Number.isFinite(rawHoursInput) && rawHoursInput > 0) {
      if (nextMode === 'total') {
        setHoursWorked(String(Number((rawHoursInput * days).toFixed(2))));
      } else {
        setHoursWorked(String(Number((rawHoursInput / days).toFixed(2))));
      }
    }
    setHoursInputMode(nextMode);
  };

  const parsedWage = Number(agreedDailyWage);
  const parsedHourlyWage = Number(agreedHourlyWage);
  const parsedAdvance = Math.max(0, Number(advanceReceived) || 0);
  const parsedAdditional = Math.max(0, Number(additionalPaymentReceived) || 0);

  const previewExpected = useMemo(() => {
    if (validDays > 0 && effectiveHoursPerDay > 0) {
      if (Number.isFinite(parsedHourlyWage) && parsedHourlyWage > 0) {
        return Math.round(totalHoursLogged * parsedHourlyWage);
      }
      if (Number.isFinite(parsedWage) && parsedWage > 0) {
        return Math.round(validDays * calculateExpectedWage(effectiveHoursPerDay, parsedWage));
      }
    }
    if (parseResult?.totalWageExplicit && parseResult.totalWageExplicit > 0) {
      return Math.round(parseResult.totalWageExplicit);
    }
    return 0;
  }, [
    validDays,
    effectiveHoursPerDay,
    parsedHourlyWage,
    parsedWage,
    totalHoursLogged,
    parseResult,
  ]);

  const totalPaymentsEntered = Math.round(parsedAdvance + parsedAdditional);
  const estimatedBalance = previewExpected - totalPaymentsEntered;

  const missingSet = new Set(parseResult?.missingFields || []);
  const isDraftCompleteForSave =
    Boolean(employerName.trim()) &&
    Boolean(workType.trim()) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    validDays > 0 &&
    effectiveHoursPerDay > 0 &&
    effectiveHoursPerDay <= 24 &&
    Number.isFinite(parsedWage) &&
    parsedWage > 0;

  // Live confirmation sentence synchronized with user edits
  const liveConfirmationSummary = useMemo(() => {
    const hasEditedCore =
      parseResult &&
      (employerName !== (parseResult.employerName ?? '') ||
        workType !== (parseResult.workType ?? '') ||
        hoursWorked !== (parseResult.hoursWorked !== null ? String(parseResult.hoursWorked) : '') ||
        agreedDailyWage !==
          (parseResult.agreedDailyWage !== null ? String(parseResult.agreedDailyWage) : '') ||
        workingDays !==
          (parseResult.workingDays !== null && parseResult.workingDays > 0
            ? String(parseResult.workingDays)
            : '1') ||
        parsedAdvance !== Math.round(parseResult.advanceReceived || 0) ||
        parsedAdditional !== Math.round(parseResult.additionalPaymentReceived || 0));

    if (parseResult?.confirmationSummary && !hasEditedCore && hoursInputMode === 'per-day') {
      return parseResult.confirmationSummary;
    }

    if (!employerName && !workType && !hoursWorked && !agreedDailyWage) {
      return '';
    }

    const empText = employerName.trim() || '...';
    const workText = workType.trim() || '...';
    const hrsText = totalHoursLogged > 0 ? `${totalHoursLogged}` : hoursWorked || '0';
    const wageText = agreedDailyWage ? formatINR(Number(agreedDailyWage)) : '₹0';
    const payText =
      parsedAdvance > 0 && parsedAdditional > 0
        ? `${formatINR(parsedAdvance)} advance and ${formatINR(parsedAdditional)} additional payment`
        : parsedAdvance > 0
          ? `${formatINR(parsedAdvance)} as an advance`
          : parsedAdditional > 0
            ? `${formatINR(parsedAdditional)} received`
            : '';

    if (language === 'kn') {
      return `ನೀವು ${empText} ಹತ್ತಿರ ${hrsText} ಗಂಟೆ ${workText} ಕೆಲಸ ಮಾಡಿದ್ದೀರಿ. ದಿನದ ಕೂಲಿ ${wageText}${
        totalPaymentsEntered > 0 ? `, ಪಡೆದ ಹಣ ${formatINR(totalPaymentsEntered)}` : ''
      }. ಈ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲೇ?`;
    }
    if (language === 'hi') {
      return `आपने ${empText} के पास ${hrsText} घंटे ${workText} काम किया। तय दिहाड़ी ${wageText}${
        totalPaymentsEntered > 0 ? `, प्राप्त राशि ${formatINR(totalPaymentsEntered)}` : ''
      }। क्या मैं यह रिकॉर्ड सेव करूँ?`;
    }
    if (language === 'ta') {
      return `நீங்கள் ${empText} இடத்தில் ${hrsText} மணி நேரம் ${workText} வேலை செய்தீர்கள். தினக்கூலி ${wageText}${
        totalPaymentsEntered > 0 ? `, பெற்ற தொகை ${formatINR(totalPaymentsEntered)}` : ''
      }. இதை சேமிக்கலாமா?`;
    }
    if (language === 'te') {
      return `మీరు ${empText} వద్ద ${hrsText} గంటలు ${workText} పని చేశారు. రోజు కూలీ ${wageText}${
        totalPaymentsEntered > 0 ? `, అందిన మొత్తం ${formatINR(totalPaymentsEntered)}` : ''
      }. ఈ రికార్డును సేవ్ చేయమంటారా?`;
    }

    return `You worked for ${empText} for ${hrsText} hours doing ${workText}. Your daily wage is ${wageText}${
      payText ? ` and you received ${payText}` : ''
    }. Should I save this record?`;
  }, [
    agreedDailyWage,
    employerName,
    hoursInputMode,
    hoursWorked,
    language,
    parseResult,
    parsedAdditional,
    parsedAdvance,
    totalHoursLogged,
    totalPaymentsEntered,
    workType,
    workingDays,
  ]);

  const handleListenSummary = () => {
    if (voice.isSpeaking) {
      voice.stopSpeaking();
      return;
    }
    if (!liveConfirmationSummary) return;
    void voice.speak(liveConfirmationSummary, language);
  };

  const handleReset = () => {
    setTranscript('');
    setParseResult(null);
    setEmployerName('');
    setWorkType('');
    setDate(todayDate);
    setWorkingDays('1');
    setHoursInputMode('per-day');
    setHoursWorked('');
    setAgreedDailyWage('');
    setAgreedHourlyWage('');
    setAdvanceReceived('');
    setAdditionalPaymentReceived('');
    setExtractedPayments([]);
    setNotes('');
    setConfirmed(false);
    setFormError(null);
    setApiError(null);
    setFallbackNotice(null);
    setSaveSuccess(null);
    draftIdRef.current = `work-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    voice.resetVoiceStatus();
  };

  const buildPostSaveSpeech = (
    emp: string,
    expected: number,
    paid: number,
    due: number
  ): string => {
    if (language === 'kn') {
      return `${emp} ದಾಖಲೆ ಉಳಿಸಲಾಗಿದೆ. ಒಟ್ಟು ಕೂಲಿ ${expected} ರೂಪಾಯಿ, ಪಡೆದ ಹಣ ${paid} ರೂಪಾಯಿ, ಬಾಕಿ ${due} ರೂಪಾಯಿ.`;
    }
    if (language === 'hi') {
      return `${emp} का रिकॉर्ड सेव हो गया है। कुल मजदूरी ${expected} रुपये, प्राप्त राशि ${paid} रुपये, बकाया ${due} रुपये।`;
    }
    if (language === 'ta') {
      return `${emp} பதிவு சேமிக்கப்பட்டது. மொத்த கூலி ${expected} ரூபாய், பெற்றது ${paid} ரூபாய், நிலுவை ${due} ரூபாய்.`;
    }
    if (language === 'te') {
      return `${emp} రికార్డు సేవ్ చేయబడింది. మొత్తం కూలీ ${expected} రూపాయలు, అందినది ${paid} రూపాయలు, బకాయి ${due} రూపాయలు.`;
    }
    return `Saved work record for ${emp}. Expected wage ${expected} rupees, received ${paid} rupees, remaining balance ${due} rupees.`;
  };

  const saveValidatedRecord = async () => {
    if (saveLockRef.current) return;
    setFormError(null);
    setSaveSuccess(null);

    if (
      !employerName.trim() ||
      !workType.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(parsedDays) ||
      parsedDays <= 0 ||
      parsedDays > 365 ||
      !Number.isFinite(effectiveHoursPerDay) ||
      effectiveHoursPerDay <= 0 ||
      effectiveHoursPerDay > 24 ||
      !Number.isFinite(parsedWage) ||
      parsedWage <= 0
    ) {
      setFormError(t.diary.validationError);
      return;
    }

    const saveSignature = [
      employerName.trim().toLowerCase(),
      workType.trim().toLowerCase(),
      date,
      Number(parsedDays.toFixed(1)),
      totalHoursLogged,
      Math.round(parsedWage),
      Math.round(parsedAdvance),
      Math.round(parsedAdditional),
    ].join('|');

    if (lastSavedSignatureRef.current === saveSignature) {
      setFormError(t.diary.duplicateRecordError);
      return;
    }

    saveLockRef.current = true;
    setIsSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const computedExpected =
        Number.isFinite(parsedHourlyWage) && parsedHourlyWage > 0
          ? Math.round(totalHoursLogged * parsedHourlyWage)
          : Math.round(parsedDays * calculateExpectedWage(effectiveHoursPerDay, parsedWage));

      const hourlyNote =
        Number.isFinite(parsedHourlyWage) && parsedHourlyWage > 0
          ? `Hourly rate ₹${Math.round(parsedHourlyWage)}/hr`
          : '';
      const combinedNotes = [notes.trim(), hourlyNote].filter(Boolean).join(' · ');

      const newRecord: WorkRecord = {
        id: draftIdRef.current,
        employerName: employerName.trim(),
        workType: workType.trim(),
        date,
        workingDays: Number(parsedDays.toFixed(1)),
        hoursWorked: totalHoursLogged,
        agreedDailyWage: Math.round(parsedWage),
        expectedWage: computedExpected,
        notes: combinedNotes || undefined,
        rawTranscript: transcript.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const cleanEntries = extractedPayments.filter((p) => Number(p.amount) > 0);
      const hasPayments = totalPaymentsEntered > 0 || cleanEntries.length > 0;
      const paymentPayload = hasPayments
        ? {
            advanceReceived: Math.round(parsedAdvance),
            additionalPaymentReceived: Math.round(parsedAdditional),
            paymentEntries: cleanEntries.length > 0 ? cleanEntries : undefined,
          }
        : undefined;

      const saveResult = await onSaveRecord(
        newRecord,
        paymentPayload,
        draftWorkerName.trim() || undefined
      );

      lastSavedSignatureRef.current = saveSignature;

      const spokenText = buildPostSaveSpeech(
        newRecord.employerName,
        computedExpected,
        totalPaymentsEntered,
        computedExpected - totalPaymentsEntered
      );

      handleReset();
      setPostSaveSummary({
        employer: newRecord.employerName,
        expectedWage: computedExpected,
        receivedTotal: totalPaymentsEntered,
        remainingDue: computedExpected - totalPaymentsEntered,
        spokenText,
      });
      setSaveSuccess(
        saveResult === 'offline'
          ? t.sync.savedOfflineNote
          : hasPayments
            ? t.diary.autoPaymentSavedNote
            : t.diary.savedSuccess
      );

      void voice.speak(spokenText, language);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.errors.networkError);
    } finally {
      saveLockRef.current = false;
      setIsSaving(false);
    }
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || saveLockRef.current) return;
    if (!confirmed) {
      setFormError(t.diary.confirmCheckbox);
      return;
    }
    await saveValidatedRecord();
  };

  const handleQuickConfirmCardSave = async () => {
    if (isSaving || saveLockRef.current) return;
    setConfirmed(true);
    await saveValidatedRecord();
  };

  const focusEditDetails = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      employerInputRef.current?.focus();
    }, 150);
  };

  const isCurrentlyRecording = voice.isRecording;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D]">
            {t.diary.title}
          </h1>
          <p className="mt-1 text-base text-[#5A677D]">{t.diary.subtitle}</p>
        </div>
        <div
          role="status"
          aria-live="polite"
          className={`inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl border text-xs font-semibold ${statusMeta.badgeClass}`}
        >
          {statusMeta.icon}
          <span>{statusMeta.label}</span>
          {(isCurrentlyRecording || voice.isPaused) && (
            <span className="font-mono-tabular ml-0.5 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTimer(voice.recordingSeconds)}
            </span>
          )}
        </div>
      </div>

      {!isOnline && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/45 text-sm text-[#172B4D] flex items-start gap-3"
        >
          <WifiOff className="w-5 h-5 text-[#B87314] shrink-0 mt-0.5" />
          <span>{t.sync.offlineAiNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Multilingual Voice Studio & Transcript */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E3E1D8] p-5 sm:p-6 space-y-5 shadow-xs">
          {/* Language Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A677D]">
                <Globe className="w-3.5 h-3.5 text-[#167D78]" />
                <span>{t.diary.selectLanguageLabel}</span>
              </span>
              <span className="text-xs font-medium text-[#172B4D]">
                {currentLangObj.nativeName} · {currentLangObj.name}
              </span>
            </div>

            {onChangeLanguage && (
              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={t.diary.selectLanguageLabel}>
                {LANGUAGES.map((lang) => {
                  const selected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      disabled={isCurrentlyRecording || voice.isPaused || isAnalyzing}
                      onClick={() => onChangeLanguage(lang.code)}
                      className={`min-h-[44px] px-1.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        selected
                          ? 'bg-[#172B4D] border-[#172B4D] text-white'
                          : 'bg-[#F5F2E9]/70 hover:bg-[#ECE8DA] border-[#E3E1D8] text-[#172B4D]'
                      } disabled:opacity-50`}
                    >
                      {lang.nativeName}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Warm Cream FinTech Microphone Stage */}
          <div className="rounded-2xl bg-[#F5F2E9] border border-[#E3E1D8] p-5 sm:p-6">
            {!isCurrentlyRecording && !voice.isPaused ? (
              <div className="flex flex-col items-center text-center space-y-3.5">
                <button
                  type="button"
                  onClick={handleStartRecording}
                  disabled={isAnalyzing}
                  aria-label={isAnalyzing ? t.diary.analyzingText : t.diary.liveMicBtn}
                  className="w-24 h-24 rounded-full bg-[#167D78] hover:bg-[#126863] active:scale-95 disabled:opacity-60 text-white flex items-center justify-center shadow-md ring-8 ring-[#167D78]/15 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B4D]"
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-9 h-9 animate-spin" />
                  ) : (
                    <Mic className="w-9 h-9" />
                  )}
                </button>
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold text-[#172B4D]">
                    {isAnalyzing ? t.diary.analyzingText : t.diary.liveMicBtn}
                  </p>
                  <p className="text-xs text-[#5A677D]">
                    {currentLangObj.nativeName} ({currentLangObj.name})
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div
                    aria-label="Audio level waveform"
                    className={`flex items-center gap-1 h-14 flex-1 px-3 rounded-xl bg-white border ${
                      voice.isPaused ? 'border-[#E9A23B]/60' : 'border-red-200'
                    }`}
                  >
                    {voice.waveformLevels.map((level, idx) => (
                      <span
                        key={idx}
                        className={`flex-1 rounded-full transition-all duration-75 ${
                          voice.isPaused ? 'bg-[#E9A23B]' : 'bg-red-600'
                        }`}
                        style={{ height: `${Math.round(level * 100)}%` }}
                      />
                    ))}
                  </div>
                  <span
                    className={`font-mono-tabular text-base font-bold shrink-0 px-3 py-2 rounded-xl bg-white border ${
                      voice.isPaused
                        ? 'text-[#945A0A] border-[#E9A23B]/60'
                        : 'text-red-700 border-red-200'
                    }`}
                  >
                    {formatTimer(voice.recordingSeconds)}
                  </span>
                </div>

                {voice.interimTranscript && (
                  <p className="text-sm text-[#172B4D] bg-white rounded-xl px-3.5 py-2.5 border border-[#E3E1D8]">
                    “{voice.interimTranscript}”
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="flex-1 min-w-[140px] min-h-[48px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current shrink-0" />
                    <span>{t.diary.stopAndProcessBtn}</span>
                  </button>

                  {voice.supportsPauseResume && (
                    <button
                      type="button"
                      onClick={voice.isPaused ? handleResumeRecording : handlePauseRecording}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      {voice.isPaused ? (
                        <>
                          <Play className="w-4 h-4 shrink-0" />
                          <span>{t.diary.resumeRecordingBtn}</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-4 h-4 shrink-0" />
                          <span>{t.diary.pauseRecordingBtn}</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCancelRecording}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-[#172B4D] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <X className="w-4 h-4 shrink-0" />
                    <span>{t.diary.cancelRecordingBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Processing Feedback */}
          {isAnalyzing && (
            <div className="p-3.5 rounded-xl bg-[#172B4D]/5 border border-[#172B4D]/15 text-sm text-[#172B4D] flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-[#167D78] shrink-0" />
              <span>{t.diary.analyzingText}</span>
            </div>
          )}

          {/* Microphone / Speech Error Recovery */}
          {voice.voiceError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/50 text-sm text-[#172B4D] space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#B87314] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block text-xs uppercase tracking-wide text-[#945A0A]">
                    Speech Recognition
                  </span>
                  <span>{voice.voiceError}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRetryRecording}
                  disabled={isAnalyzing || isCurrentlyRecording}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E9A23B]/60 hover:bg-[#F5F2E9] text-xs font-semibold text-[#172B4D] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#B87314]" />
                  <span>{t.diary.retryRecordingBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={focusEditDetails}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] text-xs font-semibold text-white transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#E9A23B]" />
                  <span>{t.diary.manualEditAlternativeBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Unrecoverable API Error (only when extraction could not run) */}
          {apiError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-950 space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    transcript.trim()
                      ? void handleAnalyzeTranscript(transcript)
                      : handleRetryRecording()
                  }
                  disabled={isAnalyzing || isCurrentlyRecording}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-red-200 hover:bg-red-100/60 text-xs font-semibold text-red-900 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-red-700" />
                  <span>
                    {transcript.trim() ? t.diary.retryAiExtractBtn : t.diary.retryRecordingBtn}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={focusEditDetails}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] text-white text-xs font-semibold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#E9A23B]" />
                  <span>{t.diary.manualEditAlternativeBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Transparent Amber Fallback Notice (when Local Fallback rescued AI error/HTML/offline) */}
          {fallbackNotice && (
            <div
              role="status"
              className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/55 text-sm text-[#172B4D] space-y-2.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#B87314] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-semibold block text-xs text-[#945A0A]">
                    {t.diary.fallbackNoticeTitle}
                  </span>
                  <p className="text-xs text-[#5A677D] leading-relaxed">{fallbackNotice}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {transcript.trim() && isOnline && (
                  <button
                    type="button"
                    onClick={() => void handleAnalyzeTranscript(transcript)}
                    disabled={isAnalyzing || isCurrentlyRecording}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] text-white text-xs font-semibold transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E9A23B]" />
                    <span>{t.diary.retryAiExtractBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={focusEditDetails}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white border border-[#E9A23B]/60 hover:bg-[#F5F2E9] text-[#172B4D] text-xs font-semibold transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#B87314]" />
                  <span>{t.diary.manualEditAlternativeBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Editable Transcript / Manual Text Entry */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="voice-transcript"
                className="block text-sm font-semibold text-[#172B4D]"
              >
                {t.diary.transcriptLabel}
              </label>
              {capabilities && !capabilities.geminiConfigured && (
                <span className="text-xs text-[#B87314] font-medium">
                  AI key unavailable
                </span>
              )}
            </div>
            <textarea
              id="voice-transcript"
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={t.diary.transcriptPlaceholder}
              className="w-full rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-[#848E9F] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
            />
            <p className="text-xs text-[#5A677D]">{t.diary.editTranscriptHint}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => void handleAnalyzeTranscript(transcript)}
                disabled={isAnalyzing || isCurrentlyRecording || voice.isPaused || !transcript.trim()}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#172B4D] hover:bg-[#0F1E38] disabled:opacity-40 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#E9A23B]" />
                <span>{t.diary.analyzeTextBtn}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void handleAnalyzeTranscript(transcript, { forceLocalFallback: true })
                }
                disabled={isAnalyzing || isCurrentlyRecording || voice.isPaused || !transcript.trim()}
                className="w-full min-h-[48px] px-3 py-2.5 rounded-xl bg-[#F3F5F8] hover:bg-[#EAEEF4] border border-[#E3E1D8] disabled:opacity-40 text-[#172B4D] text-xs font-semibold transition-colors"
              >
                Extract Locally (No AI)
              </button>
            </div>
          </div>

          {/* Sample Phrase Helper */}
          <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8] space-y-2.5">
            <p className="text-xs font-semibold text-[#5A677D]">{t.diary.sampleLabel}</p>
            <p className="text-sm text-[#172B4D] leading-relaxed">
              “{currentLangObj.sampleVoicePhrase}”
            </p>
            <button
              type="button"
              onClick={handleUseSamplePhrase}
              disabled={isAnalyzing || isCurrentlyRecording || voice.isPaused}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E3E1D8] hover:border-[#167D78] text-xs font-semibold text-[#172B4D] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#167D78]" />
              <span>{t.diary.trySampleBtn}</span>
            </button>
          </div>
        </section>

        {/* Right Column: Confirmation Summary, Clarification & Editable Form */}
        <section
          ref={formSectionRef}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E3E1D8] p-5 sm:p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F3F5F8]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[#172B4D]">
                  {t.diary.reviewTitle}
                </h2>
                {parseResult?.extractionSource === 'gemini' && (
                  <span className="text-xs font-semibold text-[#167D78]">
                    · {t.diary.aiExtractedBadge}
                  </span>
                )}
                {parseResult?.extractionSource === 'local-fallback' && (
                  <span className="text-xs font-semibold text-[#B87314]">
                    · {t.diary.fallbackExtractedBadge}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#5A677D] mt-0.5">{t.diary.reviewSubtitle}</p>
            </div>
            {liveConfirmationSummary && (
              <button
                type="button"
                onClick={handleListenSummary}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#167D78]/10 hover:bg-[#167D78]/15 text-[#167D78] text-xs font-semibold transition-colors shrink-0"
              >
                {voice.isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>{t.rights.stopListenBtn}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>{t.diary.listenSummaryBtn}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {saveSuccess && (
            <div
              role="status"
              className="p-4 rounded-xl bg-[#167D78]/10 border border-[#167D78]/30 text-sm text-[#172B4D] space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#167D78] shrink-0" />
                <span className="font-semibold">{saveSuccess}</span>
              </div>
              {postSaveSummary && (
                <div className="pt-2 border-t border-[#167D78]/20 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[#5A677D] block">
                      {t.diary.calculatedExpectedLabel}
                    </span>
                    <strong className="font-mono-tabular text-sm text-[#172B4D]">
                      {formatINR(postSaveSummary.expectedWage)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#5A677D] block">
                      {t.diary.paymentsPreviewLabel}
                    </span>
                    <strong className="font-mono-tabular text-sm text-[#167D78]">
                      {formatINR(postSaveSummary.receivedTotal)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#5A677D] block">
                      {t.diary.balancePreviewLabel}
                    </span>
                    <strong className="font-mono-tabular text-sm text-[#B87314]">
                      {formatINR(postSaveSummary.remainingDue)}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Voice Clarification Questions / Missing Info */}
          {parseResult &&
            (parseResult.isUnclear ||
              parseResult.missingFields.length > 0 ||
              (parseResult.clarificationQuestions &&
                parseResult.clarificationQuestions.length > 0)) && (
              <div className="p-4 rounded-xl bg-[#FFF8EB] border border-[#E9A23B]/45 text-sm text-[#172B4D] space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <HelpCircle className="w-4 h-4 text-[#B87314] shrink-0" />
                  <span>
                    {parseResult.isUnclear
                      ? t.diary.unclearWarning
                      : t.diary.clarificationTitle}
                  </span>
                </div>
                {parseResult.clarificationQuestions?.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1 text-[#5A677D]">
                    {parseResult.clarificationQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                ) : (
                  parseResult.followUpPrompt && (
                    <p className="text-[#5A677D]">{parseResult.followUpPrompt}</p>
                  )
                )}
              </div>
            )}

          {/* Clear Voice Confirmation Card (Confirm / Edit / Cancel) */}
          {liveConfirmationSummary && (
            <div className="p-4 rounded-xl bg-[#F5F2E9] border border-[#E3E1D8] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#172B4D]">
                  {t.diary.confirmationCardTitle}
                </span>
                <button
                  type="button"
                  onClick={handleListenSummary}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#167D78] hover:text-[#126863]"
                >
                  {voice.isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {voice.isSpeaking ? t.rights.stopListenBtn : t.diary.listenSummaryBtn}
                  </span>
                </button>
              </div>
              <p className="text-sm font-medium text-[#172B4D] leading-relaxed">
                “{liveConfirmationSummary}”
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleQuickConfirmCardSave()}
                  disabled={isSaving || !isDraftCompleteForSave}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#167D78] hover:bg-[#126863] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.diary.confirmSaveBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={focusEditDetails}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-[#172B4D] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t.diary.editDetailsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-[#5A677D] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.diary.cancelConfirmBtn}</span>
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleConfirmSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="diary-employer"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.employerLabel} *
                </label>
                <input
                  ref={employerInputRef}
                  id="diary-employer"
                  type="text"
                  list="known-employers-list"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  placeholder={t.diary.employerPlaceholder}
                  className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20 ${
                    missingSet.has('employerName') && !employerName
                      ? 'border-[#E9A23B] bg-[#FFF8EB]'
                      : 'border-[#D4D2C7] bg-white'
                  }`}
                />
                <datalist id="known-employers-list">
                  {knownEmployers.map((emp) => (
                    <option key={emp} value={emp} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="diary-worktype"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.workTypeLabel} *
                </label>
                <input
                  id="diary-worktype"
                  type="text"
                  value={workType}
                  onChange={(e) => setWorkType(e.target.value)}
                  placeholder={t.diary.workTypePlaceholder}
                  className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20 ${
                    missingSet.has('workType') && !workType
                      ? 'border-[#E9A23B] bg-[#FFF8EB]'
                      : 'border-[#D4D2C7] bg-white'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="diary-date"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.dateLabel} *
                </label>
                <input
                  id="diary-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="diary-days"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.workingDaysLabel} *
                </label>
                <input
                  id="diary-days"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="365"
                  value={workingDays}
                  onChange={(e) => setWorkingDays(e.target.value)}
                  placeholder="1"
                  className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20 ${
                    missingSet.has('workingDays') && (!workingDays || workingDays === '1')
                      ? 'border-[#E9A23B] bg-[#FFF8EB]'
                      : 'border-[#D4D2C7] bg-white'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="diary-hours"
                    className="block text-sm font-medium text-[#172B4D]"
                  >
                    {hoursInputMode === 'total'
                      ? t.diary.hoursInputModeTotal
                      : validDays > 1
                        ? t.diary.hoursPerDayLabel
                        : t.diary.hoursLabel}{' '}
                    *
                  </label>
                  {validDays > 1 && (
                    <div className="inline-flex rounded-lg border border-[#E3E1D8] bg-[#F3F5F8] p-0.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSwitchHoursMode('per-day')}
                        className={`px-2 py-0.5 rounded-md transition-colors ${
                          hoursInputMode === 'per-day'
                            ? 'bg-white text-[#172B4D] shadow-2xs'
                            : 'text-[#5A677D]'
                        }`}
                      >
                        {t.diary.hoursInputModePerDay}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchHoursMode('total')}
                        className={`px-2 py-0.5 rounded-md transition-colors ${
                          hoursInputMode === 'total'
                            ? 'bg-white text-[#172B4D] shadow-2xs'
                            : 'text-[#5A677D]'
                        }`}
                      >
                        {t.diary.hoursInputModeTotal}
                      </button>
                    </div>
                  )}
                </div>
                <input
                  id="diary-hours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max={hoursInputMode === 'total' ? '8760' : '24'}
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(e.target.value)}
                  placeholder="8"
                  className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20 ${
                    missingSet.has('hoursWorked') && !hoursWorked
                      ? 'border-[#E9A23B] bg-[#FFF8EB]'
                      : 'border-[#D4D2C7] bg-white'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="diary-wage"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.wageLabel} *
                </label>
                <input
                  id="diary-wage"
                  type="number"
                  min="1"
                  step="1"
                  value={agreedDailyWage}
                  onChange={(e) => handleDailyWageChange(e.target.value)}
                  placeholder="800"
                  className={`w-full min-h-[46px] rounded-xl border px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20 ${
                    missingSet.has('agreedDailyWage') && !agreedDailyWage
                      ? 'border-[#E9A23B] bg-[#FFF8EB]'
                      : 'border-[#D4D2C7] bg-white'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="diary-hourly-wage"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.hourlyWageLabel}
                </label>
                <input
                  id="diary-hourly-wage"
                  type="number"
                  min="0"
                  step="1"
                  value={agreedHourlyWage}
                  onChange={(e) => handleHourlyWageChange(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="diary-advance"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.advanceReceivedLabel}
                </label>
                <input
                  id="diary-advance"
                  type="number"
                  min="0"
                  step="1"
                  value={advanceReceived}
                  onChange={(e) => handleAdvanceInputChange(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="diary-additional-payment"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.additionalPaymentLabel}
                </label>
                <input
                  id="diary-additional-payment"
                  type="number"
                  min="0"
                  step="1"
                  value={additionalPaymentReceived}
                  onChange={(e) => handleAdditionalInputChange(e.target.value)}
                  placeholder="0"
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 font-mono-tabular text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="diary-worker-name"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.workerNameLabel}
                </label>
                <input
                  id="diary-worker-name"
                  type="text"
                  value={draftWorkerName}
                  onChange={(e) => setDraftWorkerName(e.target.value)}
                  placeholder={t.receipt.workerNamePlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="diary-notes"
                  className="block text-sm font-medium text-[#172B4D] mb-1"
                >
                  {t.diary.notesLabel}
                </label>
                <input
                  id="diary-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.diary.notesPlaceholder}
                  className="w-full min-h-[46px] rounded-xl border border-[#D4D2C7] bg-white px-3.5 py-2 text-sm text-[#172B4D] focus:border-[#167D78] focus:outline-none focus:ring-2 focus:ring-[#167D78]/20"
                />
              </div>
            </div>

            {/* Multiple Extracted Payment Entries Breakdown */}
            <div className="p-4 rounded-xl bg-[#F3F5F8] border border-[#E3E1D8] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#172B4D]">
                  {t.diary.extractedPaymentsTitle}
                </span>
                <button
                  type="button"
                  onClick={handleAddPaymentRow}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1 rounded-lg bg-white border border-[#E3E1D8] hover:border-[#167D78] text-xs font-semibold text-[#172B4D] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#167D78]" />
                  <span>{t.payments.addTitle}</span>
                </button>
              </div>

              {extractedPayments.length > 0 && (
                <div className="space-y-2">
                  {extractedPayments.map((entry, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-[#E3E1D8]"
                    >
                      <select
                        value={entry.type}
                        onChange={(e) =>
                          handleUpdatePaymentRow(idx, {
                            type: e.target.value as PaymentType,
                          })
                        }
                        aria-label="Payment type"
                        className="col-span-4 min-h-[40px] rounded-lg border border-[#D4D2C7] px-2 text-xs text-[#172B4D]"
                      >
                        <option value="advance">{t.payments.typeAdvance}</option>
                        <option value="partial">{t.payments.typePartial}</option>
                        <option value="full">{t.payments.typeFull}</option>
                      </select>
                      <input
                        type="number"
                        min="0"
                        value={entry.amount || ''}
                        onChange={(e) =>
                          handleUpdatePaymentRow(idx, {
                            amount: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        placeholder="₹"
                        aria-label="Payment amount"
                        className="col-span-3 min-h-[40px] rounded-lg border border-[#D4D2C7] px-2 font-mono-tabular text-xs text-[#172B4D]"
                      />
                      <input
                        type="text"
                        value={entry.note || ''}
                        onChange={(e) =>
                          handleUpdatePaymentRow(idx, { note: e.target.value })
                        }
                        placeholder={t.payments.notesLabel}
                        aria-label="Payment note"
                        className="col-span-4 min-h-[40px] rounded-lg border border-[#D4D2C7] px-2 text-xs text-[#172B4D]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePaymentRow(idx)}
                        aria-label="Remove payment entry"
                        className="col-span-1 min-h-[40px] flex items-center justify-center rounded-lg text-[#5A677D] hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Deep Navy Calculated Preview */}
            <div className="p-4 rounded-xl bg-[#172B4D] text-white space-y-2">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-sm font-medium text-white/85">
                    {t.diary.calculatedExpectedLabel}
                  </span>
                  {totalHoursLogged > 0 && (
                    <span className="block text-xs text-white/70 font-mono-tabular mt-0.5">
                      {validDays}d · {effectiveHoursPerDay}h/d · {totalHoursLogged}{' '}
                      {t.diary.totalHoursHint}
                    </span>
                  )}
                  {parseResult?.totalWageExplicit !== null &&
                    parseResult?.totalWageExplicit !== undefined &&
                    parseResult.totalWageExplicit > 0 && (
                      <span className="block text-xs text-[#E9A23B] font-mono-tabular mt-0.5">
                        {t.diary.totalWageExplicitLabel}:{' '}
                        {formatINR(parseResult.totalWageExplicit)}
                      </span>
                    )}
                </div>
                <span className="font-mono-tabular text-xl font-bold text-white">
                  {formatINR(previewExpected)}
                </span>
              </div>

              <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-4 text-sm">
                <span className="text-white/75">{t.diary.paymentsPreviewLabel}</span>
                <span className="font-mono-tabular font-semibold text-[#5CE1D7]">
                  -{formatINR(totalPaymentsEntered)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 text-sm font-semibold">
                <span className="text-white">{t.diary.balancePreviewLabel}</span>
                <span
                  className={`font-mono-tabular font-bold ${
                    estimatedBalance > 0 ? 'text-[#E9A23B]' : 'text-[#5CE1D7]'
                  }`}
                >
                  {formatINR(estimatedBalance)}
                </span>
              </div>
            </div>

            {/* Confirmation Checkbox */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E3E1D8] hover:bg-[#F3F5F8] cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded border-[#D4D2C7] text-[#167D78] focus:ring-[#167D78]"
              />
              <span className="text-sm font-medium text-[#172B4D]">
                {t.diary.confirmCheckbox}
              </span>
            </label>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#167D78] hover:bg-[#126863] disabled:opacity-50 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{t.diary.confirmSaveBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-[#F3F5F8] border border-[#E3E1D8] text-[#172B4D] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.diary.resetBtn}</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
