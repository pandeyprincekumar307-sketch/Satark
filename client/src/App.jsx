import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sun, Moon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './i18n.js';
import { analyze } from './lib/api.js';
import { extractFirstUrl } from './lib/extractFirstUrl.js';
import { populateResult } from './lib/referenceResult.js';
import { localizeReference, translateReference } from './lib/referenceLanguage.js';
import analyzerLight from './reference/analyzer-light.json';
import analyzerDark from './reference/analyzer-dark.json';
import resultLight from './reference/result-light.json';
import resultDark from './reference/result-dark.json';
import guideLight from './reference/guide-light.json';
import guideDark from './reference/guide-dark.json';

const screens = { analyzer: { light: analyzerLight, dark: analyzerDark }, result: { light: resultLight, dark: resultDark }, guide: { light: guideLight, dark: guideDark } };
const presets = {
  elec: ['http://bijli-bill-recovery-online.cc', 'Dear consumer tonight 9:30 PM power cutoff from electricity officer because your previous month bill was not updated. Please immediately contact electricity helpline: http://bijli-bill-recovery-online.cc'],
  kyc: ['http://verify-secure-bank.xyz', 'Dear SBI customer, your account will be blocked today. Turant apna OTP share karein aur update KYC karein: http://verify-secure-bank.xyz immediately.'],
  job: ['http://parttime-earn-daily-in.biz', 'Earn Rs 4,500/day work from home on YouTube video likes! Pay Rs 499 registration fee refundable today itself. Start earning now: http://parttime-earn-daily-in.biz'],
  gen: ['https://onlinesbi.sbi', 'Rs 1,500 debited from A/c XX4821 on 24-MAY-2025 by UPI txn to BigBasket. Available Bal: Rs 28,490. Do not share OTP with anyone for your security.'],
};
const readView = () => ({ '#result': 'result', '#guide': 'guide', '#validation': 'guide' }[window.location.hash] || 'analyzer');
function renderReference(tree) {
  return tree.map((item, key) => typeof item === 'string' ? item : React.createElement(item[0], { ...item[1], key }, item[2].length ? renderReference(item[2]) : undefined));
}

