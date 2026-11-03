/**
 * ReDoS Security Verification Suite
 * 
 * Verifies that all 89 detection patterns across 12 rule definitions,
 * URL extraction regexes, and the full analyzeMessage pipeline
 * execute safely under 2000-character adversarial inputs without ReDoS.
 */

import { describe, it, expect } from 'vitest';
import { performance } from 'perf_hooks';
import { RULE_DEFINITIONS } from '../detection/rules.js';
import { extractUrls } from '../detection/urlCheck.js';
import { analyzeMessage } from '../detection/analyzeMessage.js';

describe('ReDoS Performance & Bounded Quantifier Suite', () => {
  const ADVERSARIAL_PAYLOADS = {
    '2000 spaces': ' '.repeat(2000),
    '2000 repeated periods (.)': '.'.repeat(2000),
    '2000 repeated exclamation marks (!)': '!'.repeat(2000),
    '2000 repeated question marks (?)': '?'.repeat(2000),
    '2000 repeated hyphens (-)': '-'.repeat(2000),
    '2000 repeated slashes (/)': '/'.repeat(2000),
    '2000 repeated danda (।)': '।'.repeat(2000),
    '2000 repeated lowercase a': 'a'.repeat(2000),
    '2000 repeated uppercase A': 'A'.repeat(2000),
    '2000 repeated Devanagari ka': 'क'.repeat(2000),
    '2000 mixed Hindi message text': 'आपका खाता ब्लॉक हो जाएगा तुरंत केवाईसी अपडेट करें और ओटीपी भेजें। '.repeat(30).slice(0, 2000),
    '2000 emoji text (🚨)': '🚨'.repeat(1000),
    '2000 emoji text (⚠️)': '⚠️'.repeat(1000),
    'Alternating trigger prefix + letters (SVO)': ('share ' + 'x'.repeat(38) + ' ').repeat(50).slice(0, 2000),
    'Alternating fee words (ADVANCE_FEE)': ('pay documentation charge ' + 'z'.repeat(30) + ' ').repeat(40).slice(0, 2000),
    'Alternating refund words (UNSOLICITED_REFUND)': ('refund overpayment excess amount ' + 'w'.repeat(30) + ' ').repeat(40).slice(0, 2000),
    '2000 URL-like with hyphens and subdomains': ('http://sbi-verify-' + 'a'.repeat(30) + '.xyz/').repeat(40).slice(0, 2000),
    '2000 URL-like with repeated slashes and at-signs': ('http://user:pass@evil.xyz/' + 'a/'.repeat(50)).repeat(30).slice(0, 2000)
  };

  it('contains exactly 89 regex patterns across the 12 rule definitions', () => {
    expect(RULE_DEFINITIONS).toHaveLength(12);
    const totalPatterns = RULE_DEFINITIONS.reduce((acc, r) => acc + r.patterns.length, 0);
    expect(totalPatterns).toBe(89);
  });

  for (const rule of RULE_DEFINITIONS) {
    it(`rule ${rule.id} evaluates every 2000-char adversarial input in < 100ms`, () => {
      for (const [name, text] of Object.entries(ADVERSARIAL_PAYLOADS)) {
        const start = performance.now();
        for (const pattern of rule.patterns) {
          pattern.lastIndex = 0;
          let match;
          while ((match = pattern.exec(text)) !== null) {
            if (pattern.lastIndex === match.index) {
              pattern.lastIndex++;
            }
          }
        }
        const duration = performance.now() - start;
        expect(
          duration,
          `Rule ${rule.id} took ${duration.toFixed(2)}ms on payload "${name}" (must be < 100ms)`
        ).toBeLessThan(100);
      }
    });
  }

  it('extractUrls evaluates every 2000-char adversarial input in < 100ms', () => {
    for (const [name, text] of Object.entries(ADVERSARIAL_PAYLOADS)) {
      const start = performance.now();
      extractUrls(text);
      const duration = performance.now() - start;
      expect(
        duration,
        `extractUrls took ${duration.toFixed(2)}ms on payload "${name}" (must be < 100ms)`
      ).toBeLessThan(100);
    }
  });

  it('full analyzeMessage pipeline evaluates every 2000-char adversarial input in < 200ms', () => {
    for (const [name, text] of Object.entries(ADVERSARIAL_PAYLOADS)) {
      const start = performance.now();
      const result = analyzeMessage(text);
      const duration = performance.now() - start;
      expect(
        duration,
        `analyzeMessage took ${duration.toFixed(2)}ms on payload "${name}" (must be < 200ms)`
      ).toBeLessThan(200);
      expect(result).toBeDefined();
      expect(result.category).toMatch(/^(Suspicious|Caution|No known red flags found)$/);
    }
  });
});

