import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import axios from 'axios'
import ItemCard from '../components/ItemCard'

export default function Home() {
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    axios.get('/api/items/?status=active')
      .then(({ data }) => setFeatured(data.slice(0, 3)))
      .catch(() => {})
  }, [])

  return (
    <div className="max-w-6xl mx-auto px-6">
      {/* Hero */}
      <section className="py-24 flex flex-col items-center text-center gap-6">
        <span className="tag border-zinc-700 text-zinc-400">ML-Powered Auction Platform</span>
        <h1 className="font-serif text-6xl md:text-7xl italic text-white leading-tight">
          Bid smarter.<br />
          <span className="text-zinc-500">Win more.</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-xl leading-relaxed">
          Real-time auctions powered by predictive ML models. Know the true value of every item before you bid.
        </p>
        <div className="flex gap-3 mt-2">
          <Link to="/listings" className="btn-primary">Browse auctions</Link>
          <Link to="/register" className="btn-secondary">Create account</Link>
        </div>
      </section>

      {/* Stats strip */}
      <section className="grid grid-cols-3 gap-4 mb-20">
        {[
          { label: 'Bids processed', value: '12,840+', icon: '⚡' },
          { label: 'Model accuracy', value: '94.2%', icon: '🎯' },
          { label: 'Active listings', value: '347', icon: '🏷️' },
        ].map((s) => (
          <div key={s.label} className="card p-5 text-center">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="font-mono text-2xl font-medium text-white">{s.value}</div>
            <div className="text-xs text-zinc-500 mt-1">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Feature section */}
      <section className="mb-20">
        <h2 className="font-serif text-3xl italic text-white mb-8">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Browse live auctions',
              desc: 'Filter by category, condition, and time remaining. Real-time bid counts update instantly.',
            },
            {
              step: '02',
              title: 'Get AI price prediction',
              desc: 'Our Scikit-learn model forecasts the final price based on bid velocity, category, and historical data.',
            },
            {
              step: '03',
              title: 'Bid with confidence',
              desc: 'Place bids knowing whether an item is undervalued. Watch the live feed as others compete.',
            },
          ].map((f) => (
            <div key={f.step} className="card p-6 flex flex-col gap-3">
              <span className="font-mono text-xs text-zinc-600">{f.step}</span>
              <h3 className="font-medium text-white">{f.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured listings */}
      {featured.length > 0 && (
        <section className="mb-20">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-3xl italic text-white">Live auctions</h2>
            <Link to="/listings" className="text-sm text-zinc-400 hover:text-white transition-colors">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {featured.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        </section>
      )}
    </div>
  )
}
