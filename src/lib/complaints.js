import { formatRupees } from './wages.js';

export function makeComplaint(values, language, days, defaultPeriod) {
  const name = values.workerName.trim();
  const employer = values.employer.trim();
  const workType = values.workType.trim();
  const period = values.workPeriod.trim() || defaultPeriod;
  const earned = Number(values.dailyWage) * days;
  const received = Number(values.amountReceived);
  const pending = earned - received;

  if (language === 'hi') {
    return `सेवा में,\nसंबंधित अधिकारी\n\nविषय: बकाया मज़दूरी के भुगतान में सहायता का अनुरोध\n\nमेरा नाम ${name || 'मज़दूर'} है। मैंने ${employer} के लिए काम किया${workType ? `। काम का प्रकार: ${workType}` : ''}।\nकाम की अवधि: ${period}।\nमेरी रोज़ की तय मज़दूरी ${formatRupees(Number(values.dailyWage))} थी और मैंने ${days} दिन काम किया। मेरी कुल बनती मज़दूरी ${formatRupees(earned)} है।\nमुझे ${formatRupees(received)} मिल चुके हैं। ${pending > 0 ? `अनुमानित बकाया रकम ${formatRupees(pending)} है।` : pending < 0 ? `कुल बनती मज़दूरी से ${formatRupees(Math.abs(pending))} अधिक भुगतान मिला है।` : 'दिए गए विवरण के अनुसार कोई बकाया रकम नहीं है।'}\n\nकृपया इस मज़दूरी भुगतान के मामले को सुलझाने में मेरी सहायता करें।\n\nनाम: ${name || '________________'}\nतारीख: ________________\n\nयह केवल जांचने के लिए बनाया गया मसौदा है। इसे कहीं जमा या भेजा नहीं गया है।`;
  }
  if (language === 'te') {
    return `కు,\nసంబంధిత అధికారి\n\nవిషయం: బకాయి వేతనాల చెల్లింపులో సహాయం కోరుతూ\n\nనా పేరు ${name || 'కార్మికుడు'}. నేను ${employer} వద్ద పని చేశాను${workType ? `. పని రకం: ${workType}` : ''}.\nపని చేసిన కాలం: ${period}.\nనా రోజువారీ వేతనం ${formatRupees(Number(values.dailyWage))}; నేను ${days} రోజులు పని చేశాను. మొత్తం రావాల్సిన వేతనం ${formatRupees(earned)}.\nనాకు ${formatRupees(received)} అందాయి. ${pending > 0 ? `అంచనా బకాయి మొత్తం ${formatRupees(pending)}.` : pending < 0 ? `మొత్తం వేతనం కంటే ${formatRupees(Math.abs(pending))} అధికంగా అందాయి.` : 'ఈ వివరాల ప్రకారం బకాయి మొత్తం లేదు.'}\n\nఈ వేతన చెల్లింపు సమస్యను పరిష్కరించడానికి దయచేసి సహాయం చేయండి.\n\nపేరు: ${name || '________________'}\nతేదీ: ________________\n\nఇది పరిశీలన కోసం మాత్రమే రూపొందించిన ముసాయిదా. ఎక్కడా సమర్పించబడలేదు లేదా పంపబడలేదు.`;
  }
  return `To the relevant officer,\n\nSubject: Request for help with unpaid wages\n\nMy name is ${name || 'the worker'}. I worked for ${employer}.${workType ? ` Type of work: ${workType}.` : ''}\nWork period: ${period}.\nMy agreed daily wage was ${formatRupees(Number(values.dailyWage))}, and I worked ${days} days. Total wages for this work: ${formatRupees(earned)}.\nAmount received: ${formatRupees(received)}. ${pending > 0 ? `Estimated pending wages: ${formatRupees(pending)}.` : pending < 0 ? `Amount received above total wages: ${formatRupees(Math.abs(pending))}.` : 'There is no unpaid balance based on the details provided.'}\n\nI respectfully request assistance in resolving this wage payment matter.\n\nName: ${name || '________________'}\nDate: ________________\n\nThis draft is for review only. It has not been submitted or sent anywhere.`;
}
