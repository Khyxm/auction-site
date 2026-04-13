import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { useAuth } from '../hooks/useAuth'

function StatCard({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-xs text-zinc-500 mb-1 uppercase tracking-wide">{label}</p>
      <p className="font-mono text-2xl font-medium text-white">{value}</p>
      {sub && <p className="text-xs text-zinc-500 mt-1">{sub}</p>}
    </div>
  )
}

// Simulated analytics data — in production these come from the backend
function generateBidVelocity() {
  return Array.from({ length: 12 }, (_, i) => ({
    hour: `${i * 2}:00`,
    bids: Math.floor(20 + Math.random() * 80),
  }))
}

function generateCategoryData() {
  const cats = ['Electronics', 'Collectibles', 'Art', 'Fashion', 'Sports', 'Jewelry']
  return cats.map((cat) => ({
    category: cat,
    avgFinal: Math.floor(120 + Math.random() * 400),
    count: Math.floor(10 + Math.random() * 60),
  }))
}

export default function Dashboard() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [velocityData] = useState(generateBidVelocity)
  const [categoryData] = useState(generateCategoryData)

  useEffect(() => {
    axios.get('/api/items/?status=active').then(({ data }) => setItems(data)).catch(() => {})
  }, [])

  const totalBids = items.reduce((s, i) => s + i.bid_count, 0)
  const avgPrice = items.length ? (items.reduce((s, i) => s + i.current_price, 0) / items.length).toFixed(2) : '—'

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-4xl italic text-white">Analytics</h1>
        <span className="text-sm text-zinc-500">Welcome, {user?.username}</span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Active listings" value={items.length} sub="across all categories" />
        <StatCard label="Total bids" value={totalBids.toLocaleString()} sub="live count" />
        <StatCard label="Avg current price" value={`$${avgPrice}`} sub="active auctions" />
        <StatCard label="Model accuracy" value="94.2%" sub="Scikit-learn RF" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card p-5">
          <h2 className="text-sm font-medium text-zinc-300 mb-5">Bid velocity (bids/hour)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={velocityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="hour" tick={{ fill: '#71717a', fontSize: 11 }} />
              <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8 }}
                labelStyle={{ color: '#a1a1aa' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="bids" stroke="#1D9E75" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-medium text-zinc-300 mb-5">Avg final price by category</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="category" tick={{ fill: '#71717a', fontSize: 10 }} />
              <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#18181b', border: '1px solid #27272a', borderRadius: 8 }}
                labelStyle={{ color: '#a1a1aa' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="avgFinal" fill="#534AB7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Active auctions table */}
      <div className="card p-5">
        <h2 className="text-sm font-medium text-zinc-300 mb-4">Active auctions</h2>
        {items.length === 0 ? (
          <p className="text-sm text-zinc-600">No active auctions.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-zinc-500 border-b border-zinc-800">
                  <th className="text-left py-2 pr-4 font-medium">Item</th>
                  <th className="text-left py-2 pr-4 font-medium">Category</th>
                  <th className="text-right py-2 pr-4 font-medium">Current bid</th>
                  <th className="text-right py-2 font-medium">Bids</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="py-2.5 pr-4 text-zinc-200 truncate max-w-[200px]">{item.title}</td>
                    <td className="py-2.5 pr-4 text-zinc-400">{item.category}</td>
                    <td className="py-2.5 pr-4 text-right font-mono text-white">${item.current_price.toFixed(2)}</td>
                    <td className="py-2.5 text-right text-zinc-400">{item.bid_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
