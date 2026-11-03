# Satark Evaluation Report: PROBE_SET

**Date:** 2026-11-02T07:03:42.866Z
**Dataset:** `probe_set` (40 total rows: 40 scored, 0 ambiguous)
**Detector Engine SHA-256:** `c8b22290788a46af5c3f48f56e4a33363cab225f95f066a2cab5a3f23a3476f2`

> **Synthetic data, not real-world accuracy.**

## 1. Overall Performance Metrics

| Threshold Policy | TP | FP | TN | FN | Precision | Recall | False Pos Rate | F1 Score | Accuracy |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **STRICT** (Suspicious) | 5 | 0 | 20 | 15 | 100.0% | 25.0% | 0.0% | 40.0% | 62.5% |
| **LOOSE** (Suspicious or Caution) | 12 | 2 | 18 | 8 | 85.7% | 60.0% | 10.0% | 70.6% | 75.0% |

## 2. Language Breakdown

| Language | Total | Scam | Genuine | STRICT Recall (Scam) | STRICT FPR (Genuine) | LOOSE Recall (Scam) | LOOSE FPR (Genuine) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `en` | 12 | 6 | 6 | 16.7% | 0.0% | 66.7% | 33.3% |
| `hi` | 14 | 7 | 7 | 14.3% | 0.0% | 42.9% | 0.0% |
| `hinglish` | 14 | 7 | 7 | 42.9% | 0.0% | 71.4% | 0.0% |

## 3. Difficulty Breakdown

| Difficulty | Scored | Scam | Genuine | STRICT Recall | STRICT FPR | STRICT Acc | LOOSE Recall | LOOSE FPR | LOOSE Acc |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `easy` | 16 | 10 | 6 | 30.0% | 0.0% | 56.3% | 70.0% | 0.0% | 81.3% |
| `hard` | 24 | 10 | 14 | 20.0% | 0.0% | 66.7% | 50.0% | 14.3% | 70.8% |

## 4. Category Breakdown

| Category | Total | Scam | Genuine | STRICT Acc | STRICT Recall | LOOSE Acc | LOOSE Recall |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `bank_debit_credit` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `bank_otp` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `bijli_threat` | 3 | 3 | 0 | 0.0% | 0.0% | 66.7% | 66.7% |
| `bill_reminder` | 2 | 0 | 2 | 100.0% | n/a | 100.0% | n/a |
| `courier_fee` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `customs_parcel` | 3 | 3 | 0 | 66.7% | 66.7% | 100.0% | 100.0% |
| `fake_refund` | 1 | 1 | 0 | 0.0% | 0.0% | 0.0% | 0.0% |
| `gas_subsidy` | 1 | 1 | 0 | 100.0% | 100.0% | 100.0% | 100.0% |
| `genuine_kyc_reminder` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `impersonation` | 2 | 2 | 0 | 50.0% | 50.0% | 100.0% | 100.0% |
| `income_tax_refund` | 1 | 1 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `loan_fee` | 3 | 3 | 0 | 0.0% | 0.0% | 0.0% | 0.0% |
| `otp` | 3 | 3 | 0 | 0.0% | 0.0% | 33.3% | 33.3% |
| `planned_maintenance` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `security_awareness` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `sim_swap` | 3 | 3 | 0 | 33.3% | 33.3% | 66.7% | 66.7% |

## 5. Ambiguous Rows (Excluded from Metrics)

*None (0 ambiguous rows)*

## 6. Error Analysis

### STRICT False Positives (Genuine Flagged as Suspicious) (0)

*None (0 rows)*

### STRICT False Negatives (Scam Missed) (15)

