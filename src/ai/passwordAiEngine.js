 export function secureRandom() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] / 0x100000000;
}
const COMMON_PATTERNS = [
  'password',
  'passwort',
  'parola',
  'sifre',
  'şifre',
  'admin',
  'root',
  'user',
  'login',
  'welcome',
  'qwerty',
  'azerty',
  'letmein',
  'monkey',
  'dragon',
  'baseball',
  'football',
  'master',
  'sunshine',
  'princess',
  'abc123',
  '123456',
  '12345678',
  '123456789',
  '111111',
  '000000',
  'iloveyou',
  'trustno1',
];

const KEYBOARD_WALKS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '0987654321',
];

function hasSequentialRun(str, runLength = 4) {
  const lower = str.toLowerCase();
  for (let i = 0; i <= lower.length - runLength; i++) {
    let asc = true;
    let desc = true;
    for (let j = 1; j < runLength; j++) {
      const prev = lower.charCodeAt(i + j - 1);
      const curr = lower.charCodeAt(i + j);
      if (curr !== prev + 1) asc = false;
      if (curr !== prev - 1) desc = false;
    }
    if (asc || desc) return true;
  }
  return false;
}

function hasRepeatedRun(str, runLength = 3) {
  for (let i = 0; i <= str.length - runLength; i++) {
    const ch = str[i];
    let allSame = true;
    for (let j = 1; j < runLength; j++) {
      if (str[i + j] !== ch) {
        allSame = false;
        break;
      }
    }
    if (allSame) return true;
  }
  return false;
}

function hasKeyboardWalk(str) {
  const lower = str.toLowerCase();
  for (const walk of KEYBOARD_WALKS) {
    const rev = walk.split('').reverse().join('');
    for (let i = 0; i <= walk.length - 4; i++) {
      const chunk = walk.slice(i, i + 4);
      const revChunk = rev.slice(i, i + 4);
      if (lower.includes(chunk) || lower.includes(revChunk)) {
        return true;
      }
    }
  }
  return false;
}

function hasYearPattern(str) {
  return /(19\d\d|20\d\d)/.test(str);
}

export function analyzeWithAI(password = '', zxcvbnResult = null) {
  if (!password) {
    return {
      active: false,
      riskLevel: 'idle',
      aiScore: 0,
      explanation: 'No password entered yet.',
      detectedSignals: [],
      smartFixes: [],
    };
  }

  const lower = password.toLowerCase();
  const signals = [];
  const fixes = [];
  let penalty = 0;

  const matchedCommon = COMMON_PATTERNS.find((pat) => lower.includes(pat));
  if (matchedCommon) {
    penalty += 32;
    signals.push(`Contains dictionary/common token "${matchedCommon}"`);
    fixes.push(`Replace "${matchedCommon}" with an unrelated random word or passphrase.`);
  }

  if (hasKeyboardWalk(password)) {
    penalty += 22;
    signals.push('Detected adjacent keyboard walk pattern');
    fixes.push('Avoid straight keyboard rows like qwerty, asdf, or 1234.');
  }

  if (hasSequentialRun(password, 4)) {
    penalty += 18;
    signals.push('Contains sequential characters or numbers');
    fixes.push('Break up ascending/descending sequences such as abcd or 1234.');
  }

  if (hasRepeatedRun(password, 3)) {
    penalty += 16;
    signals.push('Contains repeated character runs');
    fixes.push('Avoid repeating the same character 3+ times in a row.');
  }

  if (hasYearPattern(password)) {
    penalty += 12;
    signals.push('Includes a 4-digit year pattern');
    fixes.push('Remove predictable years (e.g. 2024/2025) that attackers guess first.');
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const classCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  if (password.length < 12) {
    penalty += 20;
    signals.push(`Length (${password.length}) is shorter than 12 characters`);
    fixes.push('Extend length to at least 14–16 characters for stronger offline resistance.');
  }

  if (classCount < 3) {
    penalty += 14;
    signals.push('Limited character class diversity');
    fixes.push('Mix lowercase, uppercase, digits, and symbols.');
  }

  const zxcvbnScore = zxcvbnResult && typeof zxcvbnResult.score === 'number'
    ? zxcvbnResult.score
    : 2;

  const baseFromZxcvbn = [15, 35, 58, 80, 96][zxcvbnScore] ?? 50;
  const lengthBonus = Math.min(12, Math.max(0, (password.length - 10) * 2));
  const aiScore = Math.max(0, Math.min(100, Math.round(baseFromZxcvbn + lengthBonus - penalty)));

  let riskLevel = 'low';
  if (aiScore < 35 || matchedCommon) {
    riskLevel = 'critical';
  } else if (aiScore < 60) {
    riskLevel = 'high';
  } else if (aiScore < 80) {
    riskLevel = 'medium';
  }

  if (fixes.length === 0) {
    fixes.push('Store this secret in a password manager and enable MFA/2FA.');
  }

  const explanation =
    signals.length > 0
      ? `AI pattern audit flagged ${signals.length} structural weakness(es) affecting crack resistance.`
      : 'No predictable dictionary, keyboard, or sequence patterns detected in the input.';

  return {
    active: true,
    riskLevel,
    aiScore,
    explanation,
    detectedSignals: signals,
    smartFixes: fixes.slice(0, 3),
  };
}