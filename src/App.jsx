import React, { useEffect, useMemo, useState } from 'react'
import zxcvbn from 'zxcvbn'
import { analyzeWithAI, secureRandom } from './ai/passwordAiEngine'
import AiAdvisorCard from './AiAdvisorCard'
import {
  ShieldCheck,
  Lock,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  FileText,
  Activity,
  AlertTriangle,
  Layers,
  Cpu,
  Eye,
  EyeOff,
  Sliders,
  KeyRound,
  BookOpen,
  TrendingUp,
  Target,
  Languages,
  History,
  Trash2,
  Swords,
  Scale,
  DatabaseZap,
  Sun,
  Moon,
} from 'lucide-react'

const STORAGE_KEYS = {
  theme: 'cipherpulse_theme_v1',
  lang: 'cipherpulse_lang_v1',
  history: 'cipherpulse_history_v1',
}

const I18N = {
  en: {
    title: 'CipherPulse Security Workbench',
    badge: 'Academic Edition',
    subtitle: 'Local password strength, entropy, and crack-time intelligence platform',
    analyzer: 'Analyzer',
    methodology: 'Methodology',
    darkMode: 'Dark',
    lightMode: 'Light',
    entropyLabel: 'Entropy',
    bits: 'bits',
    chars: 'chars',
    report: 'Report',
    reportTitle: 'CipherPulse Security Assessment Report',
    reportSubtitle: 'Local Client-Side Diagnostic Snapshot (No External Data Transmission)',
    kpiScore: 'STRENGTH SCORE',
    kpiEntropy: 'ESTIMATED ENTROPY',
    kpiLength: 'CHARACTER LENGTH',
    kpiChecks: 'POLICY CHECKS',
    inspectorTitle: 'Password Inspector',
    awaitingInput: 'Awaiting Input',
    placeholder: 'Enter a password to analyze...',
    quickPresets: 'Presets:',
    rating: 'Rating',
    unrated: 'Unrated',
    attackVectors: 'Attack Vector Resistance',
    dictVector: 'Dictionary & Pattern Attacks',
    onlineVector: 'Online Guessing Resistance',
    gpuVector: 'GPU Hash Cracking Resistance',
    dictGood: 'Good Resistance',
    dictWeak: 'Pattern Exposed',
    onlineGood: 'Strong Defense',
    onlineWeak: 'Needs Strengthening',
    crackTimeTitle: 'Estimated Crack Time',
    onlineAttack: 'Online Attack',
    fastHash: 'Fast Hash (GPU)',
    slowHash: 'Slow Hash (Bcrypt)',
    warningMsg: 'Common pattern or predictable sequence detected; guessing may occur faster than baseline estimates.',
    simTitle: 'Attack Simulation Lab',
    simDict: 'Dictionary + Leet',
    simOnline: 'Online Throttled',
    simGpu: 'GPU Brute-Force',
    simRateLabel: 'Attacker Rate',
    simGuessesPerSec: 'guesses/sec',
    simEstimatedTime: 'Simulated Crack Time',
    simNote: 'Simulation estimates keyspace search time under the selected threat model.',
    breachTitle: 'Breach & Substitution Exposure',
    breachLocalNote: 'Evaluated locally; password is never transmitted.',
    subCheckLabel: 'Substitution Check',
    expCheckLabel: 'Pattern Exposure',
    leetDetected: 'Substitution / Leet Pattern Detected',
    leetClean: 'No Obvious Leet Substitution',
    breachHigh: 'High Dictionary / Stuffing Risk',
    breachLow: 'Low Common-Pattern Exposure',
    compareTitle: 'Password vs. Passphrase',
    compareDesc: 'Compare a short complex password against a long multi-word passphrase.',
    usePassphrase: 'Test Sample Passphrase',
    tradLabel: 'Short Complex',
    phraseLabel: 'Long Passphrase',
    diagTitle: 'Diagnostic & Guidance',
    weaknessesLabel: 'Weaknesses:',
    noInputWeak: 'No password input yet.',
    noWeaknesses: 'No major structural weaknesses',
    emptySummary: 'Enter a password or select a quick test sample to start pattern and entropy diagnostics.',
    weakSummary: 'Vulnerable to dictionary and pattern-based guessing; replace with a longer, higher-entropy secret.',
    fairSummary: 'Moderate defense; increase length and character variety to improve resilience.',
    strongSummary: 'Strong resistance against common patterns and guessing when unique to a single account.',
    hardeningSteps: 'Hardening Steps:',
    emptyStep: 'Enter a password or select a quick sample to inspect weaknesses and hardening steps.',
    stepLen: (n) => `Increase length from ${n} to 16+ characters.`,
    stepCase: 'Combine both uppercase and lowercase letters.',
    stepMix: 'Include numbers and special symbols.',
    stepPattern: 'Avoid common words, dictionary terms, or predictable sequences.',
    stepStrong: 'Balanced structure detected; enable Multi-Factor Authentication (MFA) for stronger account defense.',
    policyTitle: 'Composition Policy',
    passed: 'Passed',
    missing: 'Missing',
    checks: [
      { id: 'len', label: '14+ Characters' },
      { id: 'upper', label: 'Uppercase (A-Z)' },
      { id: 'lower', label: 'Lowercase (a-z)' },
      { id: 'num', label: 'Digit (0-9)' },
      { id: 'sym', label: 'Symbol (!@#$)' },
    ],
    genTitle: 'Password Generator',
    generate: 'Generate',
    copy: 'Copy',
    copied: 'Copied',
    test: 'Test',
    candidatesTitle: 'Suggested Candidates',
    historyTitle: 'Session Test History',
    clearHistory: 'Clear',
    emptyHistory: 'Tested passwords in this session will appear here for quick comparison.',
    levels: [
      { label: 'Very Weak', tag: 'Critical Risk' },
      { label: 'Weak', tag: 'High Risk' },
      { label: 'Fair', tag: 'Moderate Risk' },
      { label: 'Strong', tag: 'Good Defense' },
      { label: 'Very Strong', tag: 'High Defense' },
    ],
    samples: [
      { label: 'Weak (123456)', value: '123456' },
      { label: 'Fair (Pass2025!)', value: 'Pass2025!' },
      { label: 'Very Strong', value: 'S9#mK4$vL8@pQ2!zR7' },
    ],
    passphrases: [
      'Harbor-Lantern-94-Cedar',
      'Cobalt-Signal-73-Marble',
      'Vanguard-Orbit-88-Quartz',
    ],
    meth1Title: '1. Analysis Methodology',
    meth1Body: 'Combines zxcvbn pattern and dictionary detection with character-set entropy estimation in bits based on length and character classes.',
    meth2Title: '2. Attack Scenarios',
    meth2Body: 'Estimates crack time across throttled online attempts, fast GPU-accelerated hashing, and slow key-stretching hashes such as Bcrypt.',
    meth3Title: '3. Local Privacy Scope',
    meth3Body: 'All evaluation runs locally in the browser without transmitting passwords externally, complementing MFA and breach-checking controls.',
    footer: 'CipherPulse Security Workbench - Local Password Strength & Entropy Analyzer',
    seconds: 'sec',
    minutes: 'min',
    hours: 'hours',
    days: 'days',
    years: 'years',
    centuries: 'centuries',
  },
  tr: {
    title: 'CipherPulse Guvenlik Calisma Alani',
    badge: 'Akademik Surum',
    subtitle: 'Yerel parola gucu, entropi ve kirilma suresi analiz platformu',
    analyzer: 'Analizci',
    methodology: 'Metodoloji',
    darkMode: 'Koyu',
    lightMode: 'Acik',
    entropyLabel: 'Entropi',
    bits: 'bit',
    chars: 'karakter',
    report: 'Rapor',
    reportTitle: 'CipherPulse Guvenlik Degerlendirme Raporu',
    reportSubtitle: 'Yerel Tarayici Analiz Ozeti (Harici Veri Gonderimi Yoktur)',
    kpiScore: 'GUC PUANI',
    kpiEntropy: 'TAHMINI ENTROPI',
    kpiLength: 'KARAKTER UZUNLUGU',
    kpiChecks: 'POLITIKA KONTROLLERI',
    inspectorTitle: 'Parola Inceleyici',
    awaitingInput: 'Girdi Bekleniyor',
    placeholder: 'Analiz etmek icin bir parola girin...',
    quickPresets: 'Ornekler:',
    rating: 'Seviye',
    unrated: 'Degerlendirilmedi',
    attackVectors: 'Saldiri Vektoru Direnci',
    dictVector: 'Sozluk ve Kalip Saldirilari',
    onlineVector: 'Cevrimici Tahmin Direnci',
    gpuVector: 'GPU Ozet Kirma Direnci',
    dictGood: 'Iyi Direnc',
    dictWeak: 'Kalip Riski',
    onlineGood: 'Guclu Savunma',
    onlineWeak: 'Guclendirilmeli',
    crackTimeTitle: 'Tahmini Kirilma Suresi',
    onlineAttack: 'Cevrimici Saldiri',
    fastHash: 'Hizli Ozet (GPU)',
    slowHash: 'Yavas Ozet (Bcrypt)',
    warningMsg: 'Yaygin kalip veya tahmin edilebilir dizi algilandi; kirilma suresi temel tahminlerden kisa olabilir.',
    simTitle: 'Saldiri Simulasyon Laboratuvari',
    simDict: 'Sozluk + Leet',
    simOnline: 'Cevrimici Hiz Sinirli',
    simGpu: 'GPU Kaba Kuvvet',
    simRateLabel: 'Saldirgan Hizi',
    simGuessesPerSec: 'deneme/sn',
    simEstimatedTime: 'Simule Edilen Kirilma Suresi',
    simNote: 'Simulasyon, secilen tehdit modeline gore anahtar uzayi arama suresini tahmin eder.',
    breachTitle: 'Sizinti ve Karakter Degisimi Riski',
    breachLocalNote: 'Yerel olarak degerlendirilir; parola disari gonderilmez.',
    subCheckLabel: 'Degisim Kontrolu',
    expCheckLabel: 'Kalip Maruziyeti',
    leetDetected: 'Karakter Degisimi (Leet) Kalibi Algilandi',
    leetClean: 'Belirgin Leet Degisimi Yok',
    breachHigh: 'Yuksek Sozluk / Credential Stuffing Riski',
    breachLow: 'Dusuk Yaygin Kalip Maruziyeti',
    compareTitle: 'Parola vs. Parola Cumlesi',
    compareDesc: 'Kisa karmasik parolayi uzun cok kelimeli parola cumlesiyle karsilastirin.',
    usePassphrase: 'Ornek Cumle Test Et',
    tradLabel: 'Kisa Karmasik',
    phraseLabel: 'Uzun Cumle',
    diagTitle: 'Tanilama ve Rehberlik',
    weaknessesLabel: 'Zayifliklar:',
    noInputWeak: 'Henuz parola girilmedi.',
    noWeaknesses: 'Belirgin yapisal zayiflik yok',
    emptySummary: 'Kalip ve entropi analizini baslatmak icin bir parola girin veya hizli ornek secin.',
    weakSummary: 'Sozluk ve kalip tabanli tahminlere acik; daha uzun ve yuksek entropili bir parola kullanin.',
    fairSummary: 'Orta duzey savunma; dayanikliligi artirmak icin uzunlugu ve karakter cesitliligini yukseltsin.',
    strongSummary: 'Tek hesapta kullanildiginda yaygin kaliplara ve tahminlere karsi yuksek direnc saglar.',
    hardeningSteps: 'Guclendirme Adimlari:',
    emptyStep: 'Zayifliklari ve guclendirme adimlarini gormek icin parola girin veya ornek secin.',
    stepLen: (n) => `Uzunlugu ${n} karakterden 16+ karaktere cikarin.`,
    stepCase: 'Buyuk ve kucuk harfleri birlikte kullanin.',
    stepMix: 'Rakam ve ozel semboller ekleyin.',
    stepPattern: 'Yaygin kelimelerden, sozluk ifadelerinden ve ong rulebilir dizilerden kacinin.',
    stepStrong: 'Dengeli yapi tespit edildi; hesap guvenligini artirmak icin Cok Faktorlu Kimlik Dogrulama (MFA) etkinlestirin.',
    policyTitle: 'Olusturma Politikasi',
    passed: 'Uygun',
    missing: 'Eksik',
    checks: [
      { id: 'len', label: '14+ Karakter' },
      { id: 'upper', label: 'Buyuk Harf (A-Z)' },
      { id: 'lower', label: 'Kucuk Harf (a-z)' },
      { id: 'num', label: 'Rakam (0-9)' },
      { id: 'sym', label: 'Sembol (!@#$)' },
    ],
    genTitle: 'Parola Uretici',
    generate: 'Uret',
    copy: 'Kopyala',
    copied: 'Kopyalandi',
    test: 'Test Et',
    candidatesTitle: 'Onerilen Aday Parolalar',
    historyTitle: 'Oturum Test Gecmisi',
    clearHistory: 'Temizle',
    emptyHistory: 'Bu oturumda test edilen parolalar hizli karsilastirma icin burada gorunur.',
    levels: [
      { label: 'Cok Zayif', tag: 'Kritik Risk' },
      { label: 'Zayif', tag: 'Yuksek Risk' },
      { label: 'Orta', tag: 'Orta Risk' },
      { label: 'Guclu', tag: 'Iyi Savunma' },
      { label: 'Cok Guclu', tag: 'Yuksek Savunma' },
    ],
    samples: [
      { label: 'Zayif (123456)', value: '123456' },
      { label: 'Orta (Pass2025!)', value: 'Pass2025!' },
      { label: 'Cok Guclu', value: 'S9#mK4$vL8@pQ2!zR7' },
    ],
    passphrases: [
      'Liman-Fener-94-Sedir',
      'Kobalt-Sinyal-73-Mermer',
      'Oncu-Yorunge-88-Kuvars',
    ],
    meth1Title: '1. Analiz Metodolojisi',
    meth1Body: 'Yaygin kalip ve sozluk tespitini saglayan zxcvbn ile uzunluk ve karakter kumesine dayali bit entropi hesabini birlestirir.',
    meth2Title: '2. Saldiri Senaryolari',
    meth2Body: 'Hiz sinirli cevrimici denemeler, hizli GPU ozet kirma ve Bcrypt gibi yavas anahtar turetmeli algoritmalar icin kirilma surelerini tahmin eder.',
    meth3Title: '3. Yerel Gizlilik Kapsami',
    meth3Body: 'Tum islemler tarayicida yerel olarak calisir; parolalar dis sunuculara gonderilmez ve MFA ile sizinti kontrollerini tamamlar.',
    footer: 'CipherPulse Guvenlik Calisma Alani - Yerel Parola Gucu ve Entropi Analizcisi',
    seconds: 'sn',
    minutes: 'dk',
    hours: 'saat',
    days: 'gun',
    years: 'yil',
    centuries: 'yuzyil',
  },
}

