'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { ShieldCheck, User, Lock, AlertTriangle, Loader2 } from 'lucide-react'

// Paleta corporativa
const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const AZUL_CLARO = '#4DBBE5'
const VERDE = '#5AB24B'
const VERDE_OSCURO = '#3F8A33'
const NEGRO = '#000000'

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
        background: `linear-gradient(135deg, ${AZUL} 0%, ${AZUL_OSCURO} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Banda decorativa lateral verde */}
      <div
        style={{
          position: 'absolute',
          left: 0, top: 0, bottom: 0,
          width: 8,
          background: VERDE,
        }}
      />

      <div
        className="fade-in"
        style={{
          maxWidth: 440,
          width: '100%',
          padding: '2.5rem',
          position: 'relative',
          zIndex: 1,
          background: AZUL_CLARO,
          borderRadius: 16,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4)',
          border: `2px solid ${VERDE}`,
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              width: 72,
              height: 72,
              margin: '0 auto 1rem',
              borderRadius: '50%',
              background: VERDE,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 25px rgba(90, 178, 75, 0.5)',
              border: `3px solid ${VERDE_OSCURO}`,
            }}
          >
            <ShieldCheck size={36} color={NEGRO} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: NEGRO, marginBottom: '0.5rem' }}>
            Control de Asistencia
          </h2>
          <p style={{ fontSize: '0.875rem', color: NEGRO, fontWeight: 500 }}>
            Inicia sesión para acceder al sistema
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(220, 53, 69, 0.15)',
              border: '1px solid #DC3545',
              borderRadius: 8,
              padding: '0.75rem 1rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: NEGRO,
              fontSize: '0.875rem',
              fontWeight: 600,
            }}
          >
            <AlertTriangle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block', fontSize: '0.8125rem', color: NEGRO,
              marginBottom: '0.375rem', fontWeight: 700,
            }}>
              Usuario
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: NEGRO }}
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
            <label style={{
              display: 'block', fontSize: '0.8125rem', color: NEGRO,
              marginBottom: '0.375rem', fontWeight: 700,
            }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: NEGRO }}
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
            borderTop: `1px solid ${AZUL_OSCURO}`,
            fontSize: '0.75rem',
            color: NEGRO,
            textAlign: 'center',
            fontWeight: 500,
          }}
        >
          <div style={{ marginBottom: '0.25rem' }}>
            <strong>Admin:</strong> admin / adminpassword
          </div>
          <div>
            <strong>Guardia:</strong> jose.cordonero / 12345
          </div>
        </div>
      </div>
    </div>
  )
}
