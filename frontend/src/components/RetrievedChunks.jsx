import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Layers, FileText } from 'lucide-react'

function relevanceColor(score) {
  if (score >= 90) return '#10b981'
  if (score >= 70) return '#f59e0b'
  return '#f43f5e'
}

function relevanceBadgeClass(score) {
  if (score >= 90) return 'badge bg-emerald-500/20 text-emerald-400'
  if (score >= 70) return 'badge bg-amber-500/20 text-amber-400'
  return 'badge bg-rose-500/20 text-rose-400'
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-700 border border-white/10 rounded-lg px-3 py-2 text-xs">
        <p className="text-white font-semibold">{payload[0].payload.label}</p>
        <p className="text-white/60">Relevance: <span className="text-white">{payload[0].value.toFixed(1)}%</span></p>
      </div>
    )
  }
  return null
}

export default function RetrievedChunks({ chunks }) {
  if (!chunks?.length) return null

  const chartData = chunks.map((c, i) => ({
    label: `Chunk ${i + 1}`,
    relevance: c.relevance,
  }))

  return (
    <div className="card space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-brand-400" /> Retrieved Chunks
          <span className="badge bg-brand-500/20 text-brand-300 ml-1">{chunks.length}</span>
        </h2>
        <p className="text-xs text-white/30">sorted by relevance score</p>
      </div>

      {/* Recharts bar chart */}
      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={28} margin={{ top: 4, right: 4, left: -24, bottom: 4 }}>
            <XAxis dataKey="label" tick={{ fill: '#ffffff40', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#ffffff40', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="relevance" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={relevanceColor(entry.relevance)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Chunk cards */}
      <div className="space-y-3">
        {chunks.map((chunk, i) => (
          <div key={i} className="card-sm space-y-2 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="badge bg-surface-600 text-white/60">Chunk {i + 1}</span>
                {chunk.page != null && (
                  <span className="badge bg-surface-600 text-white/40 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> p.{chunk.page + 1}
                  </span>
                )}
                <span className={relevanceBadgeClass(chunk.relevance)}>
                  {chunk.relevance.toFixed(1)}% relevant
                </span>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-white/30">score</p>
                <p className="text-sm font-bold text-white">{chunk.score.toFixed(3)}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full bg-surface-600 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${chunk.relevance}%`,
                  backgroundColor: relevanceColor(chunk.relevance),
                }}
              />
            </div>

            <p className="text-white/70 text-xs leading-relaxed font-mono line-clamp-4">
              {chunk.chunk}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
