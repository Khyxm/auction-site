import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'

export default function ItemCard({ item }) {
  const endsIn = formatDistanceToNow(new Date(item.ends_at), { addSuffix: true })
  const isEnding = new Date(item.ends_at) - Date.now() < 3600_000

  return (
    <Link to={`/items/${item.id}`} className="card p-5 flex flex-col gap-3 hover:border-zinc-700 transition-colors group">
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          className="w-full h-40 object-cover rounded-xl bg-zinc-800"
        />
      ) : (
        <div className="w-full h-40 rounded-xl bg-zinc-800 flex items-center justify-center text-4xl">
          🏷️
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-zinc-100 group-hover:text-white line-clamp-2">
          {item.title}
        </h3>
        <span className="tag border-zinc-700 text-zinc-400 shrink-0">{item.category}</span>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-zinc-500 mb-1">Current bid</p>
          <p className="font-mono text-lg font-medium text-white">${item.current_price.toFixed(2)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500 mb-1">{item.bid_count} bids</p>
          <p className={`text-xs font-medium ${isEnding ? 'text-red-400' : 'text-zinc-400'}`}>
            {endsIn}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className={`tag ${
          item.condition === 'New' ? 'border-emerald-800 text-emerald-400' :
          item.condition === 'Like New' ? 'border-teal-800 text-teal-400' :
          item.condition === 'Good' ? 'border-blue-800 text-blue-400' :
          'border-zinc-700 text-zinc-400'
        }`}>
          {item.condition}
        </span>
        {isEnding && (
          <span className="tag border-red-900 text-red-400">Ending soon</span>
        )}
      </div>
    </Link>
  )
}
