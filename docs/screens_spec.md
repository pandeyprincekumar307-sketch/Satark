# Satark — Screens Specification (Section 7)

> Source of Truth: `Satark_Finale_Prep_Kit.pdf` (Section 7) and Stitch Project `13642865178636539877`. Preserved exactly without invention.

---

## 7. Screens and Backend Integration

Stitch designs provide the visual baseline (typography, layout, color tokens). Logic, security boundaries, and API wiring are implemented in React components.

### Screen Mapping Overview

| Screen | Design Reference File | Backend Requirements | Notes & Constraints |
| :--- | :--- | :--- | :--- |
| **1. Analyzer** | `design/screen1_analyzer.html`<br>`design/screen1_analyzer.png` | `POST /api/analyze` triggered on click.<br>Hardcoded sample button payloads in client. | Disabled submit button when textarea is empty.<br>Character counter up to 2,000 characters.<br>Loading spinner state while awaiting response. |
| **2a. Result (Suspicious)** | `design/screen2_suspicious.html`<br>`design/screen2_suspicious.png` | Response data: `category`, `indicators`, `ledger`, `explanation`, `actions`, `officialLinks`. | Render highlights with React `<mark>` elements.<br>Red/amber risk banner with preliminary category.<br>Reason cards and evidence ledger. |
| **2b. Result (Genuine / Safe Variant)** | Derived from Screen 2 structure with green status tokens | Identical API contract; returns `category = "No known red flags found"`. | Green status banner.<br>Mandatory disclaimer note ("not a guarantee of safety").<br>No highlighted text spans. |
| **3. How It Works / Validation** | `design/screen3_validation.html`<br>`design/screen3_validation.png` | Static information page; empirical metrics ingested from `eval/results.md` or JSON. | Fill real numbers once evaluated on test set (never leave placeholder `--` during final presentation). |
| **Extra Reference** | `design/screen_extra.html`<br>`design/screen_extra.png` | Non-MVP prototype concept | Represents an expanded prototype dashboard with OCR, APK scanning, and live threat telemetry (explicitly listed as future scope in PDF Section 1). Retained in `design/` for visual reference only. |

---

### Highlight Rendering Architecture

Backend returns `indicators: [ { "ruleId": "...", "start": number, "end": number, "text": "..." } ]` indexed against the original input text.

```text
Input text: "Aapka KYC aaj expire ho jayega. Turant link kholein aur OTP bhejein..."
                     [-----KYC_LURE-----]     [URGENCY]               [OTP_REQUEST]
Rendering:   [Normal Text] -> [<mark>KYC aaj expire</mark>] -> [Normal Text] -> [<mark>Turant</mark>]...
```

- **Algorithm:**
  1. Sort indicators by `start` index ascending.
  2. Merge any overlapping or adjacent indicator intervals to prevent broken markup or duplicated text.
  3. Slice the original string into an alternating array of plain text spans and `<mark>` React components.
  4. Never use `dangerouslySetInnerHTML` or `innerHTML`.

---

### Required UI States

- **Empty State:** Clean textarea with placeholder, disabled analyze button, sample pills accessible.
- **Loading State:** Disabled button, active loading spinner / "Running Heuristic Engine...".
- **Success State:** Displays Risk Banner, Highlighted Message, Reason Cards, Evidence Ledger, Safety Actions, Report Card.
- **Error States:** Friendly user-facing alerts for network failures, `400` (bad input), `429` (rate limited), and Render cold-start / sleeping backend ("Backend is waking up, please allow up to 30 seconds...").
- **Language Toggle:** Switching between `English`, `हिंदी`, and `Hinglish` instantly toggles displayed explanation strings client-side without re-invoking the API.
- **Privacy Notice:** Visible on every screen: *"Your message is not stored. Satark is not 100% accurate."*
- **Typography & Font Rendering:** Load `Noto Sans` and `Noto Sans Devanagari` (e.g. Google Fonts) to guarantee proper complex text shaping for Devanagari script.

---

### Environment Variables

#### `client/.env`
```env
VITE_API_URL=http://localhost:5000
```
*(On production deploy, update to the active Render backend URL)*

#### `server/.env`
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```
*(On production deploy, update `CLIENT_ORIGIN` to the active Vercel frontend URL)*

