import React from 'react'
import { Sparkles } from 'lucide-react'

export default function AiAdvisorCard({
  aiAnalysis,
  isDark,
  lang,
  ui,
  testLabel,
  onTestSuggestion,
}) {
  if (!aiAnalysis) return null

  return (
    <div className={`rounded-2xl ${ui.card} border border-cyan-500/30 p-3.5 space-y-2 shadow-lg`}>
      <div className="flex items-center justify-between gap-2">
        <h2 className={`text-xs font-bold ${ui.title} flex items-center gap-1.5`}>
          <Sparkles className={`w-3.5 h-3.5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} />
          <span>{lang === 'tr' ? 'AI Desen ve Risk Danismani' : 'AI Threat & Pattern Advisor'}</span>
        </h2>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            isDark
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
              : 'bg-cyan-50 text-cyan-700 border-cyan-200'
          }`}
        >
          {aiAnalysis.riskLevel} • {aiAnalysis.aiScore}%
        </span>
      </div>

      <p className={`text-[11px] ${ui.body} leading-snug`}>{aiAnalysis.explanation}</p>

      {Array.isArray(aiAnalysis.detectedSignals) && aiAnalysis.detectedSignals.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {aiAnalysis.detectedSignals.map((sig, idx) => (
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

      {aiAnalysis.active &&
        Array.isArray(aiAnalysis.smartFixes) &&
        aiAnalysis.smartFixes.length > 0 && (
          <div className="space-y-1 pt-0.5">
            <span className={`text-[10px] font-semibold ${ui.muted} block`}>
              {lang === 'tr' ? 'AI Onerileri' : 'AI Suggested Hardening'}
            </span>
            {aiAnalysis.smartFixes.map((fix, idx) => (
              <div
                key={idx}
                className={`rounded-lg ${ui.inner} border px-2.5 py-1 flex items-center justify-between gap-2 text-[11px]`}
              >
                <span className={`font-mono ${ui.title} truncate`}>{fix}</span>
                <button
                  type="button"
                  onClick={() => onTestSuggestion(fix)}
                  className={`text-[10px] px-2 py-0.5 rounded-md border shrink-0 transition cursor-pointer ${
                    isDark
                      ? 'bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border-teal-400/30'
                      : 'bg-teal-50 hover:bg-teal-100 text-teal-700 border-teal-200'
                  }`}
                >
                  {testLabel}
                </button>
              </div>
            ))}
          </div>
        )}
    </div>
  )
}