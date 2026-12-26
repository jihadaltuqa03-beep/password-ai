import React, { useState } from 'react'

export default function LegacyHistory({ lang, ui }) {
  const key = 'cipherpulse_history_v1'
  const [visible, setVisible] = useState(() => {
    try { return Object.keys(localStorage).includes(key) } catch { return false }
  })
  const [failed, setFailed] = useState(false)
  const tr = lang === 'tr'
  if (!visible) return null
  function remove() {
    if (!window.confirm(tr ? 'Eski parola geçmişi kalıcı olarak silinsin mi?' : 'Permanently delete legacy password history?')) return
    try { localStorage.removeItem(key); setVisible(false) } catch { setFailed(true) }
  }
  return <aside className={'rounded-xl border p-3 text-xs print:hidden '+ui.card}>
    {tr?'Bu tarayıcıda eski parola geçmişi bulundu.':'Legacy password history found in this browser.'}
    <button className="underline ml-2" onClick={remove}>{tr?'Eski geçmişi sil':'Delete old history'}</button>
    {failed && <span role="alert">{tr?'Silinemedi':'Deletion failed'}</span>}
  </aside>
}
