import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateWages, parseFormNumber, parseSpokenNumber } from './wages.js';
import { detectIntent } from './intents.js';
import { makeComplaint } from './complaints.js';

test('calculates the requested 15-day wage example and a corrected daily rate', () => {
  assert.equal(calculateWages(600, 15, 0).pendingAmount, 9000);
  assert.equal(calculateWages(700, 15, 0).pendingAmount, 10500);
});

test('rejects negative, malformed and fractional-day values', () => {
  assert.equal(parseFormNumber('-600'), null);
  assert.equal(parseFormNumber('1,23'), null);
  assert.equal(parseFormNumber('1,050'), 1050);
  assert.equal(parseFormNumber('not a number'), null);
  assert.equal(Number.isInteger(parseFormNumber('1.5')), false);
  assert.equal(parseFormNumber('600.50'), 600.5);
});

test('understands supported spoken number formats without guessing unknown speech', () => {
  assert.equal(parseSpokenNumber('fifteen days'), '15');
  assert.equal(parseSpokenNumber('six hundred rupees'), '600');
  assert.equal(parseSpokenNumber('minus six hundred rupees'), '-600');
  assert.equal(parseSpokenNumber('పదిహేను రోజులు'), '15');
  assert.equal(parseSpokenNumber('unknown amount'), '');
});

test('routes scheme requests separately while recognising code-switched wage requests', () => {
  assert.equal(detectIntent('I need help finding a pension scheme'), 'schemes');
  assert.equal(detectIntent('Naa contractor salary pay cheyyaledu'), 'wages');
  assert.equal(detectIntent('I want to understand my workplace rights'), 'rights');
});

test('complaint includes work type and exact wage totals', () => {
  const complaint = makeComplaint({
    workerName: 'Asha',
    employer: 'Site Contractor',
    workType: 'construction labour',
    workPeriod: '',
    dailyWage: '700',
    amountReceived: '0',
  }, 'en', 15, '15 working days; exact dates not specified');

  assert.match(complaint, /construction labour/);
  assert.match(complaint, /₹10,500\.00/);
  assert.match(complaint, /15 working days/);
  assert.match(complaint, /not been submitted/);
});
