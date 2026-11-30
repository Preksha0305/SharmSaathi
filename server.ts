import dotenv from 'dotenv';
dotenv.config();

import express, { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const scryptAsync = promisify(crypto.scrypt);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const LEGACY_AUTH_INDEX_PATH = path.join(DATA_DIR, 'workers-auth.json');
const WORKER_ACCOUNTS_DIR = path.join(DATA_DIR, 'worker-accounts');
const WORKER_DATA_DIR = path.join(DATA_DIR, 'worker-records');
const MOBILE_NUMBER_REGEX = /^[6-9]\d{9}$/;
const WORKER_ID_REGEX = /^usr_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SESSION_SECRET = process.env.AUTH_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

interface StoreData {
  workerName?: string;
  workRecords: Array<Record<string, unknown>>;
  payments: Array<Record<string, unknown>>;
}

interface WorkerAccountRecord {
  workerId: string;
  mobile: string;
  workerName: string;
  passwordHash: string;
  createdAt: string;
}

interface PublicAuthUser {
  workerId: string;
  workerName: string;
  mobile: string;
  mobileMasked: string;
}

interface AuthenticatedRequest extends Request {
  authUser?: PublicAuthUser;
  authTokenJti?: string;
}

const revokedTokenIds = new Set<string>();
const failedLoginMap = new Map<string, { count: number; resetAt: number }>();

function ensureDataDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WORKER_ACCOUNTS_DIR)) {
    fs.mkdirSync(WORKER_ACCOUNTS_DIR, { recursive: true });
  }
  if (!fs.existsSync(WORKER_DATA_DIR)) {
    fs.mkdirSync(WORKER_DATA_DIR, { recursive: true });
  }
}

function normalizeIndianMobile(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  let digits = input.replace(/[^\d]/g, '');
  if (digits.startsWith('0091') && digits.length === 14) {
    digits = digits.slice(4);
  } else if (digits.startsWith('910') && digits.length === 13) {
    digits = digits.slice(3);
  } else if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }
  if (!MOBILE_NUMBER_REGEX.test(digits)) {
    return null;
  }
  return digits;
}

function maskMobileNumber(mobile: string): string {
  if (mobile.length < 4) return '••••';
  return `••••••${mobile.slice(-4)}`;
}

