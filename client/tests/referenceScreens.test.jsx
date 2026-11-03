// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';
import { analyze } from '../src/lib/api.js';
import i18n from '../src/i18n.js';
vi.mock('../src/lib/api.js', () => ({ analyze: vi.fn() }));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let container, app;
beforeEach(async () => {
  await i18n.changeLanguage('en');
  window.location.hash = '#analyzer';
  window.scrollTo = vi.fn();
  container = document.createElement('div'); document.body.append(container);
  app = createRoot(container);
  await act(async () => { app.render(<App />); });
});
afterEach(async () => { await act(async () => app.unmount()); container.remove(); vi.clearAllMocks(); });
const click = async selector => { const element = container.querySelector(selector); expect(element).toBeTruthy(); await act(async () => element.click()); };
const navigate = async hash => { await act(async () => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); }); };

describe('ZIP reference screen integration', () => {
  it('connects all three screens and switches each between its supplied light and dark layout', async () => {
    expect(container.textContent).toContain('Suspicious Link & Message Intake');
    expect(container.querySelector('nav a[href="#guide"]')).toBeTruthy();
    for (const view of ['analyzer', 'result', 'guide']) {
      await navigate(`#${view}`);
      expect(container.querySelector('.reference-app').dataset.screen).toBe(view);
      expect(document.documentElement.dataset.theme).toBe('light');
      await click('.theme-toggle');
      expect(document.documentElement.dataset.theme).toBe('dark');
      expect(container.querySelector('.theme-toggle').getAttribute('aria-label')).toBe('Switch to light mode');
      expect(container.querySelector('.theme-toggle svg')).toBeTruthy();
      await click('.theme-toggle');
      expect(document.documentElement.dataset.theme).toBe('light');
    }
    await navigate('#analyzer'); await click('.theme-toggle');
    await navigate('#guide');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('preserves edited input across navigation and theme changes, and fills the supplied presets', async () => {
    await click('[data-preset="job"]');
    expect(container.querySelector('textarea').value).toContain('4,500/day');
    await click('.theme-toggle');
    expect(container.querySelector('textarea').value).toContain('4,500/day');
    await navigate('#guide'); await navigate('#analyzer');
    expect(container.querySelector('textarea').value).toContain('4,500/day');
    expect(container.querySelector('#char-counter').textContent).toContain(`${container.querySelector('textarea').value.length} / 2000`);
  });

  it('renders real scan data in the dossier without executing submitted markup', async () => {
    analyze.mockResolvedValue({ ok: true, data: {
      category: 'No known red flags found', score: 0, indicators: [],
      explanation: { en: ['No known indicators.'] }, actions: ['Verify through your bank.'],
      ledger: [{ id: 'OTP_REQUEST', status: 'not_triggered' }], urlEvidence: [],
    } });
    const input = container.querySelector('#message-content');
    await act(async () => { input.value = '<img src=x onerror=alert(1)> example'; input.dispatchEvent(new Event('input', { bubbles: true })); });
    await click('#btn-scan');
    await navigate('#result');
    expect(analyze).toHaveBeenCalled();
    expect(container.textContent).toContain('VERDICT: NO KNOWN RED FLAGS FOUND');
    expect(container.textContent).toContain('0 points');
    expect(container.textContent).toContain('<img src=x onerror=alert(1)> example');
    expect(container.querySelector('main img')).toBeNull();
    expect(container.querySelector('#fir-dossier-text').value).toContain('Risk Score: 0 points');
    expect(container.querySelector('[data-verdict]').dataset.verdict).toBe('clear');
    expect(container.querySelector('#fir-dossier-text').value).not.toContain('/100');
    await click('.theme-toggle');
    expect(container.querySelector('#fir-dossier-text').value).toContain('Risk Score: 0 points');
    await click('#btn-back-analyzer');
    await navigate('#analyzer');
    expect(container.querySelector('#message-content').value).toBe('');
    expect(container.querySelector('#url-target').value).toBe('');
    expect(container.querySelector('#assessment-panel').dataset.state).toBe('empty');
    expect(container.querySelector('#assessment-panel .assessment-empty').textContent).toBe('');
  });

  it('shows a failed analysis without substituting reference data for a live response', async () => {
    await click('[data-preset="kyc"]');
    analyze.mockResolvedValue({ ok: false, error: 'network_error' });
    await click('#btn-scan');
    expect(container.querySelector('[role="alert"]').textContent).toContain('Could not reach');
    expect(container.querySelector('.reference-app').dataset.screen).toBe('analyzer');
    expect(container.querySelector('#btn-scan').disabled).toBe(false);
  });

  it('labels sample findings and prevents exporting them as a live dossier', async () => {
    expect(container.querySelector('.sample-notice')).toBeNull();
    expect(container.textContent).not.toContain('Check text only, a link only, or both. At least one field is required.');
    await navigate('#result');
    expect(container.querySelector('.sample-notice').textContent).toContain('Sample preview');
    expect(container.querySelector('#btn-quick-export')).toBeNull();
    expect(container.querySelector('#btn-print-dossier')).toBeNull();
    for (const id of ['btn-copy-dossier-top', 'btn-copy-dossier-card']) {
      expect(container.querySelector(`#${id}`).disabled).toBe(true);
    }
  });

  it('locks the submitted input during a scan and restores it after unexpected errors', async () => {
    await click('[data-preset="kyc"]');
    let rejectScan;
    analyze.mockImplementationOnce(() => new Promise((resolve, reject) => { rejectScan = reject; }));
    await click('#btn-scan');
    expect(container.querySelector('#message-content').disabled).toBe(true);
    expect(container.querySelector('#url-target').disabled).toBe(true);
    expect(container.querySelector('[data-preset]').disabled).toBe(true);
    expect(container.querySelector('#btn-scan').getAttribute('aria-busy')).toBe('true');
    await click('#btn-scan');
    expect(analyze).toHaveBeenCalledTimes(1);
    await act(async () => { rejectScan(new Error('Unexpected failure')); });
    expect(container.querySelector('#message-content').disabled).toBe(false);
    expect(container.querySelector('#btn-scan').disabled).toBe(false);
    expect(container.querySelector('[role="alert"]').textContent).toContain('Could not reach');
  });

  it('ignores an obsolete scan response after navigation', async () => {
    await click('[data-preset="kyc"]');
    let finishScan;
    analyze.mockImplementationOnce(() => new Promise(resolve => { finishScan = resolve; }));
    await click('#btn-scan');
    const signal = analyze.mock.calls[0][1];
    await navigate('#guide');
    expect(signal.aborted).toBe(true);
    await act(async () => { finishScan({ ok: false, error: 'network_error' }); });
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(container.querySelector('.reference-app').dataset.screen).toBe('guide');
    await navigate('#analyzer');
    expect(container.querySelector('#btn-scan').disabled).toBe(false);
  });

  it('uses User Guide in the navigation on every screen in both themes', async () => {
    for (const view of ['analyzer', 'result', 'guide']) {
      await navigate(`#${view}`);
      for (let theme = 0; theme < 2; theme++) {
        expect(container.querySelector('nav a[href="#guide"]').textContent).toBe('User Guide');
        expect(container.textContent).not.toContain('How It Works / Validation Benchmark');
        await click('.theme-toggle');
      }
    }
  });

  it('switches all six layouts between Hindi, Hinglish, and English using the top selector', async () => {
    const expected = {
      analyzer: ['संदिग्ध लिंक और संदेश की जाँच', 'Shakki Link Aur Message Ki Jaanch', 'Suspicious Link & Message Intake'],
      result: ['FIR के लिए तैयार साक्ष्य रिपोर्ट', 'FIR Ke Liye Taiyar Evidence Report', 'FIR-Ready Evidence Dossier'],
      guide: ['सतर्क आपकी सुरक्षा कैसे करता है', 'Satark Aapki Suraksha Kaise Karta Hai', 'How Satark Protects You'],
    };
    for (const view of ['analyzer', 'result', 'guide']) {
      await navigate(`#${view}`);
      for (let theme = 0; theme < 2; theme++) {
        for (const [index, language] of ['hi', 'hinglish', 'en'].entries()) {
          await click(`.reference-app > div > header [data-language="${language}"]`);
          expect(container.textContent).toContain(expected[view][index]);
          expect(document.documentElement.lang).toBe(language === 'hinglish' ? 'en-IN' : language);
          expect(container.querySelector(`header [data-language="${language}"]`).getAttribute('aria-pressed')).toBe('true');
          expect(container.querySelectorAll('header [data-language][aria-pressed="true"]')).toHaveLength(1);
        }
        await click('.theme-toggle');
      }
    }
  });

  it('keeps the chosen language and original message when navigating and changing theme', async () => {
    await click('[data-preset="job"]');
    const originalMessage = container.querySelector('#message-content').value;
    await click('header [data-language="hi"]');
    expect(container.querySelector('#message-content').value).toBe(originalMessage);
    await navigate('#guide'); await click('.theme-toggle');
    expect(container.textContent).toContain('अक्सर पूछे जाने वाले सवाल');
    await navigate('#analyzer');
    expect(container.querySelector('#message-content').value).toBe(originalMessage);
    expect(container.querySelector('header [data-language="hi"]').getAttribute('aria-pressed')).toBe('true');
    await click('header [data-language="en"]');
    expect(container.textContent).toContain('Suspicious Link & Message Intake');
  });

  it('translates real results and safety actions without changing the evidence or calling the API again', async () => {
    await click('[data-preset="kyc"]');
    analyze.mockResolvedValue({ ok: true, data: {
      category: 'Suspicious', score: 7,
      indicators: [{ ruleId: 'OTP_REQUEST', start: 0, end: 4, text: 'Dear' }],
      explanation: { en: ['English explanation'], hi: ['हिंदी में कारण'], hinglish: ['Hinglish mein reason'] },
      actions: ['Never share an OTP, PIN or CVV with anyone.'], actionIds: ['neverShare'],
      ledger: [{ id: 'otp', status: 'triggered' }], urlEvidence: [],
    } });
    const originalMessage = container.querySelector('#message-content').value;
    await click('#btn-scan'); await navigate('#result');
    await click('header [data-language="hi"]');
    expect(container.textContent).toContain('हिंदी में कारण');
    expect(container.textContent).toContain('परिणाम: संदिग्ध');
    expect(container.textContent).toContain(i18n.t('dynamic.actions.neverShare'));
    expect(container.querySelector('[data-original-evidence]').textContent).toBe(originalMessage);
    await click('header [data-language="hinglish"]');
    expect(container.textContent).toContain('Hinglish mein reason');
    expect(analyze).toHaveBeenCalledTimes(1);
  });
});
