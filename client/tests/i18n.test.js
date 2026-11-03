import { describe, expect, it } from 'vitest';
import en from '../src/locales/en/translation.json';
import hi from '../src/locales/hi/translation.json';
import hinglish from '../src/locales/hinglish/translation.json';
import i18n from '../src/i18n.js';
import catalog from '../src/locales/reference.json';
import { translateReference } from '../src/lib/referenceLanguage.js';

function expectMatchingTranslations(english, hindi, path = '') {
  expect(typeof hindi, `Missing Hindi translation at ${path || 'root'}`).toBe(typeof english);

  if (Array.isArray(english)) {
    expect(hindi).toHaveLength(english.length);
    english.forEach((value, index) => {
      expectMatchingTranslations(value, hindi[index], `${path}[${index}]`);
    });
    return;
  }

  if (english && typeof english === 'object') {
    expect(Object.keys(hindi).sort()).toEqual(Object.keys(english).sort());
    for (const key of Object.keys(english)) {
      expectMatchingTranslations(english[key], hindi[key], path ? `${path}.${key}` : key);
    }
    return;
  }

  expect(typeof hindi === 'string' ? hindi.trim() : hindi).toBeTruthy();
}

describe('Dashboard internationalization', () => {
  it('contains no encoding replacement characters or question-mark runs in translations', () => {
    for (const resource of [en, hi, hinglish, catalog]) {
      expect(JSON.stringify(resource)).not.toMatch(/\?{2,}|\uFFFD/);
    }
  });

  it('renders the Hindi header status and input guidance as Devanagari', () => {
    for (const label of [
      'LOCAL RULE ENGINE ACTIVE',
      'Sample preview — run an inspection to generate findings for your message.',
      'Check text only, a link only, or both. At least one field is required.',
      'No message provided — link-only analysis.'
    ]) {
      const translated = translateReference(label, 'hi');
      expect(translated).toMatch(/[\u0900-\u097F]/);
      expect(translated).not.toContain('?');
    }
  });

  it('provides complete, non-empty translations with matching key structure', () => {
    expectMatchingTranslations(en, hi);
    expectMatchingTranslations(en, hinglish);
  });

  it('switches the shared i18n instance immediately between supported languages', async () => {
    await i18n.changeLanguage('hi');
    expect(i18n.resolvedLanguage).toBe('hi');
    expect(i18n.t('dashboard.title')).toBe(hi.dashboard.title);

    await i18n.changeLanguage('en');
    expect(i18n.resolvedLanguage).toBe('en');
    expect(i18n.t('dashboard.title')).toBe(en.dashboard.title);

    await i18n.changeLanguage('hinglish');
    expect(i18n.resolvedLanguage).toBe('hinglish');
    expect(i18n.t('dashboard.title')).toBe(hinglish.dashboard.title);
    expect(i18n.t('language.hinglish')).toBe('Hinglish');
    await i18n.changeLanguage('en');
  });

  it('translates all server-provided safety actions and ledger identifiers', () => {
    const actionIds = ['neverShare', 'useOfficialApp', 'reportFraud', 'reportSender'];
    const ledgerIds = [
      'otp', 'sensitiveInfo', 'urgency', 'kyc', 'fear', 'reward', 'jobFee',
      'impersonation', 'loanFee', 'upiCollect', 'advanceFee', 'refund',
      'urlHeuristics', 'urlReputation', 'classifier', 'securityCheck'
    ];

    for (const id of actionIds) {
      expect(hi.dynamic.actions[id]).toBeTruthy();
    }
    for (const id of ledgerIds) {
      expect(hi.ledger.checks[id]).toBeTruthy();
      expect(hinglish.ledger.checks[id]).toBeTruthy();
    }
  });
});
