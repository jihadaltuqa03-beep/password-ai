import GeminiAdvisor from './GeminiAdvisor.jsx'
import React, { useEffect, useRef, useState } from 'react'
import { detectColumns, parseCsv, maxBytes, maxRows, summarize, report } from '../analysis/batch.js'
import sampleUrl from '../../../datasets/demo.csv?url'

function save(text) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
  link.download = 'cipherpulse-report.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export default function Batch({ lang, ui, t }) {
  const tr = lang === 'tr'
  const l = tr ? {
    headers: ['Sıra','Puan','Düzey / Hata','Politika','Tekrar','Riskler','Sızıntı'],
    yes:'Evet', no:'Hayır', unchecked:'Kontrol edilmedi', empty:'Boş satır', long:'128 karakterden uzun',
    invalid:'Geçersiz karakter', common:'Yaygın kelime', keyboard:'Klavye dizisi', sequence:'Ardışık dizi',
    repeat:'Tekrar', year:'Yıl', short:'Kısa', diversity:'Düşük çeşitlilik',
    csv:'UTF-8 biçiminde, sütun sayısı tutarlı bir CSV seçin.', limit:'1–5.000 satır ve en fazla 2 MB kullanın.',
    failed:'Analiz tamamlanamadı.', cancel:'Analiz iptal edildi.',
  } : {
    headers: ['Row','Score','Level / Error','Policy','Duplicate','Risks','Breach'],
    yes:'Yes', no:'No', unchecked:'Not checked', empty:'Empty row', long:'Over 128 characters',
    invalid:'Unsupported character', common:'Common word', keyboard:'Keyboard', sequence:'Sequence',
    repeat:'Repetition', year:'Year', short:'Short', diversity:'Low variety',
    csv:'Select a UTF-8 CSV with consistent columns.', limit:'Use 1–5,000 rows, up to 2 MB.',
    failed:'Analysis failed.', cancel:'Analysis cancelled.',
  }
  l.levels = t.levels.map(item => item.label)
  const worker = useRef(null)
  const file = useRef(null)
  const [matrix, setMatrix] = useState(null)
  const [demo, setDemo] = useState(false)
  const [header, setHeader] = useState(true)
  const [column, setColumn] = useState(0)
  const [manual, setManual] = useState('')
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(false)
  useEffect(() => () => worker.current?.terminate(), [])
  function reset() {
    setRows([]); setFilter('all'); setQuery(''); setPage(0); setError(''); setProgress(0)
  }
  function clear() {
    reset(); setManual(''); setMatrix(null); setColumn(0); setHeader(true)
    file.current.value = ''
  }
  async function load(source) {
    clear()
    setLoading(true)
    try {
      if (source && source.size > maxBytes) throw Error('limit')
      const text = source ? await source.text() : await (await fetch(sampleUrl)).text()
      const data = parseCsv(text)
      const layout = source ? detectColumns(data) : { header:true, column:1 }
      setDemo(!source)
      setHeader(layout.header)
      setColumn(layout.column)
      setMatrix(data)
    } catch (e) { setError(e.message === 'limit' ? 'limit' : 'csv') }
    finally { setLoading(false) }
  }
  function stop(message) {
    worker.current?.terminate()
    worker.current = null
    setBusy(false); setError(message)
  }
  function start() {
    reset()
    const values = matrix ? matrix.slice(header ? 1 : 0).map(row => row[column]) : manual.split(/\r?\n/)
    if (!values.length || values.length > maxRows || new Blob([manual]).size > maxBytes) return setError('limit')
    setBusy(true)
    try {
      const w = new Worker(new URL('../analysis/batch.worker.js', import.meta.url), { type:'module' })
      worker.current = w
      w.onerror = () => stop('failed')
      w.onmessage = ({ data }) => {
        if (worker.current !== w) return
        if (data.error) return stop('failed')
        if (data.rows) {
          stop(''); setRows(data.rows); setManual(''); setMatrix(null); file.current.value = ''
        } else setProgress(Math.floor(100 * data.done / values.length))
      }
      w.postMessage(values)
    } catch { stop('failed') }
  }
  const btn = 'rounded-lg border px-3 py-2 cursor-pointer disabled:opacity-50 ' + ui.secondaryBtn
  const field = 'rounded-lg border p-2 ' + ui.input
  const stats = summarize(rows)
  const filtered = rows.filter(r => {
    if (filter === 'bad' && !r.issue) return false
    if (filter === 'dup' && !r.duplicate) return false
    if (filter === 'fail' && r.passed !== false) return false
    if (filter.startsWith('l') && r.level !== Number(filter.slice(1))) return false
    return [r.id,l[r.issue],l.levels[r.level],...(r.risks || []).map(k => l[k])].join(' ').toLocaleLowerCase(lang).includes(query.toLocaleLowerCase(lang))
  })
  const cards = [
    [tr?'Toplam':'Total', stats.total], [tr?'Geçerli':'Valid', stats.valid],
    [tr?'Geçersiz':'Invalid', stats.total-stats.valid], [tr?'Ortalama puan':'Mean score',stats.mean],
    [tr?'Tekrar':'Duplicates',stats.duplicates], [tr?'Politikaya uygun':'Compliant',stats.valid ? Math.round(100*stats.passed/stats.valid)+'%' : '—'],
  ]
  function bars(items) {
    return items.map(([name,n]) => <div key={name} className="grid grid-cols-[8rem_1fr_3rem] gap-2 items-center">
      <span>{name}</span><div className={'rounded-full h-2 '+ui.track}><div className="rounded-full h-full bg-teal-500" style={{width:100*n/(stats.valid||1)+'%'}}/></div><span className="text-right">{n}</span>
    </div>)
  }
  return <div className="space-y-3 text-xs">
    <section className={'print:hidden rounded-2xl border p-4 space-y-3 '+ui.card}>
      <h2 className="text-base font-bold">{tr?'Toplu Parola Analizi':'Batch analysis'}</h2>
      <p className={ui.muted}>{tr?'Yalnızca sentetik örnekler kullanın. Dosya tarayıcıda işlenir. Sızıntı sorgusu yapılmaz. En fazla 5.000 satır · 2 MB · 128 karakter.':'Use synthetic samples only. Files stay in the browser. No breach queries. Up to 5,000 rows · 2 MB · 128 characters.'}</p>
      <fieldset disabled={busy || loading} className="space-y-3 print:hidden">
        <div className="flex gap-2 items-center flex-wrap">
          <input type="file" className="hidden" ref={file} accept=".csv,text/csv" onChange={e => e.target.files[0] && load(e.target.files[0])}/>
          <button className={btn} onClick={() => file.current.click()}>{tr?'CSV yükle':'Import CSV'}</button>
          <button className={btn} onClick={() => load(null)}>{tr?'1.000 sentetik örnek yükle':'Load 1,000 synthetic samples'}</button>
          <a href={sampleUrl} download="demo.csv" className="underline">{tr?'1.000 örnek içeren CSV dosyasını indir':'Download CSV with 1,000 samples'}</a>
        </div>
        <p className={ui.muted}>{tr ? 'Örnekler demo.csv dosyasından gelir. Yüklediğiniz dosyanın veya elle girdiğiniz verilerin yerine geçer. Orijinal dosyanız değişmez.' : 'Samples come from demo.csv and replace the current selection or manual input. Your original file stays unchanged.'}</p>
        {matrix ? <div className="flex gap-4 items-center flex-wrap">
          <span>{matrix.length-Number(header)} {tr?'kayıt':'records'}</span>
          {!demo && <details open={column < 0}>
            <summary className="cursor-pointer font-semibold">{column < 0
              ? (tr?'Parola sütunu belirsiz. Lütfen seçin.':'Select the password column to continue.')
              : (tr?'Sütun '+(column+1)+(header?' · Başlıklı':' · Başlıksız')+' · Düzenle':'Column '+(column+1)+(header?' · With header':' · No header')+' · Edit')}</summary>
            <div className="flex gap-4 flex-wrap items-center pt-2">
          <label><input type="checkbox" checked={header} onChange={e=>setHeader(e.target.checked)}/> {tr?'İlk satır başlık':'First row is a header'}</label>
          {matrix[0].length > 1 && <label>{tr?'Parola sütunu':'Password column'} <select className={field} value={column} onChange={e=>setColumn(Number(e.target.value))}><option value={-1} disabled>{tr?"Seçin":"Select"}</option>{matrix[0].map((_,i)=><option key={i} value={i}>{i+1}</option>)}</select></label>}
            </div>
          </details>}
        </div> : <textarea autoComplete="off" spellCheck={false} className={'w-full font-mono '+field} rows={4} value={manual} placeholder={tr?'Her satıra bir test örneği girin':'One synthetic sample per line'} onChange={e=>{reset();setManual(e.target.value)}}/>}
        <div className="flex gap-2">
          <button className="rounded-lg bg-teal-400 px-4 py-2 text-slate-950 font-bold disabled:opacity-50 cursor-pointer" disabled={matrix ? column < 0 || matrix.length <= Number(header) : !manual} onClick={start}>{tr?'Analizi başlat':'Start analysis'}</button>
          <button className={btn} onClick={clear}>{tr?'Temizle':'Clear'}</button>
        </div>
      </fieldset>
      {busy && <div className="flex gap-3 items-center"><progress className="flex-1 accent-teal-500" max="100" value={progress}/>{progress}% <button className={btn} onClick={()=>stop('cancel')}>{tr?'İptal':'Cancel'}</button></div>}
      {error && <p role="alert">{l[error]}</p>}
    </section>
    {rows.length>0 && <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">{cards.map(([name,n])=><div key={name} className={'rounded-xl border p-3 '+ui.card}><span className={ui.muted}>{name}</span><strong className="block text-xl">{n}</strong></div>)}</div>
      <GeminiAdvisor key={lang} kind="batch" lang={lang} ui={ui} context={stats.valid ? stats : null} />
      <div className="grid md:grid-cols-2 gap-3">
        <section className={'space-y-2 border rounded-2xl p-4 '+ui.card}><h3 className="font-bold">{tr?'Güç dağılımı':'Strength distribution'}</h3>{bars(l.levels.map((name,i)=>[name,stats.levels[i]]))}</section>
        <section className={'space-y-2 border rounded-2xl p-4 '+ui.card}><h3 className="font-bold">{tr?'Riskler · bir kayıtta birden fazla olabilir':'Risks · multiple per row possible'}</h3>{bars(Object.entries(stats.risks).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[l[k],n]))}</section>
      </div>
      <p className="hidden print:block">{tr?'Toplu analiz özeti. Satır ayrıntıları için CSV dosyasını indirin.':'Batch summary. Download the CSV for individual rows.'}</p>
      <section className={'print:hidden rounded-2xl border p-4 space-y-3 '+ui.card}>
        <div className="flex gap-2 flex-wrap items-center">
          <input className={field} placeholder={tr?'Sıra, risk veya düzey ara':'Search row, risk or level'} value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
          <select className={field} aria-label={tr?'Filtre':'Filter'} value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}>
            <option value="all">{tr?'Tümü':'All'}</option><option value="bad">{tr?'Geçersiz':'Invalid'}</option><option value="dup">{tr?'Tekrar':'Duplicates'}</option><option value="fail">{tr?'Politikaya uymayan':'Noncompliant'}</option>
            {l.levels.map((name,i)=><option key={i} value={'l'+i}>{name}</option>)}
          </select>
          <button className={btn} onClick={()=>save(report(rows,l))}>{tr?'Tümünü indir':'Export all'} · CSV</button>
          <button disabled={!filtered.length} className={btn} onClick={()=>save(report(filtered,l))}>{tr?'Filtreyi indir':'Export filtered'} · CSV ({filtered.length})</button>
        </div>
        <div className="overflow-auto"><table className="w-full text-left whitespace-nowrap"><thead><tr>{l.headers.map(h=><th className="p-2" key={h}>{h}</th>)}</tr></thead>
          <tbody>{filtered.slice(page*25,page*25+25).map(r=><tr key={r.id} className="border-t border-slate-500/20">
            {[r.id,r.score??'—',r.issue?l[r.issue]:l.levels[r.level],r.issue?'—':r.passed?l.yes:l.no,r.issue?'—':r.duplicate?l.yes:l.no,r.risks?.map(k=>l[k]).join(' · ')||'—',l.unchecked].map((v,i)=><td className="p-2" key={i}>{v}</td>)}
          </tr>)}</tbody></table></div>
        <div className="flex items-center gap-3"><button className={btn} disabled={!page} onClick={()=>setPage(page-1)}>←</button>{filtered.length?page+1:0} / {Math.ceil(filtered.length/25)}<button className={btn} disabled={(page+1)*25>=filtered.length} onClick={()=>setPage(page+1)}>→</button></div>
      </section>
    </>}
  </div>
}
