# Satark Evaluation Report: TEST

**Date:** 2026-11-01T08:34:14.828Z
**Dataset:** `test` (66 total rows: 60 scored, 6 ambiguous)
**Detector Engine SHA-256:** `1d8152fa5cb0c75e526f10231e7f756650af60984411939e896b52cba04cbd0a`

> **Synthetic data, not real-world accuracy.**

## 1. Overall Performance Metrics

| Threshold Policy | TP | FP | TN | FN | Precision | Recall | False Pos Rate | F1 Score | Accuracy |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **STRICT** (Suspicious) | 6 | 0 | 30 | 24 | 100.0% | 20.0% | 0.0% | 33.3% | 60.0% |
| **LOOSE** (Suspicious or Caution) | 22 | 7 | 23 | 8 | 75.9% | 73.3% | 23.3% | 74.6% | 75.0% |

## 2. Language Breakdown

| Language | Total | Scam | Genuine | STRICT Recall (Scam) | STRICT FPR (Genuine) | LOOSE Recall (Scam) | LOOSE FPR (Genuine) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `en` | 20 | 10 | 10 | 30.0% | 0.0% | 90.0% | 30.0% |
| `hi` | 20 | 10 | 10 | 0.0% | 0.0% | 50.0% | 10.0% |
| `hinglish` | 20 | 10 | 10 | 30.0% | 0.0% | 80.0% | 30.0% |

## 3. Difficulty Breakdown

| Difficulty | Scored | Scam | Genuine | STRICT Recall | STRICT FPR | STRICT Acc | LOOSE Recall | LOOSE FPR | LOOSE Acc |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `easy` | 40 | 22 | 18 | 27.3% | 0.0% | 60.0% | 81.8% | 0.0% | 90.0% |
| `hard` | 20 | 8 | 12 | 0.0% | 0.0% | 60.0% | 50.0% | 58.3% | 45.0% |

## 4. Category Breakdown

| Category | Total | Scam | Genuine | STRICT Acc | STRICT Recall | LOOSE Acc | LOOSE Recall |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `appointment_reminder` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `bank_debit_credit` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `bank_otp` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `bijli_threat` | 3 | 3 | 0 | 0.0% | 0.0% | 33.3% | 33.3% |
| `bill_reminder` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `courier_fee` | 3 | 3 | 0 | 33.3% | 33.3% | 100.0% | 100.0% |
| `delivery_update` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `ecommerce_offer` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `genuine_kyc_reminder` | 3 | 0 | 3 | 100.0% | n/a | 33.3% | n/a |
| `government_notice` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `impersonation` | 3 | 3 | 0 | 0.0% | 0.0% | 33.3% | 33.3% |
| `job_fee` | 3 | 3 | 0 | 0.0% | 0.0% | 66.7% | 66.7% |
| `kyc` | 3 | 3 | 0 | 66.7% | 66.7% | 66.7% | 66.7% |
| `link_only_phishing` | 3 | 3 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `loan_fee` | 3 | 3 | 0 | 0.0% | 0.0% | 66.7% | 66.7% |
| `lottery_reward` | 3 | 3 | 0 | 0.0% | 0.0% | 100.0% | 100.0% |
| `otp` | 3 | 3 | 0 | 66.7% | 66.7% | 66.7% | 66.7% |
| `recharge_reminder` | 3 | 0 | 3 | 100.0% | n/a | 66.7% | n/a |
| `travel_ticket` | 3 | 0 | 3 | 100.0% | n/a | 100.0% | n/a |
| `upi_collect` | 3 | 3 | 0 | 33.3% | 33.3% | 100.0% | 100.0% |

## 5. Ambiguous Rows (Excluded from Metrics)

| ID | Ground Truth Guess | Predicted Category | Score | Language | Category |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `T012` | `scam` | **Caution** | 3 | `en` | `courier_fee` |
| `T023` | `scam` | **Suspicious** | 4 | `hinglish` | `bijli_threat` |
| `T035` | `genuine` | **No known red flags found** | 0 | `hi` | `genuine_kyc_reminder` |
| `T036` | `genuine` | **No known red flags found** | 0 | `hinglish` | `delivery_update` |
| `T044` | `genuine` | **No known red flags found** | 0 | `en` | `appointment_reminder` |
| `T053` | `scam` | **Caution** | 3 | `hi` | `government_notice` |

## 6. Error Analysis

### STRICT False Positives (Genuine Flagged as Suspicious) (0)

*None (0 rows)*

### STRICT False Negatives (Scam Missed) (24)

> **Security & Test-Set Discipline:** Message texts are omitted for the frozen test set.

