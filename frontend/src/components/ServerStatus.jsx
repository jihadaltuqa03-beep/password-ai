import { checkHealth } from '../services/api.js'
import React, { useEffect, useState } from 'react'

export default function ServerStatus({ lang }) {
  const [state, setState] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 4000)
    let active = true
    checkHealth(controller.signal)
      .then(ok => {
        if (active) setState(ok ? 1 : 2)
      })
      .catch(() => { if (active) setState(2) })
      .finally(() => clearTimeout(timeout))
    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [])
  const labels = lang === 'tr'
    ? ['Sunucu kontrol ediliyor', 'Sunucu bağlı', 'Sunucuya ulaşılamadı · Yerel analiz etkin']
    : ['Checking server', 'Server connected', 'Server unavailable · Local analysis active']
  return <span role="status" className="inline-flex items-center gap-1.5 mx-2">
    <span className={'size-2 rounded-full ' + ['bg-slate-400', 'bg-teal-500', 'bg-amber-500'][state]} />
    {labels[state]}
  </span>
}
