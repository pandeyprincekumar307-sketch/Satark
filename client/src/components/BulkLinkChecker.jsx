import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, FileSpreadsheet, Loader2, ScanSearch, Shield, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { analyzeBulk } from '../lib/api.js';
import { BULK_CSV_MAX_BYTES, parseLinkCsv } from '../lib/bulkCsv.js';

const categoryKey = (category) => category === 'Suspicious' || category === 'Caution' ? category : 'clear';
const categoryTone = (category) => category === 'Suspicious' ? 'high' : category === 'Caution' ? 'caution' : 'clear';

export default function BulkLinkChecker() {
  const { t } = useTranslation();
  const [fileName, setFileName] = useState('');
  const [dataset, setDataset] = useState(null);
  const [results, setResults] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const resultHeadingRef = useRef(null);
  const requestRef = useRef(null);
  const versionRef = useRef(0);
  const isBusy = status === 'reading' || status === 'checking';

  useEffect(() => () => {
    versionRef.current += 1;
    requestRef.current?.abort();
  }, []);

  useEffect(() => {
    if (status === 'success') resultHeadingRef.current?.focus();
  }, [status]);

  const reset = () => {
    versionRef.current += 1;
    requestRef.current?.abort();
    requestRef.current = null;
    setFileName('');
    setDataset(null);
    setResults(null);
    setError(null);
    setStatus('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const readFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const version = ++versionRef.current;
    requestRef.current?.abort();
    requestRef.current = null;
    setFileName(file.name);
    setDataset(null);
    setResults(null);
    setError(null);
    setStatus('reading');
    try {
      if (!/\.csv$/i.test(file.name)) throw { code: 'fileType' };
      if (file.size > BULK_CSV_MAX_BYTES) throw { code: 'file_too_large' };
      const content = await file.text();
      if (version !== versionRef.current) return;
      const parsed = parseLinkCsv(content);
      setDataset(parsed);
      setStatus('ready');
    } catch (failure) {
      if (version !== versionRef.current) return;
      const code = failure?.code || 'fileError';
      setError(t('bulk.' + code, { defaultValue: t('bulk.fileError') }));
      setStatus('error');
    } finally {
      // Allow choosing the same file again after a parsing error.
      if (version === versionRef.current && fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const checkAll = async () => {
    // A ref prevents double submissions before React updates the button.
    if (!dataset?.links.length || requestRef.current || isBusy) return;
    const controller = new AbortController();
    const version = ++versionRef.current;
    requestRef.current = controller;
    setStatus('checking');
    setError(null);
    setResults(null);
    try {
      const response = await analyzeBulk(dataset.links.map((link) => link.url), controller.signal);
      if (controller.signal.aborted || version !== versionRef.current) return;
      if (!response.ok) {
        setError(t(`errors.${response.error}`, { defaultValue: t('errors.bad_response') }));
        setStatus('error');
        return;
      }
      setResults(response.data.results.map((item, index) => ({ ...item, rows: dataset.links[index].rows })));
      setStatus('success');
    } catch {
      if (!controller.signal.aborted && version === versionRef.current) {
        setError(t('errors.network_error'));
        setStatus('error');
      }
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  };

  const cancel = () => {
    versionRef.current += 1;
    requestRef.current?.abort();
    requestRef.current = null;
    setStatus('cancelled');
  };

  return (
    <div className="console-layout console-bulk-layout">
      <section className="console-panel console-bulk-intake" aria-labelledby="bulk-title">
        <div className="console-panel-heading">
          <h2 id="bulk-title"><FileSpreadsheet size={17} aria-hidden="true" /> {t('bulk.title')}</h2>
          <span className="console-tag">CSV</span>
        </div>
        <p className="console-bulk-description">{t('bulk.description')}</p>
        <div className="console-bulk-upload">
          <FileSpreadsheet size={28} aria-hidden="true" />
          <label htmlFor="bulk-csv">{t('bulk.chooseFile')}</label>
          <input ref={fileInputRef} id="bulk-csv" type="file" accept=".csv,text/csv" onChange={readFile} disabled={isBusy} aria-describedby="bulk-file-hint" />
          <p id="bulk-file-hint">{t('bulk.fileHint')}</p>
        </div>
        <p className="console-bulk-help">{t('bulk.formats')}</p>
        {fileName && <div className="console-bulk-file"><strong>{fileName}</strong><button type="button" className="console-text-button" onClick={reset} aria-label={t('bulk.reset')}><X size={16} aria-hidden="true" /></button></div>}
        {error && <div className="console-error" role="alert"><AlertCircle size={18} aria-hidden="true" /><div><h3>{t('bulk.errorTitle')}</h3><p>{error}</p></div></div>}
        {status === 'reading' && <p role="status">{t('bulk.reading')}</p>}
        {dataset && <>
          <div className="console-bulk-stats" role="status">
            <strong>{t('bulk.stats', { rows: dataset.rows, links: dataset.links.length })}</strong>
            <span>{t('bulk.skipped', { count: dataset.skippedRows })}</span>
            <span>{t('bulk.duplicates', { count: dataset.duplicates })}</span>
          </div>
          <div className="console-bulk-preview">
            <h3>{t('bulk.preview')}</h3>
            <ul>{dataset.links.slice(0, 5).map((link) => <li key={link.url}><code>{link.url}</code></li>)}</ul>
            {dataset.links.length > 5 && <p>{t('bulk.previewMore', { count: dataset.links.length - 5 })}</p>}
          </div>
          <button type="button" className="console-analyze-button" disabled={isBusy} onClick={checkAll}>
            {status === 'checking' ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <ScanSearch size={18} aria-hidden="true" />}
            {t(status === 'checking' ? 'bulk.checking' : 'bulk.checkAll', { count: dataset.links.length })}
          </button>
          {status === 'checking' && <button type="button" className="console-text-button" onClick={cancel}>{t('bulk.cancel')}</button>}
          {status === 'cancelled' && <p role="status">{t('bulk.cancelled')}</p>}
        </>}
        <p className="console-bulk-help">{t('bulk.normalization')}</p>
        <p className="console-bulk-help">{t('bulk.privacy')}</p>
      </section>

      <section className="console-workbench" aria-label={t('bulk.resultTitle')} aria-busy={status === 'checking'}>
        {results ? <div className="console-panel console-bulk-results">
          <div className="console-panel-heading">
            <h2 ref={resultHeadingRef} tabIndex={-1}>{t('bulk.resultTitle')}</h2>
            <span className="console-tag">{t('bulk.resultCount', { count: results.length })}</span>
          </div>
          <div className="console-bulk-summary" role="status">
            {['Suspicious', 'Caution', 'No known red flags found'].map((category) => <div key={category} className={`console-bulk-verdict is-${categoryTone(category)}`}>
              <strong>{results.filter((item) => item.result.category === category).length}</strong>
              <span>{t(`risk.${categoryKey(category)}.label`)}</span>
            </div>)}
          </div>
          <p className="console-bulk-help" id="bulk-scope">{t('bulk.scope')}</p>
          <div className="console-table-wrap console-bulk-table" tabIndex={0} role="region" aria-label={t('bulk.resultTitle')}>
            <table aria-describedby="bulk-scope">
              <thead><tr>
                <th scope="col">{t('bulk.rowsColumn')}</th><th scope="col">{t('bulk.linkColumn')}</th>
                <th scope="col">{t('bulk.verdictColumn')}</th><th scope="col">{t('bulk.scoreColumn')}</th><th scope="col">{t('bulk.flagsColumn')}</th>
              </tr></thead>
              <tbody>{results.map(({ url, result, rows }) => {
                const flags = [...new Set(result.urlEvidence.flatMap((item) => item.flags))];
                return <tr key={url}>
                  <td>{rows.join(', ')}</td>
                  <td><code>{url}</code></td>
                  <td><span className={`console-bulk-verdict is-${categoryTone(result.category)}`}>{t(`risk.${categoryKey(result.category)}.label`)}</span></td>
                  <td>{result.score} / 100</td>
                  <td>{flags.length ? <ul>{flags.map((flag) => <li key={flag}>{t(`ledger.urlFlags.${flag}`, { defaultValue: t('ledger.checks.securityCheck') })}</li>)}</ul> : t('bulk.noFlags')}</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        </div> : <div className="console-empty" aria-live="polite">
          {status === 'checking' ? <span className="console-spinner" aria-hidden="true" /> : <div className="console-empty-icon"><Shield size={25} aria-hidden="true" /></div>}
          <h2>{status === 'checking' ? t('bulk.checking', { count: dataset.links.length }) : t('bulk.emptyTitle')}</h2>
          <p>{t('bulk.emptyBody')}</p>
          <p>{t('bulk.scope')}</p>
        </div>}
      </section>
    </div>
  );
}
