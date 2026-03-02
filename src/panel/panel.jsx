import { h, render } from 'preact';
import { useState, useEffect, useMemo, useCallback, useRef } from 'preact/hooks';
import { DEFAULT_OPTIONS, STATUS_RANGES } from '../shared/constants.js';
import { compressRequests } from '../lib/compression-engine.js';
import { startCapture } from '../lib/request-capture.js';
import { Toolbar } from './components/Toolbar.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { RequestList } from './components/RequestList.jsx';
import { OutputPreview } from './components/OutputPreview.jsx';

function App() {
  const [requests, setRequests] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [filters, setFilters] = useState({ method: '', status: '', url: '' });
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [copyState, setCopyState] = useState('idle'); // idle | success | error
  const copyTimerRef = useRef(null);

  // Start capturing requests on mount
  useEffect(() => {
    startCapture((normalizedRequest) => {
      setRequests((prev) => [...prev, normalizedRequest]);
    });
  }, []);

  // Filter requests based on current filters
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (filters.method && req.method !== filters.method) return false;

      if (filters.status) {
        const range = STATUS_RANGES.find((r) => r.label === filters.status);
        if (range && (req.status < range.min || req.status > range.max)) return false;
      }

      if (filters.url && !req.pathname.toLowerCase().includes(filters.url.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [requests, filters]);

  // Get selected requests in capture order
  const selectedRequests = useMemo(() => {
    return filteredRequests.filter((r) => selectedIds.has(r.id));
  }, [filteredRequests, selectedIds]);

  // Compress selected requests
  const compressed = useMemo(() => {
    if (selectedRequests.length === 0) {
      return { output: '', charCount: 0, requestCount: 0 };
    }
    return compressRequests(selectedRequests, options);
  }, [selectedRequests, options]);

  const handleCopy = useCallback(async () => {
    if (!compressed.output) return;
    try {
      await navigator.clipboard.writeText(compressed.output);
      setCopyState('success');
    } catch {
      setCopyState('error');
    }
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyState('idle'), 1500);
  }, [compressed.output]);

  const handleClear = useCallback(() => {
    setRequests([]);
    setSelectedIds(new Set());
  }, []);

  return (
    <>
      <Toolbar
        options={options}
        onOptionsChange={setOptions}
        onCopy={handleCopy}
        onClear={handleClear}
        copyState={copyState}
      />
      <FilterBar filters={filters} onFilterChange={setFilters} />
      <RequestList
        requests={filteredRequests}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />
      <OutputPreview
        output={compressed.output}
        charCount={compressed.charCount}
        selectedCount={selectedRequests.length}
      />
    </>
  );
}

render(<App />, document.getElementById('app'));
