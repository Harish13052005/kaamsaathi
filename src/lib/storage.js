export const STORAGE_KEY = 'kaamsaathi.wageRecords.v1';
export const INTERACTIONS_KEY = 'kaamsaathi.interactions.v1';

function readList(key, validate, errorMessage) {
  const raw = localStorage.getItem(key);
  if (raw === null) return [];
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(validate)) {
    throw new Error(errorMessage);
  }
  return parsed;
}

export function loadWageRecords() {
  return readList(STORAGE_KEY, (record) => (
    record && typeof record.id === 'string' && typeof record.employer === 'string'
    && record.employer.trim().length > 0 && typeof record.complaint === 'string'
    && typeof record.createdAt === 'string' && Number.isFinite(Date.parse(record.createdAt))
    && Number.isFinite(record.pendingAmount) && Number.isFinite(record.dailyWage)
    && record.dailyWage >= 0 && Number.isInteger(record.daysWorked) && record.daysWorked > 0
    && Number.isFinite(record.amountReceived) && record.amountReceived >= 0
  ), 'Saved wage record data is invalid.');
}

export function saveWageRecord(record) {
  const records = [record, ...loadWageRecords()].slice(0, 20);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  return records;
}

export function loadInteractions() {
  return readList(INTERACTIONS_KEY, (interaction) => (
    interaction && typeof interaction.id === 'string'
    && typeof interaction.message === 'string'
    && typeof interaction.intent === 'string'
    && typeof interaction.createdAt === 'string' && Number.isFinite(Date.parse(interaction.createdAt))
  ), 'Saved interaction data is invalid.');
}

export function saveInteraction(interaction) {
  const interactions = [interaction, ...loadInteractions()].slice(0, 20);
  localStorage.setItem(INTERACTIONS_KEY, JSON.stringify(interactions));
  return interactions;
}
