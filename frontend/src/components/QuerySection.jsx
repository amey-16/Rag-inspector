import { useState } from 'react'
import { queryRAG } from '../api/api'
import { MessageSquare, Send, Loader2, ChevronDown, Clock } from 'lucide-react'

const CHUNK_SIZES = [500, 1000, 2000]

export default function QuerySection({ onResult, fileHash }) {
  const [question, setQuestion] = useState('')
  const [chunkSize, setChunkSize] = useState(1000)
  const [topK, setTopK] = useState(5)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [latency, setLatency] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!question.trim()) return
    setLoading(true)
    setError('')
    setLatency(null)
    try {
      const res = await queryRAG({ question, chunk_size: chunkSize, top_k: topK, file_hash: fileHash })
      setLatency(res.data.latency)
      onResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Query failed. Have you uploaded a PDF?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card space-y-4">
      <div>
        <p className="section-title">Step 2</p>
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-400" /> Ask a Question
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What is self-attention and how does it work?"
          className="input-field resize-none h-24"
          disabled={loading}
        />

        <div className="flex gap-3 flex-wrap">
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs text-white/40 mb-1 block">Chunk Size</label>
            <div className="relative">
              <select
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="input-field appearance-none pr-8 cursor-pointer"
                disabled={loading}
              >
                {CHUNK_SIZES.map(s => (
                  <option key={s} value={s}>{s} tokens</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
            </div>
          </div>
          <div className="flex-1 min-w-[100px]">
            <label className="text-xs text-white/40 mb-1 block">Top-K Chunks</label>
            <input
              type="number"
              min={1}
              max={20}
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="input-field"
              disabled={loading}
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary" disabled={loading || !question.trim()}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {latency && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 animate-slide-up">
          {[
            ['Embedding', latency.embedding_ms],
            ['Retrieval', latency.retrieval_ms],
            ['Generation', latency.generation_ms],
            ['Evaluation', latency.evaluation_ms],
            ['Total', latency.total_ms],
          ].map(([label, ms]) => (
            <div key={label} className="bg-surface-700/50 rounded-lg p-2 text-center border border-white/5">
              <div className="flex items-center justify-center gap-1 text-white/40 text-xs mb-1">
                <Clock className="w-3 h-3" /> {label}
              </div>
              <p className={`font-bold text-sm ${label === 'Total' ? 'text-brand-400' : 'text-white'}`}>
                {ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
