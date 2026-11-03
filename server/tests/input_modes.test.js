import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

const app = createApp({ rateLimitMax: 100 });
describe('Independent text and link input', () => {
  for (const text of [undefined, '', '   ']) {
    it(`accepts a link with ${JSON.stringify(text)} message text`, async () => {
      const res = await request(app).post('/api/analyze').send({ text, url: 'https://example.com' });
      expect(res.status).toBe(200);
      expect(res.body.urlEvidence).toEqual([{ url: 'https://example.com', flags: [], status: 'checked' }]);
      expect(res.body.indicators).toEqual([]);
      expect(res.body.ledger.filter(item => item.check.startsWith('Rule:')).every(item => item.status === 'not_used')).toBe(true);
      expect(res.body.ledger.find(item => item.id === 'urlReputation').status).toBe('unavailable');
    });
  }
  it('accepts a bare domain and reports its URL evidence', async () => {
    const res = await request(app).post('/api/analyze').send({ url: 'verify-bank.xyz' });
    expect(res.status).toBe(200);
    expect(res.body.urlEvidence[0].flags).toContain('suspicious_tld');
    expect(res.body.score).toBeGreaterThan(0);
  });
  it('detects a text-only credential demand without inventing URL evidence', async () => {
    const res = await request(app).post('/api/analyze').send({ text: 'Share your OTP immediately or your account will be blocked.' });
    expect(res.status).toBe(200);
    expect(res.body.category).toBe('Suspicious');
    expect(res.body.urlEvidence).toEqual([]);
    expect(res.body.indicators.some(item => item.ruleId === 'OTP_REQUEST')).toBe(true);
  });
  for (const payload of [{}, { text: '', url: '' }, { text: ' ', url: ' ' }, { text: 12, url: 'https://example.com' }]) {
    it(`rejects missing or invalid content ${JSON.stringify(payload)}`, async () => {
      expect((await request(app).post('/api/analyze').send(payload)).status).toBe(400);
    });
  }
  for (const url of ['not a link', 'randomword', 'javascript:alert(1)', 'ftp://example.com', 'https://']) {
    it(`rejects an invalid standalone link ${url}`, async () => {
      const res = await request(app).post('/api/analyze').send({ url });
      expect(res.status).toBe(400);
      expect(res.body.field).toBe('url');
    });
  }
});
