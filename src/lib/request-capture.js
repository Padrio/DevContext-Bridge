import { TEXT_MIME_TYPES } from '../shared/constants.js';
import { normalizeHarEntry } from './har-parser.js';

/**
 * Check if a response MIME type is text-based and worth fetching content for.
 */
function shouldFetchContent(mimeType) {
  if (!mimeType) return false;
  const clean = mimeType.split(';')[0].trim();
  return TEXT_MIME_TYPES.some((t) =>
    t.endsWith('/') ? clean.startsWith(t) : clean === t
  );
}

/**
 * Start capturing network requests via DevTools API.
 * Calls onRequest(normalizedRequest) for each completed request.
 *
 * @param {function} onRequest - Callback receiving a NormalizedRequest object
 */
export function startCapture(onRequest) {
  browser.devtools.network.onRequestFinished.addListener((harEntry) => {
    const responseMime =
      harEntry.response?.content?.mimeType?.split(';')[0].trim() || '';

    if (shouldFetchContent(responseMime)) {
      harEntry.getContent((content) => {
        const normalized = normalizeHarEntry(harEntry, content);
        onRequest(normalized);
      });
    } else {
      const normalized = normalizeHarEntry(harEntry, null);
      onRequest(normalized);
    }
  });
}
