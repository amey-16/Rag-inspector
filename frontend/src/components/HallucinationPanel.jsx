import { AlertTriangle, ShieldCheck, Brain } from 'lucide-react'

export default function HallucinationPanel({ hallucination }) {
  if (!hallucination) return null

  const { hallucination: isHallucination, confidence, reason } = hallucination
  const isClean = !isHallucination

  return (
    <div className={`card animate-slide-up border ${isClean ? 'border-emerald-500/30' : 'border-rose-500/40'}`}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${isClean ? 'bg-emerald-500/15' : 'bg-rose-500/15'}`}>
          {isClean
            ? <ShieldCheck className="w-6 h-6 text-emerald-400" />
            : <AlertTriangle className="w-6 h-6 text-rose-400" />
          }
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-brand-400" /> Hallucination Detection
            </h2>
            <span className={`badge text-sm font-bold px-3 py-1 ${isClean ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
              {isClean ? '✓ No Hallucination' : '⚠ Hallucination Detected'}
            </span>
          </div>

          <p className="text-white/60 text-sm leading-relaxed">{reason}</p>

          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-white/30">Confidence</p>
            <div className="flex-1 h-1.5 rounded-full bg-surface-600 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${isClean ? 'bg-emerald-500' : 'bg-rose-500'}`}
                style={{ width: `${confidence}%` }}
              />
            </div>
            <p className="text-xs font-bold text-white">{confidence}%</p>
          </div>
        </div>
      </div>
    </div>
  )
}
