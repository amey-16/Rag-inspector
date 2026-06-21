import { useState } from 'react'
import Plot from 'react-plotly.js'
import { getEmbeddings } from '../api/api'
import { Compass, Loader2, Zap, ChevronDown } from 'lucide-react'

const CHUNK_SIZES = [500, 1000, 2000]

export default function EmbeddingMap({ question, fileHash }) {
  const [loading, setLoading] = useState(false)
  const [points, setPoints] = useState(null)
  const [cached, setCached] = useState(false)
  const [chunkSize, setChunkSize] = useState(1000)
  const [error, setError] = useState('')

  const handleVisualize = async () => {
    if (!question) return
    setLoading(true)
    setError('')
    try {
      const res = await getEmbeddings({ question, chunk_size: chunkSize, top_k: 10, file_hash: fileHash })
      setPoints(res.data.points)
      setCached(res.data.cached)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to compute embeddings.')
    } finally {
      setLoading(false)
    }
  }

  const queryPoints = points?.filter(p => p.type === 'query') ?? []
  const chunkPoints = points?.filter(p => p.type === 'chunk') ?? []

  const plotData = [
    {
      x: chunkPoints.map(p => p.x),
      y: chunkPoints.map(p => p.y),
      text: chunkPoints.map(p => p.label),
      mode: 'markers+text',
      type: 'scatter',
      name: 'Chunks',
      textposition: 'top center',
      textfont: { color: 'rgba(255,255,255,0.5)', size: 10, family: 'Inter' },
      marker: { color: '#6270f1', size: 10, symbol: 'circle', opacity: 0.85 },
    },
    {
      x: queryPoints.map(p => p.x),
      y: queryPoints.map(p => p.y),
      text: queryPoints.map(p => p.label),
      mode: 'markers+text',
      type: 'scatter',
      name: 'Query',
      textposition: 'top center',
      textfont: { color: '#f0abfc', size: 11, family: 'Inter', weight: 600 },
      marker: { color: '#e879f9', size: 16, symbol: 'star', opacity: 1, line: { color: '#f5d0fe', width: 1.5 } },
    },
  ]

  const layout = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    margin: { t: 20, b: 40, l: 40, r: 20 },
    showlegend: true,
    legend: {
      font: { color: 'rgba(255,255,255,0.5)', size: 11 },
      bgcolor: 'rgba(0,0,0,0)',
    },
    xaxis: {
      gridcolor: 'rgba(255,255,255,0.05)',
      zerolinecolor: 'rgba(255,255,255,0.08)',
      tickfont: { color: 'rgba(255,255,255,0.3)', size: 10 },
    },
    yaxis: {
      gridcolor: 'rgba(255,255,255,0.05)',
      zerolinecolor: 'rgba(255,255,255,0.08)',
      tickfont: { color: 'rgba(255,255,255,0.3)', size: 10 },
    },
    font: { family: 'Inter' },
  }

  return (
    <div className="card space-y-5 animate-slide-up">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-fuchsia-400" /> UMAP Embedding Map
          {cached && (
            <span className="badge bg-emerald-500/20 text-emerald-400 flex items-center gap-1">
              <Zap className="w-3 h-3" /> cached
            </span>
          )}
        </h2>
        <div className="flex gap-2 items-center">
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
          <button onClick={handleVisualize} className="btn-primary py-1.5 text-xs" disabled={loading || !question}>
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Compass className="w-3 h-3" />}
            {loading ? 'Computing…' : 'Visualize'}
          </button>
        </div>
      </div>

      {error && <p className="text-rose-400 text-sm">{error}</p>}

      {!points && !loading && (
        <div className="flex flex-col items-center justify-center h-48 text-white/20 gap-2">
          <Compass className="w-10 h-10" />
          <p className="text-sm">Run a query, then click Visualize to map embeddings</p>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <Loader2 className="w-8 h-8 text-fuchsia-400 animate-spin" />
          <p className="text-white/40 text-sm">Running UMAP reduction (may take ~15s first time)…</p>
        </div>
      )}

      {points && !loading && (
        <div className="animate-fade-in">
          <Plot
            data={plotData}
            layout={layout}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '380px' }}
          />
          <p className="text-xs text-white/20 text-center mt-1">
            384-dim embeddings → 2D via UMAP · ★ = your query
          </p>
        </div>
      )}
    </div>
  )
}
