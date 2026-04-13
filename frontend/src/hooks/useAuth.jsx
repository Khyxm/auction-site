import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('auction_user')
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    if (user) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${user.token}`
      localStorage.setItem('auction_user', JSON.stringify(user))
    } else {
      delete axios.defaults.headers.common['Authorization']
      localStorage.removeItem('auction_user')
    }
  }, [user])

  const login = async (username, password) => {
    const form = new FormData()
    form.append('username', username)
    form.append('password', password)
    const { data } = await axios.post('/api/auth/login', form)
    setUser({ username: data.username, token: data.access_token })
  }

  const register = async (email, username, password, isSeller) => {
    await axios.post('/api/auth/register', { email, username, password, is_seller: isSeller })
    await login(username, password)
  }

  const logout = () => setUser(null)

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
