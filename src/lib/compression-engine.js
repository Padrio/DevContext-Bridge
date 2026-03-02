import { HEADER_ALLOWLIST, TEXT_MIME_TYPES, DEFAULT_OPTIONS } from '../shared/constants.js';
import { maskSensitiveData, maskHeaderValue } from './sensitive-data.js';
import { formatAsText } from './formatters/text-formatter.js';
import { formatAsJson } from './formatters/json-formatter.js';

/**
 * Check if a MIME type is text-based.
 */
function isTextMime(mimeType) {
  if (!mimeType) return false;
  return TEXT_MIME_TYPES.some((t) =>
    t.endsWith('/') ? mimeType.startsWith(t) : mimeType === t
  );
}

/**
 * Filter headers through the allowlist.
 */
function filterHeaders(headers, shouldMask) {
  if (!headers) return {};
  const filtered = {};
  for (const [name, value] of Object.entries(headers)) {
    if (HEADER_ALLOWLIST.has(name)) {
      filtered[name] = shouldMask ? maskHeaderValue(name, value) : value;
    }
  }
  return filtered;
}

/**
 * Pretty-print JSON if possible, otherwise return as-is.
 */
function prettyPrintJson(text) {
  if (!text) return text;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

/**
 * Process a body: truncate, detect binary, pretty-print JSON, mask sensitive data.
 */
function processBody(body, mimeType, options) {
  if (body == null) return null;

  // Binary content detection
  if (!isTextMime(mimeType) && mimeType) {
    // Estimate size from the body string length
    const sizeEstimate = body.length;
    const sizeFormatted = formatBytes(sizeEstimate);
    return `[Binary: ${mimeType}, ${sizeFormatted}]`;
  }

  let processed = body;

  // Pretty-print JSON bodies
  if (mimeType && mimeType.includes('json')) {
    processed = prettyPrintJson(processed);
  }

  // Truncate
  if (processed.length > options.maxBodyLength) {
    const totalLength = processed.length;
    processed =
      processed.substring(0, options.maxBodyLength) +
      `\n... [truncated, ${totalLength} chars total]`;
  }

  // Mask sensitive data
  if (options.maskSensitiveData) {
    processed = maskSensitiveData(processed);
  }

  return processed;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Compress an array of normalized requests according to options.
 *
 * @param {Array} requests - Array of NormalizedRequest objects
 * @param {object} [userOptions] - Compression options (merged with defaults)
 * @returns {{ output: string, charCount: number, requestCount: number }}
 */
export function compressRequests(requests, userOptions = {}) {
  const options = { ...DEFAULT_OPTIONS, ...userOptions };

  const compressed = requests.map((req) => {
    const entry = {
      method: req.method,
      pathname: req.pathname,
      search: req.search,
      status: req.status,
      requestMimeType: req.requestMimeType,
      responseMimeType: req.responseMimeType,
      requestHeaders: filterHeaders(req.requestHeaders, options.maskSensitiveData),
      responseHeaders: filterHeaders(req.responseHeaders, options.maskSensitiveData),
      requestBody: null,
      responseBody: null,
    };

    if (options.includeRequestBody && req.requestBody != null) {
      entry.requestBody = processBody(req.requestBody, req.requestMimeType, options);
    }

    if (options.includeResponseBody && req.responseBody != null) {
      entry.responseBody = processBody(req.responseBody, req.responseMimeType, options);
    }

    return entry;
  });

  const output =
    options.format === 'json'
      ? formatAsJson(compressed)
      : formatAsText(compressed);

  return {
    output,
    charCount: output.length,
    requestCount: compressed.length,
  };
}
