import React from 'react';
import { Link as LinkIcon, Loader2, ScanSearch, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SampleButtons from './SampleButtons.jsx';

export default function MessageInput({
  text,
  setText,
  url,
  setUrl,
  onAnalyze,
  onSelectSample,
  isLoading
}) {
  const { t } = useTranslation();
  const isTooLong = text.length > 2000;
  const isSubmitDisabled = text.trim().length === 0 || isTooLong || isLoading;

  return (
    <section className="console-panel console-intake">
      <div className="console-panel-heading">
        <h2><span className="console-heading-square" /> {t('input.title')}</h2>
        <span className="console-tag">{t('input.ready')}</span>
      </div>

      <div className="console-sample-loader">
        <p>{t('input.sampleLoader')}</p>
        <SampleButtons onSelectSample={onSelectSample} isLoading={isLoading} />
      </div>

      <div className="console-field">
        <div className="console-field-label">
          <label htmlFor="suspect-message">{t('input.pastedText')} <span>{t('input.messageKinds')}</span></label>
          <span className={isTooLong ? 'console-char-count is-invalid' : 'console-char-count'} aria-live="polite">
            {t('input.characterCount', { count: text.length })}
          </span>
        </div>
        <textarea
          id="suspect-message"
          rows={7}
          maxLength={2000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('input.messagePlaceholder')}
          aria-describedby="message-privacy-note"
        />
        <p className="console-input-note">{t('input.multipleLinksHint')}</p>
      </div>

      <div className="console-field">
        <label className="console-field-label" htmlFor="suspect-url">
          <span>{t('input.attachedLink')} <span>{t('input.optional')}</span></span>
        </label>
        <div className="console-url-input">
          <LinkIcon size={15} aria-hidden="true" />
          <input
            id="suspect-url"
            type="text"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder={t('input.urlPlaceholder')}
          />
          {url && (
            <button type="button" onClick={() => setUrl('')} aria-label={t('input.clearUrl')}>
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={isSubmitDisabled}
        onClick={onAnalyze}
        className="console-analyze-button"
      >
        {isLoading ? <Loader2 className="animate-spin" size={17} aria-hidden="true" /> : <ScanSearch size={17} aria-hidden="true" />}
        {isLoading ? t('input.analyzing') : t('input.analyze')}
      </button>
      <p className="console-input-note" id="message-privacy-note">
        {t('input.privacyNote')}
      </p>
    </section>
  );
}
