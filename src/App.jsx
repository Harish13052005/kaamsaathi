import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'kaamsaathi.wageRecords.v1';
const SPEECH_LANGUAGES = {
  te: 'te-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

const TEXT = {
  en: {
    tagline: 'Your Voice, Your Rights',
    intro: 'A simple way to put unpaid wages into words.',
    language: 'Choose your language',
    languageHint: 'You can change this at any time.',
    startTitle: 'Tell us about your unpaid wages',
    startHint: 'Tap the microphone or type a short note. We will ask for the details one at a time.',
    firstPrompt: 'Tap and tell us about your unpaid wages',
    introPlaceholder: 'For example: I worked on a building site but have not been fully paid.',
    startReport: 'Continue to my details',
    demo: 'Try Demo',
    demoHint: 'Fills in sample details so you can test the whole journey.',
    transcript: 'What we heard',
    noTranscript: 'No speech detected. Please try again or type your answer.',
    unclear: 'We could not understand that clearly. Please try again or type your answer.',
    permission: 'Microphone access was blocked. Allow microphone access for this site in your browser settings, then try again.',
    speechUnsupported: 'Speech recognition is not available in this browser. Type your answer below instead.',
    speechUnavailable: 'Speech recognition could not start. Check your microphone and browser permissions, then try again.',
    voicesUnavailable: 'Spoken responses are not available in this browser. You can still read and answer everything on screen.',
    questionTitle: 'Your wage details',
    step: 'Question',
    of: 'of',
    processing: 'Processing your answer…',
    speakingLabel: 'Speaking',
    employer: 'Employer or contractor name',
    employerHint: 'Who hired you or agreed to pay you?',
    dailyWage: 'Daily wage amount (₹)',
    dailyWageHint: 'Enter the amount you were promised for one day of work.',
    daysWorked: 'Number of days worked',
    daysWorkedHint: 'Enter the total number of days you worked.',
    received: 'Amount already received (₹)',
    receivedHint: 'Enter the total amount you have received so far.',
    textFallback: 'Type your answer',
    employerPlaceholder: 'e.g. Ravi Constructions',
    numberPlaceholder: 'Enter a number',
    listen: 'Answer by voice',
    listening: 'Listening… tap to stop',
    stopListening: 'Stop listening',
    stopSpeaking: 'Stop speaking',
    continue: 'Save answer and continue',
    back: 'Back',
    required: 'Please enter an answer.',
    invalidNumber: 'Enter a valid number using digits (for example, 700).',
    negativeNumber: 'The amount cannot be negative.',
    invalidDays: 'Enter a whole number of days greater than zero.',
    invalidMoney: 'Enter an amount with no more than two decimal places.',
    reviewTitle: 'Check your details',
    reviewHint: 'Please check each detail. You can correct anything before making your draft.',
    workerName: 'Your name (optional)',
    workerHint: 'Leave blank if you do not want to include your name.',
    period: 'Work period (optional)',
    periodHint: 'If you leave this blank, the draft will say the exact dates were not specified.',
    periodPlaceholder: 'e.g. 1–12 November 2026',
    workDays: 'days worked',
    earned: 'Total wages for work',
    alreadyPaid: 'Amount received',
    outstanding: 'Estimated unpaid wages',
    noOutstanding: 'No unpaid balance based on these details',
    extraPaid: 'Amount received above total wages',
    confirm: 'Generate my complaint draft',
    correction: 'Please correct the highlighted details before continuing.',
    complaintTitle: 'Your complaint draft',
    draftNotice: 'This is a draft for you to review. It has not been sent or submitted anywhere.',
    copy: 'Copy complaint',
    copied: 'Complaint copied.',
    copyError: 'Could not copy automatically. Select the draft text and copy it manually.',
    download: 'Download TXT',
    startAgain: 'Start a new report',
    savedTitle: 'Your saved records',
    savedEmpty: 'Your saved wage complaint will appear here.',
    latest: 'Latest wage complaint',
    viewDraft: 'View saved draft',
    privacy: 'Your records stay in this browser in this prototype.',
    privateHint: 'No account needed. Nothing is sent automatically.',
    voiceNote: 'Browser speech recognition may depend on browser support and an internet connection. Mixed-language speech may be recognised imperfectly. Check and correct the transcript before continuing.',
    howTitle: 'How it works',
    howOne: 'Tell us what happened',
    howTwo: 'Check your wage details',
    howThree: 'Create a draft to review',
    errorTitle: 'Something needs your attention',
    storageReadError: 'Saved records could not be read in this browser.',
    storageWriteError: 'The draft is ready, but this browser could not save it. Check your browser storage settings.',
    notSubmitted: 'Not submitted',
    backToReview: 'Back to details',
    cancel: 'Cancel speaking',
    saved: 'Saved in this browser',
    daysSummary: (days) => `${days} working days; exact dates not specified`,
    currency: 'INR',
  },
  hi: {
    tagline: 'आपकी आवाज़, आपके अधिकार',
    intro: 'बकाया मज़दूरी की बात लिखने का एक आसान तरीका।',
    language: 'अपनी भाषा चुनें',
    languageHint: 'आप इसे कभी भी बदल सकते हैं।',
    startTitle: 'अपनी बकाया मज़दूरी के बारे में बताएं',
    startHint: 'माइक्रोफ़ोन दबाकर बोलें या छोटा सा नोट लिखें। हम एक बार में एक जानकारी पूछेंगे।',
    firstPrompt: 'माइक्रोफ़ोन दबाएं और अपनी बकाया मज़दूरी के बारे में बताएं',
    introPlaceholder: 'उदाहरण: मैंने निर्माण स्थल पर काम किया, लेकिन मुझे पूरी मज़दूरी नहीं मिली।',
    startReport: 'मेरी जानकारी भरें',
    demo: 'डेमो देखें',
    demoHint: 'पूरी प्रक्रिया देखने के लिए नमूने की जानकारी भरता है।',
    transcript: 'हमने यह सुना',
    noTranscript: 'कोई आवाज़ नहीं मिली। फिर से बोलें या अपना जवाब लिखें।',
    unclear: 'आवाज़ साफ़ समझ नहीं आई। फिर से बोलें या अपना जवाब लिखें।',
    permission: 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र की साइट सेटिंग में माइक्रोफ़ोन की अनुमति दें और फिर कोशिश करें।',
    speechUnsupported: 'इस ब्राउज़र में आवाज़ पहचानने की सुविधा नहीं है। नीचे अपना जवाब लिखें।',
    speechUnavailable: 'आवाज़ पहचान शुरू नहीं हो सकी। अपना माइक्रोफ़ोन और ब्राउज़र की अनुमति जांचें।',
    voicesUnavailable: 'इस ब्राउज़र में बोलकर जवाब देने की सुविधा नहीं है। आप स्क्रीन पर पढ़कर जवाब दे सकते हैं।',
    questionTitle: 'आपकी मज़दूरी की जानकारी',
    step: 'सवाल',
    of: 'में से',
    processing: 'आपका जवाब समझ रहे हैं…',
    speakingLabel: 'बोल रहे हैं',
    employer: 'मालिक या ठेकेदार का नाम',
    employerHint: 'आपको किसने काम पर रखा या भुगतान करने का वादा किया?',
    dailyWage: 'रोज़ की मज़दूरी (₹)',
    dailyWageHint: 'एक दिन के काम के लिए तय की गई रकम लिखें।',
    daysWorked: 'काम किए दिनों की संख्या',
    daysWorkedHint: 'आपने कुल कितने दिन काम किया?',
    received: 'अब तक मिली रकम (₹)',
    receivedHint: 'अब तक मिली कुल रकम लिखें।',
    textFallback: 'अपना जवाब लिखें',
    employerPlaceholder: 'जैसे: रवि कंस्ट्रक्शन्स',
    numberPlaceholder: 'संख्या लिखें',
    listen: 'बोलकर जवाब दें',
    listening: 'सुन रहे हैं… रोकने के लिए दबाएं',
    stopListening: 'सुनना बंद करें',
    stopSpeaking: 'बोलना रोकें',
    continue: 'जवाब सहेजें और आगे बढ़ें',
    back: 'वापस',
    required: 'कृपया जवाब लिखें।',
    invalidNumber: 'अंकों में सही संख्या लिखें (उदाहरण: 700)।',
    negativeNumber: 'रकम ऋणात्मक नहीं हो सकती।',
    invalidDays: 'शून्य से बड़ी पूरी दिनों की संख्या लिखें।',
    invalidMoney: 'दो दशमलव स्थानों से अधिक न लिखें।',
    reviewTitle: 'अपनी जानकारी जांचें',
    reviewHint: 'हर जानकारी जांचें। मसौदा बनाने से पहले आप इसे ठीक कर सकते हैं।',
    workerName: 'आपका नाम (वैकल्पिक)',
    workerHint: 'नाम शामिल नहीं करना चाहते तो खाली छोड़ें।',
    period: 'काम की अवधि (वैकल्पिक)',
    periodHint: 'खाली छोड़ने पर मसौदे में तारीखें बताई नहीं गईं लिखा जाएगा।',
    periodPlaceholder: 'जैसे: 1–12 नवंबर 2026',
    workDays: 'काम किए दिन',
    earned: 'कुल बनती मज़दूरी',
    alreadyPaid: 'मिली हुई रकम',
    outstanding: 'अनुमानित बकाया मज़दूरी',
    noOutstanding: 'दी गई जानकारी के अनुसार कोई बकाया नहीं',
    extraPaid: 'कुल मज़दूरी से अधिक मिली रकम',
    confirm: 'शिकायत का मसौदा बनाएं',
    correction: 'आगे बढ़ने से पहले लाल निशान वाली जानकारी ठीक करें।',
    complaintTitle: 'आपकी शिकायत का मसौदा',
    draftNotice: 'यह जांचने के लिए एक मसौदा है। इसे कहीं भेजा या जमा नहीं किया गया है।',
    copy: 'शिकायत कॉपी करें',
    copied: 'शिकायत कॉपी हो गई।',
    copyError: 'कॉपी नहीं हो सकी। मसौदे का पाठ चुनकर मैन्युअल रूप से कॉपी करें।',
    download: 'TXT डाउनलोड करें',
    startAgain: 'नई जानकारी भरें',
    savedTitle: 'आपके सहेजे हुए रिकॉर्ड',
    savedEmpty: 'आपकी बकाया मज़दूरी का सहेजा हुआ रिकॉर्ड यहां दिखेगा।',
    latest: 'नवीनतम मज़दूरी शिकायत',
    viewDraft: 'सहेजा मसौदा देखें',
    privacy: 'इस प्रोटोटाइप में आपके रिकॉर्ड इसी ब्राउज़र में रहते हैं।',
    privateHint: 'खाते की ज़रूरत नहीं। कुछ भी अपने आप नहीं भेजा जाता।',
    voiceNote: 'आवाज़ पहचानना ब्राउज़र की सुविधा और इंटरनेट पर निर्भर कर सकता है। मिली-जुली भाषा सही तरह न पहचानी जाए। आगे बढ़ने से पहले सुने गए शब्द जांचें और ठीक करें।',
    howTitle: 'यह कैसे काम करता है',
    howOne: 'बताएं कि क्या हुआ',
    howTwo: 'मज़दूरी की जानकारी जांचें',
    howThree: 'जांचने के लिए मसौदा बनाएं',
    errorTitle: 'कृपया इसे जांचें',
    storageReadError: 'इस ब्राउज़र में सहेजे हुए रिकॉर्ड नहीं पढ़े जा सके।',
    storageWriteError: 'मसौदा तैयार है, लेकिन ब्राउज़र इसे सहेज नहीं सका। ब्राउज़र की स्टोरेज सेटिंग जांचें।',
    notSubmitted: 'जमा नहीं किया गया',
    backToReview: 'जानकारी पर वापस जाएं',
    cancel: 'बोलना रोकें',
    saved: 'इस ब्राउज़र में सहेजा गया',
    daysSummary: (days) => `${days} काम के दिन; सही तारीखें नहीं बताई गईं`,
    currency: 'INR',
  },
  te: {
    tagline: 'మీ గొంతు, మీ హక్కులు',
    intro: 'బకాయి వేతనాల వివరాలు చెప్పడానికి సులభమైన మార్గం.',
    language: 'మీ భాషను ఎంచుకోండి',
    languageHint: 'మీరు ఎప్పుడైనా మార్చుకోవచ్చు.',
    startTitle: 'మీకు రావాల్సిన బకాయి వేతనం గురించి చెప్పండి',
    startHint: 'మైక్రోఫోన్ నొక్కి మాట్లాడండి లేదా చిన్నగా టైప్ చేయండి. ఒక్కో వివరాన్ని విడిగా అడుగుతాం.',
    firstPrompt: 'మైక్రోఫోన్ నొక్కి మీ బకాయి వేతనం గురించి చెప్పండి',
    introPlaceholder: 'ఉదాహరణ: నిర్మాణ స్థలంలో పని చేశాను, కానీ పూర్తి వేతనం అందలేదు.',
    startReport: 'నా వివరాలు కొనసాగించండి',
    demo: 'డెమో ప్రయత్నించండి',
    demoHint: 'మొత్తం ప్రక్రియను పరీక్షించడానికి నమూనా వివరాలు నింపుతుంది.',
    transcript: 'మేము విన్నది',
    noTranscript: 'మాట వినిపించలేదు. మళ్ళీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    unclear: 'మాట స్పష్టంగా అర్థం కాలేదు. మళ్ళీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    permission: 'మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సైట్ సెట్టింగ్స్‌లో మైక్రోఫోన్‌ను అనుమతించి మళ్ళీ ప్రయత్నించండి.',
    speechUnsupported: 'ఈ బ్రౌజర్‌లో మాట గుర్తింపు అందుబాటులో లేదు. దయచేసి క్రింద టైప్ చేయండి.',
    speechUnavailable: 'మాట గుర్తింపు ప్రారంభం కాలేదు. మైక్రోఫోన్ మరియు బ్రౌజర్ అనుమతులను తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
    voicesUnavailable: 'ఈ బ్రౌజర్‌లో మాటగా సమాధానం అందుబాటులో లేదు. స్క్రీన్‌పై చదివి సమాధానం ఇవ్వవచ్చు.',
    questionTitle: 'మీ వేతన వివరాలు',
    step: 'ప్రశ్న',
    of: 'లో',
    processing: 'మీ సమాధానాన్ని పరిశీలిస్తున్నాం…',
    speakingLabel: 'మాట్లాడుతున్నాం',
    employer: 'యజమాని లేదా కాంట్రాక్టర్ పేరు',
    employerHint: 'మిమ్మల్ని పనిలోకి తీసుకున్నవారు లేదా వేతనం ఇస్తామని చెప్పినవారు ఎవరు?',
    dailyWage: 'రోజువారీ వేతనం (₹)',
    dailyWageHint: 'ఒక రోజు పనికి మీకు వాగ్దానం చేసిన మొత్తాన్ని నమోదు చేయండి.',
    daysWorked: 'పని చేసిన రోజుల సంఖ్య',
    daysWorkedHint: 'మీరు మొత్తం ఎన్ని రోజులు పని చేశారు?',
    received: 'ఇప్పటికే అందిన మొత్తం (₹)',
    receivedHint: 'ఇప్పటివరకు అందిన మొత్తం నమోదు చేయండి.',
    textFallback: 'మీ సమాధానం టైప్ చేయండి',
    employerPlaceholder: 'ఉదా: రవి కన్‌స్ట్రక్షన్స్',
    numberPlaceholder: 'సంఖ్య నమోదు చేయండి',
    listen: 'మాటతో సమాధానం ఇవ్వండి',
    listening: 'వింటున్నాం… ఆపడానికి నొక్కండి',
    stopListening: 'వినడం ఆపండి',
    stopSpeaking: 'మాటను ఆపండి',
    continue: 'సమాధానం భద్రపరచి కొనసాగండి',
    back: 'వెనక్కి',
    required: 'దయచేసి సమాధానం నమోదు చేయండి.',
    invalidNumber: 'అంకెలతో సరైన సంఖ్య నమోదు చేయండి (ఉదా: 700).',
    negativeNumber: 'మొత్తం మైనస్‌లో ఉండకూడదు.',
    invalidDays: 'సున్నా కంటే ఎక్కువ పూర్తి రోజుల సంఖ్య నమోదు చేయండి.',
    invalidMoney: 'రెండు దశాంశ స్థానాల వరకు మాత్రమే నమోదు చేయండి.',
    reviewTitle: 'మీ వివరాలను తనిఖీ చేయండి',
    reviewHint: 'ప్రతి వివరాన్ని తనిఖీ చేయండి. ముసాయిదా తయారు చేయడానికి ముందు మార్చవచ్చు.',
    workerName: 'మీ పేరు (ఐచ్ఛికం)',
    workerHint: 'మీ పేరు చేర్చకూడదనుకుంటే ఖాళీగా ఉంచండి.',
    period: 'పని చేసిన కాలం (ఐచ్ఛికం)',
    periodHint: 'ఖాళీగా ఉంచితే ఖచ్చితమైన తేదీలు తెలియవని ముసాయిదాలో ఉంటుంది.',
    periodPlaceholder: 'ఉదా: 1–12 నవంబర్ 2026',
    workDays: 'పని చేసిన రోజులు',
    earned: 'పని చేసినందుకు మొత్తం వేతనం',
    alreadyPaid: 'అందిన మొత్తం',
    outstanding: 'అంచనా బకాయి వేతనం',
    noOutstanding: 'ఈ వివరాల ప్రకారం బకాయి లేదు',
    extraPaid: 'మొత్తం వేతనం కంటే అధికంగా అందిన మొత్తం',
    confirm: 'ఫిర్యాదు ముసాయిదా తయారు చేయండి',
    correction: 'కొనసాగించే ముందు గుర్తించిన వివరాలను సరిచేయండి.',
    complaintTitle: 'మీ ఫిర్యాదు ముసాయిదా',
    draftNotice: 'ఇది మీరు పరిశీలించడానికి రూపొందించిన ముసాయిదా. ఎక్కడా పంపలేదు లేదా సమర్పించలేదు.',
    copy: 'ఫిర్యాదును కాపీ చేయండి',
    copied: 'ఫిర్యాదు కాపీ అయింది.',
    copyError: 'స్వయంగా కాపీ కాలేదు. ముసాయిదా పాఠ్యాన్ని ఎంచుకుని కాపీ చేయండి.',
    download: 'TXT డౌన్‌లోడ్ చేయండి',
    startAgain: 'కొత్త నివేదిక ప్రారంభించండి',
    savedTitle: 'మీ భద్రపరచిన వివరాలు',
    savedEmpty: 'మీ బకాయి వేతన ఫిర్యాదు ఇక్కడ కనిపిస్తుంది.',
    latest: 'తాజా వేతన ఫిర్యాదు',
    viewDraft: 'భద్రపరచిన ముసాయిదా చూడండి',
    privacy: 'ఈ నమూనాలో మీ వివరాలు ఈ బ్రౌజర్‌లోనే ఉంటాయి.',
    privateHint: 'ఖాతా అవసరం లేదు. ఏదీ స్వయంగా పంపబడదు.',
    voiceNote: 'మాట గుర్తింపు బ్రౌజర్ మద్దతు మరియు ఇంటర్నెట్‌పై ఆధారపడవచ్చు. కలిపి మాట్లాడిన భాష సరిగా గుర్తించబడకపోవచ్చు. కొనసాగించే ముందు వినిపించిన పాఠ్యాన్ని తనిఖీ చేసి సరిచేయండి.',
    howTitle: 'ఇది ఎలా పని చేస్తుంది',
    howOne: 'ఏం జరిగిందో చెప్పండి',
    howTwo: 'వేతన వివరాలు తనిఖీ చేయండి',
    howThree: 'సమీక్షించడానికి ముసాయిదా తయారు చేయండి',
    errorTitle: 'దయచేసి తనిఖీ చేయండి',
    storageReadError: 'ఈ బ్రౌజర్‌లో భద్రపరచిన వివరాలు చదవలేకపోయాం.',
    storageWriteError: 'ముసాయిదా సిద్ధంగా ఉంది, కానీ ఈ బ్రౌజర్ దాన్ని భద్రపరచలేకపోయింది. బ్రౌజర్ నిల్వ సెట్టింగులను తనిఖీ చేయండి.',
    notSubmitted: 'సమర్పించబడలేదు',
    backToReview: 'వివరాలకు తిరిగి వెళ్లండి',
    cancel: 'మాటను ఆపండి',
    saved: 'ఈ బ్రౌజర్‌లో భద్రపరచబడింది',
    daysSummary: (days) => `${days} పని రోజులు; ఖచ్చితమైన తేదీలు తెలియవు`,
    currency: 'INR',
  },
};

const QUESTION_FIELDS = [
  { key: 'employer', label: 'employer', hint: 'employerHint', type: 'text' },
  { key: 'dailyWage', label: 'dailyWage', hint: 'dailyWageHint', type: 'number' },
  { key: 'daysWorked', label: 'daysWorked', hint: 'daysWorkedHint', type: 'number' },
  { key: 'amountReceived', label: 'received', hint: 'receivedHint', type: 'number' },
];

const NUMBER_WORDS = new Map(
  Object.entries({
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
    ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
    sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, lakh: 100000,
    एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10,
    ग्यारह: 11, बारह: 12, तेरह: 13, चौदह: 14, पंद्रह: 15, सोलह: 16, सत्रह: 17, अठारह: 18,
    उन्नीस: 19, बीस: 20, तीस: 30, चालीस: 40, पचास: 50, साठ: 60, सत्तर: 70, अस्सी: 80,
    नब्बे: 90, सौ: 100, हजार: 1000, हज़ार: 1000, लाख: 100000,
    ఒకటి: 1, ఒక: 1, రెండు: 2, మూడు: 3, నాలుగు: 4, ఐదు: 5, ఆరు: 6, ఏడు: 7, ఎనిమిది: 8,
    తొమ్మిది: 9, పది: 10, పదకొండు: 11, పన్నెండు: 12, పదమూడు: 13, పద్నాలుగు: 14, పదిహేను: 15,
    పదహారు: 16, పదిహేడు: 17, పద్దెనిమిది: 18, పంతొమ్మిది: 19, ఇరవై: 20, ముప్పై: 30,
    నలభై: 40, యాభై: 50, అరవై: 60, డెబ్బై: 70, ఎనభై: 80, తొంభై: 90, వంద: 100,
    వెయ్యి: 1000, వేలు: 1000, లక్ష: 100000,
  }),
);

function normalizeDigits(value) {
  return value.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66));
}

