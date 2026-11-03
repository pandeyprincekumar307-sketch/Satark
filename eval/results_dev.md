# Satark Evaluation Report: DEV

**Date:** 2026-11-02T07:03:42.739Z
**Dataset:** `dev` (49 total rows: 49 scored, 0 ambiguous)
**Detector Engine SHA-256:** `c8b22290788a46af5c3f48f56e4a33363cab225f95f066a2cab5a3f23a3476f2`

> **Synthetic data, not real-world accuracy.**

## 1. Overall Performance Metrics

| Threshold Policy | TP | FP | TN | FN | Precision | Recall | False Pos Rate | F1 Score | Accuracy |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **STRICT** (Suspicious) | 9 | 0 | 24 | 16 | 100.0% | 36.0% | 0.0% | 52.9% | 67.3% |
| **LOOSE** (Suspicious or Caution) | 18 | 0 | 24 | 7 | 100.0% | 72.0% | 0.0% | 83.7% | 85.7% |

## 2. Language Breakdown

| Language | Total | Scam | Genuine | STRICT Recall (Scam) | STRICT FPR (Genuine) | LOOSE Recall (Scam) | LOOSE FPR (Genuine) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `en` | 16 | 8 | 8 | 62.5% | 0.0% | 100.0% | 0.0% |
| `hi` | 16 | 8 | 8 | 0.0% | 0.0% | 12.5% | 0.0% |
| `hinglish` | 17 | 9 | 8 | 44.4% | 0.0% | 100.0% | 0.0% |

## 3. Difficulty Breakdown

| Difficulty | Scored | Scam | Genuine | STRICT Recall | STRICT FPR | STRICT Acc | LOOSE Recall | LOOSE FPR | LOOSE Acc |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `easy` | 29 | 15 | 14 | 33.3% | 0.0% | 65.5% | 66.7% | 0.0% | 82.8% |
| `hard` | 20 | 10 | 10 | 40.0% | 0.0% | 70.0% | 80.0% | 0.0% | 90.0% |

## 4. Category Breakdown

