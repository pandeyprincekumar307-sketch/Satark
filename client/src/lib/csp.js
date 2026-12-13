/**
 * Builds the strict Content Security Policy meta-string for production builds.
 * 
 * Rules:
 * - script-src is strictly 'self' (zero 'unsafe-inline', zero 'unsafe-eval').
 * - connect-src is limited to 'self' and local backend endpoints (no ws: entries).
 * - object-src is 'none'.
 * - base-uri is 'self'.
 * - form-action is 'self'.
 * 
 * @returns {string} The full Content-Security-Policy string.
 */
export function buildProductionCsp() {
  const directives = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://satark-sserver.onrender.com http://127.0.0.1:5000 http://localhost:5000 http://127.0.0.1:8000 http://localhost:8000",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ];
  return directives.join('; ');
}
