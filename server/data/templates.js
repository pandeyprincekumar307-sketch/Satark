/**
 * Explanation templates and static safety guidance.
 * 
 * Sources:
 * - docs/rules_spec.md Sections 6.5 & Safety Actions
 * - Approved user decisions for extra rules (LOAN_FEE, UPI_COLLECT)
 */

export const RULE_TEMPLATES = {
  OTP_REQUEST: {
    en: 'The message asks you to share an OTP. Banks never ask for it.',
    hinglish: 'Is message mein OTP maanga ja raha hai. Bank kabhi OTP nahi maangta.',
    hi: 'यह संदेश आपसे OTP साझा करने को कहता है। बैंक कभी OTP नहीं माँगते।'
  },
  SENSITIVE_INFO_REQUEST: {
    en: 'The message asks you to send sensitive personal credentials (like SIM number or Aadhaar). Never send identity details over SMS or chat.',
    hinglish: 'Is message mein SIM number ya Aadhaar jaisi sensitive details maangi ja rahi hain. Aisi details SMS ya chat par kabhi na bhejein.',
    hi: 'यह संदेश आपसे SIM नंबर या Aadhaar जैसी संवेदनशील निजी जानकारी माँगता है। SMS या चैट पर पहचान से जुड़ी जानकारी कभी न भेजें।'
  },
  URGENCY: {
    en: 'It pushes you to act immediately.',
    hinglish: 'Ye aapko turant action lene ke liye daba raha hai.',
    hi: 'यह आपको तुरंत कार्रवाई करने के लिए दबाव डालता है।'
  },
  KYC_LURE: {
    en: 'It uses a KYC expiry threat, a common scam pretext.',
    hinglish: 'Ye KYC expire hone ka darr dikha raha hai, jo common scam trick hai.',
    hi: 'इसमें KYC समाप्त होने की धमकी दी गई है, जो धोखाधड़ी का एक आम बहाना है।'
  },
  FEAR: {
    en: 'It threatens account blocking or legal action.',
    hinglish: 'Ye account band hone ya legal action ki dhamki de raha hai.',
    hi: 'इसमें खाता बंद करने या कानूनी कार्रवाई की धमकी दी गई है।'
  },
  FAKE_REWARD: {
    en: 'It promises a prize or reward you did not ask for.',
    hinglish: 'Ye bina maange inaam ya reward ka lalach de raha hai.',
    hi: 'इसमें ऐसे इनाम या पुरस्कार का वादा है जिसे आपने माँगा नहीं था।'
  },
  JOB_FEE: {
    en: 'It asks for money upfront for a job.',
    hinglish: 'Ye job ke liye pehle paise maang raha hai. Asli job mein aisa nahi hota.',
    hi: 'इसमें नौकरी देने से पहले पैसे माँगे जा रहे हैं।'
  },
  IMPERSONATION: {
    en: 'It pretends to be an official authority.',
    hinglish: 'Ye kisi sarkari/bank adhikari ban kar baat kar raha hai.',
    hi: 'इसमें कोई आधिकारिक संस्था होने का दिखावा किया गया है।'
  },
  DECEPTIVE_LINK: {
    en: 'The link looks suspicious (see evidence).',
    hinglish: 'Link shak wala lag raha hai (evidence dekhein).',
    hi: 'यह लिंक संदिग्ध दिखता है (सबूत देखें)।'
  },
  LOAN_FEE: {
    en: 'It offers an instant or pre-approved loan requiring advance processing fees.',
    hinglish: 'Ye bina documents turant loan ka lalach dekar advance processing fee maang raha hai.',
    hi: 'इसमें तुरंत या पहले से मंज़ूर ऋण का प्रस्ताव देकर अग्रिम शुल्क माँगा जा रहा है।'
  },
  UPI_COLLECT: {
    en: 'It tricks you into entering a UPI PIN to receive money or accept a collect request.',
    hinglish: 'Paise paane ke naam par UPI PIN daalne ya collect request accept karne ko bol raha hai. Paise lene ke liye PIN nahi lagta.',
    hi: 'पैसे पाने के लिए UPI PIN डालने या कलेक्ट अनुरोध स्वीकारने को कहा जा रहा है। पैसे पाने के लिए PIN की ज़रूरत नहीं होती।'
  },
  ADVANCE_FEE: {
    en: 'It demands advance fees or taxes to release a loan, courier package, or customs shipment.',
    hinglish: 'Ye parcel, loan ya customs release karane ke liye advance paise ya tax maang raha hai.',
    hi: 'ऋण, कूरियर पार्सल या कस्टम खेप जारी करने के लिए अग्रिम शुल्क या कर माँगा जा रहा है।'
  },
  UNSOLICITED_REFUND: {
    en: 'It offers an unexpected refund or subsidy requiring you to submit bank details or claim funds.',
    hinglish: 'Ye bina maange refund ya subsidy ka lalach dekar bank details verify karne ya claim karne ko bol raha hai.',
    hi: 'इसमें अप्रत्याशित रिफंड या सब्सिडी का प्रस्ताव देकर बैंक विवरण देने या राशि का दावा करने को कहा जा रहा है।'
  }
};

export const SAFETY_ACTIONS = [
  'Never share an OTP, PIN or CVV with anyone.',
  "Do not click the link. Open your bank's official app/website yourself.",
  'Money lost? Call 1930 and report at cybercrime.gov.in.',
  'Suspicious message/number? Report at sancharsaathi.gov.in/sfc (Chakshu).'
];

export const SAFETY_ACTION_IDS = [
  'neverShare',
  'useOfficialApp',
  'reportFraud',
  'reportSender'
];

export const OFFICIAL_LINKS = [
  'https://cybercrime.gov.in',
  'https://sancharsaathi.gov.in/sfc'
];

export const DISCLAIMER = 'Red-flag guidance, not a guarantee of safety.';
