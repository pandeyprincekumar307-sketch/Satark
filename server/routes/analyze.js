/**
 * Analyze & Health Routes for Satark API.
 * 
 * Rules:
 * - Strict payload validation without leaking input in error responses.
 * - Max length boundary: text <= 2000 chars, url <= 2048 chars.
 * - Allowed languages: en, hi, hinglish.
 */

import { Router } from 'express';
import { analyzeMessage } from '../detection/analyzeMessage.js';

const router = Router();

const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'hinglish']);

// GET /api/health
router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// POST /api/analyze
router.post('/analyze', (req, res) => {
  const body = req.body;

  // 1. Plain object verification
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Invalid input payload', field: 'body' });
  }

  const { text = '', url, lang } = body;

  // 2. Text validation
  if (typeof text !== 'string') {
    return res.status(400).json({ error: 'Invalid input text', field: 'text' });
  }

  if (text.length > 2000) {
    return res.status(400).json({ error: 'Text exceeds maximum length of 2000 characters', field: 'text' });
  }

  // 3. URL validation (optional)
  if (url !== undefined && url !== null) {
    if (typeof url !== 'string' || url.length > 2048) {
      return res.status(400).json({ error: 'Invalid URL length or format', field: 'url' });
    }
  }

  if (!text.trim() && !(typeof url === 'string' && url.trim())) {
    return res.status(400).json({ error: 'Provide a message, a link, or both', field: 'text' });
  }

  // A standalone link must be a web address, not arbitrary text. Never fetch it.
  if (typeof url === 'string' && url.trim()) {
    const value = url.trim();
    try {
      if (/\s|[\u0000-\u001f\u007f]/u.test(value) ||
          (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value))) throw new Error();
      const hasScheme = /^https?:\/\//i.test(value);
      const parsed = new URL(hasScheme ? value : `https://${value}`);
      if (!parsed.hostname || (!hasScheme && !parsed.hostname.includes('.'))) throw new Error();
    } catch {
      return res.status(400).json({ error: 'Provide a valid HTTP(S) link or domain', field: 'url' });
    }
  }

  // 4. Language validation (optional)
  if (lang !== undefined && lang !== null) {
    if (typeof lang !== 'string' || !ALLOWED_LANGUAGES.has(lang.toLowerCase())) {
      return res.status(400).json({ error: 'Invalid language selection', field: 'lang' });
    }
  }

  // 5. Execute detection pipeline
  const result = analyzeMessage(text, url);
  if (!text.trim()) {
    // Text rules were not evaluated against a message; absence is not clearance.
    result.ledger = result.ledger.map(item => item.check.startsWith('Rule:') ? { ...item, status: 'not_used' } : item);
  }

  return res.json(result);
});

// Explicit rejection of other HTTP methods on /api/analyze
router.all('/analyze', (req, res) => {
  res.status(405).json({ error: 'Method not allowed' });
});

export default router;