function parseSpokenNumber(value) {
  const normalized = normalizeDigits(value);
  const digitMatch = normalized.match(/\d+(?:\.\d+)?/);
  if (digitMatch) return digitMatch[0];

  const tokens = normalized.toLocaleLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  let total = 0;
  let current = 0;
  let found = false;

  for (const token of tokens) {
    const number = NUMBER_WORDS.get(token);
    if (number === undefined) continue;
    found = true;
    if (number === 100) current = Math.max(current, 1) * 100;
    else if (number >= 1000) {
      total += Math.max(current, 1) * number;
      current = 0;
    } else current += number;
  }

  return found ? String(total + current) : '';
}

function parseFormNumber(value) {
  const normalized = normalizeDigits(value.trim()).replace(/,/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function formatRupees(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

function Icon({ name, size = 22 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  if (name === 'mic') return <svg {...common}><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></svg>;
  if (name === 'check') return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  if (name === 'arrow') return <svg {...common}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
  if (name === 'back') return <svg {...common}><path d="m15 18-6-6 6-6M9 12h11" /></svg>;
  if (name === 'shield') return <svg {...common}><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></svg>;
  if (name === 'copy') return <svg {...common}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></svg>;
  if (name === 'download') return <svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5m-5 5V3" /></svg>;
  if (name === 'spark') return <svg {...common}><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" /></svg>;
  return null;
}

function readSavedRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Saved wage records are not a list.');
  const recordsAreValid = parsed.every((record) => (
    record && typeof record.id === 'string' && typeof record.employer === 'string'
    && typeof record.complaint === 'string' && typeof record.createdAt === 'string'
    && Number.isFinite(record.pendingAmount) && Number.isFinite(record.dailyWage)
    && Number.isInteger(record.daysWorked) && Number.isFinite(record.amountReceived)
  ));
  if (!recordsAreValid) throw new Error('Saved wage record data is invalid.');
  return parsed;
}

function makeComplaint(values, language, days) {
  const name = values.workerName.trim();
  const employer = values.employer.trim();
  const period = values.workPeriod.trim() || TEXT[language].daysSummary(days);
  const earned = Number(values.dailyWage) * days;
  const received = Number(values.amountReceived);
  const pending = earned - received;

  if (language === 'hi') {
    return `सेवा में,\nसंबंधित अधिकारी\n\nविषय: बकाया मज़दूरी के भुगतान में सहायता का अनुरोध\n\nमेरा नाम ${name || 'मज़दूर'} है। मैंने ${employer} के लिए अनौपचारिक मज़दूर के रूप में काम किया।\nकाम की अवधि: ${period}।\nमेरी रोज़ की तय मज़दूरी ${formatRupees(Number(values.dailyWage))} थी और मैंने ${days} दिन काम किया। मेरी कुल बनती मज़दूरी ${formatRupees(earned)} है।\nमुझे ${formatRupees(received)} मिल चुके हैं। ${pending > 0 ? `अनुमानित बकाया रकम ${formatRupees(pending)} है।` : pending < 0 ? `कुल बनती मज़दूरी से ${formatRupees(Math.abs(pending))} अधिक भुगतान मिला है।` : 'दिए गए विवरण के अनुसार कोई बकाया रकम नहीं है।'}\n\nकृपया इस मज़दूरी भुगतान के मामले को सुलझाने में मेरी सहायता करें।\n\nनाम: ${name || '________________'}\nतारीख: ________________\n\nयह केवल जांचने के लिए बनाया गया मसौदा है। इसे कहीं जमा या भेजा नहीं गया है।`;
  }
  if (language === 'te') {
    return `కు,\nసంబంధిత అధికారి\n\nవిషయం: బకాయి వేతనాల చెల్లింపులో సహాయం కోరుతూ\n\nనా పేరు ${name || 'కార్మికుడు'}. నేను ${employer} వద్ద అసంఘటిత కార్మికుడిగా పని చేశాను.\nపని చేసిన కాలం: ${period}.\nనా రోజువారీ వేతనం ${formatRupees(Number(values.dailyWage))}; నేను ${days} రోజులు పని చేశాను. మొత్తం రావాల్సిన వేతనం ${formatRupees(earned)}.\nనాకు ${formatRupees(received)} అందాయి. ${pending > 0 ? `అంచనా బకాయి మొత్తం ${formatRupees(pending)}.` : pending < 0 ? `మొత్తం వేతనం కంటే ${formatRupees(Math.abs(pending))} అధికంగా అందాయి.` : 'ఈ వివరాల ప్రకారం బకాయి మొత్తం లేదు.'}\n\nఈ వేతన చెల్లింపు సమస్యను పరిష్కరించడానికి దయచేసి సహాయం చేయండి.\n\nపేరు: ${name || '________________'}\nతేదీ: ________________\n\nఇది పరిశీలన కోసం మాత్రమే రూపొందించిన ముసాయిదా. ఎక్కడా సమర్పించబడలేదు లేదా పంపబడలేదు.`;
  }
  return `To the relevant officer,\n\nSubject: Request for help with unpaid wages\n\nMy name is ${name || 'the worker'}. I worked for ${employer} as an informal worker.\nWork period: ${period}.\nMy agreed daily wage was ${formatRupees(Number(values.dailyWage))}, and I worked ${days} days. Total wages for this work: ${formatRupees(earned)}.\nAmount received: ${formatRupees(received)}. ${pending > 0 ? `Estimated pending wages: ${formatRupees(pending)}.` : pending < 0 ? `Amount received above total wages: ${formatRupees(Math.abs(pending))}.` : 'There is no unpaid balance based on the details provided.'}\n\nI respectfully request assistance in resolving this wage payment matter.\n\nName: ${name || '________________'}\nDate: ________________\n\nThis draft is for review only. It has not been submitted or sent anywhere.`;
}

function App() {
  const [language, setLanguage] = useState('en');
  const [stage, setStage] = useState('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [values, setValues] = useState({
    intro: '',
    employer: '',
    dailyWage: '',
    daysWorked: '',
    amountReceived: '',
    workerName: '',
    workPeriod: '',
  });
  const [transcript, setTranscript] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('idle');
  const [voiceError, setVoiceError] = useState('');
  const [formError, setFormError] = useState('');
  const [storageErrorKey, setStorageErrorKey] = useState('');
  const [records, setRecords] = useState([]);
  const [complaint, setComplaint] = useState('');
  const [complaintRecord, setComplaintRecord] = useState(null);
  const [copyMessage, setCopyMessage] = useState('');
  const recognitionRef = useRef(null);
  const voiceStatusRef = useRef('idle');
  const recognitionModeRef = useRef('intro');
  const transcriptRef = useRef(null);
  const textInputRef = useRef(null);
  const t = TEXT[language];
  const recognitionSupported = typeof window !== 'undefined'
    && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const parsedWage = parseFormNumber(values.dailyWage);
  const parsedDays = parseFormNumber(values.daysWorked);
  const parsedReceived = parseFormNumber(values.amountReceived);
  const calculationReady = parsedWage !== null && parsedDays !== null && parsedReceived !== null;
  const earnedAmount = (parsedWage || 0) * (parsedDays || 0);
  const pendingAmount = earnedAmount - (parsedReceived || 0);
  const currentQuestion = QUESTION_FIELDS[questionIndex];
  const storageError = storageErrorKey ? t[storageErrorKey] : '';

  const updateVoiceStatus = useCallback((next) => {
    voiceStatusRef.current = next;
    setVoiceStatus(next);
  }, []);

  useEffect(() => {
    try {
      setRecords(readSavedRecords());
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof Error) {
        setStorageErrorKey('storageReadError');
        setRecords([]);
      } else {
        throw error;
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = SPEECH_LANGUAGES[language];
  }, [language]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    if (transcript && transcriptRef.current) {
      transcriptRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [transcript]);

  const speak = useCallback((message) => {
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
      setVoiceError(t.voicesUnavailable);
      updateVoiceStatus('error');
      return false;
    }
    const voices = window.speechSynthesis.getVoices();
    const languagePrefix = SPEECH_LANGUAGES[language].split('-')[0];
    const voice = voices.find((item) => item.lang.toLowerCase() === SPEECH_LANGUAGES[language].toLowerCase())
      || voices.find((item) => item.lang.toLowerCase().startsWith(`${languagePrefix}-`));
    if (!voice) {
      setVoiceError(t.voicesUnavailable);
      updateVoiceStatus('error');
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = SPEECH_LANGUAGES[language];
    utterance.voice = voice;
    utterance.onstart = () => updateVoiceStatus('speaking');
    utterance.onend = () => {
      if (voiceStatusRef.current === 'speaking') updateVoiceStatus('idle');
    };
    utterance.onerror = () => {
      updateVoiceStatus('error');
      setVoiceError(t.voicesUnavailable);
    };
    updateVoiceStatus('processing');
    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      if (error instanceof Error) {
        updateVoiceStatus('error');
        setVoiceError(t.voicesUnavailable);
      } else {
        throw error;
      }
    }
    return true;
  }, [language, t.voicesUnavailable, updateVoiceStatus]);

  const startListening = (mode) => {
    setVoiceError('');
    setFormError('');
    setCopyMessage('');
    setTranscript('');
    if (!recognitionSupported) {
      setVoiceError(t.speechUnsupported);
      updateVoiceStatus('error');
      textInputRef.current?.focus();
      return;
    }
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    window.speechSynthesis?.cancel();
    updateVoiceStatus('processing');
    recognitionModeRef.current = mode;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    try {
      recognition = new Recognition();
    } catch (error) {
      if (error instanceof Error) {
        setVoiceError(t.speechUnavailable);
        updateVoiceStatus('error');
        return;
      }
      throw error;
    }
    recognition.lang = SPEECH_LANGUAGES[language];
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    let receivedResult = false;

    recognition.onstart = () => updateVoiceStatus('listening');
    recognition.onresult = (event) => {
      let heard = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        heard += event.results[index][0].transcript;
      }
      const cleanTranscript = heard.trim();
      if (!cleanTranscript) return;
      receivedResult = true;
      const activeMode = recognitionModeRef.current;
      setTranscript(cleanTranscript);
      if (activeMode === 'intro') {
        setValues((previous) => ({ ...previous, intro: cleanTranscript }));
        updateVoiceStatus('processing');
        speak(language === 'hi'
          ? 'धन्यवाद। नीचे लिखे शब्द जांचें और चाहें तो ठीक करें।'
          : language === 'te'
            ? 'ధన్యవాదాలు. క్రింద ఉన్న మాటలను తనిఖీ చేసి అవసరమైతే సరిచేయండి.'
            : 'Thank you. Check the words below and correct them if needed.');
      } else {
        const field = QUESTION_FIELDS[activeMode];
        const answer = field.type === 'number' ? parseSpokenNumber(cleanTranscript) : cleanTranscript;
        if (answer) setValues((previous) => ({ ...previous, [field.key]: answer }));
        else setFormError(t.unclear);
        updateVoiceStatus('processing');
        const acknowledgement = answer
          ? (language === 'hi' ? `मैंने ${answer} सुना। आगे बढ़ने से पहले इसे जांचें या ठीक करें।`
            : language === 'te' ? `${answer} అని విన్నాను. కొనసాగించే ముందు తనిఖీ చేసి సరిచేయండి.`
              : `I heard ${answer}. Check or correct it before continuing.`)
          : t.unclear;
        speak(acknowledgement);
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'aborted') {
        if (voiceStatusRef.current === 'listening') updateVoiceStatus('idle');
        return;
      }
      const message = event.error === 'not-allowed' || event.error === 'service-not-allowed'
        ? t.permission
        : event.error === 'no-speech'
          ? t.noTranscript
          : t.speechUnavailable;
      setVoiceError(message);
      updateVoiceStatus('error');
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) recognitionRef.current = null;
      if (voiceStatusRef.current === 'listening') {
        if (!receivedResult) {
          setVoiceError(t.noTranscript);
          updateVoiceStatus('error');
        } else updateVoiceStatus('idle');
      }
    };
    try {
      recognition.start();
    } catch (error) {
      if (error instanceof Error) {
        setVoiceError(t.speechUnavailable);
        updateVoiceStatus('error');
      } else {
        throw error;
      }
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    updateVoiceStatus('idle');
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    updateVoiceStatus('idle');
  };

  const updateValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setFormError('');
  };

  const beginQuestions = (event) => {
    event.preventDefault();
    if (!values.intro.trim()) {
      setFormError(t.required);
      return;
    }
    setFormError('');
    setTranscript('');
    setQuestionIndex(0);
    setStage('questions');
    updateVoiceStatus('idle');
  };

  const submitAnswer = (event) => {
    event.preventDefault();
    const { key, type } = currentQuestion;
    const raw = values[key].trim();
    if (type === 'text') {
      if (!raw) {
        setFormError(t.required);
        return;
      }
    } else {
      if (/^[−-]/.test(raw)) {
        setFormError(t.negativeNumber);
        return;
      }
      const number = parseFormNumber(raw);
      if (number === null) {
        setFormError(t.invalidNumber);
        return;
      }
      if (number < 0) {
        setFormError(t.negativeNumber);
        return;
      }
      if (key === 'daysWorked' && (!Number.isInteger(number) || number < 1)) {
        setFormError(t.invalidDays);
        return;
      }
      setValues((previous) => ({ ...previous, [key]: String(number) }));
    }
    setFormError('');
    setTranscript('');
    updateVoiceStatus('idle');
    if (questionIndex < QUESTION_FIELDS.length - 1) setQuestionIndex((index) => index + 1);
    else setStage('review');
  };

  const saveComplaint = (event) => {
    event.preventDefault();
    const wage = parseFormNumber(values.dailyWage);
    const days = parseFormNumber(values.daysWorked);
    const received = parseFormNumber(values.amountReceived);
    if (!values.employer.trim() || wage === null || days === null || received === null
      || wage < 0 || received < 0 || days < 1 || !Number.isInteger(days)) {
      setFormError(t.correction);
      return;
    }
    const generated = makeComplaint(values, language, days);
    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      language,
      workerName: values.workerName.trim(),
      employer: values.employer.trim(),
      workPeriod: values.workPeriod.trim() || t.daysSummary(days),
      dailyWage: wage,
      daysWorked: days,
      amountReceived: received,
      pendingAmount: wage * days - received,
      complaint: generated,
    };
    setComplaint(generated);
    setComplaintRecord(record);
    setStorageErrorKey('');
    try {
      const nextRecords = [record, ...readSavedRecords()].slice(0, 10);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords));
      setRecords(nextRecords);
    } catch (error) {
      if (error instanceof Error) {
        setStorageErrorKey('storageWriteError');
        setRecords((previous) => [record, ...previous].slice(0, 10));
      } else {
        throw error;
      }
    }
    setCopyMessage('');
    setFormError('');
    setStage('complaint');
  };

  const loadDemo = () => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    window.speechSynthesis?.cancel();
    setValues({
      intro: 'I worked for twelve days and have not received all my wages.',
      employer: 'Ravi Constructions',
      dailyWage: '700',
      daysWorked: '12',
      amountReceived: '2000',
      workerName: 'Ramesh Kumar',
      workPeriod: '',
    });
    setTranscript('');
    setQuestionIndex(0);
    setStage('review');
    setFormError('');
    setVoiceError('');
    updateVoiceStatus('idle');
  };

  const resetReport = () => {
    setValues({
      intro: '',
      employer: '',
      dailyWage: '',
      daysWorked: '',
      amountReceived: '',
      workerName: '',
      workPeriod: '',
    });
    setComplaint('');
    setComplaintRecord(null);
    setTranscript('');
    setFormError('');
    setVoiceError('');
    setCopyMessage('');
    setStorageErrorKey('');
    setStage('intro');
    setQuestionIndex(0);
    updateVoiceStatus('idle');
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    window.speechSynthesis?.cancel();
  };

  const copyComplaint = async (text) => {
    setCopyMessage('');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(text);
      setCopyMessage(t.copied);
    } catch (error) {
      if (error instanceof Error) setCopyMessage(t.copyError);
      else throw error;
    }
  };

  const downloadComplaint = (text) => {
    const file = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kaamsaathi-wage-complaint.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const renderTranscript = () => transcript && (
    <div className="transcript" ref={transcriptRef} aria-live="polite">
      <span className="transcript-label">{t.transcript}</span>
      <p>{transcript}</p>
    </div>
  );

  const renderVoiceControls = (mode, prominent = false, prompt = t.firstPrompt) => (
    <div className={`voice-controls${prominent ? ' voice-controls--prominent' : ''}`}>
      <button
        className={`mic-button${prominent ? ' mic-button--large' : ''}${voiceStatus === 'listening' ? ' is-listening' : ''}`}
        type="button"
        onClick={() => voiceStatus === 'listening' ? stopListening() : startListening(mode)}
        aria-label={voiceStatus === 'listening' ? t.stopListening : t.listen}
        aria-pressed={voiceStatus === 'listening'}
      >
        <Icon name="mic" size={prominent ? 32 : 21} />
      </button>
      <div>
        <span className="voice-prompt">{voiceStatus === 'listening' ? t.listening : prompt}</span>
        {prominent && <span className="voice-subprompt">{t.startHint}</span>}
      </div>
      {voiceStatus === 'speaking' && (
        <button className="stop-button" type="button" onClick={stopSpeaking}>{t.stopSpeaking}</button>
      )}
    </div>
  );

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); resetReport(); }} aria-label="KAAMSAATHI home">
          <span className="brand-mark"><Icon name="spark" size={22} /></span>
          <span>KAAMSAATHI</span>
        </a>
        <div className="header-right">
          <span className="prototype-badge"><span /> {t.notSubmitted}</span>
          <label className="language-select">
            <span className="sr-only">{t.language}</span>
            <select
              value={language}
              onChange={(event) => {
                recognitionRef.current?.abort();
                recognitionRef.current = null;
                window.speechSynthesis?.cancel();
                updateVoiceStatus('idle');
                setLanguage(event.target.value);
                setVoiceError('');
                setFormError('');
                setCopyMessage('');
              }}
              aria-label={t.language}
            >
              <option value="te">తెలుగు</option>
              <option value="hi">हिन्दी</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-mark" /> WORKER-LED · PRIVATE · SIMPLE</p>
            <h1>KAAMSAATHI <span>– {t.tagline}</span></h1>
            <p className="hero-intro">{t.intro}</p>
          </div>
          <div className="hero-decoration" aria-hidden="true">
            <div className="sun-shape" />
            <div className="decoration-card"><Icon name="shield" size={20} /><span>{t.privateHint}</span></div>
          </div>
        </section>

        <div className="content-grid">
          <section className="main-card" aria-label="Wage complaint form">
            {voiceError && (
              <div className="notice notice--error" role="alert">
                <span className="notice-dot" />
                <div><strong>{t.errorTitle}</strong><p>{voiceError}</p></div>
              </div>
            )}

            {voiceStatus === 'processing' && (
              <div className="status-line" role="status"><span className="spinner" /> {t.processing}</div>
            )}
            {voiceStatus === 'speaking' && (
              <div className="status-line" role="status"><span className="sound-bars">▮▮▮</span> {t.speakingLabel}</div>
            )}

            {stage === 'intro' && (
              <div className="step-content">
                <div className="card-kicker"><span className="step-number">01</span> {t.howOne}</div>
                <h2>{t.startTitle}</h2>
                <p className="section-lead">{t.startHint}</p>
                <div className="voice-prompt-card">
                  {renderVoiceControls('intro', true, t.firstPrompt)}
                </div>
                <form onSubmit={beginQuestions} noValidate>
                  <label className="field-label" htmlFor="intro-note">{t.textFallback}</label>
                  <textarea
                    id="intro-note"
                    ref={textInputRef}
                    rows="3"
                    value={values.intro}
                    onChange={(event) => updateValue('intro', event.target.value)}
                    placeholder={t.introPlaceholder}
                  />
                  {renderTranscript()}
                  {formError && <p className="field-error" role="alert">{formError}</p>}
                  <div className="button-row button-row--end">
                    <button className="button button--primary" type="submit">
                      {t.startReport}<Icon name="arrow" size={18} />
                    </button>
                  </div>
                </form>
                <div className="demo-row">
                  <button className="demo-button" type="button" onClick={loadDemo}>
                    <Icon name="spark" size={17} /> {t.demo}
                  </button>
                  <span>{t.demoHint}</span>
                </div>
              </div>
            )}

            {stage === 'questions' && currentQuestion && (
              <div className="step-content">
                <div className="progress-heading">
                  <div className="card-kicker"><span className="step-number">02</span> {t.questionTitle}</div>
                  <span className="step-count">{t.step} {questionIndex + 1} {t.of} {QUESTION_FIELDS.length}</span>
                </div>
                <div className="progress-track" aria-label={`Step ${questionIndex + 1} of ${QUESTION_FIELDS.length}`}>
                  <span style={{ width: `${((questionIndex + 1) / QUESTION_FIELDS.length) * 100}%` }} />
                </div>
                <h2>{t[currentQuestion.label]}</h2>
                <p className="section-lead">{t[currentQuestion.hint]}</p>
                <div className="voice-prompt-card voice-prompt-card--compact">
                  {renderVoiceControls(questionIndex, false, t[currentQuestion.label])}
                </div>
                <form onSubmit={submitAnswer} noValidate>
                  <label className="field-label" htmlFor={`answer-${currentQuestion.key}`}>{t.textFallback}</label>
                  <input
                    id={`answer-${currentQuestion.key}`}
                    ref={textInputRef}
                    type="text"
                    inputMode={currentQuestion.type === 'number' ? 'decimal' : 'text'}
                    autoComplete={currentQuestion.key === 'employer' ? 'organization' : 'off'}
                    value={values[currentQuestion.key]}
                    onChange={(event) => updateValue(currentQuestion.key, event.target.value)}
                    placeholder={currentQuestion.type === 'number' ? t.numberPlaceholder : t.employerPlaceholder}
                    aria-describedby={`hint-${currentQuestion.key}`}
                  />
                  <p className="field-hint" id={`hint-${currentQuestion.key}`}>{t[currentQuestion.hint]}</p>
                  {renderTranscript()}
                  {formError && <p className="field-error" role="alert">{formError}</p>}
                  <div className="button-row button-row--between">
                    <button
                      className="button button--quiet"
                      type="button"
                      onClick={() => {
                        if (questionIndex === 0) setStage('intro');
                        else setQuestionIndex((index) => index - 1);
                        setFormError('');
                      }}
                    >
                      <Icon name="back" size={18} /> {t.back}
                    </button>
                    <button className="button button--primary" type="submit">
                      {t.continue}<Icon name="arrow" size={18} />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {stage === 'review' && (
              <div className="step-content">
                <div className="card-kicker"><span className="step-number">03</span> {t.reviewTitle}</div>
                <h2>{t.reviewTitle}</h2>
                <p className="section-lead">{t.reviewHint}</p>
                <form onSubmit={saveComplaint} noValidate>
                  <div className="review-fields">
                    <label className="field-label" htmlFor="review-worker">{t.workerName}
                      <input id="review-worker" type="text" value={values.workerName} onChange={(event) => updateValue('workerName', event.target.value)} />
                    </label>
                    <p className="field-hint">{t.workerHint}</p>
                    <label className="field-label" htmlFor="review-employer">{t.employer}
                      <input id="review-employer" type="text" value={values.employer} onChange={(event) => updateValue('employer', event.target.value)} />
                    </label>
                    <label className="field-label" htmlFor="review-period">{t.period}
                      <input id="review-period" type="text" value={values.workPeriod} onChange={(event) => updateValue('workPeriod', event.target.value)} placeholder={t.periodPlaceholder} />
                    </label>
                    <p className="field-hint">{t.periodHint}</p>
                    <div className="review-numbers">
                      <label className="field-label" htmlFor="review-wage">{t.dailyWage}
                        <input id="review-wage" type="text" inputMode="decimal" value={values.dailyWage} onChange={(event) => updateValue('dailyWage', event.target.value)} />
                      </label>
                      <label className="field-label" htmlFor="review-days">{t.daysWorked}
                        <input id="review-days" type="text" inputMode="numeric" value={values.daysWorked} onChange={(event) => updateValue('daysWorked', event.target.value)} />
                      </label>
                      <label className="field-label" htmlFor="review-received">{t.received}
                        <input id="review-received" type="text" inputMode="decimal" value={values.amountReceived} onChange={(event) => updateValue('amountReceived', event.target.value)} />
                      </label>
                    </div>
                  </div>
                  {formError && <p className="field-error" role="alert">{formError}</p>}
                  <div className="calculation-card" aria-live="polite">
                    <div className="calculation-line"><span>{t.workDays}</span><strong>{values.daysWorked || '—'}</strong></div>
                    <div className="calculation-line"><span>{t.earned}</span><strong>{calculationReady ? formatRupees(earnedAmount) : '—'}</strong></div>
                    <div className="calculation-line"><span>{t.alreadyPaid}</span><strong>{parsedReceived === null ? '—' : formatRupees(parsedReceived)}</strong></div>
                    <div className="calculation-total">
                      <span>{!calculationReady ? t.outstanding : pendingAmount > 0 ? t.outstanding : pendingAmount < 0 ? t.extraPaid : t.noOutstanding}</span>
                      <strong>{calculationReady ? formatRupees(Math.abs(pendingAmount)) : '—'}</strong>
                    </div>
                  </div>
                  <div className="button-row button-row--between">
                    <button className="button button--quiet" type="button" onClick={() => { setStage('questions'); setQuestionIndex(QUESTION_FIELDS.length - 1); }}>
                      <Icon name="back" size={18} /> {t.back}
                    </button>
                    <button className="button button--primary" type="submit">
                      {t.confirm}<Icon name="arrow" size={18} />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {stage === 'complaint' && (
              <div className="step-content">
                <div className="card-kicker"><span className="step-number"><Icon name="check" size={18} /></span> {t.notSubmitted}</div>
                <h2>{t.complaintTitle}</h2>
                <p className="section-lead">{t.draftNotice}</p>
                <div className="complaint-summary">
                  <span>{t.outstanding}</span>
                  <strong>{(complaintRecord?.pendingAmount ?? pendingAmount) > 0 ? formatRupees(complaintRecord?.pendingAmount ?? pendingAmount) : formatRupees(0)}</strong>
                </div>
                <pre className="complaint-draft" tabIndex="0" aria-label={t.complaintTitle}>{complaint}</pre>
                <div className="draft-actions">
                  <button className="button button--primary" type="button" onClick={() => copyComplaint(complaint)}>
                    <Icon name="copy" size={18} /> {t.copy}
                  </button>
                  <button className="button button--outline" type="button" onClick={() => downloadComplaint(complaint)}>
                    <Icon name="download" size={18} /> {t.download}
                  </button>
                </div>
                {copyMessage && <p className={copyMessage === t.copied ? 'success-message' : 'field-error'} role="status">{copyMessage}</p>}
                {storageError && <div className="notice notice--error storage-notice" role="alert"><span className="notice-dot" /><p>{storageError}</p></div>}
                <button className="button button--quiet new-report" type="button" onClick={resetReport}>{t.startAgain}</button>
              </div>
            )}
          </section>

          <aside className="side-column">
            <section className="side-card how-card">
              <h2>{t.howTitle}</h2>
              <ol className="how-list">
                {[t.howOne, t.howTwo, t.howThree].map((item, index) => (
                  <li key={item}><span>{index + 1}</span>{item}</li>
                ))}
              </ol>
              <div className="privacy-note">
                <Icon name="shield" size={21} />
                <div><strong>{t.privacy}</strong><span>{t.privateHint}</span></div>
              </div>
            </section>
            <section className="side-card records-card">
              <div className="records-heading">
                <span className="records-icon"><Icon name="check" size={18} /></span>
                <h2>{t.savedTitle}</h2>
              </div>
              {storageError && stage !== 'complaint' && <p className="saved-error" role="alert">{storageError}</p>}
              {records.length === 0 ? (
                <p className="saved-empty">{t.savedEmpty}</p>
              ) : (
                <div className="latest-record">
                  <span className="saved-label">{t.latest}</span>
                  <strong>{records[0].employer}</strong>
                  <span className="record-amount">{formatRupees(Math.max(0, records[0].pendingAmount))}</span>
                  <span className="record-date">{new Date(records[0].createdAt).toLocaleDateString(SPEECH_LANGUAGES[records[0].language] || 'en-IN')}</span>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => { setComplaint(records[0].complaint); setComplaintRecord(records[0]); setStage('complaint'); setStorageErrorKey(''); }}
                  >
                    {t.viewDraft}<Icon name="arrow" size={16} />
                  </button>
                </div>
              )}
            </section>
            <p className="voice-limitation">{t.voiceNote}</p>
          </aside>
        </div>
      </main>
      <footer className="site-footer">
        <span>KAAMSAATHI <span className="footer-dot">·</span> {t.notSubmitted}</span>
        <span>{t.privacy}</span>
      </footer>
    </div>
  );
}

export default App;
