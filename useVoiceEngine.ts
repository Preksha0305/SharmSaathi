import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGES, TRANSLATIONS } from '../i18n/translations';
import { LanguageCode, VoiceStatus } from '../types';
import { parseJsonApiResponse } from '../utils/api';

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [altIndex: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

const DEFAULT_WAVEFORM = new Array(16).fill(0.12);
const MIN_VALID_AUDIO_BYTES = 1500;
const RANKED_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/ogg;codecs=opus',
  'audio/mp4',
  'audio/wav',
];
const SUPPORTED_CLEAN_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/wav',
  'audio/mp4',
  'audio/ogg',
  'audio/mpeg',
  'audio/aac',
  'audio/flac',
]);

function normalizeAudioMimeType(rawMime: string | undefined): string {
  const base = (rawMime || '').split(';')[0].trim().toLowerCase();
  if (base === 'audio/wave' || base === 'audio/x-wav') return 'audio/wav';
  if (base === 'audio/x-m4a' || base === 'audio/m4a') return 'audio/mp4';
  if (base === 'audio/mp3') return 'audio/mpeg';
  return base;
}

async function blobToCleanBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function useVoiceEngine(language: LanguageCode) {
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('ready');
  const [isListening, setIsListening] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [waveformLevels, setWaveformLevels] = useState<number[]>(DEFAULT_WAVEFORM);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const finalBufferRef = useRef('');
  const latestTranscriptRef = useRef('');
  const recordingStartedAtRef = useRef<number>(0);
  const accumulatedElapsedMsRef = useRef<number>(0);
  const isPausedRef = useRef(false);
  const cancelledRef = useRef(false);
  const recognitionErrorOccurredRef = useRef(false);

  const supportsLiveSpeech = Boolean(getSpeechRecognitionCtor());
  const supportsAudioClip =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';
  const supportsPauseResume =
    supportsAudioClip && typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.prototype.pause === 'function';

  const getLocale = useCallback((lang: LanguageCode) => {
    return LANGUAGES.find((l) => l.code === lang)?.speechLocale || 'en-IN';
  }, []);

  const mapMicPermissionError = useCallback(
    (err: unknown): string => {
      const errStrings = TRANSLATIONS[language].errors;
      const name = err instanceof DOMException ? err.name : (err as { name?: string })?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        return errStrings.micDenied;
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        return errStrings.micNotFound;
      }
      if (name === 'NotReadableError' || name === 'TrackStartError') {
        return errStrings.micBusy;
      }
      return errStrings.genericMicError;
    },
    [language]
  );

  const cleanupAudioVisuals = useCallback((preserveStream = false) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => null);
      audioContextRef.current = null;
    }
    if (!preserveStream && mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setWaveformLevels(DEFAULT_WAVEFORM);
  }, []);

  const stopAllCapture = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    cleanupAudioVisuals(false);
    isPausedRef.current = false;
    setIsPaused(false);
    setIsListening(false);
    setIsRecordingAudio(false);
  }, [cleanupAudioVisuals]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      stopAllCapture();
      stopSpeaking();
    };
  }, [stopAllCapture, stopSpeaking]);

  const startWaveformMonitor = useCallback((stream: MediaStream, initialElapsedMs = 0) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close().catch(() => null);
      audioContextRef.current = null;
    }

    accumulatedElapsedMsRef.current = initialElapsedMs;
    const startedAt = Date.now();
    recordingStartedAtRef.current = startedAt;
    setRecordingSeconds(Math.floor(initialElapsedMs / 1000));
    timerRef.current = window.setInterval(() => {
      setRecordingSeconds(
        Math.floor((accumulatedElapsedMsRef.current + (Date.now() - startedAt)) / 1000)
      );
    }, 250);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const updateBars = () => {
        if (!audioContextRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        const bars: number[] = [];
        const step = Math.max(1, Math.floor(dataArray.length / 16));
        for (let i = 0; i < 16; i++) {
          const val = dataArray[Math.min(dataArray.length - 1, i * step)] || 0;
          bars.push(Math.max(0.12, Math.min(1, val / 180)));
        }
        setWaveformLevels(bars);
        rafRef.current = requestAnimationFrame(updateBars);
      };
      rafRef.current = requestAnimationFrame(updateBars);
    } catch {
      // Waveform visualization optional; recording proceeds normally
    }
  }, []);

  const requestMicPermission = useCallback(async (): Promise<MediaStream | null> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setVoiceError(TRANSLATIONS[language].errors.micUnsupported);
      setVoiceStatus('error');
      return null;
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (err) {
      setVoiceError(mapMicPermissionError(err));
      setVoiceStatus('error');
      return null;
    }
  }, [language, mapMicPermissionError]);

  /**
   * Unified, resilient voice recording:
   * Captures a genuine audio stream via MediaRecorder + real-time waveform,
   * while optionally running browser Web Speech API in parallel for live interim captions.
   * Never drops or loses the audio recording if browser SpeechRecognition hits 'network' or 'language-not-supported'.
   */
  const startVoiceRecording = useCallback(
    async (handlers: {
      onAudioReady: (base64: string, mimeType: string, liveTranscriptFallback?: string) => void;
      onTranscriptOnlyReady?: (transcript: string) => void;
    }) => {
      const errStrings = TRANSLATIONS[language].errors;
      setVoiceError(null);
      setInterimTranscript('');
      finalBufferRef.current = '';
      latestTranscriptRef.current = '';
      accumulatedElapsedMsRef.current = 0;
      isPausedRef.current = false;
      setIsPaused(false);
      cancelledRef.current = false;
      recognitionErrorOccurredRef.current = false;

      if (!supportsAudioClip && !supportsLiveSpeech) {
        setVoiceError(errStrings.micUnsupported);
        setVoiceStatus('error');
        return;
      }

      stopAllCapture();

      // Mode A: Browser lacks MediaRecorder but supports Web Speech API
      if (!supportsAudioClip && supportsLiveSpeech) {
        const Ctor = getSpeechRecognitionCtor();
        if (!Ctor) {
          setVoiceError(errStrings.micUnsupported);
          setVoiceStatus('error');
          return;
        }
        const recognition = new Ctor();
        recognition.lang = getLocale(language);
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0]?.transcript || '';
            if (res.isFinal) {
              finalBufferRef.current += `${text} `;
            } else {
              interim += text;
            }
          }
          const combined = (finalBufferRef.current + interim).trim();
          latestTranscriptRef.current = combined;
          setInterimTranscript(combined);
        };

        recognition.onerror = (event) => {
          if (cancelledRef.current || event.error === 'aborted') return;
          recognitionErrorOccurredRef.current = true;
          setIsListening(false);
          setVoiceStatus('error');
          if (event.error === 'not-allowed') setVoiceError(errStrings.micDenied);
          else if (event.error === 'audio-capture') setVoiceError(errStrings.micNotFound);
          else if (event.error === 'no-speech') setVoiceError(errStrings.noSpeechDetected);
          else setVoiceError(errStrings.genericMicError);
        };

        recognition.onend = () => {
          setIsListening(false);
          if (cancelledRef.current) {
            setVoiceStatus('ready');
            return;
          }
          const captured = finalBufferRef.current.trim() || latestTranscriptRef.current.trim();
          if (captured && handlers.onTranscriptOnlyReady) {
            setVoiceStatus('processing');
            handlers.onTranscriptOnlyReady(captured);
          } else if (!recognitionErrorOccurredRef.current) {
            setVoiceError(errStrings.noSpeechDetected);
            setVoiceStatus('error');
          }
        };

        recognitionRef.current = recognition;
        try {
          recognition.start();
          setIsListening(true);
          setVoiceStatus('recording');
        } catch {
          setVoiceError(errStrings.genericMicError);
          setVoiceStatus('error');
        }
        return;
      }

      // Mode B (Primary): Request microphone stream ONCE, record real audio + waveform + optional live caption preview
      const stream = await requestMicPermission();
      if (!stream) return;

      mediaStreamRef.current = stream;
      startWaveformMonitor(stream);

      // Start optional Web Speech live preview in parallel (never aborts audio recording on error)
      const Ctor = getSpeechRecognitionCtor();
      if (Ctor) {
        try {
          const recognition = new Ctor();
          recognition.lang = getLocale(language);
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.maxAlternatives = 1;
          recognition.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const text = res[0]?.transcript || '';
              if (res.isFinal) {
                finalBufferRef.current += `${text} `;
              } else {
                interim += text;
              }
            }
            const combined = (finalBufferRef.current + interim).trim();
            latestTranscriptRef.current = combined;
            setInterimTranscript(combined);
          };
          recognition.onerror = () => {
            // Silently ignore Web Speech preview failures — MediaRecorder keeps recording genuine audio
          };
          recognition.onend = () => {
            setIsListening(false);
          };
          recognitionRef.current = recognition;
          recognition.start();
          setIsListening(true);
        } catch {
          // Preview unavailable, MediaRecorder continues cleanly
        }
      }

      try {
        const preferredMime =
          RANKED_AUDIO_MIME_TYPES.find((m) => MediaRecorder.isTypeSupported(m)) || '';

        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        audioChunksRef.current = [];
        recordingStartedAtRef.current = Date.now();
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          if (recognitionRef.current) {
            try {
              recognitionRef.current.stop();
            } catch {
              // ignore
            }
            recognitionRef.current = null;
          }
          cleanupAudioVisuals(false);
          isPausedRef.current = false;
          setIsPaused(false);
          setIsListening(false);
          setIsRecordingAudio(false);

          if (cancelledRef.current) {
            audioChunksRef.current = [];
            setVoiceStatus('ready');
            return;
          }

          const capturedLiveText = (
            finalBufferRef.current.trim() || latestTranscriptRef.current.trim()
          );

          // Step 1/2 separation: if live SpeechRecognition already captured a valid transcript,
          // do NOT send audio to Gemini for redundant transcription.
          if (capturedLiveText.length >= 2 && handlers.onTranscriptOnlyReady) {
            audioChunksRef.current = [];
            setVoiceStatus('processing');
            handlers.onTranscriptOnlyReady(capturedLiveText);
            return;
          }

          const rawMime = recorder.mimeType || preferredMime || 'audio/webm';
          const cleanMime = normalizeAudioMimeType(rawMime);
          if (!SUPPORTED_CLEAN_AUDIO_MIMES.has(cleanMime)) {
            audioChunksRef.current = [];
            setVoiceError(
              `Unsupported audio format (${cleanMime || 'unknown'}). Please enter your work details in the text box below.`
            );
            setVoiceStatus('error');
            return;
          }

          const blob = new Blob(audioChunksRef.current, { type: cleanMime });
          audioChunksRef.current = [];
          const activeSegmentMs = isPausedRef.current ? 0 : Date.now() - recordingStartedAtRef.current;
          const elapsedMs = accumulatedElapsedMsRef.current + activeSegmentMs;

          if (blob.size < MIN_VALID_AUDIO_BYTES || elapsedMs < 400) {
            setVoiceError(errStrings.noSpeechDetected);
            setVoiceStatus('error');
            return;
          }

          setVoiceStatus('processing');
          void blobToCleanBase64(blob)
            .then((base64) => {
              if (
                !base64 ||
                base64.length < 2000 ||
                !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
              ) {
                setVoiceError(
                  'Recorded audio conversion produced invalid data. Please try recording again or type your details manually.'
                );
                setVoiceStatus('error');
                return;
              }
              handlers.onAudioReady(base64, cleanMime, capturedLiveText || undefined);
            })
            .catch(() => {
              setVoiceError(errStrings.genericMicError);
              setVoiceStatus('error');
            });
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
        setIsRecordingAudio(true);
        setVoiceStatus('recording');
      } catch (err) {
        cleanupAudioVisuals();
        setVoiceError(mapMicPermissionError(err));
        setVoiceStatus('error');
        setIsRecordingAudio(false);
      }
    },
    [
      cleanupAudioVisuals,
      getLocale,
      language,
      mapMicPermissionError,
      requestMicPermission,
      startWaveformMonitor,
      stopAllCapture,
      supportsAudioClip,
      supportsLiveSpeech,
    ]
  );

  const pauseVoiceRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state !== 'recording' || typeof recorder.pause !== 'function') {
      return;
    }
    try {
      recorder.pause();
    } catch {
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    accumulatedElapsedMsRef.current += Math.max(0, Date.now() - recordingStartedAtRef.current);
    setRecordingSeconds(Math.floor(accumulatedElapsedMsRef.current / 1000));
    cleanupAudioVisuals(true);
    isPausedRef.current = true;
    setIsPaused(true);
    setIsListening(false);
    setVoiceStatus('paused');
  }, [cleanupAudioVisuals]);

  const resumeVoiceRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    const stream = mediaStreamRef.current;
    if (!recorder || recorder.state !== 'paused' || typeof recorder.resume !== 'function' || !stream) {
      return;
    }
    try {
      recorder.resume();
    } catch {
      return;
    }

    isPausedRef.current = false;
    setIsPaused(false);
    startWaveformMonitor(stream, accumulatedElapsedMsRef.current);

    const Ctor = getSpeechRecognitionCtor();
    if (Ctor) {
      try {
        const recognition = new Ctor();
        recognition.lang = getLocale(language);
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0]?.transcript || '';
            if (res.isFinal) {
              finalBufferRef.current += `${text} `;
            } else {
              interim += text;
            }
          }
          const combined = (finalBufferRef.current + interim).trim();
          latestTranscriptRef.current = combined;
          setInterimTranscript(combined);
        };
        recognition.onerror = () => {
          // ignore
        };
        recognition.onend = () => {
          setIsListening(false);
        };
        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch {
        // ignore
      }
    }
    setVoiceStatus('recording');
  }, [getLocale, language, startWaveformMonitor]);

  const stopVoiceRecording = useCallback(() => {
    cancelledRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      if (isPausedRef.current) {
        recordingStartedAtRef.current = Date.now();
      }
      isPausedRef.current = false;
      setIsPaused(false);
      mediaRecorderRef.current.stop();
    } else if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        setIsListening(false);
      }
    } else {
      isPausedRef.current = false;
      setIsPaused(false);
      setIsRecordingAudio(false);
      setIsListening(false);
    }
  }, []);

  const cancelVoiceRecording = useCallback(() => {
    cancelledRef.current = true;
    isPausedRef.current = false;
    accumulatedElapsedMsRef.current = 0;
    setIsPaused(false);
    setVoiceError(null);
    setInterimTranscript('');
    setRecordingSeconds(0);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    cleanupAudioVisuals(false);
    setIsListening(false);
    setIsRecordingAudio(false);
    setVoiceStatus('ready');
  }, [cleanupAudioVisuals]);

  const resetVoiceStatus = useCallback(() => {
    isPausedRef.current = false;
    accumulatedElapsedMsRef.current = 0;
    setIsPaused(false);
    setVoiceError(null);
    setInterimTranscript('');
    setRecordingSeconds(0);
    setVoiceStatus('ready');
  }, []);

  const serverTtsSupportedRef = useRef<boolean | null>(null);

  const checkServerTtsSupported = useCallback(async (): Promise<boolean> => {
    if (serverTtsSupportedRef.current !== null) {
      return serverTtsSupportedRef.current;
    }
    try {
      const res = await fetch('/api/voice/capabilities', {
        headers: { Accept: 'application/json' },
      });
      const data = await parseJsonApiResponse<{ ttsModelConfigured?: boolean }>(res);
      const supported = Boolean(data.ttsModelConfigured);
      serverTtsSupportedRef.current = supported;
      return supported;
    } catch {
      return false;
    }
  }, []);

  const getBrowserVoices = useCallback(async (): Promise<SpeechSynthesisVoice[]> => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const initial = window.speechSynthesis.getVoices();
    if (initial.length > 0) return initial;

    return await new Promise<SpeechSynthesisVoice[]>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
        resolve(window.speechSynthesis.getVoices());
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', finish);
      window.setTimeout(finish, 150);
    });
  }, []);

  const speak = useCallback(
    async (
      text: string,
      targetLang: LanguageCode = language
    ): Promise<{ spoken: boolean; provider: 'browser' | 'gemini' | 'none' }> => {
      if (!text.trim()) return { spoken: false, provider: 'none' };
      stopSpeaking();
      setIsSpeaking(true);

      const locale = getLocale(targetLang);
      const langPrefix = locale.split('-')[0];

      // 1. Try browser SpeechSynthesis if a voice matching the target language exists
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const voices = await getBrowserVoices();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));

        if (matchingVoice) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.voice = matchingVoice;
          utterance.lang = locale;
          utterance.rate = 0.95;
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return { spoken: true, provider: 'browser' };
        }
      }

      // 2. Try server-side Gemini TTS only when enabled in server capabilities
      const serverTtsEnabled = await checkServerTtsSupported();
      if (serverTtsEnabled) {
        try {
          const res = await fetch('/api/voice/tts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({ text, language: targetLang }),
          });
          if (res.status === 503 || res.status === 502) {
            serverTtsSupportedRef.current = false;
          }
          const data = await parseJsonApiResponse<{ audioBase64?: string; mimeType?: string }>(res);
          if (data.audioBase64) {
            const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
            audioElementRef.current = audio;
            audio.onended = () => setIsSpeaking(false);
            audio.onerror = () => setIsSpeaking(false);
            await audio.play();
            return { spoken: true, provider: 'gemini' };
          }
        } catch {
          // Fall through to browser default speech synthesis
        }
      }

      // 3. Final fallback: browser default voice if SpeechSynthesis exists
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = locale;
          utterance.rate = 0.95;
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
          return { spoken: true, provider: 'browser' };
        } catch {
          // ignore
        }
      }

      setIsSpeaking(false);
      return { spoken: false, provider: 'none' };
    },
    [checkServerTtsSupported, getBrowserVoices, getLocale, language, stopSpeaking]
  );

  const startLiveSpeech = useCallback(
    async (
      onFinalTranscript: (transcript: string) => void,
      onAudioFallbackReady?: (base64: string, mimeType: string) => void
    ) => {
      await startVoiceRecording({
        onAudioReady: (base64, mimeType, liveTranscriptFallback) => {
          if (liveTranscriptFallback) {
            onFinalTranscript(liveTranscriptFallback);
          } else if (onAudioFallbackReady) {
            onAudioFallbackReady(base64, mimeType);
          }
        },
        onTranscriptOnlyReady: onFinalTranscript,
      });
    },
    [startVoiceRecording]
  );

  const stopLiveSpeech = stopVoiceRecording;

  return {
    voiceStatus,
    setVoiceStatus,
    isListening,
    isRecordingAudio,
    isPaused,
    isRecording: isListening || isRecordingAudio,
    isSpeaking,
    interimTranscript,
    recordingSeconds,
    waveformLevels,
    voiceError,
    setVoiceError,
    supportsLiveSpeech,
    supportsAudioClip,
    supportsPauseResume,
    startVoiceRecording,
    pauseVoiceRecording,
    resumeVoiceRecording,
    stopVoiceRecording,
    cancelVoiceRecording,
    resetVoiceStatus,
    startLiveSpeech,
    stopLiveSpeech,
    speak,
    stopSpeaking,
  };
}
