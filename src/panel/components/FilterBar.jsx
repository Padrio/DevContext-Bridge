import { h } from 'preact';
import { useRef, useCallback } from 'preact/hooks';
import { HTTP_METHODS, STATUS_RANGES } from '../../shared/constants.js';

const i18n = (key) => browser.i18n.getMessage(key);

export function FilterBar({ filters, onFilterChange }) {
  const debounceTimer = useRef(null);

  const setFilter = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const handleUrlChange = useCallback(
    (e) => {
      const value = e.target.value;
      clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        setFilter('url', value);
      }, 200);
    },
    [filters, onFilterChange]
  );

  return (
    <div class="filter-bar">
      <select
        value={filters.method}
        onChange={(e) => setFilter('method', e.target.value)}
      >
        <option value="">{i18n('filterAllMethods')}</option>
        {HTTP_METHODS.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(e) => setFilter('status', e.target.value)}
      >
        <option value="">{i18n('filterAllStatus')}</option>
        {STATUS_RANGES.map((s) => (
          <option key={s.label} value={s.label}>
            {s.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder={i18n('filterUrlPlaceholder')}
        onInput={handleUrlChange}
      />
    </div>
  );
}