async function hashSecret(secret: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(secret, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

async function verifySecret(secret: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const expectedBuf = Buffer.from(hexKey, 'hex');
  const derivedBuf = (await scryptAsync(secret, salt, 64)) as Buffer;
  if (expectedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

function signAuthToken(user: PublicAuthUser): string {
  const now = Date.now();
  const payload = {
    wid: user.workerId,
    mob: user.mobile,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAuthToken(token: string): { wid: string; mob: string; jti: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf-8');
  const expectedBuf = Buffer.from(expectedSig, 'utf-8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8')) as {
      wid?: string;
      mob?: string;
      jti?: string;
      exp?: number;
    };
    if (
      typeof decoded.wid !== 'string' ||
      !WORKER_ID_REGEX.test(decoded.wid) ||
      typeof decoded.mob !== 'string' ||
      typeof decoded.jti !== 'string' ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > decoded.exp || revokedTokenIds.has(decoded.jti)) {
      return null;
    }
    return { wid: decoded.wid, mob: decoded.mob, jti: decoded.jti };
  } catch {
    return null;
  }
}

function getWorkerAccountPath(mobile: string): string {
  ensureDataDirs();
  if (!MOBILE_NUMBER_REGEX.test(mobile)) {
    throw new Error('Invalid mobile number identifier');
  }
  const resolved = path.resolve(WORKER_ACCOUNTS_DIR, `${mobile}.json`);
  if (!resolved.startsWith(WORKER_ACCOUNTS_DIR + path.sep)) {
    throw new Error('Invalid worker account storage path');
  }
  return resolved;
}

function isValidWorkerAccountRecord(raw: unknown): raw is WorkerAccountRecord {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<WorkerAccountRecord>;
  return (
    typeof candidate.workerId === 'string' &&
    WORKER_ID_REGEX.test(candidate.workerId) &&
    typeof candidate.mobile === 'string' &&
    MOBILE_NUMBER_REGEX.test(candidate.mobile) &&
    typeof candidate.workerName === 'string' &&
    typeof candidate.passwordHash === 'string' &&
    candidate.passwordHash.startsWith('scrypt$')
  );
}

function readWorkerAccountByMobile(mobile: string): WorkerAccountRecord | null {
  if (!MOBILE_NUMBER_REGEX.test(mobile)) return null;
  const accountPath = getWorkerAccountPath(mobile);
  if (!fs.existsSync(accountPath)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(accountPath, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    return isValidWorkerAccountRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveWorkerAccount(account: WorkerAccountRecord): void {
  const accountPath = getWorkerAccountPath(account.mobile);
  const tmpPath = `${accountPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(account, null, 2), 'utf-8');
  fs.renameSync(tmpPath, accountPath);
}

function migrateLegacyAuthIndexIfPresent(): void {
  ensureDataDirs();
  if (!fs.existsSync(LEGACY_AUTH_INDEX_PATH)) return;
  try {
    const raw = fs.readFileSync(LEGACY_AUTH_INDEX_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (!item || typeof item !== 'object') continue;
        const candidate = item as Partial<WorkerAccountRecord>;
        const normalizedMobile = normalizeIndianMobile(candidate.mobile);
        if (!normalizedMobile) continue;
        const normalizedRecord: WorkerAccountRecord = {
          workerId: typeof candidate.workerId === 'string' ? candidate.workerId : '',
          mobile: normalizedMobile,
          workerName: typeof candidate.workerName === 'string' ? candidate.workerName : '',
          passwordHash: typeof candidate.passwordHash === 'string' ? candidate.passwordHash : '',
          createdAt:
            typeof candidate.createdAt === 'string' ? candidate.createdAt : new Date().toISOString(),
        };
        if (
          isValidWorkerAccountRecord(normalizedRecord) &&
          !readWorkerAccountByMobile(normalizedMobile)
        ) {
          saveWorkerAccount(normalizedRecord);
        }
      }
    }
  } catch {
    // Ignore malformed legacy index
  }
}

function getWorkerStorePath(workerId: string): string {
  ensureDataDirs();
  if (!WORKER_ID_REGEX.test(workerId)) {
    throw new Error('Invalid worker identifier');
  }
  const resolved = path.resolve(WORKER_DATA_DIR, `${workerId}.json`);
  if (!resolved.startsWith(WORKER_DATA_DIR + path.sep)) {
    throw new Error('Invalid worker storage path');
  }
  return resolved;
}

function ensureWorkerStore(workerId: string, fallbackName = ''): StoreData {
  const storePath = getWorkerStorePath(workerId);
  if (!fs.existsSync(storePath)) {
    const initial: StoreData = { workerName: fallbackName, workRecords: [], payments: [] };
    fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(storePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      workerName: typeof parsed.workerName === 'string' ? parsed.workerName : fallbackName,
      workRecords: Array.isArray(parsed.workRecords) ? parsed.workRecords : [],
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
    };
  } catch {
    return { workerName: fallbackName, workRecords: [], payments: [] };
  }
}

function saveWorkerStore(workerId: string, data: StoreData): void {
  const storePath = getWorkerStorePath(workerId);
  const tmpPath = `${storePath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, storePath);
}

function toPublicUser(account: WorkerAccountRecord): PublicAuthUser {
  return {
    workerId: account.workerId,
    workerName: account.workerName,
    mobile: account.mobile,
    mobileMasked: maskMobileNumber(account.mobile),
  };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in to access your wage records.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const verified = verifyAuthToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Your session is invalid or expired. Please sign in again.' });
    return;
  }
  const account = readWorkerAccountByMobile(verified.mob);
  if (!account || account.workerId !== verified.wid) {
    res.status(401).json({ error: 'Worker account not found. Please sign in again.' });
    return;
  }
  req.authUser = toPublicUser(account);
  req.authTokenJti = verified.jti;
  next();
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  kn: 'Kannada (ಕನ್ನಡ)',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
};

function getGeminiClient(apiVersion?: 'v1' | 'v1beta'): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const WAGE_EXTRACTION_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const WAGE_EXTRACTION_MODEL = WAGE_EXTRACTION_MODELS[0];
const TEXT_UNDERSTANDING_MODEL = WAGE_EXTRACTION_MODELS[0];
const STT_CANDIDATE_MODELS = ['gemini-3.5-transcribe', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const TTS_CANDIDATE_MODELS = ['gemini-3.8-flash-tts'] as const;
const TTS_AVAILABILITY_TTL_MS = 10 * 60 * 1000;
const GEMINI_REQUEST_TIMEOUT_MS = 7500;
const MAX_GEMINI_RETRIES = 3; // 1 initial attempt + up to 3 retries (~1s, ~2s, ~4s)
const BASE_RETRY_DELAYS_MS = [1000, 2000, 4000] as const;
const MAX_TOTAL_RETRY_BUDGET_MS = 22000;

function computeExponentialBackoffMs(retryNumber: number): number {
  const idx = Math.max(0, Math.min(retryNumber - 1, BASE_RETRY_DELAYS_MS.length - 1));
  const baseMs = BASE_RETRY_DELAYS_MS[idx];
  const jitterMs = Math.floor(Math.random() * 250);
  return baseMs + jitterMs;
}

async function runWithTimeout<T>(promise: Promise<T>, timeoutMs = GEMINI_REQUEST_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      const err = new Error('GEMINI_REQUEST_TIMEOUT') as Error & { status?: number; code?: string };
      err.status = 504;
      err.code = 'GEMINI_TIMEOUT';
      reject(err);
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

interface TtsAvailabilityState {
  checkedAt: number;
  model: string | null;
  apiVersion: 'v1beta' | 'v1' | null;
  listSucceeded: boolean;
  reason?: string;
}

let ttsAvailabilityCache: TtsAvailabilityState | null = null;

function isNotFoundGeminiError(err: unknown): boolean {
  const errObj = err as { status?: number; message?: string } | undefined;
  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const msg = err instanceof Error ? err.message : String(err);
  return status === 404 || msg.includes('"code":404') || msg.includes('NOT_FOUND') || msg.includes('is not found');
}

async function resolveTtsModelAvailability(forceRefresh = false): Promise<TtsAvailabilityState> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      checkedAt: Date.now(),
      model: null,
      apiVersion: null,
      listSucceeded: false,
      reason: 'API_KEY_MISSING',
    };
  }

  if (
    !forceRefresh &&
    ttsAvailabilityCache &&
    Date.now() - ttsAvailabilityCache.checkedAt < TTS_AVAILABILITY_TTL_MS
  ) {
    return ttsAvailabilityCache;
  }

  for (const version of ['v1beta', 'v1'] as const) {
    try {
      const ai = getGeminiClient(version);
      const pager = await ai.models.list();
      const generateCapableModels = new Set<string>();
      for await (const model of pager) {
        const rawName = (model.name || '').replace(/^models\//, '');
        const actions = Array.isArray(model.supportedActions) ? model.supportedActions : null;
        if (rawName && (!actions || actions.length === 0 || actions.includes('generateContent'))) {
          generateCapableModels.add(rawName);
        }
      }

      for (const candidate of TTS_CANDIDATE_MODELS) {
        if (generateCapableModels.has(candidate)) {
          ttsAvailabilityCache = {
            checkedAt: Date.now(),
            model: candidate,
            apiVersion: version,
            listSucceeded: true,
          };
          return ttsAvailabilityCache;
        }
      }

      // List succeeded on v1beta; continue to check v1 just in case before marking unavailable
      if (version === 'v1') {
        ttsAvailabilityCache = {
          checkedAt: Date.now(),
          model: null,
          apiVersion: null,
          listSucceeded: true,
          reason: 'TTS_MODEL_NOT_LISTED',
        };
        return ttsAvailabilityCache;
      }
    } catch {
      // If listing models fails on this version, try next or allow lazy generateContent probe on v1beta
    }
  }

  // Model listing failed (e.g., restricted ListModels permission): allow lazy v1beta generateContent probe
  ttsAvailabilityCache = {
    checkedAt: Date.now(),
    model: TTS_CANDIDATE_MODELS[0],
    apiVersion: 'v1beta',
    listSucceeded: false,
  };
  return ttsAvailabilityCache;
}

function classifyGeminiQuotaOrRate(err: unknown): {
  is429: boolean;
  isHardQuotaExhausted: boolean;
  retryDelayMs: number;
} {
  const errObj = err as { status?: number; message?: string } | undefined;
  const statusCode = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();

  const is429 =
    statusCode === 429 || msg.includes('429') || msg.includes('resource_exhausted');
  if (!is429) {
    return { is429: false, isHardQuotaExhausted: false, retryDelayMs: 0 };
  }

  const isHardQuotaExhausted =
    msg.includes('exceeded your current quota') ||
    msg.includes('plan and billing') ||
    msg.includes('quota exceeded') ||
    msg.includes('limit: 0') ||
    msg.includes('billing') ||
    msg.includes('daily limit');

  if (isHardQuotaExhausted) {
    return { is429: true, isHardQuotaExhausted: true, retryDelayMs: 0 };
  }

  let retryDelayMs = 1200;
  const secMatch = msg.match(/retry(?:\s+in|\s*delay["':\s]+)(\d+(?:\.\d+)?)\s*s/);
  const msMatch = msg.match(/retry(?:\s+in|\s*delay["':\s]+)(\d+)\s*ms/);
  if (msMatch) {
    retryDelayMs = Math.min(3500, Math.max(500, Number(msMatch[1])));
  } else if (secMatch) {
    retryDelayMs = Math.min(3500, Math.max(500, Math.round(Number(secMatch[1]) * 1000)));
  }

  return { is429: true, isHardQuotaExhausted: false, retryDelayMs };
}

function extractHttpStatus(err: unknown): number | undefined {
  const errObj = err as { status?: unknown; statusCode?: unknown; message?: string } | undefined;
  if (typeof errObj?.status === 'number') return errObj.status;
  if (typeof errObj?.statusCode === 'number') return errObj.statusCode;
  const msg = err instanceof Error ? err.message : String(err);
  const codeMatch = msg.match(/"code"\s*:\s*(\d{3})/) || msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
  return codeMatch ? Number(codeMatch[1]) : undefined;
}

function isNetworkOrTimeoutError(err: unknown): boolean {
  const errObj = err as { code?: unknown; name?: string; message?: string } | undefined;
  const code = typeof errObj?.code === 'string' ? errObj.code.toUpperCase() : '';
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    code === 'GEMINI_TIMEOUT' ||
    code === 'ETIMEDOUT' ||
    code === 'ECONNRESET' ||
    code === 'ECONNREFUSED' ||
    code === 'ENOTFOUND' ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    msg.includes('gemini_request_timeout') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('fetch failed') ||
    msg.includes('network')
  );
}

function formatGeminiError(err: unknown): {
  status: number;
  message: string;
  code: string;
  quotaExhausted?: boolean;
} {
  const errObj = err as { status?: number; code?: string | number; message?: string } | undefined;
  const msg = err instanceof Error ? err.message : String(err);
  const statusCode = extractHttpStatus(err);
  console.error('[Gemini API error]', { status: statusCode, code: errObj?.code, detail: msg.slice(0, 220) });

  if (msg.includes('GEMINI_API_KEY_NOT_CONFIGURED')) {
    return {
      status: 503,
      code: 'API_KEY_MISSING',
      message: 'Our voice assistant is temporarily busy. Your transcript is safe. You can retry or review the extracted details manually.',
    };
  }
  if (statusCode === 403 || statusCode === 401 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message: 'Gemini API authentication error. Please verify your API key configuration or review details manually.',
    };
  }
  const quotaInfo = classifyGeminiQuotaOrRate(err);
  if (quotaInfo.is429) {
    return {
      status: 429,
      code: quotaInfo.isHardQuotaExhausted ? 'QUOTA_EXCEEDED' : 'RATE_LIMITED',
      quotaExhausted: quotaInfo.isHardQuotaExhausted,
      message: 'Service request limit reached. Please try again later.',
    };
  }
  if (statusCode === 400 || msg.includes('INVALID_ARGUMENT') || msg.includes('empty, corrupted, or malformed')) {
    return {
      status: 400,
      code: 'INVALID_AUDIO_DATA',
      message: 'Audio recording could not be processed because the audio data is empty, unsupported, or corrupted. Please record again or enter text manually.',
    };
  }
  if (statusCode === 504 || isNetworkOrTimeoutError(err)) {
    return {
      status: 504,
      code: 'NETWORK_TIMEOUT',
      message: 'Connection problem. Your transcript has been preserved.',
    };
  }
  if (statusCode === 503 || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
    return {
      status: 503,
      code: 'SERVICE_BUSY',
      message: 'Our voice assistant is temporarily busy. Your transcript is safe. You can retry or review the extracted details manually.',
    };
  }
  if (statusCode === 502 || statusCode === 404 || msg.includes('NOT_FOUND')) {
    return {
      status: 502,
      code: 'BAD_GATEWAY',
      message: 'Our voice assistant is temporarily busy. Your transcript is safe. You can retry or review the extracted details manually.',
    };
  }
  return {
    status: 500,
    code: 'AI_INTERNAL_ERROR',
    message: 'Our voice assistant could not complete this request right now. Your transcript is safe — please retry or use local fallback extraction.',
  };
}

function classifyRetryableGeminiError(err: unknown): {
  shouldRetry: boolean;
  switchModelImmediately: boolean;
} {
  const quotaInfo = classifyGeminiQuotaOrRate(err);
  if (quotaInfo.is429) {
    if (quotaInfo.isHardQuotaExhausted) {
      return { shouldRetry: false, switchModelImmediately: false };
    }
    return { shouldRetry: true, switchModelImmediately: false };
  }

  const status = extractHttpStatus(err);
  if (status === 404 || isNotFoundGeminiError(err)) {
    return { shouldRetry: true, switchModelImmediately: true };
  }
  if (status === 503 || status === 500 || status === 502 || status === 504 || isNetworkOrTimeoutError(err)) {
    return { shouldRetry: true, switchModelImmediately: false };
  }
  return { shouldRetry: false, switchModelImmediately: false };
}

async function executeGeminiWithBackoff<T>(options: {
  models: readonly string[];
  operationName: string;
  invoke: (model: string, attemptNumber: number) => Promise<T>;
}): Promise<{ result: T; modelUsed: string }> {
  const { models, operationName, invoke } = options;
  const startedAt = Date.now();
  let lastError: unknown;

  for (let retry = 0; retry <= MAX_GEMINI_RETRIES; retry++) {
    const model = models[retry % models.length];
    const attemptNumber = retry + 1;
    try {
      console.log(`[Gemini][${operationName}] model=${model} attempt=${attemptNumber}/${MAX_GEMINI_RETRIES + 1}`);
      const result = await runWithTimeout(invoke(model, attemptNumber), GEMINI_REQUEST_TIMEOUT_MS);
      console.log(`[Gemini][${operationName}] model=${model} status=200`);
      return { result, modelUsed: model };
    } catch (err) {
      lastError = err;
      const decision = classifyRetryableGeminiError(err);
      const elapsedMs = Date.now() - startedAt;

      if (!decision.shouldRetry || retry >= MAX_GEMINI_RETRIES) {
        throw err;
      }

      const backoffMs = decision.switchModelImmediately
        ? Math.min(600, computeExponentialBackoffMs(retry + 1))
        : computeExponentialBackoffMs(retry + 1);

      if (elapsedMs + backoffMs >= MAX_TOTAL_RETRY_BUDGET_MS) {
        console.warn(`[Gemini][${operationName}] Retry budget reached (${elapsedMs}ms); stopping retries cleanly.`);
        throw err;
      }

      console.warn(
        `[Gemini][${operationName}] retry=${retry + 1}/${MAX_GEMINI_RETRIES} waiting=${backoffMs}ms status=${extractHttpStatus(err) ?? 'network'}`
      );
      await sleepMs(backoffMs);
    }
  }

  throw lastError || new Error('AI_REQUEST_FAILED');
}

const SUPPORTED_AUDIO_MIME_ALIASES: Record<string, string> = {
  'audio/webm': 'audio/webm',
  'audio/wav': 'audio/wav',
  'audio/wave': 'audio/wav',
  'audio/x-wav': 'audio/wav',
  'audio/mp4': 'audio/mp4',
  'audio/x-m4a': 'audio/mp4',
  'audio/m4a': 'audio/mp4',
  'audio/ogg': 'audio/ogg',
  'audio/mpeg': 'audio/mpeg',
  'audio/mp3': 'audio/mpeg',
  'audio/aac': 'audio/aac',
  'audio/flac': 'audio/flac',
};

function validateAndDecodeAudioPayload(
  rawBase64: unknown,
  rawMimeType: unknown
):
  | { ok: true; base64: string; mimeType: string; byteLength: number }
  | { ok: false; status: number; code: string; error: string } {
  if (typeof rawBase64 !== 'string' || !rawBase64.trim()) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_AUDIO',
      error: 'Audio recording was empty. Please speak into the microphone and try again.',
    };
  }

  const baseMime = (typeof rawMimeType === 'string' ? rawMimeType.split(';')[0].trim().toLowerCase() : '') || 'audio/webm';
  const normalizedMime = SUPPORTED_AUDIO_MIME_ALIASES[baseMime];
  if (!normalizedMime) {
    return {
      ok: false,
      status: 400,
      code: 'UNSUPPORTED_AUDIO_MIME',
      error: `Unsupported audio format (${baseMime}). Please use browser microphone recording or enter text manually.`,
    };
  }

  let cleanBase64 = rawBase64.trim();
  const dataUrlIdx = cleanBase64.indexOf(';base64,');
  if (cleanBase64.startsWith('data:') && dataUrlIdx !== -1) {
    cleanBase64 = cleanBase64.slice(dataUrlIdx + 8);
  }
  cleanBase64 = cleanBase64.replace(/\s+/g, '');

  if (
    cleanBase64.length === 0 ||
    cleanBase64.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanBase64)
  ) {
    return {
      ok: false,
      status: 400,
      code: 'MALFORMED_AUDIO_BASE64',
      error: 'Recorded audio data is malformed or corrupted. Please try recording again.',
    };
  }

  const audioBuffer = Buffer.from(cleanBase64, 'base64');
  if (audioBuffer.length < 1024) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_OR_SHORT_AUDIO',
      error: 'Audio recording was empty or too short. Please speak clearly for at least 1–2 seconds and try again.',
    };
  }
  if (audioBuffer.length > 20 * 1024 * 1024) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      error: 'Audio recording exceeds the 20 MB limit. Please record a shorter clip.',
    };
  }

  // Validate container magic bytes so corrupted/non-audio bytes never reach Gemini
  let headerValid = true;
  if (normalizedMime === 'audio/wav') {
    headerValid =
      audioBuffer.length >= 44 &&
      audioBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      audioBuffer.subarray(8, 12).toString('ascii') === 'WAVE';
  } else if (normalizedMime === 'audio/webm') {
    headerValid =
      audioBuffer[0] === 0x1a &&
      audioBuffer[1] === 0x45 &&
      audioBuffer[2] === 0xdf &&
      audioBuffer[3] === 0xa3;
  } else if (normalizedMime === 'audio/ogg') {
    headerValid = audioBuffer.subarray(0, 4).toString('ascii') === 'OggS';
  } else if (normalizedMime === 'audio/mp4') {
    headerValid = audioBuffer.subarray(4, 8).toString('ascii') === 'ftyp';
  } else if (normalizedMime === 'audio/flac') {
    headerValid = audioBuffer.subarray(0, 4).toString('ascii') === 'fLaC';
  } else if (normalizedMime === 'audio/mpeg') {
    headerValid =
      audioBuffer.subarray(0, 3).toString('ascii') === 'ID3' ||
      (audioBuffer[0] === 0xff && (audioBuffer[1] & 0xe0) === 0xe0);
  }

  if (!headerValid) {
    return {
      ok: false,
      status: 400,
      code: 'CORRUPTED_AUDIO_DATA',
      error: `Recorded audio data appears corrupted or does not match ${normalizedMime}. Please record again or enter details manually.`,
    };
  }

  return {
    ok: true,
    base64: cleanBase64,
    mimeType: normalizedMime,
    byteLength: audioBuffer.length,
  };
}

async function sleepMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function parseTranscriptWithGemini(
  transcript: string,
  language: string,
  todayDate: string
) {
  const ai = getGeminiClient();
  const targetLanguage = LANGUAGE_NAMES[language] || 'English';

  const systemInstruction = `You are ShramSaathi's intelligent voice diary parser for Indian daily-wage and informal-sector workers.
Your job is to extract structured work log and payment fields from spoken transcripts in English, Kannada, Hindi, Tamil, Telugu, or mixed-language (Hinglish, Kanglish, Tanglish, Tenglish) speech.

CRITICAL INTEGRITY & ACCURACY RULES:
1. NEVER invent, guess, or fabricate wages, days, hours, payments, employer names, worker names, or work types that were NOT spoken in the transcript.
2. If a field is NOT mentioned or is ambiguous due to background noise / incomplete speech, return null for that field and add its key to missingFields.
3. Interpret spoken relative dates ("today", "yesterday", "kal", "ninne", "naetru", "ninna") using Today's Date: ${todayDate}. If no date is mentioned at all, return null for date and include "date" in missingFields.
4. Understand spoken Indian numbers and wages carefully (e.g., "aath sau" = 800, "entu nooru" = 800, "saat so" = 700, "ezhu nooru" = 700, "munooru" = 300, "half day" / "ardha dina" = 4 hours if hours not specified, "full day" = 8 hours only if explicitly stated).
5. DO NOT CONFUSE DAILY WAGE, HOURLY WAGE, OR TOTAL EARNINGS:
   - "daily wage 800" / "800 per day" / "roju kooli 800" / "din ka 800" / "ದಿನದ ಕೂಲಿ 800" -> agreedDailyWage = 800, agreedHourlyWage = null.
   - "100 per hour" / "ಗಂಟೆಗೆ 100" / "प्रति घंटा 100" -> agreedHourlyWage = 100 (and only set agreedDailyWage if daily wage was also spoken).
   - If the speaker explicitly states a total wage (e.g. "worked 3 days, total 2400 rupees" or "total wage 1600"), put that in totalWageExplicit = 2400 (or 1600). Only set agreedDailyWage if the per-day rate was stated or clearly expressed as daily wage.
6. DO NOT CONFUSE HOURS WORKED WITH NUMBER OF DAYS:
   - "worked 3 days, 8 hours a day" -> workingDays = 3, hoursWorked = 8 (hours per day).
   - "worked 8 hours today" -> workingDays = 1, hoursWorked = 8.
   - If total hours across multiple days are given (e.g. "2 days, 16 hours total"), compute per-day hoursWorked = 8 and workingDays = 2.
   - If days are NOT mentioned and no single-day word ("today", "yesterday", "ಇಂದು", "ನಿನ್ನೆ", "आज", "कल", "இன்று", "நேற்று", "ఈరోజు", "నిన్న") was spoken, return null for workingDays. If hours are NOT mentioned, return null for hoursWorked.
7. DO NOT CLASSIFY ADVANCES OR PAYMENTS AS ADDITIONAL WAGES:
   - Extract EVERY distinct payment mentioned into "extractedPayments" array!
   - Example: "received 300 advance and 500 cash" -> extractedPayments = [{ amount: 300, type: "advance", date: null, note: "Advance" }, { amount: 500, type: "partial", date: null, note: "Cash payment" }].
   - Example: "got 200 in morning and 300 in evening" -> extractedPayments = [{ amount: 200, type: "partial", date: null, note: "Morning payment" }, { amount: 300, type: "partial", date: null, note: "Evening payment" }].
   - Also provide workerName ONLY if the speaker states their own name (e.g. "I am Raju", "My name is Lakshmi").
   - NEVER put payment amounts ONLY inside notes when they belong in extractedPayments / advanceReceived / additionalPaymentReceived.
8. If the transcript is unintelligible, too noisy, or contains no recognizable work/wage details, set isUnclear = true.
9. Write "clarificationQuestions", "followUpPrompt", and "confirmationSummary" strictly in ${targetLanguage}, using warm, simple, respectful everyday words.
   - In "clarificationQuestions", list short direct questions for missing required fields (e.g. employer, work type, hours, or daily/hourly wage).
   - In "confirmationSummary", summarize ONLY the extracted facts (never invented values) and end with a simple question asking whether to save this record.
10. Keep "employerName" and "workType" clean and appropriately capitalized (preserve Kannada/Hindi/Tamil/Telugu names naturally as spoken, e.g. "ರಮೇಶ್ ಮೇಸ್ತ್ರಿ").`;

  const requestConfig = {
    systemInstruction,
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        workerName: {
          type: Type.STRING,
          nullable: true,
          description: 'Worker own name if explicitly spoken (e.g. "My name is Raju"), else null.',
        },
        employerName: {
          type: Type.STRING,
          nullable: true,
          description: 'Name of contractor, employer, or site owner if spoken, else null.',
        },
        workType: {
          type: Type.STRING,
          nullable: true,
          description: 'Type of work done (e.g., Masonry, Painting, Plumbing, Harvesting, Loading) if spoken, else null.',
        },
        date: {
          type: Type.STRING,
          nullable: true,
          description: 'Work date in YYYY-MM-DD format if spoken or implied (like today/yesterday), else null.',
        },
        workingDays: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Number of working days if spoken (e.g. 1 for today, 3 for 3 days), else null.',
        },
        hoursWorked: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Hours worked per day (or for the single shift) if spoken, else null. Never invent.',
        },
        agreedDailyWage: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Agreed daily wage in INR (rupees) per day if spoken, else null. Never confuse with total wage.',
        },
        agreedHourlyWage: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Agreed hourly wage in INR per hour ONLY if spoken as an hourly rate, else null.',
        },
        totalWageExplicit: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Total wage in INR ONLY if explicitly spoken by the user, else null.',
        },
        advanceReceived: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Total advance money received in INR if spoken, else null.',
        },
        additionalPaymentReceived: {
          type: Type.NUMBER,
          nullable: true,
          description: 'Total non-advance partial or full payments received in INR if spoken, else null.',
        },
        extractedPayments: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              type: { type: Type.STRING },
              date: { type: Type.STRING, nullable: true },
              note: { type: Type.STRING, nullable: true },
            },
            required: ['amount', 'type'],
          },
          description: 'List of individual advance, partial, or full payments spoken in the transcript.',
        },
        notes: {
          type: Type.STRING,
          nullable: true,
          description: 'Extra non-payment context spoken (e.g., site location, overtime reason), else null.',
        },
        missingFields: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of missing fields from: employerName, workType, date, workingDays, hoursWorked, agreedDailyWage.',
        },
        clarificationQuestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: `Simple, direct clarification questions in ${targetLanguage} for any missing or unclear details.`,
        },
        followUpPrompt: {
          type: Type.STRING,
          description: `Short, helpful prompt in ${targetLanguage} asking the worker to speak or enter any missing details, or confirming all details were understood.`,
        },
        confirmationSummary: {
          type: Type.STRING,
          description: `Clear 1-2 sentence summary in ${targetLanguage} of the extracted work and payment details ending with a confirmation question like "Should I save this record?".`,
        },
        isUnclear: {
          type: Type.BOOLEAN,
          description: 'True if the speech was too noisy, incomplete, or had no recognizable work record fields.',
        },
      },
      required: [
        'missingFields',
        'clarificationQuestions',
        'followUpPrompt',
        'confirmationSummary',
        'isUnclear',
      ],
    },
  };

  const promptContents = `Today's date is ${todayDate}.
Preferred response language: ${targetLanguage}.
Spoken transcript: "${transcript}"`;

  const { result: response, modelUsed: usedModel } = await executeGeminiWithBackoff({
    models: WAGE_EXTRACTION_MODELS,
    operationName: 'wage-extraction',
    invoke: (model) =>
      ai.models.generateContent({
        model,
        contents: promptContents,
        config: {
          systemInstruction: requestConfig.systemInstruction,
          responseMimeType: requestConfig.responseMimeType,
          responseSchema: requestConfig.responseSchema,
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      }),
  });

  const rawText = (response.text ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(rawText) as Record<string, unknown>;
  } catch {
    throw new Error('MODEL_OUTPUT_INVALID_JSON');
  }

  const rawPayments = Array.isArray(parsed.extractedPayments) ? parsed.extractedPayments : [];
  const extractedPayments: Array<{
    amount: number;
    type: 'advance' | 'partial' | 'full';
    date: string | null;
    note: string | null;
  }> = [];

  for (const item of rawPayments) {
    if (!item || typeof item.amount !== 'number' || item.amount <= 0) continue;
    const rawType = typeof item.type === 'string' ? item.type.toLowerCase().trim() : 'partial';
    const cleanType: 'advance' | 'partial' | 'full' =
      rawType === 'advance' ? 'advance' : rawType === 'full' ? 'full' : 'partial';
    extractedPayments.push({
      amount: Math.round(item.amount),
      type: cleanType,
      date:
        typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date.trim())
          ? item.date.trim()
          : null,
      note: typeof item.note === 'string' && item.note.trim() ? item.note.trim() : null,
    });
  }

  const summedAdv = extractedPayments
    .filter((p) => p.type === 'advance')
    .reduce((sum, p) => sum + p.amount, 0);
  const summedAdd = extractedPayments
    .filter((p) => p.type !== 'advance')
    .reduce((sum, p) => sum + p.amount, 0);

  const advanceReceived =
    summedAdv > 0
      ? summedAdv
      : typeof parsed.advanceReceived === 'number' && parsed.advanceReceived > 0
        ? Math.round(parsed.advanceReceived)
        : null;

  const additionalPaymentReceived =
    summedAdd > 0
      ? summedAdd
      : typeof parsed.additionalPaymentReceived === 'number' && parsed.additionalPaymentReceived > 0
        ? Math.round(parsed.additionalPaymentReceived)
        : null;

  if (extractedPayments.length === 0) {
    if (advanceReceived) {
      extractedPayments.push({
        amount: advanceReceived,
        type: 'advance',
        date: null,
        note: 'Advance received',
      });
    }
    if (additionalPaymentReceived) {
      extractedPayments.push({
        amount: additionalPaymentReceived,
        type: 'partial',
        date: null,
        note: 'Payment received',
      });
    }
  }

  const workingDays =
    typeof parsed.workingDays === 'number' && parsed.workingDays > 0 && parsed.workingDays <= 365
      ? parsed.workingDays
      : null;
  const hoursWorked =
    typeof parsed.hoursWorked === 'number' && parsed.hoursWorked > 0 && parsed.hoursWorked <= 24
      ? parsed.hoursWorked
      : null;
  const agreedHourlyWage =
    typeof parsed.agreedHourlyWage === 'number' && parsed.agreedHourlyWage > 0
      ? Math.round(parsed.agreedHourlyWage)
      : null;
  const agreedDailyWageRaw =
    typeof parsed.agreedDailyWage === 'number' && parsed.agreedDailyWage > 0
      ? Math.round(parsed.agreedDailyWage)
      : null;
  const agreedDailyWage = agreedDailyWageRaw ?? (agreedHourlyWage ? Math.round(agreedHourlyWage * 8) : null);
  const totalWageExplicit =
    typeof parsed.totalWageExplicit === 'number' && parsed.totalWageExplicit > 0
      ? Math.round(parsed.totalWageExplicit)
      : null;

  let remainingAmountDue: number | null = null;
  const daysForCalc = workingDays ?? 1;
  const totalPaid = (advanceReceived || 0) + (additionalPaymentReceived || 0);
  if (agreedHourlyWage && !agreedDailyWageRaw && hoursWorked) {
    remainingAmountDue = Math.round(daysForCalc * hoursWorked * agreedHourlyWage) - totalPaid;
  } else if (agreedDailyWage && hoursWorked) {
    const hourly = agreedDailyWage / 8;
    const perDay = hoursWorked <= 8 ? Math.round(hourly * hoursWorked) : Math.round(agreedDailyWage + (hoursWorked - 8) * hourly);
    remainingAmountDue = Math.round(daysForCalc * perDay) - totalPaid;
  } else if (totalWageExplicit) {
    remainingAmountDue = totalWageExplicit - totalPaid;
  }

  const employerName =
    typeof parsed.employerName === 'string' && parsed.employerName.trim()
      ? parsed.employerName.trim()
      : null;
  const workType =
    typeof parsed.workType === 'string' && parsed.workType.trim() ? parsed.workType.trim() : null;
  const dateStr =
    typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date.trim())
      ? parsed.date.trim()
      : null;

  const missingFieldSet = new Set<string>(
    (Array.isArray(parsed.missingFields) ? parsed.missingFields : []).filter(
      (f): f is string => typeof f === 'string' && !(agreedHourlyWage && f === 'agreedDailyWage')
    )
  );
  if (!employerName) missingFieldSet.add('employerName');
  if (!workType) missingFieldSet.add('workType');
  if (!dateStr) missingFieldSet.add('date');
  if (workingDays === null) missingFieldSet.add('workingDays');
  if (hoursWorked === null) missingFieldSet.add('hoursWorked');
  if (agreedDailyWage === null && agreedHourlyWage === null) missingFieldSet.add('agreedDailyWage');

  return {
    transcript,
    workerName:
      typeof parsed.workerName === 'string' && parsed.workerName.trim()
        ? parsed.workerName.trim()
        : null,
    employerName,
    workType,
    date: dateStr,
    workingDays,
    hoursWorked,
    agreedDailyWage,
    agreedHourlyWage,
    totalWageExplicit,
    advanceReceived,
    additionalPaymentReceived,
    extractedPayments,
    remainingAmountDue,
    notes: typeof parsed.notes === 'string' && parsed.notes.trim() ? parsed.notes.trim() : null,
    missingFields: Array.from(missingFieldSet),
    clarificationQuestions: Array.isArray(parsed.clarificationQuestions)
      ? parsed.clarificationQuestions.filter((q: unknown): q is string => typeof q === 'string' && Boolean(q.trim()))
      : [],
    followUpPrompt: typeof parsed.followUpPrompt === 'string' ? parsed.followUpPrompt : '',
    confirmationSummary:
      typeof parsed.confirmationSummary === 'string' ? parsed.confirmationSummary : '',
    isUnclear: Boolean(parsed.isUnclear),
    extractionModel: usedModel,
  };
}

