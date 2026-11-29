export const SAMPLE_SCHEMES = [
  {
    id: 'pm-sym',
    name: {
      en: 'Pradhan Mantri Shram Yogi Maandhan (PM-SYM)',
      hi: 'प्रधानमंत्री श्रम योगी मानधन (PM-SYM)',
      te: 'ప్రధానమంత్రి శ్రమ్ యోగి మాన్-ధన్ (PM-SYM)',
    },
    category: {
      en: 'Pension scheme information',
      hi: 'पेंशन योजना की जानकारी',
      te: 'పెన్షన్ పథకం సమాచారం',
    },
    occupations: ['all'],
    stateSpecific: false,
    beneficiaries: {
      en: 'Unorganised workers seeking information about a contributory pension.',
      hi: 'अंशदान वाली पेंशन की जानकारी चाहने वाले असंगठित कामगार।',
      te: 'చందాలతో కూడిన పెన్షన్ గురించి సమాచారం కోరుకునే అసంఘటిత కార్మికులు.',
    },
    conditions: {
      en: [
        'The official page lists an entry age of 18–40 years and monthly income up to ₹15,000.',
        'The scheme is voluntary and contributory; check current participation and social-security conditions.',
        'Confirm all current eligibility details and contribution amounts on the official website.',
      ],
      hi: [
        'आधिकारिक पेज पर प्रवेश आयु 18–40 वर्ष और मासिक आय ₹15,000 तक बताई गई है।',
        'यह स्वैच्छिक अंशदान वाली योजना है; मौजूदा भागीदारी और सामाजिक सुरक्षा की शर्तें जांचें।',
        'पात्रता और अंशदान की मौजूदा जानकारी आधिकारिक वेबसाइट पर जांचें।',
      ],
      te: [
        'అధికారిక పేజీలో చేరే వయస్సు 18–40 సంవత్సరాలు, నెలవారీ ఆదాయం ₹15,000 వరకు అని ఉంది.',
        'ఇది స్వచ్ఛంద చందాల పథకం; ప్రస్తుత సభ్యత్వం, సామాజిక భద్రతా షరతులు తనిఖీ చేయండి.',
        'ప్రస్తుత అర్హత, చందా వివరాలను అధికారిక వెబ్‌సైట్‌లో నిర్ధారించుకోండి.',
      ],
    },
    sourceUrl: 'https://maandhan.in/',
  },
  {
    id: 'bocw-board',
    name: {
      en: 'State Building and Other Construction Workers Welfare Board',
      hi: 'राज्य भवन एवं अन्य निर्माण कामगार कल्याण बोर्ड',
      te: 'రాష్ట్ర భవన మరియు ఇతర నిర్మాణ కార్మికుల సంక్షేమ బోర్డు',
    },
    category: {
      en: 'State welfare-board information',
      hi: 'राज्य कल्याण बोर्ड की जानकारी',
      te: 'రాష్ట్ర సంక్షేమ బోర్డు సమాచారం',
    },
    occupations: ['construction'],
    stateSpecific: true,
    beneficiaries: {
      en: 'Construction workers who may qualify to register with their state or union-territory board.',
      hi: 'निर्माण कामगार जो अपने राज्य या केंद्र शासित प्रदेश के बोर्ड में पंजीकरण की जानकारी चाहते हैं।',
      te: 'తమ రాష్ట్ర లేదా కేంద్రపాలిత ప్రాంత బోర్డులో నమోదు గురించి తెలుసుకోవాలనుకునే నిర్మాణ కార్మికులు.',
    },
    conditions: {
      en: [
        'Registration, age and work-history requirements vary by state or union territory.',
        'Benefits and application documents are set by the relevant board.',
        'Check the current state-board rules before applying.',
      ],
      hi: [
        'पंजीकरण, आयु और काम के इतिहास की शर्तें राज्य या केंद्र शासित प्रदेश के अनुसार बदलती हैं।',
        'लाभ और आवेदन के दस्तावेज़ संबंधित बोर्ड तय करता है।',
        'आवेदन से पहले मौजूदा राज्य-बोर्ड नियम जांचें।',
      ],
      te: [
        'నమోదు, వయస్సు, పని చరిత్ర అవసరాలు రాష్ట్రం లేదా కేంద్రపాలిత ప్రాంతాన్ని బట్టి మారతాయి.',
        'ప్రయోజనాలు, దరఖాస్తు పత్రాలను సంబంధిత బోర్డు నిర్ణయిస్తుంది.',
        'దరఖాస్తు ముందు ప్రస్తుత రాష్ట్ర బోర్డు నియమాలను తనిఖీ చేయండి.',
      ],
    },
    sourceUrl: 'https://labour.gov.in/labour-welfare',
  },
];
