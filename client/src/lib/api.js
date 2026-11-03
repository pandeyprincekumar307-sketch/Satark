/**
 * Client API Layer for Satark Scammer Detector.
 * 
 * Rules & Invariants:
 * - Zero network calls to external origins; only talks to the configured Satark API.
 * - 12-second timeout boundary via AbortController.
 * - Never log raw submitted user messages, responses, or error details to console.
 * - Zero-trust validation of server payloads before consumption.
 * - Ignore server-provided officialLinks, always use local vetted allowlist.
 */

import { OFFICIAL_LINKS } from './officialLinks.js';

const configuredApiBase = import.meta.env?.VITE_API_BASE_URL;
const legacyApiHost = import.meta.env?.VITE_API_URL;
const API_BASE_URL = (
  configuredApiBase ||
  (legacyApiHost ? `${legacyApiHost.replace(/\/+$/, '')}/api` : 'http://127.0.0.1:8000/api')
).replace(/\/+$/, '');

export const ERROR_MESSAGES = {
  invalid_input: {
    en: 'Please check the message (1 to 2000 characters).',
    hinglish: 'Kripya message check karein (1 se 2000 characters).'
  },
  too_large: {
    en: 'Please check the message (1 to 2000 characters).',
    hinglish: 'Message bahut lamba hai (max 2000 characters).'
  },
  unsupported: {
    en: 'Unsupported request format. Please try again.',
    hinglish: 'Request format support nahi karta. Kripya dobara try karein.'
  },
  rate_limited: {
    en: 'Too many requests. Please wait a minute and try again.',
    hinglish: 'Bahut zyada requests aayi hain. Kripya ek minute baad dobara try karein.'
  },
  server_error: {
    en: 'Server error occurred. Please try again later.',
    hinglish: 'Server par error aayi. Kripya thodi der baad dobara try karein.'
  },
  network_error: {
    en: 'Could not reach the Satark server. Is it running?',
    hinglish: 'Satark server se connect nahi ho paya. Kya server chal raha hai?'
  },
  timeout: {
    en: 'Analysis timed out after 12 seconds. Please try again.',
    hinglish: 'Analysis mein 12 seconds se zyada waqt lag gaya. Kripya dobara try karein.'
  },
  bad_response: {
    en: 'Received an invalid response from server. Please try again.',
    hinglish: 'Server se galat response mila. Kripya dobara try karein.'
  }
};

const VALID_CATEGORIES = new Set([
  'Suspicious',
  'Caution',
  'No known red flags found'
]);

const VALID_LEDGER_STATUSES = new Set([
  'triggered',
  'not_triggered',
  'unavailable',
  'not_used'
]);

const RULE_ID_REGEX = /^[A-Z_]{2,40}$/;
const TRANSLATION_ID_REGEX = /^[a-zA-Z_]{2,40}$/;

/**
 * Validates and sanitizes server detection results against client expectations.
 * @param {any} data - Untrusted server response
 * @param {string} submittedText - Exact message string sent by user
 * @returns {object | 'bad_response'}
 */
