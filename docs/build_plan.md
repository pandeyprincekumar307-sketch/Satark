# Satark — Build Plan

> Architectural blueprint, package specifications, build sequence, and risk mitigation matrix.

---

## 1. Project Directory Structure

```text
satark/
  GEMINI.md                        # Standing project rules (PowerShell, security, privacy)
  README.md                        # Documentation, architecture, local setup, ethics & disclaimers
  .gitignore                       # node_modules, .env, OS artifacts
  .env.example                     # Environment template
  design/                          # Exported Stitch design assets (untrusted reference material)
    screen1_analyzer.html
    screen1_analyzer.png
    screen2_suspicious.html
    screen2_suspicious.png
    screen3_validation.html
    screen3_validation.png
    screen_extra.html
    screen_extra.png
  docs/                            # Engineering specifications
    rules_spec.md
    security_checklist.md
    screens_spec.md
    build_plan.md
  eval/                            # Evaluation and benchmarking
    test_set.csv                   # Frozen test dataset (60-80 labelled messages)
    dev_set.csv                    # Development tuning dataset (40-60 messages)
    run_eval.js                    # Evaluation runner for rule engine
    baseline.py                    # Scikit-learn TF-IDF + Logistic Regression baseline
    results.md                     # Tabulated empirical metrics
  client/                          # React + Vite + Tailwind frontend
    .env                           # VITE_API_URL
    .env.example
    package.json
    vite.config.js
    index.html
    src/
      main.jsx
      App.jsx
      index.css
      components/
        Header.jsx                 # Top bar with logo, nav links, language pills
        MessageInput.jsx           # Textarea, char counter, link input, analyze button
        SampleButtons.jsx          # One-click sample test cases (KYC, Job, Genuine bank alert)
        LanguageToggle.jsx         # Client-side language switcher (EN / Hindi / Hinglish)
        RiskBanner.jsx             # Category status banner (Suspicious / Caution / No known red flags)
        HighlightedText.jsx        # Safe, non-XSS phrase highlighter using plain text + <mark>
        ReasonCards.jsx            # Dynamic cards explaining triggered rules in selected language
        EvidenceLedger.jsx         # Verification matrix table (Triggered / Unavailable / Not used)
        SafetyActions.jsx          # Immediate civic guidance protocol
        ReportCard.jsx             # 1930 / Sanchar Saathi links + Copy Summary action
        ValidationPage.jsx         # Screen 3: How Satark Works & Evaluation Metrics
      lib/
        api.js                     # Safe fetch wrapper with error handling & timeout
        samples.js                 # Sample messages dataset
  server/                          # Node.js + Express backend (ES modules)
    .env                           # PORT, CLIENT_ORIGIN
    .env.example
    package.json
    index.js                       # Express app with helmet, cors, rate-limit, 10kb body limit
    routes/
      analyze.js                   # POST /api/analyze controller with input validation
    detection/
      normalize.js                 # NFC unicode normalization, lowercase (length-preserving)
      rules.js                     # Rule matching engine with regex & sentence negation guards
      urlCheck.js                  # Local, offline URL inspections (shorteners, TLDs, lookalikes)
      aggregate.js                 # Scoring logic, thresholds, special condition handlers
      explain.js                   # Template assembler across en/hi/hinglish
    data/
      templates.js                 # Plain-text explanation strings per rule
      brands.js                    # Whitelist of legitimate banking & government domains
      safe_phrases.js              # Negation guard phrase dictionaries
    tests/
      rules.test.js                # Unit tests for rule triggers, negation guards, scoring
      api.test.js                  # Integration tests for /api/analyze (XSS, boundaries, error codes)
```

---

## 2. Approved Package Specification

> **Notice:** These packages are approved in principle only. **No packages are installed at this planning stage.** Installation commands will be presented for explicit user confirmation prior to execution.

### Server Dependencies (`server/package.json`)

| Package | Type | Justification |
| :--- | :---: | :--- |
| `express` | Production | Minimal, robust, industry-standard HTTP server framework for ES modules. |
| `cors` | Production | Strict CORS middleware to restrict API access exclusively to `CLIENT_ORIGIN`. |
| `helmet` | Production | Enforces standard secure HTTP headers (CSP, HSTS, frameguard, no-sniff). |
| `express-rate-limit` | Production | Protects backend from denial-of-service and brute force (30 req/min per IP). |
| `dotenv` | Production | Loads runtime environment variables safely from `.env`. |
| `vitest` | Development | Modern, ultra-fast test runner with native ES module support and zero config. |
| `supertest` | Development | Enables robust HTTP integration tests without needing to start a live socket server. |

### Client Dependencies (`client/package.json`)

