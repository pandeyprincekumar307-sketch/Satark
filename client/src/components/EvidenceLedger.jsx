import React from 'react';
import { CircleHelp, ClipboardList, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function EvidenceLedger({ ledger = [], urlEvidence = [], submittedUrl = '' }) {
  const { t } = useTranslation();
  const trimmedSubmittedUrl = submittedUrl.trim();
  const showSubmittedUrl = trimmedSubmittedUrl &&
    !urlEvidence.some((item) => item.url === trimmedSubmittedUrl);
  if ((!ledger || ledger.length === 0) && (!urlEvidence || urlEvidence.length === 0) && !showSubmittedUrl) return null;

  return (
    <section className="console-panel console-ledger">
      <div className="console-panel-heading">
        <h2><ClipboardList size={15} aria-hidden="true" /> {t('ledger.title')}</h2>
        <span className="console-tag">{t('ledger.deterministic')}</span>
      </div>

      {ledger?.length > 0 && (
        <div className="console-table-wrap">
          <table>
            <thead>
              <tr><th scope="col">{t('ledger.ruleColumn')}</th><th scope="col">{t('ledger.statusColumn')}</th></tr>
            </thead>
            <tbody>
              {ledger.map((item, index) => {
                const status = ['triggered', 'not_triggered', 'unavailable', 'not_used'].includes(item.status)
                  ? item.status
                  : 'not_used';
                const checkLabel = item.id
                  ? t(`ledger.checks.${item.id}`, { defaultValue: t('ledger.checks.securityCheck') })
                  : t('ledger.checks.securityCheck');
                return (
                  <tr key={`${item.id || index}-${index}`}>
                    <td>{checkLabel}</td>
                    <td><span className={`console-status is-${status}`}>{t(`ledger.${status}`)}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {urlEvidence?.length > 0 && (
        <div className="console-url-evidence">
          <h3><ExternalLink size={14} aria-hidden="true" /> {t('ledger.urlInspectionCount', { count: urlEvidence.length })}</h3>
          {urlEvidence.map((item, index) => (
            <div className="console-url-evidence-item" key={`${item.url}-${index}`}>
              <code>{item.url}</code>
              {item.flags?.length > 0 ? (
                <ul>{item.flags.map((flag) => (
                  <li key={flag}>{t(`ledger.urlFlags.${flag}`, { defaultValue: t('ledger.checks.securityCheck') })}</li>
                ))}</ul>
              ) : (
                <p>{t('ledger.noAnomalies')}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {showSubmittedUrl && (
        <div className="console-url-evidence">
          <h3><ExternalLink size={14} aria-hidden="true" /> {t('ledger.submittedLink')}</h3>
          <div className="console-url-evidence-item">
            <code>{trimmedSubmittedUrl}</code>
            <p>{t('ledger.linkNotInspected')}</p>
          </div>
        </div>
      )}

      <p className="console-ledger-note">
        <CircleHelp size={14} aria-hidden="true" />
        {t('ledger.unavailableNote')}
      </p>
    </section>
  );
}