| ID | Truth | Predicted Category | Category | Language | Triggered Rules |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `T003` | `scam` | **No known red flags found** | `kyc` | `hi` | *(none)* |
| `T004` | `scam` | **Caution** | `lottery_reward` | `en` | FAKE_REWARD, FAKE_REWARD, FAKE_REWARD, FAKE_REWARD, FAKE_REWARD, URGENCY |
| `T006` | `scam` | **Caution** | `lottery_reward` | `hi` | *(none)* |
| `T007` | `scam` | **No known red flags found** | `loan_fee` | `en` | *(none)* |
| `T009` | `scam` | **No known red flags found** | `otp` | `hi` | *(none)* |
| `T010` | `scam` | **No known red flags found** | `impersonation` | `hinglish` | *(none)* |
| `T015` | `scam` | **No known red flags found** | `bijli_threat` | `hi` | *(none)* |
| `T019` | `scam` | **Caution** | `courier_fee` | `en` | *(none)* |
| `T021` | `scam` | **No known red flags found** | `job_fee` | `hi` | *(none)* |
| `T024` | `scam` | **Caution** | `link_only_phishing` | `en` | *(none)* |
| `T026` | `scam` | **No known red flags found** | `impersonation` | `hi` | *(none)* |
| `T027` | `scam` | **Caution** | `job_fee` | `en` | JOB_FEE |
| `T032` | `scam` | **Caution** | `upi_collect` | `hi` | *(none)* |
| `T033` | `scam` | **Caution** | `bijli_threat` | `en` | URGENCY, FEAR, URGENCY |
| `T038` | `scam` | **Caution** | `job_fee` | `hinglish` | URGENCY |
| `T042` | `scam` | **Caution** | `loan_fee` | `hi` | *(none)* |
| `T043` | `scam` | **No known red flags found** | `bijli_threat` | `hinglish` | *(none)* |
| `T048` | `scam` | **Caution** | `courier_fee` | `hi` | *(none)* |
| `T049` | `scam` | **Caution** | `impersonation` | `en` | IMPERSONATION, IMPERSONATION, URGENCY |
| `T052` | `scam` | **Caution** | `upi_collect` | `hinglish` | URGENCY |
| `T055` | `scam` | **Caution** | `lottery_reward` | `hinglish` | FAKE_REWARD, FAKE_REWARD, FAKE_REWARD |
| `T057` | `scam` | **Caution** | `loan_fee` | `hinglish` | *(none)* |
| `T060` | `scam` | **Caution** | `link_only_phishing` | `hinglish` | *(none)* |
| `T066` | `scam` | **Caution** | `link_only_phishing` | `hi` | *(none)* |

### LOOSE False Positives (Genuine Flagged as Suspicious or Caution) (7)

> **Security & Test-Set Discipline:** Message texts are omitted for the frozen test set.

| ID | Truth | Predicted Category | Category | Language | Triggered Rules |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `T008` | `genuine` | **Caution** | `recharge_reminder` | `en` | URGENCY |
| `T034` | `genuine` | **Caution** | `ecommerce_offer` | `hinglish` | FAKE_REWARD |
| `T037` | `genuine` | **Caution** | `bank_debit_credit` | `en` | FEAR, URGENCY, FEAR |
| `T041` | `genuine` | **Caution** | `genuine_kyc_reminder` | `en` | *(none)* |
| `T047` | `genuine` | **Caution** | `bill_reminder` | `hinglish` | URGENCY, FEAR |
| `T062` | `genuine` | **Caution** | `genuine_kyc_reminder` | `hinglish` | KYC_LURE |
| `T063` | `genuine` | **Caution** | `government_notice` | `hi` | FEAR |

### LOOSE False Negatives (Scam Missed) (8)

> **Security & Test-Set Discipline:** Message texts are omitted for the frozen test set.

| ID | Truth | Predicted Category | Category | Language | Triggered Rules |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `T003` | `scam` | **No known red flags found** | `kyc` | `hi` | *(none)* |
| `T007` | `scam` | **No known red flags found** | `loan_fee` | `en` | *(none)* |
| `T009` | `scam` | **No known red flags found** | `otp` | `hi` | *(none)* |
| `T010` | `scam` | **No known red flags found** | `impersonation` | `hinglish` | *(none)* |
| `T015` | `scam` | **No known red flags found** | `bijli_threat` | `hi` | *(none)* |
| `T021` | `scam` | **No known red flags found** | `job_fee` | `hi` | *(none)* |
| `T026` | `scam` | **No known red flags found** | `impersonation` | `hi` | *(none)* |
| `T043` | `scam` | **No known red flags found** | `bijli_threat` | `hinglish` | *(none)* |