const LEVEL_STYLES = [
  {
    base: 15,
    bar: 'from-rose-500 to-red-400',
    stroke: '#f43f5e',
    text: 'text-rose-400',
    lightText: 'text-rose-600',
    border: 'border-rose-500/35',
    pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    lightPill: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    base: 35,
    bar: 'from-orange-500 to-amber-400',
    stroke: '#f97316',
    text: 'text-orange-400',
    lightText: 'text-orange-600',
    border: 'border-orange-500/35',
    pill: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    lightPill: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  {
    base: 60,
    bar: 'from-amber-400 to-yellow-300',
    stroke: '#eab308',
    text: 'text-amber-300',
    lightText: 'text-amber-600',
    border: 'border-amber-400/35',
    pill: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
    lightPill: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    base: 82,
    bar: 'from-emerald-500 to-teal-400',
    stroke: '#10b981',
    text: 'text-emerald-400',
    lightText: 'text-emerald-600',
    border: 'border-emerald-500/35',
    pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    lightPill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    base: 100,
    bar: 'from-cyan-400 via-teal-300 to-emerald-300',
    stroke: '#2dd4bf',
    text: 'text-teal-300',
    lightText: 'text-teal-700',
    border: 'border-teal-400/35',
    pill: 'bg-teal-500/15 text-teal-200 border-teal-400/30',
    lightPill: 'bg-teal-50 text-teal-700 border-teal-200',
  },
]

function calcEntropy(pwd) {
  if (!pwd) return 0
  let pool = 0
  if (/[a-z]/.test(pwd)) pool += 26
  if (/[A-Z]/.test(pwd)) pool += 26
  if (/\d/.test(pwd)) pool += 10
  if (/[^A-Za-z0-9]/.test(pwd)) pool += 32
  return pool ? Math.round(pwd.length * Math.log2(pool)) : 0
}

function formatDuration(seconds, t) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '-'
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} ${t.seconds}`
  const mins = seconds / 60
  if (mins < 60) return `${Math.round(mins)} ${t.minutes}`
  const hrs = mins / 60
  if (hrs < 24) return `${Math.round(hrs)} ${t.hours}`
  const days = hrs / 24
  if (days < 365) return `${Math.round(days)} ${t.days}`
  const years = days / 365
  if (years < 100) return `${Math.round(years).toLocaleString()} ${t.years}`
  const centuries = years / 100
  return `${Math.round(centuries).toLocaleString()} ${t.centuries}`
}

function genOne(length, seed) {
  const u = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const l = 'abcdefghijklmnopqrstuvwxyz'
  const d = '23456789'
  const sym = '!@#$%&*?'
  const pool = u + l + d + sym

  const clean = (seed || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 4)
  const prefix = clean
    ? clean[0].toUpperCase() + clean.slice(1).toLowerCase() + '#'
    : ''

  const must = [
    u[Math.floor(secureRandom() * u.length)],
    l[Math.floor(secureRandom() * l.length)],
    d[Math.floor(secureRandom() * d.length)],
    sym[Math.floor(secureRandom() * sym.length)],
  ]

  const target = Math.max(12, length)
  const extraCount = Math.max(0, target - prefix.length - must.length)
  const extra = Array.from(
    { length: extraCount },
    () => pool[Math.floor(secureRandom() * pool.length)]
  )
  return (
    prefix +
    [...must, ...extra]
      .sort(() => secureRandom() - 0.5)
      .join('')
  ).slice(0, target)
}

function genThree(len, seed) {
  return [
    genOne(len, seed),
    genOne(Math.min(32, len + 2), seed),
    genOne(Math.min(32, len + 4), seed),
  ]
}

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme)
    return saved === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function loadInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.lang)
    return saved === 'tr' ? 'tr' : 'en'
  } catch {
    return 'en'
  }
}

function loadInitialHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.slice(0, 10) : []
  } catch {
    return []
  }
}

export default function App() {
  const [theme, setTheme] = useState(loadInitialTheme)
  const [lang, setLang] = useState(loadInitialLang)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [genLength, setGenLength] = useState(16)
  const [copiedId, setCopiedId] = useState(null)
  const [tab, setTab] = useState('analyzer')
  const [simMode, setSimMode] = useState('dict')
  const [simRate, setSimRate] = useState(1000000)
  const [suggestions, setSuggestions] = useState(() => genThree(16, ''))
  const [history, setHistory] = useState(loadInitialHistory)

  const isDark = theme === 'dark'
  const t = I18N[lang]

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang)
    } catch {
      // ignore storage errors
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 10)))
    } catch {
      // ignore storage errors
    }
  }, [history])

  const data = useMemo(() => {
    const checkDefs = [
      { id: 'len', ok: password.length >= 14 },
      { id: 'upper', ok: /[A-Z]/.test(password) },
      { id: 'lower', ok: /[a-z]/.test(password) },
      { id: 'num', ok: /\d/.test(password) },
      { id: 'sym', ok: /[^A-Za-z0-9]/.test(password) },
    ]
    const checks = checkDefs.map((def) => {
      const found = t.checks.find((item) => item.id === def.id)
      return { id: def.id, label: found ? found.label : def.id, ok: def.ok }
    })
    const passedCount = checks.filter((c) => c.ok).length

    if (!password) {
      return {
        hasInput: false,
        score: 0,
        style: LEVEL_STYLES[0],
        levelText: t.levels[0],
        percent: 0,
        entropy: 0,
        passedCount: 0,
        checks,
        times: { online: '-', gpu: '-', slow: '-' },
        vectors: [
          { name: t.dictVector, pct: 0, note: t.awaitingInput },
          { name: t.onlineVector, pct: 0, note: t.awaitingInput },
          { name: t.gpuVector, pct: 0, note: t.awaitingInput },
        ],
        steps: [t.emptyStep],
        weaknesses: t.noInputWeak,
        summary: t.emptySummary,
        hasWarning: false,
        hasLeet: false,
        highBreachRisk: false,
        aiAnalysis: analyzeWithAI('', null, lang),
      }
    }

    const res = zxcvbn(password)
    const style = LEVEL_STYLES[res.score] || LEVEL_STYLES[0]
    const levelText = t.levels[res.score] || t.levels[0]
    const bonus =
      res.score >= 2
        ? password.length >= 16
          ? 4
          : password.length >= 14
          ? 2
          : 0
        : 0
    const percent = Math.min(100, style.base + bonus)
    const entropy = calcEntropy(password)

    const times = {
      online: res.crack_times_display.online_no_throttling_10_per_second,
      gpu: res.crack_times_display.offline_fast_hashing_1e10_per_second,
      slow: res.crack_times_display.offline_slow_hashing_1e4_per_second,
    }

    const dictPct = Math.min(100, Math.max(10, res.score * 22 + passedCount * 3))
    const onlinePct = Math.min(
      100,
      Math.max(15, percent - (res.feedback.warning ? 15 : 0))
    )
    const gpuPct = Math.min(100, Math.max(5, Math.round((entropy / 96) * 100)))

    const vectors = [
      {
        name: t.dictVector,
        pct: dictPct,
        note: dictPct >= 70 ? t.dictGood : t.dictWeak,
      },
      {
        name: t.onlineVector,
        pct: onlinePct,
        note: onlinePct >= 75 ? t.onlineGood : t.onlineWeak,
      },
      {
        name: t.gpuVector,
        pct: gpuPct,
        note: `${entropy} ${t.bits}`,
      },
    ]

    const steps = []
    if (password.length < 16) {
      steps.push(t.stepLen(password.length))
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      steps.push(t.stepCase)
    }
    if (!/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      steps.push(t.stepMix)
    }
    if (res.feedback.warning) {
      steps.push(t.stepPattern)
    }
    if (!steps.length) {
      steps.push(t.stepStrong)
    }

    const weakList = []
    if (password.length < 14) weakList.push(t.checks[0].label)
    if (passedCount < 4) weakList.push(t.onlineWeak)
    if (res.feedback.warning) weakList.push(res.feedback.warning)

    const summary =
      res.score <= 1
        ? t.weakSummary
        : res.score === 2
        ? t.fairSummary
        : t.strongSummary

    const matchSeq = Array.isArray(res.match_sequence) ? res.match_sequence : []
    const hasLeet =
      /[a-zA-Z][@3$1!0][a-zA-Z]/.test(password) ||
      matchSeq.some((m) => Boolean(m && m.l33t))
    const highBreachRisk = res.score <= 2 || hasLeet
    const aiAnalysis = analyzeWithAI(password, res, lang)

    return {
      hasInput: true,
      score: res.score,
      style,
      levelText,
      percent,
      entropy,
      passedCount,
      checks,
      times,
      vectors,
      steps,
      weaknesses: weakList.length ? weakList.join(' • ') : t.noWeaknesses,
      summary,
      hasWarning: Boolean(res.feedback.warning),
      hasLeet,
      highBreachRisk,
      aiAnalysis,
    }
  }, [password, t, lang])

  useEffect(() => {
    if (!password || password.length < 3) return
    const timer = setTimeout(() => {
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.value !== password)
        return [
          {
            value: password,
            len: password.length,
            entropy: data.entropy,
            rating: data.levelText.label,
          },
          ...filtered,
        ].slice(0, 10)
      })
    }, 550)
    return () => clearTimeout(timer)
  }, [password, data.entropy, data.levelText.label])

  const simulatedTime = useMemo(() => {
    if (!password) return '-'
    const effectiveEntropy =
      simMode === 'dict'
        ? Math.max(8, data.entropy - (data.hasLeet ? 18 : 10))
        : simMode === 'online'
        ? Math.max(10, data.entropy - 6)
        : data.entropy
    const rate =
      simMode === 'online'
        ? Math.min(simRate, 20)
        : simMode === 'dict'
        ? Math.max(10000, simRate)
        : Math.max(100000000, simRate * 100)
    const combos = Math.pow(2, Math.min(120, effectiveEntropy))
    const avgGuesses = combos / 2
    return formatDuration(avgGuesses / rate, t)
  }, [password, simMode, simRate, data.entropy, data.hasLeet, t])

  const onImprove = () => {
    const next = genOne(genLength, password)
    setPassword(next)
    setShowPassword(true)
    setSuggestions(genThree(genLength, password))
    setCopiedId(null)
  }

  const onCopy = async (val, id) => {
    if (!val) return
    try {
      await navigator.clipboard.writeText(val)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1600)
    } catch {
      setCopiedId(null)
    }
  }

  const radius = 30
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (data.percent / 100) * circumference

  const ui = {
    page: isDark
      ? 'bg-[#040811] text-slate-100 selection:bg-teal-400 selection:text-slate-950'
      : 'bg-slate-100 text-slate-900 selection:bg-teal-600 selection:text-white',
    header: isDark
      ? 'border-slate-800/80 bg-[#080f1d]/90'
      : 'border-slate-200/90 bg-white/95 shadow-sm',
    card: isDark
      ? 'bg-[#0a1222]/95 border-slate-800/90'
      : 'bg-white border-slate-200 shadow-sm',
    inner: isDark
      ? 'bg-[#050a14] border-slate-800/80'
      : 'bg-slate-50 border-slate-200/90',
    title: isDark ? 'text-white' : 'text-slate-900',
    body: isDark ? 'text-slate-200' : 'text-slate-700',
    muted: isDark ? 'text-slate-400' : 'text-slate-500',
    faint: isDark ? 'text-slate-500' : 'text-slate-400',
    input: isDark
      ? 'bg-[#050a14] border-slate-700/90 text-white placeholder:text-slate-500'
      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400',
    track: isDark ? 'bg-slate-900' : 'bg-slate-200',
    neutralPill: isDark
      ? 'bg-slate-800/80 text-slate-300 border-slate-700'
      : 'bg-slate-100 text-slate-600 border-slate-300',
    secondaryBtn: isDark
      ? 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700/80'
      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300',
    footer: isDark
      ? 'border-slate-800/80 bg-[#040811] text-slate-500'
      : 'border-slate-200 bg-white text-slate-500',
  }

  const ratingColorClass = !data.hasInput
    ? ui.body
    : isDark
    ? data.style.text
    : data.style.lightText

  const ratingPillClass = !data.hasInput
    ? ui.neutralPill
    : isDark
    ? data.style.pill
    : data.style.lightPill

  return (
    <div
      className={`min-h-screen ${ui.page} flex flex-col justify-between relative overflow-x-clip transition-colors duration-200`}
    >
      {isDark && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-36 right-1/4 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
          <div className="absolute top-1/3 left-1/6 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/6 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>
      )}

      <div className={`hidden print:block p-4 border-b ${ui.card}`}>
        <h2 className={`text-lg font-bold ${ui.title}`}>{t.reportTitle}</h2>
        <p className={`text-[11px] ${ui.muted} mt-0.5`}>
          {t.reportSubtitle} • {new Date().toLocaleString()}
        </p>
      </div>

      <header
        className={`border-b ${ui.header} backdrop-blur-xl px-4 sm:px-6 py-2.5 sticky top-0 z-30 transition-colors duration-200`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-teal-400 via-cyan-500 to-indigo-600 flex items-center justify-center text-slate-950 shadow-md shadow-teal-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`text-sm sm:text-base font-extrabold tracking-tight ${ui.title}`}>
                  {t.title}
                </h1>
                <span
                  className={`hidden md:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    isDark
                      ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  }`}
                >
                  {t.badge}
                </span>
              </div>
              <p className={`text-[11px] ${ui.muted}`}>{t.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className={`px-2.5 py-1.5 rounded-lg border ${ui.inner} ${ui.body} hover:border-teal-400/60 flex items-center gap-1.5 font-medium transition cursor-pointer`}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.lightMode}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t.darkMode}</span>
                </>
              )}
            </button>

            <div className={`inline-flex rounded-lg ${ui.inner} border p-0.5`}>
              <button
                type="button"
                onClick={() => setTab('analyzer')}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  tab === 'analyzer'
                    ? isDark
                      ? 'bg-teal-500/15 text-teal-300 border border-teal-400/30'
                      : 'bg-teal-600 text-white border border-teal-600'
                    : `${ui.muted} border border-transparent`
                }`}
              >
                {t.analyzer}
              </button>
              <button
                type="button"
                onClick={() => setTab('methodology')}
                className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition cursor-pointer ${
                  tab === 'methodology'
                    ? isDark
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/35'
                      : 'bg-indigo-600 text-white border border-indigo-600'
                    : `${ui.muted} border border-transparent`
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>{t.methodology}</span>
              </button>
            </div>

            <div className={`inline-flex rounded-lg ${ui.inner} border p-0.5`}>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md font-semibold flex items-center gap-1 transition cursor-pointer ${
                  lang === 'en'
                    ? isDark
                      ? 'bg-teal-500/20 text-teal-200 border border-teal-400/35'
                      : 'bg-teal-600 text-white border border-teal-600'
                    : `${ui.muted} border border-transparent`
                }`}
              >
                <Languages className="w-3 h-3" />
                <span>EN</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('tr')}
                className={`px-2 py-1 rounded-md font-semibold transition cursor-pointer ${
                  lang === 'tr'
                    ? isDark
                      ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35'
                      : 'bg-indigo-600 text-white border border-indigo-600'
                    : `${ui.muted} border border-transparent`
                }`}
              >
                <span>TR</span>
              </button>
            </div>

            <div
              className={`hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg ${ui.inner} border ${ui.body} tabular-nums`}
            >
              <Cpu className={`w-3 h-3 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
              <span>
                {t.entropyLabel}: {data.entropy} {t.bits}
              </span>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 transition cursor-pointer ${
                isDark
                  ? 'bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border-indigo-400/30'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              }`}
            >
              <FileText className={`w-3 h-3 ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`} />
              <span>{t.report}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto p-3 sm:p-4 space-y-3 relative z-10">
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div
            className={`rounded-xl ${ui.card} border ${
              isDark ? 'border-teal-500/25' : 'border-teal-500/30'
            } px-3.5 py-2.5 shadow-md`}
          >
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${ui.muted} block`}>
              {t.kpiScore}
            </span>
            <p
              className={`text-lg sm:text-xl font-black mt-0.5 tabular-nums ${
                !data.hasInput
                  ? isDark
                    ? 'text-teal-300'
                    : 'text-teal-700'
                  : isDark
                  ? data.style.text
                  : data.style.lightText
              }`}
            >
              {data.percent}%
            </p>
          </div>

          <div
            className={`rounded-xl ${ui.card} border ${
              isDark ? 'border-teal-500/25' : 'border-teal-500/30'
            } px-3.5 py-2.5 shadow-md`}
          >
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${ui.muted} block`}>
              {t.kpiEntropy}
            </span>
            <p
              className={`text-lg sm:text-xl font-black ${
                isDark ? 'text-teal-300' : 'text-teal-700'
              } mt-0.5 tabular-nums`}
            >
              {data.entropy} {t.bits}
            </p>
          </div>

          <div className={`rounded-xl ${ui.card} border px-3.5 py-2.5 shadow-md`}>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${ui.muted} block`}>
              {t.kpiLength}
            </span>
            <p
              className={`text-lg sm:text-xl font-black ${
                isDark ? 'text-indigo-200' : 'text-indigo-700'
              } mt-0.5 tabular-nums`}
            >
              {password.length} {t.chars}
            </p>
          </div>

          <div className={`rounded-xl ${ui.card} border px-3.5 py-2.5 shadow-md`}>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${ui.muted} block`}>
              {t.kpiChecks}
            </span>
            <p
              className={`text-lg sm:text-xl font-black ${
                isDark ? 'text-emerald-300' : 'text-emerald-700'
              } mt-0.5 tabular-nums`}
            >
              {data.passedCount} / 5
            </p>
          </div>
        </section>

        {tab === 'methodology' ? (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`rounded-2xl ${ui.card} border border-teal-500/25 p-4 space-y-2 shadow-lg`}>
              <h2 className={`text-sm font-bold ${isDark ? 'text-teal-200' : 'text-teal-700'}`}>
                {t.meth1Title}
              </h2>
              <p className={`text-xs ${ui.body} leading-relaxed`}>{t.meth1Body}</p>
            </div>
            <div className={`rounded-2xl ${ui.card} border border-indigo-500/25 p-4 space-y-2 shadow-lg`}>
              <h2 className={`text-sm font-bold ${isDark ? 'text-indigo-200' : 'text-indigo-700'}`}>
                {t.meth2Title}
              </h2>
              <p className={`text-xs ${ui.body} leading-relaxed`}>{t.meth2Body}</p>
            </div>
            <div className={`rounded-2xl ${ui.card} border border-cyan-500/25 p-4 space-y-2 shadow-lg`}>
              <h2 className={`text-sm font-bold ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>
                {t.meth3Title}
              </h2>
              <p className={`text-xs ${ui.body} leading-relaxed`}>{t.meth3Body}</p>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            <div className="lg:col-span-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  className={`rounded-2xl ${ui.card} border ${
                    data.hasInput ? data.style.border : ''
                  } p-3.5 space-y-2.5 shadow-lg`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="pwd-input"
                        className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}
                      >
                        <Lock className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                        <span>{t.inspectorTitle}</span>
                      </label>
                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${ratingPillClass}`}
                      >
                        {data.hasInput ? data.levelText.tag : t.awaitingInput}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative h-16 w-16 flex items-center justify-center">
                        <svg className="h-16 w-16 -rotate-90" viewBox="0 0 72 72">
                          <circle
                            cx="36"
                            cy="36"
                            r={radius}
                            fill="transparent"
                            stroke={isDark ? '#1e293b' : '#e2e8f0'}
                            strokeWidth="5.5"
                          />
                          <circle
                            cx="36"
                            cy="36"
                            r={radius}
                            fill="transparent"
                            stroke={data.hasInput ? data.style.stroke : isDark ? '#475569' : '#94a3b8'}
                            strokeWidth="5.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            className="transition-all duration-300"
                          />
                        </svg>
                        <span className={`absolute text-xs font-black ${ui.title} tabular-nums`}>
                          {data.percent}%
                        </span>
                      </div>
                      <div>
                        <span className={`text-[10px] ${ui.muted} block`}>{t.rating}</span>
                        <strong className={`text-xs font-bold ${ratingColorClass}`}>
                          {data.hasInput ? data.levelText.label : t.unrated}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-center">
                    <input
                      id="pwd-input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.placeholder}
                      className={`w-full rounded-xl ${ui.input} border focus:border-teal-400 focus:outline-none pr-9 pl-3 py-2 text-xs font-mono transition`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className={`absolute right-2 ${ui.muted} hover:text-teal-400 p-1 rounded-md transition cursor-pointer`}
                    >
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className={`text-[10px] ${ui.muted}`}>{t.quickPresets}</span>
                    {t.samples.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          setPassword(s.value)
                          setShowPassword(true)
                        }}
                        className={`text-[10px] px-2 py-0.5 rounded-md ${ui.inner} border ${ui.body} hover:border-teal-400/50 transition cursor-pointer`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>

                  <div className={`w-full h-2 rounded-full ${ui.track} overflow-hidden border ${ui.inner}`}>
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${data.style.bar} transition-all duration-300`}
                      style={{ width: `${data.percent}%` }}
                    />
                  </div>
                </div>

                <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2.5 shadow-lg`}>
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <Target className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                    <span>{t.attackVectors}</span>
                  </h2>
                  <div className="space-y-2">
                    {data.vectors.map((v) => (
                      <div
                        key={v.name}
                        className={`rounded-xl ${ui.inner} border p-2 space-y-1`}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={`font-semibold ${ui.body} truncate pr-1`}>
                            {v.name}
                          </span>
                          <span className={`${ui.muted} shrink-0 tabular-nums`}>
                            {v.note} •{' '}
                            <strong className={isDark ? 'text-teal-300' : 'text-teal-700'}>
                              {v.pct}%
                            </strong>
                          </span>
                        </div>
                        <div className={`w-full h-1.5 rounded-full ${ui.track} overflow-hidden`}>
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 transition-all duration-300"
                            style={{ width: `${v.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                  <Activity className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                  <span>{t.crackTimeTitle}</span>
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  <div className={`rounded-xl ${ui.inner} border p-2`}>
                    <span className={`text-[10px] ${ui.muted} block truncate`}>
                      {t.onlineAttack}
                    </span>
                    <p className={`text-[11px] font-bold ${ui.title} mt-0.5`}>
                      {data.times.online}
                    </p>
                  </div>
                  <div className={`rounded-xl ${ui.inner} border p-2`}>
                    <span className={`text-[10px] ${ui.muted} block truncate`}>
                      {t.fastHash}
                    </span>
                    <p
                      className={`text-[11px] font-bold ${
                        isDark ? 'text-teal-200' : 'text-teal-700'
                      } mt-0.5`}
                    >
                      {data.times.gpu}
                    </p>
                  </div>
                  <div className={`rounded-xl ${ui.inner} border p-2`}>
                    <span className={`text-[10px] ${ui.muted} block truncate`}>
                      {t.slowHash}
                    </span>
                    <p
                      className={`text-[11px] font-bold ${
                        isDark ? 'text-indigo-200' : 'text-indigo-700'
                      } mt-0.5`}
                    >
                      {data.times.slow}
                    </p>
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl ${ui.card} border border-indigo-500/25 p-3.5 space-y-2.5 shadow-lg`}>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <Swords className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    <span>{t.simTitle}</span>
                  </h2>
                  <div className={`inline-flex rounded-lg ${ui.inner} border p-0.5 text-[10px]`}>
                    {[
                      { id: 'dict', label: t.simDict },
                      { id: 'online', label: t.simOnline },
                      { id: 'gpu', label: t.simGpu },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSimMode(m.id)}
                        className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                          simMode === m.id
                            ? isDark
                              ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/35'
                              : 'bg-indigo-600 text-white border border-indigo-600'
                            : `${ui.muted} border border-transparent`
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className={`flex items-center justify-between text-[10px] ${ui.muted}`}>
                    <span>{t.simRateLabel}</span>
                    <span
                      className={`font-mono ${
                        isDark ? 'text-teal-300' : 'text-teal-700'
                      } tabular-nums`}
                    >
                      {simRate.toLocaleString()} {t.simGuessesPerSec}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10000}
                    max={50000000}
                    step={10000}
                    value={simRate}
                    onChange={(e) => setSimRate(Number(e.target.value))}
                    className="w-full h-1.5 accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div className={`rounded-xl ${ui.inner} border px-3 py-2 flex items-center justify-between gap-2`}>
                  <div>
                    <span className={`text-[10px] ${ui.muted} block`}>{t.simEstimatedTime}</span>
                    <p
                      className={`text-xs font-black ${
                        isDark ? 'text-teal-300' : 'text-teal-700'
                      } tabular-nums`}
                    >
                      {simulatedTime}
                    </p>
                  </div>
                  <p className={`text-[10px] ${ui.muted} max-w-[190px] text-right leading-tight`}>
                    {t.simNote}
                  </p>
                </div>
              </div>

              <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                <div className="flex items-center justify-between gap-1">
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <DatabaseZap className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                    <span>{t.breachTitle}</span>
                  </h2>
                  <span className={`text-[10px] ${ui.muted}`}>{t.breachLocalNote}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className={`rounded-xl ${ui.inner} border p-2.5`}>
                    <span className={`text-[10px] ${ui.muted} block mb-0.5`}>
                      {t.subCheckLabel}
                    </span>
                    <strong
                      className={
                        !data.hasInput
                          ? ui.body
                          : data.hasLeet
                          ? isDark
                            ? 'text-amber-300'
                            : 'text-amber-700'
                          : isDark
                          ? 'text-emerald-300'
                          : 'text-emerald-700'
                      }
                    >
                      {data.hasInput
                        ? data.hasLeet
                          ? t.leetDetected
                          : t.leetClean
                        : t.awaitingInput}
                    </strong>
                  </div>
                  <div className={`rounded-xl ${ui.inner} border p-2.5`}>
                    <span className={`text-[10px] ${ui.muted} block mb-0.5`}>
                      {t.expCheckLabel}
                    </span>
                    <strong
                      className={
                        !data.hasInput
                          ? ui.body
                          : data.highBreachRisk
                          ? isDark
                            ? 'text-rose-300'
                            : 'text-rose-700'
                          : isDark
                          ? 'text-teal-300'
                          : 'text-teal-700'
                      }
                    >
                      {data.hasInput
                        ? data.highBreachRisk
                          ? t.breachHigh
                          : t.breachLow
                        : t.awaitingInput}
                    </strong>
                  </div>
                </div>
              </div>

              <AiAdvisorCard
                aiAnalysis={data.aiAnalysis}
                isDark={isDark}
                lang={lang}
                ui={ui}
                testLabel={t.test}
                onTestSuggestion={(fix) => {
                  setPassword(fix)
                  setShowPassword(true)
                }}
              />

              {data.hasWarning && (
                <div
                  className={`rounded-xl border p-3 flex items-start gap-2 text-[11px] ${
                    isDark
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{t.warningMsg}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`rounded-2xl ${ui.card} border border-indigo-500/30 p-3.5 space-y-2 shadow-lg`}>
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    <span>{t.diagTitle}</span>
                  </h2>
                  <div className={`space-y-1.5 text-[11px] ${ui.body} leading-snug`}>
                    <div className={`rounded-xl ${ui.inner} border p-2`}>
                      <span className={ui.muted}>{t.weaknessesLabel} </span>
                      <span className={`${ui.title} font-semibold`}>{data.weaknesses}</span>
                    </div>
                    <p>{data.summary}</p>
                    <div className={`rounded-xl ${ui.inner} border border-indigo-500/20 p-2 space-y-1`}>
                      <p
                        className={`text-[10px] font-bold ${
                          isDark ? 'text-indigo-300' : 'text-indigo-700'
                        } flex items-center gap-1`}
                      >
                        <TrendingUp className="w-3 h-3" />
                        <span>{t.hardeningSteps}</span>
                      </p>
                      {data.steps.map((st, i) => (
                        <p key={i} className={`text-[10px] ${ui.body}`}>
                          - {st}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <Layers className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                    <span>{t.policyTitle}</span>
                  </h2>
                  <div className="space-y-1.5">
                    {data.checks.map((c) => (
                      <div
                        key={c.id}
                        className={`flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg ${ui.inner} border`}
                      >
                        <span className={c.ok ? `${ui.body} font-medium` : ui.faint}>
                          {c.label}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            c.ok
                              ? isDark
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : ui.neutralPill
                          }`}
                        >
                          {c.ok ? t.passed : t.missing}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                    <Scale className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                    <span>{t.compareTitle}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      const pick =
                        t.passphrases[Math.floor(SecureRandom() * t.passphrases.length)]
                      setPassword(pick)
                      setShowPassword(true)
                    }}
                    className={`text-[10px] px-2.5 py-0.5 rounded-md border transition cursor-pointer ${
                      isDark
                        ? 'bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border-teal-400/30'
                        : 'bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200'
                    }`}
                  >
                    {t.usePassphrase}
                  </button>
                </div>
                <p className={`text-[10px] ${ui.muted}`}>{t.compareDesc}</p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className={`rounded-xl ${ui.inner} border p-2 space-y-0.5`}>
                    <span className={`text-[10px] ${ui.muted} block`}>{t.tradLabel}</span>
                    <p className={`font-mono ${ui.body} truncate`}>P@ss2025!</p>
                    <span
                      className={`${
                        isDark ? 'text-amber-300' : 'text-amber-700'
                      } font-semibold block tabular-nums`}
                    >
                      {calcEntropy('P@ss2025!')} {t.bits}
                    </span>
                  </div>
                  <div className={`rounded-xl ${ui.inner} border border-teal-500/25 p-2 space-y-0.5`}>
                    <span
                      className={`${
                        isDark ? 'text-teal-300' : 'text-teal-700'
                      } block`}
                    >
                      {t.phraseLabel}
                    </span>
                    <p className={`font-mono ${ui.body} truncate`}>{t.passphrases[0]}</p>
                    <span
                      className={`${
                        isDark ? 'text-emerald-300' : 'text-emerald-700'
                      } font-semibold block tabular-nums`}
                    >
                      {calcEntropy(t.passphrases[0])} {t.bits}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                  <div className="flex items-center justify-between">
                    <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                      <Sliders className={`w-3.5 h-3.5 ${isDark ? 'text-teal-400' : 'text-teal-600'}`} />
                      <span>{t.genTitle}</span>
                    </h2>
                    <span
                      className={`text-[11px] font-bold ${
                        isDark ? 'text-teal-300' : 'text-teal-700'
                      } tabular-nums`}
                    >
                      {genLength} {t.chars}
                    </span>
                  </div>

                  <input
                    type="range"
                    min={12}
                    max={32}
                    value={genLength}
                    onChange={(e) => {
                      const n = Number(e.target.value)
                      setGenLength(n)
                      setSuggestions(genThree(n, password))
                    }}
                    className="w-full h-1.5 accent-teal-500 cursor-pointer"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={onImprove}
                      className="rounded-lg bg-gradient-to-r from-teal-400 via-cyan-400 to-indigo-400 hover:brightness-105 text-slate-950 font-bold text-[11px] py-1.5 px-2 flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{t.generate}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopy(password, 'main')}
                      disabled={!password}
                      className={`rounded-lg disabled:opacity-40 text-[11px] py-1.5 px-2 flex items-center justify-center gap-1.5 border transition cursor-pointer ${ui.secondaryBtn}`}
                    >
                      {copiedId === 'main' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === 'main' ? t.copied : t.copy}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-0.5">
                    <p className={`text-[10px] font-semibold ${ui.body} flex items-center gap-1`}>
                      <KeyRound className={`w-3 h-3 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <span>{t.candidatesTitle}</span>
                    </p>
                    {suggestions.map((cand, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between gap-1.5 rounded-lg ${ui.inner} border px-2 py-1`}
                      >
                        <span className={`text-[11px] font-mono ${ui.body} truncate`}>
                          {cand}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setPassword(cand)
                              setShowPassword(true)
                            }}
                            className={`rounded border text-[10px] px-1.5 py-0.5 transition cursor-pointer ${
                              isDark
                                ? 'bg-slate-900 hover:bg-slate-800 text-teal-300 border-slate-800'
                                : 'bg-white hover:bg-slate-100 text-teal-700 border-slate-300'
                            }`}
                          >
                            {t.test}
                          </button>
                          <button
                            type="button"
                            onClick={() => onCopy(cand, `s-${idx}`)}
                            className={`rounded border text-[10px] px-1.5 py-0.5 transition cursor-pointer ${ui.secondaryBtn}`}
                          >
                            {copiedId === `s-${idx}` ? t.copied : t.copy}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`rounded-2xl ${ui.card} border p-3.5 space-y-2 shadow-lg`}>
                  <div className="flex items-center justify-between">
                    <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                      <History className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                      <span>{t.historyTitle}</span>
                    </h2>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setHistory([])}
                        className={`text-[10px] ${ui.muted} hover:text-rose-500 flex items-center gap-1 transition cursor-pointer`}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{t.clearHistory}</span>
                      </button>
                    )}
                  </div>

                  {history.length === 0 ? (
                    <p className={`text-[11px] ${ui.faint}`}>{t.emptyHistory}</p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                      {history.map((item, idx) => (
                        <button
                          key={`${item.value}-${idx}`}
                          type="button"
                          onClick={() => {
                            setPassword(item.value)
                            setShowPassword(true)
                          }}
                          className={`w-full text-left flex items-center justify-between gap-2 rounded-lg ${ui.inner} border px-2.5 py-1.5 text-[11px] transition cursor-pointer`}
                        >
                          <span className={`font-mono ${ui.body} truncate`}>
                            {item.value}
                          </span>
                          <span className={`text-[10px] ${ui.muted} shrink-0 tabular-nums`}>
                            {item.entropy} {t.bits} •{' '}
                            <strong className={isDark ? 'text-teal-300' : 'text-teal-700'}>
                              {item.rating}
                            </strong>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer
        className={`border-t ${ui.footer} py-2.5 text-center text-[11px] relative z-10 transition-colors duration-200`}
      >
        {t.footer}
      </footer>
    </div>
  )
}