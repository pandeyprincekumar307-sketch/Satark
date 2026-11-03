import { describe, expect, it } from 'vitest';
import { extractFirstUrl } from '../src/lib/extractFirstUrl.js';

describe('extractFirstUrl', () => {
  it('extracts the first URL from a message', () => {
    expect(extractFirstUrl('KYC update karein: https://example.com/verify now')).toBe('https://example.com/verify');
  });

  it('extracts a bare domain and removes trailing punctuation', () => {
    expect(extractFirstUrl('Visit bank.example.in.')).toBe('bank.example.in');
  });

  it('returns an empty string when the message has no URL', () => {
    expect(extractFirstUrl('Please call customer support')).toBe('');
  });
});
