# Satark — Rules Specification (Sections 5 & 6)

> Source of Truth: `Satark_Finale_Prep_Kit.pdf` (Sections 5 and 6). Preserved exactly without invention.

---

## 5. Architecture, Folders and API Contract

### Folder Structure

```text
satark/
  README.md
  .gitignore
  .env.example
  client/ (React + Vite + Tailwind)
    src/
      App.jsx
      components/
        MessageInput
        SampleButtons
        LanguageToggle
        RiskBanner
        HighlightedText
        ReasonCards
        EvidenceLedger
        SafetyActions
        ReportCard
        ValidationPage
      lib/
        api.js (fetch wrapper)
  server/ (Node + Express)
    index.js (app, helmet, cors, rate limit, json limit)
    routes/
      analyze.js
    detection/
      normalize.js
      rules.js
      urlCheck.js
      aggregate.js
      explain.js
    data/
      templates.js
      brands.js
      safe_phrases.js
    tests/
      rules.test.js
      api.test.js
  eval/
    test_set.csv
    dev_set.csv
    run_eval.js (rules metrics)
    baseline.py (TF-IDF + LogisticRegression)
    results.md
```

---

### API Contract: `POST /api/analyze`

#### Request Body
```json
{
  "text": "string (1-2000 chars)",
  "url": "string (optional)",
  "lang": "'en' | 'hi' | 'hinglish' (optional)"
}
```

#### Response Body
```json
{
  "category": "Suspicious | Caution | No known red flags found",
  "score": 8,
  "detectedScript": "roman | devanagari | mixed",
  "indicators": [
    {
      "ruleId": "OTP_REQUEST",
      "start": 42,
      "end": 55,
      "text": "OTP bhejein"
    }
  ],
  "ledger": [
    {
      "check": "Rule: KYC lure",
      "status": "triggered"
    },
    {
      "check": "URL reputation",
      "status": "unavailable"
    },
    {
      "check": "Classifier",
      "status": "not_used"
    }
  ],
  "urlEvidence": [
    {
      "url": "...",
      "status": "checked",
      "flags": ["suspicious_tld"]
    }
  ],
  "explanation": {
    "en": ["..."],
    "hi": [],
    "hinglish": ["..."]
  },
  "actions": [
    "Never share an OTP",
    "..."
  ],
  "officialLinks": [
    "https://cybercrime.gov.in",
    "https://sancharsaathi.gov.in/sfc"
  ],
  "disclaimer": "Red-flag guidance, not a guarantee of safety."
}
```

#### Errors
- `400`: invalid / empty / too long text
- `429`: rate limit exceeded
- `500`: generic message, never a stack trace

#### Index Guidance
Highlight start/end positions belong to the original text. In normalization, do not perform changes that alter text length (such as removing spaces), otherwise highlight positions will shift. Normalization must be done on a matching copy or be length-preserving (Unicode NFC, lowercase).

---

## 6. Detection Design

### 6.1 Rules (8 Categories + 2 Extra)

Each rule contains: `id`, `weight`, `patterns` (English, Hinglish, Hindi Devanagari), optional safe/negation patterns, and template.
Patterns are lists of phrases with spelling variants.

