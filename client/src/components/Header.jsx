import React from 'react';
import { BookOpen, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageToggle from './LanguageToggle.jsx';

export default function Header({ currentView, onNavigate }) {
  const { t } = useTranslation();

  return (
    <header className="console-header">
      <div className="console-header-inner">
        <button
          type="button"
          onClick={() => onNavigate('analyzer')}
          className="console-brand"
          aria-label={t('header.homeLabel')}
        >
          <span className="console-brand-mark">
            <img src="/satark-logo.png" alt="" width="40" height="40" />
          </span>
          <span className="console-brand-copy">
            <strong>SATARK <small>0.1</small></strong>
            <span>{t('header.brandTagline')}</span>
          </span>
        </button>

        <div className="console-header-actions">
          <nav className="console-nav" aria-label={t('header.navigationLabel')}>
            <button
              type="button"
              className={currentView === 'analyzer' ? 'is-active' : ''}
              onClick={() => onNavigate('analyzer')}
            >
              <Search size={14} aria-hidden="true" /> {t('header.analyzer')}
            </button>
            <button
              type="button"
              className={currentView === 'validation' ? 'is-active' : ''}
              onClick={() => onNavigate('validation')}
            >
              <BookOpen size={14} aria-hidden="true" /> {t('header.howItWorks')}
            </button>
          </nav>

          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
