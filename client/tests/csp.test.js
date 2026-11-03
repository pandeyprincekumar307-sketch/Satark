import { describe, it, expect } from 'vitest';
import { buildProductionCsp } from '../src/lib/csp.js';

describe('Production Content Security Policy Builder (TDD)', () => {
  it('buildProductionCsp returns a valid, strict CSP policy string', () => {
    const csp = buildProductionCsp();
    expect(typeof csp).toBe('string');
    expect(csp.length).toBeGreaterThan(0);

    const directives = Object.fromEntries(
      csp.split(';').map(part => {
        const trimmed = part.trim();
        const [key, ...values] = trimmed.split(/\s+/);
        return [key, values.join(' ')];
      })
    );

    // script-src is exactly 'self' with zero 'unsafe-inline' and zero 'unsafe-eval'
    expect(directives['script-src']).toBe("'self'");
    expect(directives['script-src']).not.toContain("'unsafe-inline'");
    expect(directives['script-src']).not.toContain("'unsafe-eval'");

    // connect-src is restricted to the configured local API ports and has NO ws:
    expect(directives['connect-src']).toBe("'self' http://127.0.0.1:5000 http://localhost:5000 http://127.0.0.1:8000 http://localhost:8000");
    expect(directives['connect-src']).not.toContain('ws:');
    expect(directives['connect-src']).not.toContain('wss:');

    // object-src 'none'
    expect(directives['object-src']).toBe("'none'");

    // base-uri 'self'
    expect(directives['base-uri']).toBe("'self'");

    // form-action 'self'
    expect(directives['form-action']).toBe("'self'");
  });
});
