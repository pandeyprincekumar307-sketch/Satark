import React from 'react';
import { AlertTriangle, CheckCircle2, CircleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function RiskBanner({ category, score, bannerRef }) {
  const { t } = useTranslation();
  const tone = category === 'Suspicious' ? 'high' : category === 'Caution' ? 'caution' : 'clear';
  const riskKey = category === 'Suspicious' || category === 'Caution' ? category : 'clear';
  const Icon = riskKey === 'Suspicious' ? AlertTriangle : riskKey === 'Caution' ? CircleAlert : CheckCircle2;
  const label = t(`risk.${riskKey}.label`);

  return (
    <section
      ref={bannerRef}
      id="risk-banner"
      tabIndex={-1}
      className={`console-panel console-risk-card is-${tone}`}
      role={tone === 'high' ? 'alert' : 'status'}
      aria-live={tone === 'high' ? 'assertive' : 'polite'}
      aria-label={`${t('risk.resultLabel')}: ${label}`}
    >
      <div className="console-risk-heading">
        <div>
          <p className="console-eyebrow">{t('workbench.liveTriage')}</p>
          <h2>{t(`risk.${riskKey}.heading`)}</h2>
        </div>
        <span className="console-risk-label"><Icon size={15} aria-hidden="true" /> {label}</span>
      </div>
      <div className="console-risk-score">
        <div className="console-score-row">
          <span>{t('risk.score')}</span>
          <strong>{score} / 100</strong>
        </div>
        <div
          className="console-score-track"
          role="progressbar"
          aria-label={t('risk.scoreLabel')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={score}
        >
          <span style={{ width: `${score}%` }} />
        </div>
        <div className="console-score-scale">
          <span>{t('risk.lower')}</span><span>{t('risk.review')}</span><span>{t('risk.high')}</span>
        </div>
      </div>
      <p className="console-risk-detail">{t(`risk.${riskKey}.detail`)}</p>
    </section>
  );
}
