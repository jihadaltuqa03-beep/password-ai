const symbol = /[!-/:-@[-\x60{-~]/
export function supported(s) {
  return !/[^!-~ÇĞİÖŞÜçğıöşü]/.test(s)
}

export function policy(s) {
  return {
    len: s.length >= 8,
    upper: /[A-ZÇĞİÖŞÜ]/.test(s),
    lower: /[a-zçğıöşü]/.test(s),
    num: /\d/.test(s),
    sym: symbol.test(s),
  }
}

export function strength(level, length) {
  if (!length) return 0
  const bonus = level < 2 ? 0 : length >= 16 ? 4 : length >= 14 ? 2 : 0
  return Math.min(100, [15, 35, 60, 82, 100][level] + bonus)
}

export function calcEntropy(s) {
  const { lower, upper, num, sym } = policy(s)
  const pool = 32 * (lower + upper + sym) + 10 * num
  return pool ? Math.round(s.length * Math.log2(pool)) : 0
}
