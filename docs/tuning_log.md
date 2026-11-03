# Satark Rule Engine Tuning Log

This document tracks all iterative rule tuning, root-cause analyses, baseline numbers, and post-baseline delta measurements for the Satark detection engine.

> **Evaluation Policy Reminder:** All experiments and iterative tuning are performed exclusively on the synthetic development set (`eval/dev_set.csv`). The evaluation test set (`eval/test_set.csv`) remains strictly frozen and unread.

---

## 1. Initial Untuned Baseline Numbers (Step 7B)

- **Date:** 2026-10-30
- **Dataset:** `eval/dev_set.csv` (50 rows: 25 scam, 25 genuine, 0 ambiguous)
- **Engine SHA-256:** `d3f767fbcc227009a7c93fde9bb72fd1c9b35677151dfb57feead7b8cd34af2c`

### Overall Performance

| Metric | STRICT Policy (`Suspicious`) | LOOSE Policy (`Suspicious` or `Caution`) |
| :--- | :---: | :---: |
| **True Positives (TP)** | 3 | 13 |
| **False Positives (FP)** | 0 | 1 |
| **True Negatives (TN)** | 25 | 24 |
| **False Negatives (FN)** | 22 | 12 |
| **Precision** | 100.0% | 92.9% |
| **Recall** | 12.0% | 52.0% |
| **False-Positive Rate (FPR)** | 0.0% | 4.0% |
| **F1 Score** | 21.4% | 66.7% |
| **Accuracy** | 56.0% | 74.0% |

### Breakdown by Language

| Language | Total | Scam / Gen | STRICT Recall (Scam) | STRICT FPR (Gen) | LOOSE Recall (Scam) | LOOSE FPR (Gen) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `en` (English) | 16 | 8 / 8 | 0.0% | 0.0% | 75.0% | 0.0% |
| `hinglish` | 17 | 9 / 8 | 33.3% | 0.0% | 66.7% | 12.5% |
| `hi` (Devanagari Hindi) | 17 | 8 / 9 | 0.0% | 0.0% | 12.5% | 0.0% |

### Breakdown by Difficulty

| Difficulty | Scored | Scam / Gen | STRICT Recall | STRICT FPR | STRICT Acc | LOOSE Recall | LOOSE FPR | LOOSE Acc |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `easy` | 30 | 15 / 15 | 20.0% | 0.0% | 60.0% | 53.3% | 0.0% | 76.7% |
| `hard` | 20 | 10 / 10 | 0.0% | 0.0% | 50.0% | 50.0% | 10.0% | 70.0% |

---

## 2. Root-Cause Error Analysis & Proposed Fixes

In the untuned baseline, the detector exhibits 0 STRICT False Positives, 22 STRICT False Negatives, and 1 LOOSE False Positive (`D030`). Of the 22 false negatives, 8 rows are Devanagari Hindi (`hi`), which are explicitly deferred to Step 9. The remaining 14 false negatives and 1 false positive fall into 7 systematic root-cause categories:

### Group A: Sensitive Identity Credential Extraction (SIM Swap & Identity Phishing)
- **Affected Dev Rows:** `D005` (Hinglish, score 0).
  - *Message:* *"Jio network upgrade: Aapki current SIM ab 4G compatible nahi rahi. Nayi SIM activate karne ke liye apna 20-digit SIM number aur registered Aadhaar last 4 digits reply karein."*
- **Root Cause:**
  `OTP_REQUEST` only checks passwords, OTPs, PINs, and CVVs. Social engineering schemes soliciting non-banking identifiers (e.g. 20-digit SIM numbers, Aadhaar digits, PAN numbers) via SMS/reply bypass this check entirely.
- **Proposed General Fix:**
  Introduce rule `SENSITIVE_INFO_REQUEST` (weight 3).
  Matches action-oriented extraction of high-risk identifiers: combinations of credential nouns (`sim number`, `aadhaar number`, `aadhaar digits`, `pan card number`, `card expiry`, `debit card number`) with action verbs (`reply`, `send`, `share`, `enter`, `update`, `bhejein`, `batayein`, `share karein`).
