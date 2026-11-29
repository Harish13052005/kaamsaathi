export const CONVERSATION_STAGE = Object.freeze({
  INTRO: 'intro',
  QUESTIONS: 'questions',
  REVIEW: 'review',
  COMPLAINT: 'complaint',
});

export const WAGE_QUESTIONS = [
  { key: 'employer', label: 'employer', hint: 'employerHint', type: 'text' },
  { key: 'workType', label: 'workType', hint: 'workTypeHint', type: 'text' },
  { key: 'dailyWage', label: 'dailyWage', hint: 'dailyWageHint', type: 'number' },
  { key: 'daysWorked', label: 'daysWorked', hint: 'daysWorkedHint', type: 'number' },
  { key: 'amountReceived', label: 'received', hint: 'receivedHint', type: 'number' },
];
