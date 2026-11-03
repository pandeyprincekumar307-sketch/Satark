# Satark — Security Checklist (Section 8)

> Source of Truth: `Satark_Finale_Prep_Kit.pdf` (Section 8). Preserved exactly without invention.

This checklist must be audited and verified before any deployment or final submission.

- [ ] **XSS Prevention:**
  - Never insert raw user text into HTML (`dangerouslySetInnerHTML` or `innerHTML` strictly forbidden).
  - Highlighted messages must be rendered by splitting text into plain string fragments and `<mark>` React elements.
  - *Verification test:* Paste `<script>alert(1)</script>` into the message box. It must render strictly as escaped plain text without script execution.

- [ ] **Input Validation:**
  - Validate payload on server: verify type is `string`, trim whitespace, reject empty/whitespace-only input.
  - Strict length boundary: maximum 2,000 characters.
  - Body parser boundary: limit incoming JSON payloads to `10kb`.

- [ ] **HTTP Security Headers & Rate Limiting:**
  - Enforce `helmet` middleware on Express server.
  - Enforce `express-rate-limit`: restrict to 30 requests/minute per client IP.
  - Reverse Proxy Trust Configuration:
    - Express `trust proxy` must be explicitly configured via `TRUST_PROXY` in `.env` (default is `false`).
    - Disallows `"true"` or arbitrary strings to prevent client IP spoofing via crafted `X-Forwarded-For` headers.
    - Set to the exact number of proxy hops (e.g. `1` behind Nginx, Cloudflare, or AWS ALB) so rate limiting applies per end-user IP rather than per proxy IP.

- [ ] **Content Security Policy (CSP):**
  - Development mode: `client/index.html` source contains no CSP meta tag so Vite hot module replacement (HMR) functions cleanly without loosening security rules.
  - Production build: `vite.config.js` (`satark-csp-injector`) automatically injects a strict CSP meta tag into `dist/index.html` via `buildProductionCsp()`:
    - `default-src 'self'`
    - `script-src 'self'` (strictly no `'unsafe-inline'`, no `'unsafe-eval'`)
    - `style-src 'self' 'unsafe-inline'`
    - `img-src 'self' data:`
    - `font-src 'self'`
    - `connect-src 'self' http://127.0.0.1:5000 http://localhost:5000` (strictly no `ws:` or `wss:` entries)
    - `object-src 'none'`
    - `base-uri 'self'`
    - `form-action 'self'`

- [ ] **Strict CORS Policy:**
  - Restrict CORS origin strictly to `CLIENT_ORIGIN` loaded from environment variables (`.env`).
  - Never use wildcard (`*`) origins in production or deployment.

- [ ] **Zero Raw Message Storage:**
  - No database persistence.
  - No writing raw user text to log files or temp files.
  - No printing or logging raw user message in `console.log` or server telemetry.
  - Never output raw user message in error responses or crash dumps.

- [ ] **API Key Management:**
  - Store all credentials strictly in `.env`.
  - Ensure `.env` is listed in `.gitignore`.
  - Never commit keys to version control. If committed, revoke immediately.

- [ ] **Safe Browsing / Third-Party Notice:**
  - If URL reputation lookup is ever enabled, URLs leave the system to an external provider; a clear user-facing notice must be visible on the UI.
  - *(Project constraint: Currently outbound network calls are disabled; URL checks remain offline and local).*

- [ ] **Safe Error Handling:**
  - Return clean, generic error messages to the client (e.g., "An error occurred while processing the request").
  - Never expose internal system details, environment info, or stack traces in responses.

- [ ] **ReDoS (Regular Expression Denial of Service) Protection:**
  - Avoid nested, unbounded quantifiers (e.g., `(a+)+`) in regular expressions.
  - Protect regex engine by strictly enforcing the 2,000 character maximum input length.

- [ ] **Dependency Hygiene:**
  - Install only necessary, well-audited packages.
  - Run `npm audit` and ensure no high/critical vulnerabilities.

- [ ] **Mandatory Disclaimer:**
  - State clearly on both the UI and in `README.md` that Satark provides red-flag guidance and is not 100% accurate.

