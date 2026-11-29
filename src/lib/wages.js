export function normalizeDigits(value) {
  return value.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/[౦-౯]/g, (digit) => String(digit.charCodeAt(0) - 0x0c66));
}

export function parseSpokenNumber(value) {
  const normalized = normalizeDigits(value);
  const negative = /^\s*(?:-|−|minus\b|negative\b|ऋणात्मक|మైనస్|నెగటివ్)/i.test(normalized);
  const digitMatch = normalized.match(/-?\d[\d,]*(?:\.\d+)?/);
  if (digitMatch) {
    const number = Number(digitMatch[0].replace(/,/g, ''));
    return String(negative ? -Math.abs(number) : number);
  }

  const numberWords = new Map(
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
  const tokens = normalized.toLocaleLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean);
  let total = 0;
  let current = 0;
  let found = false;

  for (const token of tokens) {
    const number = numberWords.get(token);
    if (number === undefined) continue;
    found = true;
    if (number === 100) current = Math.max(current, 1) * 100;
    else if (number >= 1000) {
      total += Math.max(current, 1) * number;
      current = 0;
    } else current += number;
  }

  const number = total + current;
  return found ? String(negative ? -Math.abs(number) : number) : '';
}

export function parseFormNumber(value) {
  const normalized = normalizeDigits(value.trim());
  if (normalized.includes(',') && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const ungrouped = normalized.replace(/,/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(ungrouped)) return null;
  const number = Number(ungrouped);
  return Number.isFinite(number) ? number : null;
}

export function calculateWages(dailyWage, daysWorked, amountReceived) {
  const totalEarned = dailyWage * daysWorked;
  return {
    totalEarned,
    amountReceived,
    pendingAmount: totalEarned - amountReceived,
  };
}

export function formatRupees(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}
