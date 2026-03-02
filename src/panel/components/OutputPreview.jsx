import { h } from 'preact';

const i18n = (key, ...args) => browser.i18n.getMessage(key, args);

export function OutputPreview({ output, charCount, selectedCount }) {
  return (
    <div class="output-section">
      <div class="output-preview">
        {output ? (
          <pre>{output}</pre>
        ) : (
          <pre class="placeholder">{i18n('outputPlaceholder')}</pre>
        )}
      </div>
      <div class="output-status-bar">
        <span>{i18n('charCount', String(charCount))}</span>
        <span>{i18n('selectedCount', String(selectedCount))}</span>
      </div>
    </div>
  );
}
