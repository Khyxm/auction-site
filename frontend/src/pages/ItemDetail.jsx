import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { formatDistanceToNow, format } from 'date-fns'
import { useAuth } from '../hooks/useAuth'
import { useAuctionSocket } from '../hooks/useAuctionSocket'
import PredictionBadge from '../components/PredictionBadge'

export default function ItemDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [item, setItem] = useState(null)
  const [bidHistory, setBidHistory] = useState([])
  const [bidAmount, setBidAmount] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { bids: liveBids, connected, sendBid } = useAuctionSocket(id)

  useEffect(() => {
    axios.get(`/api/items/${id}`).then(({ data }) => {
      setItem(data)
      setBidAmount((data.current_price + 1).toFixed(2))
    })
    axios.get(`/api/bids/item/${id}`).then(({ data }) => setBidHistory(data))
  }, [id])

  const handleBid = async () => {
    setError('')
    setSuccess('')
    const amount = parseFloat(bidAmount)
    if (isNaN(amount) || amount <= item.current_price) {
      setError(`Bid must exceed $${item.current_price.toFixed(2)}`)
      return
    }
    try {
      const { data } = await axios.post('/api/bids/', { item_id: parseInt(id), amount })
      setItem((prev) => ({ ...prev, current_price: data.amount }))
      setBidHistory((prev) => [{ ...data, bidder: user.username }, ...prev])
      sendBid(amount, user.username)
      setSuccess(`Bid of $${amount.toFixed(2)} placed!`)
      setBidAmount((amount + 1).toFixed(2))
    } catch (e) {
      setError(e.response?.data?.detail || 'Bid failed')
    }
  }

  if (!item) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-10 animate-pulse">
        <div className="h-8 bg-zinc-800 rounded w-1/2 mb-4" />
        <div className="h-64 bg-zinc-800 rounded-2xl" />
      </div>
    )
  }

  const allBids = [
    ...liveBids.map((b) => ({ amount: b.amount, bidder: b.bidder, created_at: b.timestamp })),
    ...bidHistory,
  ]

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: image + info */}
        <div className="flex flex-col gap-5">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="w-full rounded-2xl object-cover h-72" />
          ) : (
            <div className="w-full h-72 rounded-2xl bg-zinc-800 flex items-center justify-center text-6xl">
              🏷️
            </div>
          )}

          <div>
            <div className="flex gap-2 mb-3">
              <span className="tag border-zinc-700 text-zinc-400">{item.category}</span>
              <span className={`tag ${item.condition === 'New' ? 'border-emerald-800 text-emerald-400' : 'border-zinc-700 text-zinc-400'}`}>
                {item.condition}
              </span>
            </div>
            <h1 className="text-2xl font-medium text-white mb-2">{item.title}</h1>
            {item.description && (
              <p className="text-sm text-zinc-400 leading-relaxed">{item.description}</p>
            )}
          </div>

          <PredictionBadge itemId={id} currentPrice={item.current_price} />
        </div>

        {/* Right: bidding */}
        <div className="flex flex-col gap-5">
          <div className="card p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Current bid</p>
                <p className="font-mono text-4xl font-medium text-white">${item.current_price.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-500 mb-1">{item.bid_count} bids</p>
                <p className="text-sm text-zinc-400">
                  Ends {formatDistanceToNow(new Date(item.ends_at), { addSuffix: true })}
                </p>
              </div>
            </div>

            {connected && (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-zinc-500">Live feed connected</span>
              </div>
            )}

            {user ? (
              <>
                <div className="flex gap-3">
                  <input
                    type="number"
                    className="input"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    step="0.01"
                    min={item.current_price + 0.01}
                  />
                  <button onClick={handleBid} className="btn-primary whitespace-nowrap">
                    Place bid
                  </button>
                </div>
                {error && <p className="text-sm text-red-400">{error}</p>}
                {success && <p className="text-sm text-emerald-400">{success}</p>}
              </>
            ) : (
              <p className="text-sm text-zinc-500">
                <a href="/login" className="text-white underline">Sign in</a> to place a bid
              </p>
            )}
          </div>

          {/* Bid history */}
          <div className="card p-5">
            <h2 className="text-sm font-medium text-zinc-300 mb-4">Bid history</h2>
            {allBids.length === 0 ? (
              <p className="text-sm text-zinc-600">No bids yet — be the first!</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                {allBids.map((bid, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">{bid.bidder}</span>
                    <span className="font-mono text-white">${parseFloat(bid.amount).toFixed(2)}</span>
                    <span className="text-zinc-600 text-xs">
                      {bid.created_at ? format(new Date(bid.created_at), 'HH:mm:ss') : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