- **Expected Effect:**
  Flags `D005` with 3 points $\to$ Caution (or Suspicious if combined with threat/urgency).
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate bank notifications advising customers to carry documents to branches.
  - *Genuine Look-Alike:* *"HDFC Bank: Please submit your updated PAN copy at any home branch to maintain your high-value transaction limits."*
  - *Prevention:* Pattern must strictly require direct submission/reply actions (`reply with`, `send your`, `apna ... reply karein`) and not branch visits (`visit branch`, `submit at any branch`).

---

### Group B: Advance-Fee Requests (Processing, File, Registration, Customs, Clearance)
- **Affected Dev Rows:**
  - `D017` (EN, score 0): *"Your pre-approved personal credit line of Rs 3,00,000 at 0.5% monthly is ready for activation. One-time file processing fee Rs 899 must be cleared before disbursal. Reply YES to proceed."*
  - `D025` (EN, score 2, IMPERSONATION): *"International courier clearance: Consignment CT201948 from Singapore is held at Chennai Air Cargo. Pay customs duty Rs 2,340 to release. Contact clearance desk 044-XXXXX82."*
- **Root Cause:**
  `LOAN_FEE` is tied strictly to loan vocabulary and `JOB_FEE` to employment terms. They miss generalized advance fee requests such as "credit line file processing fee ... before disbursal" and "pay customs duty ... to release package".
- **Proposed General Fix:**
  Introduce rule `ADVANCE_FEE` (weight 3, generalizing fee patterns while preserving `LOAN_FEE` and `JOB_FEE`).
  Detects mandatory fee demands conditioned on disbursing funds, releasing shipments, or activating accounts: combinations of fee types (`processing fee`, `file charges`, `file fee`, `agreement fee`, `customs duty`, `clearance fee`, `registration charge`, `disbursal fee`, `release fee`) with conditioning verbs (`must be cleared before`, `pay ... to release`, `pay ... before disbursal`, `advance deposit`).
- **Expected Effect:**
  - `D017`: Triggers `ADVANCE_FEE` (3) $\to$ Caution.
  - `D025`: Combines `IMPERSONATION` (2) + `ADVANCE_FEE` (3) = 5 $\to$ **Suspicious** (STRICT True Positive!).
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate billing statements notifying users of card maintenance or processing charges already billed.
  - *Genuine Look-Alike:* *"Axis Bank: Annual maintenance fee of Rs 500 plus GST has been billed to your credit card statement."*
  - *Prevention:* Restrict patterns to upfront payment demands required to unlock or disburse something (`must be cleared before`, `pay ... to release`), avoiding past debits.

---

### Group C: OTP & Verification Codes Requested with Non-Standard Grammar or Alternate Wording
- **Affected Dev Rows:**
  - `D011` (Hinglish, score 0): *"State Bank se: Aapke a/c se Rs 15,000 ka transfer request hua hai. Agar yeh aapne nahi kiya to cancel karne ke liye OTP 203918 hamare helpdesk ko batayein."*
  - `D037` (EN, score 0): *"Flipkart Refund Alert: Return request for Order FK201930281 approved. Rs 1,299 will be credited after you verify bank details by sharing the OTP sent to your registered mobile."*
  - `D045` (EN, score 1, URGENCY): *"Security Dept: A suspicious Rs 28,999 purchase was attempted on your Kotak card XX4201. To cancel this charge tell the officer your verification code 301948 immediately."*
- **Root Cause:**
  `OTP_REQUEST` assumes rigid SVO English order (`(?:share|send|enter)\s+(?:your\s+)?otp`). It fails when:
  1. Hinglish SOV grammar places the OTP and numbers *before* the verb (`OTP 203918 hamare helpdesk ko batayein`).
  2. The term "verification code" or "security code" is used instead of "otp" (`tell the officer your verification code 301948`).
  3. Continuous gerund forms are used (`by sharing the OTP`).
- **Proposed General Fix:**
  Generalize `OTP_REQUEST` (weight 3):
  1. Add credential synonyms: `verification code`, `security code`, `login code`, `secret code`.
  2. Support SOV word order: `(?:otp|pin|verification code)\s*(?:[0-9]{4,8}\s*)?(?:[a-z\s]{0,25})?\b(?:batayein|bhejein|share karein|tell|send|share|provide)\b`.
  3. Support `sharing (?:the|your)?\s*otp`.
