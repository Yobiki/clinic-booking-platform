import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { clearSession, getMe, getStoredToken, getStoredUser, loginUser, registerUser, storeSession, verifyEmailCode } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser())
  const [loading, setLoading] = useState(Boolean(getStoredToken()))

  useEffect(() => {
    if (!getStoredToken()) { setLoading(false); return }
    getMe().then(({ user }) => setUser(user)).catch(() => { clearSession(); setUser(null) }).finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const data = await loginUser(email, password)
    storeSession(data.token, data.user)
    setUser(data.user)
    return data.user
  }

  async function register(payload) {
    const data = await registerUser(payload)
    if (data.token && data.user) {
      storeSession(data.token, data.user)
      setUser(data.user)
    }
    return data
  }

  async function verifyEmail(email, code) {
    const data = await verifyEmailCode(email, code)
    storeSession(data.token, data.user)
    setUser(data.user)
    return data.user
  }

  function logout() { clearSession(); setUser(null) }

  const value = useMemo(() => ({ user, loading, login, register, verifyEmail, logout, isAdmin: user?.role === 'admin' }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
