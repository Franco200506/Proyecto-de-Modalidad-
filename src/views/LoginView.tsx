'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { User, Lock, AlertTriangle, Loader2 } from 'lucide-react'

const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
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
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${AZUL} 0%, ${AZUL_OSCURO} 50%, ${VERDE_OSCURO} 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Patrón decorativo sutil */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 15% 25%, rgba(255,255,255,0.06) 0%, transparent 50%),
          radial-gradient(circle at 85% 75%, rgba(90, 178, 75, 0.08) 0%, transparent 50%)
        `,
      }} />

      {/* Banda lateral decorativa */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: 6, background: VERDE,
      }} />

      <div
        className="fade-in"
        style={{
          maxWidth: 420,
          width: '100%',
          padding: '2.75rem',
          position: 'relative',
          zIndex: 1,
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Header con logo de la universidad */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div style={{
            width: 90,
            height: 90,
            margin: '0 auto 1.25rem',
            borderRadius: 16,
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(0, 157, 213, 0.15)',
            border: '2px solid #E0E2E5',
            overflow: 'hidden',
          }}>
            <img
              src="/logo-universidad.png"
              alt="Logo Universidad"
              style={{ width: '80%', height: '80%', objectFit: 'contain' }}
            />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: NEGRO, marginBottom: '0.375rem', letterSpacing: '-0.02em' }}>
            Control de Asistencia
          </h2>
          <p style={{ fontSize: '0.75rem', color: '#706F6F', fontWeight: 500, marginBottom: '0.125rem' }}>
            Universidad Nacional Multidisciplinaria
          </p>
          <p style={{ fontSize: '0.75rem', color: '#A8A7A7', fontWeight: 500 }}>
            Ricardo Morales Avilés
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.06)',
            border: '1.5px solid rgba(220, 53, 69, 0.2)',
            borderRadius: 10,
            padding: '0.875rem 1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            color: '#B02A37',
            fontSize: '0.8125rem',
            fontWeight: 500,
          }}>
            <AlertTriangle size={16} flexShrink={0} />
            {error}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{
              display: 'block', fontSize: '0.75rem', color: NEGRO,
              marginBottom: '0.5rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Usuario
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
              <input
                type="text"
                className="input-glass"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingrese su usuario"
                autoComplete="username"
                style={{ paddingLeft: '2.5rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.75rem' }}>
            <label style={{
              display: 'block', fontSize: '0.75rem', color: NEGRO,
              marginBottom: '0.5rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              Contraseña
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
              <input
                type="password"
                className="input-glass"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
                style={{ paddingLeft: '2.5rem' }}
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.875rem' }}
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

        <div style={{
          marginTop: '1.75rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid #E8EAEC',
          fontSize: '0.75rem',
          color: '#706F6F',
          textAlign: 'center',
          fontWeight: 500,
        }}>
          <div style={{ marginBottom: '0.375rem' }}>
            <strong style={{ color: NEGRO }}>Admin:</strong> admin / adminpassword
          </div>
          <div>
            <strong style={{ color: NEGRO }}>Guardia:</strong> jose.cordonero / 12345
          </div>
        </div>
      </div>
    </div>
  )
}
