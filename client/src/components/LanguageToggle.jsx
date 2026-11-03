import React from 'react';
import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { code: 'en', labelKey: 'language.english', shortLabel: 'EN' },
  { code: 'hi', labelKey: 'language.hindi', shortLabel: 'हिंदी' },
  { code: 'hinglish', labelKey: 'language.hinglish', shortLabel: 'HE' }
];

export default function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const activeLanguage = i18n.resolvedLanguage || 'en';

  return (
    <div
      className="console-language-toggle"
      role="group"
      aria-label={t('language.label')}
    >
      {LANGUAGES.map(({ code, labelKey, shortLabel }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={t(labelKey)}
          aria-pressed={activeLanguage === code}
          onClick={() => i18n.changeLanguage(code)}
          className={activeLanguage === code ? 'is-selected' : ''}
        >
          {shortLabel}
        </button>
      ))}
    </div>
  );
}