export function validateResult(data, submittedText) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return 'bad_response';
  }

  // 1. Category validation
  if (!VALID_CATEGORIES.has(data.category)) {
    return 'bad_response';
  }

  // 2. Score validation (integer or float 0..100)
  if (typeof data.score !== 'number' || Number.isNaN(data.score) || data.score < 0 || data.score > 100) {
    return 'bad_response';
  }

  const textLength = typeof submittedText === 'string' ? submittedText.length : 0;

  // 3. Indicators validation (drop invalid ones individually)
  const validIndicators = [];
  if (Array.isArray(data.indicators)) {
    const rawIndicators = data.indicators.slice(0, 100);
    for (const item of rawIndicators) {
      if (!item || typeof item !== 'object') continue;
      const { ruleId, start, end, text } = item;

      if (typeof ruleId !== 'string' || !RULE_ID_REGEX.test(ruleId)) continue;
      if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
      if (start < 0 || start >= end || end > textLength) continue;
      if (typeof text !== 'string' || text !== submittedText.slice(start, end)) continue;

      validIndicators.push({ ruleId, start, end, text });
    }
  }

  // 4. Ledger validation
  const validLedger = [];
  if (Array.isArray(data.ledger)) {
    const rawLedger = data.ledger.slice(0, 50);
    for (const item of rawLedger) {
      if (!item || typeof item !== 'object') continue;
      const check = typeof item.check === 'string' ? item.check.slice(0, 100) : 'Security Check';
      const status = VALID_LEDGER_STATUSES.has(item.status) ? item.status : 'not_used';
      const id = typeof item.id === 'string' && TRANSLATION_ID_REGEX.test(item.id) ? item.id : undefined;
      validLedger.push({ ...(id ? { id } : {}), check, status });
    }
  }

  // 5. Explanation validation
  const cleanExplanation = { en: [], hi: [], hinglish: [] };
  if (data.explanation && typeof data.explanation === 'object') {
    for (const key of ['en', 'hi', 'hinglish']) {
      if (Array.isArray(data.explanation[key])) {
        cleanExplanation[key] = data.explanation[key]
          .slice(0, 20)
          .filter(s => typeof s === 'string')
          .map(s => s.slice(0, 500));
      }
    }
  }

  // 6. Actions validation
  let cleanActions = [];
  if (Array.isArray(data.actions)) {
    cleanActions = data.actions
      .slice(0, 20)
      .filter(s => typeof s === 'string')
      .map(s => s.slice(0, 200));
  }
  const cleanActionIds = Array.isArray(data.actionIds)
    ? data.actionIds.slice(0, cleanActions.length).filter(id => typeof id === 'string' && TRANSLATION_ID_REGEX.test(id))
    : [];

  // 7. URL evidence validation
  const cleanUrlEvidence = [];
  if (Array.isArray(data.urlEvidence)) {
    for (const ev of data.urlEvidence.slice(0, 20)) {
      if (!ev || typeof ev !== 'object') continue;
      const urlStr = typeof ev.url === 'string' ? ev.url.slice(0, 2048) : '';
      const flags = Array.isArray(ev.flags)
        ? ev.flags.filter(f => typeof f === 'string').map(f => f.slice(0, 50))
        : [];
      cleanUrlEvidence.push({ url: urlStr, flags, status: ev.status || 'checked' });
    }
  }

  // 8. Official Links: Ignore server-provided links completely; use local vetted allowlist
  const officialLinks = OFFICIAL_LINKS.map(l => l.url);

  return {
    category: data.category,
    score: data.score,
    detectedScript: typeof data.detectedScript === 'string' ? data.detectedScript : 'roman',
    indicators: validIndicators,
    ledger: validLedger,
    explanation: cleanExplanation,
    actions: cleanActions,
    actionIds: cleanActionIds,
    urlEvidence: cleanUrlEvidence,
    officialLinks,
    disclaimer: typeof data.disclaimer === 'string' 
      ? data.disclaimer.slice(0, 200) 
      : 'Red-flag guidance, not a guarantee of safety.'
  };
}

/**
 * Sends a message analysis request to the backend with 12s timeout and zero-trust validation.
 * 
 * @param {{ text: string, url?: string }} payload 
 * @param {AbortSignal} [callerSignal]
 * @returns {Promise<{ ok: boolean, data?: object, error?: string }>}
 */
export async function analyze({ text, url }, callerSignal) {
  if (callerSignal?.aborted) return { ok: false, error: 'aborted' };
  const timeoutMs = 12000;
  const controller = new AbortController();
  let isTimedOut = false;

  const timeoutId = setTimeout(() => {
    isTimedOut = true;
    controller.abort();
  }, timeoutMs);

  // Link caller signal if provided
  const onAbort = () => controller.abort();
  callerSignal?.addEventListener('abort', onAbort, { once: true });

  try {
    const requestBody = { text };
    if (typeof url === 'string' && url.trim().length > 0) {
      requestBody.url = url.trim();
    }
    // Invariant: Never send "lang" to API

    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    if (response.status === 200) {
      let json;
      try {
        json = await response.json();
      } catch {
        if (controller.signal.aborted) {
          return { ok: false, error: isTimedOut ? 'timeout' : 'aborted' };
        }
        return { ok: false, error: 'bad_response' };
      }

      if (controller.signal.aborted) {
        return { ok: false, error: isTimedOut ? 'timeout' : 'aborted' };
      }
      const validated = validateResult(json, text);
      if (validated === 'bad_response') {
        return { ok: false, error: 'bad_response' };
      }
      return { ok: true, data: validated };
    }

    if (response.status === 400) return { ok: false, error: 'invalid_input' };
    if (response.status === 413) return { ok: false, error: 'too_large' };
    if (response.status === 415) return { ok: false, error: 'unsupported' };
    if (response.status === 429) return { ok: false, error: 'rate_limited' };
    if (response.status >= 500 && response.status < 600) return { ok: false, error: 'server_error' };

    return { ok: false, error: 'bad_response' };
  } catch (err) {
    clearTimeout(timeoutId);

    if (isTimedOut || (err && err.name === 'AbortError' && isTimedOut)) {
      return { ok: false, error: 'timeout' };
    }
    if (callerSignal?.aborted) return { ok: false, error: 'aborted' };
    if (err && err.name === 'AbortError') {
      return { ok: false, error: 'timeout' };
    }
    if (err instanceof TypeError) {
      return { ok: false, error: 'network_error' };
    }

    return { ok: false, error: 'network_error' };
  } finally {
    clearTimeout(timeoutId);
    callerSignal?.removeEventListener('abort', onAbort);
  }
}

