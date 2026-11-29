import { useCallback, useEffect, useRef, useState } from 'react';
import { SAMPLE_SCHEMES } from './data/schemes.js';
import { DEMO_RECORD } from './data/demoRecord.js';
import { makeComplaint } from './lib/complaints.js';
import { CONVERSATION_STAGE, WAGE_QUESTIONS } from './lib/conversation.js';
import { detectIntent } from './lib/intents.js';
import {
  cancelSpeech,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
  SPEECH_LANGUAGES,
  speakWithBrowserVoice,
} from './lib/speech.js';
import {
  loadInteractions,
  loadWageRecords,
  saveInteraction,
  saveWageRecord,
} from './lib/storage.js';
import {
  calculateWages,
  formatRupees,
  parseFormNumber,
  parseSpokenNumber,
} from './lib/wages.js';
const TEXT = {
  en: {
    tagline: 'Your Voice, Your Rights',
    intro: 'A simple way to put unpaid wages into words.',
    language: 'Choose your language',
    languageHint: 'You can change this at any time.',
    startTitle: 'Tell us about your unpaid wages',
    startHint: 'Speak naturally about what happened. We will guide you to the right kind of support.',
    firstPrompt: 'Tap and tell us what happened',
    introPlaceholder: 'For example: I have not been paid, or I need help understanding a work right.',
    startReport: 'Continue',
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
    workType: 'Type of work',
    workTypeHint: 'What kind of work did you do?',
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
    startHint: 'जो हुआ वह अपने शब्दों में बताएं। हम आपको सही सहायता तक पहुंचाएंगे।',
    firstPrompt: 'माइक्रोफ़ोन दबाएं और बताएं कि क्या हुआ',
    introPlaceholder: 'उदाहरण: मुझे मज़दूरी नहीं मिली या काम के अधिकार की जानकारी चाहिए।',
    startReport: 'आगे बढ़ें',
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
    workType: 'काम का प्रकार',
    workTypeHint: 'आपने किस तरह का काम किया?',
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
    startHint: 'ఏం జరిగిందో మీ మాటల్లో చెప్పండి. మీకు సరైన సహాయానికి దారి చూపిస్తాం.',
    firstPrompt: 'మైక్రోఫోన్ నొక్కి ఏం జరిగిందో చెప్పండి',
    introPlaceholder: 'ఉదాహరణ: నాకు వేతనం అందలేదు లేదా పని హక్కుల గురించి తెలుసుకోవాలి.',
    startReport: 'కొనసాగండి',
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
    workType: 'పని రకం',
    workTypeHint: 'మీరు ఎలాంటి పని చేశారు?',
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

const MODULE_TEXT = {
  en: {
    navWages: 'Wage help',
    navRights: 'Know your rights',
    navSchemes: 'Schemes',
    navRecords: 'Saved records',
    connectionOnline: 'Internet connection available',
    connectionOffline: 'You are offline. Saved records remain available in this browser.',
    networkSpeechError: 'Speech service is unavailable. Check your internet connection or type your answer.',
    welcomeTitle: 'What would you like help with?',
    welcomeHint: 'Tell us in your own words. Wage problems, work rights and welfare-scheme questions are welcome.',
    workTypePlaceholder: 'e.g. construction labour, house cleaning',
    rightsTitle: 'Some practical next steps',
    rightsLead: 'General information only — not legal advice. Choose the steps that feel safe for you.',
    rightsSteps: [
      'Write down the dates worked, agreed wage and payments received. Keep copies of messages, receipts or work records if safe.',
      'You may ask the employer for a written payment breakdown and the date any unpaid amount will be paid.',
      'For help with a dispute, contact your local labour department, a worker-support organisation or a legal-aid service in your area. Check current local information independently.',
    ],
    rightsCaution: 'Rules and available help can differ by state and situation. No complaint has been filed.',
    startWageReport: 'Prepare a wage complaint draft',
    askAgain: 'Ask about something else',
    schemesTitle: 'Explore scheme information',
    schemesLead: 'This small sample directory is for discovery only. It does not confirm that you qualify.',
    stateLabel: 'Your state or union territory',
    statePlaceholder: 'Enter your state (optional)',
    occupationLabel: 'Your kind of work',
    occupationAny: 'Any occupation',
    occupationConstruction: 'Construction work',
    occupationDomestic: 'Domestic work',
    occupationFarm: 'Farm work',
    occupationStreet: 'Street vending',
    occupationOther: 'Other work',
    registeredLabel: 'Registered with a construction workers board?',
    registeredUnknown: 'Not sure / not applicable',
    registeredYes: 'Yes',
    registeredNo: 'No',
    sampleBadge: 'Sample information — verify before applying',
    beneficiaries: 'Who it may be for',
    conditions: 'Things to verify',
    source: 'Check the official source',
    stateCaveat: 'Board benefits and rules are state-specific. The state you entered is not used to confirm eligibility.',
    noSchemeMatch: 'No sample entry matches this occupation. Ask your local worker-support service for current information.',
    savedRecordsTitle: 'Saved wage entries',
    interactionHistory: 'Recent help requests',
    noInteractions: 'Your saved help requests will appear here.',
    workTypeSummary: 'Work type',
    noState: 'No state selected',
    savedAt: 'Saved',
    servicePending: 'Possible next steps',
    stateSpecificHint: 'State-board details can differ. Enter a state and verify the relevant board.',
    registeredYesHint: 'You marked yourself as registered; check the current board membership and available benefits.',
    registeredNoHint: 'You marked yourself as not registered; ask the state board whether and how registration is possible.',
    registeredUnknownHint: 'Check the state board to learn whether registration is needed and what documents are accepted.',
    summaryCount: 'Wage entries',
    summaryPending: 'Estimated unpaid total',
    summaryInteractions: 'Help requests',
    exampleOnly: 'Example only · not saved',
    loadExample: 'Load this example',
  },
  hi: {
    navWages: 'मज़दूरी सहायता',
    navRights: 'अपने अधिकार जानें',
    navSchemes: 'योजनाएं',
    navRecords: 'सहेजे रिकॉर्ड',
    connectionOnline: 'इंटरनेट कनेक्शन उपलब्ध है',
    connectionOffline: 'आप ऑफ़लाइन हैं। सहेजे हुए रिकॉर्ड इसी ब्राउज़र में उपलब्ध हैं।',
    networkSpeechError: 'आवाज़ सेवा उपलब्ध नहीं है। इंटरनेट जांचें या अपना जवाब लिखें।',
    welcomeTitle: 'आप किस बारे में सहायता चाहते हैं?',
    welcomeHint: 'अपनी बात अपने शब्दों में कहें। मज़दूरी, काम के अधिकार या कल्याण योजनाओं के सवाल पूछें।',
    workTypePlaceholder: 'जैसे: निर्माण मज़दूरी, घर की सफ़ाई',
    rightsTitle: 'कुछ काम के अगले कदम',
    rightsLead: 'यह सामान्य जानकारी है, कानूनी सलाह नहीं। वही कदम चुनें जो आपको सुरक्षित लगें।',
    rightsSteps: [
      'काम की तारीखें, तय मज़दूरी और मिली रकम लिखें। सुरक्षित हो तो संदेश, रसीद या काम के रिकॉर्ड की प्रतियां रखें।',
      'आप मालिक से भुगतान का लिखित हिसाब और बकाया रकम देने की तारीख पूछ सकते हैं।',
      'विवाद में सहायता के लिए अपने क्षेत्र के श्रम विभाग, मज़दूर सहायता संगठन या कानूनी सहायता सेवा से संपर्क करें। मौजूदा स्थानीय जानकारी की पुष्टि करें।',
    ],
    rightsCaution: 'नियम और सहायता राज्य व परिस्थिति के अनुसार अलग हो सकते हैं। कोई शिकायत जमा नहीं की गई है।',
    startWageReport: 'मज़दूरी शिकायत का मसौदा बनाएं',
    askAgain: 'दूसरे विषय पर पूछें',
    schemesTitle: 'योजना की जानकारी देखें',
    schemesLead: 'यह छोटी नमूना सूची केवल जानकारी खोजने के लिए है। इससे पात्रता तय नहीं होती।',
    stateLabel: 'आपका राज्य या केंद्र शासित प्रदेश',
    statePlaceholder: 'राज्य लिखें (वैकल्पिक)',
    occupationLabel: 'आप किस तरह का काम करते हैं?',
    occupationAny: 'कोई भी काम',
    occupationConstruction: 'निर्माण कार्य',
    occupationDomestic: 'घरेलू काम',
    occupationFarm: 'खेती का काम',
    occupationStreet: 'फेरी या ठेला',
    occupationOther: 'अन्य काम',
    registeredLabel: 'क्या आप निर्माण मज़दूर बोर्ड में पंजीकृत हैं?',
    registeredUnknown: 'पता नहीं / लागू नहीं',
    registeredYes: 'हां',
    registeredNo: 'नहीं',
    sampleBadge: 'नमूना जानकारी — आवेदन से पहले जांचें',
    beneficiaries: 'किसके लिए हो सकती है',
    conditions: 'जांचने योग्य बातें',
    source: 'आधिकारिक स्रोत देखें',
    stateCaveat: 'बोर्ड के लाभ और नियम राज्य के अनुसार बदलते हैं। लिखे राज्य से पात्रता तय नहीं की जाती।',
    noSchemeMatch: 'इस काम के लिए कोई नमूना जानकारी नहीं है। मौजूदा जानकारी के लिए स्थानीय सहायता सेवा से पूछें।',
    savedRecordsTitle: 'सहेजे मज़दूरी रिकॉर्ड',
    interactionHistory: 'हाल ही में पूछी गई मदद',
    noInteractions: 'आपके सहेजे सवाल यहां दिखेंगे।',
    workTypeSummary: 'काम का प्रकार',
    noState: 'राज्य नहीं चुना',
    savedAt: 'सहेजा गया',
    servicePending: 'संभावित अगले कदम',
    stateSpecificHint: 'राज्य-बोर्ड की जानकारी अलग हो सकती है। राज्य लिखें और संबंधित बोर्ड से पुष्टि करें।',
    registeredYesHint: 'आपने पंजीकरण हां बताया है; मौजूदा सदस्यता और उपलब्ध लाभ बोर्ड से जांचें।',
    registeredNoHint: 'आपने पंजीकरण नहीं बताया है; पंजीकरण की संभावना और प्रक्रिया राज्य बोर्ड से पूछें।',
    registeredUnknownHint: 'पंजीकरण की जरूरत और स्वीकार दस्तावेज़ राज्य बोर्ड से जांचें।',
    summaryCount: 'मज़दूरी रिकॉर्ड',
    summaryPending: 'अनुमानित कुल बकाया',
    summaryInteractions: 'सहायता के सवाल',
    exampleOnly: 'सिर्फ़ उदाहरण · सहेजा नहीं गया',
    loadExample: 'यह उदाहरण देखें',
  },
  te: {
    navWages: 'వేతన సహాయం',
    navRights: 'మీ హక్కులు',
    navSchemes: 'పథకాలు',
    navRecords: 'భద్రపరచిన వివరాలు',
    connectionOnline: 'ఇంటర్నెట్ కనెక్షన్ అందుబాటులో ఉంది',
    connectionOffline: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. భద్రపరచిన వివరాలు ఈ బ్రౌజర్‌లో అందుబాటులో ఉంటాయి.',
    networkSpeechError: 'మాట సేవ అందుబాటులో లేదు. ఇంటర్నెట్ తనిఖీ చేయండి లేదా సమాధానం టైప్ చేయండి.',
    welcomeTitle: 'మీకు ఏ విషయంలో సహాయం కావాలి?',
    welcomeHint: 'మీ మాటల్లో చెప్పండి. వేతన సమస్యలు, పని హక్కులు, సంక్షేమ పథకాల గురించి అడగండి.',
    workTypePlaceholder: 'ఉదా: నిర్మాణ కూలీ పని, ఇంటి శుభ్రత',
    rightsTitle: 'తదుపరి కొన్ని ఆచరణాత్మక చర్యలు',
    rightsLead: 'ఇది సాధారణ సమాచారం మాత్రమే; న్యాయ సలహా కాదు. మీకు సురక్షితంగా అనిపించే చర్యలనే ఎంచుకోండి.',
    rightsSteps: [
      'పని చేసిన తేదీలు, ఒప్పుకున్న వేతనం, అందిన మొత్తాలను రాసుకోండి. సురక్షితమైతే సందేశాలు, రసీదులు, పని రికార్డుల కాపీలు ఉంచండి.',
      'చెల్లింపు వివరాలు, బకాయి చెల్లించే తేదీని యజమానిని రాతపూర్వకంగా అడగవచ్చు.',
      'వివాదం విషయంలో మీ ప్రాంతంలోని కార్మిక శాఖ, కార్మిక సహాయ సంస్థ లేదా న్యాయ సహాయ సేవను సంప్రదించండి. స్థానిక తాజా సమాచారాన్ని స్వయంగా నిర్ధారించుకోండి.',
    ],
    rightsCaution: 'నియమాలు, సహాయం రాష్ట్రం మరియు పరిస్థితిని బట్టి మారవచ్చు. ఫిర్యాదు సమర్పించబడలేదు.',
    startWageReport: 'వేతన ఫిర్యాదు ముసాయిదా తయారు చేయండి',
    askAgain: 'మరొక విషయం అడగండి',
    schemesTitle: 'పథకాల సమాచారం తెలుసుకోండి',
    schemesLead: 'ఈ చిన్న నమూనా జాబితా సమాచారం కోసం మాత్రమే. మీ అర్హతను ఇది నిర్ధారించదు.',
    stateLabel: 'మీ రాష్ట్రం లేదా కేంద్రపాలిత ప్రాంతం',
    statePlaceholder: 'రాష్ట్రం నమోదు చేయండి (ఐచ్ఛికం)',
    occupationLabel: 'మీ పని రకం',
    occupationAny: 'ఏదైనా పని',
    occupationConstruction: 'నిర్మాణ పని',
    occupationDomestic: 'ఇంటి పని',
    occupationFarm: 'వ్యవసాయ పని',
    occupationStreet: 'వీధి వ్యాపారం',
    occupationOther: 'ఇతర పని',
    registeredLabel: 'నిర్మాణ కార్మికుల బోర్డులో నమోదు చేసుకున్నారా?',
    registeredUnknown: 'తెలియదు / వర్తించదు',
    registeredYes: 'అవును',
    registeredNo: 'కాదు',
    sampleBadge: 'నమూనా సమాచారం — దరఖాస్తు ముందు తనిఖీ చేయండి',
    beneficiaries: 'ఎవరి కోసం కావచ్చు',
    conditions: 'తనిఖీ చేయాల్సినవి',
    source: 'అధికారిక మూలాన్ని చూడండి',
    stateCaveat: 'బోర్డు ప్రయోజనాలు, నియమాలు రాష్ట్రాన్ని బట్టి మారతాయి. నమోదు చేసిన రాష్ట్రం అర్హతను నిర్ధారించదు.',
    noSchemeMatch: 'ఈ పనికి సరిపోయే నమూనా లేదు. తాజా సమాచారం కోసం స్థానిక కార్మిక సహాయ సేవను అడగండి.',
    savedRecordsTitle: 'భద్రపరచిన వేతన వివరాలు',
    interactionHistory: 'ఇటీవలి సహాయ ప్రశ్నలు',
    noInteractions: 'మీ సేకరించిన సహాయ ప్రశ్నలు ఇక్కడ కనిపిస్తాయి.',
    workTypeSummary: 'పని రకం',
    noState: 'రాష్ట్రం ఎంచుకోలేదు',
    savedAt: 'భద్రపరచినది',
    servicePending: 'తదుపరి సాధ్యమైన చర్యలు',
    stateSpecificHint: 'రాష్ట్ర బోర్డు వివరాలు మారవచ్చు. రాష్ట్రాన్ని నమోదు చేసి సంబంధిత బోర్డులో నిర్ధారించుకోండి.',
    registeredYesHint: 'మీరు నమోదు చేసుకున్నట్లు తెలిపారు; ప్రస్తుత సభ్యత్వం, ప్రయోజనాలను బోర్డులో తనిఖీ చేయండి.',
    registeredNoHint: 'మీరు నమోదు కాలేదని తెలిపారు; నమోదు సాధ్యమా, ఎలా చేయాలో రాష్ట్ర బోర్డును అడగండి.',
    registeredUnknownHint: 'నమోదు అవసరమా, ఏ పత్రాలు అంగీకరిస్తారో రాష్ట్ర బోర్డులో తనిఖీ చేయండి.',
    summaryCount: 'వేతన వివరాలు',
    summaryPending: 'అంచనా మొత్తం బకాయి',
    summaryInteractions: 'సహాయ ప్రశ్నలు',
    exampleOnly: 'ఉదాహరణ మాత్రమే · భద్రపరచలేదు',
    loadExample: 'ఈ ఉదాహరణ చూడండి',
  },
};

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

function App() {
  const [language, setLanguage] = useState('en');
  const [stage, setStage] = useState(CONVERSATION_STAGE.INTRO);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [values, setValues] = useState({
    intro: '',
    employer: '',
    workType: '',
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
  const [activeSection, setActiveSection] = useState('wages');
  const [interactions, setInteractions] = useState([]);
  const [supportQuery, setSupportQuery] = useState('');
  const [schemeState, setSchemeState] = useState('');
  const [schemeOccupation, setSchemeOccupation] = useState('all');
  const [constructionRegistered, setConstructionRegistered] = useState('unknown');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const recognitionRef = useRef(null);
  const voiceStatusRef = useRef('idle');
  const recognitionModeRef = useRef(CONVERSATION_STAGE.INTRO);
  const transcriptRef = useRef(null);
  const textInputRef = useRef(null);
  const t = TEXT[language];
  const m = MODULE_TEXT[language];
  const recognitionSupported = isSpeechRecognitionSupported();
  const parsedWage = parseFormNumber(values.dailyWage);
  const parsedDays = parseFormNumber(values.daysWorked);
  const parsedReceived = parseFormNumber(values.amountReceived);
  const calculationReady = parsedWage !== null && parsedDays !== null && parsedReceived !== null
    && Number.isFinite(parsedWage * parsedDays)
    && Number.isFinite(parsedWage * parsedDays - parsedReceived);
  const wageTotals = calculateWages(parsedWage || 0, parsedDays || 0, parsedReceived || 0);
  const earnedAmount = wageTotals.totalEarned;
  const pendingAmount = wageTotals.pendingAmount;
  const currentQuestion = WAGE_QUESTIONS[questionIndex];
  const storageError = storageErrorKey ? t[storageErrorKey] : '';
  const matchingSchemes = SAMPLE_SCHEMES.filter((scheme) => (
    scheme.occupations.includes('all') || scheme.occupations.includes(schemeOccupation)
  ));

  const updateVoiceStatus = useCallback((next) => {
    voiceStatusRef.current = next;
    setVoiceStatus(next);
  }, []);

  useEffect(() => {
    try {
      setRecords(loadWageRecords());
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof Error) {
        setStorageErrorKey('storageReadError');
        setRecords([]);
      } else {
        throw error;
      }
    }
    try {
      setInteractions(loadInteractions());
    } catch (error) {
      if (error instanceof SyntaxError || error instanceof Error) {
        setStorageErrorKey('storageReadError');
        setInteractions([]);
      } else {
        throw error;
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = SPEECH_LANGUAGES[language];
  }, [language]);

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.abort();
    cancelSpeech();
  }, []);

  useEffect(() => {
    if (transcript && transcriptRef.current) {
      transcriptRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [transcript]);

  const speak = useCallback((message) => {
    updateVoiceStatus('processing');
    try {
      const spoken = speakWithBrowserVoice(message, language, {
        onStart: () => updateVoiceStatus('speaking'),
        onEnd: () => {
          if (voiceStatusRef.current === 'speaking') updateVoiceStatus('idle');
        },
        onError: () => {
          updateVoiceStatus('error');
          setVoiceError(t.voicesUnavailable);
        },
      });
      if (!spoken) {
        updateVoiceStatus('error');
        setVoiceError(t.voicesUnavailable);
      }
      return spoken;
    } catch (error) {
      if (error instanceof Error) {
        updateVoiceStatus('error');
        setVoiceError(t.voicesUnavailable);
      } else {
        throw error;
      }
    }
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
    cancelSpeech();
    updateVoiceStatus('processing');
    recognitionModeRef.current = mode;
    let recognition;
    try {
      recognition = createSpeechRecognition(language);
    } catch (error) {
      if (error instanceof Error) {
        setVoiceError(t.speechUnavailable);
        updateVoiceStatus('error');
        return;
      }
      throw error;
    }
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
      if (activeMode === 'intro' || activeMode === 'support') {
        if (activeMode === 'intro') setValues((previous) => ({ ...previous, intro: cleanTranscript }));
        else setSupportQuery(cleanTranscript);
        updateVoiceStatus('processing');
        speak(language === 'hi'
          ? 'धन्यवाद। नीचे लिखे शब्द जांचें और चाहें तो ठीक करें।'
          : language === 'te'
            ? 'ధన్యవాదాలు. క్రింద ఉన్న మాటలను తనిఖీ చేసి అవసరమైతే సరిచేయండి.'
            : 'Thank you. Check the words below and correct them if needed.');
      } else {
        const field = WAGE_QUESTIONS[activeMode];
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
          : event.error === 'network'
            ? m.networkSpeechError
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
    cancelSpeech();
    updateVoiceStatus('idle');
  };

  const updateValue = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setFormError('');
    setVoiceError('');
  };

  const recordInteraction = (message, intent) => {
    const interaction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      language,
      intent,
      message: message.trim(),
    };
    try {
      setInteractions(saveInteraction(interaction));
    } catch (error) {
      if (error instanceof Error) setStorageErrorKey('storageWriteError');
      else throw error;
    }
  };

  const handleSupportRequest = (message) => {
    const cleanMessage = message.trim();
    if (!cleanMessage) {
      setFormError(t.required);
      return;
    }
    const detectedIntent = detectIntent(cleanMessage);
    setFormError('');
    setVoiceError('');
    setSupportQuery(cleanMessage);
    recordInteraction(cleanMessage, detectedIntent);
    setActiveSection(detectedIntent === 'schemes' ? 'schemes' : detectedIntent === 'wages' ? 'wages' : 'rights');
    if (detectedIntent === 'wages') {
      setValues((previous) => ({ ...previous, intro: cleanMessage }));
      setStage(CONVERSATION_STAGE.INTRO);
    } else {
      const response = detectedIntent === 'schemes'
        ? (language === 'hi'
          ? 'मैं कुछ नमूना योजना जानकारी दिखाऊंगा। आवेदन करने से पहले आधिकारिक स्रोत से मौजूदा नियम जांचें।'
          : language === 'te'
            ? 'కొన్ని నమూనా పథకాల సమాచారాన్ని చూపిస్తాను. దరఖాస్తు ముందు అధికారిక మూలంలో తాజా నియమాలు తనిఖీ చేయండి.'
            : 'I will show a few sample scheme information entries. Verify current rules with the official source before applying.')
        : (language === 'hi'
          ? 'सुरक्षित हो तो काम और भुगतान का रिकॉर्ड रखें। नीचे कुछ सामान्य अगले कदम दिए हैं।'
          : language === 'te'
            ? 'సురక్షితమైతే పని, చెల్లింపు వివరాలు భద్రపరచండి. కొన్ని సాధారణ తదుపరి చర్యలు క్రింద ఉన్నాయి.'
            : 'Keep a record of work and payments if it is safe to do so. Here are some general next steps.');
      speak(response);
    }
  };

  const beginQuestions = (event) => {
    event.preventDefault();
    if (!values.intro.trim()) {
      setFormError(t.required);
      return;
    }
    setFormError('');
    setVoiceError('');
    const detectedIntent = detectIntent(values.intro);
    if (detectedIntent !== 'wages') {
      handleSupportRequest(values.intro);
      return;
    }
    recordInteraction(values.intro, 'wages');
    setActiveSection('wages');
    setTranscript('');
    setQuestionIndex(0);
    setStage(CONVERSATION_STAGE.QUESTIONS);
    updateVoiceStatus('idle');
    speak(t.employer);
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
    if (questionIndex < WAGE_QUESTIONS.length - 1) {
      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      speak(t[WAGE_QUESTIONS[nextIndex].label]);
    } else {
      setStage(CONVERSATION_STAGE.REVIEW);
      speak(t.reviewTitle);
    }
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
    if (!Number.isFinite(wage * days) || !Number.isFinite(wage * days - received)) {
      setFormError(t.correction);
      return;
    }
    const generated = makeComplaint(values, language, days, t.daysSummary(days));
    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      language,
      workerName: values.workerName.trim(),
      employer: values.employer.trim(),
      workType: values.workType.trim(),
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
      setRecords(saveWageRecord(record));
    } catch (error) {
      if (error instanceof Error) {
        setStorageErrorKey('storageWriteError');
        setRecords((previous) => [record, ...previous].slice(0, 20));
      } else {
        throw error;
      }
    }
    setCopyMessage('');
    setFormError('');
    setVoiceError('');
    setStage(CONVERSATION_STAGE.COMPLAINT);
  };

  const loadDemo = () => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    cancelSpeech();
    setValues({
      intro: 'I worked for twelve days and have not received all my wages.',
      employer: DEMO_RECORD.employer,
      workType: DEMO_RECORD.workType.toLowerCase(),
      dailyWage: String(DEMO_RECORD.dailyWage),
      daysWorked: String(DEMO_RECORD.daysWorked),
      amountReceived: String(DEMO_RECORD.amountReceived),
      workerName: 'Ramesh Kumar',
      workPeriod: '',
    });
    setTranscript('');
    setQuestionIndex(0);
    setStage(CONVERSATION_STAGE.REVIEW);
    setActiveSection('wages');
    setFormError('');
    setVoiceError('');
    updateVoiceStatus('idle');
  };

  const resetReport = () => {
    setValues({
      intro: '',
      employer: '',
      workType: '',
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
    setStage(CONVERSATION_STAGE.INTRO);
    setActiveSection('wages');
    setQuestionIndex(0);
    updateVoiceStatus('idle');
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    cancelSpeech();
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
      {voiceStatus === 'listening' && (
        <button className="stop-button" type="button" onClick={stopListening}>{t.stopListening}</button>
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
                cancelSpeech();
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

        <nav className="section-navigation" aria-label="Worker support sections">
          {[
            ['wages', m.navWages],
            ['rights', m.navRights],
            ['schemes', m.navSchemes],
            ['records', m.navRecords],
          ].map(([section, label]) => (
            <button
              key={section}
              type="button"
              className={`section-tab${activeSection === section ? ' section-tab--active' : ''}`}
              aria-current={activeSection === section ? 'page' : undefined}
              onClick={() => {
                recognitionRef.current?.abort();
                recognitionRef.current = null;
                cancelSpeech();
                updateVoiceStatus('idle');
                setActiveSection(section);
                setFormError('');
                setVoiceError('');
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="content-grid">
          <section className="main-card" aria-label={activeSection === 'wages' ? 'Wage support' : m[`nav${activeSection[0].toUpperCase()}${activeSection.slice(1)}`]}>
            {!isOnline && (
              <div className="notice notice--offline" role="status">
                <span className="notice-dot" /><p>{m.connectionOffline}</p>
              </div>
            )}
            {isOnline && (
              <p className="connection-status"><span />{m.connectionOnline}</p>
            )}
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
              <div className="status-line" role="status">
                <span className="sound-bars">▮▮▮</span> {t.speakingLabel}
                <button className="stop-button" type="button" onClick={stopSpeaking}>{t.stopSpeaking}</button>
              </div>
            )}

            {activeSection === 'wages' && stage === CONVERSATION_STAGE.INTRO && (
              <div className="step-content">
                <div className="card-kicker"><span className="step-number">01</span> {t.howOne}</div>
                <h2>{m.welcomeTitle}</h2>
                <p className="section-lead">{m.welcomeHint}</p>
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

            {activeSection === 'wages' && stage === CONVERSATION_STAGE.QUESTIONS && currentQuestion && (
              <div className="step-content">
                <div className="progress-heading">
                  <div className="card-kicker"><span className="step-number">02</span> {t.questionTitle}</div>
                  <span className="step-count">{t.step} {questionIndex + 1} {t.of} {WAGE_QUESTIONS.length}</span>
                </div>
                <div className="progress-track" aria-label={`Step ${questionIndex + 1} of ${WAGE_QUESTIONS.length}`}>
                  <span style={{ width: `${((questionIndex + 1) / WAGE_QUESTIONS.length) * 100}%` }} />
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
                    placeholder={currentQuestion.type === 'number'
                      ? t.numberPlaceholder
                      : currentQuestion.key === 'workType'
                        ? m.workTypePlaceholder
                        : t.employerPlaceholder}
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
                        if (questionIndex === 0) setStage(CONVERSATION_STAGE.INTRO);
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

            {activeSection === 'wages' && stage === CONVERSATION_STAGE.REVIEW && (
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
                    <label className="field-label" htmlFor="review-work-type">{t.workType}
                      <input id="review-work-type" type="text" value={values.workType} onChange={(event) => updateValue('workType', event.target.value)} />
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
                    <button className="button button--quiet" type="button" onClick={() => { setStage(CONVERSATION_STAGE.QUESTIONS); setQuestionIndex(WAGE_QUESTIONS.length - 1); }}>
                      <Icon name="back" size={18} /> {t.back}
                    </button>
                    <button className="button button--primary" type="submit">
                      {t.confirm}<Icon name="arrow" size={18} />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeSection === 'wages' && stage === CONVERSATION_STAGE.COMPLAINT && (
              <div className="step-content">
                <div className="card-kicker"><span className="step-number"><Icon name="check" size={18} /></span> {t.notSubmitted}</div>
                <h2>{t.complaintTitle}</h2>
                <p className="section-lead">{t.draftNotice}</p>
                <div className="complaint-summary">
                  <span>{(complaintRecord?.pendingAmount ?? pendingAmount) > 0
                    ? t.outstanding
                    : (complaintRecord?.pendingAmount ?? pendingAmount) < 0
                      ? t.extraPaid
                      : t.noOutstanding}</span>
                  <strong>{formatRupees(Math.abs(complaintRecord?.pendingAmount ?? pendingAmount))}</strong>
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

            {activeSection === 'rights' && (
              <div className="step-content support-content">
                <div className="card-kicker"><span className="step-number"><Icon name="shield" size={17} /></span> {m.navRights}</div>
                <h2>{m.rightsTitle}</h2>
                <p className="section-lead">{m.rightsLead}</p>
                <div className="voice-prompt-card">
                  {renderVoiceControls('support', true, m.welcomeTitle)}
                </div>
                <label className="field-label" htmlFor="support-question">{t.textFallback}</label>
                <textarea
                  id="support-question"
                  rows="2"
                  value={supportQuery}
                  onChange={(event) => { setSupportQuery(event.target.value); setVoiceError(''); }}
                  placeholder={m.welcomeHint}
                />
                {renderTranscript()}
                <div className="button-row button-row--end">
                  <button className="button button--primary" type="button" onClick={() => handleSupportRequest(supportQuery)}>
                    {m.askAgain}<Icon name="arrow" size={18} />
                  </button>
                </div>
                <div className="guidance-card">
                  <h3>{m.servicePending}</h3>
                  <ol>{m.rightsSteps.map((step) => <li key={step}>{step}</li>)}</ol>
                  <p>{m.rightsCaution}</p>
                </div>
                <button className="button button--primary" type="button" onClick={() => { resetReport(); }}>
                  {m.startWageReport}<Icon name="arrow" size={18} />
                </button>
              </div>
            )}

            {activeSection === 'schemes' && (
              <div className="step-content support-content">
                <div className="card-kicker"><span className="step-number"><Icon name="spark" size={17} /></span> {m.navSchemes}</div>
                <h2>{m.schemesTitle}</h2>
                <p className="section-lead">{m.schemesLead}</p>
                <div className="scheme-filters">
                  <label className="field-label" htmlFor="scheme-state">{m.stateLabel}
                    <input id="scheme-state" type="text" value={schemeState} onChange={(event) => setSchemeState(event.target.value)} placeholder={m.statePlaceholder} />
                  </label>
                  <label className="field-label" htmlFor="scheme-occupation">{m.occupationLabel}
                    <select id="scheme-occupation" value={schemeOccupation} onChange={(event) => setSchemeOccupation(event.target.value)}>
                      <option value="all">{m.occupationAny}</option>
                      <option value="construction">{m.occupationConstruction}</option>
                      <option value="domestic">{m.occupationDomestic}</option>
                      <option value="farm">{m.occupationFarm}</option>
                      <option value="street">{m.occupationStreet}</option>
                      <option value="other">{m.occupationOther}</option>
                    </select>
                  </label>
                  <label className="field-label" htmlFor="construction-registered">{m.registeredLabel}
                    <select id="construction-registered" value={constructionRegistered} onChange={(event) => setConstructionRegistered(event.target.value)}>
                      <option value="unknown">{m.registeredUnknown}</option>
                      <option value="yes">{m.registeredYes}</option>
                      <option value="no">{m.registeredNo}</option>
                    </select>
                  </label>
                </div>
                <p className="field-hint">
                  {schemeState ? `${m.stateLabel}: ${schemeState}. ` : `${m.noState}. `}
                  {schemeOccupation === 'construction'
                    ? `${m.registeredLabel} ${m[`registered${constructionRegistered[0].toUpperCase()}${constructionRegistered.slice(1)}`]}. ${constructionRegistered === 'yes' ? m.registeredYesHint : constructionRegistered === 'no' ? m.registeredNoHint : m.registeredUnknownHint} ${m.stateCaveat}`
                    : m.rightsCaution}
                </p>
                {matchingSchemes.length === 0 && <p className="saved-empty">{m.noSchemeMatch}</p>}
                <div className="scheme-list">
                  {matchingSchemes.map((scheme) => (
                    <article className="scheme-card" key={scheme.id}>
                      <span className="sample-badge">{m.sampleBadge}</span>
                      <p className="scheme-category">{scheme.category[language]}</p>
                      <h3>{scheme.name[language]}</h3>
                      <h4>{m.beneficiaries}</h4>
                      <p>{scheme.beneficiaries[language]}</p>
                      {scheme.stateSpecific && (
                        <p className="scheme-context">
                          {schemeState ? `${m.stateLabel}: ${schemeState}. ` : `${m.noState}. `}
                          {schemeState ? m.stateCaveat : m.stateSpecificHint}
                          {' '}
                          {constructionRegistered === 'yes' ? m.registeredYesHint
                            : constructionRegistered === 'no' ? m.registeredNoHint
                              : m.registeredUnknownHint}
                        </p>
                      )}
                      <h4>{m.conditions}</h4>
                      <ul>{scheme.conditions[language].map((condition) => <li key={condition}>{condition}</li>)}</ul>
                      <a href={scheme.sourceUrl} target="_blank" rel="noreferrer">{m.source}<Icon name="arrow" size={15} /></a>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'records' && (
              <div className="step-content support-content">
                <div className="card-kicker"><span className="step-number"><Icon name="check" size={17} /></span> {m.navRecords}</div>
                <h2>{m.savedRecordsTitle}</h2>
                {storageError && <p className="field-error" role="alert">{storageError}</p>}
                <div className="dashboard-summary">
                  <div><span>{m.summaryCount}</span><strong>{records.length}</strong></div>
                  <div><span>{m.summaryPending}</span><strong>{formatRupees(records.reduce((sum, record) => sum + Math.max(0, record.pendingAmount), 0))}</strong></div>
                  <div><span>{m.summaryInteractions}</span><strong>{interactions.length}</strong></div>
                </div>
                {records.length === 0
                  ? (
                    <>
                      <p className="saved-empty">{t.savedEmpty}</p>
                      <article className="saved-record-card saved-record-card--demo">
                        <div>
                          <span className="saved-label">{m.exampleOnly}</span>
                          <h3>{DEMO_RECORD.employer}</h3>
                          <p>{DEMO_RECORD.workType} · {DEMO_RECORD.workPeriod}</p>
                          <p>{DEMO_RECORD.daysWorked} {t.workDays} · {t.dailyWage}: {formatRupees(DEMO_RECORD.dailyWage)} · {t.alreadyPaid}: {formatRupees(DEMO_RECORD.amountReceived)}</p>
                        </div>
                        <strong>{formatRupees(DEMO_RECORD.pendingAmount)}</strong>
                        <button className="text-button" type="button" onClick={loadDemo}>
                          {m.loadExample}<Icon name="arrow" size={16} />
                        </button>
                      </article>
                    </>
                  )
                  : (
                    <div className="saved-record-list">
                      {records.map((record) => (
                        <article className="saved-record-card" key={record.id}>
                          <div>
                            <span className="saved-label">{new Date(record.createdAt).toLocaleDateString(SPEECH_LANGUAGES[record.language] || 'en-IN')}</span>
                            <h3>{record.employer}</h3>
                            <p>{record.workType || '—'} · {record.workPeriod}</p>
                            <p>{record.daysWorked} {t.workDays} · {t.dailyWage}: {formatRupees(record.dailyWage)} · {t.alreadyPaid}: {formatRupees(record.amountReceived)}</p>
                          </div>
                          <strong>{formatRupees(Math.max(0, record.pendingAmount))}</strong>
                          <button
                            className="text-button"
                            type="button"
                            onClick={() => {
                              setComplaint(record.complaint);
                              setComplaintRecord(record);
                              setStage(CONVERSATION_STAGE.COMPLAINT);
                              setActiveSection('wages');
                              setStorageErrorKey('');
                            }}
                          >
                            {t.viewDraft}<Icon name="arrow" size={16} />
                          </button>
                        </article>
                      ))}
                    </div>
                  )}
                <button className="button button--primary records-new-report" type="button" onClick={resetReport}>
                  {m.startWageReport}<Icon name="arrow" size={18} />
                </button>
                <h3 className="subsection-title">{m.interactionHistory}</h3>
                {interactions.length === 0
                  ? <p className="saved-empty">{m.noInteractions}</p>
                  : (
                    <div className="interaction-list">
                      {interactions.map((interaction) => (
                        <article className="interaction-item" key={interaction.id}>
                          <span>{new Date(interaction.createdAt).toLocaleDateString(SPEECH_LANGUAGES[interaction.language] || 'en-IN')}</span>
                          <p>{interaction.message}</p>
                        </article>
                      ))}
                    </div>
                  )}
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
                <>
                  <p className="saved-empty">{t.savedEmpty}</p>
                  <div className="latest-record latest-record--demo">
                    <span className="saved-label">{m.exampleOnly}</span>
                    <strong>{DEMO_RECORD.employer}</strong>
                    <span className="record-amount">{formatRupees(DEMO_RECORD.pendingAmount)}</span>
                    <span className="record-date">{DEMO_RECORD.daysWorked} {t.workDays} · {t.dailyWage}: {formatRupees(DEMO_RECORD.dailyWage)}</span>
                    <button className="text-button" type="button" onClick={loadDemo}>
                      {m.loadExample}<Icon name="arrow" size={16} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="latest-record">
                  <span className="saved-label">{t.latest}</span>
                  <strong>{records[0].employer}</strong>
                  <span className="record-amount">{formatRupees(Math.max(0, records[0].pendingAmount))}</span>
                  <span className="record-date">{new Date(records[0].createdAt).toLocaleDateString(SPEECH_LANGUAGES[records[0].language] || 'en-IN')}</span>
                  <button
                    className="text-button"
                    type="button"
                    onClick={() => { setComplaint(records[0].complaint); setComplaintRecord(records[0]); setStage(CONVERSATION_STAGE.COMPLAINT); setActiveSection('wages'); setStorageErrorKey(''); }}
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