| Rule ID | Wt | Hinglish / English Phrases (with variants) | Hindi (Devanagari) Patterns |
| :--- | :---: | :--- | :--- |
| `OTP_REQUEST` | 3 | otp bhejein / bhejiye / bhej do / share karein / batayein / batao, apna otp, share your otp, send otp, pin bhejein, cvv batayein, card number share | *TODO: pending native speaker verification* |
| `URGENCY` | 1 | turant, jaldi, abhi ke abhi, aaj hi, 24 ghante mein, aakhri tarikh aaj, immediately, urgent, within 2 hours, last chance, act now | *TODO: pending native speaker verification* |
| `KYC_LURE` | 2 | kyc update / expire / pending / band, pan card update, aadhaar link, account freeze hoga, kyc verification required | *TODO: pending native speaker verification* |
| `FEAR` | 2 | account band ho jayega, block, legal action, arrest, police case, FIR, sim band, digital arrest, penalty lagega | *TODO: pending native speaker verification* |
| `FAKE_REWARD` | 2 | lottery, jeet gaye, prize, cashback, reward points expire, gift voucher, KBC, congratulations you won | *TODO: pending native speaker verification* |
| `JOB_FEE` | 3 | registration fee, joining fee, security deposit (requires payment verb `pay/deposit/jama karein` or job context within sentence), work from home, part time job, daily earning, data entry job, pehle paise bhejein. Guarded by completed-credit phrases. | *TODO: pending native speaker verification* |
| `IMPERSONATION` | 2 | RBI, CBI, customs, TRAI, income tax department, bank manager, courier company, bijli vibhag, police officer bol raha hu, security dept/department, cyber crime cell/branch/desk, customs clearance desk. Configured context-only via `IMPERSONATION_CONTEXT_ONLY = true` (adds score only if accompanied by another non-context rule or risky URL). | *TODO: pending native speaker verification* |
| `DECEPTIVE_LINK` | 3 or 4/URL | Comes from URL checks (section 6.3), not regex | *N/A (derived from URL)* |
| `LOAN_FEE` *(extra)* | 2 | pre-approved loan, processing fee advance, loan turant approve, no documents loan | *TODO: pending native speaker verification* |
| `UPI_COLLECT` *(extra)* | 3 | collect request accept karein, paise receive karne ke liye PIN daalein, refund ke liye UPI PIN, QR scan karke paise pao | *TODO: pending native speaker verification* |
| `SENSITIVE_INFO_REQUEST` *(tuning)* | 3 | reply with/send/share sim number, aadhaar, pan card number, debit card number (SVO & SOV). Sentence-level negation guards applied for Aadhaar/PAN advisories. | *TODO: pending native speaker verification* |
| `ADVANCE_FEE` *(tuning)* | 3 | Precondition payment demand + fee vocabulary (customs duty, handling, documentation, stamp, transit insurance, clearance, file processing, agreement fee, gate pass, tariff) required before delivery, release, or disbursal. Guarded by completed debit/credit phrases. | *TODO: pending native speaker verification* |
| `UNSOLICITED_REFUND` *(tuning)* | 2 | Strictly within-sentence pair: (benefit lure: refund, overpayment, excess amount/tds, subsidy, installment, voucher, reimbursement, rebate, extra money, mistakenly transferred) + (user action: submit, verify, update, confirm bank/account details/profile, claim, return, send back). Guarded by completed-credit phrases. | *TODO: pending native speaker verification* |

*Note on Weights:* Tuned against `dev_set.csv` in Step 8 (see `docs/tuning_log.md`).
*Note on Hindi Patterns:* Preserved as TODO until verified by a native Hindi speaker in Step 9 per project instructions.

---

### 6.2 False-Positive Prevention Guards

#### 1. Sentence-Level Negation Guards (`NEGATION_GUARD_PHRASES`)
Genuine bank and telecom SMS messages frequently contain warnings advising users not to share OTPs, PINs, passwords, Aadhaar, PAN, or card credentials.
If a sentence contains a negation phrase, `OTP_REQUEST` and `SENSITIVE_INFO_REQUEST` indicators within that sentence span are skipped.
- **English Phrases:** `never share`, `do not share`, `don't share`, `dont share`, `never disclose`, `do not disclose`, `will never ask for`, `never ask for`, `never requests`, `will never request`, `never solicit`, `not share with anyone`.
- **Hinglish Phrases:** `kisi ke saath share na karein`, `kisi ko na batayein`, `kisi ko mat batayein`, `share na karein`, `kabhi nahi maangta`, `bank kabhi otp nahi maangta`, `otp share karna surakshit nahi`.
- **Application Scope:** Sentence-level ONLY (`[.!?\n\r]`), never message-level. An adversarial message with a disclaimer in Sentence 1 and a credential solicitation in Sentence 2 remains correctly flagged on Sentence 2.

