import React from 'react'
import { Sparkles } from 'lucide-react'

export default function PatternAdvisor({
  patternAnalysis,
  summary,
  steps,
  isDark,
  lang,
  ui,
}) {
  if (!patternAnalysis) return null

  return (
    <div className={`rounded-2xl ${ui.card} border border-cyan-500/30 p-3.5 space-y-2 shadow-lg`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
          <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} />
          <span>{lang === 'tr' ? 'Parolamı nasıl güçlendirebilirim?' : 'How can I strengthen my password?'}</span>
        </h2>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            isDark
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
              : 'bg-cyan-50 text-cyan-700 border-cyan-200'
          }`}
        >
          {lang === 'tr' ? ({ idle: 'Beklemede', critical: 'Kritik', high: 'Yüksek', medium: 'Orta', low: 'Düşük' })[patternAnalysis.riskLevel] : patternAnalysis.riskLevel} • {patternAnalysis.aiScore}%
        </span>
      </div>

      <p className={`text-[11px] ${ui.body} leading-snug`}>{summary}</p>

      {Array.isArray(patternAnalysis.detectedSignals) && patternAnalysis.detectedSignals.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {patternAnalysis.detectedSignals.map((sig, idx) => (
            <span
              key={idx}
              className={`text-[10px] px-2 py-0.5 rounded-md border ${
                isDark
                  ? 'bg-rose-500/10 text-rose-200 border-rose-500/25'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {sig}
            </span>
          ))}
        </div>
      )}

      <p className={ui.muted + " text-xs"}>{lang === "tr" ? "Tüm kuralları karşılayan bir parola yine de kolay tahmin edilebilir." : "A password can meet every rule and still be easy to guess."}</p>
      {patternAnalysis.active &&
        Array.isArray(steps) &&
        steps.length > 0 && (
          <div className="space-y-1 pt-0.5">
            <span className={`text-[10px] font-semibold ${ui.muted} block`}>
              {lang === 'tr' ? 'Öneriler' : 'Recommendations'}
            </span>
            {steps.map((fix, idx) => (
              <div
                key={idx}
                className={`rounded-lg ${ui.inner} border px-2.5 py-1 flex items-center justify-between gap-2 text-[11px]`}
              >
                <span className={`${ui.title} break-words text-xs`}>{idx + 1}. {fix}</span>

              </div>
            ))}
          </div>
        )}
    </div>
  )
}