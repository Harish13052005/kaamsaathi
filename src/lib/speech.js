export const SPEECH_LANGUAGES = Object.freeze({
  te: 'te-IN',
  hi: 'hi-IN',
  en: 'en-IN',
});

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined'
    && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
}

export function createSpeechRecognition(language) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = SPEECH_LANGUAGES[language];
  return recognition;
}

export function cancelSpeech() {
  window.speechSynthesis?.cancel();
}

export function speakWithBrowserVoice(message, language, handlers) {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return false;
  const voices = window.speechSynthesis.getVoices();
  const languageTag = SPEECH_LANGUAGES[language];
  const languagePrefix = languageTag.split('-')[0];
  const voice = voices.find((item) => item.lang.toLowerCase() === languageTag.toLowerCase())
    || voices.find((item) => item.lang.toLowerCase().startsWith(`${languagePrefix}-`));
  if (!voice) return false;

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = languageTag;
  utterance.voice = voice;
  utterance.onstart = handlers.onStart;
  utterance.onend = handlers.onEnd;
  utterance.onerror = handlers.onError;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}
