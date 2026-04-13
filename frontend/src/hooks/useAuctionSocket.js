import { useEffect, useRef, useState } from 'react'

export function useAuctionSocket(itemId) {
  const [bids, setBids] = useState([])
  const [connected, setConnected] = useState(false)
  const ws = useRef(null)

  useEffect(() => {
    if (!itemId) return

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${protocol}://${window.location.host}/ws/auction/${itemId}`
    ws.current = new WebSocket(url)

    ws.current.onopen = () => setConnected(true)
    ws.current.onclose = () => setConnected(false)
    ws.current.onmessage = (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'new_bid') {
        setBids((prev) => [data, ...prev].slice(0, 50))
      }
    }

    return () => ws.current?.close()
  }, [itemId])

  const sendBid = (amount, bidder) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ amount, bidder, timestamp: new Date().toISOString() }))
    }
  }

  return { bids, connected, sendBid }
}
