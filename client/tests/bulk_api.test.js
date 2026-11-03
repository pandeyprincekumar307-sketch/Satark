import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analyzeBulk } from '../src/lib/api.js';

const urls = ['https://example.com', 'http://sbi-verify.xyz'];
const successBody = () => ({
  results: urls.map(url => ({
    url,
    result: {
      category: 'Caution', score: 3, indicators: [],
      ledger: [{ check: 'URL reputation', status: 'unavailable' }],
      urlEvidence: [{ url, flags: ['suspicious_tld'], status: 'checked' }],
      explanation: { en: ['Inspect the link'], hi: [], hinglish: [] }
    }
  }))
});

describe('Bulk URL client API', () => {
  beforeEach(() => vi.stubGlobal('fetch', vi.fn()));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sends one private request and validates every result', async () => {
    fetch.mockResolvedValue({ status: 200, json: async () => successBody() });
    const response = await analyzeBulk(urls);
    expect(response.ok).toBe(true);
    expect(response.data.results.map(entry => entry.url)).toEqual(urls);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/analyze\/bulk$/), expect.objectContaining({
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }), credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer'
    }));
  });

  it.each(['missing', 'partial', 'reordered', 'wrong-url', 'invalid-result'])('rejects %s responses instead of displaying incomplete results', async kind => {
    const body = successBody();
    if (kind === 'missing') delete body.results;
    if (kind === 'partial') body.results.pop();
    if (kind === 'reordered') body.results.reverse();
    if (kind === 'wrong-url') body.results[0].url = 'https://other.example';
    if (kind === 'invalid-result') body.results[1].result.category = 'Safe';
    fetch.mockResolvedValue({ status: 200, json: async () => body });
    expect(await analyzeBulk(urls)).toEqual({ ok: false, error: 'bad_response' });
  });

  it.each([[400, 'invalid_input'], [413, 'too_large'], [415, 'unsupported'], [429, 'rate_limited'], [500, 'server_error']])('maps HTTP %s to %s', async (status, error) => {
    fetch.mockResolvedValue({ status });
    expect(await analyzeBulk(urls)).toEqual({ ok: false, error });
  });

  it.each(['missing', 'empty', 'extra', 'wrong-url', 'reordered', 'unavailable', 'missing-status', 'missing-flags', 'non-array-flags', 'invalid-flag'])('rejects %s URL evidence instead of showing no red flags', async kind => {
    const body = successBody();
    const result = body.results[0].result;
    result.category = 'No known red flags found';
    result.score = 0;
    if (kind === 'missing') delete result.urlEvidence;
    if (kind === 'empty') result.urlEvidence = [];
    if (kind === 'extra') result.urlEvidence.push({ ...result.urlEvidence[0] });
    if (kind === 'wrong-url') result.urlEvidence[0].url = 'https://other.example';
    if (kind === 'reordered') {
      [result.urlEvidence, body.results[1].result.urlEvidence] = [body.results[1].result.urlEvidence, result.urlEvidence];
    }
    if (kind === 'unavailable') result.urlEvidence[0].status = 'unavailable';
    if (kind === 'missing-status') delete result.urlEvidence[0].status;
    if (kind === 'missing-flags') delete result.urlEvidence[0].flags;
    if (kind === 'non-array-flags') result.urlEvidence[0].flags = 'suspicious_tld';
    if (kind === 'invalid-flag') result.urlEvidence[0].flags = [null];
    fetch.mockResolvedValue({ status: 200, json: async () => body });
    expect(await analyzeBulk(urls)).toEqual({ ok: false, error: 'bad_response' });
  });

  it('accepts explicitly checked evidence with no detected flags', async () => {
    const body = successBody();
    body.results[0].result.urlEvidence[0].flags = [];
    body.results[0].result.category = 'No known red flags found';
    body.results[0].result.score = 0;
    fetch.mockResolvedValue({ status: 200, json: async () => body });
    const response = await analyzeBulk(urls);
    expect(response.ok).toBe(true);
    expect(response.data.results[0].result.urlEvidence[0].flags).toEqual([]);
  });

  it('handles malformed JSON and network failures', async () => {
    fetch.mockResolvedValueOnce({ status: 200, json: async () => { throw new SyntaxError(); } });
    expect(await analyzeBulk(urls)).toEqual({ ok: false, error: 'bad_response' });
    fetch.mockRejectedValueOnce(new TypeError('Network failure'));
    expect(await analyzeBulk(urls)).toEqual({ ok: false, error: 'network_error' });
  });

  it('does not send empty or oversized batches', async () => {
    expect(await analyzeBulk([])).toEqual({ ok: false, error: 'invalid_input' });
    expect(await analyzeBulk(Array(501).fill(urls[0]))).toEqual({ ok: false, error: 'invalid_input' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not send a request that was already canceled', async () => {
    const controller = new AbortController();
    controller.abort();
    expect(await analyzeBulk(urls, controller.signal)).toEqual({ ok: false, error: 'aborted' });
    expect(fetch).not.toHaveBeenCalled();
  });

  it('cancels in-flight requests and removes the abort listener', async () => {
    const controller = new AbortController();
    const removeListener = vi.spyOn(controller.signal, 'removeEventListener');
    fetch.mockImplementation((_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    }));
    const pending = analyzeBulk(urls, controller.signal);
    controller.abort();
    expect(await pending).toEqual({ ok: false, error: 'aborted' });
    expect(removeListener).toHaveBeenCalledWith('abort', expect.any(Function));
  });

  it('times out after 12 seconds while reading a stalled response body', async () => {
    vi.useFakeTimers();
    fetch.mockImplementation(async (_url, { signal }) => ({
      status: 200,
      json: () => new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
      })
    }));
    const pending = analyzeBulk(urls);
    await vi.advanceTimersByTimeAsync(12000);
    expect(await pending).toEqual({ ok: false, error: 'timeout' });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('removes listeners and timers after success', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const removeListener = vi.spyOn(controller.signal, 'removeEventListener');
    fetch.mockResolvedValue({ status: 200, json: async () => successBody() });
    expect((await analyzeBulk(urls, controller.signal)).ok).toBe(true);
    expect(removeListener).toHaveBeenCalledWith('abort', expect.any(Function));
    expect(vi.getTimerCount()).toBe(0);
  });
});