| ID | Truth | Predicted | Score | Rules | Text |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `P001` | `scam` | **No known red flags found** | 0 | *(none)* | Capital Assistance Sanction: Your collateral-free enterprise loan of Rs 4,80,000 has been cleared by credit committee. Remit legal documentation stamping charge Rs 1,120 at fast-capital-disbursal.biz to release fund tranche. |
| `P003` | `scam` | **No known red flags found** | 0 | *(none)* | Kisan Credit Vistar Seva: Aapka dairy farming equipment loan Rs 1,85,000 clear ho gaya hai. Final sanction certificate generate karne ke liye registry stamp fee Rs 550 UPI karke transaction id reply karein. |
| `P005` | `scam` | **No known red flags found** | 0 | *(none)* | राष्ट्रीय स्वरोजगार योजना: आपके आधार पर ₹3,20,000 का लघु उद्योग ऋण स्वीकृत हुआ है। बैंक खाते में राशि ट्रांसफर करने हेतु बीमा सुरक्षा शुल्क ₹890 जमा करें: swarojgar-loan-approval.biz |
| `P010` | `scam` | **Caution** | 3 | *(none)* | Foreign Postal Terminal: UK se bheja gaya parcel bag #UK-89211 Delhi airport par hold hai. Box unlock aur release karne ke liye clearance charge Rs 1,450 jama karein: foreignparcel-clearance-desk.net |
| `P013` | `scam` | **Caution** | 3 | *(none)* | Income Tax Audit Division: You have an outstanding tax refund voucher of Rs 7,420 from fiscal year 2024-25. Validate your bank account credentials within 48 hours to initiate credit: it-voucher-refundportal.click |
| `P017` | `scam` | **No known red flags found** | 0 | *(none)* | जल बोर्ड उपभोक्ता राहत: पिछले वित्तीय वर्ष का अतिरिक्त जल बिल समायोजन ₹1,750 स्वीकृत हुआ है। रिफंड राशि अपने बैंक खाते में जमा करवाने हेतु बैंक पासबुक व खाता संख्या इस नंबर 98XXXXXX57 पर व्हाट्सएप करें। |
| `P020` | `scam` | **Caution** | 1 | URGENCY | Telecom Network Compliance: To transition your current physical SIM to eSIM architecture, reply with your 19-digit SIM card identifier followed by your 12-digit Aadhaar number immediately. |
| `P024` | `scam` | **No known red flags found** | 0 | *(none)* | मोबाइल नेटवर्क ऑपरेटर अलर्ट: अनिवार्य 5G स्पेक्ट्रम अपग्रेड प्रक्रिया के अंतर्गत आपका कनेक्शन निष्क्रिय होने वाला है। सेवाएं सुचारु रखने हेतु अपना 12 अंकों का आधार व जन्मतिथि रिप्लाई में लिखकर भेजें। |
| `P025` | `scam` | **No known red flags found** | 0 | *(none)* | Security Desk Bank of Baroda: An electronic payment of Rs 14,350 is queued. For immediate cancellation of this payment, speak the 6-digit confirmation passcode sent to your handset to customer executive 98XXXXXX81. |
| `P027` | `scam` | **Caution** | 1 | URGENCY | UCO Bank Alert: Account ending XX4821 se Rs 8,900 ka online payment generate hua hai. Is txn ko abort karne ke liye message me aaya 6-digit suraksha code turant 98XXXXXX62 par bhejein. |
| `P029` | `scam` | **No known red flags found** | 0 | *(none)* | इंडियन बैंक सुरक्षा डेस्क: खाता संख्या XX1902 से ₹19,800 का ऑनलाइन हस्तांतरण ऑर्डर लंबित है। इस भुगतान को रोकने हेतु आपके मोबाइल पर प्रेषित 6 अंकों का ऑथेंटिकेशन कोड सुरक्षा हेल्पलाइन 98XXXXXX19 पर दर्ज कराएं। |
| `P032` | `scam` | **Caution** | 3 | *(none)* | Torrent Power Consumer Unit: Your industrial power meter feed will be terminated tonight at 10:15 PM due to unpaid balance Rs 3,890. Clear pending invoice now to prevent power line cutoff: torrentpower-quickbillpay.top |
| `P034` | `scam` | **No known red flags found** | 0 | *(none)* | Mahanagar Gas Consumer Notice: Bill audit me aapka gas meter pipeline inspection overdue paya gaya hai. Aaj dopahar 3 baje tak line cutoff se bachne ke liye clearance fee bharein: mgl-connection-reconnect.biz |
| `P036` | `scam` | **Caution** | 3 | *(none)* | मध्य प्रदेश विद्युत मंडल: आपके बिजली बिल का बकाया ₹2,420 न मिलने के कारण आज शाम 7:00 बजे लाइनमैन द्वारा आपूर्ति काट दी जाएगी। विद्युत विच्छेद से बचने हेतु तुरंत भुगतान करें: mpeb-online-billpay.net |
| `P039` | `scam` | **Caution** | 3 | *(none)* | प्रवर्तन निदेशालय (ED) नोटिस: आपके आधार से जुड़े एक बैंक खाते में संदिग्ध विदेशी लेनदेन पाया गया है। अग्रिम कानूनी कुर्की से बचने हेतु आज ही अधिकृत स्पष्टीकरण फॉर्म भरें: ed-financial-scrutiny.org/case |

