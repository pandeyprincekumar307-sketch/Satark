/**
 * Safe phrases and negation patterns for false-positive prevention.
 * 
 * Source: docs/rules_spec.md Section 6.2
 * Negation guards are checked at the sentence level to distinguish genuine bank alerts
 * from scam instructions (e.g. "Do not share OTP" vs "OTP bhejein").
 */

export const NEGATION_GUARD_PHRASES = [
  'do not share',
  'never share',
  "don't share",
  'dont share',
  'never disclose',
  'do not disclose',
  'will never ask for',
  'never ask for',
  'never asks for',
  'never ask',
  'never requests',
  'never request',
  'will never request',
  'never solicit',
  'never demand',
  'kisi ke saath share na karein',
  'kisi ke sath share na karein',
  'kisi ke saath share na kare',
  'kisi ko na batayein',
  'kisi ko na bataye',
  'kisi ko mat batayein',
  'kisi ko mat batao',
  'share na karein',
  'share na kare',
  'mat share karein',
  'kabhi nahi maangta',
  'kabhi nahi mangta',
  'kabhi nahi maangti',
  'kabhi nahi mangti',
  'kabhi bhi nahi maangta',
  'kabhi bhi nahi mangta',
  'bank kabhi otp nahi maangta',
  'bank kabhi bhi otp nahi maangta',
  'otp share karna surakshit nahi',
  'not share with anyone'
];

/**
 * Completed credit phrases for unsolicited refund false-positive prevention.
 */
export const COMPLETED_CREDIT_GUARD_PHRASES = [
  'has been credited',
  'has been refunded',
  'has been processed',
  'has been transferred',
  'will reflect in your account',
  'credited to your',
  'credited in your',
  'credit ho gaya',
  'transferred to your',
  'refund credited'
];

/**
 * Completed debit or credit phrases for advance fee false-positive prevention.
 */
export const COMPLETED_DEBIT_CREDIT_GUARD_PHRASES = [
  'debited',
  'deducted',
  'credited',
  'generated',
  'available for download',
  'ready for download',
  'maintenance charge',
  'annual fee',
  'maintenance fee'
];