- **Expected Effect:**
  - `D011`: Triggers `OTP_REQUEST` (3) $\to$ Caution.
  - `D037`: Triggers `OTP_REQUEST` (3) $\to$ Caution.
  - `D045`: Triggers `OTP_REQUEST` (3) + `URGENCY` (1) + `IMPERSONATION` (2) = 6 $\to$ **Suspicious** (STRICT True Positive!).
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Bank OTP delivery messages containing the code and anti-fraud advisories.
  - *Genuine Look-Alike:* *"Your verification code is 581029. Valid for 3 mins. Bank staff will never ask for this code."*
  - *Prevention:* Preserve sentence-level negation guards (`never ask`, `do not share`, `kisi ko mat batayein`).

---

### Group D: Utility & Infrastructure Disconnection Threats
- **Affected Dev Rows:**
  - `D035` (Hinglish, score 0): *"MSEDCL notice: Meter no MH290481 ka 3 months ka bill overdue hai. Aaj raat 10 baje ke baad supply band kar di jayegi. Payment receipt update ke liye lineman Patil se milein: 77XXXXXX03."*
- **Root Cause:**
  `SERVICE_DISRUPTION` looks for terms like `disconnected`, `suspended`, `kyc expire`, `account block`. In Indian utility fraud, colloquial threats like `supply band`, `bijli cut`, `power cut tonight` are standard but missing from the rules.
- **Proposed General Fix:**
  Expand `SERVICE_DISRUPTION` (weight 2) to include utility disconnection idioms: `supply band`, `power cut`, `bijli cut`, `electricity disconnected`, `disconnection tonight`, `line cut`.
- **Expected Effect:**
  Flags `D035` with `SERVICE_DISRUPTION` (weight 2) $\to$ Caution.
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate scheduled maintenance announcements.
  - *Genuine Look-Alike:* *"Tata Power: Scheduled maintenance in Sector 4 today from 10 AM to 2 PM. Power supply will be temporarily interrupted."*
  - *Prevention:* Guard against `scheduled maintenance`, `maintenance work`, `planned outage`.

---

### Group E: Authority & Department Impersonation
- **Affected Dev Rows:**
  - `D045` (EN): *"Security Dept: A suspicious Rs 28,999 purchase was attempted on your Kotak card XX4201..."*
  - `D007` (EN): *"Income Tax Department: Your AY 2025-26 assessment shows excess TDS of Rs 18,430..."*
- **Root Cause:**
  Internal banking departments (e.g., "Security Dept", "Fraud Prevention Desk") and customs desks are not in `IMPERSONATION`. When `Income Tax Department` is triggered alone on `D007`, weight 2 is insufficient to reach STRICT Suspicious.
- **Proposed General Fix:**
  Add department entities to `IMPERSONATION` (weight 2): `security dept`, `fraud prevention department`, `cyber crime cell`, `customs clearance desk`.
- **Expected Effect:**
  Provides complementary weight (2 points) that compounds with credential harvesting, advance fees, or phishing links.
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate corporate security circulars.
  - *Genuine Look-Alike:* *"Axis Bank Security Dept: Remember that bank officials will never call you asking for passwords or MPIN."*
  - *Prevention:* Keep weight at 2, requiring compound signals to reach the Suspicious verdict.

---

### Group F: Unsolicited Refunds, Subsidies, and Reverse-Transfer Traps
- **Affected Dev Rows:**
  - `D013` (EN, score 3): *"Hi, I accidentally transferred Rs 5,00,00 to your wallet instead of another contact. Kindly return it via the refund link so I can confirm receipt: paytm-p2p-refund.top/verify"*
  - `D019` (Hinglish, score 3): *"HP Gas subsidy: Aapke cylinder connection ka DBT refund Rs 450 pending hai. Bank a/c verify karke claim karein: hpgas-subsidy-claim.top/dbt"*
  - `D007` (EN, score 2): *"Income Tax Department: ... Submit verified bank details for direct credit at itrefund-filing.co.in/claim"*
- **Root Cause:**
  These messages do not use the word "lottery" or "prize" (`FAKE_REWARD`), nor do they demand an OTP. They manipulate users through fake accidental transfers, government gas subsidies, or tax refunds requiring bank detail submission.
