import { SENSITIVE_HEADERS } from '../shared/constants.js';

/**
 * Patterns for sensitive data in text content.
 * Each pattern has a regex and a replacement function.
 */
const SENSITIVE_PATTERNS = [
  // Bearer tokens
  {
    regex: /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/g,
    replacement: '$1[MASKED]',
  },
  // JWTs (three base64url segments separated by dots)
  {
    regex: /\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
    replacement: '[MASKED_JWT]',
  },
  // api_key query/body params
  {
    regex: /(api[_-]?key[=:]\s*["']?)[^&"'\s,}]+/gi,
    replacement: '$1[MASKED]',
  },
  // password params
  {
    regex: /(password[=:]\s*["']?)[^&"'\s,}]+/gi,
    replacement: '$1[MASKED]',
  },
  // token params
  {
    regex: /((?:access[_-]?)?token[=:]\s*["']?)[^&"'\s,}]+/gi,
    replacement: '$1[MASKED]',
  },
  // secret params
  {
    regex: /(secret[=:]\s*["']?)[^&"'\s,}]+/gi,
    replacement: '$1[MASKED]',
  },
];

/**
 * Mask sensitive data in arbitrary text content.
 *
 * @param {string} text
 * @returns {string} text with sensitive values masked
 */
export function maskSensitiveData(text) {
  if (!text) return text;
  let result = text;
  for (const { regex, replacement } of SENSITIVE_PATTERNS) {
    // Reset regex state for global patterns
    regex.lastIndex = 0;
    result = result.replace(regex, replacement);
  }
  return result;
}

/**
 * Mask a header value if it belongs to a sensitive header.
 * Preserves type prefixes (e.g., "Bearer [MASKED]").
 *
 * @param {string} headerName - lowercase header name
 * @param {string} value - header value
 * @returns {string} masked or original value
 */
export function maskHeaderValue(headerName, value) {
  if (!SENSITIVE_HEADERS.has(headerName)) return value;
  if (!value) return value;

  // Preserve auth scheme prefix
  if (headerName === 'authorization') {
    const spaceIdx = value.indexOf(' ');
    if (spaceIdx > 0) {
      return value.substring(0, spaceIdx + 1) + '[MASKED]';
    }
  }

  return '[MASKED]';
}
