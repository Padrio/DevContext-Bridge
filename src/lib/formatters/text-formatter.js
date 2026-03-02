/**
 * Format compressed requests as human-readable text for AI consumption.
 *
 * @param {Array} requests - Array of compressed request objects
 * @returns {string} formatted text output
 */
export function formatAsText(requests) {
  const lines = [];

  for (let i = 0; i < requests.length; i++) {
    const req = requests[i];

    if (i > 0) lines.push('');
    lines.push(`--- Request ${i + 1} ---`);
    lines.push(`${req.method} ${req.pathname}${req.search} -> ${req.status}`);

    // Request headers
    if (req.requestHeaders && Object.keys(req.requestHeaders).length > 0) {
      lines.push('Request Headers:');
      for (const [name, value] of Object.entries(req.requestHeaders)) {
        lines.push(`  ${name}: ${value}`);
      }
    }

    // Request body
    if (req.requestBody != null) {
      const mimeLabel = req.requestMimeType ? ` (${req.requestMimeType})` : '';
      lines.push(`Request Body${mimeLabel}:`);
      lines.push(req.requestBody);
    }

    // Response headers
    if (req.responseHeaders && Object.keys(req.responseHeaders).length > 0) {
      lines.push('Response Headers:');
      for (const [name, value] of Object.entries(req.responseHeaders)) {
        lines.push(`  ${name}: ${value}`);
      }
    }

    // Response body
    if (req.responseBody != null) {
      const mimeLabel = req.responseMimeType ? ` (${req.responseMimeType})` : '';
      lines.push(`Response Body${mimeLabel}:`);
      lines.push(req.responseBody);
    }
  }

  return lines.join('\n');
}