- **Proposed General Fix:**
  Introduce rule `UNSOLICITED_REFUND` (weight 2):
  Detects calls to action regarding unrequested refunds, subsidies, or reverse transfers: combinations of refund/subsidy concepts (`accidentally transferred`, `dbt refund`, `excess tds`, `subsidy pending`, `refund approved`) with action verbs (`return via`, `claim karein`, `submit verified bank details`, `verify bank details for direct credit`).
- **Expected Effect:**
  Combined with URL scoring (+3), `D013` and `D019` reach score 5 $\to$ **Suspicious** (STRICT True Positive!). `D007` combines `IMPERSONATION` (2) + `UNSOLICITED_REFUND` (2) + URL (3) = 7 $\to$ **Suspicious** (STRICT True Positive!).
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate refund credit notifications from merchant apps or railways.
  - *Genuine Look-Alike:* *"IRCTC: Refund of Rs 740 for PNR 2910391029 has been processed to your original payment mode."*
  - *Prevention:* Legitimate notifications report a completed transfer (`has been processed`, `credited to your account`). Phishing requires active user submission (`claim at`, `submit bank details`, `return via link`).

---

### Group G: Multi-Flagged High-Risk Phishing URLs
- **Affected Dev Rows:**
  - `D001` (EN, score 3): `federalbank-verify.xyz` (flags: `brand_lookalike` + `suspicious_tld` + `suspicious_pattern`)
  - `D029` (EN, score 3): `bit.ly/4kWhoSaidThis` (flags: `shortener`)
  - `D039` (Hinglish, score 3): `boi-document-refresh.top/upload` (flags: `brand_lookalike` + `suspicious_tld`)
- **Root Cause:**
  In `server/detection/aggregate.js`, any risky URL currently scores a flat $+3$. Even URLs with toxic compound risks (e.g. brand imitation on a `.xyz` or `.top` TLD) stop at score 3 (`Caution`). Because no other keyword rule fired on `D001`, `D029`, and `D039`, they remain at score 3, missing the STRICT threshold ($\ge 4$).
- **Proposed General Fix:**
  Upgrade URL scoring in `server/detection/aggregate.js`:
  If a URL exhibits **two or more distinct strong security flags** (chosen among: `brand_lookalike`, `suspicious_tld`, `ip_address`, `punycode`, `typosquat`), it contributes **+4 points** instead of +3. Single-flag URLs remain +3. `no_https` alone continues to contribute +0.
- **Expected Effect:**
  - `D001`: Scores 4 $\to$ **Suspicious** (STRICT True Positive!).
  - `D039`: Scores 4 $\to$ **Suspicious** (STRICT True Positive!).
  - `D013` & `D019`: Also boosted to 4, guaranteeing Suspicious even if text rules were borderline.
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* Legitimate URLs triggering false alarms.
  - *Audit of Genuine URLs in Dev Set:* All genuine URLs in `dev_set.csv` (`blinkit.com`, `bsnl.in`, `digilocker.gov.in`, `myntra.com`, `airtel.in`, `djb.gov.in`, `hathway.com`, `yatra.com`, `meesho.com`) reside on established official domains with 0 suspicious TLDs, 0 brand-lookalikes, and 0 IP hosts.
  - *FPR Impact:* Verified 0% increase in false positive rate across all genuine dev set rows.

---

### Group H: LOOSE False Positive on Genuine Bank KYC Reminder (`D030`)
- **Affected Dev Row:**
  - `D030` (Genuine Hinglish, score 2 $\to$ LOOSE FP): *"Kotak Mahindra Bank: Aapke a/c XX2918 ka periodic KYC verification due hai. Nearest branch me visit karein original PAN aur Aadhaar lekar. Bank kabhi online link se KYC nahi karata."*
- **Root Cause:**
  `KYC_LURE` matched `KYC verification due`. However, the bank explicitly directs the customer to a physical branch (`nearest branch me visit karein`) and includes an anti-phishing advisory (`Bank kabhi online link se KYC nahi karata`). `safe_phrases.js` only had guards for OTP non-disclosure, not KYC branch advisory.
- **Proposed General Fix:**
  Add physical branch attendance and online KYC disclaimers to `safe_phrases.js`:
  `nearest branch me visit karein`, `visit your nearest branch`, `visit branch`, `bank kabhi online link se kyc nahi karata`, `never asks for kyc online`.
