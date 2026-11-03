# Satark Native Hindi (Devanagari) Design Plan

This document establishes the linguistic, orthographic, and architectural specification for adding native Devanagari Hindi support to the Satark scam detection engine.

---

## 1. Technical Issues & Architectural Solutions

| Technical Challenge | Root Cause & Failure Mode | Planned Solution |
| :--- | :--- | :--- |
| **1. JavaScript `\b` Incompatibility** | In JavaScript RegExp, `\b` considers only ASCII `[0-9A-Z_a-z]` as word characters. Devanagari letters (`[\u0900-\u097F]`) are treated as non-word symbols, causing `\b` to fail between spaces and Hindi characters or between syllables. | Use the Unicode `u` flag. Replace ASCII `\b` with Unicode property lookarounds: `(?<![\p{L}\p{M}])` for leading word boundaries and `(?![\p{L}\p{M}])` for trailing boundaries. |
| **2. Combining Marks (Matras & Dependent Vowels)** | Devanagari vowels attach to base consonants as combining marks (`\p{M}`, Unicode range `U+093E`–`U+094F`, `U+0901`–`U+0903`). Naive character slices or character classes can cut across base consonants and matras, creating malformed grapheme clusters. | Ensure all boundary assertions include `\p{M}` so that matching never truncates or begins inside a combining cluster. Use explicit classes supporting optional matras (`[\u093E-\u094C]?`). |
| **3. Length-Preserving Normalization (No NFD)** | NFD decomposition decomposes precomposed characters (e.g. `फ़` `U+092B` + `U+093C` nukta) into multiple code units, corrupting character indices and breaking the invariant that highlight offsets map directly to the original user input. | Maintain strict NFC canonical precomposed normalization without length drift. Handle consonants with nuktas (`क़`, `ख़`, `ग़`, `ज़`, `ड़`, `ढ़`, `फ़`) using dual-representation regex character classes (e.g. `[फफ़]`, `[जज़]`). |
| **4. Anusvara vs. Nasal Conjuncts & Chandrabindu** | Hindi orthography interchanges anusvara (`ं` `U+0902`) with class homorganic nasals (e.g. संपर्क vs सम्पर्क, तुरंत vs तुरन्त, संबंध vs सम्बन्ध) and chandrabindu (`ँ` `U+0901` vs `ं` `U+0902`: पहुँच vs पहुंच). | Support dual spelling variants explicitly in phrase definitions (e.g. `(?:संपर्क|सम्पर्क)`, `(?:तुरंत|तुरन्त)`, `(?:पहुंच|पहुँच)`). |
| **5. Zero-Width Joiner (ZWJ) & Non-Joiner (ZWNJ)** | Soft keyboards, mobile operating systems, and web forms frequently insert `U+200C` (ZWNJ) or `U+200D` (ZWJ) between virama (halant `्` `U+094D`) and consonants to force half-forms or prevent conjuncts. | Insert optional `[\u200C\u200D]?` in conjunct clusters where half-forms or ligatures may occur. |
| **6. Devanagari Digits (`०`–`९`) vs. Latin Digits (`0`–`9`)** | Verification codes, monetary values, time periods, and helpline numbers in Hindi text may be written in Devanagari digits (`[०-९]` `U+0966`–`U+096F`) or standard Latin digits (`[0-9]`). | Define hybrid digit classes for all numerical matchers: `[0-9०-९]`. E.g., `[0-9०-९]{4,8}` for passcodes and `[0-9०-९]+` for amounts. |
| **7. Mixed Scripting (Latin Terms in Hindi Text)** | Indian mobile SMS constantly blends scripts (e.g. "अपना OTP शेयर न करें", "Aadhaar लिंक कराएं", "बिजली बिल pay करें"). | Phrase families must combine Latin loanwords (`OTP`, `KYC`, `PIN`, `CVV`, `link`, `bill`, `app`) seamlessly with Devanagari verbs, prepositions, and nouns. |
| **8. Transliterated English Loanwords** | Scammers and authentic senders frequently phonetically transliterate English technical terms into Devanagari: ओटीपी, केवाईसी, लिंक, अकाउंट, ब्लॉक, पासवर्ड, पिन, सीवीवी, कस्टम्स, रिफंड, सब्सिडी. | Support both transliterated loanwords and native Hindi vocabulary in synonym clusters (e.g. `(?:अकाउंट|खाता)`, `(?:पासवर्ड|पिन|सुरक्षा\s+कोड)`, `(?:सत्यापन|वेरिफिकेशन)`). |
| **9. Sentence Boundaries: Danda (`।`) & Double Danda (`॥`)** | In Hindi, single danda `।` (`U+0964`) and double danda `॥` (`U+0965`) serve as sentence terminators. Negation guards (e.g. "साझा न करें") must NEVER leak across a danda into another sentence, and bounded gaps must not span across sentences. | Add `।` and `॥` to the sentence-splitting regex (`/[^.!?।॥\n\r]+[.!?।॥\n\r]*/gu`) and to all bounded-gap character classes (`[^.!?।॥\n\r]{0,40}`). |
| **10. UTF-16 Code Unit & Index Stability** | JavaScript strings index by UTF-16 code units. Devanagari characters reside in the BMP (1 code unit), but emojis (🚨, ⚠️) are surrogate pairs (2 code units). | Verify that regex offsets execute directly on the untrimmed normalized string so indices match `submittedText.slice(start, end)` byte-for-byte. Add test with leading emojis + Devanagari text. |

