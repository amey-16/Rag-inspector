import { Lightbulb } from 'lucide-react'

export default function SuggestionsPanel({ suggestions }) {
  if (!suggestions?.length) return null

  return (
    <div className="card space-y-4 animate-slide-up">
      <h2 className="text-lg font-bold text-white flex items-center gap-2">
        <Lightbulb className="w-5 h-5 text-amber-400" /> Improvement Suggestions
        <span className="badge bg-amber-500/20 text-amber-300">{suggestions.length}</span>
      </h2>
      <ul className="space-y-3">
        {suggestions.map((s, i) => (
          <li
            key={i}
            className="flex gap-3 bg-surface-700/50 border border-white/5 rounded-xl px-4 py-3 text-sm text-white/75 leading-relaxed animate-fade-in"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <span className="shrink-0 mt-0.5 text-base">{s.slice(0, 2)}</span>
            <span>{s.slice(2).trim()}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
