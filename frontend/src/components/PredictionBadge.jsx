import { useState, useEffect } from 'react'
import axios from 'axios'

export default function PredictionBadge({ itemId, currentPrice }) {
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`/api/predict/${itemId}`)
      .then(({ data }) => setPrediction(data))
      .catch(() => setPrediction(null))
      .finally(() => setLoading(false))
  }, [itemId])

  if (loading) {
    return (
      <div className="card p-4 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-1/2 mb-3" />
        <div className="h-8 bg-zinc-800 rounded w-3/4" />
      </div>
    )
  }

  if (!prediction) return null

  const diff = prediction.predicted_final_price - currentPrice
  const pct = ((diff / currentPrice) * 100).toFixed(1)

  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-zinc-300">🤖 AI Price Prediction</span>
        <span className="tag border-violet-800 text-violet-400 text-xs">
          {(prediction.confidence * 100).toFixed(0)}% confidence
        </span>
      </div>

      <div className="flex items-baseline gap-3">
        <span className="font-mono text-2xl font-medium text-white">
          ${prediction.predicted_final_price.toFixed(2)}
        </span>
        <span className={`text-sm font-medium ${diff > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {diff > 0 ? '↑' : '↓'} {Math.abs(pct)}% from current
        </span>
      </div>

      {prediction.is_undervalued && (
        <div className="flex items-center gap-2 bg-emerald-950 border border-emerald-800 rounded-xl px-4 py-2.5">
          <span className="text-emerald-400 text-sm font-medium">
            ✦ Undervalued — model predicts significant upside
          </span>
        </div>
      )}

      <p className="text-xs text-zinc-600">
        Based on category, condition, bid velocity, and historical auction data.
      </p>
    </div>
  )
}