#### 2. Completed Credit Guards (`COMPLETED_CREDIT_GUARD_PHRASES`)
Genuine refund, subsidy, or deposit credit confirmations (e.g. IRCTC refunds, LPG subsidies, utility security deposit credits) must not trigger `UNSOLICITED_REFUND` or `JOB_FEE`.
- **Phrases:** `has been credited`, `has been refunded`, `has been processed`, `has been transferred`, `will reflect in your account`, `credited to your`, `credited in your`, `credit ho gaya`, `transferred to your`, `refund credited`.

#### 3. Completed Debit/Credit Guards (`COMPLETED_DEBIT_CREDIT_GUARD_PHRASES`)
Routine account maintenance debits and downloadable invoice notices must not trigger `ADVANCE_FEE`.
- **Phrases:** `debited`, `deducted`, `credited`, `generated`, `available for download`, `ready for download`, `maintenance charge`, `annual fee`, `maintenance fee`.

#### 4. Contextual Branch Visit Guard (`suppressKycBranchReminders`)
Legitimate bank advisories requesting physical branch visits for KYC refresh are suppressed from `KYC_LURE` if the message contains 0 links, 0 credential requests, and explicitly instructs visiting a physical branch.

---

### 6.3 URL Checks (Local & Offline-First)

| Check | Flag | Description & Examples |
| :--- | :--- | :--- |
| URL shortener | `url_shortener` | bit.ly, tinyurl.com, cutt.ly, rb.gy |
| Suspicious TLD | `suspicious_tld` | .xyz, .top, .click, .shop, .loan, .icu (weak signal; not sufficient alone) |
| IP address host | `ip_address` | http://192.168.x.x/... |
| Many hyphens / long subdomains | `many_hyphens` | e.g. `sbi-kyc-update-now.example.xyz` |
| Brand lookalike | `brand_lookalike` | Host contains sbi/hdfc/icici/paytm/rbi/npci but is not on official domain |
| Edit distance (Levenshtein) | `typosquat` | 1-2 character distance (e.g., 'hdfcc', 'paytrn') |
| Character substitution | `homoglyph` | 0 ↔ o, 1 ↔ l, rn ↔ m |
| Punycode / '@' in URL | `punycode` / `at_sign` | `xn--` domains, `user@host` deceptive tricks |
| HTTP (no HTTPS) | `no_https` | Weak signal, used only as supporting evidence |

#### Official Domains Whitelist (`server/data/brands.js`)
- `sbi.co.in`
- `onlinesbi.sbi`
- `hdfcbank.com`
- `icicibank.com`
- `paytm.com`
- `rbi.org.in`
- `npci.org.in`
- `incometax.gov.in`
- `uidai.gov.in`

#### Operational Constraints on Evidence
- If any URL check fails or cannot execute: status is marked `"unavailable"`, NEVER `"safe"`.
- External Safe Browsing lookup is disabled by standing rule; URL reputation remains `"unavailable"`.

---

### 6.4 Scoring Algorithm

| Step | Rule |
| :--- | :--- |
| **Count** | Each distinct rule is counted once (even if OTP is mentioned 3 times, weight = 3) |
| **Add** | Sum of triggered rule weights + URL risk score (single strong flag = +3; $\ge 2$ independent strong flags = +4; capped at +6 total URL score) |
| **Category** | `0`: **"No known red flags found"**<br>`1 - 3`: **"Caution"**<br>`4+`: **"Suspicious"** |
| **Special Condition** | `OTP_REQUEST` + any other signal = automatically **"Suspicious"** |
| **Wording Mandate** | Never output "100% safe". Always use: **"No known red flags found"** + mandatory disclaimer. |

---

### 6.5 Explanation Templates

Templates are single-sentence, concise explanations in plain language. LLM is not used.

