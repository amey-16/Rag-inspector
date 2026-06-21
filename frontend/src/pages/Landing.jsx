import { Link } from 'react-router-dom'
import { Activity, Database, CheckCircle, Search, Layers, LayoutDashboard } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-surface-900 text-white flex flex-col">
      {/* Navbar */}
      <header className="border-b border-white/5 bg-surface-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-400" />
            <span className="font-bold tracking-tight">RAG Inspector</span>
          </div>
          <Link to="/dashboard" className="text-sm font-medium hover:text-white/70 transition-colors">
            Go to App
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-3xl mx-auto space-y-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs font-medium text-white/70 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Open Source AI Engineering Tool
          </div>
          
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white">
            Stop guessing why your AI failed.
          </h1>
          
          <p className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto leading-relaxed">
            AI chatbots are black boxes. RAG Inspector acts as an X-Ray for your Retrieval-Augmented Generation pipeline. See exactly what your AI reads, how it scores data, and catch hallucinations instantly.
          </p>

          <div className="pt-4">
            <Link 
              to="/dashboard" 
              className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-md font-semibold hover:bg-white/90 transition-colors"
            >
              <LayoutDashboard className="w-5 h-5" />
              Start Inspecting
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 px-4 text-left">
          <div className="p-6 border border-white/5 rounded-lg bg-surface-800">
            <Database className="w-6 h-6 text-brand-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload & Chunk</h3>
            <p className="text-white/50 text-sm leading-relaxed">
              Upload any PDF. We automatically process it into different chunk sizes (500, 1000, 2000 tokens) so you can compare retrieval strategies side-by-side.
            </p>
          </div>

          <div className="p-6 border border-white/5 rounded-lg bg-surface-800">
            <Search className="w-6 h-6 text-brand-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Evaluate Retrieval</h3>
            <p className="text-white/50 text-sm leading-relaxed">
              When you ask a question, see the exact paragraphs the AI retrieved. View cosine similarity scores and UMAP 2D projections to debug poor semantic search.
            </p>
          </div>

          <div className="p-6 border border-white/5 rounded-lg bg-surface-800">
            <CheckCircle className="w-6 h-6 text-brand-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Detect Hallucinations</h3>
            <p className="text-white/50 text-sm leading-relaxed">
              Trust, but verify. We use an LLM-as-a-judge (RAGAS framework) to automatically check if the generated answer is faithful to your original document or if it hallucinated.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-white/30">
        <p>Built for AI Engineers to debug production pipelines.</p>
      </footer>
    </div>
  )
}