/**
 * Check a CSV's links with one API request. Every response is matched to its
 * requested URL before the UI sees it, so partial or reordered data is rejected.
 */
export async function analyzeBulk(urls, callerSignal) {
  if (!Array.isArray(urls) || urls.length === 0 || urls.length > 500 ||
      urls.some(url => typeof url !== 'string' || url.length > 2048)) {
    return { ok: false, error: 'invalid_input' };
  }
  if (callerSignal?.aborted) return { ok: false, error: 'aborted' };

  const submittedUrls = [...urls];
  const controller = new AbortController();
  let isTimedOut = false;
  const onAbort = () => controller.abort();
  callerSignal?.addEventListener('abort', onAbort, { once: true });
  const timeoutId = setTimeout(() => {
    isTimedOut = true;
    controller.abort();
  }, 12000);

  try {
    const response = await fetch(`${API_BASE_URL}/analyze/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({ urls: submittedUrls }),
      signal: controller.signal
    });

    if (response.status === 200) {
      let json;
      try {
        json = await response.json();
      } catch (error) {
        if (controller.signal.aborted) throw error;
        return { ok: false, error: 'bad_response' };
      }
      if (controller.signal.aborted) {
        return { ok: false, error: isTimedOut ? 'timeout' : 'aborted' };
      }
      if (!json || !Array.isArray(json.results) || json.results.length !== submittedUrls.length) {
        return { ok: false, error: 'bad_response' };
      }
      const results = [];
      for (let index = 0; index < submittedUrls.length; index++) {
        const entry = json.results[index];
        if (!entry || entry.url !== submittedUrls[index]) {
          return { ok: false, error: 'bad_response' };
        }
        // A URL-only batch must contain checked evidence for that exact link.
        // Missing or unavailable evidence must never become an empty flag list.
        const evidence = entry.result?.urlEvidence;
        if (!Array.isArray(evidence) || evidence.length !== 1 ||
            evidence[0]?.url !== submittedUrls[index] || evidence[0]?.status !== 'checked' ||
            !Array.isArray(evidence[0]?.flags) ||
            !evidence[0].flags.every(flag => typeof flag === 'string' && flag.length > 0 && flag.length <= 50)) {
          return { ok: false, error: 'bad_response' };
        }
        const result = validateResult(entry.result, '');
        if (result === 'bad_response') return { ok: false, error: 'bad_response' };
        results.push({ url: submittedUrls[index], result });
      }
      return { ok: true, data: { results } };
    }

    if (response.status === 400) return { ok: false, error: 'invalid_input' };
    if (response.status === 413) return { ok: false, error: 'too_large' };
    if (response.status === 415) return { ok: false, error: 'unsupported' };
    if (response.status === 429) return { ok: false, error: 'rate_limited' };
    if (response.status >= 500 && response.status < 600) return { ok: false, error: 'server_error' };
    return { ok: false, error: 'bad_response' };
  } catch {
    if (isTimedOut) return { ok: false, error: 'timeout' };
    if (callerSignal?.aborted) return { ok: false, error: 'aborted' };
    return { ok: false, error: 'network_error' };
  } finally {
    clearTimeout(timeoutId);
    callerSignal?.removeEventListener('abort', onAbort);
  }
}
