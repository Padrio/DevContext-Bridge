/**
 * Format compressed requests as structured JSON.
 *
 * @param {Array} requests - Array of compressed request objects
 * @returns {string} formatted JSON string
 */
export function formatAsJson(requests) {
  const output = {
    meta: {
      tool: 'DevContext Bridge',
      version: '0.1.0',
      count: requests.length,
      timestamp: new Date().toISOString(),
    },
    requests: requests.map((req) => {
      const entry = {
        method: req.method,
        path: req.pathname + req.search,
        status: req.status,
      };

      if (req.requestHeaders && Object.keys(req.requestHeaders).length > 0) {
        entry.requestHeaders = req.requestHeaders;
      }

      if (req.requestBody != null) {
        entry.requestBody = {
          mimeType: req.requestMimeType || undefined,
          content: tryParseJson(req.requestBody),
        };
      }

      if (req.responseHeaders && Object.keys(req.responseHeaders).length > 0) {
        entry.responseHeaders = req.responseHeaders;
      }

      if (req.responseBody != null) {
        entry.responseBody = {
          mimeType: req.responseMimeType || undefined,
          content: tryParseJson(req.responseBody),
        };
      }

      return entry;
    }),
  };

  return JSON.stringify(output, null, 2);
}

/**
 * Try to parse a string as JSON so it embeds as an object (not escaped string).
 * Returns the original string if parsing fails.
 */
function tryParseJson(text) {
  if (!text || typeof text !== 'string') return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