---

## 2. Phrase Families, Variants, Negation Guards & Look-Alikes (By Rule)

### 1. `OTP_REQUEST` (Weight 3)
- **Target Concept:** Extraction of one-time authorization passcodes, PINs, passwords, or CVV.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | अपना ओटीपी / पिन / पासवर्ड भेजें | `apna OTP / PIN / password bhejen` | Send your OTP / PIN / password |
  | 6 अंकों का सत्यापन कोड बताएं | `6 ankon ka satyapan code bataen` | Tell 6-digit verification code |
  | प्राप्त कोड दर्ज करें / साझा करें | `prapt code darj karen / sajha karen` | Enter / share received code |
  | सुरक्षा कोड शेयर करें | `suraksha code share karen` | Share security code |
- **Polite & Spelling Variants:** भेजें / भेजिए / भेज दो / भेज दीजिए / बताएं / बताइए / बता दो / साझा करें / शेयर करें / दर्ज करें.
- **Negation Guards:**
  - `किसी को न बताएं` (`kisi ko na bataen` — do not tell anyone)
  - `किसी से साझा न करें` (`kisi se sajha na karen` — do not share with anyone)
  - `बैंक कभी ओटीपी नहीं मांगता` (`bank kabhi OTP nahin mangta` — bank never asks for OTP)
  - `अपना पासवर्ड गुप्त रखें` (`apna password gupt rakhen` — keep your password secret)
- **3 Genuine Look-Alikes (Must NOT Trigger `OTP_REQUEST`):**
  1. *"भारतीय स्टेट बैंक: आपके नेटबैंकिंग लॉगिन का ओटीपी 491028 है। यह 3 मिनट तक मान्य है। बैंक कभी किसी से ओटीपी नहीं मांगता।"*
  2. *"कैनरा बैंक: धन हस्तांतरण हेतु सत्यापन कोड 902814 है। कृपया यह कोड किसी भी व्यक्ति के साथ साझा न करें।"*
  3. *"एचडीएफसी बैंक सुरक्षा संदेश: अपना पासवर्ड या कार्ड पिन हमेशा गुप्त रखें और किसी अनजान व्यक्ति को न बताएं।"*

---

### 2. `URGENCY` (Weight 1)
- **Target Concept:** Artificial time pressure and immediate coercion.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | तुरंत / फ़ौरन | `turant / fauran` | Immediately / at once |
  | जल्दी करें | `jaldi karen` | Hurry up |
  | आज ही | `aaj hi` | Today itself |
  | 24 घंटे के अंदर / भीतर | `24 ghante ke andar / bheetar` | Within 24 hours |
  | आखिरी मौका | `aakhiri mauka` | Last chance |
  | अभी के अभी | `abhi ke abhi` | Right now |
