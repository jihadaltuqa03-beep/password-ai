import React, { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'

export default function GeminiAdvisor({ kind, context, lang, ui, onApply, onReset }) {
  const tr = lang === 'tr'
  const [state,setState] = useState({})
  const request = useRef(null)
  useEffect(() => () => request.current?.abort(), [])
  const errors = tr ? {
    not_configured:'Yapay zekâ hizmeti için API anahtarı henüz ayarlanmadı.',
    rate_limit:'İstek sınırına ulaşıldı. Daha sonra tekrar deneyin.',
    access:'API anahtarını ve model erişimini kontrol edin.',
    offline:'Yapay zekâ hizmeti geçici olarak kullanılamıyor.',
    unavailable:'Yanıt alınamadı veya doğrulanamadı.',
    invalid_context:'Analiz verileri geçersiz.',
  } : {
    not_configured:'AI service API key is not configured.',
    rate_limit:'Request limit reached. Try again later.',
    access:'Check the API key and model access.',
    offline:'AI service temporarily unavailable.',
    unavailable:'No valid response was received.',
    invalid_context:'Invalid analysis data.',
  }
  async function ask() {
    if (state.busy || !context) return
    const controller = new AbortController()
    request.current = controller
    onReset?.()
    setState({busy:true})
    const timer = setTimeout(()=>controller.abort(),30000)
    try {
      const res = await fetch('/api/ai/' + kind, {
        method:'POST', headers:{'Content-Type':'application/json'}, cache:'no-store',
        body: JSON.stringify({lang,context}), signal:controller.signal,
      })
      const json = await res.json()
      setState(res.ok && json.advice ? { result:json } : { error:json.error || 'unavailable' })
    } catch { setState({error:'unavailable'}) }
    finally { clearTimeout(timer) }
  }
  const advice = state.result?.advice
  const optional = kind === 'individual' && context?.score === 100 && context?.checksPassed === 5 && !context?.risks.length
  const compare = kind === 'comparison'
  const chosen = compare && advice?.choice ? context.alternatives[advice.choice-1] : null
  const names = tr ? ['Dengeli','Yüksek güvenlik','Hatırlanabilir parola cümlesi'] : ['Balanced','Higher security','Memorable passphrase']
  const riskLabels = tr ? {low:'Düşük',medium:'Orta',high:'Yüksek',critical:'Kritik'} : {low:'Low',medium:'Medium',high:'High',critical:'Critical'}
  const button = 'rounded-lg text-xs font-semibold px-3 py-2 cursor-pointer disabled:opacity-50 bg-indigo-600 hover:bg-indigo-700 text-white'
  return <section className={(advice ? 'print-advice ' : 'print:hidden ')+'rounded-xl border border-indigo-400/40 p-3 space-y-2 text-xs '+ui.inner}>
    <div className="flex flex-wrap justify-between items-center gap-2">
      <h3 className={'text-sm font-bold '+ui.title}>
        {compare ? (tr?'Yapay Zekâ ile Alternatif Karşılaştırması':'AI · Compare alternatives') : kind === 'batch' ? (tr?'Yapay Zekâ Destekli Toplu Analiz':'AI · Group assessment') : (tr?'Değerlendirme ve öneriler':'Assessment and suggestions')}
      </h3>
      <button type="button" className={button+' print:hidden'} disabled={state.busy || !context} onClick={ask}>
        <Sparkles size={15} aria-hidden="true" className="inline-block mr-1.5 align-text-bottom"/> {state.busy ? (tr?'Değerlendiriliyor…':'Reviewing…') : compare ? (tr?'Yapay Zekâ ile Karşılaştır':'Compare with AI') : (tr?'Yapay Zekâ ile Değerlendir':'Evaluate with AI')}
      </button>
    </div>
    <p className={'print:hidden '+ui.muted}>{compare ? (tr?'Yalnızca dört seçeneğin puanları, uzunlukları, kural sayıları ve risk türleri gönderilir.':'Only four sets of scores, lengths, check counts and risk categories are sent.') : kind === 'batch'
      ? (tr?'İstek üzerine yalnızca tüm geçerli kayıtların istatistikleri harici yapay zekâ hizmetine gönderilir. Dosya ve satırlar paylaşılmaz.':'Only aggregate statistics for the full analysis go to the external AI service on request. No files or rows.')
      : (tr?'İstek üzerine harici yapay zekâ hizmetine yalnızca puan, uzunluk, karşılanan kural sayısı ve risk türleri gönderilir. Parolanız paylaşılmaz.':'On request, the external AI service receives only the score, length, number of checks passed and risk types. Your password stays local.')}</p>
    <div role="status">
      {state.error && <p className={ui.body}>{errors[state.error] || errors.unavailable} {tr?'Yerel analiz kullanılabilir.':'Local analysis remains available.'}</p>}
      {state.error && onApply && <button type="button" className={button+' mt-2 print:hidden'}
        onClick={()=>onApply({balanced:18,extended:28,wordCount:9})}>
        {tr?'Yapay zekâ olmadan cihazımda üret':'Generate locally without AI'}
      </button>}
      {advice && <div className={'space-y-2 leading-relaxed break-words '+ui.body}>
        <strong>{tr?'Risk düzeyi':'Risk level'} · {riskLabels[advice.risk]}</strong>
        <p>{advice.assessment}</p>
        <p><strong>{tr?'Öncelik':'Priority'}</strong> · {advice.priority}</p>
        {compare && <strong>{advice.choice ? (tr?'Önerilen alternatif':'Recommended alternative')+' #'+advice.choice : tr?'Belirgin bir iyileşme yok':'No clear improvement'}</strong>}
        {chosen && <div className={'rounded-lg border p-2 space-y-1 '+ui.card}>
          <strong>{tr?'Mevcut parola':'Original'} → {names[advice.choice-1]}</strong>
          <p>{tr?'Yerel puan':'Local score'} {context.original.score} → {chosen.score} · {tr?'Koşullar':'Checks'} {context.original.checksPassed}/5 → {chosen.checksPassed}/5 · {tr?'Risk türleri':'Risk types'} {context.original.risks.length} → {chosen.risks.length}</p>
        </div>}
        <ol className="list-decimal pl-5">{advice.actions.map((action,i)=><li key={i}>{action}</li>)}</ol>
        {onApply && <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-3">
            {advice.reasons.map((reason,i)=><div key={i} className={'rounded-lg border p-3 '+ui.card}>
              <strong className="block">{names[i]}</strong>
              <span className="block mb-1 font-semibold">{[advice.balanced,advice.extended,advice.wordCount][i]} {i===2 ? (tr?'kelime':'words') : (tr?'karakter':'characters')}</span>
              <p>{reason}</p>
            </div>)}
          </div>
          <button className={button+' print:hidden'} type="button" onClick={()=>onApply(advice)}>
            {optional ? (tr?'İsteğe bağlı alternatifler oluştur':'Generate optional alternatives') : (tr?'Akıllı Alternatifler Oluştur':'Generate smart alternatives')}
          </button>
        </div>}
        <p className={ui.muted}>{tr?'Yapay zekâ önerileri hata içerebilir.':'AI advice can be inaccurate.'}</p>
      </div>}
    </div>
  </section>
}