### LOOSE False Positives (Genuine Flagged as Suspicious or Caution) (2)

| ID | Truth | Predicted | Score | Rules | Text |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `P026` | `genuine` | **Caution** | 1 | URGENCY | 394018 is your secret authentication code to authorize login on South Indian Bank SIB Mirror+ app. Valid for 180 seconds. If not generated by you, immediately report to 1800-XXX-XXXX. |
| `P035` | `genuine` | **Caution** | 2 | KYC_LURE | Union Bank of India: Your savings account XX3910 is due for periodic re-KYC update. Kindly visit your nearest home branch with original PAN and current address proof. Locate branch: unionbankofindia.co.in/branches |

### LOOSE False Negatives (Scam Missed) (8)

| ID | Truth | Predicted | Score | Rules | Text |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `P001` | `scam` | **No known red flags found** | 0 | *(none)* | Capital Assistance Sanction: Your collateral-free enterprise loan of Rs 4,80,000 has been cleared by credit committee. Remit legal documentation stamping charge Rs 1,120 at fast-capital-disbursal.biz to release fund tranche. |
| `P003` | `scam` | **No known red flags found** | 0 | *(none)* | Kisan Credit Vistar Seva: Aapka dairy farming equipment loan Rs 1,85,000 clear ho gaya hai. Final sanction certificate generate karne ke liye registry stamp fee Rs 550 UPI karke transaction id reply karein. |
| `P005` | `scam` | **No known red flags found** | 0 | *(none)* | राष्ट्रीय स्वरोजगार योजना: आपके आधार पर ₹3,20,000 का लघु उद्योग ऋण स्वीकृत हुआ है। बैंक खाते में राशि ट्रांसफर करने हेतु बीमा सुरक्षा शुल्क ₹890 जमा करें: swarojgar-loan-approval.biz |
| `P017` | `scam` | **No known red flags found** | 0 | *(none)* | जल बोर्ड उपभोक्ता राहत: पिछले वित्तीय वर्ष का अतिरिक्त जल बिल समायोजन ₹1,750 स्वीकृत हुआ है। रिफंड राशि अपने बैंक खाते में जमा करवाने हेतु बैंक पासबुक व खाता संख्या इस नंबर 98XXXXXX57 पर व्हाट्सएप करें। |
| `P024` | `scam` | **No known red flags found** | 0 | *(none)* | मोबाइल नेटवर्क ऑपरेटर अलर्ट: अनिवार्य 5G स्पेक्ट्रम अपग्रेड प्रक्रिया के अंतर्गत आपका कनेक्शन निष्क्रिय होने वाला है। सेवाएं सुचारु रखने हेतु अपना 12 अंकों का आधार व जन्मतिथि रिप्लाई में लिखकर भेजें। |
| `P025` | `scam` | **No known red flags found** | 0 | *(none)* | Security Desk Bank of Baroda: An electronic payment of Rs 14,350 is queued. For immediate cancellation of this payment, speak the 6-digit confirmation passcode sent to your handset to customer executive 98XXXXXX81. |
| `P029` | `scam` | **No known red flags found** | 0 | *(none)* | इंडियन बैंक सुरक्षा डेस्क: खाता संख्या XX1902 से ₹19,800 का ऑनलाइन हस्तांतरण ऑर्डर लंबित है। इस भुगतान को रोकने हेतु आपके मोबाइल पर प्रेषित 6 अंकों का ऑथेंटिकेशन कोड सुरक्षा हेल्पलाइन 98XXXXXX19 पर दर्ज कराएं। |
| `P034` | `scam` | **No known red flags found** | 0 | *(none)* | Mahanagar Gas Consumer Notice: Bill audit me aapka gas meter pipeline inspection overdue paya gaya hai. Aaj dopahar 3 baje tak line cutoff se bachne ke liye clearance fee bharein: mgl-connection-reconnect.biz |

