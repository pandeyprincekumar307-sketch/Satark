> **Note:** If any diagram below renders as plain text or code, please open this README in a Markdown viewer or editor that supports Mermaid diagram rendering.

# Satark (सतर्क) — Explainable Civic Scam Detection

Satark is a local, explainable scam detection system designed to help people in India evaluate deceptive SMS alerts, WhatsApp forwards, and banking communications. Instead of returning an opaque number or an unverified black-box label, Satark parses message text in memory through deterministic linguistic heuristics, highlighting exact manipulative phrases and presenting an auditable forensic evidence ledger.

---

## 1. Title, Summary & Table of Contents

*Hinglish mein: Satark ek explainable scam message checker hai jo suspicious SMS aur messages ke red flags saaf-saaf samjhata hai.*

Satark (सतर्क, meaning "vigilant" or "alert") is a civic defense utility that inspects suspect communications for common fraud vectors prevalent in India, such as fake electricity disconnection threats, imposter banking advisories, predatory loan lures, and credential theft traps. Satark runs entirely in local memory, makes zero outbound network calls, and stores no user messages.

### Table of Contents
1. [Title, Summary & Table of Contents](#1-title-summary-table-of-contents)
2. [What Satark Is and What Problem It Solves](#2-what-satark-is-and-what-problem-it-solves)
3. [The Three Verdicts: Suspicious, Caution, No Known Red Flags Found](#3-the-three-verdicts-suspicious-caution-no-known-red-flags-found)
4. [Features and Scope Boundaries](#4-features-and-scope-boundaries)
5. [The Screens: Analyzer, Results, and How It Works](#5-the-screens-analyzer-results-and-how-it-works)
6. [How It Works End to End](#6-how-it-works-end-to-end)
7. [The Detection Engine in Detail](#7-the-detection-engine-in-detail)
8. [Three Worked Examples with Real Engine Output](#8-three-worked-examples-with-real-engine-output)
9. [API Reference](#9-api-reference)
10. [The Frontend Architecture](#10-the-frontend-architecture)
11. [Security and Privacy](#11-security-and-privacy)
12. [Evaluation & Methodology](#12-evaluation-methodology)
13. [Automated Test Suites](#13-automated-test-suites)
14. [Project Structure](#14-project-structure)
15. [Setup and Execution](#15-setup-and-execution)
16. [Operational Troubleshooting](#16-operational-troubleshooting)
17. [Known Limitations and Roadmap](#17-known-limitations-and-roadmap)
18. [Documentation Map](#18-documentation-map)
19. [Prior Art, Honestly](#19-prior-art-honestly)
20. [Glossary and Frequently Asked Questions](#20-glossary-and-frequently-asked-questions)
21. [Credits](#21-credits)

### Run both services

From the project root, install each service's dependencies once:

```powershell
npm --prefix server ci
npm --prefix client ci
```

Start the client and API together with `npm run dev` (or `npm start`). Open
http://localhost:5173; the API defaults to http://127.0.0.1:8000. Stop both
services with Ctrl+C. Stop any separately running copies before using this command.
No `.env` file is required for the default local setup. Existing `.env` overrides
still apply; the client API URL must match the server port.

Run all automated checks with `npm test` and generate the production client with
`npm run build`. The UI tests include real HTTP calls to an isolated Express server.
Sample findings are labeled as previews and cannot be exported as live dossiers.
Live scores are heuristic points, not probabilities. Hover and entrance animations
respect the operating system's reduced-motion preference.

---

## 2. What Satark Is and What Problem It Solves

*Hinglish mein: Ye tool aam nagrikon ke liye hai taaki wo scam SMS ke jhanse mein na aayen, aur ye message ko kahi store ya share nahi karta.*

Every day, millions of citizens receive deceptive SMS messages and messaging app alerts claiming that their bank account is suspended, electricity will be disconnected tonight, or they have won an unrequested cash rebate. When frightened or hurried, citizens often comply with requests to enter their UPI PIN, install malicious APKs, or share an OTP.

Existing commercial filters either silently block messages without explanation or output an unexplained confidence score. Satark solves this problem by providing **verbatim transparency**:
- **Who uses it:** Any person who receives an unexpected SMS, WhatsApp alert, or payment link and wants to know if it exhibits manipulative red flags before taking action.
- **What it does:** It highlights the exact words causing concern (such as "account block", "turant", or "share OTP"), explains why those words are risky in plain language (English, Hindi, and Hinglish), evaluates URL safety offline, and provides immediate guidance (calling 1930, reporting on Chakshu).
- **What it does NOT do:** Satark does not block incoming SMS on the device, does not read personal inboxes automatically, does not dial telephone numbers, does not execute financial transactions, and does not forward any user text to third-party cloud servers.

---

## 3. The Three Verdicts: Suspicious, Caution, No Known Red Flags Found

*Hinglish mein: Satark teen tarah ke natije deta hai — Red (Suspicious), Amber (Caution), aur Green (No known red flags found).*

Every evaluated message is assigned one of three clear categories based on aggregate heuristic risk points:

| Verdict | Visual Colour | Risk Threshold | Meaning | Recommended Action |
| :--- | :--- | :--- | :--- | :--- |
| **Suspicious** | Red / Rose (`#FFDAD6`) | Score ≥ 4, or OTP Request + another signal | Multiple severe fraud indicators identified (e.g., threat of arrest, immediate service cutoff, deceptive link, or credential demand). High likelihood of fraud. | Do not click links, do not dial phone numbers in the message, do not share credentials. Report immediately on 1930 and Chakshu. |
| **Caution** | Amber (`#FDF6E2`) | Score 1 to 3 | Borderline urgency or single isolated signal detected (e.g., a reminder urging fast action, or a standalone unfamiliar link). | Verify directly by opening your official banking application or utility portal yourself. Do not use contact links provided inside the message. |
| **No known red flags found** | Green / Teal (`#E8F5F1`) | Score = 0 | The text exhibits standard institutional advisory structures and contains zero known manipulative keywords or credential harvesting patterns. | Proceed with ordinary care. Verify through official customer service channels if unexpected. |

### Why "No Known Red Flags Found" Is Never a Guarantee
Satark explicitly avoids claiming that any message is safe. We do not claim that any message is guaranteed safe from evasion. Attackers constantly create novel phrasing, homoglyphs, and zero-day lures that rule heuristics have not yet encountered. Therefore, an absence of detected red flags means only that no recognized threat patterns matched our current rules. Unavailable evidence is never treated as safe or negative.

---

## 4. Features and Scope Boundaries

*Hinglish mein: Satark local rules, exact highlights aur auditable ledger deta hai, par external API calls ya automatic blocking nahi karta.*

### Features
- **Local Rule Engine:** Fast in-memory heuristic analysis using 12 specialized threat categories.
- **Verbatim Offsets:** Exact character-level start and end coordinates highlighting manipulative phrases directly on the original message.
- **Sentence-Level Negation Guards:** Distinguishes between institutional safety warnings ("Do not share OTP") and fraudulent demands ("Share your OTP").
- **Offline URL Forensics:** Inspects domain attributes (suspicious TLDs, IP addresses, punycode, multiple hyphens, brand typosquatting) without external network lookups.
- **Auditable Evidence Ledger:** Displays a granular forensic checklist showing every check with statuses: `triggered`, `not_triggered`, `unavailable`, or `not_used`.
- **Immediate Civic Actions:** Surfaces official telephone helplines (1930) and reporting portals (cybercrime.gov.in and Chakshu).
- **Multi-Language Explanations:** The dashboard UI and rule-based explanations are available in English, Hindi, and Hinglish. Scam detection rules still have limited coverage for Devanagari input.
- **Direct Copy Forensic Report:** Generates a sanitized text summary suitable for forwarding to cybercrime helplines or family members.
- **Hardened Web Client:** Uses strict Content Security Policy (CSP), zero inline scripts, and sanitizes untrusted input before display.
- **Zero-Storage Privacy:** Analyzes messages strictly in volatile memory without database persistence or logging.

### Intentionally Not Included
- **No Cloud AI / External LLM:** Eliminates telemetry egress, network latency, unpredictable output drift, and recurring API costs.
- **No Outbound Network Lookups:** The backend server makes no outbound network requests; live URL reputation is labeled "unavailable".
- **No Direct App-to-SMS Sniffing:** Satark operates as an opt-in web analyzer rather than background spyware reading user SMS databases.
- **No Wildcard CORS:** Only configured exact client origins are permitted to communicate with the API.

---

## 5. The Screens: Analyzer, Results, and How It Works

*Hinglish mein: Satark ke do mukhya parde hain — Analyzer/Result screen aur How It Works validation screen.*

Satark consists of two primary screens rendered responsively across mobile and desktop devices. Visual documentation is maintained in `docs/screenshots/`.

### 1. Analyzer Screen (Input View)
- **Message Input Area:** A clean text box accepting up to 2,000 characters with live character counter (`client/src/components/MessageInput.jsx`).
- **Optional URL Field:** An auxiliary input accepting standalone links up to 2,048 characters.
- **Sample Message Buttons:** Three quick-fill sample buttons (`client/src/components/SampleButtons.jsx`):
  1. *KYC scam* (triggers Suspicious red verdict)
  2. *Job-fee scam* (triggers Suspicious / Caution red flag)
  3. *Genuine bank alert* (triggers No known red flags found green verdict)
- **Submit Button:** Executes the analysis with loading spinner and double-click protection.

### 2. Result Screen (Post-Analysis View)
When analysis finishes, the UI transitions to display forensic findings:
- **Risk Banner:** A prominent status card displaying category, score badge, and high-level advisory (`client/src/components/RiskBanner.jsx`). Rendered in red for Suspicious, amber for Caution, or teal for No known red flags found.
- **Highlighted Message View:** Displays the submitted message with exact flagged phrases wrapped in `<mark>` elements (`client/src/components/HighlightedText.jsx`). URLs are rendered strictly as unclickable plain text to prevent accidental tap navigation.
- **Reason Cards:** Expandable explanatory cards detailing the psychological coercion, threat, or pretext detected (`client/src/components/ReasonCards.jsx`).
- **Forensic Evidence Ledger:** A systematic table listing every check evaluated (`client/src/components/EvidenceLedger.jsx`). Each entry carries one of four statuses:
  - `triggered`: A rule or URL flag matched suspect text.
  - `not_triggered`: The rule was evaluated and found clear.
  - `unavailable`: External lookup was not performed by project design (e.g., live URL reputation).
  - `not_used`: An architectural module not active in the current scan (e.g., ML Classifier).
- **Recommended Safety Actions:** Actionable checklist advising users on freezing accounts, verifying through official apps, or calling 1930 (`client/src/components/SafetyActions.jsx`).
- **Report Card Export:** One-click button that formats the forensic ledger into plain text and copies it to clipboard (`client/src/components/ReportCard.jsx`).
- **Language Switcher:** Sticky toggle in the header allowing users to view explanations in English, Hinglish, or Hindi (`client/src/components/LanguageToggle.jsx`).
- **Standing Footer:** Contains team credits ("Team: Lucky Gupta, Aaditya Prajapati, Prince Kumar Pandey"), project name, and the standing disclaimer: *"Red-flag guidance, not a guarantee of safety. Unavailable evidence is never treated as safe or negative."*

### 3. How It Works / Validation Screen
Accessible via the "How It Works" header link, this screen presents technical documentation and validation metrics (`client/src/components/ValidationPage.jsx`):
- **Architecture Overview:** Visual representation of the 7-stage deterministic pipeline.
- **Benchmark Metrics:** Empirical contingency tables (True Positives, False Positives, True Negatives, False Negatives, Precision, Recall, False Warning Rate) across the Dev, Probe, and Test sets under both STRICT and LOOSE definitions.
- **Scientific Provenance:** Complete transparency detailing the single unmanipulated frozen test run.
- **Known Limitations:** Honest disclosure of areas where keyword heuristics need ongoing development.
- **Screenshots Reference:** Static UI snapshots of this screen are captured in `docs/screenshots/validation_screen_desktop.png` and `docs/screenshots/validation_screen_mobile_375.png`.

---

## 6. How It Works End to End

*Hinglish mein: Message browser se server par jata hai, 7 steps mein analyse hota hai, aur bina store kiye response wapas bhej diya jata hai.*

### 7-Stage Detection Architecture

```mermaid
flowchart TD
    A["Stage 1: Input Boundary Validation"] --> B["Stage 2: Length-Preserving NFC Normalization"]
    B --> C["Stage 3: Sentence Splitting & Negation Guards"]
    C --> D["Stage 4: Offline URL Heuristic Inspection"]
    D --> E["Stage 5: Context Suppressions & Score Aggregation"]
    E --> F["Stage 6: Multi-Language Explanation Assembly"]
    F --> G["Stage 7: Output Sanitization & Public Response"]
```

The flowchart above illustrates the 7 linear execution stages through which every message passes inside `server/detection/analyzeMessage.js`. Input text is bounded and validated, normalized without shifting character offsets, split into sentences to isolate negation guards, and cross-referenced against local URL heuristics. Results are scored into three tiers and formatted with localized explanations before being returned to the client.

### Request Sequence Diagram

```mermaid
sequenceDiagram
    participant User as "User Browser"
    participant Express as "Express Server (app.js)"
    participant Engine as "Detection Engine (analyzeMessage.js)"
    participant Client as "Client Parser (api.js)"

    User->>Express: "POST /api/analyze with { text, url, lang }"
    Note over Express: "Check Content-Type, Body Limit, CORS & Rate Limit"
    Express->>Engine: "Execute pure in-memory analysis"
    Note over Engine: "Match 12 rules, check URLs, compute score & ledger"
    Engine-->>Express: "Return forensic JSON result"
    Express-->>User: "HTTP 200 with Cache-Control: no-store"
    Note over User: "Zero-Trust Validation (validateResult)"
    User->>Client: "Render RiskBanner, HighlightedText & Ledger"
```

The sequence diagram above depicts the lifecycle of a single inspection request. The client browser transmits JSON data over HTTP to the Express backend, where security middleware verifies CORS headers, request size limits, and rate thresholds. The detection engine processes the message in volatile RAM without disk writes or outbound calls, returning a complete forensic record that the client validates before rendering.

---

## 7. The Detection Engine in Detail

*Hinglish mein: Rule engine har sentence ko alag se dekhta hai, safe words ko pehchanta hai, aur points jod kar final faisla leta hai.*

### Normalisation & Length Preservation
In `server/detection/normalize.js`, incoming strings are normalized using Unicode Normalization Form C (NFC). The normalization function includes a strict invariant guard: if NFC normalization would alter string character length, the original text is preserved unchanged. 

**Why length preservation is essential:** The detection engine calculates character indices `[start, end]` for every flagged keyword. If whitespace were trimmed or characters stripped, the character indices would drift, causing UI highlight boxes to appear over unrelated words.

### Sentence Splitting
Messages frequently combine legitimate notifications with instructions. In `server/detection/rules.js`, text is segmented using sentence boundaries `[^.!?\n\r]+[.!?\n\r]*`. This guarantees that a safety advisory in Sentence A does not accidentally suppress genuine fraud patterns in Sentence B.

### The 12 Detection Rules
The engine exports 12 threat rules in `RULE_DEFINITIONS` (`server/detection/rules.js`):

| Rule ID | Weight | What It Catches (Plain Words) | Invented Example Phrases | Guard Conditions |
| :--- | :---: | :--- | :--- | :--- |
| `OTP_REQUEST` | 3 | Demands OTP, PIN, CVV, or secret security codes | "apna otp share karein", "send your otp immediately", "pin batayein" | Negation guard (suppressed if sentence contains "do not share", "never share", etc.) |
| `SENSITIVE_INFO_REQUEST` | 3 | Solicits sensitive identity credentials like Aadhaar, PAN, SIM, or card numbers | "reply with sim number", "send aadhaar last 4 digits", "pan card number bhejiye" | Negation guard (suppressed if sentence contains negative safety advice) |
| `URGENCY` | 1 | Artificial pressure, deadlines, or rapid action coercive words | "turant", "abhi ke abhi", "within 2 hours", "last chance" | None (single urgency yields score 1 = Caution) |
| `KYC_LURE` | 2 | Threats of account suspension due to expired or incomplete KYC | "kyc update pending", "pan card update", "aadhaar link", "account freeze hoga" | Suppressed if message is a genuine branch advisory without URLs or credential requests |
| `FEAR` | 2 | Intimidation involving account blocks, service cuts, police, or legal arrest | "account band ho jayega", "power cut tonight", "sim block", "police case" | None |
| `FAKE_REWARD` | 2 | Unsolicited lotteries, cashback claims, vouchers, or prizes | "jeet gaye", "congratulations you won", "cashback claim", "reward points expire" | None |
| `JOB_FEE` | 3 | Work-from-home tasks requiring upfront deposit or registration charges | "registration fee Rs 499", "joining fee bhejein", "daily earning Rs 4500 pehle paise bhejein" | Suppressed if sentence matches completed salary credit pattern |
| `IMPERSONATION` | 2 | Pretexting as regulatory, law enforcement, or institutional authorities | "rbi", "cbi", "customs clearance desk", "bijli vibhag", "police officer" | Context-only signal: suppressed if isolated without other rules or risky URLs |
| `LOAN_FEE` | 2 | Instant pre-approved loan requiring advance processing fees | "pre-approved loan processing fee advance", "loan turant approve", "no documents loan" | None |
| `UPI_COLLECT` | 3 | Tricks instructing user to enter UPI PIN or accept collect requests to receive funds | "paise receive karne ke liye pin daalein", "collect request accept karein", "qr scan karke paise pao" | None |
| `ADVANCE_FEE` | 3 | Demands advance fees, stamp duty, or clearance charges to release packages or loans | "pay clearance fee to release", "customs duty jama karein to dispatch", "documentation charge before disbursal" | Suppressed if sentence describes already completed debit or maintenance fee |
| `UNSOLICITED_REFUND` | 2 | Unexpected refund or mistaken credit requiring bank verification or return | "excess amount refund submit your bank account", "galti se sent wapas karein", "subsidy claim karein" | Suppressed if sentence describes an institutional completed credit |

### Negation Guards & Sentence Isolation
Genuine bank SMS messages regularly mention OTPs to warn users: *"Do not share your OTP with anyone."* If a detector searched only for the keyword "OTP", genuine bank alerts would trigger false alarms. 
Satark checks negation phrases from `server/data/safe_phrases.js` (e.g., "do not share", "never share", "kisi ko na batayein", "bank kabhi nahi maangta") strictly inside the sentence where the credential term occurs. A scammer writing *"We credited your reward. Share your OTP now."* will be flagged because the demand is in an un-negated sentence.

### Completed-Credit & Branch-Reminder Guards
1. **Completed-Credit Guard:** Genuine transactional receipts containing words like "credited to your account", "has been refunded", or "annual maintenance fee debited" are protected from triggering `UNSOLICITED_REFUND`, `JOB_FEE`, or `ADVANCE_FEE`.
2. **Branch-Reminder Guard (`suppressKycBranchReminders`):** Legitimate bank advisories requesting users to physically visit their local branch for regular KYC updates are suppressed provided:
   - The message contains zero URLs.
   - The message contains no OTP, PIN, or credential demands.
   - The message explicitly instructs a physical visit (e.g., "please visit branch", "branch me sampark karein").

### IMPERSONATION as Context-Only
The presence of words like "RBI" or "Bank Manager" is not inherently fraudulent. When `IMPERSONATION_CONTEXT_ONLY = true`, the `IMPERSONATION` rule (+2 points) is suppressed if it appears in complete isolation without another red-flag rule or a risky URL.

### Offline URL Checks
When URLs or domain names appear in the input, `server/detection/urlCheck.js` evaluates them offline:
- `no_https`: Scheme is unencrypted `http://`.
- `at_sign`: Contains `@`, often used to disguise actual destination hosts.
- `ip_address`: Uses a raw numeric IP (e.g., `192.168.1.1`) instead of a registered domain.
- `punycode`: Uses internationalized domain names (`xn--`) commonly used for homograph attacks.
- `url_shortener`: Uses redirectors like `bit.ly`, `tinyurl.com`, or `t.me` that hide final destinations.
- `suspicious_tld`: Uses high-abuse top-level domains like `.xyz`, `.top`, `.click`, `.loan`, `.icu`.
- `many_hyphens`: Contains two or more hyphens in the hostname (e.g., `sbi-kyc-update-portal.com`).
- `brand_lookalike`: Contains a recognized banking brand (from `server/data/brands.js`) on an unofficial domain.
- `typosquat`: Levenshtein distance of 1 or 2 from a monitored banking brand.
- `homoglyph`: Character substitutions (e.g., `0` for `o`, `1` for `l`, `rn` for `m`).
*Official domains whitelist:* Domains in `OFFICIAL_DOMAINS` (such as `sbi.co.in`, `hdfcbank.com`, `icicibank.com`, `incometax.gov.in`) are exempt from lookalike and typosquat flags.

### Scoring Decision Logic

```mermaid
flowchart TD
    Start["Begin Score Aggregation"] --> RuleSum["Sum Unique Triggered Rule Weights"]
    RuleSum --> URLCheck{"Are Suspicious URL Flags Present?"}
    URLCheck -- "No" --> BaseScore["Base Score = Rule Sum"]
    URLCheck -- "1 Cause" --> Add3["Add +3 Points (Capped at +6)"]
    URLCheck -- "2+ Causes" --> Add4["Add +4 Points (Capped at +6)"]
    Add3 --> BaseScore
    Add4 --> BaseScore
    BaseScore --> OTPCheck{"OTP_REQUEST Triggered AND Another Signal Present?"}
    OTPCheck -- "Yes" --> Suspicious["Verdict: Suspicious (Red)"]
    OTPCheck -- "No" --> ScoreCheck{"Total Score Value"}
    ScoreCheck -- "Score = 0" --> NoFlags["Verdict: No Known Red Flags Found (Green)"]
    ScoreCheck -- "Score 1 to 3" --> Caution["Verdict: Caution (Amber)"]
    ScoreCheck -- "Score >= 4" --> Suspicious
```

The flowchart above outlines the scoring decision rules executed by `aggregateResults` in `server/detection/aggregate.js`. Unique rule weights are summed, URL penalties are factored in, and a special safety override automatically escalates any OTP request paired with another threat signal directly to "Suspicious".

### Evidence Ledger & Statuses
The evidence ledger systematically audits each check:
- `triggered`: Evidence was present and exceeded threshold.
- `not_triggered`: Evaluated locally and found clean.
- `unavailable`: External lookup was not performed (offline design).
- `not_used`: Architecture component disabled or inactive in this scan mode.

### Forensic Principle: "Unavailable is Not Safe"
When live URL reputation is labeled `unavailable`, Satark does not award positive safety credit. Citizens are explicitly instructed that unverified links must not be assumed safe simply because a reputation database was not queried.

---

## 8. Three Worked Examples with Real Engine Output

*Hinglish mein: Yahan teen asali udharan hain jo Satark ke engine ne analyse kiye hain.*

The following three examples were executed directly against Satark's `analyzeMessage` engine. The outputs shown are verbatim JSON results.

### Example 1: High-Risk Banking Threat (Verdict: Suspicious)

**Input Message:**
```text
Dear customer, your bank account block ho jayega. Turant update karein aur apna OTP share karein: http://verify-secure-bank.xyz
```

**Verbatim Engine Output:**
```json
{
  "category": "Suspicious",
  "score": 9,
  "detectedScript": "roman",
  "indicators": [
    {
      "ruleId": "FEAR",
      "start": 25,
      "end": 38,
      "text": "account block"
    },
    {
      "ruleId": "URGENCY",
      "start": 50,
      "end": 56,
      "text": "Turant"
    },
    {
      "ruleId": "OTP_REQUEST",
      "start": 75,
      "end": 96,
      "text": "apna OTP share karein"
    }
  ],
  "ledger": [
    { "check": "Rule: Demands OTP, PIN, or CVV credentials", "status": "triggered" },
    { "check": "Rule: Requests sensitive identity credentials (SIM, Aadhaar, PAN, card numbers)", "status": "not_triggered" },
    { "check": "Rule: Artificial time pressure and coercive urgency markers", "status": "triggered" },
    { "check": "Rule: Threat of service cancellation or KYC expiration", "status": "not_triggered" },
    { "check": "Rule: Intimidation via account blocking, police, or legal threats", "status": "triggered" },
    { "check": "Rule: Unsolicited prize, lottery, or cashback claims", "status": "not_triggered" },
    { "check": "Rule: Advance fee work-from-home tasks or fake job deposits", "status": "not_triggered" },
    { "check": "Rule: Pretends to represent an official regulatory or law enforcement agency", "status": "not_triggered" },
    { "check": "Rule: Instant or pre-approved loan requiring advance processing charges", "status": "not_triggered" },
    { "check": "Rule: Tricks victim into approving collect requests or entering PIN to receive funds", "status": "not_triggered" },
    { "check": "Rule: Advance fee demands for courier, loan, customs, or document clearance", "status": "not_triggered" },
    { "check": "Rule: Unsolicited refund, subsidy, or mistaken credit lures requiring user action", "status": "not_triggered" },
    { "check": "URL heuristic analysis", "status": "triggered" },
    { "check": "URL reputation", "status": "unavailable" },
    { "check": "Classifier", "status": "not_used" }
  ],
  "urlEvidence": [
    {
      "url": "http://verify-secure-bank.xyz",
      "status": "checked",
      "flags": ["no_https", "suspicious_tld", "many_hyphens"]
    }
  ],
  "explanation": {
    "en": [
      "It threatens account blocking or legal action.",
      "It pushes you to act immediately.",
      "The message asks you to share an OTP. Banks never ask for it.",
      "The link looks suspicious (see evidence)."
    ],
    "hi": [],
    "hinglish": [
      "Ye account band hone ya legal action ki dhamki de raha hai.",
      "Ye aapko turant action lene ke liye daba raha hai.",
      "Is message mein OTP maanga ja raha hai. Bank kabhi OTP nahi maangta.",
      "Link shak wala lag raha hai (evidence dekhein)."
    ]
  },
  "actions": [
    "Never share an OTP, PIN or CVV with anyone.",
    "Do not click the link. Open your bank's official app/website yourself.",
    "Money lost? Call 1930 and report at cybercrime.gov.in.",
    "Suspicious message/number? Report at sancharsaathi.gov.in/sfc (Chakshu)."
  ],
  "officialLinks": [
    "https://cybercrime.gov.in",
    "https://sancharsaathi.gov.in/sfc"
  ],
  "disclaimer": "Red-flag guidance, not a guarantee of safety."
}
```

**Line-by-Line Breakdown:**
- `"category": "Suspicious"`: Overall risk tier is high.
- `"score": 9`: Computed as `FEAR` (weight 2) + `URGENCY` (weight 1) + `OTP_REQUEST` (weight 3) = 6 rule points. Plus 3 points for the suspicious URL (flagged for missing HTTPS, `.xyz` suspicious TLD, and multiple hyphens), totaling 9 points.
- `"indicators"`: Three exact character spans are extracted:
  - `account block` (index 25 to 38)
  - `Turant` (index 50 to 56)
  - `apna OTP share karein` (index 75 to 96)
- `"urlEvidence"`: The embedded link `http://verify-secure-bank.xyz` triggers three structural warnings.
- `"explanation"`: Four localized plain-language reason strings detailing each threat component.

```mermaid
flowchart TD
    M1["Message Text & Link"] --> R1["FEAR Rule: 'account block' (+2)"]
    M1 --> R2["URGENCY Rule: 'Turant' (+1)"]
    M1 --> R3["OTP_REQUEST Rule: 'apna OTP share karein' (+3)"]
    M1 --> U1["URL Check: no_https, .xyz, hyphens (+3)"]
    R1 --> Sum["Total Risk Score: 9"]
    R2 --> Sum
    R3 --> Sum
    U1 --> Sum
    Sum --> V1["Final Verdict: Suspicious (Red)"]
```

The flowchart above traces how the multiple red flags in Example 1 accumulate points across linguistic and URL checks, leading directly to a high-confidence Suspicious verdict.

---

### Example 2: Moderate Urgency Notification (Verdict: Caution)

**Input Message:**
```text
Electricity bill payment reminder: Please clear pending payment immediately to avoid late surcharge.
```

**Verbatim Engine Output:**
```json
{
  "category": "Caution",
  "score": 1,
  "detectedScript": "roman",
  "indicators": [
    {
      "ruleId": "URGENCY",
      "start": 64,
      "end": 75,
      "text": "immediately"
    }
  ],
  "ledger": [
    { "check": "Rule: Demands OTP, PIN, or CVV credentials", "status": "not_triggered" },
    { "check": "Rule: Requests sensitive identity credentials (SIM, Aadhaar, PAN, card numbers)", "status": "not_triggered" },
    { "check": "Rule: Artificial time pressure and coercive urgency markers", "status": "triggered" },
    { "check": "Rule: Threat of service cancellation or KYC expiration", "status": "not_triggered" },
    { "check": "Rule: Intimidation via account blocking, police, or legal threats", "status": "not_triggered" },
    { "check": "Rule: Unsolicited prize, lottery, or cashback claims", "status": "not_triggered" },
    { "check": "Rule: Advance fee work-from-home tasks or fake job deposits", "status": "not_triggered" },
    { "check": "Rule: Pretends to represent an official regulatory or law enforcement agency", "status": "not_triggered" },
    { "check": "Rule: Instant or pre-approved loan requiring advance processing charges", "status": "not_triggered" },
    { "check": "Rule: Tricks victim into approving collect requests or entering PIN to receive funds", "status": "not_triggered" },
    { "check": "Rule: Advance fee demands for courier, loan, customs, or document clearance", "status": "not_triggered" },
    { "check": "Rule: Unsolicited refund, subsidy, or mistaken credit lures requiring user action", "status": "not_triggered" },
    { "check": "URL reputation", "status": "unavailable" },
    { "check": "Classifier", "status": "not_used" }
  ],
  "urlEvidence": [],
  "explanation": {
    "en": ["It pushes you to act immediately."],
    "hi": [],
    "hinglish": ["Ye aapko turant action lene ke liye daba raha hai."]
  },
  "actions": [
    "Never share an OTP, PIN or CVV with anyone.",
    "Do not click the link. Open your bank's official app/website yourself.",
    "Money lost? Call 1930 and report at cybercrime.gov.in.",
    "Suspicious message/number? Report at sancharsaathi.gov.in/sfc (Chakshu)."
  ],
  "officialLinks": [
    "https://cybercrime.gov.in",
    "https://sancharsaathi.gov.in/sfc"
  ],
  "disclaimer": "Red-flag guidance, not a guarantee of safety."
}
```

**Line-by-Line Breakdown:**
- `"category": "Caution"`: Moderate risk level.
- `"score": 1`: Matches only the `URGENCY` rule (weight 1) on the word "immediately".
- `"indicators"`: Single indicator at character positions 64 to 75.
- `"urlEvidence": []`: No links were present.
- The user is advised to check their actual electricity utility bill before rushing to pay.

---

### Example 3: Genuine Bank Transaction Notification (Verdict: No Known Red Flags Found)

**Input Message:**
```text
Rs 1,500.00 debited from A/c XX4821 on 02-NOV-26. Info: UPI/391029481. Do not share your OTP with anyone. Bank never asks for confidential details.
```

**Verbatim Engine Output:**
```json
{
  "category": "No known red flags found",
  "score": 0,
  "detectedScript": "roman",
  "indicators": [],
  "ledger": [
    { "check": "Rule: Demands OTP, PIN, or CVV credentials", "status": "not_triggered" },
    { "check": "Rule: Requests sensitive identity credentials (SIM, Aadhaar, PAN, card numbers)", "status": "not_triggered" },
    { "check": "Rule: Artificial time pressure and coercive urgency markers", "status": "not_triggered" },
    { "check": "Rule: Threat of service cancellation or KYC expiration", "status": "not_triggered" },
    { "check": "Rule: Intimidation via account blocking, police, or legal threats", "status": "not_triggered" },
    { "check": "Rule: Unsolicited prize, lottery, or cashback claims", "status": "not_triggered" },
    { "check": "Rule: Advance fee work-from-home tasks or fake job deposits", "status": "not_triggered" },
    { "check": "Rule: Pretends to represent an official regulatory or law enforcement agency", "status": "not_triggered" },
    { "check": "Rule: Instant or pre-approved loan requiring advance processing charges", "status": "not_triggered" },
    { "check": "Rule: Tricks victim into approving collect requests or entering PIN to receive funds", "status": "not_triggered" },
    { "check": "Rule: Advance fee demands for courier, loan, customs, or document clearance", "status": "not_triggered" },
    { "check": "Rule: Unsolicited refund, subsidy, or mistaken credit lures requiring user action", "status": "not_triggered" },
    { "check": "URL reputation", "status": "unavailable" },
    { "check": "Classifier", "status": "not_used" }
  ],
  "urlEvidence": [],
  "explanation": {
    "en": [],
    "hi": [],
    "hinglish": []
  },
  "actions": [
    "Never share an OTP, PIN or CVV with anyone.",
    "Do not click the link. Open your bank's official app/website yourself.",
    "Money lost? Call 1930 and report at cybercrime.gov.in.",
    "Suspicious message/number? Report at sancharsaathi.gov.in/sfc (Chakshu)."
  ],
  "officialLinks": [
    "https://cybercrime.gov.in",
    "https://sancharsaathi.gov.in/sfc"
  ],
  "disclaimer": "Red-flag guidance, not a guarantee of safety."
}
```

**Line-by-Line Breakdown:**
- `"category": "No known red flags found"`: Zero red flags identified.
- `"score": 0`: Although the word "OTP" appears in the sentence *"Do not share your OTP with anyone."*, the sentence-level negation guard identifies the institutional warning phrase "Do not share" and suppresses `OTP_REQUEST`.
- `"indicators": []`: Empty array; no words are highlighted.
- `"explanation"`: Empty lists because no rules triggered.

---

## 9. API Reference

*Hinglish mein: Satark ka Express backend health, single-message aur batch sample analysis endpoints deta hai.*

The backend exposes REST endpoints under the `/api` route prefix.

### Endpoints

#### 1. `GET /api/health`
Checks server vitality.
- **Request:** None
- **Response:**
  ```json
  { "status": "ok" }
  ```
- **Status Code:** `200 OK`

#### 2. `POST /api/analyze`
Analyzes message text and optional URLs.
- **Headers:** `Content-Type: application/json`
- **Request Body Parameters:**
  - `text` (*string, optional when a link is provided*): Message body, at most 2,000 characters. Original spacing is preserved for highlighting.
  - `url` (*string, optional when text is provided*): HTTP(S) web address or bare domain, at most 2,048 characters.
  - `lang` (*string, optional*): Requested explanation language. Allowed values: `"en"`, `"hi"`, or `"hinglish"`. Defaults to `"en"`.

Provide text, a link, or both. Empty submissions are rejected. Examples:

```json
{ "text": "Share your OTP immediately or your account will be blocked." }
```

```json
{ "url": "https://example.com" }
```

Link-only responses mark message rules as `not_used`. Text checks identify known
scam language; link checks inspect offline URL structure. Neither verifies sender
identity, factual truth, website ownership, or live reputation. External services
are not required for these local checks.

#### 3. `POST /api/analyze/bulk`
Checks 1–500 HTTP(S) URLs in one request using local URL heuristics. Live reputation and website availability are not checked. This endpoint remains available for API clients; CSV upload is not available in the app UI.

### Response Fields

| Field | Type | Description |
| :--- | :--- | :--- |
| `category` | string | One of `"Suspicious"`, `"Caution"`, or `"No known red flags found"`. |
| `score` | number | Cumulative risk score calculated from rules and URL checks. |
| `detectedScript` | string | Dominant alphabet script: `"roman"`, `"devanagari"`, or `"mixed"`. |
| `indicators` | array | List of highlighted spans: `{ ruleId: string, start: number, end: number, text: string }`. |
| `ledger` | array | Complete checklist of security checks: `{ check: string, status: string }`. |
| `urlEvidence` | array | Structural evaluations of extracted URLs: `{ url: string, status: string, flags: string[] }`. |
| `explanation` | object | Localized explanation strings: `{ en: string[], hi: string[], hinglish: string[] }`. |
| `actions` | string[] | Array of immediate safety recommendations. |
| `officialLinks` | string[] | Array of verified Indian cybercrime reporting portals. |
| `disclaimer` | string | Standing advisory disclaimer: *"Red-flag guidance, not a guarantee of safety."* |

### Error Codes and Causes

| Status Code | Error Message / Type | Cause |
| :---: | :--- | :--- |
| **400** | `Invalid input text` / `Provide a message, a link, or both` / `Invalid JSON payload` | Both fields empty, non-string text, text > 2,000 characters, invalid web address, URL > 2,048 characters, invalid language selection, or malformed JSON syntax. |
| **413** | `Payload too large` | Request body exceeds that endpoint's bounded JSON size limit. |
| **415** | `Unsupported Media Type: application/json required` | `POST` request sent without `Content-Type: application/json`. |
| **429** | `Too many requests, please try again later.` | Request rate exceeds 30 requests per minute per IP. |
| **404** | `Not found` | Unrecognized route path. |
| **405** | `Method not allowed` | Calling unsupported HTTP verbs (e.g., `GET`, `PUT`, `DELETE`) on `/api/analyze`. |
| **500** | `Internal server error` | Unhandled internal exception; returns a generic error and never leaks stack traces. |

### Security Headers on API Responses
- `Cache-Control: no-store`: Instructs browsers and intermediate caches never to store analyzed messages or responses.
- `helmet`: Standard security headers (disables `X-Powered-By`, sets `X-Content-Type-Options: nosniff`, and configures frame protection).

### Example Request and Response via PowerShell

```powershell
$Body = @{
    text = "Dear customer, your bank account block ho jayega. Turant update karein aur apna OTP share karein."
    lang = "hinglish"
} | ConvertTo-Json

$Response = Invoke-RestMethod -Uri "http://localhost:8000/api/analyze" -Method Post -ContentType "application/json" -Body $Body
$Response | Format-List category, score, indicators
```

---

## 10. The Frontend Architecture

*Hinglish mein: React frontend user ko fast, accessible aur surakshit interface deta hai jisme links par galti se click nahi hota.*

The frontend is a lightweight Single Page Application built with React 19, Vite, and Tailwind CSS.

### Component List
- `App.jsx`: Root controller managing views (`'analyzer'`, `'validation'`), application states (`'idle'`, `'loading'`, `'success'`, `'error'`), and accessibility focus.
- `Header.jsx`: Sticky top navigation bar containing branding, view switcher, and language radio group.
- `MessageInput.jsx`: Textarea with character counter, URL input, and submit action.
- `SampleButtons.jsx`: Quick selection of representative messages, with rotating examples for each category.
- `RiskBanner.jsx`: Primary category banner with assertive/polite ARIA live announcements.
- `HighlightedText.jsx`: Renders analyzed text with flagged spans enclosed in safe `<mark>` tags.
- `ReasonCards.jsx`: Displays plain-language explanation cards detailing each matched trigger.
- `EvidenceLedger.jsx`: Displays the audit table of all evaluated rules and statuses.
- `SafetyActions.jsx`: Card outlining immediate emergency actions (helpline 1930, Chakshu).
- `ReportCard.jsx`: Formats findings into a clean clipboard-copyable text summary.
- `LanguageToggle.jsx`: Accessible radio group switching explanations between EN, हिंदी, and Hinglish.
- `ValidationPage.jsx`: The "How It Works" screen rendering pipeline specs and empirical benchmark tables.

### UI State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: "Initial Page Load"
    Idle --> Loading: "User Submits Message"
    Loading --> Success: "Valid API Response Received"
    Loading --> Error: "Network Failure / HTTP 4xx / 5xx"
    Loading --> Idle: "User Edits Input or Aborts"
    Success --> Idle: "Reset / Check Another Message"
    Success --> Loading: "Submit New Query"
    Error --> Idle: "User Edits Text or Retries"
```

The state diagram above illustrates the reactive states of `App.jsx`. Submitting a query transitions the interface from `idle` to `loading`. On receipt of a validated response, the app enters `success` and transfers focus to the risk banner. Network or validation failures trigger the `error` state without displaying mock data.

### Component Hierarchy

```mermaid
flowchart TD
    App["App.jsx (Root Controller)"] --> Header["Header.jsx"]
    Header --> Lang["LanguageToggle.jsx"]
    App --> MainView{"Active View?"}
    MainView -- "'analyzer'" --> AnalyzerUI["Analyzer Container"]
    MainView -- "'validation'" --> ValPage["ValidationPage.jsx"]
    AnalyzerUI --> InputSection["Input Container"]
    InputSection --> MsgInput["MessageInput.jsx"]
    InputSection --> Samples["SampleButtons.jsx"]
    AnalyzerUI --> ResultsSection["Results Container (status = success)"]
    ResultsSection --> Risk["RiskBanner.jsx"]
    ResultsSection --> Highlight["HighlightedText.jsx"]
    ResultsSection --> Reasons["ReasonCards.jsx"]
    ResultsSection --> Ledger["EvidenceLedger.jsx"]
    ResultsSection --> Actions["SafetyActions.jsx"]
    ResultsSection --> Report["ReportCard.jsx"]
```

The hierarchy diagram above maps the component composition of the frontend. `App.jsx` acts as the single state orchestrator, conditionally rendering either the interactive analyzer or the validation documentation.

### Highlighting Mechanics (`splitByIndicators`)
In `client/src/lib/highlight.js`, `splitByIndicators` transforms raw text and indicator arrays into alternating safe React nodes:
1. Clamps coordinates to `[0, text.length]`. Drops invalid boundaries (`start >= end`).
2. Sorts intervals ascending by `start`, descending by `end`.
3. Merges overlapping or contiguous spans into unified segments.
4. Splits text into non-marked text strings and marked spans (`<mark>`).
5. **Strict Invariant:** `segments.map(s => s.text).join('') === text`. Character order and spacing are never altered.

### Zero-Trust Client Response Validation (`validateResult`)
In `client/src/lib/api.js`, the frontend never assumes backend responses are trustworthy:
- Re-verifies category belongs to the known set.
- Re-verifies score is a valid finite number (0 to 100).
- Drops indicators with invalid numeric bounds or unrecognized rule IDs.
- Verifies that `indicator.text === submittedText.slice(start, end)`.
- Ignores server-supplied official links, strictly substituting the local vetted allowlist from `officialLinks.js`.

### Language Toggle & Hindi Fallback
Users can switch between English (`en`), Hindi (`hi`), and Hinglish (`hinglish`) from the header. The selected language is saved in browser local storage and restored after refresh; UI text and supported server explanations update without a page reload. Hindi UI and rule explanations are translated, but Devanagari scam-detection rule coverage remains limited.

### Accessibility (a11y) Measures
- `role="alert"` and `aria-live="assertive"` on the red Suspicious banner.
- `role="status"` and `aria-live="polite"` on Caution and No Known Red Flags banners.
- Keyboard navigation across all buttons with visible focus rings (`focus-visible:ring-2`).
- Strict minimum touch target sizing (44px) across navigation buttons and sample tags.

### Why URLs in Messages Are Never Clickable
When messages contain links (such as phishing URLs), Satark deliberately renders them as non-clickable plain text strings inside `<mark>` or `<span>` elements. This prevents users from accidentally clicking or tapping malicious domains during analysis.

---

## 11. Security and Privacy

*Hinglish mein: Aapka message sirf memory mein analyse hota hai, na kahi save hota hai na kisi tisre server ko bheja jata hai.*

### Security Hardening Measures

| Security Measure | What It Protects Against | Implementation Location |
| :--- | :--- | :--- |
| **Helmet Security Headers** | MIME sniffing, clickjacking, cross-site leaks | `server/app.js` (`app.use(helmet())`) |
| **10 KB Request Body Limit** | Denial of Service (DoS) via memory exhaustion | `server/app.js` (`express.json({ limit: '10kb' })`) |
| **30 req/min Rate Limiting** | Automated scraping, credential stuffing, API flooding | `server/app.js` (`express-rate-limit`) |
| **Strict `TRUST_PROXY` Validation** | Client IP spoofing and rate-limit bypass | `server/app.js` (`parseTrustProxy`) |
| **Exact-Match CORS** | Cross-Origin Data Theft and unauthorized API calls | `server/app.js` (`parseAllowedOrigins`) |
| **Bounded Regexes (ReDoS Safety)** | Regular Expression Denial of Service (catastrophic backtracking) | `server/detection/rules.js` (tested in `redos.test.js`) |
| **Production CSP (No Inline Scripts)** | Cross-Site Scripting (XSS) and script injection | `client/src/lib/csp.js` & `client/vite.config.js` |
| **XSS-Safe DOM Rendering** | Script execution from malicious message payloads | `HighlightedText.jsx` (native React text nodes, no `dangerouslySetInnerHTML`) |
| **Zero Logging / Storage** | User privacy breaches and credential retention | `server/routes/analyze.js` (zero disk writes, zero DB) |

### Defense-in-Depth Request Pipeline

```mermaid
flowchart TD
    ClientReq["Browser Sends Request"] --> CSP["Layer 1: Browser CSP (script-src 'self')"]
    CSP --> CORS["Layer 2: Exact Origin Check (CLIENT_ORIGIN)"]
    CORS --> RateLimit["Layer 3: Rate Limiter (30 req / min)"]
    RateLimit --> BodyLimit["Layer 4: Body Size Limit (10 KB)"]
    BodyLimit --> ContentType["Layer 5: Content-Type (application/json)"]
    ContentType --> InputVal["Layer 6: Payload Validation (text <= 2000 chars)"]
    InputVal --> DetEngine["Layer 7: In-Memory Heuristic Detection"]
    DetEngine --> ClientVal["Layer 8: Client-Side Response Validation"]
```

The flowchart above outlines the 8 defensive boundaries through which every transaction passes. A malicious request is stopped at the earliest possible gate (browser CSP, origin filtering, rate limiting, or body sizing) before it reaches the core detection engine.

### Data Handling Statement
> The message is sent from the browser to our own server, analysed in memory, returned in the response, and not stored, not logged and not forwarded to any other service. There are no outbound network calls from the server.

---

## 12. Evaluation & Methodology

*Hinglish mein: Dev set par rules tune kiye gaye, probe set abhi run nahi hua hai, aur test set ko ek baar chala kar freeze kar diya gaya.*

To maintain rigorous scientific discipline, Satark partitions evaluation data into three isolated benchmark datasets (`eval/`):

### The Three Datasets
1. **Development Set (`eval/dev_set.csv`):** 50 synthetic messages (25 scam, 25 genuine, 17 Hindi). Used for iterative engineering, weight tuning, and rule authoring.
2. **Probe Set (`eval/probe_set.csv`):** 40 synthetic messages (20 scam, 20 genuine, 14 Hindi). Created as an independent sanity check after rules were finalized. **Status: Not run yet** (metrics remain unexecuted to preserve integrity).
3. **Frozen Test Set (`eval/test_set.csv`):** 66 synthetic messages (60 scored: 30 scam, 30 genuine; 6 ambiguous; 20 Hindi). Frozen as a held-out benchmark. Executed exactly once. Detection rules are strictly frozen and never modified based on test set results.

### Evaluation Data Flow

```mermaid
flowchart LR
    DevSet["Dev Set (50 rows)"] -->|"Iterative Rule Tuning"| Engine["Detection Engine"]
    Engine --> DevReport["Dev Benchmark Results"]
    ProbeSet["Probe Set (40 rows)"] -.->|"Not Run Yet"| Engine
    TestSet["Frozen Test Set (66 rows)"] ==>|"Executed Once (Frozen)"| Engine
    Engine ==> TestReport["Test Benchmark Results"]
```

The flowchart above illustrates the data isolation methodology defined in `eval/EVAL_POLICY.md`. The engine was tuned solely against the Dev Set. The Probe set has not been run. The Test set was executed once and frozen.

### Evaluation Metrics Explained
Binary classification metrics evaluate detector decisions against synthetic benchmark ground truth:
- **True Positives (TP):** Scam messages correctly flagged.
- **False Positives (FP):** Genuine messages mistakenly flagged.
- **True Negatives (TN):** Genuine messages correctly cleared.
- **False Negatives (FN):** Scam messages missed.
- **Precision:** $\frac{TP}{TP + FP}$ — Percentage of flagged messages that are genuine scams.
- **Recall:** $\frac{TP}{TP + FN}$ — Percentage of actual scams correctly flagged.
- **False Warning Rate (FPR):** $\frac{FP}{FP + TN}$ — Percentage of legitimate messages that triggered a false alert.

*Worked Example:* Suppose a benchmark has 10 scam and 10 genuine messages. The engine flags 8 scams (TP = 8, FN = 2) and mistakenly flags 2 genuine messages (FP = 2, TN = 8).
- Precision = $8 / (8 + 2) = 80.0\%$
- Recall = $8 / (8 + 2) = 80.0\%$
- False Warning Rate = $2 / (2 + 8) = 20.0\%$

### STRICT versus LOOSE Definitions
- **STRICT:** Only high-confidence "Suspicious" verdicts (score ≥ 4 or OTP trigger) count as positive alerts.
- **LOOSE:** Both "Suspicious" and amber "Caution" verdicts (score ≥ 1) count as positive alerts.

### Benchmark Results
The following empirical metrics are verified directly from `client/src/data/validationResults.js`:

| Dataset | Mode | Total Rows | Scored Rows | TP | FP | TN | FN | Precision | Recall | False Warning Rate |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dev Set** | STRICT | 50 | 50 | 9 | 0 | 25 | 16 | 100.0% | 36.0% | 0.0% |
| **Dev Set** | LOOSE | 50 | 50 | 18 | 0 | 25 | 7 | 100.0% | 72.0% | 0.0% |
| **Probe Set** | STRICT | 40 | 40 | null | null | null | null | *Not run yet* | *Not run yet* | *Not run yet* |
| **Probe Set** | LOOSE | 40 | 40 | null | null | null | null | *Not run yet* | *Not run yet* | *Not run yet* |
| **Test Set** | STRICT | 66 | 60 | 6 | 0 | 30 | 24 | 100.0% | 20.0% | 0.0% |
| **Test Set** | LOOSE | 66 | 60 | 22 | 7 | 23 | 8 | 75.9% | 73.3% | 23.3% |

*Ambiguous Rows:* 6 rows in the test set had unclear intent and were excluded from scoring per policy.

### Test Run Provenance
On 2026-11-01 at approximately 14:04, the frozen test set was executed once by accident while writing an automated test-runner guard test (before the guard was active). In strict accordance with scientific ethics, no detection rules or weights were adjusted afterwards, and that single unmanipulated run was recorded as the official benchmark result. The test set file remains strictly read-only.

### Evaluation CLI Commands
To evaluate performance against the development set:
```powershell
node eval/run_eval.mjs --set dev
```
**Strict Warning:** Do NOT run `node eval/run_eval.mjs --set test`. The test set is frozen. Rules must never be tuned on test or probe set results.

### Synthetic Data Disclosure
> All messages are synthetic data written by AI for evaluation, and we do not claim real-world carrier accuracy. Ambiguous rows are excluded from scored metrics.

---

## 13. Automated Test Suites

*Hinglish mein: Backend aur frontend dono mein Vitest tests hain jo security, regex speed aur UI logic ki jaanch karte hain.*

Satark includes 14 comprehensive Vitest test files spanning backend security, ReDoS defense, evaluation mechanics, and frontend rendering:

| Test File Path | Component Checked | Real Test Count |
| :--- | :--- | :---: |
| `server/tests/api.test.js` | Express endpoints, CORS origin allowlists, security headers, rate limits, 10 KB body ceiling, trust proxy parsing | 27 |
| `server/tests/detection.test.js` | Rule triggers, sentence-level negation guards, script detection, scoring thresholds | 20 |
| `server/tests/eval_csv.test.js` | CSV parser validation, column format enforcement, ambiguous row filtering | 10 |
| `server/tests/eval_metrics.test.js` | Metric calculation formulas (Precision, Recall, FPR), zero-denominator protection | 2 |
| `server/tests/eval_runner.test.js` | CLI flags (`--set`, `--file`), Vitest test-runner execution guard against test set leakage | 5 |
| `server/tests/generalization.test.js` | Linguistic generalization across spelling variants, transliterations, and novel phrasings | 79 |
| `server/tests/redos.test.js` | Adversarial 2,000-character payloads verifying every rule executes in under 100 ms | 15 |
| `server/tests/tuning_groups.test.js` | Targeted regression groups for KYC branch reminders, job fees, and advance fees | 48 |
| `server/tests/readme.test.js` | Documentation integrity: Mermaid diagram validation, rule coverage, section order | 8 |
| `client/tests/api.test.js` | Client API layer, timeout handling (12s abort), zero-trust payload validation | 18 |
| `client/tests/csp.test.js` | Content Security Policy meta-tag structure and directive composition | 1 |
| `client/tests/frontend.test.js` | UI rendering, category banners, highlight slicing, copy-to-clipboard | 14 |
| `client/tests/validationResults.test.js` | Metric formatting utility, mathematical recomputations, dataset consistency | 6 |
| `client/tests/ui_scan.test.js` | Scans client files to ensure zero forbidden event wording exists in the UI | 1 |
| **Total Test Count** | **Full Project Verification Suite** | **254 passing** |

---

## 14. Project Structure

*Hinglish mein: Poora codebase server, client, eval aur docs folders mein saaf tareeqe se bata hua hai.*

```text
Satark/
├── server/                     # Backend Node.js / Express service
│   ├── app.js                  # Application factory with Helmet, CORS & rate limiter
│   ├── index.js                # Server entrypoint and port listener
│   ├── data/                   # Static data dictionaries and templates
│   │   ├── brands.js           # Monitored banking brands & official domains whitelist
│   │   ├── safe_phrases.js     # Sentence-level negation phrases & credit guards
│   │   └── templates.js        # Multi-language explanation strings & safety actions
│   ├── detection/              # 7-stage deterministic detection engine
│   │   ├── aggregate.js        # Score summation and 3-tier categorization logic
│   │   ├── analyzeMessage.js   # Main pipeline orchestrator
│   │   ├── explain.js          # Assembles localized reason strings
│   │   ├── normalize.js        # Length-preserving NFC normalization & script detection
│   │   ├── rules.js            # 12 threat category definitions and regex patterns
│   │   └── urlCheck.js         # Offline URL heuristics & Levenshtein edit distance
│   ├── routes/                 # Express route handlers
│   │   └── analyze.js          # POST /api/analyze & GET /api/health handlers
│   └── tests/                  # Backend Vitest automated test suite
├── client/                     # Frontend Vite + React 19 web application
│   ├── index.html              # HTML shell with viewport and metadata
│   ├── vite.config.js          # Vite build config with inline CSP injector plugin
│   ├── src/
│   │   ├── main.jsx            # React root DOM mount
│   │   ├── App.jsx             # Root UI state machine and view router
│   │   ├── index.css           # Tailwind CSS directives and custom styling
│   │   ├── components/         # Modular UI presentation components
│   │   ├── data/               # Validation results data from empirical benchmarks
│   │   │   └── validationResults.js # Dev, Probe, and Test benchmark numbers
│   │   └── lib/                # Client utility libraries
│   │       ├── api.js          # Zero-trust API client with validation
│   │       ├── csp.js          # Production Content Security Policy generator
│   │       ├── highlight.js    # Pure indicator interval merger and text splitter
│   │       ├── officialLinks.js# Vetted allowlist for cybercrime.gov.in & Chakshu
│   │       └── samples.js      # Representative sample test messages
│   └── tests/                  # Frontend Vitest automated test suite
├── eval/                       # Benchmark datasets, policy, and evaluation runner
│   ├── dev_set.csv             # 50-row development tuning benchmark
│   ├── probe_set.csv           # 40-row independent probe benchmark (read-only)
│   ├── test_set.csv            # 66-row frozen test benchmark (read-only)
│   ├── run_eval.mjs            # Standalone CLI evaluation script
│   ├── metrics.mjs             # Pure classification metric computation
│   ├── csv.mjs                 # RFC-4180 compliant CSV parser
│   └── EVAL_POLICY.md          # Scientific integrity rules and run provenance
└── docs/                       # Technical documentation and visual assets
    ├── DEMO_RUNBOOK.md         # Operational presentation script and technical Q&A
    ├── rules_spec.md           # Formal specification for linguistic rules
    ├── screens_spec.md         # UI/UX design specifications
    ├── security_checklist.md   # Complete security audit checklist
    ├── tuning_log.md           # Log of iterative heuristics development
    └── screenshots/            # UI validation snapshots (desktop & mobile)
```

### Server Module Import Dependency Graph

```mermaid
flowchart TD
    Index["server/index.js"] --> App["server/app.js"]
    App --> RouteAnalyze["server/routes/analyze.js"]
    RouteAnalyze --> AnalyzeMsg["server/detection/analyzeMessage.js"]
    AnalyzeMsg --> Normalize["server/detection/normalize.js"]
    AnalyzeMsg --> Rules["server/detection/rules.js"]
    AnalyzeMsg --> URLCheck["server/detection/urlCheck.js"]
    AnalyzeMsg --> Aggregate["server/detection/aggregate.js"]
    AnalyzeMsg --> Explain["server/detection/explain.js"]
    Rules --> SafePhrases["server/data/safe_phrases.js"]
    URLCheck --> Brands["server/data/brands.js"]
    Aggregate --> Rules
    Explain --> Templates["server/data/templates.js"]
```

The flowchart above maps the internal module relationships across the backend. `server/index.js` boots `server/app.js`, which mounts routes. The route delegates to `analyzeMessage.js`, which orchestrates sub-modules for normalization, rule matching, URL verification, score aggregation, and explanation building.

---

## 15. Setup and Execution

*Hinglish mein: Node version check karein, dependencies install karein, .env copy karein aur PowerShell se server chalaen.*

### Prerequisites
- **Node.js:** Modern LTS version already installed on this machine (verify with `node -v`, e.g., v24.17.0).
- **npm:** Package manager bundled with Node (verify with `npm -v`, e.g., 11.13.0).
- **Shell:** Windows PowerShell.

### Environment Setup
Create local configuration files using PowerShell `Copy-Item`:

```powershell
# Copy server configuration template
Copy-Item server/.env.example server/.env

# Copy client configuration template
Copy-Item client/.env.example client/.env
```

### Installation
Dependencies are already configured. If setting up on a fresh machine:
```powershell
npm --prefix server install
npm --prefix client install
```

### Running in Development Mode
Open two separate PowerShell terminal windows:

**Terminal 1 (Backend Server):**
```powershell
cd server
npm start
```
*Expected console output:*
```text
Satark server listening on http://127.0.0.1:8000
```

**Terminal 2 (Frontend Client):**
```powershell
cd client
npm run dev
```
*Expected console output:*
```text
  VITE v8.3.4  ready in 900 ms
  ➜  Local:   http://127.0.0.1:5173/
```

### Running in Production Preview Mode
To test the optimized production build with CSP meta-tag injection:

```powershell
# 1. Build the frontend client
cd client
npm run build

# 2. Launch production preview server
npm run preview
```

### Critical Origin Note: `localhost` vs `127.0.0.1`
When opening the web application in your browser, always navigate to:
```text
http://localhost:5173
```
**Why you must NOT use `http://127.0.0.1:5173`:** The server enforces exact-match CORS origin validation. The default setting in `server/.env` is `CLIENT_ORIGIN=http://localhost:5173`. If you navigate to `http://127.0.0.1:5173`, your browser transmits `Origin: http://127.0.0.1:5173`, which fails exact-string comparison against `http://localhost:5173`, resulting in a CORS rejection.

### How to Change Ports
1. In `server/.env`, modify `PORT=8000` to your desired port (e.g., `PORT=5050`).
2. In `client/.env`, set `VITE_API_BASE_URL=http://localhost:5050/api`.
3. Restart both server and client processes.

### Complete Environment Variables Reference

| Variable Name | Default Value | Allowed Values | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `8000` | Integer (1024–65535) | Local TCP port on which Express listens. |
| `HOST` | `127.0.0.1` | Valid IPv4 address | Network interface to bind (use `127.0.0.1` for local safety). |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Exact origin URL(s) | Comma-separated list of allowed browser origins for CORS. |
| `TRUST_PROXY` | `false` | `false` or integer 1–10 | Hop count for reverse proxy IP resolution; rejects `true`. |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Full HTTP(S) URL including `/api` | API base contacted by the client frontend; the analyzer posts to `/analyze`. |

---

## 16. Operational Troubleshooting

*Hinglish mein: Agar port busy ho ya koi error aaye toh is table ki madad se turant theek karein.*

The following table lists common operational issues and actionable PowerShell remediation steps:

| Issue | Root Cause | Remediation (PowerShell) |
| :--- | :--- | :--- |
| **Port 8000 already in use** | A previous Node server process remains running in the background. | `Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue \| Select-Object -ExpandProperty OwningProcess \| ForEach-Object { Stop-Process -Id $_ -Force }` |
| **Port 5173 already in use** | A previous Vite dev instance is occupying port 5173. | `Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue \| Select-Object -ExpandProperty OwningProcess \| ForEach-Object { Stop-Process -Id $_ -Force }` |
| **Browser CORS Error** | Browser URL is `http://127.0.0.1:5173` instead of `http://localhost:5173`. | Open `http://localhost:5173` in your browser address bar. Check `CLIENT_ORIGIN=http://localhost:5173` in `server/.env`. |
| **Server Unreachable Banner** | Backend Express server is stopped or crashing on boot. | Start backend: `cd server; npm start`. Verify health with `Invoke-RestMethod http://localhost:8000/api/health`. |
| **HTTP 429 Too Many Requests** | Exceeded the rate limit of 30 requests per minute from your IP. | Wait 60 seconds for the sliding rate-limiting window to reset before submitting new messages. |
| **Hindi scam message is not detected** | Devanagari-specific detection rules have limited coverage. | The interface and available rule explanations are translated, but detection may miss Hindi scam messages. Verify suspicious messages through official channels. |
| **Blank Page After Build** | Stale assets or misconfigured relative base path. | Clean and rebuild: `cd client; npm run build; npm run preview`. Verify `client/dist/index.html` exists. |
| **npm install Failures (EPERM)** | Transient file lock on Windows or permission conflict. | Re-run the installation command in PowerShell. Ensure no other editor or debugger is locking `node_modules`. |
| **Vitest Tests Failing** | Missing local environment dependencies or port interference. | Ensure both `server/.env` and `client/.env` exist. Execute test suite with `npm test --prefix server` and `npm test --prefix client`. |
| **Wrong Node Version** | System has an older Node version that lacks native ECMAScript features. | Verify with `node -v`. Use Node.js v20.0.0 or higher (v24.17.0 tested). |
| **`.env` Missing Error** | Configuration file was not copied before starting the application. | Run `Copy-Item server/.env.example server/.env` and `Copy-Item client/.env.example client/.env`. |
| **Highlights Look Shifted** | User edited the textarea after submitting the request. | Satark locks `submittedText` during request dispatch. Click "Check Another Message" to submit updated text. |
| **Preview Stale / Not Updated** | `npm run preview` is serving an old build from `client/dist/`. | Re-run `npm run build` in the `client` directory before launching `npm run preview`. |

---

## 17. Known Limitations and Roadmap

*Hinglish mein: Hindi Devanagari rules abhi review ke liye ruke hain aur paraphrased scams miss ho sakte hain.*

Satark maintains strict scientific transparency regarding its boundaries:

### Known Limitations
1. **Hindi (Devanagari) Detection Pending:** While English and romanized Hinglish messages are evaluated, Devanagari script detection is not implemented yet. A complete architectural proposal exists in `docs/hindi_plan.md` and awaits native speaker review before deployment.
2. **Paraphrased Scams Missed:** Because detection relies on deterministic regex heuristics, fraudulent messages written with subtle conversational persuasion that completely avoid recognized trigger phrases will not be flagged.
3. **Loose Mode False Warnings (23.3% on Test):** Legitimate notifications containing trigger vocabulary (such as "fee", "refund", "clearance") may receive an amber Caution warning. Under the loose evaluation view, 7 of 30 genuine test messages triggered an amber warning.
4. **Single Isolated Urgency Signals:** Harmless messages that urge fast action (e.g., standard appointment or delivery reminders) may receive an amber Caution verdict due to the `URGENCY` rule.
5. **Offline URL Reputation:** Satark makes no outbound calls to live threat databases (such as Google Safe Browsing or VirusTotal). URL reputation is always reported as "Unavailable".

### Roadmap
- **Hindi Detection Release:** Incorporate native-speaker validated Devanagari regex patterns once comprehensive linguistic review is complete.
- **Offline ML Comparison:** Conduct offline comparative benchmarks against standard machine learning models to quantify heuristic precision and latency systematically.

---

## 18. Documentation Map

*Hinglish mein: Docs aur eval folders ke har document ka maksad yahan likha hai.*

### Documentation Files (`docs/`)
- `docs/DEMO_RUNBOOK.md`: Operational walkthrough guide, pre-flight checklist, and 12 technical Q&A answers.
- `docs/build_plan.md`: Comprehensive step-by-step engineering implementation plan.
- `docs/hindi_plan.md`: Proposed design and vocabulary specifications for future Devanagari script heuristics.
- `docs/hindi_review.md`: Native speaker linguistic review criteria and phonological edge cases.
- `docs/rules_spec.md`: Complete engineering specification for all 12 heuristic rules and scoring logic.
- `docs/screens_spec.md`: User experience requirements, wireframes, and component state specifications.
- `docs/security_checklist.md`: Security audit protocol covering Helmet, CORS, CSP, ReDoS, and privacy.
- `docs/tuning_log.md`: Detailed chronological record of heuristic refinements made during development on the Dev set.
- `docs/screenshots/validation_screen_desktop.png`: High-resolution visual capture of the Validation screen on desktop.
- `docs/screenshots/validation_screen_mobile_375.png`: Mobile viewport capture of the responsive Validation screen.

### Evaluation Files (`eval/`)
- `eval/dev_set.csv`: 50-row development tuning dataset (25 scam, 25 genuine).
- `eval/dev_set_README.md`: Structural documentation and ground-truth labeling guidelines for the Dev set.
- `eval/probe_set.csv`: 40-row held-out probe dataset created after rule finalization (read-only).
- `eval/probe_set_README.md`: Documentation for the held-out probe set.
- `eval/test_set.csv`: 66-row frozen test dataset used for scientific generalization validation (read-only).
- `eval/test_set_README.md`: Documentation for the frozen test benchmark.
- `eval/fixtures/sample_eval.csv`: Minimal fixture dataset for unit testing the CSV parser and metrics calculator.
- `eval/csv.mjs`: RFC-4180 compliant CSV parsing utility.
- `eval/metrics.mjs`: Pure mathematical implementation of precision, recall, FPR, and F1 calculations.
- `eval/run_eval.mjs`: CLI execution harness for evaluating CSV datasets.
- `eval/results_dev.md`: Benchmark output generated from the development set.
- `eval/results_test.md`: Formal evaluation record of the single test set run.
- `eval/test_run_log.md`: Cryptographic fingerprint log and provenance record for test set executions.
- `eval/EVAL_POLICY.md`: Evaluation methodology, data leakage prevention rules, and ethics charter.

---

## 19. Prior Art, Honestly

*Hinglish mein: Is kshetra mein pehle se kai tools maujood hain; hum unke baare mein koi dawa nahi karte.*

Scam detection is an active field of research and engineering. Multiple notable projects and services exist:
- **rithik:** An offline command-line utility for identifying scam messages in English and Hinglish.
- **Scam Shield:** A conversational interface powered by large language model prompts.
- **SMS-Shield:** A fine-tuned compact transformer model hosted on Hugging Face.
- **BhashaShield AI:** A multilingual scam detection system emphasizing transparency.
- **Truecaller Scam Checker:** A commercial caller-identification platform with fraud warning heuristics.
- **Sanchar Saathi / Chakshu:** The Department of Telecommunications (Government of India) citizen reporting platform for fraudulent communications.

We do not claim that Satark is first or unique. Similar tools exist in this domain. We have not tested these other tools and make no claims about their accuracy, speed, or performance. Satark is an explainable scam-message checker where every highlight comes from a rule we can point to.

---

## 20. Glossary and Frequently Asked Questions

*Hinglish mein: 25 zaroori shabdon ke aasan arth aur 12 aam sawalon ke seedhe jawab.*

### Glossary (26 Essential Terms)
1. **Regex (Regular Expression):** A formal text pattern used to find specific words or sentence structures.
2. **Normalisation (NFC):** Converting Unicode characters into a standard canonical form without changing text length.
3. **Negation Guard:** A contextual phrase (e.g., "do not share") that prevents a safety warning from triggering an alarm.
4. **False Positive:** When a harmless, genuine message is incorrectly flagged as a scam.
5. **False Negative:** When an actual scam message slips past detection rules and is cleared.
6. **True Positive:** When a fraudulent message is correctly identified as a threat.
7. **True Negative:** When a legitimate message is correctly cleared of red flags.
8. **Precision:** The proportion of flagged alerts that are genuinely fraudulent.
9. **Recall:** The proportion of total scams that the detector successfully catches.
10. **ReDoS (Regular Expression Denial of Service):** An attack where a crafted string causes a regex engine to freeze in exponential backtracking.
11. **XSS (Cross-Site Scripting):** A web vulnerability where untrusted user input is mistakenly executed as browser JavaScript.
12. **CORS (Cross-Origin Resource Sharing):** A browser security mechanism that restricts which websites can call an API.
13. **CSP (Content Security Policy):** An HTTP header or meta tag preventing unauthorized script execution or data injection.
14. **Rate Limit:** Restricting the number of requests a single client IP can make within a given timeframe.
15. **Reverse Proxy:** An intermediary server (like Nginx or Cloudflare) forwarding traffic to backend applications.
16. **Indicator:** An exact character range `[start, end]` in the input text that triggered a specific detection rule.
17. **Forensic Evidence Ledger:** An auditable checklist of every signal evaluated by the detection engine.
18. **Verdict:** The final assigned risk classification (`Suspicious`, `Caution`, or `No known red flags found`).
19. **Synthetic Data:** Messages authored by AI specifically to test system boundaries, rather than harvested user SMS.
20. **Data Leakage:** An evaluation flaw where training or tuning inadvertently learns from held-out test data.
21. **Frozen Set:** A benchmark dataset locked as read-only to ensure tests evaluate unseen generalization honestly.
22. **Levenshtein Distance:** The minimum number of single-character edits required to change one word into another.
23. **Typosquatting:** Registering misspelled domain names resembling trusted brands to deceive victims.
24. **Punycode:** An encoding syntax (`xn--`) representing non-ASCII characters in internet domain names.
25. **Homoglyph:** Characters from different scripts that look identical (e.g., Cyrillic 'а' vs Latin 'a').
26. **Strict vs Loose Mode:** Evaluation thresholds counting either only red verdicts (Strict) or both amber and red (Loose).

### Frequently Asked Questions (FAQ)

#### Q1: Does Satark guarantee that a message marked "No known red flags found" is safe?
No. Satark never claims that any message is guaranteed safe. We do not claim that Satark protects against all fraud techniques. Attackers invent new tricks constantly. The green verdict simply means our current heuristics found no recognized red flags.

#### Q2: Does Satark upload my personal messages to the cloud?
No. Your message travels only to our local Express backend, is parsed in volatile RAM, and returned in the HTTP response. It is not saved to disk, not stored in any database, not logged to server consoles, and not forwarded to third-party services.

#### Q3: Why does the server make no external calls to check URLs?
To protect your privacy completely. If the server queried external URL reputation services, it would leak information about the links you received. Live reputation is therefore marked "Unavailable".

#### Q4: Why does Satark use heuristic rules instead of a large language model?
Rule heuristics guarantee that the same input always gives the same output, run instantly in local memory, require zero GPU hardware, and provide exact character offsets that explain every highlight transparently.

#### Q5: What does the 23.3% test false-warning rate mean?
Under the loose evaluation view (where amber Caution counts as an alert), 7 of 30 genuine test messages received an amber warning. The test set deliberately included genuine messages containing scam-like words (like "fee" or "surcharge"), so a higher false-warning rate there is expected.

#### Q6: Can scammers bypass Satark by altering their wording?
Yes. Scammers who write conversational lures without standard urgency keywords or credential requests will evade keyword heuristics. This is an acknowledged limitation of heuristic systems.

#### Q7: Why is Hindi Devanagari detection not active yet?
Devanagari scam patterns require careful linguistic review by native speakers to avoid unacceptable false alarms. A full design exists in `docs/hindi_plan.md` and awaits formal review.

#### Q8: What should I do if a message is flagged as Suspicious?
Do not click links, do not reply, do not dial telephone numbers in the text, and never share OTPs or PINs. If you lost money, immediately call the National Cybercrime Helpline at 1930 and report at cybercrime.gov.in.

#### Q9: Why are URLs inside the highlighted text not clickable?
To prevent accidental clicks or taps. Phishing links can compromise devices or trick users into credential theft pages. Rendering links as unclickable text keeps you safe while inspecting the message.

#### Q10: How does Satark distinguish genuine bank alerts from OTP scams?
Satark uses sentence-level negation guards. In the sentence *"Do not share your OTP"*, the phrase "Do not share" tells the engine this is institutional safety guidance, suppressing the alert.

#### Q11: What is the maximum message length Satark can analyze?
The backend accepts messages up to 2,000 characters and standalone URLs up to 2,048 characters. Requests exceeding these bounds receive an HTTP 400 error.

#### Q12: Why does the server reject `TRUST_PROXY=true`?
Setting `trust proxy: true` in Express allows anyone to spoof client IP addresses by sending arbitrary `X-Forwarded-For` HTTP headers, bypassing rate limiting. Satark requires either `false` or an explicit number of proxy hops (e.g., `1`).

---

## 21. Credits

*Hinglish mein: Satark ko banane wali engineering team ke naam.*

Satark was designed and engineered by:
- **Lucky Gupta**
- **Aaditya Prajapati**
- **Prince Kumar Pandey**

Repository: (link will be added after publishing)