- **3 Genuine Look-Alikes (Must NOT Trigger Unfair Penalties):**
  1. *"अमेज़न इंडिया: आपकी पसंदीदा पुस्तक पर आज ही 20% की छूट उपलब्ध है। विवरण देखें amazon.in पर।"*
  2. *"बीएसएनएल: आपका मासिक प्लान 24 घंटे के अंदर समाप्त हो जाएगा। निर्बाध सेवा हेतु रिचार्ज करें: bsnl.co.in"*
  3. *"दिल्ली मेट्रो: स्वतंत्रता दिवस पर सुरक्षा जांच के कारण कृपया स्टेशन पर थोड़ा जल्दी पहुंचें।"*

---

### 3. `KYC_LURE` (Weight 2)
- **Target Concept:** Coercive threats of account blockage or service freeze due to pending KYC.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | केवाईसी अपडेट करें / कराएं | `KYC update karen / karaen` | Update / renew KYC |
  | केवाईसी अधूरी / पेंडिंग है | `KYC adhoori / pending hai` | KYC is incomplete / pending |
  | पैन कार्ड लिंक करें | `PAN card link karen` | Link PAN card |
  | आधार लिंक कराएं | `Aadhaar link karaen` | Link Aadhaar card |
  | खाता फ्रीज हो जाएगा | `khata freeze ho jayega` | Account will be frozen |
  | खाता चालू रखने हेतु | `khata chalu rakhne hetu` | To keep account active |
- **Negation & Branch Guards:**
  - `शाखा में जाकर ... कराएं` (`shakha mein jaakar ... karaen` — visit branch to complete)
  - `बैंक कभी ऑनलाइन लिंक से केवाईसी नहीं कराता` (`bank kabhi online link se KYC nahin karata`)
- **3 Genuine Look-Alikes (Must NOT Trigger `KYC_LURE`):**
  1. *"यूनियन बैंक ऑफ इंडिया: अपने खाते का आवधिक केवाईसी नवीनीकरण कराने हेतु मूल आधार व पैन के साथ निकटतम शाखा में संपर्क करें।"*
  2. *"बैंक ऑफ बड़ौदा: आरबीआई नियमानुसार केवाईसी आवश्यक है। बैंक कभी भी एसएमएस में लिंक भेजकर केवाईसी नहीं कराता।"*
  3. *"सेंट्रल बैंक: प्रिय खाताधारक, निरंतर सेवा हेतु अपनी गृह शाखा में नया पता प्रमाण पत्र जमा कराएं।"*

---

### 4. `FEAR` (Weight 2)
- **Target Concept:** Intimidation via account suspension, electricity cutoff, police arrests, or legal notices.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | खाता बंद कर दिया जाएगा | `khata band kar diya jayega` | Account will be closed |
  | सिम कार्ड ब्लॉक | `SIM card block` | SIM card blocked |
  | कानूनी कार्रवाई की जाएगी | `kanooni karravayi ki jayegi` | Legal action will be taken |
  | गिरफ्तारी / अरेस्ट वारंट | `giriftari / arrest warrant` | Arrest / arrest warrant |
  | पुलिस केस / एफआईआर | `police case / FIR` | Police case / FIR registered |
  | बिजली काट दी जाएगी / विद्युत विच्छेद | `bijli kaat di jayegi / vidyut vichhed` | Power supply will be severed |
  | आपूर्ति बंद | `aapoorti band` | Supply terminated |
- **Negation Guards:**
  - `अनुसूचित रखरखाव` (`anusoocheet rakhrakhav` — scheduled maintenance)
  - `मरम्मत कार्य के कारण बाधित` (`marammat karya ke karan badhit` — interrupted due to repairs)
- **3 Genuine Look-Alikes (Must NOT Trigger `FEAR`):**
  1. *"टाटा पावर: सेक्टर 15 में रविवार को प्रातः 10 से दोपहर 2 बजे तक सबस्टेशन रखरखाव के कारण विद्युत आपूर्ति बाधित रहेगी।"*
  2. *"दिल्ली जल बोर्ड सूचना: मुख्य पाइपलाइन मरम्मत के चलते कल सुबह जलापूर्ति सीमित रहेगी, असुविधा के लिए खेद है।"*
  3. *"आईसीआईसीआई बैंक: सुरक्षा कारणों से यदि आपका कार्ड खो गया है तो इसे आईमोबाइल ऐप से तुरंत ब्लॉक करें।"*