export default function App() {
  const { i18n } = useTranslation();
  const language = ['hi', 'hinglish'].includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en';
  const tr = text => translateReference(text, language);
  const [view, setView] = useState(readView);
  const [theme, setTheme] = useState('light');
  const screen = useMemo(() => renderReference(screens[view][theme]), [view, theme, language]);
  const [themeHost, setThemeHost] = useState(null);
  const [error, setError] = useState('');
  const root = useRef(null);
  const draft = useRef({ url: '', text: '' });
  const audit = useRef(null);
  const request = useRef(null);
  const busy = useRef(false);
  const navigate = (next) => { window.location.hash = next; };

  useEffect(() => {
    const onHash = () => {
      const next = readView();
      if (next === 'analyzer' && audit.current) {
        draft.current = { url: '', text: '' };
        audit.current = null;
      }
      setView(next); setError(''); window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => { window.removeEventListener('hashchange', onHash); request.current?.abort(); };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'hinglish' ? 'en-IN' : language;
    document.documentElement.dataset.language = language;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.title = `Satark — ${tr(view === 'guide' ? 'User Guide' : view === 'result' ? 'FIR-Ready Evidence Dossier' : 'Explainable Civic Scam Detection & URL Analyzer')}`;
    const host = root.current;
    host.dataset.screen = view;
    const header = host.querySelector('header');
    const themeSlot = document.createElement('span');
    themeSlot.className = 'theme-slot';
    const headerActions = header.querySelector('.h-16 > div:last-child');
    headerActions.insertBefore(themeSlot, headerActions.lastElementChild);
    setThemeHost(themeSlot);
    const nav = header.querySelector('nav');
    nav?.setAttribute('aria-label', 'Main navigation');
    nav?.querySelectorAll('a').forEach((link, index) => {
      if (index < 2) { link.href = index === 0 ? '#analyzer' : '#guide'; if (index === 1) link.textContent = 'User Guide'; if ((index === 0 && view !== 'guide') || (index === 1 && view === 'guide')) link.setAttribute('aria-current', 'page'); }
      else if (view === 'result') link.href = 'tel:1930';
    });
    host.querySelectorAll('a[href="#"]').forEach(link => { link.href = '#analyzer'; });
    host.querySelectorAll('a[href="https://sancharsaathi.gov.in"]').forEach(link => { link.href = 'https://sancharsaathi.gov.in/sfc'; });
    host.querySelectorAll('a[target="_blank"]').forEach(link => { link.rel = 'noopener noreferrer'; });
    host.querySelectorAll('.material-symbols-outlined').forEach(icon => icon.setAttribute('aria-hidden', 'true'));
    const main = host.querySelector('main');
    if (view === 'result' && !audit.current) {
      const notice = document.createElement('p');
      notice.className = 'sample-notice';
      notice.textContent = tr('Sample preview — run an inspection to generate findings for your message.');
      main.prepend(notice);
    }
    if (view === 'result' && !audit.current) {
      host.querySelectorAll('#btn-copy-dossier-top, #btn-copy-dossier-card').forEach(button => {
        button.disabled = true;
        button.title = tr('Run an inspection to generate a dossier.');
      });
    }
    const languageCodes = { EN: 'en', 'हिंदी': 'hi', Hinglish: 'hinglish' };
    host.querySelectorAll('button').forEach(button => {
      const code = languageCodes[button.textContent.trim()];
      if (!code) return;
      button.dataset.language = code;
      button.lang = code === 'hinglish' ? 'en-IN' : code;
      button.textContent = { en: 'English', hi: 'हिंदी', hinglish: 'Hinglish' }[code];
      button.className = `language-option${code === language ? ' is-selected' : ''}`;
      button.type = 'button';
      button.setAttribute('aria-pressed', String(code === language));
      button.setAttribute('aria-label', button.textContent);
      button.parentElement.setAttribute('role', 'group');
      button.parentElement.classList.add('language-selector');
      button.parentElement.setAttribute('aria-label', i18n.t('language.label'));
    });
    const urlInput = host.querySelector('#url-target');
    const messageInput = host.querySelector('#message-content');
    const counter = host.querySelector('#char-counter');
    const scan = host.querySelector('#btn-scan');
    if (urlInput) urlInput.maxLength = 2048;
    if (messageInput) {
      messageInput.placeholder = tr('Paste a message here. Leave blank if you only have a link.');
      messageInput.required = false;
      messageInput.setAttribute('aria-required', 'false');
    }
    if (counter) { counter.setAttribute('aria-live', 'polite'); counter.setAttribute('aria-atomic', 'true'); }
    const setFields = () => {
      if (urlInput) urlInput.value = draft.current.url;
      if (messageInput) { messageInput.value = draft.current.text; messageInput.maxLength = 2000; }
      if (counter) counter.textContent = tr(`${draft.current.text.length} / 2000 chars`);
    };
    setFields();
    if (view === 'result' && audit.current) populateResult(host, audit.current, language);
    const saveDraft = (event) => {
      if (event.target === messageInput) {
        const previous = extractFirstUrl(draft.current.text);
        draft.current.text = messageInput.value;
        if (!draft.current.url || draft.current.url === previous) { draft.current.url = extractFirstUrl(messageInput.value); urlInput.value = draft.current.url; }
        if (counter) counter.textContent = tr(`${messageInput.value.length} / 2000 chars`);
      } else if (event.target === urlInput) draft.current.url = urlInput.value;
    };
    const runAnalysis = async () => {
      if (busy.current || !messageInput || !scan) return;
      if (!draft.current.text.trim() && !draft.current.url.trim()) { setError(tr('Enter a message, a link, or both to inspect.')); messageInput.focus(); return; }
      if (draft.current.url.length > 2048) { setError(tr('Link must be 2048 characters or fewer.')); urlInput.focus(); return; }
      busy.current = true; setError('');
      const controller = new AbortController(); request.current = controller;
      const submitted = { ...draft.current };
      const original = [...scan.childNodes].map(child => child.cloneNode(true));
      const lockedInputs = [urlInput, messageInput, ...host.querySelectorAll('[data-preset], #btn-paste-url')].filter(Boolean);
      lockedInputs.forEach(input => { input.disabled = true; });
      scan.disabled = true; scan.textContent = tr('Inspecting red flags…'); scan.setAttribute('aria-busy', 'true');
      let response;
      try { response = await analyze(submitted, controller.signal); }
      catch { response = { ok: false, error: 'network_error' }; }
      finally {
        if (request.current === controller) busy.current = false;
        lockedInputs.forEach(input => { input.disabled = false; });
        if (scan.isConnected) { scan.replaceChildren(...original); scan.disabled = false; scan.removeAttribute('aria-busy'); }
      }
      if (controller.signal.aborted) return;
      if (response.ok) { audit.current = { ...submitted, result: response.data, timestamp: new Date().toISOString() }; navigate('result'); }
      else if (response.error !== 'aborted') setError(i18n.t(`errors.${response.error}`, { defaultValue: i18n.t('errors.server_error') }));
    };
    const copy = async (button) => {
      const report = (audit.current && host.querySelector('#fir-dossier-text')?.value) || `[${tr('SATARK EVIDENCE TEMPLATE')}]\n${tr('Message')}: ${draft.current.text}\n${tr('Target URL')}: ${draft.current.url}\n${tr('Preserve sender, timestamp, transaction references, and screenshots.')}`;
      const original = [...button.childNodes].map(child => child.cloneNode(true));
      try { await navigator.clipboard.writeText(report); button.textContent = tr('Copied!'); }
      catch { button.textContent = tr('Copy unavailable — select dossier text'); }
      window.setTimeout(() => { if (button.isConnected) button.replaceChildren(...original); }, 2000);
    };
    const onClick = async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.language) { setError(''); await i18n.changeLanguage(button.dataset.language); return; }
      const preset = button.dataset.preset;
      if (preset && presets[preset]) { draft.current = { url: presets[preset][0], text: presets[preset][1] }; setFields(); setError(''); return; }
      if (button.id === 'btn-scan') { await runAnalysis(); return; }
      if (button.id === 'btn-back-analyzer') { navigate('analyzer'); return; }
      if (button.id === 'btn-paste-url') {
        try {
          const value = (await navigator.clipboard.readText()).trim();
          if (!urlInput.isConnected) return;
          if (value.length > 2048) { setError(i18n.t('errors.invalid_input')); return; }
          draft.current.url = value; setFields();
        }
        catch { urlInput.focus(); urlInput.select(); }
      }
      if (['btn-copy-fir', 'btn-copy-dossier-top', 'btn-copy-dossier-card', 'btn-guide-copy'].includes(button.id)) await copy(button);
    };
    host.addEventListener('input', saveDraft); host.addEventListener('click', onClick);
    localizeReference(host, language);
    return () => {
      request.current?.abort(); busy.current = false;
      themeSlot.remove();
      host.querySelectorAll('.sample-notice, [data-input-coverage]').forEach(notice => notice.remove());
      host.removeEventListener('input', saveDraft); host.removeEventListener('click', onClick);
    };
  }, [view, theme, language]);

  return <>
    <div key={`${view}-${theme}-${language}`} ref={root} className="reference-app">{screen}</div>
    {themeHost && createPortal(<button type="button" className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={tr(`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`)} title={tr(`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`)} aria-pressed={theme === 'dark'}>{theme === 'light' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>, themeHost)}
    {error && <div className="analysis-error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label={tr('Dismiss error')}>×</button></div>}
  </>;
}
