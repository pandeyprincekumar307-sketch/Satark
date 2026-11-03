import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { VALIDATION_SETS, computeMetrics, formatMetricValue } from '../src/data/validationResults.js';

describe('Validation Results Data & Integrity Suite', () => {

  it('contains the three required datasets with exact labels', () => {
    expect(VALIDATION_SETS).toBeDefined();
    expect(VALIDATION_SETS.dev).toBeDefined();
    expect(VALIDATION_SETS.probe).toBeDefined();
    expect(VALIDATION_SETS.test).toBeDefined();

    expect(VALIDATION_SETS.dev.label).toBe('Dev (rules tuned on this)');
    expect(VALIDATION_SETS.probe.label).toBe('Probe (independent check)');
    expect(VALIDATION_SETS.test.label).toBe('Test (frozen, run once)');
  });

  it('recomputes dev set percentages from counts within 0.1 tolerance', () => {
    const { strict, loose } = VALIDATION_SETS.dev;

    const strictCalc = computeMetrics(strict.tp, strict.fp, strict.tn, strict.fn);
    expect(Math.abs(strictCalc.precision - strict.precision)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(strictCalc.recall - strict.recall)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(strictCalc.falsePositiveRate - strict.falsePositiveRate)).toBeLessThanOrEqual(0.1);

    const looseCalc = computeMetrics(loose.tp, loose.fp, loose.tn, loose.fn);
    expect(Math.abs(looseCalc.precision - loose.precision)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(looseCalc.recall - loose.recall)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(looseCalc.falsePositiveRate - loose.falsePositiveRate)).toBeLessThanOrEqual(0.1);
  });

  it('recomputes test set percentages from counts within 0.1 tolerance', () => {
    const { strict, loose } = VALIDATION_SETS.test;

    const strictCalc = computeMetrics(strict.tp, strict.fp, strict.tn, strict.fn);
    expect(Math.abs(strictCalc.precision - strict.precision)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(strictCalc.recall - strict.recall)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(strictCalc.falsePositiveRate - strict.falsePositiveRate)).toBeLessThanOrEqual(0.1);

    const looseCalc = computeMetrics(loose.tp, loose.fp, loose.tn, loose.fn);
    expect(Math.abs(looseCalc.precision - loose.precision)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(looseCalc.recall - loose.recall)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(looseCalc.falsePositiveRate - loose.falsePositiveRate)).toBeLessThanOrEqual(0.1);
  });

  it('supports the "Not run yet" path for unexecuted probe set cells', () => {
    const { strict, loose } = VALIDATION_SETS.probe;
    expect(strict.tp).toBeNull();
    expect(strict.precision).toBeNull();
    expect(loose.tp).toBeNull();
    expect(loose.precision).toBeNull();

    expect(formatMetricValue(strict.precision, true)).toBe('Not run yet');
    expect(formatMetricValue(strict.tp, false)).toBe('Not run yet');

    expect(formatMetricValue(VALIDATION_SETS.dev.strict.precision, true)).toBe('100.0%');
    expect(formatMetricValue(VALIDATION_SETS.dev.strict.tp, false)).toBe('9');
  });

  it('includes language note specifying Hindi row counts across all three sets', () => {
    expect(VALIDATION_SETS.dev.hindiRows).toBe(17);
    expect(VALIDATION_SETS.probe.hindiRows).toBe(14);
    expect(VALIDATION_SETS.test.hindiRows).toBe(20);
  });

  it('verifies that source files adhere to honest reporting and forbidden claim rules', () => {
    const validationPagePath = path.resolve(__dirname, '../src/components/ValidationPage.jsx');
    const dataPath = path.resolve(__dirname, '../src/data/validationResults.js');

    const pageSrc = fs.readFileSync(validationPagePath, 'utf8');
    const dataSrc = fs.readFileSync(dataPath, 'utf8');
    const combined = pageSrc + '\n' + dataSrc;

    // Never claim "100% safe"
    expect(combined.toLowerCase()).not.toContain('100% safe');

    // Never use competitor comparisons
    const competitorWords = ['better than', 'outperforms', 'superior to', 'best in market'];
    for (const w of competitorWords) {
      expect(combined.toLowerCase()).not.toContain(w);
    }

    // "accuracy" or "accurate" must ONLY appear within disclaimer / "What these numbers do not mean" context
    // We scan lines of ValidationPage.jsx: any line containing "accura" must be in the disclaimer context
    const lines = pageSrc.split('\n');
    for (const line of lines) {
      if (/accura/i.test(line)) {
        // Must be in "do not mean" or "not real-world accuracy" disclaimer
        expect(line.toLowerCase()).toMatch(/not real-world accuracy|what these numbers do not mean|synthetic.*accuracy|accuracy.*disclaimer/);
      }
    }
  });

});

