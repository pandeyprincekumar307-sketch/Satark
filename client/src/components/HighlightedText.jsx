import React from 'react';
import { ScanSearch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { splitByIndicators } from '../lib/highlight.js';

export default function HighlightedText({ text, indicators }) {
  const { t } = useTranslation();
  if (!text) return null;

  const segments = splitByIndicators(text, indicators || []);

  return (
    <section className="console-panel console-inspected-message">
      <div className="console-panel-heading">
        <h2><ScanSearch size={15} aria-hidden="true" /> {t('message.title')}</h2>
        <span className="console-tag">{t('message.characters', { count: text.length })}</span>
      </div>

      <div className="console-message-content">
        {segments.map((seg, idx) => {
          if (seg.marked) {
            return (
              <mark
                key={idx}
                className="console-highlight"
                title={t('message.triggeredRule', { rules: seg.ruleIds.join(', ') })}
              >
                {seg.text}
              </mark>
            );
          }
          return <span key={idx}>{seg.text}</span>;
        })}
      </div>

      <p className="console-message-note">
        {t('message.indicator', { count: indicators?.length || 0 })}
      </p>
    </section>
  );
}
