import HowItWorks from './components/HowItWorks.jsx'
import Batch from './components/Batch.jsx'
import LegacyHistory from './components/LegacyHistory.jsx'
import Breach from './components/Breach.jsx'
import { durationLabel } from './utils/duration.js'
import ServerStatus from './components/ServerStatus.jsx'
import React, { useEffect, useMemo, useState } from 'react'
import zxcvbn from 'zxcvbn'
import { analyzePatterns } from './analysis/patterns.js'
import { policy, supported, strength, calcEntropy } from './analysis/policy.js'
import { randomIndex } from './utils/generator.js'
import Generator from './components/Generator.jsx'
import PatternAdvisor from './components/PatternAdvisor.jsx'
import {
  ShieldCheck,
  Lock,
  FileText,
  Activity,
  AlertTriangle,
  Layers,
  Cpu,
  Eye,
  EyeOff,
  Target,
  Languages,
  Swords,
  Scale,
  DatabaseZap,
  Sun,
  Moon,
} from 'lucide-react'

const STORAGE_KEYS = {
  theme: 'cipherpulse_theme_v1',
  lang: 'cipherpulse_lang_v1',
}

const I18N = {
  en: {
    title: 'CipherPulse Security Workbench',
    badge: 'Academic Edition',
    subtitle: 'Local password strength, entropy, and crack-time intelligence platform',
    analyzer: 'Analyzer',
    darkMode: 'Dark',
    lightMode: 'Light',
    entropyLabel: 'Entropy',
    bits: 'bits',
    chars: 'chars',
    report: 'Report',
    reportTitle: 'CipherPulse Security Assessment Report',
    reportSubtitle: 'Local analysis · Optional breach check sends a hash prefix',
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
    breachTitle: 'Common patterns and substitutions',
    breachLocalNote: 'Local checks only. Breach checks are separate.',
    subCheckLabel: 'Substitution Check',
    expCheckLabel: 'Pattern Exposure',
    leetDetected: 'Substitution / Leet Pattern Detected',
    leetClean: 'No Obvious Leet Substitution',
    breachHigh: 'Elevated pattern risk',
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
    stepStrong: 'No further change is indicated by the local pattern checks.',
    policyTitle: 'Composition Policy',
    passed: 'Passed',
    missing: 'Missing',
    checks: [
      { id: 'len', label: '8+ Characters' },
      { id: 'upper', label: 'Uppercase' },
      { id: 'lower', label: 'Lowercase' },
      { id: 'num', label: 'Digit (0-9)' },
      { id: 'sym', label: 'Symbol (!@#$)' },
    ],
    genTitle: 'Password Generator',
    generate: 'Generate',
    copy: 'Copy',
    copied: 'Copied',
    test: 'Test',
    candidatesTitle: 'Suggested Candidates',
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
    footer: 'CipherPulse Security Workbench - Local Password Strength & Entropy Analyzer',
    seconds: 'sec',
    minutes: 'min',
    hours: 'hours',
    days: 'days',
    years: 'years',
    centuries: 'centuries',
  },
  tr: {
    title: 'Güvenlik Çalışma Alanı · CipherPulse',
    badge: 'Akademik Sürüm',
    subtitle: 'Parola gücünü, entropiyi ve tahmini kırılma süresini tarayıcınızda inceleyin.',
    analyzer: 'Parola Analizi',
    darkMode: 'Koyu',
    lightMode: 'Açık',
    entropyLabel: 'Entropi',
    bits: 'bit',
    chars: 'karakter',
    report: 'Rapor',
    reportTitle: 'CipherPulse Güvenlik Değerlendirme Raporu',
    reportSubtitle: 'Tarayıcıda yapılan analizin özeti · Parola sunucuya gönderilmez.',
    kpiScore: 'GÜÇ PUANI',
    kpiEntropy: 'TAHMİNİ ENTROPİ',
    kpiLength: 'KARAKTER SAYISI',
    kpiChecks: 'POLİTİKA KONTROLLERİ',
    inspectorTitle: 'Parola İnceleyici',
    awaitingInput: 'Parola bekleniyor',
    placeholder: 'Analiz etmek için bir parola girin…',
    quickPresets: 'Örnekler',
    rating: 'Seviye',
    unrated: 'Değerlendirilmedi',
    attackVectors: 'Saldırılara Karşı Direnç',
    dictVector: 'Sözlük ve Kalıp Saldırıları',
    onlineVector: 'Çevrimiçi Tahminlere Karşı Direnç',
    gpuVector: 'GPU ile Parola Kırmaya Karşı Direnç',
    dictGood: 'İyi Direnç',
    dictWeak: 'Kalıp Riski',
    onlineGood: 'Güçlü Savunma',
    onlineWeak: 'Güçlendirilmeli',
    crackTimeTitle: 'Tahmini Kırılma Süresi',
    onlineAttack: 'Çevrimiçi Saldırı',
    fastHash: 'Hızlı Özetleme (GPU)',
    slowHash: 'Yavaş Özetleme (bcrypt)',
    warningMsg: 'Yaygın bir kalıp veya tahmin edilebilir bir dizi algılandı. Kırılma süresi tahmin edilenden kısa olabilir.',
    simTitle: 'Saldırı Simülasyonu',
    simDict: 'Sözlük ve Karakter Değişimi',
    simOnline: 'Hız Sınırlı Çevrimiçi Deneme',
    simGpu: 'GPU ile Kaba Kuvvet',
    simRateLabel: 'Deneme Hızı',
    simGuessesPerSec: 'deneme/sn',
    simEstimatedTime: 'Simülasyonda Tahmini Kırılma Süresi',
    simNote: 'Simülasyon, seçilen senaryoya göre olası kombinasyonların denenme süresini tahmin eder.',
    breachTitle: 'Yaygın Kalıplar ve Karakter Değişimi',
    breachLocalNote: 'Yalnızca yerel kalıplar incelenir. Sızıntı kontrolü ayrıdır.',
    subCheckLabel: 'Karakter Değişimi',
    expCheckLabel: 'Kalıp Riski',
    leetDetected: 'Karakter değişimi algılandı',
    leetClean: 'Belirgin bir karakter değişimi yok',
    breachHigh: 'Yaygın kalıp riski yüksek',
    breachLow: 'Yaygın kalıp riski düşük',
    compareTitle: 'Parola ve Parola Cümlesi',
    compareDesc: 'Kısa ve karmaşık bir parolayı birden çok kelimeden oluşan uzun bir parola cümlesiyle karşılaştırın.',
    usePassphrase: 'Örnek Cümleyi Dene',
    tradLabel: 'Kısa ve Karmaşık Parola',
    phraseLabel: 'Uzun Parola Cümlesi',
    diagTitle: 'Değerlendirme ve Öneriler',
    weaknessesLabel: 'Zayıflıklar',
    noInputWeak: 'Henüz parola girilmedi.',
    noWeaknesses: 'Belirgin bir yapısal zayıflık bulunamadı.',
    emptySummary: 'Analizi başlatmak için bir parola girin veya örnek seçin.',
    weakSummary: 'Bu parola kolay tahmin edilebilir. Daha uzun ve rastgele bir parola seçin.',
    fairSummary: 'Parolanız orta güçte. Daha uzun bir parola seçin ve farklı karakter türleri kullanın.',
    strongSummary: 'Parolanız tahminlere karşı yüksek direnç gösteriyor. Her hesap için farklı bir parola kullanın.',
    hardeningSteps: 'Güçlendirme Adımları',
    emptyStep: 'Önerileri görmek için bir parola girin veya örnek seçin.',
    stepLen: (n) => `Uzunluğu ${n} karakterden en az 16 karaktere çıkarın.`,
    stepCase: 'Büyük ve küçük harfleri birlikte kullanın.',
    stepMix: 'Rakam ve özel karakter ekleyin.',
    stepPattern: 'Yaygın kelimelerden ve öngörülebilir dizilerden kaçının.',
    stepStrong: 'Yerel örüntü kontrollerine göre ek bir değişiklik gerekmiyor.',
    policyTitle: 'Parola Oluşturma Kuralları',
    passed: 'Uygun',
    missing: 'Eksik',
    checks: [
      { id: 'len', label: '8+ Karakter' },
      { id: 'upper', label: 'Büyük Harf' },
      { id: 'lower', label: 'Küçük Harf' },
      { id: 'num', label: 'Rakam (0-9)' },
      { id: 'sym', label: 'Sembol (!@#$)' },
    ],
    genTitle: 'Parola Üretici',
    generate: 'Üret',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    test: 'Test Et',
    candidatesTitle: 'Önerilen Parolalar',
    levels: [
      { label: 'Çok Zayıf', tag: 'Kritik Risk' },
      { label: 'Zayıf', tag: 'Yüksek Risk' },
      { label: 'Orta', tag: 'Orta Risk' },
      { label: 'Güçlü', tag: 'İyi Savunma' },
      { label: 'Çok Güçlü', tag: 'Yüksek Savunma' },
    ],
    samples: [
      { label: 'Zayıf (123456)', value: '123456' },
      { label: 'Orta (Pass2025!)', value: 'Pass2025!' },
      { label: 'Çok Güçlü', value: 'S9#mK4$vL8@pQ2!zR7' },
    ],
    passphrases: [
      'Liman-Fener-94-Sedir',
      'Kobalt-Sinyal-73-Mermer',
      'Öncü-Yörünge-88-Kuvars',
    ],
    footer: 'CipherPulse · Parola Gücü ve Entropi Analizi',
    seconds: 'sn',
    minutes: 'dk',
    hours: 'saat',
    days: 'gün',
    years: 'yıl',
    centuries: 'yüzyıl',
  },
}

