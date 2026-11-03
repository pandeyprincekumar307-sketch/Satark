# Satark Devanagari Hindi Human Review Sheet

This review sheet is prepared for a native Hindi speaker / linguistic reviewer to audit, refine, and sign off on all proposed Devanagari detection phrases and explanatory response templates.

> **Status Flag:** All rows are currently marked as `UNVERIFIED`. The human reviewer must inspect each row, change `UNVERIFIED` to `APPROVED` or `REJECTED`, and note any required natural dialect corrections in the `Correction` column.

---

## Table 1: Detection Phrase Families by Rule ID

| Rule ID | Hindi Phrase | English Meaning | OK? | Correction |
| :--- | :--- | :--- | :---: | :--- |
| `OTP_REQUEST` | अपना ओटीपी भेजें / भेजिए | Send your OTP | UNVERIFIED | |
| `OTP_REQUEST` | 6 अंकों का सत्यापन कोड बताएं | Tell the 6-digit verification code | UNVERIFIED | |
| `OTP_REQUEST` | सुरक्षा कोड साझा करें / शेयर करें | Share security code | UNVERIFIED | |
| `OTP_REQUEST` | प्राप्त पिन दर्ज करें | Enter received PIN | UNVERIFIED | |
| `OTP_REQUEST` | पासवर्ड किसी को न बताएं (Guard) | Do not tell password to anyone (Negation) | UNVERIFIED | |
| `OTP_REQUEST` | बैंक कभी ओटीपी नहीं मांगता (Guard) | Bank never asks for OTP (Negation) | UNVERIFIED | |
| `URGENCY` | तुरंत / फ़ौरन | Immediately / at once | UNVERIFIED | |
| `URGENCY` | जल्दी करें | Hurry up | UNVERIFIED | |
| `URGENCY` | आज ही | Today itself | UNVERIFIED | |
| `URGENCY` | 24 घंटे के अंदर / भीतर | Within 24 hours | UNVERIFIED | |
| `URGENCY` | आखिरी मौका | Last chance | UNVERIFIED | |
| `URGENCY` | अभी के अभी | Right now | UNVERIFIED | |
| `KYC_LURE` | केवाईसी अपडेट करें / कराएं | Update / complete KYC | UNVERIFIED | |
| `KYC_LURE` | केवाईसी पेंडिंग / अधूरी है | KYC is pending / incomplete | UNVERIFIED | |
| `KYC_LURE` | पैन कार्ड लिंक करें | Link PAN card | UNVERIFIED | |
| `KYC_LURE` | आधार लिंक कराएं | Link Aadhaar card | UNVERIFIED | |
| `KYC_LURE` | खाता फ्रीज हो जाएगा | Account will be frozen | UNVERIFIED | |
| `KYC_LURE` | खाता चालू रखने हेतु | In order to keep account active | UNVERIFIED | |
| `KYC_LURE` | शाखा में जाकर कराएं (Guard) | Visit branch to complete (Guard) | UNVERIFIED | |
| `FEAR` | खाता बंद कर दिया जाएगा | Account will be closed / terminated | UNVERIFIED | |
| `FEAR` | सिम कार्ड ब्लॉक | SIM card blocked | UNVERIFIED | |
| `FEAR` | कानूनी कार्रवाई की जाएगी | Legal action will be taken | UNVERIFIED | |
| `FEAR` | गिरफ्तारी / अरेस्ट वारंट | Arrest / arrest warrant | UNVERIFIED | |
| `FEAR` | पुलिस केस / एफआईआर दर्ज | Police case / FIR registered | UNVERIFIED | |
| `FEAR` | बिजली काट दी जाएगी / विद्युत विच्छेद | Electricity supply will be severed | UNVERIFIED | |
| `FEAR` | आपूर्ति बंद | Supply cutoff | UNVERIFIED | |
| `FEAR` | नियमित रखरखाव कार्य (Guard) | Scheduled maintenance work (Guard) | UNVERIFIED | |
| `FAKE_REWARD` | लॉटरी जीती है / विजेता चुने गए | Won lottery / selected as winner | UNVERIFIED | |
| `FAKE_REWARD` | लकी ड्रा में इनाम | Prize in lucky draw | UNVERIFIED | |
| `FAKE_REWARD` | बधाई! आपने जीता है | Congratulations! You have won | UNVERIFIED | |
| `FAKE_REWARD` | नकद पुरस्कार / कैश प्राइज | Cash prize | UNVERIFIED | |
| `FAKE_REWARD` | केबीसी महा-इनाम | KBC grand prize | UNVERIFIED | |
| `JOB_FEE` | घर बैठे काम / वर्क फ्रॉम होम | Work from home | UNVERIFIED | |
| `JOB_FEE` | सरल टाइपिंग कार्य | Simple typing work | UNVERIFIED | |
| `JOB_FEE` | प्रतिदिन कमाई ₹1500–₹3000 | Daily earnings Rs 1500–3000 | UNVERIFIED | |
| `JOB_FEE` | पंजीकरण शुल्क / रजिस्ट्रेशन फीस | Registration fee | UNVERIFIED | |
| `JOB_FEE` | कार्य सामग्री / किट शुल्क जमा करें | Deposit work material / kit fee | UNVERIFIED | |
| `JOB_FEE` | कार्य शुरू करने हेतु पहले पैसे भेजें | Send money first to start work | UNVERIFIED | |
| `IMPERSONATION` | भारतीय रिज़र्व बैंक (RBI) | Reserve Bank of India | UNVERIFIED | |
| `IMPERSONATION` | केंद्रीय जांच ब्यूरो (CBI) | Central Bureau of Investigation | UNVERIFIED | |
| `IMPERSONATION` | दूरसंचार विभाग / ट्राई (TRAI) | Department of Telecom / TRAI | UNVERIFIED | |
| `IMPERSONATION` | आयकर विभाग | Income Tax Department | UNVERIFIED | |
| `IMPERSONATION` | प्रवर्तन निदेशालय (ED) | Enforcement Directorate | UNVERIFIED | |
| `IMPERSONATION` | नारकोटिक्स कंट्रोल ब्यूरो (NCB) | Narcotics Control Bureau | UNVERIFIED | |
| `IMPERSONATION` | साइबर क्राइम सेल / साइबर पुलिस | Cyber Crime Cell / Cyber Police | UNVERIFIED | |
| `IMPERSONATION` | सीमा शुल्क अधिकारी / कस्टम्स डेस्क | Customs officer / clearance desk | UNVERIFIED | |
| `LOAN_FEE` | बिना दस्तावेज तत्काल ऋण स्वीकृत | Instant loan approved without documents | UNVERIFIED | |
| `LOAN_FEE` | लोन पास हो गया है | Loan has been approved | UNVERIFIED | |
| `LOAN_FEE` | फाइल चार्ज / प्रोसेसिंग शुल्क जमा करें | Deposit file charge / processing fee | UNVERIFIED | |
| `LOAN_FEE` | ऋण राशि वितरण हेतु बीमा शुल्क दें | Pay insurance fee for loan disbursal | UNVERIFIED | |
| `LOAN_FEE` | स्टांप ड्यूटी / स्टाम्प टैक्स भरें | Pay stamp duty / stamp tax | UNVERIFIED | |
| `UPI_COLLECT` | पैसे प्राप्त करने हेतु यूपीआई पिन डालें | Enter UPI PIN to receive money | UNVERIFIED | |
| `UPI_COLLECT` | कलेक्ट रिक्वेस्ट स्वीकार करें | Accept collect request | UNVERIFIED | |
| `UPI_COLLECT` | रिफंड पाने के लिए पिन दर्ज करें | Enter PIN to receive refund | UNVERIFIED | |
| `UPI_COLLECT` | क्यूआर कोड स्कैन करके पैसे प्राप्त करें | Scan QR code to receive money | UNVERIFIED | |
| `UPI_COLLECT` | पैसे पाने के लिए पिन नहीं लगता (Guard) | PIN is not needed to receive money (Guard) | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | आधार नंबर एसएमएस द्वारा भेजें | Send Aadhaar number via SMS | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | पैन कार्ड नंबर लिखकर रिप्लाई करें | Reply writing PAN card number | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | 20 अंकों का सिम नंबर भेजें | Send 20-digit SIM number | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | जन्मतिथि व पहचान विवरण भेजें | Send date of birth and identity details | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | कार्ड नंबर व एक्सपायरी शेयर करें | Share card number and expiry date | UNVERIFIED | |
| `ADVANCE_FEE` | पार्सल छुड़ाने हेतु कस्टम ड्यूटी भरें | Pay customs duty to release parcel | UNVERIFIED | |
| `ADVANCE_FEE` | पार्सल रिलीज / अनब्लॉक करने का शुल्क दें | Pay fee to release / unlock parcel | UNVERIFIED | |
| `ADVANCE_FEE` | क्लीयरेंस चार्ज जमा करें | Deposit clearance charge | UNVERIFIED | |
| `ADVANCE_FEE` | गेट पास शुल्क अदा करें | Pay gate pass fee | UNVERIFIED | |
| `ADVANCE_FEE` | राशि वितरण से पहले टैक्स जमा करें | Deposit tax prior to fund disbursal | UNVERIFIED | |
| `UNSOLICITED_REFUND` | गलती से पैसे ट्रांसफर हो गए / भेज दिए | Transferred / sent money by mistake | UNVERIFIED | |
| `UNSOLICITED_REFUND` | अतिरिक्त राशि वापस लौटाएं / भेजें | Return / send back excess amount | UNVERIFIED | |
| `UNSOLICITED_REFUND` | बकाया गैस सब्सिडी क्लेम करें | Claim pending gas subsidy | UNVERIFIED | |
| `UNSOLICITED_REFUND` | रिफंड पाने हेतु बैंक विवरण सत्यापित करें | Verify bank details to get refund | UNVERIFIED | |
| `UNSOLICITED_REFUND` | अतिरिक्त टैक्स रिफंड स्वीकृत हुआ है | Excess tax refund has been approved | UNVERIFIED | |
| `UNSOLICITED_REFUND` | खाते में रिफंड जमा कर दिया है (Guard) | Refund has been credited to account (Guard) | UNVERIFIED | |

