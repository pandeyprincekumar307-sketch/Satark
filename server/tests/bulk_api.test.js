import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { analyzeMessage } from '../detection/analyzeMessage.js';

describe('Bulk URL API', () => {
  const post = urls => request(createApp()).post('/api/analyze/bulk').send({ urls });

  it('returns independent results in input order, including duplicates', async () => {
    const urls = ['https://sbi.co.in', 'http://sbi-verify-account.xyz/login', 'https://sbi.co.in'];
    const response = await post(urls);
    expect(response.status).toBe(200);
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body.results).toEqual(urls.map(url => ({ url, result: analyzeMessage('', url) })));
    expect(response.body.results[0].result.category).toBe('No known red flags found');
    expect(response.body.results[1].result.category).toBe('Suspicious');
    for (const entry of response.body.results) {
      expect(entry.result.ledger).toContainEqual(expect.objectContaining({ check: 'URL reputation', status: 'unavailable' }));
    }
  });

  it('accepts 500 links in one request larger than 10kb', async () => {
    const urls = Array.from({ length: 500 }, (_, index) => `https://example.com/item/${index}`);
    expect(JSON.stringify({ urls }).length).toBeGreaterThan(10 * 1024);
    const response = await post(urls);
    expect(response.status).toBe(200);
    expect(response.body.results).toHaveLength(500);
    expect(response.body.results.at(-1).url).toBe(urls.at(-1));
  });

  it('inspects URL content beyond 500 characters without silently truncating it', async () => {
    const url = `https://example.com/${'a'.repeat(550)}@payment`;
    const response = await post([url]);
    expect(response.status).toBe(200);
    expect(response.body.results[0].result.urlEvidence).toContainEqual({
      url, status: 'checked', flags: ['at_sign']
    });
    expect(response.body.results[0].result.category).toBe('Caution');
  });

  it.each([
    [], Array(501).fill('https://example.com'), undefined, null, 'https://example.com',
    [''], [null], [42], ['example.com'], ['ftp://example.com'], ['javascript:alert(1)'],
    ['https://'], ['https://ex ample.com'], ['https://example.com/\nvalue'],
    [`https://example.com/${'x'.repeat(2048)}`], ['https://example.com', 'invalid']
  ])('rejects an invalid batch without echoing its contents (%#)', async urls => {
    const response = await post(urls);
    expect(response.status).toBe(400);
    expect(response.body.field).toBe('urls');
    expect(response.body).not.toHaveProperty('results');
  });

  it('accepts a URL at the 2048-character boundary', async () => {
    const prefix = 'https://example.com/';
    const url = prefix + 'x'.repeat(2048 - prefix.length);
    expect((await post([url])).status).toBe(200);
  });

  it('preserves the 10kb body limit on single-message analysis', async () => {
    const response = await request(createApp()).post('/api/analyze').send({ text: 'x'.repeat(12000) });
    expect(response.status).toBe(413);
  });

  it('rejects bulk bodies over 2mb and malformed JSON', async () => {
    const app = createApp();
    const oversized = await request(app).post('/api/analyze/bulk').send({ urls: [], padding: 'x'.repeat(2 * 1024 * 1024) });
    expect(oversized.status).toBe(413);
    const malformed = await request(app).post('/api/analyze/bulk').set('Content-Type', 'application/json').send('{"urls":');
    expect(malformed.status).toBe(400);
  });

  it('enforces JSON content type, exact CORS origins, and HTTP method', async () => {
    const app = createApp({ clientOrigin: 'http://localhost:5173' });
    expect((await request(app).post('/api/analyze/bulk').type('text').send('hello')).status).toBe(415);
    expect((await request(app).get('/api/analyze/bulk')).status).toBe(405);
    const denied = await request(app).post('/api/analyze/bulk').set('Origin', 'https://unknown.example').send({ urls: ['https://example.com'] });
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
    const allowed = await request(app).post('/api/analyze/bulk').set('Origin', 'http://localhost:5173').send({ urls: ['https://example.com'] });
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('counts a batch as one request and keeps the existing shared rate limit', async () => {
    const app = createApp({ rateLimitMax: 1 });
    const response = await request(app).post('/api/analyze/bulk').send({ urls: Array(40).fill('https://example.com') });
    expect(response.status).toBe(200);
    expect(response.body.results).toHaveLength(40);
    expect((await request(app).post('/api/analyze').send({ text: 'Hello' })).status).toBe(429);
  });
});
