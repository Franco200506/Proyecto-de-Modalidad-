'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { ShieldCheck, User, Lock, AlertTriangle, Loader2 } from 'lucide-react'

export function LoginView() {
  const { login, user } = useAuth()
  const { setView } = useNav()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      redirectUser(user.rol)
    }
  }, [user])

  function redirectUser(rol: 'admin' | 'guardia') {
    if (rol === 'admin') setView('admin-dashboard')
    else if (rol === 'guardia') setView('guardia-lector')
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Por favor ingrese usuario y contraseña')
      return
    }
    setLoading(true)
    try {
      const u = await login(username.trim(), password)
      redirectUser(u.rol)
    } catch (err: any) {
      setError(err?.error || 'Error al iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0f172a',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background glow spheres */}
      <div
        style={{
          position: 'absolute',
          top: '-100px',
          left: '-100px',
          width: '400px',
          height: '400px',
          background: '#3b82f6',
          opacity: 0.15,
          filter: 'blur(100px)',
          borderRadius: '50%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-100px',
          right: '-100px',
          width: '400px',
          height: '400px',
          background: '#8b5cf6',
          opacity: 0.15,
          filter: 'blur(100px)',
          borderRadius: '50%',
        }}
      />

      <div
        className="glass-card-strong fade-in"
        style={{
          maxWidth: 420,
          width: '100%',
          padding: '2.5rem',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: 64,
              height: 64,
              margin: '0 auto 1rem',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
            }}
          >
            <ShieldCheck size={36} color="white" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>
            Control de Asistencia
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            Inicia sesión para acceder al sistema
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#f87171',
              fontSize: '0.875rem',
            }}
          >
            <AlertTriangle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8125rem', color: '#cbd5e1', marginBottom: '0.375rem', fontWeight: 500 }}>
              Usuario
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
              />
              <input
                type="text"
                className="input-glass"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
                autoComplete="username"
                style={{ paddingLeft: '2.25rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.8125rem', color: '#cbd5e1', marginBottom: '0.375rem', fontWeight: 500 }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
              />
              <input
                type="password"
                className="input-glass"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
                style={{ paddingLeft: '2.25rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="spin" />
                Ingresando...
              </>
            ) : (
              'Ingresar'
            )}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            fontSize: '0.75rem',
            color: '#64748b',
            textAlign: 'center',
          }}
        >
          <div style={{ marginBottom: '0.25rem' }}>
            <strong style={{ color: '#94a3b8' }}>Admin:</strong> admin / adminpassword
          </div>
          <div>
            <strong style={{ color: '#94a3b8' }}>Guardia:</strong> guardia / guardiapassword
          </div>
        </div>
      </div>
    </div>
  )
}