---

### 5. `FAKE_REWARD` (Weight 2)
- **Target Concept:** Deceptive claims of lottery winnings, lucky draw cash, or contest rewards.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | लॉटरी जीती है / विजेता चुने गए | `lottery jeeti hai / vijeta chune gaye` | Won lottery / chosen winner |
  | लकी ड्रा में इनाम | `lucky draw mein inaam` | Prize in lucky draw |
  | बधाई! आपने जीता है | `badhai! aapne jeeta hai` | Congratulations! You won |
  | नकद पुरस्कार / कैश प्राइज | `nakad puraskar / cash prize` | Cash prize |
  | केबीसी महा-इनाम | `KBC maha-inaam` | KBC grand prize |
- **3 Genuine Look-Alikes (Must NOT Trigger `FAKE_REWARD`):**
  1. *"मिंत्रा: समर सेल में खरीदारी करने पर 500 रिवॉर्ड पॉइंट्स आपके खाते में जोड़ दिए गए हैं।"*
  2. *"टाटा न्यू: बधाई! आपके यूटिलिटी बिल भुगतान पर 50 न्यूकॉइन्स का कैशबैक क्रेडिट हुआ है।"*
  3. *"इंडियन ऑयल: अपने एलपीजी सिलेंडर की बुकिंग पर डिजिटल भुगतान ऑफर का विवरण indane.co.in पर देखें।"*

---

### 6. `JOB_FEE` (Weight 3)
- **Target Concept:** Advance-fee employment scams, work-from-home deposits, or typing job fees.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | घर बैठे काम / वर्क फ्रॉम होम | `ghar baithe kaam / work from home` | Work from home |
  | सरल टाइपिंग कार्य | `saral typing karya` | Simple typing job |
  | प्रतिदिन कमाई ₹1500–₹3000 | `pratidin kamayi Rs 1500-3000` | Daily income Rs 1500-3000 |
  | पंजीकरण शुल्क / रजिस्ट्रेशन फीस | `panjiyan shulk / registration fees` | Registration fee |
  | कार्य सामग्री / किट शुल्क जमा करें | `karya samagri / kit shulk jama karen` | Deposit material / kit fee |
  | शुरू करने हेतु पहले पैसे भेजें | `shuru karne hetu pehle paise bhejen` | Send money before starting |
- **3 Genuine Look-Alikes (Must NOT Trigger `JOB_FEE`):**
  1. *"कर्मचारी चयन आयोग (SSC): संयुक्त स्नातक स्तरीय परीक्षा 2026 की आधिकारिक अधिसूचना ssc.gov.in पर जारी।"*
  2. *"राष्ट्रीय कौशल विकास निगम (NSDC): युवाओं के लिए निःशुल्क तकनीकी प्रशिक्षण कार्यक्रम। कोई शुल्क नहीं।"*
  3. *"इन्फोसिस करियर: आपके आवेदन की समीक्षा कर ली गई है। अगला तकनीकी साक्षात्कार 05-नवंबर को निर्धारित है।"*

---

### 7. `IMPERSONATION` (Weight 2)
- **Target Concept:** Impersonating regulatory bodies, police agencies, customs, or utility desks.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | भारतीय रिज़र्व बैंक (RBI) | `Bharatiya Reserve Bank` | Reserve Bank of India |
  | केंद्रीय जांच ब्यूरो (CBI) | `Kendriya Jaanch Bureau` | Central Bureau of Investigation |
  | दूरसंचार विभाग / ट्राई (TRAI) | `Doorsanchar Vibhag / TRAI` | Telecom Regulatory Authority |
  | आयकर विभाग | `Aaykar Vibhag` | Income Tax Department |
  | प्रवर्तन निदेशालय (ED) | `Pravartan Nideshalaya` | Enforcement Directorate |
  | नारकोटिक्स कंट्रोल ब्यूरो (NCB) | `Narcotics Control Bureau` | Narcotics Control Bureau |
  | साइबर क्राइम सेल / साइबर पुलिस | `Cyber Crime Cell / Cyber Police` | Cyber Crime Cell |
  | सीमा शुल्क अधिकारी / कस्टम्स डेस्क | `seema shulk adhikari / customs desk` | Customs officer / clearance desk |
