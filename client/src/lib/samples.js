/**
 * Invented sample messages for Satark analyzer.
 * All phone numbers, accounts, and domains are fictitious.
 */

export const SAMPLE_MESSAGES = [
  {
    id: 'kyc',
    label: 'KYC scam',
    dotColor: 'bg-red-500',
    category: 'Suspicious',
    text: 'Dear customer, aapka YONO account block ho jayega. Turant kyc update karein aur OTP bhejein: http://sbi-kyc-verify.xyz/update',
    url: 'http://sbi-kyc-verify.xyz/update',
    variants: [
      'Aapka bank KYC aaj expire ho raha hai. Account chalu rakhne ke liye abhi details update karein aur OTP share karein: http://bank-kyc-refresh.xyz/login',
      'SBI customer: aapka account verify nahi hua. Turant is link se KYC complete karein warna access band hoga: http://sbi-account-check.xyz/kyc',
      'KYC pending hone ki wajah se aapki banking service rok di jayegi. Reactivate karne ke liye OTP ke saath update karein: http://secure-kyc-help.xyz/verify'
    ]
  },
  {
    id: 'job',
    label: 'Job-fee scam',
    dotColor: 'bg-amber-500',
    category: 'Suspicious',
    text: 'Congratulations! Selected for Telegram work from home job. Daily earning Rs 4,500. Pehle registration fee Rs 499 bhejein to start onboarding.',
    url: '',
    variants: [
      'Work from home job confirmed! Roz Rs 5,000 kamaane ke liye pehle refundable joining fee Rs 699 jama karein.',
      'Telegram par part-time task job: guaranteed daily income. Kaam activate karne se pehle training deposit Rs 499 bhejein.',
      'Aap shortlist hue hain. Ghar baithe earning shuru karne ke liye registration aur ID card fee abhi pay karein.'
    ]
  },
  {
    id: 'bank',
    label: 'Genuine bank alert',
    dotColor: 'bg-teal-700',
    category: 'No known red flags found',
    text: 'Rs 2,450.00 debited from A/c XX1092 on 28-OCT-26 via UPI Ref 92837192. Do not share OTP with anyone. Bank kabhi OTP nahi maangta.',
    url: '',
    variants: [
      'Your account ending XX1092 was debited Rs 850 on 12-Nov-26. If you did not make this transaction, contact your bank using its official app.',
      'UPI payment of Rs 1,200 completed. Never share your PIN or OTP with anyone. - Your Bank',
      'Monthly account statement is ready in your official banking app. Your bank will never ask for your password or OTP by message.'
    ]
  },
  {
    id: 'parcel',
    label: 'Fake parcel notice',
    dotColor: 'bg-red-500',
    category: 'Suspicious',
    text: 'Police aur CBI ne aapka parcel rok diya hai. Case aur arrest se bachne ke liye turant fine jama karein: http://parcel-clearance-case.xyz/pay',
    url: '',
    variants: [
      'Aapke naam ka illegal parcel airport par mila hai. Police case se bachne ke liye turant officer ko call karke payment karein.',
      'Courier parcel customs mein hold hai. Delivery release karne ke liye chhota clearance charge abhi pay karein: http://customs-parcel-fee.xyz/release',
      'Parcel mein restricted items mile hain. Arrest warrant rokne ke liye diye gaye account mein penalty bhejein.'
    ]
  },
  {
    id: 'lottery',
    label: 'Lottery prize scam',
    dotColor: 'bg-red-500',
    category: 'Suspicious',
    text: 'Mubarak! Aapne Rs 25 lakh lottery jeeti hai. Prize claim karne ke liye processing fee Rs 999 bhejein aur bank details share karein.',
    url: '',
    variants: [
      'Congratulations! Aapka mobile number Rs 10 lakh lucky draw mein select hua. Prize release karne ke liye tax pehle jama karein.',
      'Aapne international lottery jeeti hai! Claim process ke liye bank account details aur refundable verification fee bhejein.',
      'Rs 50,000 cashback winner list mein aapka naam hai. Reward lene ke liye link kholen aur processing charge pay karein: http://cashback-winner.xyz/claim'
    ]
  },
  {
    id: 'upi',
    label: 'UPI refund scam',
    dotColor: 'bg-red-500',
    category: 'Suspicious',
    text: 'Aapka UPI refund pending hai. Paise paane ke liye request approve karein aur UPI PIN enter karein: http://upi-refund-claim.xyz',
    url: '',
    variants: [
      'Aapka failed payment refund ready hai. Refund receive karne ke liye UPI collect request approve karke PIN daalein.',
      'Electricity bill ka extra payment wapas paane ke liye is link par UPI PIN enter karein: http://bill-refund-upi.xyz/refund',
      'Bank se refund lene ke liye customer support ka QR scan karein aur payment request approve karein.'
    ]
  }
];
