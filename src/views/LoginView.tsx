'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useNav } from '@/lib/nav'
import { User, Lock, AlertTriangle, Loader2, GraduationCap, ShieldCheck, IdCard, Eye, EyeOff, Zap } from 'lucide-react'

const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const VERDE = '#5AB24B'
const VERDE_OSCURO = '#3F8A33'
const NEGRO = '#000000'

type LoginTab = 'personal' | 'estudiante'

// ============================================================
// PasswordToggle — Botón de mostrar/ocultar contraseña reusable
// ============================================================
function PasswordToggle({ show, onToggle, disabled }: { show: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      tabIndex={-1}
      style={{
        position: 'absolute',
        right: '0.75rem',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        padding: '0.25rem',
        color: '#706F6F',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.5 : 1,
        transition: 'color 0.2s',
      }}
      onMouseEnter={(e) => !disabled && (e.currentTarget.style.color = '#009DD5')}
      onMouseLeave={(e) => (e.currentTarget.style.color = '#706F6F')}
    >
      {show ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  )
}

export function LoginView() {
  const { login, loginEstudiante, loginDemo, user } = useAuth()
  const { setView } = useNav()
  const [tab, setTab] = useState<LoginTab>('personal')

  // Campos login personal
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  // Campos login estudiante
  const [carnet, setCarnet] = useState('')
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      redirectUser(user.rol)
    }
  }, [user])

  function redirectUser(rol: 'admin' | 'guardia' | 'estudiante') {
    if (rol === 'admin') setView('admin-dashboard')
    else if (rol === 'guardia') setView('guardia-lector')
    else if (rol === 'estudiante') setView('estudiante-carnet')
  }

  // Login personal (admin/guardia)
  async function onSubmitPersonal(e: React.FormEvent) {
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

  // Login estudiante
  async function onSubmitEstudiante(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!carnet.trim() || !pin.trim()) {
      setError('Por favor ingrese carnet y PIN')
      return
    }
    setLoading(true)
    try {
      const u = await loginEstudiante(carnet.trim().toUpperCase(), pin.trim())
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
      alignItems: 'flex-start',
      justifyContent: 'center',
      position: 'relative',
      overflowY: 'auto',
      overflowX: 'hidden',
      padding: '1rem',
      WebkitOverflowScrolling: 'touch',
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
          padding: '2rem',
          margin: 'auto',
          position: 'relative',
          zIndex: 1,
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 70px rgba(0, 0, 0, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Header con logo de la universidad */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: 72,
            height: 72,
            margin: '0 auto 1rem',
            borderRadius: 14,
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(0, 157, 213, 0.15)',
            border: '2px solid #E0E2E5',
            overflow: 'hidden',
          }}>
            <img
              src="/logo-unmrma.png"
              alt="Logo Universidad"
              style={{ width: '80%', height: '80%', objectFit: 'contain' }}
            />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: NEGRO, marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
            Control de Asistencia
          </h2>
          <p style={{ fontSize: '0.6875rem', color: '#706F6F', fontWeight: 500, marginBottom: '0.125rem' }}>
            Universidad Nacional Multidisciplinaria
          </p>
          <p style={{ fontSize: '0.6875rem', color: '#A8A7A7', fontWeight: 500 }}>
            Ricardo Morales Avilés
          </p>
        </div>

        {/* Tabs: Personal / Estudiante */}
        <div style={{
          display: 'flex',
          gap: '0.375rem',
          padding: '0.25rem',
          background: '#F5F8FA',
          borderRadius: 10,
          marginBottom: '1.25rem',
        }}>
          <button
            type="button"
            onClick={() => { setTab('personal'); setError('') }}
            style={{
              flex: 1, padding: '0.625rem 0.5rem',
              borderRadius: 8,
              background: tab === 'personal' ? '#FFFFFF' : 'transparent',
              color: tab === 'personal' ? AZUL : '#706F6F',
              border: 'none',
              fontWeight: 600, fontSize: '0.75rem',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem',
              boxShadow: tab === 'personal' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <ShieldCheck size={14} /> Personal
          </button>
          <button
            type="button"
            onClick={() => { setTab('estudiante'); setError('') }}
            style={{
              flex: 1, padding: '0.625rem 0.5rem',
              borderRadius: 8,
              background: tab === 'estudiante' ? '#FFFFFF' : 'transparent',
              color: tab === 'estudiante' ? VERDE : '#706F6F',
              border: 'none',
              fontWeight: 600, fontSize: '0.75rem',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem',
              boxShadow: tab === 'estudiante' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <GraduationCap size={14} /> Estudiante
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(220, 53, 69, 0.06)',
            border: '1.5px solid rgba(220, 53, 69, 0.2)',
            borderRadius: 10,
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#B02A37',
            fontSize: '0.8125rem',
            fontWeight: 500,
          }}>
            <AlertTriangle size={16} style={{ flexShrink: 0 }} />
            {error}
          </div>
        )}

        {/* Form Personal */}
        {tab === 'personal' && (
          <form onSubmit={onSubmitPersonal}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block', fontSize: '0.6875rem', color: NEGRO,
                marginBottom: '0.375rem', fontWeight: 600,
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
                  placeholder="Tu usuario"
                  autoComplete="username"
                  style={{ paddingLeft: '2.5rem' }}
                  disabled={loading}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{
                display: 'block', fontSize: '0.6875rem', color: NEGRO,
                marginBottom: '0.375rem', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                Contraseña
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-glass"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tu contraseña"
                  autoComplete="current-password"
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                  disabled={loading}
                />
                <PasswordToggle show={showPassword} onToggle={() => setShowPassword(!showPassword)} disabled={loading} />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
            >
              {loading ? (
                <><Loader2 size={18} className="spin" /> Ingresando...</>
              ) : (
                <>Ingresar</>
              )}
            </button>
          </form>
        )}

        {/* Form Estudiante */}
        {tab === 'estudiante' && (
          <form onSubmit={onSubmitEstudiante}>
            <div style={{
              background: 'rgba(90, 178, 75, 0.06)',
              border: '1px solid rgba(90, 178, 75, 0.2)',
              borderRadius: 10,
              padding: '0.625rem 0.875rem',
              marginBottom: '1rem',
              fontSize: '0.75rem',
              color: '#3F8A33',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <IdCard size={14} style={{ flexShrink: 0 }} />
              Ingresa con tu carnet y PIN para ver tu credencial digital
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block', fontSize: '0.6875rem', color: NEGRO,
                marginBottom: '0.375rem', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                Carnet
              </label>
              <div style={{ position: 'relative' }}>
                <IdCard size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
                <input
                  type="text"
                  className="input-glass"
                  value={carnet}
                  onChange={(e) => setCarnet(e.target.value.toUpperCase())}
                  placeholder="EJ: EST-2026-0001"
                  autoComplete="username"
                  style={{ paddingLeft: '2.5rem', textTransform: 'uppercase' }}
                  disabled={loading}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{
                display: 'block', fontSize: '0.6875rem', color: NEGRO,
                marginBottom: '0.375rem', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                PIN
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#706F6F' }} />
                <input
                  type={showPin ? 'text' : 'password'}
                  className="input-glass"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="4-6 dígitos"
                  autoComplete="current-password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem', letterSpacing: showPin ? '0.3em' : '0.5em' }}
                  disabled={loading}
                />
                <PasswordToggle show={showPin} onToggle={() => setShowPin(!showPin)} disabled={loading} />
              </div>
            </div>

            <button
              type="submit"
              className="btn-success"
              disabled={loading}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}
            >
              {loading ? (
                <><Loader2 size={18} className="spin" /> Ingresando...</>
              ) : (
                <>Ver mi Carnet</>
              )}
            </button>
          </form>
        )}

        {/* Botones Demo Instantáneo */}
        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid #E8EAEC',
        }}>
          <div style={{
            fontSize: '0.625rem',
            color: '#A8A7A7',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            textAlign: 'center',
            marginBottom: '0.625rem',
          }}>
            ⚡ Acceso rápido para demostraciones
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {/* Admin */}
            <button
              type="button"
              onClick={async () => {
                setError('')
                setLoading(true)
                try {
                  const u = await loginDemo('admin')
                  redirectUser(u.rol)
                } catch (err: any) {
                  setError(err?.error || 'Error en demo admin')
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
              style={{
                flex: 1, padding: '0.625rem 0.5rem',
                background: 'rgba(0, 157, 213, 0.08)',
                color: AZUL_OSCURO,
                border: '1.5px solid rgba(0, 157, 213, 0.25)',
                borderRadius: 8,
                fontWeight: 600, fontSize: '0.6875rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.background = AZUL
                  e.currentTarget.style.color = '#FFFFFF'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(0, 157, 213, 0.08)'
                e.currentTarget.style.color = AZUL_OSCURO
              }}
            >
              <ShieldCheck size={13} />
              Admin
            </button>

            {/* Guardia */}
            <button
              type="button"
              onClick={async () => {
                setError('')
                setLoading(true)
                try {
                  const u = await loginDemo('guardia')
                  redirectUser(u.rol)
                } catch (err: any) {
                  setError(err?.error || 'Error en demo guardia')
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
              style={{
                flex: 1, padding: '0.625rem 0.5rem',
                background: 'rgba(112, 111, 111, 0.08)',
                color: '#404040',
                border: '1.5px solid rgba(112, 111, 111, 0.25)',
                borderRadius: 8,
                fontWeight: 600, fontSize: '0.6875rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.background = '#706F6F'
                  e.currentTarget.style.color = '#FFFFFF'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(112, 111, 111, 0.08)'
                e.currentTarget.style.color = '#404040'
              }}
            >
              <User size={13} />
              Guardia
            </button>

            {/* Estudiante */}
            <button
              type="button"
              onClick={async () => {
                setError('')
                setLoading(true)
                try {
                  const u = await loginDemo('estudiante')
                  redirectUser(u.rol)
                } catch (err: any) {
                  setError(err?.error || 'Error en demo estudiante')
                } finally {
                  setLoading(false)
                }
              }}
              disabled={loading}
              style={{
                flex: 1, padding: '0.625rem 0.5rem',
                background: 'rgba(90, 178, 75, 0.08)',
                color: VERDE_OSCURO,
                border: '1.5px solid rgba(90, 178, 75, 0.25)',
                borderRadius: 8,
                fontWeight: 600, fontSize: '0.6875rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.background = VERDE
                  e.currentTarget.style.color = '#FFFFFF'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(90, 178, 75, 0.08)'
                e.currentTarget.style.color = VERDE_OSCURO
              }}
            >
              <GraduationCap size={13} />
              Estudiante
            </button>
          </div>
          <div style={{
            fontSize: '0.5625rem',
            color: '#B0B5B8',
            textAlign: 'center',
            marginTop: '0.5rem',
            fontWeight: 500,
          }}>
            Entrada directa sin escribir credenciales
          </div>
        </div>

        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid #E8EAEC',
          fontSize: '0.6875rem',
          color: '#A8A7A7',
          textAlign: 'center',
          fontWeight: 500,
        }}>
          Sistema de Control de Asistencia · v1.1.0
        </div>
      </div>
    </div>
  )
}
