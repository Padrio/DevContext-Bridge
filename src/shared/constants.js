/**
 * Header allowlist — only these headers are included in compressed output.
 * Lowercase for case-insensitive matching.
 */
export const HEADER_ALLOWLIST = new Set([
  'content-type',
  'authorization',
  'accept',
  'x-request-id',
  'x-correlation-id',
  'content-encoding',
  'content-length',
  'location',
  'x-api-key',
  'x-ratelimit-limit',
  'x-ratelimit-remaining',
  'retry-after',
  'www-authenticate',
  'cache-control',
  'etag',
  'if-none-match',
  'vary',
]);

/**
 * Headers whose values should be masked when PII masking is enabled.
 */
export const SENSITIVE_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-api-key',
  'proxy-authorization',
]);

/**
 * MIME types that are considered text and safe to read via getContent().
 */
export const TEXT_MIME_TYPES = [
  'application/json',
  'application/xml',
  'application/xhtml+xml',
  'application/javascript',
  'application/x-www-form-urlencoded',
  'application/ld+json',
  'application/graphql+json',
  'application/problem+json',
  'application/problem+xml',
  'text/',
];

/**
 * Default compression options.
 */
export const DEFAULT_OPTIONS = {
  format: 'text',
  maxBodyLength: 5000,
  maskSensitiveData: true,
  includeRequestBody: true,
  includeResponseBody: true,
  includeTimings: false,
};

/**
 * HTTP methods for filter dropdown.
 */
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];

/**
 * Status ranges for filter dropdown.
 */
export const STATUS_RANGES = [
  { label: '2xx', min: 200, max: 299 },
  { label: '3xx', min: 300, max: 399 },
  { label: '4xx', min: 400, max: 499 },
  { label: '5xx', min: 500, max: 599 },
];
