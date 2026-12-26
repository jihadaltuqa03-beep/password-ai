import { policy, strength } from './policy.js'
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

export function analyzePatterns(password = '', zxcvbnResult = null, lang = 'en') {
  const tr = lang === 'tr';
  if (!password) {
    return {
      active: false,
      riskLevel: 'idle',
      aiScore: 0,
      explanation: tr ? 'Henüz parola girilmedi.' : 'No password entered yet.',
      detectedSignals: [],
      smartFixes: [],
    };
  }

  const lower = password.replaceAll('İ', 'i').toLowerCase();
  const signals = [];
  const riskCodes = [];
  const fixes = [];

  const matchedCommon = COMMON_PATTERNS.find((pat) => lower.includes(pat));
  if (matchedCommon) {
    riskCodes.push('common');
    signals.push(tr ? 'Yaygın bir kelime içeriyor' : 'Contains a common word');
    fixes.push(tr ? 'Birbiriyle ilgisiz, rastgele kelimeler kullanın.' : 'Use unrelated random words.');
  }

  if (hasKeyboardWalk(password)) {
    riskCodes.push('keyboard');
    signals.push(tr ? 'Klavyede yan yana bulunan tuşlar algılandı' : 'Detected adjacent keyboard walk pattern');
    fixes.push(tr ? 'Klavye üzerindeki tuş sıralarından kaçının.' : 'Avoid straight keyboard rows like qwerty, asdf, or 1234.');
  }

  if (hasSequentialRun(password, 4)) {
    riskCodes.push('sequence');
    signals.push(tr ? 'Ardışık harfler veya rakamlar içeriyor' : 'Contains sequential characters or numbers');
    fixes.push(tr ? 'Artan veya azalan dizilerden kaçının.' : 'Break up ascending/descending sequences such as abcd or 1234.');
  }

  if (hasRepeatedRun(password, 3)) {
    riskCodes.push('repeat');
    signals.push(tr ? 'Tekrarlanan karakterler içeriyor' : 'Contains repeated character runs');
    fixes.push(tr ? 'Aynı karakteri art arda üç veya daha fazla kez kullanmayın.' : 'Avoid repeating the same character 3+ times in a row.');
  }

  if (hasYearPattern(password)) {
    riskCodes.push('year');
    signals.push(tr ? 'Dört basamaklı bir yıl içeriyor' : 'Includes a 4-digit year pattern');
    fixes.push(tr ? 'Kolay tahmin edilebilen yılları kaldırın.' : 'Remove predictable years (e.g. 2024/2025) that attackers guess first.');
  }

  const { lower: small, upper, num, sym } = policy(password);
  const classCount = [small, upper, num, sym].filter(Boolean).length;

  if (password.length < 12) {
    riskCodes.push('short');
    signals.push(tr ? 'Parola 12 karakterden kısa' : `Length (${password.length}) is shorter than 12 characters`);
    fixes.push(tr ? 'Daha güçlü bir parola için en az 14–16 karakter kullanmayı düşünün.' : 'Extend length to at least 14–16 characters for stronger offline resistance.');
  }

  if (classCount < 3) {
    riskCodes.push('diversity');
    signals.push(tr ? 'Karakter çeşitliliği sınırlı' : 'Limited character class diversity');
    fixes.push(tr ? 'Büyük ve küçük harfleri, rakamları ve sembolleri birlikte kullanın.' : 'Mix lowercase, uppercase, digits, and symbols.');
  }

  const zxcvbnScore = zxcvbnResult && typeof zxcvbnResult.score === 'number'
    ? zxcvbnResult.score
    : 2;

  const aiScore = strength(zxcvbnScore, password.length);

  let riskLevel = 'low';
  if (aiScore < 35 || matchedCommon) {
    riskLevel = 'critical';
  } else if (aiScore < 60) {
    riskLevel = 'high';
  } else if (aiScore < 80) {
    riskLevel = 'medium';
  }



  const explanation =
    signals.length > 0
      ? tr ? `Analizde ${signals.length} yapısal zayıflık tespit edildi.` : `Rule-based analysis flagged ${signals.length} structural weakness(es) affecting crack resistance.`
      : tr ? 'Belirgin bir sözlük, klavye veya dizi kalıbı bulunamadı.' : 'No predictable dictionary, keyboard, or sequence patterns detected in the input.';

  return {
    active: true,
    riskLevel,
    aiScore,
    explanation,
    riskCodes,
    detectedSignals: signals,
    smartFixes: fixes.slice(0, 3),
  };
}