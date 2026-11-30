import { ExtractedVoicePayment, LanguageCode, VoiceParseResult } from '../types';
import { calculateExpectedWage, formatINR } from './calculations';

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function normalizeSpokenNumbers(input: string): string {
  let text = input.toLowerCase();

  // Convert multi-word hundreds/thousands across English, Hinglish, Kanglish, Kannada, Hindi, Tamil, Telugu
  const replacements: Array<[RegExp, string]> = [
    [/\b(rs\.?|inr)\s*/gi, '₹'],
    // Transliterated Indian number words
    [/\b(?:aath|entu|ettu)\s*(?:sau|so|nooru|noor)\b/gi, '800'],
    [/\b(?:saat|elu|ezhu)\s*(?:sau|so|nooru|noor)\b/gi, '700'],
    [/\b(?:chhah|cheh|aaru)\s*(?:sau|so|nooru|noor)\b/gi, '600'],
    [/\b(?:paanch|aidu|ainthu)\s*(?:sau|so|nooru|noor)\b/gi, '500'],
    [/\b(?:chaar|naalku|naalu)\s*(?:sau|so|nooru|noor)\b/gi, '400'],
    [/\b(?:teen|mooru|munooru|moondru)\s*(?:sau|so|nooru|noor)?\b/gi, '300'],
    [/\b(?:do|eradu|irandu)\s*(?:sau|so|nooru|noor)\b/gi, '200'],
    [/\b(?:ek|ondu|ondhu|oru)\s*(?:hazaar|saavira|aayiram)\b/gi, '1000'],
    [/\b(?:eight|8)\s+hundred\b/gi, '800'],
    [/\b(?:seven|7)\s+hundred\b/gi, '700'],
    [/\b(?:six|6)\s+hundred\b/gi, '600'],
    [/\b(?:five|5)\s+hundred\b/gi, '500'],
    [/\b(?:four|4)\s+hundred\b/gi, '400'],
    [/\b(?:three|3)\s+hundred\b/gi, '300'],
    [/\b(?:two|2)\s+hundred\b/gi, '200'],
    [/\b(?:one|1)\s+thousand\b/gi, '1000'],
    // Kannada native number words
    [/ಒಂಬತ್ತು\s*ನೂರು/g, '900'],
    [/ಎಂಟು\s*ನೂರು|ಎಂಟುನೂರು/g, '800'],
    [/ಏಳು\s*ನೂರು|ಏಳನೂರು/g, '700'],
    [/ಆರು\s*ನೂರು|ಆರನೂರು/g, '600'],
    [/ಐದು\s*ನೂರು|ಐನೂರು/g, '500'],
    [/ನಾಲ್ಕು\s*ನೂರು|ನಾಲ್ಕನೂರು/g, '400'],
    [/ಮೂರು\s*ನೂರು|ಮುನ್ನೂರು/g, '300'],
    [/ಎರಡು\s*ನೂರು|ಇನ್ನೂರು/g, '200'],
    [/ಒಂದು\s*ನೂರು|ನೂರು/g, '100'],
    [/ಒಂದು\s*ಸಾವಿರ|ಸಾವಿರ/g, '1000'],
    // Hindi native number words
    [/नौ\s*सौ/g, '900'],
    [/आठ\s*सौ/g, '800'],
    [/सात\s*सौ/g, '700'],
    [/छह\s*सौ|छः\s*सौ/g, '600'],
    [/पाँच\s*सौ|पांच\s*सौ/g, '500'],
    [/चार\s*सौ/g, '400'],
    [/तीन\s*सौ/g, '300'],
    [/दो\s*सौ/g, '200'],
    [/एक\s*सौ/g, '100'],
    [/एक\s*हज़ार|एक\s*हजार/g, '1000'],
    // Tamil native number words
    [/தொள்ளாயிரம்/g, '900'],
    [/எண்ணூறு/g, '800'],
    [/எழுநூறு/g, '700'],
    [/அறுநூறு/g, '600'],
    [/ஐந்நூறு/g, '500'],
    [/நானூறு/g, '400'],
    [/முந்நூறு/g, '300'],
    [/இருநூறு/g, '200'],
    [/நூறு/g, '100'],
    [/ஆயிரம்/g, '1000'],
    // Telugu native number words
    [/తొమ్మిది\s*వందల?/g, '900'],
    [/ఎనిమిది\s*వందల?/g, '800'],
    [/ఏడు\s*వందల?/g, '700'],
    [/ఆరు\s*వందల?/g, '600'],
    [/ఐదు\s*వందల?/g, '500'],
    [/నాలుగు\s*వందల?/g, '400'],
    [/మూడు\s*వందల?/g, '300'],
    [/రెండు\s*వందల?/g, '200'],
    [/వంద/g, '100'],
    [/వెయ్యి|ఒక\s*వెయ్యి/g, '1000'],
    // Small digit words ONLY when immediately followed by hours or days units
    [/\b(?:one)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '1'],
    [/\b(?:two)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '2'],
    [/\b(?:three)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '3'],
    [/\b(?:four)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '4'],
    [/\b(?:five)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '5'],
    [/\b(?:six)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '6'],
    [/\b(?:seven)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '7'],
    [/\b(?:eight)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '8'],
    [/\b(?:nine)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '9'],
    [/\b(?:ten)\b(?=\s+(?:hours?|hrs?|days?)\b)/gi, '10'],
    [/ಒಂದು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '1'],
    [/ಎರಡು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '2'],
    [/ಮೂರು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '3'],
    [/ನಾಲ್ಕು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '4'],
    [/ಐದು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '5'],
    [/ಆರು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '6'],
    [/ಏಳು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '7'],
    [/ಎಂಟು(?=\s*(?:ಗಂಟೆ|ದಿನ))/g, '8'],
    [/एक(?=\s*(?:घंटे|घंटा|दिन))/g, '1'],
    [/दो(?=\s*(?:घंटे|घंटा|दिन))/g, '2'],
    [/तीन(?=\s*(?:घंटे|घंटा|दिन))/g, '3'],
    [/चार(?=\s*(?:घंटे|घंटा|दिन))/g, '4'],
    [/पाँच|पांच(?=\s*(?:घंटे|घंटा|दिन))/g, '5'],
    [/आठ(?=\s*(?:घंटे|घंटा|दिन))/g, '8'],
    [/ஒரு(?=\s*(?:மணி|நாள்|நாட்கள்))/g, '1'],
    [/இரண்டு(?=\s*(?:மணி|நாள்|நாட்கள்))/g, '2'],
    [/மூன்று(?=\s*(?:மணி|நாள்|நாட்கள்))/g, '3'],
    [/எட்டு(?=\s*(?:மணி|நாள்|நாட்கள்))/g, '8'],
    [/ఒక(?=\s*(?:గంట|రోజు))/g, '1'],
    [/రెండు(?=\s*(?:గంట|రోజు))/g, '2'],
    [/మూడు(?=\s*(?:గంట|రోజు))/g, '3'],
    [/ఎనిమిది(?=\s*(?:గంట|రోజు))/g, '8'],
  ];

  for (const [pattern, replacement] of replacements) {
    text = text.replace(pattern, replacement);
  }
  return text;
}

