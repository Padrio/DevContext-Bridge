import { h } from 'preact';

const i18n = (key) => browser.i18n.getMessage(key);

export function Toolbar({ options, onOptionsChange, onCopy, onClear, copyState }) {
  const setOption = (key, value) => {
    onOptionsChange({ ...options, [key]: value });
  };

  let copyBtnClass = 'primary';
  let copyBtnText = i18n('copyButton');
  if (copyState === 'success') {
    copyBtnClass = 'copy-success';
    copyBtnText = i18n('copiedFeedback');
  } else if (copyState === 'error') {
    copyBtnClass = 'copy-error';
    copyBtnText = i18n('copyError');
  }

  return (
    <div class="toolbar">
      <div class="toolbar-group">
        <button class={copyBtnClass} onClick={onCopy}>
          {copyBtnText}
        </button>
        <button onClick={onClear}>{i18n('clearButton')}</button>
      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">
        <div class="format-toggle">
          <button
            class={options.format === 'text' ? 'active' : ''}
            onClick={() => setOption('format', 'text')}
          >
            {i18n('formatText')}
          </button>
          <button
            class={options.format === 'json' ? 'active' : ''}
            onClick={() => setOption('format', 'json')}
          >
            {i18n('formatJson')}
          </button>
        </div>
      </div>

      <div class="toolbar-separator" />

      <div class="toolbar-group">
        <label>
          <input
            type="checkbox"
            checked={options.maskSensitiveData}
            onChange={(e) => setOption('maskSensitiveData', e.target.checked)}
          />
          {i18n('optionMaskPii')}
        </label>
      </div>

      <div class="toolbar-group">
        <label>
          <input
            type="checkbox"
            checked={options.includeRequestBody && options.includeResponseBody}
            onChange={(e) => {
              onOptionsChange({
                ...options,
                includeRequestBody: e.target.checked,
                includeResponseBody: e.target.checked,
              });
            }}
          />
          {i18n('optionBodies')}
        </label>
      </div>

      <div class="toolbar-group">
        <label>
          {i18n('optionMaxBodyLength')}
          <input
            type="number"
            min="100"
            max="100000"
            step="500"
            value={options.maxBodyLength}
            onChange={(e) => setOption('maxBodyLength', parseInt(e.target.value, 10) || 5000)}
          />
        </label>
      </div>
    </div>
  );
}
