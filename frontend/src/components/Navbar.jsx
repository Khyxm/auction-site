import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="border-b border-zinc-800 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl">🔨</span>
          <span className="font-serif text-xl italic text-white">AuctionAI</span>
        </Link>

        <div className="flex items-center gap-6 text-sm text-zinc-400">
          <Link to="/listings" className="hover:text-white transition-colors">Browse</Link>
          {user && (
            <Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-sm text-zinc-500">
                {user.username}
              </span>
              <button onClick={handleLogout} className="btn-secondary text-sm px-4 py-2">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Sign in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
