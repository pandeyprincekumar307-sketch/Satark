import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SAMPLE_MESSAGES } from '../lib/samples.js';

export default function SampleButtons({ onSelectSample, isLoading }) {
  const { t } = useTranslation();
  const [nextMessageIndexes, setNextMessageIndexes] = useState({});

  const handleSampleClick = (sample) => {
    const messages = [sample.text, ...sample.variants];
    const messageIndex = nextMessageIndexes[sample.id] ?? 0;

    onSelectSample({
      ...sample,
      text: messages[messageIndex],
      url: ''
    });
    setNextMessageIndexes((current) => ({
      ...current,
      [sample.id]: (messageIndex + 1) % messages.length
    }));
  };

  return (
    <div className="console-sample-grid">
      {SAMPLE_MESSAGES.map((sample) => (
        <button
          key={sample.id}
          id={`sample-category-${sample.id}`}
          type="button"
          onClick={() => handleSampleClick(sample)}
          className="console-sample-button"
          disabled={isLoading}
        >
          <span className="console-sample-label">
            {sample.id === 'bank' ? t('input.sampleClean') : t('input.sampleScam')}
          </span>
          <span>{t(`input.samples.${sample.id}`)}</span>
        </button>
      ))}
    </div>
  );
}