---

## Table 2: User-Facing Hindi Templates & Educational Strings

| Rule ID / Key | Hindi Template | English Meaning | OK? | Correction |
| :--- | :--- | :--- | :---: | :--- |
| `OTP_REQUEST` | संदेश में आपका गुप्त ओटीपी, पासवर्ड या पिन मांगा जा रहा है। | The message asks for your secret OTP, password, or PIN. | UNVERIFIED | |
| `URGENCY` | संदेश में तुरंत कार्रवाई करने का अनुचित दबाव बनाया जा रहा है। | Unreasonable pressure is being applied to act immediately. | UNVERIFIED | |
| `KYC_LURE` | केवाईसी समाप्त होने या खाता फ्रीज होने का डर दिखाकर फंसाने का प्रयास है। | Attempting to lure by creating fear of KYC expiry or account freeze. | UNVERIFIED | |
| `FEAR` | खाता बंद करने, बिजली काटने या कानूनी कार्रवाई की धमकी दी जा रही है। | Threatens account closure, power cutoff, or legal action. | UNVERIFIED | |
| `FAKE_REWARD` | लॉटरी, इनाम या अप्रत्याशित कैशबैक का झांसा दिया जा रहा है। | Enticing with a fake lottery, reward, or unexpected cashback. | UNVERIFIED | |
| `JOB_FEE` | घर बैठे काम या नौकरी के नाम पर पहले पैसे या पंजीकरण शुल्क मांगा जा रहा है। | Demands advance registration fee or money for work from home. | UNVERIFIED | |
| `IMPERSONATION` | बैंक, सरकारी विभाग, पुलिस या कूरियर अधिकारी होने का झूठा ढोंग किया जा रहा है। | Falsely posing as bank, government, police, or courier officials. | UNVERIFIED | |
| `LOAN_FEE` | आसान ऋण देने के बहाने पहले फाइल चार्ज या प्रोसेसिंग फीस मांगी जा रही है। | Asks for advance file or processing fee under pretext of loan. | UNVERIFIED | |
| `UPI_COLLECT` | पैसे पाने के नाम पर यूपीआई पिन डालने या कलेक्ट रिक्वेस्ट स्वीकार करने को कहा जा रहा है। | Asking to enter UPI PIN or accept collect request to receive money. | UNVERIFIED | |
| `SENSITIVE_INFO_REQUEST` | एसएमएस के जवाब में आधार, पैन या सिम कार्ड जैसे निजी दस्तावेज मांगे जा रहे हैं। | Asking for private IDs like Aadhaar, PAN, or SIM via SMS reply. | UNVERIFIED | |
| `ADVANCE_FEE` | पार्सल छुड़ाने, ऋण जारी करने या सेवा शुरू करने हेतु पहले शुल्क मांगा जा रहा है। | Upfront fee demanded to release parcel, disburse loan, or start service. | UNVERIFIED | |
| `UNSOLICITED_REFUND` | गलती से पैसे आने या सब्सिडी/रिफंड का झांसा देकर बैंक विवरण मांगे जा रहे हैं। | Asks for bank details on pretext of mistaken credit, subsidy, or refund. | UNVERIFIED | |
| `action_no_share` | अपना ओटीपी, पिन या पासवर्ड किसी से भी साझा न करें। | Never share your OTP, PIN, or password with anyone. | UNVERIFIED | |
| `action_no_click` | संदेश में दिए गए किसी भी अनजान या संदिग्ध लिंक पर क्लिक न करें। | Never click on any unknown or suspicious link in the message. | UNVERIFIED | |
| `action_verify_official` | केवल आधिकारिक ऐप, बैंक शाखा या अधिकृत वेबसाइट से ही पुष्टि करें। | Verify exclusively via official apps, bank branch, or verified website. | UNVERIFIED | |
| `action_report` | धोखाधड़ी की शिकायत तुरंत 1930 राष्ट्रीय साइबर हेल्पलाइन या चक्षु पोर्टल पर दर्ज करें। | Report fraud immediately to 1930 Cyber Helpline or Chakshu portal. | UNVERIFIED | |
| `disclaimer` | यह विश्लेषण केवल सूचनात्मक और शैक्षिक उद्देश्य के लिए है; कोई भी व्यक्तिगत जानकारी साझा करने से पहले स्वयं सतर्कता बरतें। | This analysis is for informational and educational purposes only; exercise caution before sharing personal data. | UNVERIFIED | |