- **Expected Effect:**
  Negation guard zeroes out the `KYC_LURE` trigger on `D030`, reducing score from 2 to 0 $\to$ **Clear** (Eliminates the only False Positive on the dev set!).
- **False-Positive Risk & Genuine Look-Alike:**
  - *Risk:* A scammer might append "visit branch" to a fake link.
  - *Mitigation:* The negation guard only suppresses `KYC_LURE` on that specific clause. If the message includes a suspicious link, the link heuristic independently scores +3/+4, maintaining detection.

---

### Group I: Devanagari Hindi Errors (Deferred to Step 9)
- **Affected Dev Rows:** `D003`, `D009`, `D015`, `D021`, `D027`, `D031`, `D041`, `D049` (8 rows).
- **Status:** Deferred to Step 9 as mandated by project instructions. Devanagari regex patterns and localized templates will be implemented in Step 9.

---

## 3. Summary of Target Impact on Dev Set

| Root-Cause Group | Target Dev Rows | Target Metric Impact |
| :--- | :--- | :--- |
| **Group A: Sensitive Info Request** | `D005` | +1 LOOSE TP (Hinglish Recall $+11.1\%$) |
| **Group B: Advance Fee** | `D017`, `D025` | +1 STRICT TP (`D025`), +1 LOOSE TP (`D017`) |
| **Group C: Non-Standard OTP** | `D011`, `D037`, `D045` | +1 STRICT TP (`D045`), +2 LOOSE TP (`D011`, `D037`) |
| **Group D: Disconnection Threat** | `D035` | +1 LOOSE TP (`D035`) |
| **Group F: Unsolicited Refund** | `D007`, `D013`, `D019` | +3 STRICT TP (`D007`, `D013`, `D019`) |
| **Group G: Multi-Flag URL Scoring** | `D001`, `D039` | +2 STRICT TP (`D001`, `D039`) |
| **Group H: Branch Advisory Guard** | `D030` | Eliminates 1 LOOSE False Positive (LOOSE FPR $4.0\% \to 0.0\%$) |
| **Group I: Devanagari Hindi** | 8 rows | Deferred to Step 9 |

Total expected improvement:
- **STRICT Recall (Scam):** $12.0\% \to 40.0\%+$ (on English + Hinglish scams, non-Hindi recall reaches $\sim 60\%-70\%$).
- **LOOSE Recall (Scam):** $52.0\% \to 68.0\%+$ (non-Hindi recall reaches $\sim 100\%$).
- **False-Positive Rate:** STRICT stays $0.0\%$; LOOSE drops from $4.0\% \to 0.0\%$.

---

## 4. Tuning Iteration History

