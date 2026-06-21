import { useEffect, useState } from 'react'
import { checkHealth } from '../api/api'
import { Activity, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

const STATUS = {
  checking: 'checking',
  warming: 'warming',
  online: 'online',
  offline: 'offline',
}

export default function BackendStatus({ onReady }) {
  const [status, setStatus] = useState(STATUS.checking)
  const [qdrantOk, setQdrantOk] = useState(false)
  const [attempts, setAttempts] = useState(0)

  useEffect(() => {
    let intervalId
    let attempt = 0

    const poll = async () => {
      try {
        const res = await checkHealth()
        setQdrantOk(res.data.qdrant_connected)
        setStatus(STATUS.online)
        clearInterval(intervalId)
        onReady?.()
      } catch {
        attempt++
        setAttempts(attempt)
        setStatus(attempt === 1 ? STATUS.warming : STATUS.offline)
      }
    }

    poll()
    intervalId = setInterval(poll, 6000)
    return () => clearInterval(intervalId)
  }, [onReady])

  const isOnline = status === STATUS.online

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-500
        ${isOnline
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          : status === STATUS.warming
          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
        }`}
    >
      {isOnline ? (
        <CheckCircle2 className="w-4 h-4 shrink-0" />
      ) : status === STATUS.checking ? (
        <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
      ) : status === STATUS.warming ? (
        <Activity className="w-4 h-4 shrink-0 animate-pulse" />
      ) : (
        <AlertCircle className="w-4 h-4 shrink-0" />
      )}

      <span>
        {isOnline
          ? `Backend online${qdrantOk ? ' · Qdrant connected' : ' · Qdrant disconnected'}`
          : status === STATUS.checking
          ? 'Connecting to backend…'
          : status === STATUS.warming
          ? `Backend warming up… (HF Spaces cold start, attempt ${attempts})`
          : 'Backend unreachable — check your HF Space'}
      </span>

      {!isOnline && status !== STATUS.checking && (
        <span className="ml-auto text-xs opacity-60">retrying every 6s</span>
      )}
    </div>
  )
}
