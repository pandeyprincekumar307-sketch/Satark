import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  ChevronDown,
  ExternalLink,
  HelpCircle,
  History,
  Layers,
  Lock,
  Phone,
  ShieldCheck,
  Table,
  Zap
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VALIDATION_SETS, formatMetricValue } from '../data/validationResults.js';
import { HELPLINE_1930_TEL, OFFICIAL_LINKS, isOfficialLink } from '../lib/officialLinks.js';

export default function ValidationPage({ onBack }) {
  const { t } = useTranslation();
  const [activeStage, setActiveStage] = useState(0);
  const datasetKeys = ['dev', 'probe', 'test'];
  const pipeline = t('validation.pipeline', { returnObjects: true });
  const security = t('validation.security', { returnObjects: true });
  const guide = t('validation.guide', { returnObjects: true });
  const hindiGuideItems = t('validation.hindiGuideItems', { returnObjects: true });
  const metricDisclaimers = t('validation.metricDisclaimers', { returnObjects: true });
  const limitations = t('validation.limitations', { returnObjects: true });
  const displayMetricValue = (value, isPercent) => (
    value == null ? t('validation.notRun') : formatMetricValue(value, isPercent)
  );

  return (
    <div className="how-page">
      <div className="how-toolbar">
        <button type="button" className="how-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{t('validation.back')}</span>
        </button>
      </div>

      <header className="how-hero">
        <div className="how-hero-copy">
          <span className="how-eyebrow"><Zap size={13} aria-hidden="true" /> {t('validation.badge')}</span>
          <h1>{t('validation.heading')}</h1>
          <p>{t('validation.intro')}</p>
          <div className="how-hero-stats">
            <span><Layers size={14} aria-hidden="true" /><strong>07</strong> {t('validation.stagesLabel')}</span>
            <span><ShieldCheck size={14} aria-hidden="true" /><strong>{t('dashboard.privacyTitle')}</strong></span>
            <a href={HELPLINE_1930_TEL}><Phone size={14} aria-hidden="true" /><strong>{t('report.call1930')}</strong></a>
          </div>
        </div>
        <div className="how-hero-flow" aria-hidden="true">
          {pipeline.slice(0, 4).map((step, index) => (
            <React.Fragment key={step.title}>
              <span className="how-flow-node"><small>0{index + 1}</small>{step.title}</span>
              {index < 3 && <ArrowRight size={14} />}
            </React.Fragment>
          ))}
        </div>
      </header>

      <section className="how-analyzer-callout" aria-labelledby="how-analyzer-title">
        <div className="how-analyzer-mark"><ShieldCheck size={19} aria-hidden="true" /></div>
        <div className="how-analyzer-copy"><h2 id="how-analyzer-title">{t('validation.analyzerCtaTitle')}</h2><p>{t('validation.analyzerCtaBody')}</p></div>
        <button type="button" className="how-analyzer-action" onClick={onBack}>{t('validation.analyzerCtaButton')}<ArrowRight size={15} aria-hidden="true" /></button>
      </section>

      <section className="how-section how-architecture" aria-labelledby="how-architecture-title">
        <div className="how-section-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><Layers size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">01 / {t('validation.processLabel')}</p><h2 id="how-architecture-title">{t('validation.pipelineTitle')}</h2></div>
          </div>
          <span className="how-section-count">{String(pipeline.length).padStart(2, '0')} {t('validation.stagesLabel', { defaultValue: 'STAGES' })}</span>
        </div>
        <div className="how-stage-selector" aria-label={t('validation.pipelineTitle')}>
          {pipeline.map((item, index) => (
            <button key={item.title} type="button" className={activeStage === index ? 'is-active' : ''} aria-pressed={activeStage === index} onClick={() => setActiveStage(index)}>
              <span>{String(index + 1).padStart(2, '0')}</span>{item.title}
            </button>
          ))}
        </div>
        <article className="how-stage-detail" key={activeStage}>
          <span className="how-stage-detail-number">{String(activeStage + 1).padStart(2, '0')}</span>
          <div><p className="how-overline">{activeStage + 1} / {pipeline.length} {t('validation.stagesLabel')}</p><h3>{pipeline[activeStage].title}</h3><p>{pipeline[activeStage].desc}</p></div>
          <span className="how-stage-detail-tag">{t('validation.processLabel')}</span>
        </article>
      </section>

      <section className="how-section how-integrations" aria-labelledby="how-integrations-title">
        <div className="how-section-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><Phone size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">02 / {t('validation.safeguardsLabel')}</p><h2 id="how-integrations-title">{t('validation.integrationTitle')}</h2></div>
          </div>
        </div>
        <div className="how-integration-grid">
          <a className="how-integration-card is-primary" href={HELPLINE_1930_TEL}>
            <span className="how-integration-icon"><Phone size={17} aria-hidden="true" /></span>
            <span><small>{t('report.helpline')}</small><strong>{t('report.call1930')}</strong><em>{t('report.tollFree')}</em></span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
          {OFFICIAL_LINKS.map((link, index) => {
            const valid = isOfficialLink(link.url);
            const title = index === 0 ? t('report.ministry') : t('report.chakshu');
            const description = index === 0 ? t('report.fileFir') : t('report.reportSms');
            return (
              <a key={link.url} className="how-integration-card" href={valid ? link.url : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!valid}>
                <span className="how-integration-icon"><ExternalLink size={16} aria-hidden="true" /></span>
                <span><small>{index === 0 ? 'cybercrime.gov.in' : t('report.dot')}</small><strong>{title}</strong><em>{description}</em></span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </section>

      <section className="how-section how-technical" aria-labelledby="how-security-title">
        <div className="how-section-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><Lock size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">03 / {t('validation.transparencyLabel')}</p><h2 id="how-security-title">{t('validation.securityTitle')}</h2></div>
          </div>
        </div>
        <div className="how-stack-pills" aria-label="Technology stack"><span>React</span><span>Node.js</span><span>Rule-based</span><span>English · हिंदी · Hinglish</span></div>
        <article className="how-privacy-card"><span className="how-section-icon"><ShieldCheck size={16} aria-hidden="true" /></span><div><h3>{t('dashboard.privacyTitle')}</h3><p>{t('dashboard.privacyBody')}</p></div></article>
        <div className="how-security-grid">
          {security.map((item, index) => (
            <article key={item.title} className="how-security-card" style={{ '--stage-index': index }}>
              <span className="how-security-check"><CheckCircle size={15} aria-hidden="true" /></span>
              <div><h3>{item.title}</h3><p>{item.desc}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" aria-labelledby="how-benchmark-title">
        <div className="how-section-heading how-benchmark-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><Table size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">04 / {t('validation.evaluationLabel')}</p><h2 id="how-benchmark-title">{t('validation.benchmarkTitle')}</h2></div>
          </div>
          <span className="how-benchmark-badge">{t('validation.benchmarkBadge')}</span>
        </div>

        <div className="how-dataset-grid">
          {datasetKeys.map((key, index) => {
            const set = VALIDATION_SETS[key];
            const isNotRun = set.status === 'not_run_yet';
            const dataset = t(`validation.sets.${key}`, { returnObjects: true });
            return (
              <article key={set.id} className="how-dataset-card" style={{ '--stage-index': index }}>
                <div className="how-dataset-head">
                  <div>
                    <div className="how-dataset-title"><h3>{dataset.label}</h3><span>{dataset.badge}</span></div>
                    <p>{dataset.description}</p>
                  </div>
                  <span className="how-row-count">{set.scoredRows
                    ? t('validation.scoredRows', { scored: set.scoredRows, total: set.totalRows })
                    : t('validation.rows', { count: set.totalRows })}</span>
                </div>
                <div className="how-table-scroll" tabIndex={0} role="region" aria-label={t('validation.metricsRegion', { dataset: dataset.label })}>
                  <table className="how-metrics-table">
                    <thead><tr>
                      <th scope="col">{t('validation.policy')}</th>
                      <th scope="col">{t('validation.confusion')}</th>
                      <th scope="col">{t('validation.precision')}</th>
                      <th scope="col">{t('validation.recall')}</th>
                      <th scope="col">{t('validation.falseWarning')}</th>
                    </tr></thead>
                    <tbody>{[
                      { key: 'strict', label: t('validation.strict'), note: t('validation.strictNote'), tone: 'strict' },
                      { key: 'loose', label: t('validation.loose'), note: t('validation.looseNote'), tone: 'loose' }
                    ].map((policy) => {
                      const metrics = set[policy.key];
                      return (
                        <tr key={policy.key}>
                          <th scope="row"><span className={`how-policy-dot is-${policy.tone}`} />{policy.label}<small>{policy.note}</small></th>
                          <td className="how-metric-mono">{isNotRun ? t('validation.notRun') : `${metrics.tp} / ${metrics.fp} / ${metrics.tn} / ${metrics.fn}`}</td>
                          <td className="how-metric-mono">{displayMetricValue(metrics.precision, true)}</td>
                          <td className="how-metric-mono">{displayMetricValue(metrics.recall, true)}</td>
                          <td className="how-metric-mono">{displayMetricValue(metrics.falsePositiveRate, true)}</td>
                        </tr>
                      );
                    })}</tbody>
                  </table>
                </div>
                <div className="how-dataset-summary">
                  <span>{t('validation.scamGenuine', { scam: set.scamRows, genuine: set.genuineRows })}</span>
                  <span>{t('validation.hindiRowsFootnote')}: {set.hindiRows}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="how-section how-guide-section" aria-labelledby="how-guide-title">
        <div className="how-section-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><HelpCircle size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">05 / {t('validation.interpretationLabel')}</p><h2 id="how-guide-title">{t('validation.howReadTitle')}</h2></div>
          </div>
        </div>
        <div className="how-guide-grid">
          {[[t('validation.plainGuide'), guide], [t('validation.hindiGuide'), hindiGuideItems]].map(([title, items]) => (
            <details className="how-guide-card" key={title}>
              <summary><span>{title}</span><ChevronDown size={15} aria-hidden="true" /></summary>
              <ul>{items.map((item) => <li key={item.label}><strong>{item.label}</strong> {item.text}</li>)}</ul>
            </details>
          ))}
        </div>
      </section>

      <section className="how-section how-limits-section" aria-labelledby="how-limits-title">
        <div className="how-section-heading">
          <div className="how-section-title">
            <span className="how-section-icon"><AlertCircle size={16} aria-hidden="true" /></span>
            <div><p className="how-overline">06 / {t('validation.transparencyLabel')}</p><h2 id="how-limits-title">{t('validation.limitationsOfMetrics')}</h2></div>
          </div>
        </div>
        <ul className="how-limit-list">{metricDisclaimers.map((item) => <li key={item.label}><strong>{item.label}</strong><span>{item.text}</span></li>)}</ul>
      </section>

      <section className="how-section how-provenance" aria-labelledby="how-provenance-title">
        <div className="how-section-title">
          <span className="how-section-icon"><History size={16} aria-hidden="true" /></span>
          <div><p className="how-overline">{t('validation.auditTrailLabel')}</p><h2 id="how-provenance-title">{t('validation.provenanceTitle')}</h2></div>
        </div>
        <p>{t('validation.provenance')}</p>
      </section>

      <section className="how-section how-known-limits" aria-labelledby="how-known-limits-title">
        <div className="how-section-title">
          <span className="how-section-icon"><AlertTriangle size={16} aria-hidden="true" /></span>
          <div><p className="how-overline">{t('validation.knownGapsLabel')}</p><h2 id="how-known-limits-title">{t('validation.limitationsTitle')}</h2></div>
        </div>
        <ul>{limitations.map((item) => <li key={item.label}><strong>{item.label}</strong><span>{item.text}</span></li>)}</ul>
      </section>
    </div>
  );
}