async function startServer() {
  migrateLegacyAuthIndexIfPresent();
  const app = express();
  app.use(express.json({ limit: '25mb' }));
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Authentication Status & Worker Account Endpoints
  app.get('/api/auth/status', (_req, res) => {
    res.json({
      authConfigured: true,
      authMode: 'server-pin',
      firebaseConfigured: false,
      phoneOtpConfigured: false,
      demoModeAvailable: true,
    });
  });

  app.post('/api/auth/register', async (req, res) => {
    const { workerName, mobile, pin } = req.body || {};
    const cleanName = typeof workerName === 'string' ? workerName.trim().slice(0, 120) : '';
    const normalizedMobile = normalizeIndianMobile(mobile);
    const cleanPin = typeof pin === 'string' ? pin.trim() : '';

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!normalizedMobile) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (cleanPin.length < 4 || cleanPin.length > 64) {
      res.status(400).json({ error: 'Please create a PIN or password with at least 4 characters.' });
      return;
    }

    if (readWorkerAccountByMobile(normalizedMobile)) {
      res.status(409).json({
        error: 'This mobile number is already registered. Please log in instead.',
        code: 'MOBILE_ALREADY_REGISTERED',
      });
      return;
    }

    const workerId = `usr_${crypto.randomUUID()}`;
    const passwordHash = await hashSecret(cleanPin);
    const newAccount: WorkerAccountRecord = {
      workerId,
      mobile: normalizedMobile,
      workerName: cleanName,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    saveWorkerAccount(newAccount);
    ensureWorkerStore(workerId, cleanName);

    const publicUser = toPublicUser(newAccount);
    const token = signAuthToken(publicUser);
    res.status(201).json({ token, user: publicUser });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { mobile, pin } = req.body || {};
    const normalizedMobile = normalizeIndianMobile(mobile);
    const cleanPin = typeof pin === 'string' ? pin.trim() : '';

    if (!normalizedMobile) {
      res.status(400).json({
        error: 'Please enter a valid 10-digit Indian mobile number.',
        code: 'INVALID_MOBILE',
      });
      return;
    }
    if (!cleanPin) {
      res.status(400).json({
        error: 'Please enter your PIN.',
        code: 'PIN_REQUIRED',
      });
      return;
    }

    const throttleKey = `${req.ip || 'unknown'}:${normalizedMobile}`;
    const now = Date.now();
    const attemptState = failedLoginMap.get(throttleKey);
    if (attemptState && now < attemptState.resetAt && attemptState.count >= 12) {
      res.status(429).json({
        error: 'Too many login attempts. Please wait a few minutes before trying again.',
        code: 'TOO_MANY_ATTEMPTS',
      });
      return;
    }

    const account = readWorkerAccountByMobile(normalizedMobile);
    if (!account) {
      const nextCount = attemptState && now < attemptState.resetAt ? attemptState.count + 1 : 1;
      failedLoginMap.set(throttleKey, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({
        error: 'No worker account found for this mobile number. Please check the number or register a new account.',
        code: 'ACCOUNT_NOT_FOUND',
      });
      return;
    }

    const valid = await verifySecret(cleanPin, account.passwordHash);
    if (!valid) {
      const nextCount = attemptState && now < attemptState.resetAt ? attemptState.count + 1 : 1;
      failedLoginMap.set(throttleKey, { count: nextCount, resetAt: now + 10 * 60 * 1000 });
      res.status(401).json({
        error: 'Incorrect PIN. Please check your PIN and try again.',
        code: 'INVALID_PIN',
      });
      return;
    }

    failedLoginMap.delete(throttleKey);
    ensureWorkerStore(account.workerId, account.workerName);
    const publicUser = toPublicUser(account);
    const token = signAuthToken(publicUser);
    res.json({ token, user: publicUser });
  });

  app.post('/api/auth/logout', (req: AuthenticatedRequest, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const verified = verifyAuthToken(token);
      if (verified) {
        revokedTokenIds.add(verified.jti);
      }
    }
    res.json({ loggedOut: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  // Protected Per-Worker Persistent Data API
  app.get('/api/data', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const store = ensureWorkerStore(user.workerId, user.workerName);
    res.json(store);
  });

  app.post('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { workerName } = req.body || {};
    if (typeof workerName !== 'string') {
      res.status(400).json({ error: 'Worker name must be a valid string.' });
      return;
    }
    const cleanName = workerName.trim().slice(0, 120);
    const store = ensureWorkerStore(user.workerId, user.workerName);
    store.workerName = cleanName;
    saveWorkerStore(user.workerId, store);

    if (cleanName.length >= 2) {
      const account = readWorkerAccountByMobile(user.mobile);
      if (account && account.workerId === user.workerId) {
        account.workerName = cleanName;
        saveWorkerAccount(account);
      }
    }

    res.json({ workerName: store.workerName });
  });

  app.post('/api/work-records', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const record = req.body;
    if (
      !record ||
      typeof record.id !== 'string' ||
      typeof record.employerName !== 'string' ||
      !record.employerName.trim() ||
      typeof record.workType !== 'string' ||
      !record.workType.trim() ||
      typeof record.hoursWorked !== 'number' ||
      record.hoursWorked <= 0 ||
      typeof record.agreedDailyWage !== 'number' ||
      record.agreedDailyWage <= 0
    ) {
      res.status(400).json({
        error:
          'Invalid work record fields. Employer, work type, positive hours, and positive daily wage are required.',
      });
      return;
    }

    const store = ensureWorkerStore(user.workerId, user.workerName);
    const existingSameId = store.workRecords.find((r) => r.id === record.id);
    if (existingSameId) {
      // Idempotent retry protection: same record ID already saved
      res.status(200).json(existingSameId);
      return;
    }

    const normEmp = record.employerName.trim().toLowerCase();
    const normType = record.workType.trim().toLowerCase();
    const recDays = Number(record.workingDays) || 1;
    const duplicate = store.workRecords.find(
      (r) =>
        r.id !== record.id &&
        typeof r.employerName === 'string' &&
        r.employerName.trim().toLowerCase() === normEmp &&
        typeof r.workType === 'string' &&
        r.workType.trim().toLowerCase() === normType &&
        r.date === record.date &&
        (Number(r.workingDays) || 1) === recDays &&
        Math.round((Number(r.hoursWorked) || 0) * 10) === Math.round(record.hoursWorked * 10) &&
        Math.round(Number(r.agreedDailyWage) || 0) === Math.round(record.agreedDailyWage)
    );
    if (duplicate) {
      res.status(409).json({
        error: 'A matching work record already exists for this employer, work type, and date.',
        existing: duplicate,
      });
      return;
    }

    store.workRecords = [record, ...store.workRecords.filter((r) => r.id !== record.id)];
    saveWorkerStore(user.workerId, store);
    res.status(201).json(record);
  });

  app.put('/api/work-records/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { id } = req.params;
    const updated = req.body;
    const store = ensureWorkerStore(user.workerId, user.workerName);
    const index = store.workRecords.findIndex((r) => r.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Work record not found.' });
      return;
    }
    store.workRecords[index] = { ...store.workRecords[index], ...updated, id };
    saveWorkerStore(user.workerId, store);
    res.json(store.workRecords[index]);
  });

  app.delete('/api/work-records/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { id } = req.params;
    const store = ensureWorkerStore(user.workerId, user.workerName);
    store.workRecords = store.workRecords.filter((r) => r.id !== id);
    saveWorkerStore(user.workerId, store);
    res.json({ deleted: true, id });
  });

  app.post('/api/payments', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const payment = req.body;
    if (
      !payment ||
      typeof payment.id !== 'string' ||
      typeof payment.employerName !== 'string' ||
      !payment.employerName.trim() ||
      typeof payment.amount !== 'number' ||
      payment.amount <= 0
    ) {
      res.status(400).json({ error: 'Invalid payment record. Employer name and positive amount are required.' });
      return;
    }

    const store = ensureWorkerStore(user.workerId, user.workerName);
    const existingSameId = store.payments.find((p) => p.id === payment.id);
    if (existingSameId) {
      res.status(200).json(existingSameId);
      return;
    }

    const normEmp = payment.employerName.trim().toLowerCase();
    const normNotes = (typeof payment.notes === 'string' ? payment.notes : '').trim().toLowerCase();
    const duplicate = store.payments.find(
      (p) =>
        p.id !== payment.id &&
        typeof p.employerName === 'string' &&
        p.employerName.trim().toLowerCase() === normEmp &&
        p.date === payment.date &&
        Math.round(Number(p.amount) || 0) === Math.round(payment.amount) &&
        p.type === payment.type &&
        (typeof p.notes === 'string' ? p.notes : '').trim().toLowerCase() === normNotes
    );
    if (duplicate) {
      res.status(409).json({
        error: 'A matching payment entry already exists for this employer and date.',
        existing: duplicate,
      });
      return;
    }

    store.payments = [payment, ...store.payments.filter((p) => p.id !== payment.id)];
    saveWorkerStore(user.workerId, store);
    res.status(201).json(payment);
  });

  app.delete('/api/payments/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { id } = req.params;
    const store = ensureWorkerStore(user.workerId, user.workerName);
    store.payments = store.payments.filter((p) => p.id !== id);
    saveWorkerStore(user.workerId, store);
    res.json({ deleted: true, id });
  });

  app.post('/api/demo/load', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { workRecords, payments } = req.body || {};
    if (!Array.isArray(workRecords) || !Array.isArray(payments)) {
      res.status(400).json({ error: 'Invalid demo payload.' });
      return;
    }
    const store = ensureWorkerStore(user.workerId, user.workerName);
    const existingWorkIds = new Set(store.workRecords.map((r) => r.id));
    const existingPayIds = new Set(store.payments.map((p) => p.id));
    store.workRecords = [
      ...workRecords.filter((r: Record<string, unknown>) => !existingWorkIds.has(r.id)),
      ...store.workRecords,
    ];
    store.payments = [
      ...payments.filter((p: Record<string, unknown>) => !existingPayIds.has(p.id)),
      ...store.payments,
    ];
    saveWorkerStore(user.workerId, store);
    res.json(store);
  });

  app.post('/api/demo/clear', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const store = ensureWorkerStore(user.workerId, user.workerName);
    store.workRecords = store.workRecords.filter((r) => !r.isDemo);
    store.payments = store.payments.filter((p) => !p.isDemo);
    saveWorkerStore(user.workerId, store);
    res.json(store);
  });

  // Idempotent Offline Sync Endpoint (strictly scoped to authenticated worker)
  app.post('/api/sync', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const {
      workRecords = [],
      payments = [],
      deletedWorkIds = [],
      deletedPaymentIds = [],
      workerName,
    } = req.body || {};

    if (
      !Array.isArray(workRecords) ||
      !Array.isArray(payments) ||
      !Array.isArray(deletedWorkIds) ||
      !Array.isArray(deletedPaymentIds)
    ) {
      res.status(400).json({ error: 'Invalid sync payload structure.' });
      return;
    }

    const store = ensureWorkerStore(user.workerId, user.workerName);
    const deletedWorkSet = new Set(
      deletedWorkIds.filter((id): id is string => typeof id === 'string')
    );
    const deletedPaySet = new Set(
      deletedPaymentIds.filter((id): id is string => typeof id === 'string')
    );

    const workMap = new Map<string, Record<string, unknown>>();
    for (const existing of store.workRecords) {
      if (typeof existing.id === 'string' && !deletedWorkSet.has(existing.id)) {
        workMap.set(existing.id, existing);
      }
    }
    for (const incoming of workRecords) {
      if (
        incoming &&
        typeof incoming.id === 'string' &&
        !deletedWorkSet.has(incoming.id) &&
        typeof incoming.employerName === 'string' &&
        incoming.employerName.trim() &&
        typeof incoming.workType === 'string' &&
        incoming.workType.trim() &&
        typeof incoming.hoursWorked === 'number' &&
        incoming.hoursWorked > 0 &&
        typeof incoming.agreedDailyWage === 'number' &&
        incoming.agreedDailyWage > 0
      ) {
        workMap.set(incoming.id, incoming as Record<string, unknown>);
      }
    }

    const paymentMap = new Map<string, Record<string, unknown>>();
    for (const existing of store.payments) {
      if (typeof existing.id === 'string' && !deletedPaySet.has(existing.id)) {
        paymentMap.set(existing.id, existing);
      }
    }
    for (const incoming of payments) {
      if (
        incoming &&
        typeof incoming.id === 'string' &&
        !deletedPaySet.has(incoming.id) &&
        typeof incoming.employerName === 'string' &&
        incoming.employerName.trim() &&
        typeof incoming.amount === 'number' &&
        incoming.amount > 0
      ) {
        paymentMap.set(incoming.id, incoming as Record<string, unknown>);
      }
    }

    if (typeof workerName === 'string') {
      store.workerName = workerName.trim().slice(0, 120);
    }
    store.workRecords = Array.from(workMap.values());
    store.payments = Array.from(paymentMap.values());
    saveWorkerStore(user.workerId, store);

    res.json(store);
  });

  // Complete User Data Deletion Endpoint (strictly scoped to authenticated worker)
  app.delete('/api/data', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const emptyStore: StoreData = {
      workerName: '',
      workRecords: [],
      payments: [],
    };
    saveWorkerStore(user.workerId, emptyStore);
    res.json({ cleared: true });
  });

  // Voice Service Capabilities Endpoint
  app.get('/api/voice/capabilities', async (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const geminiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    const ttsAvailability = geminiConfigured
      ? await resolveTtsModelAvailability()
      : { model: null };

    res.json({
      geminiConfigured,
      sttModels: geminiConfigured ? [...STT_CANDIDATE_MODELS] : [],
      extractionModels: geminiConfigured ? [...WAGE_EXTRACTION_MODELS] : [],
      ttsModelConfigured: Boolean(ttsAvailability.model),
      supportedLanguages: ['en', 'kn', 'hi', 'ta', 'te'],
    });
  });

  // Voice Transcript Parsing Endpoint
  app.post('/api/voice/parse-transcript', async (req, res) => {
    const { transcript, language = 'en', todayDate } = req.body || {};
    if (typeof transcript !== 'string' || !transcript.trim()) {
      res.status(400).json({ error: 'No speech transcript provided. Please speak clearly or enter details manually.' });
      return;
    }
    const safeToday = typeof todayDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(todayDate)
      ? todayDate
      : new Date().toISOString().slice(0, 10);

    try {
      const result = await parseTranscriptWithGemini(transcript.trim(), language, safeToday);
      res.json({ ...result, extractionSource: 'gemini' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
        quotaExhausted: Boolean(formatted.quotaExhausted),
      });
    }
  });

  // Noise-Resistant Audio Transcription Endpoint (supports transcribeOnly separation)
  app.post('/api/voice/transcribe-audio', async (req, res) => {
    const {
      audioBase64,
      mimeType = 'audio/webm',
      language = 'en',
      todayDate,
      transcribeOnly = false,
    } = req.body || {};

    const validatedAudio = validateAndDecodeAudioPayload(audioBase64, mimeType);
    if (validatedAudio.ok === false) {
      res.status(validatedAudio.status).json({
        error: validatedAudio.error,
        code: validatedAudio.code,
      });
      return;
    }

    const safeToday = typeof todayDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(todayDate)
      ? todayDate
      : new Date().toISOString().slice(0, 10);

    try {
      const ai = getGeminiClient();
      const targetLanguage = LANGUAGE_NAMES[language] || 'English';
      const audioParts = [
        {
          inlineData: {
            mimeType: validatedAudio.mimeType,
            data: validatedAudio.base64,
          },
        },
        {
          text: `Listen carefully to this spoken audio from an Indian daily-wage worker. Transcribe the exact spoken words verbatim in their original language/script (${targetLanguage}, English, or mixed regional speech with numbers). Do NOT translate or invent words. Ignore background construction/street noise. If there is only silence or unintelligible background noise with no clear spoken words, return exactly "[NO_SPEECH]". Return ONLY the transcript text or "[NO_SPEECH]".`,
        },
      ];

      const { result: transcribeResponse } = await executeGeminiWithBackoff({
        models: STT_CANDIDATE_MODELS,
        operationName: 'stt',
        invoke: (model) =>
          ai.models.generateContent({
            model,
            contents: { parts: audioParts },
            config:
              model === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : undefined,
          }),
      });
      const transcript = (transcribeResponse.text ?? '').trim();

      if (!transcript || transcript.includes('[NO_SPEECH]')) {
        res.status(422).json({
          error: 'Could not hear clear speech due to silence or background noise. Please speak closer to the microphone or enter details manually.',
          code: 'NO_CLEAR_SPEECH',
        });
        return;
      }

      if (transcribeOnly) {
        res.json({
          transcript,
          language,
          sttProvider: 'gemini',
        });
        return;
      }

      try {
        const parsed = await parseTranscriptWithGemini(transcript, language, safeToday);
        res.json({ ...parsed, extractionSource: 'gemini' });
      } catch (extractErr) {
        const formattedExtract = formatGeminiError(extractErr);
        res.status(200).json({
          transcript,
          extractionFailed: true,
          extractionError: formattedExtract.message,
          extractionCode: formattedExtract.code,
          quotaExhausted: Boolean(formattedExtract.quotaExhausted),
        });
      }
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({
        error: formatted.message,
        code: formatted.code,
        quotaExhausted: Boolean(formatted.quotaExhausted),
      });
    }
  });

  // Server-side Text-to-Speech Endpoint (for languages where browser TTS voice may be unavailable)
  app.post('/api/voice/tts', async (req, res) => {
    const { text, language = 'en' } = req.body || {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech output.' });
      return;
    }

    try {
      const availability = await resolveTtsModelAvailability();
      if (!availability.model || !availability.apiVersion) {
        res.status(503).json({
          error: 'Server speech synthesis model is unavailable for this API key. Use browser speech synthesis.',
          code: 'TTS_MODEL_UNAVAILABLE',
          fallback: 'browser',
        });
        return;
      }

      const ai = getGeminiClient(availability.apiVersion);
      const targetLanguage = LANGUAGE_NAMES[language] || 'English';
      const cleanText = text.trim().slice(0, 600);
      const ttsContents = [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: `Clear, warm, respectful ${targetLanguage} voice assistant`,
              },
            },
          ],
        },
      ];

      const modelsToTry = availability.listSucceeded
        ? [availability.model]
        : [availability.model, ...TTS_CANDIDATE_MODELS.filter((m) => m !== availability.model)];

      let response;
      let lastErr: unknown;

      for (const candidateModel of modelsToTry) {
        try {
          response = await ai.models.generateContent({
            model: candidateModel,
            contents: ttsContents,
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          });
          lastErr = undefined;
          break;
        } catch (ttsErr) {
          const msg = ttsErr instanceof Error ? ttsErr.message : String(ttsErr);
          if (isNotFoundGeminiError(ttsErr)) {
            lastErr = ttsErr;
            continue;
          }
          if (msg.includes('speechConfig') || msg.includes('speechMetadata') || msg.includes('INVALID_ARGUMENT')) {
            try {
              response = await ai.models.generateContent({
                model: candidateModel,
                contents: [{ role: 'user', parts: [{ text: cleanText }] }],
                config: {
                  responseModalities: ['AUDIO'],
                },
              });
              lastErr = undefined;
              break;
            } catch (retryErr) {
              if (isNotFoundGeminiError(retryErr)) {
                lastErr = retryErr;
                continue;
              }
              throw retryErr;
            }
          }
          throw ttsErr;
        }
      }

      if (!response && lastErr && isNotFoundGeminiError(lastErr)) {
        ttsAvailabilityCache = {
          checkedAt: Date.now(),
          model: null,
          apiVersion: null,
          listSucceeded: availability.listSucceeded,
          reason: 'TTS_MODEL_NOT_FOUND',
        };
        console.warn('[TTS] No Gemini TTS model is enabled for this API key; falling back to browser speech.');
        res.status(503).json({
          error: 'Server speech synthesis model is unavailable for this API key. Use browser speech synthesis.',
          code: 'TTS_MODEL_UNAVAILABLE',
          fallback: 'browser',
        });
        return;
      }

      const base64Audio = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Unable to generate audio playback.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  // Rights Assistant Q&A Endpoint
  app.post('/api/rights/ask', async (req, res) => {
    const { question, language = 'en' } = req.body || {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please enter or speak your workplace rights question.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const targetLanguage = LANGUAGE_NAMES[language] || 'English';

      const rightsSystemInstruction = `You are ShramSaathi's Workplace Rights Awareness Assistant for India's daily-wage and informal-sector workers.
Respond strictly in ${targetLanguage} using simple, clear, respectful, everyday language (no heavy legal jargon).

Explain general rights under Indian labour laws such as:
- Minimum Wages Act / Code on Wages (state-wise minimum wage, right to full agreed wage)
- Working hours (standard 8-hour day, rest intervals, overtime pay typically 2x under applicable acts)
- Timely payment of wages & protection against illegal deductions
- Equal Remuneration for men and women
- Workplace safety & Employees' Compensation for workplace injuries
- e-Shram registration, Building and Other Construction Workers (BOCW) Welfare Board, Labour Commissioner complaints, NALSA Free Legal Aid (Helpline 15100), and Shram Suvidha / e-Shram Helpline (14434).

CRITICAL BOUNDARIES:
1. Clearly state in a short concluding note in ${targetLanguage} that this is general legal awareness information, NOT verified legal advice for a specific court case, and recommend consulting a Labour Officer or calling NALSA Free Legal Aid (15100) for verified legal guidance.
2. Never invent state-specific rupee minimum wage numbers if unsure—instead explain that minimum wage varies by state and skill category and can be checked with the State Labour Department.
3. Keep the response concise (3-5 short paragraphs or bullet points) so it is easy to read on a phone and listen to aloud.`;

      const { result: response } = await executeGeminiWithBackoff({
        models: WAGE_EXTRACTION_MODELS,
        operationName: 'rights-qa',
        invoke: (model) =>
          ai.models.generateContent({
            model,
            contents: `Worker question: "${question.trim()}"`,
            config: {
              systemInstruction: rightsSystemInstruction,
              ...(model === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          }),
      });

      const answer = (response.text ?? '').trim();
      if (!answer) {
        res.status(500).json({ error: 'Could not generate a rights explanation right now.' });
        return;
      }

      res.json({ answer });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
    }
  });

  // Ensure unmatched /api/* endpoints always return JSON rather than SPA index.html
  app.use('/api', (req, res) => {
    res.status(404).json({
      error: `API endpoint not found: ${req.method} ${req.originalUrl}`,
      code: 'API_ROUTE_NOT_FOUND',
    });
  });

  // Express JSON error handler for /api/* (prevents Express default HTML error pages)
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const errObj = err as { type?: string; status?: number; statusCode?: number; message?: string };
    const status =
      typeof errObj?.status === 'number'
        ? errObj.status
        : typeof errObj?.statusCode === 'number'
          ? errObj.statusCode
          : 500;

    if (req.originalUrl.startsWith('/api')) {
      if (errObj?.type === 'entity.too.large' || status === 413) {
        res.status(413).json({
          error: 'Audio recording is too large. Please record a shorter clip or enter details manually.',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      if (err instanceof SyntaxError && status === 400) {
        res.status(400).json({
          error: 'Invalid JSON payload sent to server.',
          code: 'INVALID_REQUEST_JSON',
        });
        return;
      }
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: 'Server error while processing voice request. Please retry or enter details manually.',
        code: 'INTERNAL_SERVER_ERROR',
      });
      return;
    }
    next(err);
  });

  const httpServer = http.createServer(app);

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: ['.run.app', 'localhost', '.localhost'],
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ShramSaathi server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ShramSaathi server:', err);
  process.exit(1);
});
