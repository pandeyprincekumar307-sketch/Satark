// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app.js';
import i18n from '../src/i18n.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let server, App, container, app;
beforeAll(async () => {
  server = createApp({ rateLimitMax: 100 }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  vi.stubEnv('VITE_API_BASE_URL', `http://127.0.0.1:${server.address().port}/api`);
  App = (await import('../src/App.jsx')).default;
});
beforeEach(async () => {
  await i18n.changeLanguage('en');
  window.location.hash = '#analyzer';
  window.scrollTo = vi.fn();
  container = document.createElement('div');
  document.body.append(container);
  app = createRoot(container);
  await act(async () => app.render(<App />));
});
afterEach(async () => {
  await act(async () => app.unmount());
  container.remove();
});
afterAll(async () => {
  vi.unstubAllEnvs();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
});

describe('UI with the real Express server and detector', () => {
  it('starts with empty fields and requests at least one input', async () => {
    expect(container.querySelector('#message-content').value).toBe('');
    expect(container.querySelector('#url-target').value).toBe('');
    await act(async () => container.querySelector('#btn-scan').click());
    expect(container.querySelector('[role="alert"]').textContent).toContain('Enter a message, a link, or both');
    expect(window.location.hash).toBe('#analyzer');
  });

  for (const [text, url, mode, category] of [
    ['Share your OTP immediately or your account will be blocked.', '', 'text', 'Suspicious'],
    ['Your parcel was delivered to reception. Thank you.', '', 'text', 'No known red flags found'],
    ['', 'https://example.com', 'link', 'No known red flags found'],
    ['', 'http://verify-bank.xyz', 'link', 'Caution'],
    ['', 'verify-bank.xyz', 'link', 'Caution'],
    ['https://example.com', '', 'both', 'No known red flags found']
  ]) {
    it(`checks independent input: ${text || url}`, async () => {
      await act(async () => {
        for (const [selector, value] of [['#message-content', text], ['#url-target', url]]) {
          const input = container.querySelector(selector);
          input.value = value;
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        container.querySelector('#btn-scan').click();
        await vi.waitFor(() => expect(window.location.hash).toBe('#result'));
      });
      expect(container.querySelector('[role="alert"]')).toBeNull();
      expect(container.querySelector('[data-input-coverage]').dataset.inputCoverage).toBe(mode);
      expect(container.textContent).toContain(`VERDICT: ${category.toUpperCase()}`);
      if (mode === 'link') {
        expect(container.querySelector('[data-original-evidence]').textContent).toBe('No message provided — link-only analysis.');
        expect(container.querySelector('#fir-dossier-text').value).toContain('OTP, PIN or CVV request: Not evaluated');
      }
      if (mode === 'text') {
        expect(container.querySelector('#fir-dossier-text').value).toContain('Sender identity and the truth of the message have not been verified.');
      }
    });
  }

  for (const [preset, verdict] of [['kyc', 'Suspicious'], ['gen', 'No known red flags found']]) {
    it(`renders and exports the real ${preset} assessment`, async () => {
      await act(async () => container.querySelector(`[data-preset="${preset}"]`).click());
      const submitted = container.querySelector('#message-content').value;
      await act(async () => {
        container.querySelector('#btn-scan').click();
        await vi.waitFor(() => expect(window.location.hash).toBe('#result'));
      });
      expect(container.querySelector('[role="alert"]')).toBeNull();
      expect(container.querySelector('.sample-notice')).toBeNull();
      expect(container.querySelector('[data-original-evidence]').textContent).toBe(submitted);
      const report = container.querySelector('#fir-dossier-text').value;
      expect(report).toContain(submitted);
      expect(report).toContain(`Verdict: ${verdict === 'Suspicious' ? 'SUSPICIOUS' : 'No Known Red Flags Found'}`);
      expect(report).toContain('points');
      expect(container.querySelector('#btn-quick-export')).toBeNull();
      expect(container.querySelector('#btn-print-dossier')).toBeNull();
      expect(container.textContent).not.toContain('75% Risk');
      expect(container.textContent).not.toContain('Client WASM');
    });
  }
});
