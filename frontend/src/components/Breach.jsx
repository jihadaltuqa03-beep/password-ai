import React, { useEffect, useRef, useState } from 'react'
import { checkBreach } from '../services/breach.js'

export default function Breach({ password, lang, ui }) {
  const [status, setStatus] = useState('idle')
  const active = useRef(null)
  const tr = lang === 'tr'
  const labels = tr ? {
    idle: 'Kontrol edilmedi', busy: 'Kontrol ediliyor…', error: 'Hizmete ulaşılamadı. Tekrar deneyin.',
    found: 'Sızıntı kaydı bulundu. Bu parolayı kullandığınız hesaplarda değiştirin.',
    clear: 'Kayıt bulunamadı. Bu sonuç güvenlik garantisi değildir.',
  } : {
    idle: 'Not checked', busy: 'Checking…', error: 'Service unavailable. Try again.',
    found: 'Found in breach data. Change this password wherever you use it.',
    clear: 'No match found. This does not guarantee safety.',
  }
  useEffect(() => () => active.current?.abort(), [])
  async function check() {
    const controller = new AbortController()
    active.current = controller
    setStatus('busy')
    const timer = setTimeout(() => controller.abort(), 10000)
    try {
      const found = await checkBreach(password, controller.signal)
      setStatus(found ? 'found' : 'clear')
    } catch { setStatus('error') }
    finally { clearTimeout(timer) }
  }
  return <section className={'rounded-2xl border p-3.5 space-y-2 ' + ui.card}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-bold">{tr ? 'Veri sızıntısı kontrolü' : 'Breach check'}</h2>
      <button type="button" className={'rounded-lg border px-3 py-1.5 text-xs cursor-pointer disabled:opacity-50 ' + ui.secondaryBtn}
        disabled={!password || status === 'busy'} onClick={check}>{tr ? 'Kontrol et' : 'Check now'}</button>
    </div>
    <p role="status" className={'text-xs font-semibold ' + (status === 'found' ? 'text-rose-500' : ui.body)}>{labels[status]}</p>
    <p className={'text-xs ' + ui.muted}>{tr ? 'Yalnızca düğmeye bastığınızda parola özetinin ilk 5 karakteri gönderilir. Hizmet IP adresinizi görebilir.' : 'Only on request, the first 5 hash characters are sent. The service can see your IP address.'} <a className="underline" href="https://haveibeenpwned.com/Passwords" target="_blank" rel="noreferrer">Pwned Passwords</a></p>
  </section>
}