| Package | Type | Justification |
| :--- | :---: | :--- |
| `react` | Production | Core UI component model. |
| `react-dom` | Production | DOM renderer for React. |
| `vite` | Development | Lightning-fast build tool and local dev server with HMR. |
| `@vitejs/plugin-react` | Development | Official Babel/SWC React plugin for Vite. |
| `tailwindcss` | Development | Utility CSS framework providing design tokens matching Stitch exports. |
| `@tailwindcss/vite` | Development | Official Vite integration for Tailwind CSS v4. |
| `lucide-react` | Production *(optional)* | Clean SVG icons (shield, alert, check, external-link); only if required. |

*Self-contained utilities:*
- No string validation libraries (e.g. `zod`/`joi`): ~10 lines of vanilla JavaScript handle input validation cleanly.
- No Levenshtein edit-distance library: a compact 15-line Levenshtein implementation in `urlCheck.js` avoids unnecessary third-party bloat.

---

## 3. Recommended Build Order

```text
Phase 1: Backend Foundation & API Stub
  └── server/index.js (Express, helmet, strict CORS, rate-limit)
  └── server/routes/analyze.js (Validation: string, trim, non-empty, max 2000 chars, 10kb body)
  └── Basic smoke verification via PowerShell Invoke-RestMethod

Phase 2: Core Detection Engine
  └── server/detection/normalize.js (Unicode NFC, lowercase, index preservation)
  └── server/detection/rules.js (8+2 rules, regex patterns with spelling variants)
  └── Sentence-level negation guard logic (prevents false positives on genuine bank alerts)
  └── server/detection/urlCheck.js (Offline checks: shorteners, TLDs, lookalikes, Levenshtein, homoglyphs)
  └── server/detection/aggregate.js (Rule weights, risky URL addition, category assignment)
  └── server/detection/explain.js + data/templates.js (Multilingual explanations)

Phase 3: Automated Backend Testing
  └── server/tests/rules.test.js & api.test.js
  └── Test Suite: Scam KYC detection, Genuine bank alert with negation guard, XSS payload safety, length boundary check

Phase 4: Client Scaffolding & Design System
  └── Initialize client/ with Vite, React, and Tailwind
  └── Configure font family (Noto Sans + Noto Sans Devanagari) and Stitch color tokens
  └── Setup client/.env (VITE_API_URL)

Phase 5: Client Components & Result Views
  └── Screen 1: Header, MessageInput (2000 char counter), SampleButtons, Privacy line
  └── Screen 2: RiskBanner, HighlightedText (safe span splitting with <mark>), ReasonCards, EvidenceLedger, SafetyActions, ReportCard
  └── Screen 2b: Genuine result variant ("No known red flags found", green styling, disclaimer)
  └── Wire LanguageToggle for instant client-side switching (EN / Hindi / Hinglish)

Phase 6: Validation Screen & Documentation
  └── Screen 3: How Satark Works & Validation page
  └── Connect validation tab to empirical metrics from eval/

Phase 7: Security Audit & Quality Checks
  └── Run Section 8 Security Checklist: XSS test, 429 rate limit test, strict CORS test, verify zero console logging of user messages
  └── Ensure "No known red flags found" and disclaimers are uniformly present
```

---

## 4. Risk Analysis and Mitigation Strategies

| Risk | Impact | Probability | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Highlight Index Drift** | High | Medium | Normalization must never modify character lengths (no strip spaces, no replace). Use Unicode NFC and lowercase on a matching copy while indexing against the original text. |
| **ReDoS Vulnerability** | High | Low | Enforce strict 2,000 character input ceiling before running regex. Avoid nested unbounded quantifiers (`(a+)+`) in all pattern definitions. |
| **Accidental Raw Message Logging** | Critical | Low | Zero console logging of `req.body.text`. Enforce rule in `GEMINI.md` and verify during code review before every turn. |
| **False Positives on Bank Alerts** | High | Medium | Enforce sentence-level negation guards (`do not share`, `never share`). Test regularly against genuine banking SMS samples in `eval/dev_set.csv`. |
| **Stitch Design Scripts & Untrusted Code** | Medium | Medium | Stitch HTML contains external CDNs and script tags. Treat Stitch files strictly as static visual mockups; never execute or copy raw scripts into React. |
| **Missing Templates for Extra Rules** | Low | High | `LOAN_FEE` and `UPI_COLLECT` lack explicit templates in PDF Section 6.5. Logged as an open question to be resolved with user-approved template strings. |
| **Offline Demonstration Contingency** | Medium | Medium | All scam detection and URL reputation checks run completely offline and locally without external API dependencies. If internet fails, application functions 100% locally. |

