import { BarChart2 } from 'lucide-react'

function GaugeRing({ value, label, color }) {
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const dash = (value / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r={radius}
            fill="none" stroke="rgba(255,255,255,0.07)"
            strokeWidth="8"
          />
          <circle
            cx="50" cy="50" r={radius}
            fill="none" stroke={color}
            strokeWidth="8"
            strokeDasharray={`${dash} ${circumference}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-white">{Math.round(value)}</span>
        </div>
      </div>
      <p className="text-xs text-white/50 text-center leading-tight">{label}</p>
    </div>
  )
}

function scoreColor(v) {
  if (v >= 80) return '#10b981'
  if (v >= 60) return '#f59e0b'
  return '#f43f5e'
}

export default function EvaluationMetrics({ evaluation, answer }) {
  if (!evaluation) return null

  const { context_precision, answer_faithfulness, answer_relevancy } = evaluation
  const overall = ((context_precision + answer_faithfulness + answer_relevancy) / 3).toFixed(1)

  return (
    <div className="card space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-cyan-400" /> RAGAS Evaluation
        </h2>
        <div className="text-right">
          <p className="text-xs text-white/30">Overall</p>
          <p className="text-2xl font-black" style={{ color: scoreColor(Number(overall)) }}>
            {overall}<span className="text-sm font-normal text-white/30">/100</span>
          </p>
        </div>
      </div>

      <div className="flex justify-around">
        <GaugeRing value={context_precision} label="Context Precision" color={scoreColor(context_precision)} />
        <GaugeRing value={answer_faithfulness} label="Answer Faithfulness" color={scoreColor(answer_faithfulness)} />
        <GaugeRing value={answer_relevancy} label="Answer Relevancy" color={scoreColor(answer_relevancy)} />
      </div>

      {answer && (
        <div className="bg-surface-700/50 border border-white/5 rounded-xl p-4 space-y-1">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Generated Answer</p>
          <p className="text-white/85 text-sm leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  )
}