| Rule ID | English (`en`) | Hinglish (`hinglish`) | Hindi (`hi`) |
| :--- | :--- | :--- | :--- |
| `OTP_REQUEST` | The message asks you to share an OTP. Banks never ask for it. | Is message mein OTP maanga ja raha hai. Bank kabhi OTP nahi maangta. | *TODO* |
| `SENSITIVE_INFO_REQUEST` | The message asks you to send sensitive personal credentials (like SIM number or Aadhaar). Never send identity details over SMS or chat. | Is message mein SIM number ya Aadhaar jaisi sensitive details maangi ja rahi hain. Aisi details SMS ya chat par kabhi na bhejein. | *TODO* |
| `URGENCY` | It pushes you to act immediately. | Ye aapko turant action lene ke liye daba raha hai. | *TODO* |
| `KYC_LURE` | It uses a KYC expiry threat, a common scam pretext. | Ye KYC expire hone ka darr dikha raha hai, jo common scam trick hai. | *TODO* |
| `FEAR` | It threatens account blocking or legal action. | Ye account band hone ya legal action ki dhamki de raha hai. | *TODO* |
| `FAKE_REWARD` | It promises a prize or reward you did not ask for. | Ye bina maange inaam ya reward ka lalach de raha hai. | *TODO* |
| `JOB_FEE` | It asks for money upfront for a job. | Ye job ke liye pehle paise maang raha hai. Asli job mein aisa nahi hota. | *TODO* |
| `IMPERSONATION` | It pretends to be an official authority. | Ye kisi sarkari/bank adhikari ban kar baat kar raha hai. | *TODO* |
| `DECEPTIVE_LINK` | The link looks suspicious (see evidence). | Link shak wala lag raha hai (evidence dekhein). | *TODO* |
| `LOAN_FEE` *(extra)* | It offers an instant or pre-approved loan requiring advance processing fees. | Ye bina documents turant loan ka lalach dekar advance processing fee maang raha hai. | *TODO* |
| `UPI_COLLECT` *(extra)* | It tricks you into entering a UPI PIN to receive money or accept a collect request. | Paise paane ke naam par UPI PIN daalne ya collect request accept karne ko bol raha hai. Paise lene ke liye PIN nahi lagta. | *TODO* |
| `ADVANCE_FEE` *(tuning)* | It demands advance fees or taxes to release a loan, courier package, or customs shipment. | Ye parcel, loan ya customs release karane ke liye advance paise ya tax maang raha hai. | *TODO* |
| `UNSOLICITED_REFUND` *(tuning)* | It offers an unexpected refund or subsidy requiring you to submit bank details or claim funds. | Ye bina maange refund ya subsidy ka lalach dekar bank details verify karne ya claim karne ko bol raha hai. | *TODO* |

---

### Safety Actions (Fixed Output)

1. Never share an OTP, PIN or CVV with anyone.
2. Do not click the link. Open your bank's official app/website yourself.
3. Money lost? Call 1930 and report at cybercrime.gov.in.
4. Suspicious message/number? Report at sancharsaathi.gov.in/sfc (Chakshu).

---

## Open Questions Identified in Section 5 & 6

1. **Missing Templates for Extra Rules:**
   Section 6.1 defines 10 rules including `LOAN_FEE` and `UPI_COLLECT`. However, Section 6.5's template table lists only the 8 base rules (`OTP_REQUEST`, `URGENCY`, `KYC_LURE`, `FEAR`, `FAKE_REWARD`, `JOB_FEE`, `IMPERSONATION`, `DECEPTIVE_LINK`). Explanation templates for `LOAN_FEE` and `UPI_COLLECT` are absent from the PDF and must be approved before implementation.
2. **Character Limit Inconsistency:**
   Section 5 specifies `text: string (1-2000 chars)` in the API contract, and Section 8 specifies `max 2000 chars`. However, the Stitch UI Screen 1 (`screen1_analyzer.html`) has `maxlength="1000"` and a counter showing `0 / 1000`. The API must handle up to 2000 characters as specified in Section 5 and 8, while the UI character counter should be aligned to 2000.

