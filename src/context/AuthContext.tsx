'use client'
import { createContext, useContext, useState, ReactNode, useCallback } from 'react'
import { apiFetch, decodeToken, getToken, setToken, clearToken, isTokenExpired } from '@/lib/api-client'
import type { JwtPayload, LoginResponse } from '@/lib/types'

interface AuthContextValue {
  user: (JwtPayload & { exp?: number }) | null
  loading: boolean
  login: (username: string, password: string) => Promise<JwtPayload>
  loginEstudiante: (carnet: string, pin: string) => Promise<JwtPayload>
  loginDemo: (rol: 'admin' | 'guardia' | 'estudiante') => Promise<JwtPayload>
  logout: () => void
  hasRole: (role: 'admin' | 'guardia' | 'estudiante') => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function getInitialUser(): (JwtPayload & { exp?: number }) | null {
  if (typeof window === 'undefined') return null
  const token = getToken()
  if (!token) return null
  const decoded = decodeToken(token)
  if (decoded && !isTokenExpired(decoded)) return decoded as JwtPayload & { exp?: number }
  clearToken()
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Lazy initializer runs once on mount (client-side) — no effect, no cascading render.
  const [user, setUser] = useState<(JwtPayload & { exp?: number }) | null>(getInitialUser)
  const [loading, setLoading] = useState(false)

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiFetch<LoginResponse>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    if (res?.token) {
      setToken(res.token)
      const decoded = decodeToken(res.token)
      if (decoded) {
        setUser(decoded as JwtPayload & { exp?: number })
        return decoded
      }
    }
    throw { error: 'Respuesta inválida del servidor', status: 500 } as any
  }, [])

  const loginEstudiante = useCallback(async (carnet: string, pin: string) => {
    const res = await apiFetch<{ token: string }>('/api/auth-estudiante', {
      method: 'POST',
      body: JSON.stringify({ carnet, pin }),
    })
    if (res?.token) {
      setToken(res.token)
      const decoded = decodeToken(res.token)
      if (decoded) {
        setUser(decoded as JwtPayload & { exp?: number })
        return decoded
      }
    }
    throw { error: 'Respuesta inválida del servidor', status: 500 } as any
  }, [])

  const loginDemo = useCallback(async (rol: 'admin' | 'guardia' | 'estudiante') => {
    if (rol === 'estudiante') {
      return loginEstudiante('EST-2026-0001', '1234')
    }
    const credenciales = rol === 'admin'
      ? { username: 'admin', password: 'adminpassword' }
      : { username: 'jose.cordonero', password: '12345' }
    return login(credenciales.username, credenciales.password)
  }, [login, loginEstudiante])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  const hasRole = useCallback(
    (role: 'admin' | 'guardia' | 'estudiante') => {
      if (!user) return false
      if (user.rol === 'admin') return true
      return user.rol === role
    },
    [user]
  )

  return (
    <AuthContext.Provider value={{ user, loading, login, loginEstudiante, loginDemo, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