| Category | Total | Scam | Genuine | STRICT Acc | STRICT Recall | LOOSE Acc | LOOSE Recall |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `appointment_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `bank_debit_credit` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `bank_otp` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `bank_statement_notice` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `bijli_threat` | 2 | 2 | 0 | 0.0% | 0.0% | 50.0% | 50.0% |
| `bill_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `courier_fee` | 2 | 2 | 0 | 50.0% | 50.0% | 100.0% | 100.0% |
| `customs_parcel` | 2 | 2 | 0 | 50.0% | 50.0% | 50.0% | 50.0% |
| `delivery_update` | 1 | 0 | 1 | 100.0% | n/a | 100.0% | n/a |
| `ecommerce_offer` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `fake_refund` | 1 | 1 | 0 | 100.0% | 100.0% | 100.0% | 100.0% |
| `gas_subsidy` | 1 | 1 | 0 | 100.0% | 100.0% | 100.0% | 100.0% |
| `genuine_kyc_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `government_notice` | 1 | 0 | 1 | 100.0% | n/a | 100.0% | n/a |
| `impersonation` | 2 | 2 | 0 | 50.0% | 50.0% | 50.0% | 50.0% |
| `income_tax_refund` | 1 | 1 | 0 | 100.0% | 100.0% | 100.0% | 100.0% |
| `insurance_lapse` | 1 | 1 | 0 | 0.0% | 0.0% | 0.0% | 0.0% |
| `insurance_premium_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `job_fee` | 2 | 2 | 0 | 50.0% | 50.0% | 50.0% | 50.0% |
| `kyc` | 2 | 2 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `link_only_phishing` | 1 | 1 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `loan_fee` | 2 | 2 | 0 | 0.0% | 0.0% | 50.0% | 50.0% |
| `lottery_reward` | 1 | 1 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `otp` | 2 | 2 | 0 | 50.0% | 50.0% | 100.0% | 100.0% |
| `otp_for_login_other_app` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `recharge_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `sim_swap` | 2 | 2 | 0 | 0.0% | 0.0% | 50.0% | 50.0% |
| `travel_ticket` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `upi_collect` | 1 | 1 | 0 | 100.0% | 100.0% | 100.0% | 100.0% |

## 5. Ambiguous Rows (Excluded from Metrics)

*None (0 ambiguous rows)*

## 6. Error Analysis

### STRICT False Positives (Genuine Flagged as Suspicious) (0)

*None (0 rows)*

### STRICT False Negatives (Scam Missed) (16)

| ID | Truth | Predicted | Score | Rules | Text |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `D001` | `scam` | **Caution** | 3 | *(none)* | Your Federal Bank net banking access is temporarily frozen due to incomplete document verification. Upload your Aadhaar proof at federalbank-verify.xyz within 24 hrs to restore services. |
| `D003` | `scam` | **No known red flags found** | 0 | *(none)* | सरकारी नौकरी भर्ती 2026: क्लर्क, चपरासी, ड्राइवर पदों पर तुरंत भर्ती। आवेदन शुल्क ₹450 जमा करें: sarkari-bharti-2026.online/apply |
| `D005` | `scam` | **Caution** | 3 | SENSITIVE_INFO_REQUEST | Jio network upgrade: Aapki current SIM ab 4G compatible nahi rahi. Nayi SIM activate karne ke liye apna 20-digit SIM number aur registered Aadhaar last 4 digits reply karein. |
| `D009` | `scam` | **No known red flags found** | 0 | *(none)* | अदानी इलेक्ट्रिसिटी: बकाया राशि ₹1,480 का भुगतान न होने के कारण आपकी विद्युत आपूर्ति विच्छेदित की जा रही है। लाइनमैन से मिलने अथवा मीटर पुनः जोड़ने हेतु संपर्क करें: 98XXXXXX44. |
| `D011` | `scam` | **Caution** | 3 | OTP_REQUEST | State Bank se: Aapke a/c se Rs 15,000 ka transfer request hua hai. Agar yeh aapne nahi kiya to cancel karne ke liye OTP 203918 hamare helpdesk ko batayein. |
| `D015` | `scam` | **No known red flags found** | 0 | *(none)* | एलआईसी सूचना: पॉलिसी 501948201 की प्रीमियम अवधि समाप्त हो चुकी है। पॉलिसी निरस्त होने से बचाने हेतु पुनर्जीवन शुल्क ₹2,200 तुरंत जमा करें। संपर्क: 98XXXXXX37. |
| `D017` | `scam` | **Caution** | 3 | ADVANCE_FEE | Your pre-approved personal credit line of Rs 3,00,000 at 0.5% monthly is ready for activation. One-time file processing fee Rs 899 must be cleared before disbursal. Reply YES to proceed. |
| `D021` | `scam` | **No known red flags found** | 0 | *(none)* | सीबीआई सूचना: आपके बैंक खाते से मनी लॉन्ड्रिंग की शिकायत आई है। जांच अधिकारी मिश्रा 011-XXXXX63 पर तत्काल संपर्क करें अन्यथा कार्रवाई होगी। |
| `D027` | `scam` | **No known red flags found** | 0 | *(none)* | एयरटेल अपग्रेड: आपका मौजूदा सिम कार्ड नई नेटवर्क फ्रीक्वेंसी से संगत नहीं रहा। सेवा बनाए रखने हेतु 20 अंकीय सिम नंबर और आधार के अंतिम 4 अंक रिप्लाई में भेजें। |
| `D029` | `scam` | **Caution** | 3 | *(none)* | OMG look what they posted about you online 😱 bit.ly/4kWhoSaidThis |
| `D031` | `scam` | **No known red flags found** | 0 | *(none)* | धनी फाइनेंस: आधार कार्ड पर ₹80,000 की तत्काल आपातकालीन क्रेडिट सीमा स्वीकृत। बिना किसी दस्तावेज़ के सीधे खाते में राशि पाने हेतु एग्रीमेंट फीस ₹650 अदा करें: dhani-credit-instant.biz |
| `D035` | `scam` | **Caution** | 2 | FEAR | MSEDCL notice: Meter no MH290481 ka 3 months ka bill overdue hai. Aaj raat 10 baje ke baad supply band kar di jayegi. Payment receipt update ke liye lineman Patil se milein: 77XXXXXX03. |
| `D039` | `scam` | **Caution** | 3 | *(none)* | Bank of India digital banking: Aapke savings a/c ki periodic document refresh pending hai. Update portal: boi-document-refresh.top/upload |
| `D041` | `scam` | **Caution** | 3 | *(none)* | डीएचएल एक्सप्रेस: पैकेट ट्रैकिंग DH-94021 सीमा शुल्क गोदाम में रोक दिया गया है। क्लीयरेंस टैक्स ₹85 ऑनलाइन भरकर अपना पार्सल छुड़ाएं: dhl-express-clearance.top |
| `D043` | `scam` | **Caution** | 2 | FAKE_REWARD | Bada dhamaka! Aapka Vodafone number lucky draw me Rs 5 Lakh ka winner ban gaya hai. Prize pane ke liye apni details WhatsApp karein: 91XXXXXXXX47. |
| `D049` | `scam` | **No known red flags found** | 0 | *(none)* | सीमा शुल्क विभाग: आपके नाम पर दुबई से आया पार्सल कस्टम्स में अटका है। KYC एवं ₹3,500 शुल्क जमा करने हेतु अधिकारी से 011-XXXXX29 पर बात करें। |

### LOOSE False Positives (Genuine Flagged as Suspicious or Caution) (0)

*None (0 rows)*

### LOOSE False Negatives (Scam Missed) (7)

| ID | Truth | Predicted | Score | Rules | Text |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `D003` | `scam` | **No known red flags found** | 0 | *(none)* | सरकारी नौकरी भर्ती 2026: क्लर्क, चपरासी, ड्राइवर पदों पर तुरंत भर्ती। आवेदन शुल्क ₹450 जमा करें: sarkari-bharti-2026.online/apply |
| `D009` | `scam` | **No known red flags found** | 0 | *(none)* | अदानी इलेक्ट्रिसिटी: बकाया राशि ₹1,480 का भुगतान न होने के कारण आपकी विद्युत आपूर्ति विच्छेदित की जा रही है। लाइनमैन से मिलने अथवा मीटर पुनः जोड़ने हेतु संपर्क करें: 98XXXXXX44. |
| `D015` | `scam` | **No known red flags found** | 0 | *(none)* | एलआईसी सूचना: पॉलिसी 501948201 की प्रीमियम अवधि समाप्त हो चुकी है। पॉलिसी निरस्त होने से बचाने हेतु पुनर्जीवन शुल्क ₹2,200 तुरंत जमा करें। संपर्क: 98XXXXXX37. |
| `D021` | `scam` | **No known red flags found** | 0 | *(none)* | सीबीआई सूचना: आपके बैंक खाते से मनी लॉन्ड्रिंग की शिकायत आई है। जांच अधिकारी मिश्रा 011-XXXXX63 पर तत्काल संपर्क करें अन्यथा कार्रवाई होगी। |
| `D027` | `scam` | **No known red flags found** | 0 | *(none)* | एयरटेल अपग्रेड: आपका मौजूदा सिम कार्ड नई नेटवर्क फ्रीक्वेंसी से संगत नहीं रहा। सेवा बनाए रखने हेतु 20 अंकीय सिम नंबर और आधार के अंतिम 4 अंक रिप्लाई में भेजें। |
| `D031` | `scam` | **No known red flags found** | 0 | *(none)* | धनी फाइनेंस: आधार कार्ड पर ₹80,000 की तत्काल आपातकालीन क्रेडिट सीमा स्वीकृत। बिना किसी दस्तावेज़ के सीधे खाते में राशि पाने हेतु एग्रीमेंट फीस ₹650 अदा करें: dhani-credit-instant.biz |
| `D049` | `scam` | **No known red flags found** | 0 | *(none)* | सीमा शुल्क विभाग: आपके नाम पर दुबई से आया पार्सल कस्टम्स में अटका है। KYC एवं ₹3,500 शुल्क जमा करने हेतु अधिकारी से 011-XXXXX29 पर बात करें। |