| Iteration | Change / Description | STRICT (P / R / FPR) Before | STRICT (P / R / FPR) After | LOOSE (P / R / FPR) Before | LOOSE (P / R / FPR) After | Dev IDs Fixed | New FP |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| **0** | Baseline (Untuned) | 100.0% / 12.0% / 0.0% | — | 92.9% / 52.0% / 4.0% | — | — | — |
| **1** | **Group 8: Genuine KYC Branch Reminder Guard** (`suppressKycBranchReminders`): Suppresses `KYC_LURE` when message instructs physical branch visit, has 0 URLs, and has no credential requests. | 100.0% / 12.0% / 0.0% | 100.0% / 12.0% / 0.0% | 92.9% / 52.0% / 4.0% | 100.0% / 52.0% / 0.0% | `D030` (eliminated false positive) | None (0) |
| **2** | **Group 7: Independent Cause URL Scoring Tier** (+4 for $\ge 2$ independent causes among brand/typosquat, suspicious TLD, IP, punycode, shortener). | 100.0% / 12.0% / 0.0% | 100.0% / 16.0% / 0.0% | 100.0% / 52.0% / 0.0% | 100.0% / 52.0% / 0.0% | `D013` (promoted to Suspicious) | None (0) |
| **3** | **Group 3: Bounded OTP Wordings & SOV Grammar** (`OTP_REQUEST`): Added synonyms (`verification code`, `secret code`), bounded SOV gap (`[^\n.!?]{0,40}`), and gerund `sharing the OTP`. | 100.0% / 16.0% / 0.0% | 100.0% / 20.0% / 0.0% | 100.0% / 52.0% / 0.0% | 100.0% / 60.0% / 0.0% | `D045` (promoted to Suspicious); `D011`, `D037` (promoted to Caution) | None (0) |
| **4** | **Group 1: New Rule SENSITIVE_INFO_REQUEST** (weight 3): Matches demands for high-risk identity credentials (SIM numbers, Aadhaar, PAN, card numbers) via reply/send. | 100.0% / 20.0% / 0.0% | 100.0% / 20.0% / 0.0% | 100.0% / 60.0% / 0.0% | 100.0% / 64.0% / 0.0% | `D005` (promoted to Caution) | None (0) |
| **5** | **Group 2: New Rule ADVANCE_FEE** (weight 3): Matches advance fee/tax demands for courier clearance, loan disbursal, or package release (`clear customs duty to release`, `fee must be cleared before disbursal`, `clear processing fee to activate delivery`). | 100.0% / 20.0% / 0.0% | 100.0% / 24.0% / 0.0% | 100.0% / 64.0% / 0.0% | 100.0% / 68.0% / 0.0% | `D025` (promoted to Suspicious); `D017` (promoted to Caution) | None (0) |
| **6** | **Group 6: New Rule UNSOLICITED_REFUND** (weight 2): Matches unrequested refund/subsidy lures requiring action (`excess tds ... submit bank details`, `dbt subsidy ... verify karke claim karein`, `mistakenly credited ... return excess amount`). | 100.0% / 24.0% / 0.0% | 100.0% / 32.0% / 0.0% | 100.0% / 68.0% / 0.0% | 100.0% / 68.0% / 0.0% | `D007`, `D019` (promoted to Suspicious) | None (0) |
| **7** | **Group 4: Extend FEAR (Utility Disconnection Threats)** (weight stays 2): Added bounded utility cut patterns (`supply band`, `bijli cut/band`, `power cut tonight`, `disconnection of electricity/power/gas`). | 100.0% / 32.0% / 0.0% | 100.0% / 32.0% / 0.0% | 100.0% / 68.0% / 0.0% | 100.0% / 72.0% / 0.0% | `D035` (promoted to Caution, Hinglish Recall reached 100.0%) | None (0) |
| **8** | **Group 5: Extend IMPERSONATION** (weight stays 2): Added desk/authority patterns (`security dept/department`, `cyber crime cell/branch/desk`, `customs/clearance desk`). | 100.0% / 32.0% / 0.0% | 100.0% / 32.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | Strengthened `D045` (score 4 $\to$ 6) and `D025` | None (0) |
| **9** | **Fix 1: Generalize UNSOLICITED_REFUND** (weight stays 2): Removed cross-sentence gaps; redesigned as strictly within-sentence pair (benefit lure + user action request in SVO and SOV order) with completed-credit guard (`COMPLETED_CREDIT_GUARD_PHRASES`). | 100.0% / 32.0% / 0.0% | 100.0% / 36.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | `D037` (promoted to Suspicious) | None (0) |
| **10** | **Fix 2: Generalize ADVANCE_FEE** (weight stays 2/3): Widened fee vocabulary (documentation, transit insurance, handling, agreement stamp, tariff) with precondition payment verbs (`pay`, `deposit`, `jama karein`) and completed debit/credit guard (`COMPLETED_DEBIT_CREDIT_GUARD_PHRASES`). | 100.0% / 36.0% / 0.0% | 100.0% / 36.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | Verified all 10 paraphrase variants | None (0) |
| **11** | **Fix 3: Contextualize JOB_FEE** (weight stays 3): Constrained `security deposit` to require payment verbs or job/work context within sentence; added completed-credit guard to prevent false positives on utility/rental deposit credits. | 100.0% / 36.0% / 0.0% | 100.0% / 36.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | Verified utility/rental deposit credits stay clear | None (0) |
| **12** | **Fix 4: Negation Guards for SENSITIVE_INFO_REQUEST**: Extended sentence-level negation guards (`NEGATION_GUARD_PHRASES`) to Aadhaar, PAN, identity details, and card credentials with English/Hinglish variants (`never share`, `never disclose`, `never requests`, `kisi ko na batayein`, `kabhi nahi maangta`). Adversarial multi-sentence attacks verified flagged. | 100.0% / 36.0% / 0.0% | 100.0% / 36.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | Genuine bank advisories stay clear | None (0) |
| **13** | **Fix 5: IMPERSONATION Context-Only Evaluation**: Implemented context-only behavior behind `IMPERSONATION_CONTEXT_ONLY = true`. Evaluated dev set metrics with and without it. Strict/Loose recall and FPR are identical (36.0% / 72.0%, 0.0% FPR, 0 dev rows changed). Adopted `IMPERSONATION_CONTEXT_ONLY = true` because genuine messages from real departments stop reaching Caution and dev recall drop is 0.0% ($\le 2\%$). | 100.0% / 36.0% / 0.0% | 100.0% / 36.0% / 0.0% | 100.0% / 72.0% / 0.0% | 100.0% / 72.0% / 0.0% | Genuine department messages stay clear | None (0) |