const LEVEL_STYLES = [
  {
    bar: 'from-rose-500 to-red-400',
    stroke: '#f43f5e',
    text: 'text-rose-400',
    lightText: 'text-rose-600',
    border: 'border-rose-500/35',
    pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    lightPill: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  {
    bar: 'from-orange-500 to-amber-400',
    stroke: '#f97316',
    text: 'text-orange-400',
    lightText: 'text-orange-600',
    border: 'border-orange-500/35',
    pill: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    lightPill: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  {
    bar: 'from-amber-400 to-yellow-300',
    stroke: '#eab308',
    text: 'text-amber-300',
    lightText: 'text-amber-600',
    border: 'border-amber-400/35',
    pill: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
    lightPill: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    bar: 'from-emerald-500 to-teal-400',
    stroke: '#10b981',
    text: 'text-emerald-400',
    lightText: 'text-emerald-600',
    border: 'border-emerald-500/35',
    pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    lightPill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    bar: 'from-cyan-400 via-teal-300 to-emerald-300',
    stroke: '#2dd4bf',
    text: 'text-teal-300',
    lightText: 'text-teal-700',
    border: 'border-teal-400/35',
    pill: 'bg-teal-500/15 text-teal-200 border-teal-400/30',
    lightPill: 'bg-teal-50 text-teal-700 border-teal-200',
  },
]

function formatDuration(seconds, t) {
  return durationLabel(seconds, t === I18N.tr ? 'tr' : 'en')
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
    return saved === 'en' ? 'en' : 'tr'
  } catch {
    return 'tr'
  }
}

export default function App() {
  const printTime = React.useRef(null)
  useEffect(() => {
    const stamp = () => {
      if (printTime.current) printTime.current.textContent = new Date().toLocaleString(document.documentElement.lang)
    }
    window.addEventListener('beforeprint', stamp)
    return () => window.removeEventListener('beforeprint', stamp)
  }, [])

  const [theme, setTheme] = useState(loadInitialTheme)
  const [lang, setLang] = useState(loadInitialLang)
  const [input, setInput] = useState('')
  const [batch, setBatch] = useState(false)
  const [revision, setRevision] = useState(0)
  function setPassword(value) {
    setInput(value)
    setRevision(n => n + 1)
  }
  const invalid = input.length > 128 || !supported(input)
  const password = invalid ? '' : input
  const [showPassword, setShowPassword] = useState(false)
  const [simMode, setSimMode] = useState('dict')
  const [simRate, setSimRate] = useState(1000000)

  const isDark = theme === 'dark'
  const t = I18N[lang]
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.title
  }, [lang, t])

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

  const data = useMemo(() => {
    const flags = policy(password)
    const checkDefs = Object.entries(flags).map(([id, ok]) => ({ id, ok }))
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
        patternAnalysis: analyzePatterns('', null, lang),
      }
    }

    const res = zxcvbn(password)
    const style = LEVEL_STYLES[res.score] || LEVEL_STYLES[0]
    const levelText = t.levels[res.score] || t.levels[0]
    const percent = strength(res.score, password.length)
    const entropy = calcEntropy(password)

    const times = {
      online: formatDuration(res.crack_times_seconds.online_no_throttling_10_per_second, t),
      gpu: formatDuration(res.crack_times_seconds.offline_fast_hashing_1e10_per_second, t),
      slow: formatDuration(res.crack_times_seconds.offline_slow_hashing_1e4_per_second, t),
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

    const patternAnalysis = analyzePatterns(password, res, lang)
    const steps = patternAnalysis.smartFixes.filter((_, i) => i < patternAnalysis.detectedSignals.length)
    if (res.feedback.warning && !steps.length) steps.push(t.stepPattern)
    if (password.length >= 12 && password.length < 16) steps.push(t.stepLen(password.length))
    if (!steps.length) steps.push(t.stepStrong)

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
      summary,
      hasWarning: Boolean(res.feedback.warning),
      hasLeet,
      highBreachRisk,
      patternAnalysis,
    }
  }, [password, t, lang])

  const simulatedTime = useMemo(() => {
    if (!password) return '-'
    const effectiveEntropy =
      simMode === 'dict'
        ? Math.max(8, data.entropy - (data.hasLeet ? 18 : 10))
        : simMode === 'online'
        ? Math.max(10, data.entropy - 6)
        : data.entropy
    const rate = simRate
    const combos = Math.pow(2, Math.min(120, effectiveEntropy))
    const avgGuesses = combos / 2
    return formatDuration(avgGuesses / rate, t)
  }, [password, simMode, simRate, data.entropy, data.hasLeet, t])

  const selectGenerated = (value) => {
    setPassword(value)
    setShowPassword(false)
    requestAnimationFrame(() => {
      const field = document.getElementById('pwd-input')
      field?.focus({ preventScroll: true })
      field?.scrollIntoView({ block: 'center' })
    })
  }
  const generatorProps = { t, lang, formatDuration, onSelect: selectGenerated }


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
        <div className="print:hidden pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-36 right-1/4 h-96 w-96 rounded-full bg-teal-500/10 blur-3xl" />
          <div className="absolute top-1/3 left-1/6 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/6 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>
      )}

      <div className={`hidden print:block p-4 border-b ${ui.card}`}>
        <h2 className={`text-lg font-bold ${ui.title}`}>{t.reportTitle} · {batch ? (lang === 'tr' ? 'Toplu Analiz' : 'Batch analysis') : (lang === 'tr' ? 'Bireysel Analiz' : 'Individual analysis')}</h2>
        <p className={`text-[11px] ${ui.muted} mt-0.5`}>
          {t.reportSubtitle} • <time ref={printTime} />
        </p>
      </div>

      <header
        className={`border-b ${ui.header} backdrop-blur-xl px-4 sm:px-6 py-2.5 lg:sticky top-0 z-30 transition-colors duration-200`}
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
        <LegacyHistory ui={ui} lang={lang} />
        <nav className="flex gap-2 print:hidden">
          {[lang === 'tr' ? 'Bireysel Analiz' : 'Individual analysis', lang === 'tr' ? 'Toplu Analiz' : 'Batch analysis'].map((text,i) =>
            <button key={i} aria-pressed={batch === Boolean(i)} type="button" onClick={() => setBatch(Boolean(i))}
              className={'rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ' + (batch === Boolean(i) ? 'bg-teal-400 text-slate-950' : ui.secondaryBtn)}>{text}</button>)}
        </nav>
        <div hidden={!batch}><Batch lang={lang} ui={ui} t={t} /></div>
        <div hidden={batch} className="space-y-3">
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
                      id="pwd-input" style={{ scrollMarginTop: 130 }}
                      type={showPassword ? 'text' : 'password'}
                      value={input}
                      autoComplete="off" spellCheck={false}
                      aria-invalid={invalid}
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
                  {input.length > 128 && <p role="alert" className="text-xs text-rose-500">{lang === 'tr' ? 'En fazla 128 karakter girin.' : 'Use up to 128 characters.'}</p>}
                  {invalid && input.length <= 128 && <p role="alert" className="text-xs text-rose-500">{lang === 'tr' ? 'Yalnızca Türkçe ve İngilizce harfler, rakamlar ve ASCII noktalama işaretleri kullanılabilir. Boşluk kullanmayın.' : 'Use Turkish or English letters, digits and ASCII punctuation only. No spaces.'}</p>}
                  <div className="print:hidden flex flex-wrap items-center gap-1">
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
                <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
                  <Activity className={`w-3.5 h-3.5 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`} />
                  <span>{t.crackTimeTitle}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                <p className={ui.muted + ' text-xs leading-relaxed'}>
                  {lang === 'tr' ? 'Bu süreler senaryoya göre değişen teorik tahminlerdir. 100 yıl ve üzeri tek grupta gösterilir. Bu bir güvenlik garantisi değildir.' : 'Estimates depend on the scenario. Times of 100 years or more are grouped together. No duration guarantees security.'}
                </p>
              </div>


              <Breach key={revision} password={password} ui={ui} lang={lang} />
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
              <PatternAdvisor
                patternAnalysis={data.patternAnalysis}
                isDark={isDark} steps={data.steps} summary={data.summary}
                lang={lang}
                ui={ui}
              />
              <Generator ui={ui} {...generatorProps} />
            </div>
          </section>

          {password && (
            <Generator key={lang+revision} ui={ui} original={password}
              context={{score:data.percent, length:password.length, checksPassed:data.passedCount, risks:data.patternAnalysis.riskCodes}} {...generatorProps} />
          )}

              <details className={ui.card + ' rounded-2xl border p-3.5 space-y-3'}>
                <summary className={ui.title + ' cursor-pointer text-sm font-semibold'}>{lang === 'tr' ? 'Gelişmiş analiz ve simülasyon' : 'Advanced analysis and simulation'}</summary>
                <p className={ui.muted + ' text-xs'}>{lang === 'tr' ? 'Bu simülasyon entropiye dayalı ayrı bir model kullanır. Sonuçlar yukarıdaki tahminlerden farklı olabilir.' : 'This simulation uses a separate entropy model. Its results can differ from the estimates above.'}</p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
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
                        onClick={() => { setSimMode(m.id); setSimRate({ online: 10, dict: 1000000, gpu: 1000000000 }[m.id]) }}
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
                      {simRate.toLocaleString(lang)} {t.simGuessesPerSec}
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label={t.simRateLabel}
                    min={simMode === 'online' ? 1 : simMode === 'gpu' ? 100000000 : 10000}
                    max={simMode === 'online' ? 20 : simMode === 'gpu' ? 5000000000 : 50000000}
                    step={simMode === 'online' ? 1 : simMode === 'gpu' ? 100000000 : 10000}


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
                    {(lang === 'tr' ? {
                      dict: 'Yaygın kalıpların tahmin edilebilirliğini temsil eden basitleştirilmiş model. Gerçek sözlük taranmaz.',
                      online: 'Giriş sayısı sınırlı bir çevrimiçi hizmeti temsil eder.',
                      gpu: 'Çevrimdışı denemeler için varsayımsal model. Donanım ölçümü değildir.'
                    } : {
                      dict: 'Simplified pattern model. No dictionary search runs.',
                      online: 'Models a service with limited sign-in attempts.',
                      gpu: 'Hypothetical offline model, not a hardware benchmark.'
                    })[simMode]}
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
                        t.passphrases[randomIndex(t.passphrases.length)]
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
                </div>
              </details>

          <HowItWorks lang={lang} ui={ui} />
        </div>
      </main>

      <footer
        className={`border-t ${ui.footer} py-2.5 text-center text-[11px] relative z-10 transition-colors duration-200`}
      >
        {t.footer} <ServerStatus lang={lang} />
      </footer>
    </div>
  )
}