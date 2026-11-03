# Categorized Evaluation CSVs

Topic-specific CSV snapshots retain the source columns and add provenance plus hard-coded detector-output columns (`detector_verdict`, `detector_score`, `detector_rules`, `detected_urls`, `url_flags`). The original source CSVs are unchanged. These stored results do not update automatically if source data or detector rules change.

| File | Included rows |
|---|---|
| `categorized_healthcare_insurance.csv` | Appointment/clinic and insurance reminders or insurance scam examples |
| `categorized_kyc.csv` | Scam-labeled KYC/document-update lures and genuine-labeled branch KYC reminders |
| `categorized_job_scams.csv` | Job/application-fee messages labeled `scam` |
| `categorized_bank_statements.csv` | Bank statement notices labeled `genuine` |

Source coverage: current on-disk `dev_set.csv`, `probe_set.csv`, and `fixtures/sample_eval.csv`. No matching rows were found in probe/fixture for job-fee or bank-statement categories; none were found in probe for healthcare/insurance. The dev CSV currently contains 49 rows and is missing D006, so this extract reflects the on-disk source and does not recreate that missing row.

The stored detector results were checked against the current local detector before this snapshot was finalized. The frozen `test_set.csv` is intentionally excluded. Do not treat dataset labels or these category extracts as real-world verification of senders, messages, or links. Data is synthetic and for evaluation only.
