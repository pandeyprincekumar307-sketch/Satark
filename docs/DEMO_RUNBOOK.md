# Satark — Finale Demo Runbook

This runbook is the operational guide and presentation script for the hackathon finale.

---

## 1. Before Leaving (Pre-Flight Checklist)

Verify every item on this checklist on your demo laptop before leaving for the venue:

- [ ] **Node.js Installed:** Use the same Node version that is installed on this laptop (check `node -v`) and do not upgrade it before the finale. Also verify `npm -v`.
- [ ] **Dependencies Installed:**
  - `server/node_modules/` exists (`npm --prefix server install` was run).
  - `client/node_modules/` exists (`npm --prefix client install` was run).
- [ ] **Environment Configuration:**
  - `server/.env` exists (copied from `.env.example`: `PORT=5000`, `HOST=127.0.0.1`, `CLIENT_ORIGIN=http://localhost:5173`, `TRUST_PROXY=false`).
  - `client/.env` exists (copied from `.env.example`: `VITE_API_URL=http://127.0.0.1:5000`).
- [ ] **Production Build Generated:**
  - `client/dist/` exists and is up to date (`npm --prefix client run build`).
  - Verify CSP is injected in `client/dist/index.html`.
- [ ] **All Automated Tests Green:**
  - Server: `npm --prefix server test` (206 tests passing).
  - Client: `npm --prefix client test` (39 tests passing).
- [ ] **Laptop Hardware & Backup:**
  - Laptop fully charged + power adapter packed.
  - Screen recording video file saved directly on the Desktop as fallback.
  - `docs/screenshots/` verified on disk.

---

## 2. Start-Up Order & Operational Troubleshooting

### Step 1: Start Backend Server (Terminal 1)
```powershell
cd server
npm start
```
*Expected Output:*
```
Satark server listening on http://127.0.0.1:5000
```

### Step 2: Start Frontend Preview (Terminal 2)
```powershell
cd client
npm run preview
```
*Expected Output:*
```
➜  Local:   http://127.0.0.1:5173/
```

### Step 3: Open Browser
* Open **`http://localhost:5173`** in Google Chrome or Microsoft Edge.
* **Important:** Always type `localhost:5173`, not `127.0.0.1:5173`. The server's CORS allowlist defaults to `http://localhost:5173`.

### Health Check
Verify backend health in PowerShell:
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/health"
# Returns: @{status=ok}
```

### Troubleshooting: Busy Ports
If port 5000 or 5173 is already in use by a previous process:
```powershell
# Stop process on port 5000
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }

# Stop process on port 5173
Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

### Troubleshooting: CORS Errors
If the browser console displays a CORS block:
1. Check the URL in the browser address bar. If it is `http://127.0.0.1:5173`, change it to `http://localhost:5173`.
2. Confirm `CLIENT_ORIGIN=http://localhost:5173` in `server/.env`.

---

## 3. 3-Minute Demo Script (With Timings)

| Time | Stage | Actions & Talking Points |
| :--- | :--- | :--- |
| **0:00 – 0:30** | **The Problem** | *"Every day, citizens receive deceptive SMS and WhatsApp messages threatening electricity cuts or fake KYC updates. People get tricked because they don't know what to look for, and existing tools either block silently or return opaque numbers. Satark (सतर्क) is a local, explainable scam-message checker that shows citizens the exact red flags before they click or pay."* |
| **0:30 – 1:15** | **KYC Scam Walkthrough** | 1. Click sample button **"KYC scam"**.<br>2. Click **"Analyze message"**.<br>3. Point to **Verbatim Highlights**: *"Notice how Satark highlights the exact traps: 'account block' (fear), 'Turant' (urgency), 'kyc update' (KYC lure), and 'OTP bhejein' (credential demand)."*<br>4. Point to **Forensic Ledger**: *"Every check is auditable. Look at URL reputation: it says 'Unavailable'. The project rule is that the server makes no outbound calls, so URL reputation is shown as unavailable. Unavailable evidence is not safe."*<br>5. Point to **Official Portals**: Direct links to National Cybercrime Helpline 1930, Chakshu, and cybercrime.gov.in. |
| **1:15 – 1:45** | **Genuine Bank Alert & Language** | 1. Click **"Check Another Message"**, then click **"Genuine bank alert"**.<br>2. Click **"Analyze message"**.<br>3. Point to green **"No known red flags found"** verdict: *"Notice the sentence 'Do not share OTP' does NOT trigger an alert because our sentence-level negation guard recognizes institutional safety advisories."*<br>4. Point to the mandatory disclaimer: *"We never claim 100% safe."*<br>5. Toggle the language switch between **EN**, **हिंदी**, and **Hinglish** (noting that Hindi currently displays a "coming soon" placeholder pending native review). |
| **1:45 – 2:30** | **Validation Screen & Honesty** | 1. Click **"How It Works"** in the navigation.<br>2. Explain the three benchmark sets:<br>   - **Dev Set (50 rows):** *"Our training-like set where rules were iteratively tuned."*<br>   - **Probe Set (40 rows):** *"Created as an independent benchmark, but not run yet (will be updated if run before the finale)."*<br>   - **Test Set (60 rows):** *"Frozen generalization benchmark."*<br>3. Toggle between **Strict** and **Loose** views:<br>   - *"Under Strict mode, 0 of the 30 genuine test messages got a red verdict; 7 of 30 got an amber one."*<br>   - *"Under Loose mode, any amber Caution counts as positive — this yields a 23.3% false-warning rate on test (7 of 30 genuine messages got an amber verdict). We deliberately did not look at test errors to tune on them; the test set was built to include genuine messages with scam-like words, so a higher false-warning rate there is expected. This limitation is shown on the Validation screen."* |
| **2:30 – 3:00** | **Limitations & Next Steps** | *"The message is sent from the browser to our own server, analysed in memory, returned in the response, and not stored, not logged and not forwarded to any other service. There are no outbound network calls from the server. Our current limitations: Hindi Devanagari detection is not yet implemented, and paraphrased scams without known keywords are missed. Next steps: Hindi detection after native review, and an offline ML comparison."* |

