import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', username: '', password: '', isSeller: false })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === 'isSeller' ? e.target.checked : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form.email, form.username, form.password, form.isSeller)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-20">
      <h1 className="font-serif text-4xl italic text-white mb-2">Create account</h1>
      <p className="text-zinc-500 text-sm mb-8">
        Already have an account? <Link to="/login" className="text-white underline">Sign in</Link>
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-xs text-zinc-500 mb-1.5 block">Email</label>
          <input className="input" type="email" value={form.email} onChange={set('email')} required />
        </div>
        <div>
          <label className="text-xs text-zinc-500 mb-1.5 block">Username</label>
          <input className="input" value={form.username} onChange={set('username')} required />
        </div>
        <div>
          <label className="text-xs text-zinc-500 mb-1.5 block">Password</label>
          <input className="input" type="password" value={form.password} onChange={set('password')} required minLength={8} />
        </div>
        <label className="flex items-center gap-3 text-sm text-zinc-400 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isSeller}
            onChange={set('isSeller')}
            className="rounded border-zinc-700"
          />
          Register as a seller (create listings)
        </label>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" className="btn-primary mt-2" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </div>
  )
}
