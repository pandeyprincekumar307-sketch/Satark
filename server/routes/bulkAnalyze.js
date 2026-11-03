/**
 * Analyze up to 500 links in one request, using only local URL heuristics.
 * URLs remain in memory and are never fetched, logged, or saved.
 */
import { Router } from 'express';
import { analyzeMessage } from '../detection/analyzeMessage.js';

const router = Router();
export const MAX_BULK_URLS = 500;
export const MAX_URL_LENGTH = 2048;

function isHttpUrl(value) {
  if (typeof value !== 'string' || value.length > MAX_URL_LENGTH ||
      !/^https?:\/\//i.test(value) || /\s|[\u0000-\u001f\u007f]/u.test(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

router.post('/', (req, res) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      !Array.isArray(body.urls) || body.urls.length === 0 || body.urls.length > MAX_BULK_URLS) {
    return res.status(400).json({ error: 'Provide between 1 and 500 URLs', field: 'urls' });
  }

  // Validate the entire batch before running any analysis. Preserve input order.
  if (!body.urls.every(isHttpUrl)) {
    return res.status(400).json({ error: 'Each URL must be HTTP(S) and at most 2048 characters', field: 'urls' });
  }

  return res.json({
    results: body.urls.map(url => ({ url, result: analyzeMessage('', url) }))
  });
});

router.all('/', (req, res) => res.status(405).json({ error: 'Method not allowed' }));

export default router;