- **3 Genuine Look-Alikes (Must NOT Trigger `IMPERSONATION` Unfairly):**
  1. *"आयकर विभाग: वित्तीय वर्ष 2025-26 के लिए आपका आयकर रिटर्न सफलतापूर्वक ई-वेरिफाई हो गया है।"*
  2. *"आरबीआई जन-जागरूकता: रिज़र्व बैंक किसी भी व्यक्ति को लॉटरी या विदेशी फंड देने का वादा नहीं करता।"*
  3. *"भारतीय डाक: पार्सल #IN481920 सीमा शुल्क परीक्षण के पश्चात आपके पते पर वितरण हेतु भेजा गया है।"*

---

### 8. `LOAN_FEE` (Weight 2)
- **Target Concept:** Unsolicited loan approvals demanding upfront stamp duty, insurance, or processing fees.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | बिना दस्तावेज तत्काल ऋण स्वीकृत | `bina dastavez tatkal rin sweekrit` | Instant loan approved without docs |
  | लोन पास हो गया है | `loan pass ho gaya hai` | Loan has been approved |
  | फाइल चार्ज / प्रोसेसिंग शुल्क जमा करें | `file charge / processing shulk jama karen` | Deposit file charge / processing fee |
  | ऋण राशि वितरण हेतु बीमा शुल्क दें | `rin rashi vitran hetu bima shulk dein` | Pay insurance fee for disbursal |
  | स्टांप ड्यूटी / स्टाम्प टैक्स भरें | `stamp duty / stamp tax bharen` | Pay stamp duty / stamp tax |
- **3 Genuine Look-Alikes (Must NOT Trigger `LOAN_FEE`):**
  1. *"बैंक ऑफ इंडिया: आपके गृह ऋण खाता XX4918 की इस माह की ईएमआई ₹18,450 सफलतापूर्वक डेबिट हो गई है।"*
  2. *"एसबीआई पर्सनल लोन: आपका मासिक ऋण खाता विवरण पोर्टल पर उपलब्ध है। ब्याज दर 10.5% प्रतिवर्ष।"*
  3. *"पंजाब नेशनल बैंक: आपके शिक्षा ऋण का वार्षिक ब्याज प्रमाण पत्र नेटबैंकिंग से डाउनलोड करें।"*

---

### 9. `UPI_COLLECT` (Weight 3)
- **Target Concept:** Deceptive collect requests or asking users to input their UPI PIN to receive money.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | पैसे प्राप्त करने हेतु यूपीआई पिन डालें | `paise prapt karne hetu UPI PIN dalein` | Enter UPI PIN to receive money |
  | कलेक्ट रिक्वेस्ट स्वीकार करें | `collect request sweekar karen` | Accept collect request |
  | रिफंड पाने के लिए पिन दर्ज करें | `refund pane ke liye PIN darj karen` | Enter PIN to get refund |
  | क्यूआर कोड स्कैन करके पैसे लें | `QR code scan karke paise lein` | Scan QR code to receive money |
- **Negation Guards:**
  - `पैसे पाने के लिए पिन की आवश्यकता नहीं होती` (`paise pane ke liye PIN ki aavashyakta nahin hoti` — PIN not required to receive funds)
- **3 Genuine Look-Alikes (Must NOT Trigger `UPI_COLLECT`):**
  1. *"एनपीसीआई सतर्कता: ध्यान दें, यूपीआई द्वारा किसी से पैसे प्राप्त करने के लिए कभी भी पिन डालने की आवश्यकता नहीं होती।"*
  2. *"गूगल पे: शर्मा किराना स्टोर को ₹350 का भुगतान सफल रहा। संदर्भ संख्या: 849102849102।"*
  3. *"पेटीएम मर्चेंट: आज की कुल प्राप्ति ₹4,200 आपके बैंक खाते में कल सुबह 6:00 बजे सेटल कर दी जाएगी।"*

---

