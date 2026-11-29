const SCHEME_TERMS = /\b(scheme|welfare|pension|yojana|benefit|registration|e-shram|esharam)\b|योजना|पेंशन|कल्याण|పథకం|పెన్షన్|సంక్షేమం/i;
const WAGE_TERMS = /\b(unpaid|owed|owe|pending|wage|salary|pay|paid|payment|contractor|employer|money|mazdoori|majduri|paisa|tankha|dihadi)\b|मज़दूरी|मजदूरी|वेतन|पगार|पैसा|बकाया|बक़ाया|బకాయి|వేతనం|జీతం|డబ్బు/i;
const RIGHTS_TERMS = /\b(right|rights|legal|law|help|complaint|grievance|harassment|safety|unsafe|workplace)\b|अधिकार|कानून|शिकायत|मदद|सुरक्षा|హక్కు|చట్టం|ఫిర్యాదు|సహాయం|భద్రత/i;

export function detectIntent(message) {
  if (SCHEME_TERMS.test(message)) return 'schemes';
  if (WAGE_TERMS.test(message)) return 'wages';
  if (RIGHTS_TERMS.test(message)) return 'rights';
  return 'wages';
}
