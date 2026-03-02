import { h } from 'preact';

const i18n = (key) => browser.i18n.getMessage(key);

function statusClass(status) {
  if (status >= 200 && status < 300) return 'status-2xx';
  if (status >= 300 && status < 400) return 'status-3xx';
  if (status >= 400 && status < 500) return 'status-4xx';
  if (status >= 500) return 'status-5xx';
  return '';
}

function mimeShort(mimeType) {
  if (!mimeType) return '';
  // e.g. "application/json" → "json"
  const parts = mimeType.split('/');
  return parts.length > 1 ? parts[1] : mimeType;
}

export function RequestList({ requests, selectedIds, onSelectionChange }) {
  if (requests.length === 0) {
    return (
      <div class="empty-state">
        <p>{i18n('emptyState')}</p>
        <p class="hint">{i18n('emptyStateHint')}</p>
      </div>
    );
  }

  const allSelected = requests.length > 0 && requests.every((r) => selectedIds.has(r.id));

  const toggleAll = () => {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(requests.map((r) => r.id)));
    }
  };

  const toggleOne = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    onSelectionChange(next);
  };

  return (
    <div class="request-list-container">
      <table class="request-table">
        <thead>
          <tr>
            <th class="col-select">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                title={i18n('selectAll')}
              />
            </th>
            <th class="col-method">{i18n('colMethod')}</th>
            <th class="col-status">{i18n('colStatus')}</th>
            <th class="col-path">{i18n('colPath')}</th>
            <th class="col-type">{i18n('colType')}</th>
            <th class="col-size">{i18n('colSize')}</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req.id}>
              <td class="col-select">
                <input
                  type="checkbox"
                  checked={selectedIds.has(req.id)}
                  onChange={() => toggleOne(req.id)}
                />
              </td>
              <td class="col-method">
                <span class={`method-badge method-${req.method}`}>{req.method}</span>
              </td>
              <td class={`col-status ${statusClass(req.status)}`}>{req.status}</td>
              <td class="col-path" title={req.pathname + req.search}>
                {req.pathname}
              </td>
              <td class="col-type" title={req.responseMimeType}>
                {mimeShort(req.responseMimeType)}
              </td>
              <td class="col-size">{req.responseSizeFormatted}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