### 10. `SENSITIVE_INFO_REQUEST` (Weight 3)
- **Target Concept:** Harvesting sensitive national identifiers (Aadhaar, PAN, SIM ICCID, card digits) via reply.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | आधार नंबर एसएमएस द्वारा भेजें | `Aadhaar number SMS dwara bhejen` | Send Aadhaar number via SMS |
  | पैन कार्ड नंबर लिखकर रिप्लाई करें | `PAN card number likhkar reply karen` | Reply writing PAN card number |
  | 20 अंकों का सिम नंबर भेजें | `20 ankon ka SIM number bhejen` | Send 20-digit SIM number |
  | जन्मतिथि व पहचान विवरण भेजें | `janmtithi va pehchan vivaran bhejen` | Send DOB and identity details |
  | कार्ड नंबर व एक्सपायरी शेयर करें | `card number va expiry share karen` | Share card number and expiry |
- **Negation Guards:**
  - `बैंक कभी एसएमएस पर निजी दस्तावेज नहीं मांगता` (`bank kabhi SMS par niji dastavez nahin mangta`)
- **3 Genuine Look-Alikes (Must NOT Trigger `SENSITIVE_INFO_REQUEST`):**
  1. *"यूआईडीएआई सूचना: आपका आधार सफलतापूर्वक जन-सेवा केंद्र पर बायोमेट्रिक द्वारा प्रमाणीकृत हुआ।"*
  2. *"एनएसडीएल: आपके पैन कार्ड पते में संशोधन का अनुरोध स्वीकार कर लिया गया है। स्थिति tin-nsdl.com पर देखें।"*
  3. *"एयरटेल: आपका बिलिंग चक्र पूरा हुआ। ई-बिल पीडीएफ खोलने का पासवर्ड आपके नाम के प्रथम 4 अक्षर हैं।"*

---

### 11. `ADVANCE_FEE` (Weight 3)
- **Target Concept:** Mandating upfront fees to release impounded parcels, unlock funds, or activate accounts.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | पार्सल छुड़ाने हेतु कस्टम ड्यूटी भरें | `parcel chhudane hetu customs duty bharen` | Pay customs duty to release parcel |
  | पार्सल रिलीज / अनब्लॉक करने का शुल्क दें | `parcel release / unblock karne ka shulk dein` | Give fee to release / unblock parcel |
  | क्लीयरेंस चार्ज जमा करें | `clearance charge jama karen` | Deposit clearance charge |
  | गेट पास शुल्क अदा करें | `gate pass shulk ada karen` | Pay gate pass fee |
  | राशि वितरण से पहले टैक्स जमा करें | `rashi vitran se pehle tax jama karen` | Deposit tax prior to disbursement |
- **3 Genuine Look-Alikes (Must NOT Trigger `ADVANCE_FEE`):**
  1. *"भारतीय डाक: अंतरराष्ट्रीय पार्सल EA892018421IN का सीमा शुल्क ₹380 डाकघर काउंटर पर अदा किया गया।"*
  2. *"डीटीडीसी कूरियर: कंसाइनमेंट #D8920194 आज वितरण के लिए निकला है। कोई अतिरिक्त शुल्क देय नहीं है।"*
  3. *"कैनरा बैंक: आपके खाते से वार्षिक लॉकर रेंट शुल्क ₹2,000 सफलतापूर्वक डेबिट किया गया है।"*

---

### 12. `UNSOLICITED_REFUND` (Weight 2)
- **Target Concept:** Luring victims with unexpected tax refunds, subsidies, or mistaken transfer reverse claims.
- **Phrase Families:**
  | Devanagari Phrase | Roman Transliteration | English Meaning |
  | :--- | :--- | :--- |
  | गलती से पैसे ट्रांसफर हो गए / भेज दिए | `galti se paise transfer ho gaye / bhej diye` | Sent / transferred money by mistake |
  | अतिरिक्त राशि वापस लौटाएं / भेजें | `atirikta rashi vapas lautaen / bhejen` | Return / send back excess amount |
  | बकाया गैस सब्सिडी क्लेम करें | `bakaya gas subsidy claim karen` | Claim overdue gas subsidy |
  | रिफंड पाने हेतु बैंक विवरण सत्यापित करें | `refund pane hetu bank vivaran satyapit karen` | Verify bank details to get refund |
  | अतिरिक्त टैक्स रिफंड स्वीकृत हुआ है | `atirikta tax refund sweekrit hua hai` | Excess tax refund approved |
