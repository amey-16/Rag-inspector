import { useState } from 'react'
import { compareStrategies } from '../api/api'
import { GitCompare, Loader2, ChevronDown } from 'lucide-react'

const CHUNK_SIZES = [500, 1000, 2000]

function RelevanceBar({ score }) {
  const color = score >= 90 ? 'bg-emerald-500' : score >= 70 ? 'bg-amber-400' : 'bg-rose-500'
  return (
    <div className="mt-1.5 h-1 rounded-full bg-surface-600 overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${score}%` }} />
    </div>
  )
}

function ChunkList({ chunks, label, color }) {
  return (
    <div className="flex-1 min-w-0 space-y-3">
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${color}`}>
        {label}
      </div>
      {chunks.map((c, i) => (
        <div key={i} className="card-sm space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-white/40">Chunk {i + 1} · p.{(c.page ?? 0) + 1}</span>
            <span className="text-xs font-bold text-white">{c.relevance?.toFixed(1)}%</span>
          </div>
          <RelevanceBar score={c.relevance ?? 0} />
          <p className="text-white/60 text-xs font-mono leading-relaxed line-clamp-3 mt-1">{c.chunk}</p>
        </div>
      ))}
    </div>
  )
}

export default function RetrievalComparison({ question, fileHash }) {
  const [chunkSize, setChunkSize] = useState(1000)
  const [topK, setTopK] = useState(5)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const handleCompare = async () => {
    if (!question) return
    setLoading(true)
    setError('')
    try {
      const res = await compareStrategies({ question, chunk_size: chunkSize, top_k: topK, file_hash: fileHash })
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Compare failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card space-y-5 animate-slide-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <GitCompare className="w-5 h-5 text-purple-400" /> Similarity vs MMR
        </h2>
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative">
            <select
              value={chunkSize}
              onChange={(e) => setChunkSize(Number(e.target.value))}
              className="input-field py-1.5 text-xs pr-7 appearance-none cursor-pointer"
              disabled={loading}
            >
              {CHUNK_SIZES.map(s => <option key={s} value={s}>{s} tokens</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30 pointer-events-none" />
          </div>
          <button onClick={handleCompare} className="btn-primary py-1.5 text-xs" disabled={loading || !question}>
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <GitCompare className="w-3 h-3" />}
            Compare
          </button>
        </div>
      </div>

      {error && <p className="text-rose-400 text-sm">{error}</p>}

      {!data && !loading && (
        <p className="text-white/30 text-sm text-center py-6">
          Run a query first, then compare strategies side-by-side
        </p>
      )}

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
        </div>
      )}

      {data && (
        <div className="flex gap-4 animate-fade-in flex-col sm:flex-row">
          <ChunkList
            chunks={data.similarity}
            label="Similarity Search"
            color="bg-blue-500/20 text-blue-300"
          />
          <div className="w-px bg-white/10 hidden sm:block" />
          <ChunkList
            chunks={data.mmr}
            label="MMR Search"
            color="bg-purple-500/20 text-purple-300"
          />
        </div>
      )}
    </div>
  )
}
