import { useState } from 'react'
import { Link } from 'react-router-dom'
import BackendStatus from '../components/BackendStatus'
import UploadSection from '../components/UploadSection'
import QuerySection from '../components/QuerySection'
import RetrievedChunks from '../components/RetrievedChunks'
import RetrievalComparison from '../components/RetrievalComparison'
import EvaluationMetrics from '../components/EvaluationMetrics'
import HallucinationPanel from '../components/HallucinationPanel'
import EmbeddingMap from '../components/EmbeddingMap'
import ChunkExperimentPanel from '../components/ChunkExperimentPanel'
import SuggestionsPanel from '../components/SuggestionsPanel'
import { Activity } from 'lucide-react'

export default function Dashboard() {
  const [queryResult, setQueryResult] = useState(null)
  const [uploadResult, setUploadResult] = useState(null)
  const [backendReady, setBackendReady] = useState(false)

  const currentQuestion = queryResult?.question ?? ''
  const fileHash = uploadResult?.document_hash ?? ''

  return (
    <div className="min-h-screen bg-surface-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-surface-900/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Link to="/" className="w-8 h-8 rounded-lg bg-surface-800 border border-white/10 flex items-center justify-center hover:bg-surface-700 transition-colors">
              <Activity className="w-4 h-4 text-brand-400" />
            </Link>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white">RAG Inspector</h1>
              <span className="text-white/20">/</span>
              <span className="text-xs text-white/50">Pipeline Debugger</span>
            </div>
          </div>
          <BackendStatus onReady={() => setBackendReady(true)} />
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            <UploadSection onUploaded={setUploadResult} />
            <QuerySection onResult={setQueryResult} fileHash={fileHash} />
            {queryResult && (
              <EvaluationMetrics
                evaluation={queryResult.evaluation}
                answer={queryResult.answer}
              />
            )}
            {queryResult && (
              <HallucinationPanel hallucination={queryResult.hallucination} />
            )}
            {queryResult && (
              <SuggestionsPanel suggestions={queryResult.suggestions} />
            )}
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            {queryResult?.retrieved_chunks?.length > 0 && (
              <RetrievedChunks chunks={queryResult.retrieved_chunks} />
            )}
            <RetrievalComparison question={currentQuestion} fileHash={fileHash} />
            <ChunkExperimentPanel question={currentQuestion} fileHash={fileHash} />
            <EmbeddingMap question={currentQuestion} fileHash={fileHash} />
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-white/15 text-xs pt-6 pb-4 border-t border-white/5">
          RAG Inspector · HF Spaces + Qdrant + Groq · Built for AI Engineers
        </footer>
      </main>
    </div>
  )
}
