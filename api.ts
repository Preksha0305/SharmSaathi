export class ApiResponseError extends Error {
  status: number;
  code: string;
  contentType: string;

  constructor(message: string, status = 0, code = 'API_ERROR', contentType = '') {
    super(message);
    this.name = 'ApiResponseError';
    this.status = status;
    this.code = code;
    this.contentType = contentType;
  }
}

export async function parseJsonApiResponse<T>(
  res: Response,
  fallbackErrorMessage = 'Request failed. Please try again.'
): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  let rawText = '';

  try {
    rawText = await res.text();
  } catch {
    throw new ApiResponseError(
      'Unable to read the server response. Please check your internet connection and retry.',
      res.status,
      'READ_FAILED',
      contentType
    );
  }

  const trimmed = rawText.trimStart();
  const lowerPrefix = trimmed.slice(0, 32).toLowerCase();
  const isHtmlBody =
    contentType.includes('text/html') ||
    lowerPrefix.startsWith('<!doctype') ||
    lowerPrefix.startsWith('<html');

  if (isHtmlBody) {
    throw new ApiResponseError(
      `The voice processing server returned an HTML page instead of JSON (HTTP ${res.status || 'unknown'}). The backend API may be unavailable, timed out, or redirected. Your transcript is preserved — please retry or enter details manually.`,
      res.status || 502,
      'HTML_INSTEAD_OF_JSON',
      contentType
    );
  }

  const isDeclaredJson =
    contentType.includes('application/json') || contentType.includes('+json');

  let parsed: unknown = null;
  if (trimmed.length > 0) {
    if (!isDeclaredJson && !trimmed.startsWith('{') && !trimmed.startsWith('[')) {
      throw new ApiResponseError(
        `Unexpected non-JSON response from server (${contentType || 'unknown type'}, HTTP ${res.status}). Your transcript is preserved — please retry or enter details manually.`,
        res.status || 502,
        'NON_JSON_RESPONSE',
        contentType
      );
    }

    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new ApiResponseError(
        `Server returned malformed JSON data (HTTP ${res.status}). Your transcript is preserved — please retry or enter details manually.`,
        res.status || 502,
        'INVALID_JSON',
        contentType
      );
    }
  }

  if (!res.ok) {
    const errObj =
      parsed && typeof parsed === 'object'
        ? (parsed as { error?: unknown; code?: unknown })
        : {};
    const serverMsg =
      typeof errObj.error === 'string' && errObj.error.trim() ? errObj.error.trim() : '';
    const serverCode =
      typeof errObj.code === 'string' && errObj.code.trim()
        ? errObj.code.trim()
        : `HTTP_${res.status}`;

    let friendlyServerMsg = serverMsg;
    if (res.status === 503) {
      friendlyServerMsg =
        'Our voice assistant is temporarily busy. Your transcript is safe. You can retry or review the extracted details manually.';
    } else if (res.status === 429) {
      friendlyServerMsg = 'Service request limit reached. Please try again later.';
    } else if (res.status === 504) {
      friendlyServerMsg = 'Connection problem. Your transcript has been preserved.';
    } else if (res.status === 502 || res.status === 500) {
      friendlyServerMsg =
        serverMsg ||
        'Our voice assistant could not complete this request right now. Your transcript is safe — please retry or review details manually.';
    }

    throw new ApiResponseError(
      friendlyServerMsg || `${fallbackErrorMessage} (HTTP ${res.status})`,
      res.status,
      serverCode,
      contentType
    );
  }

  if (parsed === null || typeof parsed !== 'object') {
    throw new ApiResponseError(
      'Server returned an empty JSON response. Please try again.',
      res.status,
      'EMPTY_JSON',
      contentType
    );
  }

  return parsed as T;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit = {},
  fallbackErrorMessage = 'Request failed. Please try again.',
  timeoutMs = 30000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: init.signal ?? controller.signal,
    });
    return await parseJsonApiResponse<T>(res, fallbackErrorMessage);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiResponseError(
        'Connection problem. Your transcript has been preserved.',
        504,
        'REQUEST_TIMEOUT'
      );
    }
    if (err instanceof TypeError) {
      throw new ApiResponseError(
        'Connection problem. Your transcript has been preserved.',
        0,
        'NETWORK_ERROR'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export function getFriendlyApiErrorMessage(err: unknown, networkFallback: string): string {
  if (err instanceof ApiResponseError) {
    if (err.status === 503 || err.code === 'SERVICE_BUSY') {
      return 'Our voice assistant is temporarily busy. Your transcript is safe. You can retry or review the extracted details manually.';
    }
    if (err.status === 429 || err.code === 'QUOTA_EXCEEDED' || err.code === 'RATE_LIMITED') {
      return 'Service request limit reached. Please try again later.';
    }
    if (
      err.status === 504 ||
      err.code === 'REQUEST_TIMEOUT' ||
      err.code === 'NETWORK_TIMEOUT' ||
      err.code === 'NETWORK_ERROR'
    ) {
      return 'Connection problem. Your transcript has been preserved.';
    }
    return err.message;
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return 'Connection problem. Your transcript has been preserved.';
  }
  if (err instanceof TypeError) {
    return 'Connection problem. Your transcript has been preserved.';
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return networkFallback;
}