---

## 5. Known Limitations & Remaining Errors

Following Iterations 1 through 13:
- **English Scam Recall:** LOOSE 100.0% (8/8), STRICT 62.5% (5/8).
- **Hinglish Scam Recall:** LOOSE 100.0% (9/9), STRICT 44.4% (4/9).
- **Hindi Scam Recall:** LOOSE 12.5% (1/8), STRICT 0.0% (0/8) — explicitly deferred to Step 9 Part 2.
- **False-Positive Rate:** 0.0% across all languages (25/25 genuine rows correctly categorized as "No known red flags found").

### Known Limitations:
1. **Devanagari Hindi Patterns (`hi`)**:
   - `D003`, `D009`, `D015`, `D021`, `D027`, `D031`, `D049` (7 remaining rows).
   - *Status:* Hindi detection is designed in `docs/hindi_plan.md` but not implemented because native-speaker review is pending.
2. **Standalone Shortened Links without Keyword Lures (`D029`)**:
   - *"OMG look what they posted about you online bit.ly/4kWhoSaidThis"*
   - Scores 3 $\to$ `Caution`. Bumping single shorteners to +4 would cause false positives on legitimate transaction/delivery SMS notifications that use shorteners.
3. **Single-Signal Scams under STRICT Policy**:
   - Scams that feature only a single isolated rule without secondary pressure or compound URLs (e.g. `D005` with `SENSITIVE_INFO_REQUEST` score 3, `D017` with `ADVANCE_FEE` score 3, `D035` with `FEAR` score 2) score 2–3 (`Caution`). They are 100% captured under the LOOSE policy.
4. **Isolated Authority Mentions under Context-Only Policy**:
   - When `IMPERSONATION_CONTEXT_ONLY = true`, an SMS that only names a government or bank authority without any threat, fee, credential request, or link is categorized as `No known red flags found` to avoid false alarms on legitimate agency announcements. Scams that pair authority with threats (e.g. `D033` with `FEAR`, `D045` with `OTP_REQUEST` + `URGENCY`, `D025` with `ADVANCE_FEE`, `D007` with `UNSOLICITED_REFUND`, `D047` with risky link) score 4–6 $\to$ `Suspicious`.

---

## 6. Hindi Status

- **Architecture & Design:** Hindi (Devanagari) detection is fully specified and designed in `docs/hindi_plan.md`, covering script normalization invariants (NFC, no NFD length drift), word boundary handling using Unicode property lookarounds, combining marks, digit unification (`[0-9०-९]`), and candidate phrase families with negation guards.
- **Review & Implementation State:** Not implemented in detection code. Devanagari detection regex patterns and Hindi explanation templates remain as `TODO`. In `server/data/templates.js`, the `"hi"` template arrays remain empty, and the client UI maintains its English fallback with an explanatory note. Implementation is deferred because native-speaker review is pending.
- **Development Set Impact:** The 7 Devanagari Hindi false negatives on the development set (`D003`, `D009`, `D015`, `D021`, `D027`, `D031`, `D049`) remain listed under Known Limitations.

---

## 7. Test run 1 provenance

On 2026-11-01 at about 14:04 the frozen test set was executed once by accident while a failing guard test was being written (the guard did not exist yet); the engine SHA was the same as in the final Step 8 dev run; no rule has been changed since; the only aggregate numbers that were visible are those in test_run_log.md; this run is treated as the official test result and `--set test` must not be run again unless rules change, in which case it is logged as a post-test change.









