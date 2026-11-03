import React from 'react';
import { AlertTriangle, CircleHelp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ReasonCards({ explanation, lang = 'en', indicators = [] }) {
  const { t } = useTranslation();
  if (!explanation) return null;

  let lines = explanation[lang] || [];

  if (lines.length === 0) {
    return (
      <div className="console-reason-empty">
        <CircleHelp size={17} aria-hidden="true" />
        <span>{t('reasons.empty')}</span>
      </div>
    );
  }

  return (
    <div className="console-reason-list">
      <div className="console-panel-heading">
        <h2><AlertTriangle size={15} aria-hidden="true" /> {t('reasons.title', { count: lines.length })}</h2>
      </div>
      {lines.map((text, index) => {
        const indicator = indicators[index];
        return (
          <article className="console-reason" key={`${index}-${text.slice(0, 20)}`}>
            <span className="console-reason-index">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <p>{text}</p>
              {indicator?.text && (
                <span className="console-matched-phrase">
                  {t('reasons.matchedPhrase')} <code>{indicator.text}</code>
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