const WORK_TYPE_MATCHERS: Array<{ label: string; patterns: RegExp[] }> = [
  {
    label: 'Masonry',
    patterns: [
      /\bmason(?:ry)?\b/i,
      /\bbrick\s*work\b/i,
      /\bcement\s*work\b/i,
      /ಗಾರೆ\s*ಕೆಲಸ|ಗಾರೆ|ಮೇಸ್ತ್ರಿ\s*ಕೆಲಸ/,
      /राजमिस्त्री|मिस्त्री\s*काम/,
      /கொத்தனார்/,
      /తాపీ\s*పని|తాపీ/,
    ],
  },
  {
    label: 'Painting',
    patterns: [/\bpaint(?:ing|er)?\b/i, /ಬಣ್ಣ\s*ಕೆಲಸ|ಪೇಂಟಿಂಗ್/, /पेंटिंग|पुताई/, /பெயிண்டிங்/, /పెయింటింగ్/],
  },
  {
    label: 'Carpentry',
    patterns: [/\bcarpent(?:ry|er)\b/i, /\bwood\s*work\b/i, /ಬಡಗಿ/, /बढ़ई/, /தச்சு/, /వడ్రంగి/],
  },
  {
    label: 'Plumbing',
    patterns: [/\bplumb(?:ing|er)?\b/i, /\bpipe\s*work\b/i, /ಪ್ಲಂಬಿಂಗ್/, /प्लंबिंग/, /பிளம்பிங்/, /ప్లంబింగ్/],
  },
  {
    label: 'Electrical',
    patterns: [/\belectric(?:al|ian)?\b/i, /\bwiring\b/i, /ಎಲೆಕ್ಟ್ರಿಕಲ್|ವೈರಿಂಗ್/, /इलेक्ट्रिकल|वायरिंग/, /வயரிங்/, /వైరింగ్/],
  },
  {
    label: 'Loading / Unloading',
    patterns: [/\bload(?:ing)?\b/i, /\bunload(?:ing)?\b/i, /\bhamali\b/i, /ಲೋಡಿಂಗ್/, /लोडिंग/, /லோடிங்/, /లోడింగ్/],
  },
  {
    label: 'Construction Helper',
    patterns: [/\bhelper\b/i, /\bcoolie\b/i, /\bsite\s*work\b/i, /\bconstruction\b/i, /ಕಟ್ಟಡ\s*ಕೆಲಸ|ಕೂಲಿ\s*ಕೆಲಸ/, /मजदूरी/, /கூலி\s*வேலை/, /కూలీ\s*పని/],
  },
  {
    label: 'Harvesting / Farm Work',
    patterns: [/\bharvest(?:ing)?\b/i, /\bfarm(?:ing)?\b/i, /\bagricultur(?:e|al)\b/i, /ಕೃಷಿ|ಕಟಾವು/, /खेती|कटाई/, /விவசாய/, /వ్యవసాయ/],
  },
  {
    label: 'Cleaning',
    patterns: [/\bclean(?:ing|er)?\b/i, /ಸ್ವಚ್ಛತೆ/, /सफाई/, /சுத்தம்/, /శుభ్రం/],
  },
  {
    label: 'Welding',
    patterns: [/\bweld(?:ing|er)?\b/i, /ವೆಲ್ಡಿಂಗ್/, /वेल्डिंग/, /வெல்டிங்/, /వెల్డింగ్/],
  },
  {
    label: 'Plastering',
    patterns: [/\bplaster(?:ing)?\b/i, /ಪ್ಲಾಸ್ಟರಿಂಗ್/, /प्लास्टर/, /பூச்சு/, /ప్లాస్టరింగ్/],
  },
  {
    label: 'Tailoring',
    patterns: [/\btailor(?:ing)?\b/i, /\bsewing\b/i, /ಹೊಲಿಗೆ/, /सिलाई/, /தையல்/, /కుట్టు/],
  },
];