---

## 4. Backup Plan

1. **Screen Recording:** A full 3-minute video recording of the working UI is stored on the laptop Desktop (`Satark_Demo_Backup.mp4`). If the projector or terminal fails, play this video.
2. **Static Screenshots:** High-resolution desktop and mobile snapshots are available in `docs/screenshots/`:
   - `docs/screenshots/validation_screen_desktop.png`
   - `docs/screenshots/validation_screen_mobile_375.png`
3. **No-Internet Guarantee:** Satark has **zero runtime network dependencies**. If venue Wi-Fi fails completely, the demo runs entirely locally on localhost without interruption.

---

## 5. Judges' Q&A: 12 Honest Answers

### 1. Why use heuristic rules instead of Machine Learning or Deep Learning?
**Answer:** Scam detection for citizens demands that every highlight comes from a rule we can point to, instant execution, the same input always gives the same output, and exact character-level offsets for UI highlighting. Rule heuristics evaluate in about 6 ms for a 2000-character worst-case message in our local test, require no GPU or external network connection, and provide deterministic, auditable decisions.

### 2. How do you handle false positives, and what does the 23.3% test number mean?
**Answer:** Under the strict view, only the red verdict counts, and 0 of 30 genuine test messages got a red verdict. Under the loose view, amber or red counts, and 7 of 30 genuine test messages got a warning (23.3 percent). We do not know the exact reasons because we deliberately did not look at test errors to tune on them; the test set deliberately contains genuine messages with scam-like words, so a higher false-warning rate there is expected; it is a real limitation and it is shown on the Validation screen.

### 3. What are the Dev, Probe, and Test sets, and what are their limitations?
**Answer:** All three sets consist of synthetic benchmark messages written by AI for evaluation. The Dev set (50 rows) was used during rule tuning. The Probe set (40 rows) has been created but has not been run yet (it will be updated if it gets run before the finale). The Test set (60 rows) was frozen to measure generalization. We do not claim real-world carrier accuracy; they represent synthetic AI-generated variations.

### 4. How does Satark guarantee user privacy?
**Answer:** The message is sent from the browser to our own server, analysed in memory, returned in the response, and not stored, not logged and not forwarded to any other service. There are no outbound network calls from the server.

### 5. Why not call a cloud LLM to classify the text?
**Answer:** Detection must stay explainable (every highlight comes from a named rule), the server makes no outbound calls by project rule, and results are repeatable.

### 6. Why does URL reputation say "Unavailable" in the evidence ledger?
**Answer:** The project rule is that the server makes no outbound calls, so URL reputation is shown as unavailable. We adhere to the forensic principle that **unavailable evidence is never reported as safe or negative**. It is explicitly labeled "Unavailable" with a clear disclosure.

### 7. How do verbatim highlights stay aligned with the text?
**Answer:** Our normalization pipeline preserves string length exactly (1:1 index mapping). The frontend highlighter receives exact character ranges `[start, end]` and validates that `indicator.text === submittedText.slice(start, end)` before rendering.

### 8. What security hardening exists on the Express backend?
**Answer:**
* Helmet headers protect HTTP responses.
* A 10 KB body limit blocks oversized payloads.
* A 30 requests per minute rate limit prevents automated abuse.
* TRUST_PROXY is accepted only as false or a small number of hops.
* Exact-match CORS restricts origins without wildcard matching.
* Bounded regexes with every rule under 100 ms on 2000-character adversarial inputs in our tests prevent ReDoS.
* Strict production CSP is enforced without inline scripts.
* XSS-safe rendering ensures user text is never executed as HTML.
* No logging or storage of messages ensures complete user privacy.

### 9. What was the "accidental test run" mentioned on the Validation screen?
**Answer:** On 2026-11-01 at 14:04, the frozen test set was executed once accidentally while writing an automated test-runner guard test (before the guard was saved). The detection engine SHA-256 matched the final development engine, and no detection rules or weights were changed afterwards. Rather than re-running the test set, we froze the file as read-only and logged this single run as the official test record; the file lock and the provenance note exist in eval/EVAL_POLICY.md.

### 10. Why is Hindi (Devanagari) detection not implemented?
**Answer:** The UI has a Hindi option, but it shows the English explanation with a "Hindi explanation coming soon" note, and Devanagari detection is not implemented. A Hindi design exists in docs/hindi_plan.md and waits for native-speaker review.

### 11. Is Satark unique, or does prior art exist?
**Answer:** Similar tools exist in this space: rithik (offline command-line tool, English and Hinglish), Scam Shield (LLM-prompt based), SMS-Shield (fine-tuned small model on Hugging Face), BhashaShield AI (multilingual, explainable), plus Truecaller Scam Checker and government initiatives like Sanchar Saathi / Chakshu. We have not tested these tools and make no claims about their accuracy. We do not claim that Satark is first or unique; Satark is a local, explainable scam-message checker where every highlight comes from a rule we can point to.

### 12. What would you build next?
**Answer:** 
1. Hindi detection after native review, ensuring Devanagari rules are reviewed before releasing them.
2. An offline ML comparison against baseline models to measure heuristic performance systematically.
