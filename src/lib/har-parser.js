let idCounter = 0;

/**
 * Convert [{name, value}] header array to {name: value} map with lowercase keys.
 */
function headersToMap(headers) {
  const map = {};
  if (!headers) return map;
  for (const { name, value } of headers) {
    map[name.toLowerCase()] = value;
  }
  return map;
}

/**
 * Parse a URL into pathname and query params.
 */
function parseUrl(urlString) {
  try {
    const url = new URL(urlString);
    return {
      origin: url.origin,
      pathname: url.pathname,
      search: url.search,
      queryParams: Object.fromEntries(url.searchParams.entries()),
    };
  } catch {
    return {
      origin: '',
      pathname: urlString,
      search: '',
      queryParams: {},
    };
  }
}

/**
 * Format byte size to human-readable string.
 */
function formatSize(bytes) {
  if (bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Normalize a HAR entry + response content into our internal format.
 *
 * @param {object} harEntry - HAR entry from devtools.network.onRequestFinished
 * @param {string|null} responseContent - Response body text from getContent()
 * @returns {NormalizedRequest}
 */
export function normalizeHarEntry(harEntry, responseContent) {
  const { request, response, time, startedDateTime } = harEntry;
  const url = parseUrl(request.url);

  const requestHeaders = headersToMap(request.headers);
  const responseHeaders = headersToMap(response.headers);

  const requestMimeType = request.postData?.mimeType || requestHeaders['content-type'] || '';
  const responseMimeType = response.content?.mimeType || responseHeaders['content-type'] || '';

  const responseSize = response.content?.size ?? response.bodySize ?? -1;

  return {
    id: `req-${++idCounter}-${Date.now()}`,
    timestamp: startedDateTime || new Date().toISOString(),
    method: request.method,
    url: request.url,
    origin: url.origin,
    pathname: url.pathname,
    search: url.search,
    queryParams: url.queryParams,
    requestHeaders,
    responseHeaders,
    requestMimeType: requestMimeType.split(';')[0].trim(),
    responseMimeType: responseMimeType.split(';')[0].trim(),
    requestBody: request.postData?.text || null,
    responseBody: responseContent || null,
    status: response.status,
    statusText: response.statusText,
    responseSize,
    responseSizeFormatted: formatSize(responseSize),
    time: time != null ? Math.round(time) : null,
  };
}