function cleanEntityText(raw: string): string {
  return raw
    .replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, '')
    .replace(/\b(today|yesterday|doing|worked|for|hours?|hrs?|days?|daily|hourly|wage)\b.*$/i, '')
    .trim();
}

export function parseTranscriptLocally(
  originalTranscript: string,
  language: LanguageCode,
  todayDate: string
): VoiceParseResult {
  const transcript = originalTranscript.trim();
  const normalized = normalizeSpokenNumbers(transcript);

  // 1. Date extraction (never invent if omitted)
  let date: string | null = null;
  const isoMatch = transcript.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const dmyMatch = transcript.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (isoMatch) {
    date = isoMatch[1];
  } else if (dmyMatch) {
    const [, dd, mm, yyyy] = dmyMatch;
    date = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  } else if (
    /\b(today|indu|aaj|indru|eroju|ivala)\b/i.test(normalized) ||
    /ಇಂದು|आज|இன்று|ఈరోజు/.test(transcript)
  ) {
    date = todayDate;
  } else if (
    /\b(yesterday|ninne|kal|netru|ninna)\b/i.test(normalized) ||
    /ನಿನ್ನೆ|कल|நேற்று|నిన్న/.test(transcript)
  ) {
    date = shiftIsoDate(todayDate, -1);
  }

  // 2. Working days extraction
  let workingDays: number | null = null;
  const daysMatch =
    normalized.match(/(\d+(?:\.\d+)?)\s*(?:working\s*)?days?\b/i) ||
    normalized.match(/(\d+(?:\.\d+)?)\s*(?:ದಿನಗಳು|ದಿನ|दिन|நாட்கள்|நாள்|రోజులు|రోజు)/);
  if (daysMatch) {
    const val = Number(daysMatch[1]);
    if (Number.isFinite(val) && val > 0 && val <= 365) {
      workingDays = val;
    }
  } else if (date !== null) {
    workingDays = 1;
  }

  // 3. Hours worked extraction (respecting per-day vs total hours phrasing)
  let hoursWorked: number | null = null;
  const totalHoursMatch =
    normalized.match(/(?:total\s*(?:of\s*)?)(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr)\b/i) ||
    normalized.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr)\s*total\b/i) ||
    normalized.match(/ಒಟ್ಟು\s*(\d+(?:\.\d+)?)\s*ಗಂಟೆ/);
  const hoursMatch =
    totalHoursMatch ||
    normalized.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr)\b/i) ||
    normalized.match(/(\d+(?:\.\d+)?)\s*(?:ಗಂಟೆಗಳು|ಗಂಟೆ|घंटे|घंटा|மணி\s*நேரம்|மணி|గంటలు|గంట)/);

  if (hoursMatch) {
    const hrs = Number(hoursMatch[1]);
    if (totalHoursMatch && workingDays && workingDays > 1 && hrs > 0) {
      const perDay = Number((hrs / workingDays).toFixed(2));
      if (perDay > 0 && perDay <= 24) {
        hoursWorked = perDay;
      }
    } else if (Number.isFinite(hrs) && hrs > 0 && hrs <= 24) {
      hoursWorked = hrs;
    }
  } else if (/\bhalf\s*day\b|ಅರ್ಧ\s*ದಿನ|आधा\s*दिन|அரை\s*நாள்|సగం\s*రోజు/i.test(normalized)) {
    hoursWorked = 4;
  }

  // 4. Work type extraction (never guess/fabricate if generic "work" only)
  let workType: string | null = null;
  for (const matcher of WORK_TYPE_MATCHERS) {
    if (matcher.patterns.some((p) => p.test(transcript) || p.test(normalized))) {
      workType = matcher.label;
      break;
    }
  }
  if (!workType) {
    const genericWorkMatch = transcript.match(
      /(?:did|doing)\s+([a-zA-Z][a-zA-Z\s]{2,28}?)\s+work\b/i
    );
    if (genericWorkMatch) {
      const candidate = genericWorkMatch[1].trim();
      if (candidate && !/^(?:some|the|hard|full|half)$/i.test(candidate)) {
        workType = candidate.charAt(0).toUpperCase() + candidate.slice(1);
      }
    }
  }

  // 5. Employer name extraction
  let employerName: string | null = null;
  const empEnglishMatch = transcript.match(
    /(?:worked\s+(?:for|under|with|at)|for|under|with|at)\s+([A-Z][a-zA-Z0-9.&'-]*(?:\s+[A-Z][a-zA-Z0-9.&'-]*){0,3})/
  );
  const empSuffixMatch = transcript.match(
    /\b([A-Za-z][a-zA-Z0-9.&'-]*(?:\s+[A-Za-z0-9.&'-]+){0,2}\s+(?:Contractors?|Builders?|Construction|Electricals?|Enterprises?|Mestri|Thekedar))\b/i
  );
  const empRegionalMatch = transcript.match(
    /([^\s,।.!?]+(?:\s+[^\s,।.!?]+){0,3})\s+(?:ಹತ್ತಿರ|ಬಳಿ|ಅವರ\s*ಬಳಿ|के\s*पास|के\s*यहाँ|के\s*साथ|இடத்தில்|கிட்ட|உடன்|దగ్గర|వద్ద)/
  );

  if (empEnglishMatch) {
    const cleaned = cleanEntityText(empEnglishMatch[1]);
    if (cleaned.length >= 2) employerName = cleaned;
  }
  if (!employerName && empSuffixMatch) {
    const stripped = empSuffixMatch[1].replace(
      /^(?:i\s+|we\s+)?(?:worked\s+)?(?:for|under|with|at)\s+/i,
      ''
    );
    const cleaned = cleanEntityText(stripped);
    if (cleaned.length >= 2) employerName = cleaned;
  }
  if (!employerName && empRegionalMatch) {
    const candidate = empRegionalMatch[1]
      .replace(
        /^(?:ಇಂದು|ನಿನ್ನೆ|आज|कल|இன்று|நேற்று|ఈరోజు|నిన్న|ನಾನು|मैंने|நான்|నేను)\s+/gu,
        ''
      )
      .replace(/^(?:ಇಂದು|ನಿನ್ನೆ|आज|कल|இன்று|நேற்று|ఈరోజు|నిన్న|ನಾನು|मैंने|நான்|నేను)\s+/gu, '')
      .trim();
    if (candidate.length >= 2) {
      employerName = candidate;
    }
  }

  // 6. Wage (daily & hourly), total wage, advance, and additional payments
  let agreedDailyWage: number | null = null;
  let agreedHourlyWage: number | null = null;
  let totalWageExplicit: number | null = null;
  const extractedPayments: ExtractedVoicePayment[] = [];

  // Hourly wage patterns
  const hourlyWagePatterns: RegExp[] = [
    /(?:hourly\s*(?:wage|pay|rate)|per\s*hour|an\s*hour)\s*(?:is|of|at|:|=)?\s*₹?\s*(\d{2,5})/i,
    /₹?\s*(\d{2,5})\s*(?:rupees?|rs\.?|ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:per\s*hour|an\s*hour|hourly)/i,
    /(?:ಗಂಟೆಗೆ|प्रति\s*घंटा|एक\s*घंटे\s*का|மணிக்கு|గంటకు)\s*₹?\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:ಗಂಟೆಗೆ|प्रति\s*घंटा|மணிக்கு|గంటకు)/i,
  ];
  for (const pat of hourlyWagePatterns) {
    const m = normalized.match(pat) || transcript.match(pat);
    if (m) {
      const val = Math.round(Number(m[1]));
      if (val > 0) {
        agreedHourlyWage = val;
        break;
      }
    }
  }

  // Daily wage patterns
  const dailyWagePatterns: RegExp[] = [
    /(?:daily\s*(?:wage|pay|rate)|agreed\s*(?:daily\s*)?wage|per\s*day(?:\s*wage)?)\s*(?:is|of|at|:|=)?\s*₹?\s*(\d{2,6})/i,
    /₹?\s*(\d{2,6})\s*(?:rupees?|rs\.?|ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:per\s*day|daily(?:\s*wage)?|a\s*day)/i,
    /(?:ದಿನದ\s*ಕೂಲಿ|రోజు\s*కూలీ|రోజుకూలీ|தினக்கூலி|तय\s*दिहाड़ी|दिहाड़ी)\s*(?:₹?\s*)?(\d{2,6})/i,
    /(\d{2,6})\s*(?:ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:ದಿನದ\s*ಕೂಲಿ|दिहाड़ी|தினக்கூலி|రోజు\s*కూలీ)/i,
  ];
  for (const pat of dailyWagePatterns) {
    const m = normalized.match(pat) || transcript.match(pat);
    if (m) {
      const val = Math.round(Number(m[1]));
      if (val > 0) {
        agreedDailyWage = val;
        break;
      }
    }
  }

  if (agreedDailyWage === null && agreedHourlyWage !== null) {
    agreedDailyWage = Math.round(agreedHourlyWage * 8);
  }

  // Explicit total wage pattern (only if clearly labeled as total)
  const totalWageMatch =
    normalized.match(/(?:total\s*(?:wage|earnings?|pay|amount))\s*(?:is|of|:|=)?\s*₹?\s*(\d{2,7})/i) ||
    normalized.match(/(?:ಒಟ್ಟು\s*ಕೂಲಿ|कुल\s*मजदूरी|மொத்த\s*கூலி|మొత్తం\s*కూలీ)\s*₹?\s*(\d{2,7})/i);
  if (totalWageMatch) {
    const val = Math.round(Number(totalWageMatch[1]));
    if (val > 0) totalWageExplicit = val;
  }

  // Advance payment patterns (supports English + regional words before or after amount)
  const advancePatterns: RegExp[] = [
    /(?:received|got|took|paid|given)?\s*₹?\s*(\d{2,6})\s*(?:rupees?|rs\.?|ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:in\s*|as\s*(?:an?\s*)?)?(?:advance|ಅಡ್ವಾನ್ಸ್|ಮುಂಗಡ|एडवांस|पेशगी|அட்வான்ஸ்|முன்பணம்|అడ్వాన్స్|ముందుగా)/gi,
    /(?:advance|ಅಡ್ವಾನ್ಸ್|ಮುಂಗಡ|एडवांस|पेशगी|அட்வான்ஸ்|முன்பணம்|అడ్వాన్స్|ముందుగా)\s*(?:of|is|:|=)?\s*₹?\s*(\d{2,6})/gi,
  ];
  const seenAdvKeys = new Set<string>();
  for (const pat of advancePatterns) {
    let m: RegExpExecArray | null;
    while ((m = pat.exec(normalized)) !== null) {
      const val = Math.round(Number(m[1]));
      if (val > 0) {
        const key = `adv:${val}`;
        if (!seenAdvKeys.has(key)) {
          seenAdvKeys.add(key);
          extractedPayments.push({
            amount: val,
            type: 'advance',
            date,
            note: 'Advance (local extraction)',
          });
        }
      }
    }
  }

  // Additional non-advance payments (English + chained amounts + regional cash/received verbs)
  const additionalPaymentRegexes: RegExp[] = [
    /(?:received|got|gave|paid)\s*₹?\s*(\d{2,6})\s*(?:rupees?|rs\.?|ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?(?:\s*(?:in\s*the\s*(?:morning|evening|afternoon)|cash|upi|balance|partial|full))?/gi,
    /(?:,|and|&|\+)\s*₹?\s*(\d{2,6})\s*(?:rupees?|rs\.?|ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:in\s*(?:the\s*)?(?:morning|evening|afternoon)|cash|upi|balance|partial|full)/gi,
    /₹?\s*(\d{2,6})\s*(?:ರೂಪಾಯಿ|रुपये|रुपए|ரூபாய்|రూపాయలు)?\s*(?:ಕ್ಯಾಶ್|ನಗದು|ಪಡೆದೆ|ಪಡೆದಿದ್ದೇನೆ|ಕೊಟ್ಟರು|बंदोबस्त|नकद|कैश|मिले|मिला|दिया|प्राप्त|ரொக்கம்|பெற்றேன்|கிடைத்தது|வந்தது|నగదు|వచ్చింది|ఇచ్చారు|తీసుకున్నాను)/gi,
  ];
  const seenAddMatches = new Set<string>();
  for (const pat of additionalPaymentRegexes) {
    let addMatch: RegExpExecArray | null;
    while ((addMatch = pat.exec(normalized)) !== null) {
      const val = Math.round(Number(addMatch[1]));
      const matchEnd = addMatch.index + addMatch[0].length;
      const ownContext = normalized.slice(addMatch.index, matchEnd + 16);
      const trailingOnly = normalized.slice(matchEnd, matchEnd + 16);
      if (
        val > 0 &&
        val !== agreedDailyWage &&
        val !== agreedHourlyWage &&
        !/advance|ಅಡ್ವಾನ್ಸ್|ಮುಂಗಡ|एडवांस|पेशगी|அட்வான்ஸ்|முன்பணம்|అడ్వాన్స్/i.test(
          ownContext
        ) &&
        !/ದಿನದ\s*ಕೂಲಿ|दिहाड़ी|தினக்கூலி|రోజు\s*కూలీ|per\s*day|per\s*hour/i.test(trailingOnly)
      ) {
        const key = `${addMatch.index}:${val}`;
        if (!seenAddMatches.has(key)) {
          seenAddMatches.add(key);
          const isFull = /\bfull\b|ಪೂರ್ಣ|पूरा|முழு|పూర్తి/i.test(ownContext);
          extractedPayments.push({
            amount: val,
            type: isFull ? 'full' : 'partial',
            date,
            note: 'Payment (local extraction)',
          });
        }
      }
    }
  }

  const advanceSum = extractedPayments
    .filter((p) => p.type === 'advance')
    .reduce((sum, p) => sum + p.amount, 0);
  const additionalSum = extractedPayments
    .filter((p) => p.type !== 'advance')
    .reduce((sum, p) => sum + p.amount, 0);

  const advanceReceived = advanceSum > 0 ? advanceSum : null;
  const additionalPaymentReceived = additionalSum > 0 ? additionalSum : null;

  // Missing fields check
  const missingFields: VoiceParseResult['missingFields'] = [];
  if (!employerName) missingFields.push('employerName');
  if (!workType) missingFields.push('workType');
  if (!date) missingFields.push('date');
  if (workingDays === null) missingFields.push('workingDays');
  if (hoursWorked === null) missingFields.push('hoursWorked');
  if (agreedDailyWage === null && agreedHourlyWage === null) {
    missingFields.push('agreedDailyWage');
  }

  let remainingAmountDue: number | null = null;
  const totalPaid = (advanceReceived || 0) + (additionalPaymentReceived || 0);
  const daysForCalc = workingDays ?? 1;
  if (agreedHourlyWage && hoursWorked) {
    remainingAmountDue = Math.round(daysForCalc * hoursWorked * agreedHourlyWage) - totalPaid;
  } else if (agreedDailyWage && hoursWorked) {
    remainingAmountDue =
      Math.round(daysForCalc * calculateExpectedWage(hoursWorked, agreedDailyWage)) - totalPaid;
  } else if (totalWageExplicit) {
    remainingAmountDue = totalWageExplicit - totalPaid;
  }

  const clarificationQuestions: string[] = [];
  if (!employerName) {
    clarificationQuestions.push(
      language === 'kn'
        ? 'ನೀವು ಯಾವ ಮೇಸ್ತ್ರಿ ಅಥವಾ ಗುತ್ತಿಗೆದಾರರ ಬಳಿ ಕೆಲಸ ಮಾಡಿದ್ದೀರಿ?'
        : language === 'hi'
          ? 'आपने किस ठेकेदार या नियोक्ता के पास काम किया?'
          : language === 'ta'
            ? 'நீங்கள் எந்த மேஸ்திரி அல்லது ஒப்பந்ததாரரிடம் வேலை செய்தீர்கள்?'
            : language === 'te'
              ? 'మీరు ఏ మేస్త్రీ లేదా కాంట్రాక్టర్ దగ్గర పని చేశారు?'
              : 'Which employer or contractor did you work for?'
    );
  }
  if (!workType) {
    clarificationQuestions.push(
      language === 'kn'
        ? 'ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡಿದ್ದೀರಿ?'
        : language === 'hi'
          ? 'आपने किस प्रकार का काम किया?'
          : language === 'ta'
            ? 'நீங்கள் என்ன வேலை செய்தீர்கள்?'
            : language === 'te'
              ? 'మీరు ఏ రకమైన పని చేశారు?'
              : 'What type of work did you do?'
    );
  }
  if (hoursWorked === null) {
    clarificationQuestions.push(
      language === 'kn'
        ? 'ನೀವು ಎಷ್ಟು ಗಂಟೆ ಕೆಲಸ ಮಾಡಿದ್ದೀರಿ?'
        : language === 'hi'
          ? 'आपने कितने घंटे काम किया?'
          : language === 'ta'
            ? 'நீங்கள் எத்தனை மணி நேரம் வேலை செய்தீர்கள்?'
            : language === 'te'
              ? 'మీరు ఎన్ని గంటలు పని చేశారు?'
              : 'How many hours did you work?'
    );
  }
  if (agreedDailyWage === null && agreedHourlyWage === null) {
    clarificationQuestions.push(
      language === 'kn'
        ? 'ನಿಮ್ಮ ದಿನದ ಕೂಲಿ ಎಷ್ಟು?'
        : language === 'hi'
          ? 'आपकी तय दिहाड़ी कितनी है?'
          : language === 'ta'
            ? 'உங்கள் ஒப்பந்த தினக்கூலி எவ்வளவு?'
            : language === 'te'
              ? 'మీ రోజువారీ కూలీ ఎంత?'
              : 'What is your agreed daily wage?'
    );
  }

  const extractedCount =
    Number(Boolean(employerName)) +
    Number(Boolean(workType)) +
    Number(hoursWorked !== null) +
    Number(agreedDailyWage !== null || agreedHourlyWage !== null);

  const isUnclear = extractedCount === 0;

  const empSummary = employerName || '...';
  const workSummary = workType || '...';
  const hrsSummary = hoursWorked !== null ? String(hoursWorked) : '?';
  const wageSummary = agreedDailyWage !== null ? formatINR(agreedDailyWage) : '₹?';
  const confirmationSummary =
    isUnclear
      ? ''
      : language === 'kn'
        ? `ಸ್ಥಳೀಯ ವಿಶ್ಲೇಷಣೆ: ${empSummary} ಬಳಿ ${hrsSummary} ಗಂಟೆ ${workSummary} ಕೆಲಸ, ದಿನದ ಕೂಲಿ ${wageSummary}${
            totalPaid > 0 ? `, ಪಡೆದ ಹಣ ${formatINR(totalPaid)}` : ''
          }. ಪರಿಶೀಲಿಸಿ ಉಳಿಸಲೇ?`
        : language === 'hi'
          ? `स्थानीय विवरण: ${empSummary} के पास ${hrsSummary} घंटे ${workSummary} काम, दिहाड़ी ${wageSummary}${
              totalPaid > 0 ? `, प्राप्त ${formatINR(totalPaid)}` : ''
            }। जाँचकर सेव करें?`
          : language === 'ta'
            ? `உள்ளூர் பகுப்பாய்வு: ${empSummary} இடம் ${hrsSummary} மணி நேரம் ${workSummary} வேலை, தினக்கூலி ${wageSummary}${
                totalPaid > 0 ? `, பெற்ற தொகை ${formatINR(totalPaid)}` : ''
              }. சரிபார்த்து சேமிக்கவா?`
            : language === 'te'
              ? `స్థానిక విశ్లేషణ: ${empSummary} వద్ద ${hrsSummary} గంటలు ${workSummary} పని, రోజువారీ కూలీ ${wageSummary}${
                  totalPaid > 0 ? `, అందిన మొత్తం ${formatINR(totalPaid)}` : ''
                }. సరిచూసి సేవ్ చేయమంటారా?`
              : `Local extraction: ${empSummary}, ${hrsSummary} hours (${workSummary}), daily wage ${wageSummary}${
                  totalPaid > 0 ? `, received ${formatINR(totalPaid)}` : ''
                }. Please review and confirm to save.`;

  const followUpPrompt =
    clarificationQuestions[0] ||
    (language === 'kn'
      ? 'ದಯವಿಟ್ಟು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಿ.'
      : language === 'hi'
        ? 'कृपया विवरण जाँचकर पुष्टि करें।'
        : language === 'ta'
          ? 'தயவுசெய்து விவரங்களைச் சரிபார்த்து உறுதிப்படுத்தவும்.'
          : language === 'te'
            ? 'దయచేసి వివరాలను సరిచూసి నిర్ధారించండి.'
            : 'Please review the locally extracted details and edit any missing fields before saving.');

  return {
    transcript,
    workerName: null,
    employerName,
    workType,
    date,
    workingDays,
    hoursWorked,
    agreedDailyWage,
    agreedHourlyWage,
    totalWageExplicit,
    advanceReceived,
    additionalPaymentReceived,
    extractedPayments,
    remainingAmountDue,
    notes: null,
    missingFields,
    clarificationQuestions,
    followUpPrompt,
    confirmationSummary,
    isUnclear,
    extractionSource: 'local-fallback',
    extractionModel: 'local-rules',
  };
}
