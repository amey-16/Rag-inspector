import { useState } from 'react'
import { runChunkExperiment } from '../api/api'
import { FlaskConical, Loader2 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts'

const COLORS = { 500: '#6270f1', 1000: '#e879f9', 2000: '#34d399' }

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-700 border border-white/10 rounded-lg px-3 py-2 text-xs">
        <p className="text-white font-semibold mb-1">Chunk Size: {label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.fill }}>Avg Relevance: {p.value.toFixed(1)}%</p>
        ))}
      </div>
    )
  }
  return null
}

export default function ChunkExperimentPanel({ question, fileHash }) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const handleRun = async () => {
    if (!question) return
    setLoading(true)
    setError('')
    setSelected(null)
    try {
      const res = await runChunkExperiment({ question, top_k: 5, file_hash: fileHash })
      setData(res.data.results)
    } catch (err) {
      setError(err.response?.data?.detail || 'Experiment failed.')
    } finally {
      setLoading(false)
    }
  }

  const chartData = data?.map(r => ({
    name: `${r.chunk_size}`,
    avg_relevance: r.avg_relevance,
  })) ?? []

  const best = data?.reduce((a, b) => a.avg_relevance > b.avg_relevance ? a : b, data?.[0])

  return (
    <div className="card space-y-5 animate-slide-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-emerald-400" /> Chunk Size Experiment
        </h2>
        <button onClick={handleRun} className="btn-primary py-1.5 text-xs" disabled={loading || !question}>
          {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <FlaskConical className="w-3 h-3" />}
          {loading ? 'Running…' : 'Run Experiment'}
        </button>
      </div>

      <p className="text-xs text-white/30">
        Runs the same query across all three chunk-size collections (500, 1000, 2000) and compares average relevance scores.
      </p>

      {error && <p className="text-rose-400 text-sm">{error}</p>}

      {!data && !loading && (
        <div className="flex flex-col items-center justify-center h-32 text-white/20 gap-2">
          <FlaskConical className="w-8 h-8" />
          <p className="text-sm">Run a query first, then experiment with chunk sizes</p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      )}

      {data && (
        <div className="space-y-5 animate-fade-in">
          {best && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 text-sm">
              <span className="text-emerald-400 font-semibold">
                Best chunk size: {best.chunk_size} tokens
              </span>
              <span className="text-white/50 ml-2">({best.avg_relevance.toFixed(1)}% avg relevance)</span>
            </div>
          )}

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={48}>
                <XAxis dataKey="name" tick={{ fill: '#ffffff40', fontSize: 12 }} axisLine={false} tickLine={false} label={{ value: 'Chunk Size (tokens)', position: 'insideBottom', offset: -5, fill: '#ffffff20', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#ffffff40', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="avg_relevance" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[entry.name] ?? '#6270f1'}
                      opacity={selected === null || selected === entry.name ? 1 : 0.35}
                      cursor="pointer"
                      onClick={() => setSelected(selected === entry.name ? null : entry.name)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detail table */}
          <div className="grid grid-cols-3 gap-3">
            {data.map(r => (
              <button
                key={r.chunk_size}
                onClick={() => setSelected(selected === String(r.chunk_size) ? null : String(r.chunk_size))}
                className={`card-sm text-center transition-all ${selected === String(r.chunk_size) ? 'ring-2 ring-brand-500' : ''}`}
              >
                <p className="text-2xl font-black" style={{ color: COLORS[r.chunk_size] }}>
                  {r.avg_relevance.toFixed(1)}<span className="text-sm font-normal text-white/30">%</span>
                </p>
                <p className="text-xs text-white/40 mt-0.5">{r.chunk_size} tokens</p>
                <p className="text-xs text-white/30">{r.chunks.length} chunks</p>
              </button>
            ))}
          </div>

          {/* Expanded chunk list for selected size */}
          {selected && (() => {
            const selectedResult = data.find(r => String(r.chunk_size) === selected)
            return selectedResult ? (
              <div className="space-y-2 animate-fade-in">
                <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">
                  Top chunks @ {selected} tokens
                </p>
                {selectedResult.chunks.slice(0, 3).map((c, i) => (
                  <div key={i} className="card-sm text-xs text-white/60 font-mono line-clamp-2">
                    <span className="text-white/30 mr-2">[{c.relevance.toFixed(1)}%]</span>
                    {c.chunk}
                  </div>
                ))}
              </div>
            ) : null
          })()}
        </div>
      )}
    </div>
  )
}
