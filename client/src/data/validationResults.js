/**
 * Empirical validation results across Dev, Probe, and Test benchmark sets.
 * 
 * DISCLAIMER:
 * All messages are synthetic data written by AI for evaluation, not real-world carrier accuracy.
 * Ambiguous rows are excluded from scored metrics.
 */

/**
 * Recomputes precision, recall, and false-positive rate from contingency counts.
 * Returns null if any count is null/undefined.
 * 
 * @param {number|null} tp - True Positives
 * @param {number|null} fp - False Positives
 * @param {number|null} tn - True Negatives
 * @param {number|null} fn - False Negatives
 * @returns {{ precision: number, recall: number, falsePositiveRate: number } | null}
 */
export function computeMetrics(tp, fp, tn, fn) {
  if (tp == null || fp == null || tn == null || fn == null) {
    return null;
  }
  const precision = (tp + fp) > 0 ? (tp / (tp + fp)) * 100 : 0;
  const recall = (tp + fn) > 0 ? (tp / (tp + fn)) * 100 : 0;
  const falsePositiveRate = (fp + tn) > 0 ? (fp / (fp + tn)) * 100 : 0;

  return {
    precision: Number(precision.toFixed(1)),
    recall: Number(recall.toFixed(1)),
    falsePositiveRate: Number(falsePositiveRate.toFixed(1))
  };
}

/**
 * Formats a metric value with 1 decimal place or returns "Not run yet".
 * 
 * @param {number|null} value 
 * @param {boolean} [isPercent=false] 
 * @returns {string}
 */
export function formatMetricValue(value, isPercent = false) {
  if (value == null) {
    return 'Not run yet';
  }
  return isPercent ? `${value.toFixed(1)}%` : String(value);
}

export const VALIDATION_SETS = {
  dev: {
    id: 'dev',
    label: 'Dev (rules tuned on this)',
    badge: 'Tuned Set',
    description: 'The detection rules were iteratively tuned on this set, representing a training-like performance measurement.',
    totalRows: 50,
    scamRows: 25,
    genuineRows: 25,
    ambiguousRows: 0,
    hindiRows: 17,
    status: 'completed',
    strict: {
      tp: 9,
      fp: 0,
      tn: 25,
      fn: 16,
      precision: 100.0,
      recall: 36.0,
      falsePositiveRate: 0.0
    },
    loose: {
      tp: 18,
      fp: 0,
      tn: 25,
      fn: 7,
      precision: 100.0,
      recall: 72.0,
      falsePositiveRate: 0.0
    }
  },
  probe: {
    id: 'probe',
    label: 'Probe (independent check)',
    badge: 'Independent Check',
    description: 'Written independently after rules were tuned; never used for tuning.',
    totalRows: 40,
    scamRows: 20,
    genuineRows: 20,
    ambiguousRows: 0,
    hindiRows: 14,
    status: 'not_run_yet',
    strict: {
      tp: null,
      fp: null,
      tn: null,
      fn: null,
      precision: null,
      recall: null,
      falsePositiveRate: null
    },
    loose: {
      tp: null,
      fp: null,
      tn: null,
      fn: null,
      precision: null,
      recall: null,
      falsePositiveRate: null
    }
  },
  test: {
    id: 'test',
    label: 'Test (frozen, run once)',
    badge: 'Frozen Benchmark',
    description: 'Frozen test set executed once during development; rules were not modified afterwards.',
    totalRows: 66,
    scoredRows: 60,
    scamRows: 30,
    genuineRows: 30,
    ambiguousRows: 6,
    hindiRows: 20,
    status: 'completed',
    strict: {
      tp: 6,
      fp: 0,
      tn: 30,
      fn: 24,
      precision: 100.0,
      recall: 20.0,
      falsePositiveRate: 0.0
    },
    loose: {
      tp: 22,
      fp: 7,
      tn: 23,
      fn: 8,
      precision: 75.9,
      recall: 73.3,
      falsePositiveRate: 23.3
    }
  }
};