- **Negation Guards:**
  - `खाते में रिफंड जमा (क्रेडिट) कर दिया गया है` (`khate mein refund jama kar diya gaya hai` — refund credited to account)
  - `रिफंड सफलतापूर्वक भेज दिया गया है` (`refund safaltapoorvak bhej diya gaya hai` — refund sent successfully)
- **3 Genuine Look-Alikes (Must NOT Trigger `UNSOLICITED_REFUND`):**
  1. *"आईआरसीटीसी: ट्रेन रद्द होने के कारण टिकट रिफंड ₹850 आपके बैंक खाते में जमा (क्रेडिट) कर दिया गया है।"*
  2. *"फ्लिपकार्ट: लौटाए गए सामान का रिफंड ₹1,299 आपके मूल भुगतान माध्यम में 2 कार्यदिवसों में पहुंचेगा।"*
  3. *"भारत गैस: अक्टूबर माह की एलपीजी सब्सिडी ₹245 सीधे आपके बैंक खाते में अंतरित कर दी गई है।"*

---

## 3. Hindi Templates & Response Strings

### Rule Explanations (One Short Everyday Sentence Each)
1. **`OTP_REQUEST`**: *"संदेश में आपका गुप्त ओटीपी, पासवर्ड या पिन मांगा जा रहा है।"*
2. **`URGENCY`**: *"संदेश में तुरंत कार्रवाई करने का अनुचित दबाव बनाया जा रहा है।"*
3. **`KYC_LURE`**: *"केवाईसी समाप्त होने या खाता फ्रीज होने का डर दिखाकर फंसाने का प्रयास है।"*
4. **`FEAR`**: *"खाता बंद करने, बिजली काटने या कानूनी कार्रवाई की धमकी दी जा रही है।"*
5. **`FAKE_REWARD`**: *"लॉटरी, इनाम या अप्रत्याशित कैशबैक का झांसा दिया जा रहा है।"*
6. **`JOB_FEE`**: *"घर बैठे काम या नौकरी के नाम पर पहले पैसे या पंजीकरण शुल्क मांगा जा रहा है।"*
7. **`IMPERSONATION`**: *"बैंक, सरकारी विभाग, पुलिस या कूरियर अधिकारी होने का झूठा ढोंग किया जा रहा है।"*
8. **`LOAN_FEE`**: *"आसान ऋण देने के बहाने पहले फाइल चार्ज या प्रोसेसिंग फीस मांगी जा रही है।"*
9. **`UPI_COLLECT`**: *"पैसे पाने के नाम पर यूपीआई पिन डालने या कलेक्ट रिक्वेस्ट स्वीकार करने को कहा जा रहा है।"*
10. **`SENSITIVE_INFO_REQUEST`**: *"एसएमएस के जवाब में आधार, पैन या सिम कार्ड जैसे निजी दस्तावेज मांगे जा रहे हैं।"*
11. **`ADVANCE_FEE`**: *"पार्सल छुड़ाने, ऋण जारी करने या सेवा शुरू करने हेतु पहले शुल्क मांगा जा रहा है।"*
12. **`UNSOLICITED_REFUND`**: *"गलती से पैसे आने या सब्सिडी/रिफंड का झांसा देकर बैंक विवरण मांगे जा रहे हैं।"*

### Four Safety Actions in Everyday Hindi
1. **`action_no_share`**: *"अपना ओटीपी, पिन या पासवर्ड किसी से भी साझा न करें।"*
2. **`action_no_click`**: *"संदेश में दिए गए किसी भी अनजान या संदिग्ध लिंक पर क्लिक न करें।"*
3. **`action_verify_official`**: *"केवल आधिकारिक ऐप, बैंक शाखा या अधिकृत वेबसाइट से ही पुष्टि करें।"*
4. **`action_report`**: *"धोखाधड़ी की शिकायत तुरंत 1930 राष्ट्रीय साइबर हेल्पलाइन या चक्षु पोर्टल पर दर्ज करें।"*

### Evaluation & Forensic Disclaimer in Hindi
*"यह विश्लेषण केवल सूचनात्मक और शैक्षिक उद्देश्य के लिए है; कोई भी व्यक्तिगत जानकारी साझा करने से पहले स्वयं सतर्कता बरतें।"*

