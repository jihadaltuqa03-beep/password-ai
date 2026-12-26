import GeminiAdvisor from './GeminiAdvisor.jsx'
import React, { useState, useEffect } from 'react'
import { KeyRound } from 'lucide-react'
import zxcvbn from 'zxcvbn'
import { generateBatch, makeAlternatives, groups } from '../utils/generator.js'
import { strength, policy } from '../analysis/policy.js'
import { analyzePatterns } from '../analysis/patterns.js'

function evaluate(value) {
  const result = zxcvbn(value)
  const analysis = analyzePatterns(value, result)
  return {
    risks: analysis.riskCodes,
    value,
    score: strength(result.score, value.length),
    risk: analysis.riskLevel,
    passed: Object.values(policy(value)).filter(Boolean).length,
    seconds: result.crack_times_seconds.online_no_throttling_10_per_second,
  }
}

function summary(row) {
  return {score:row.score,length:row.value.length,checksPassed:row.passed,risks:row.risks}
}

export default function Generator({ ui, lang, t, original, context, onSelect, formatDuration }) {
  const standalone = original === undefined
  const tr = lang === 'tr'
  const baseline = React.useMemo(() => original ? evaluate(original) : null, [original])
  const [length, setLength] = useState(16)
  const [generation, setGeneration] = useState(0)
  const [count, setCount] = useState(3)
  const [selected, setSelected] = useState(Object.keys(groups))
  const [rows, setRows] = useState([])
  const [notice, setNotice] = useState(null)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2200)
    return () => clearTimeout(timer)
  }, [notice])
  const labels = tr ? ['Büyük harf', 'Küçük harf', 'Rakam', 'Sembol'] : ['Uppercase', 'Lowercase', 'Digits', 'Symbols']
  const risks = tr ? { low: 'Düşük', medium: 'Orta', high: 'Yüksek', critical: 'Kritik' } : {}
  const ready = selected.length > 0
  const btn = 'rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ' + ui.secondaryBtn
  function clear() {
    setRows([])
    setNotice(null)
  }
  function generate() {
    if (!ready) return
    const values = generateBatch(length, count, selected)
    setGeneration(n=>n+1)
    setRows(values.map(evaluate))
    setNotice(null)
  }
  async function copy(value, index) {
    try {
      await navigator.clipboard.writeText(value)
      setNotice({ index, text: t.copied })
    } catch {
      setNotice({ index, text: tr ? 'Kopyalanamadı. Elle kopyalayın.' : 'Copy failed. Copy manually.' })
    }
  }
  function metrics(row) {
    return <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums">
      <strong>{row.score}/100</strong>
      <span>{row.value.length} {t.chars}</span>
      <span>Risk · {risks[row.risk] || row.risk}</span>
      <span>{tr ? 'Politika' : 'Policy'} · {row.passed}/5</span>
      <span>{formatDuration(row.seconds, t)}</span>
    </div>
  }
  return <section className={'rounded-2xl border p-3.5 space-y-3 shadow-lg ' + (standalone ? 'print:hidden ' : 'print-alternatives ') + ui.card + ' ' + ui.body}>
    <h2 className={'flex gap-2 items-center font-bold text-sm ' + ui.title}>
      <KeyRound size={16} className="text-teal-500"/>
      {standalone ? t.genTitle : tr ? 'Yapay Zekâ Destekli Parola İyileştirme' : 'AI-assisted password improvement'}
    </h2>
    {standalone && <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-4 text-xs">
      <label className="flex-1 min-w-36 space-y-2">
        <span>{tr?'Uzunluk':'Length'} · <strong>{length}</strong></span>
        <input aria-label={tr ? 'Uzunluk' : 'Length'} className="block w-full accent-teal-500" type="range" min={8} max={64} value={length}
          onChange={e => { setLength(Number(e.target.value)); clear() }}/>
      </label>
      {standalone && <label>{tr ? 'Adet' : 'Count'} <select className={btn} value={count} onChange={e => { setCount(Number(e.target.value)); clear() }}>
        {Array.from({length: 10}, (_, i) => <option key={i} value={i+1}>{i+1}</option>)}
      </select></label>}
    </div>
    {standalone && <fieldset className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2 text-xs">
      <legend className="mb-2">{tr ? 'Karakter türleri' : 'Character types'}</legend>
      {Object.keys(groups).map((key,i) => <label key={key} className={'flex items-center gap-2 p-2 rounded-lg border ' + ui.inner}>
        <input type="checkbox" className="accent-teal-500" checked={selected.includes(key)} onChange={e => {
          setSelected(e.target.checked ? [...selected,key] : selected.filter(k => k !== key))
          clear()
        }}/>{labels[i]}
      </label>)}
    </fieldset>}
    {!ready && <p className="text-xs" role="status">{standalone ? (tr ? 'En az bir tür seçin.' : 'Select at least one type.') : (tr ? 'Önce geçerli bir parola girin.' : 'Enter a valid password first.')}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" disabled={!ready} onClick={generate} className="bg-teal-400 text-slate-950 rounded-lg px-4 py-2 font-bold text-xs cursor-pointer disabled:opacity-40">
        {t.generate}
      </button>
      {rows.length > 0 && <button type="button" className={btn} onClick={clear}>{tr ? 'Temizle' : 'Clear'}</button>}
    </div>
    </div>}
    {notice && <p role="status" className="text-xs">{notice.index >= 0 && '#' + (notice.index+1) + ' · '}{notice.text}</p>}
    {!standalone && <GeminiAdvisor key={lang} kind="individual" context={context} lang={lang} ui={ui}
      onReset={clear} onApply={plan => {
        setGeneration(n=>n+1)
        setRows(makeAlternatives(plan, lang).map(evaluate))
        setNotice(null)
      }}/>}
    {rows.length > 0 && <>
      {!standalone && <button className={btn} onClick={clear}>{tr?'Alternatifleri temizle':'Clear alternatives'}</button>}
      <p className={'text-xs ' + ui.muted}>{tr ? 'Teorik tahmin · saniyede 10 çevrimiçi deneme' : 'Estimated time · 10 online guesses per second'}</p>
      {!standalone && original && <div className="space-y-1"><strong className="text-xs">{tr ? 'Mevcut parola' : 'Original'}</strong>{metrics(baseline)}</div>}
      <div className={standalone ? 'grid gap-2 max-h-80 overflow-auto' : 'grid gap-3 md:grid-cols-3'}>
      {rows.map((row,i) => <article key={i} className={'rounded-xl border p-3 space-y-2 ' + ui.inner}>
        <strong className="text-xs">#{i+1} {standalone ? (tr?'Seçenek':'Option') : (tr?['Dengeli','Yüksek güvenlik','Hatırlanabilir parola cümlesi']:['Balanced','Higher security','Memorable passphrase'])[i]}</strong>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <code className="flex-1 min-w-28 break-all text-sm select-all">{row.value}</code>
          <button type="button" className={btn} onClick={() => copy(row.value,i)}>{t.copy}</button>
          <button type="button" className={btn} onClick={() => { clear(); onSelect(row.value) }}>{tr ? 'Analiz et' : 'Analyze'}</button>
        </div>
        {metrics(row)}
        {baseline && <p className={'text-xs '+ui.muted}>
          {tr?'Yerel puan farkı':'Local score change'} · {row.score > baseline.score ? '+' : ''}{row.score-baseline.score}
          {' · '}{tr?'Risk türleri':'Risk types'} {baseline.risks.length} → {row.risks.length}
        </p>}
      </article>)}
      </div>
      {!standalone && <GeminiAdvisor key={lang+generation} kind="comparison" lang={lang} ui={ui}
        context={{original:summary(baseline),alternatives:rows.map(summary)}}/>}
    </>}
  </section>
}
