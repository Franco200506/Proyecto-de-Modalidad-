'use client'
/**
 * BuscadorQrView — Nueva vista dedicada para generar QR y carnet
 * a partir del ingreso manual de un carnet.
 *
 * Flujo:
 * 1. Usuario ingresa un carnet (formato EST-YYYY-NNNN)
 * 2. Se valida el formato antes de la petición
 * 3. Se consultan datos del estudiante + QR en paralelo
 * 4. Se muestra CredentialCardV2 + botones de descarga/impresión
 * 5. Manejo de errores: carnet no encontrado, formato inválido, red
 */
import { useState, useCallback } from 'react'
import { apiFetch } from '@/lib/api-client'
import type { Estudiante } from '@/lib/types'
import { CredentialCardV2, imprimirCredencialV2 } from '@/components/feature/CredentialCardV2'
import {
  QrCode, Search, Download, Printer, RotateCcw, AlertCircle, Loader2,
} from 'lucide-react'

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'success'; estudiante: Estudiante; qrDataUrl: string }
  | { kind: 'error'; message: string; hint?: string }

const CARNET_REGEX = /^EST-\d{4}-\d{4}$/

export function BuscadorQrView() {
  const [carnetInput, setCarnetInput] = useState('')
  const [state, setState] = useState<SearchState>({ kind: 'idle' })

  const generar = useCallback(async () => {
    const carnet = carnetInput.trim().toUpperCase()

    if (!carnet) {
      setState({ kind: 'error', message: 'Ingresa un carnet para continuar', hint: 'El formato esperado es EST-YYYY-NNNN' })
      return
    }

    if (!CARNET_REGEX.test(carnet)) {
      setState({
        kind: 'error',
        message: 'Formato de carnet inválido',
        hint: 'Debe seguir el patrón EST-YYYY-NNNN (ejemplo: EST-2026-0001)',
      })
      return
    }

    setState({ kind: 'loading' })

    try {
      // Consultas en paralelo para optimizar tiempo
      const [estudiante, qrRes] = await Promise.all([
        apiFetch<Estudiante>(`/api/estudiantes/carnet/${carnet}`),
        apiFetch<{ qrDataUrl: string }>('/api/qr/generar', {
          method: 'POST',
          body: JSON.stringify({ carnet }),
        }),
      ])

      setState({ kind: 'success', estudiante, qrDataUrl: qrRes.qrDataUrl })
    } catch (err: any) {
      const status = err?.status
      if (status === 404) {
        setState({
          kind: 'error',
          message: `No se encontró estudiante con carnet ${carnet}`,
          hint: 'Verifica que el carnet esté correctamente escrito e intenta nuevamente',
        })
      } else if (status === 401 || status === 403) {
        setState({
          kind: 'error',
          message: 'No tienes permisos para realizar esta acción',
          hint: 'Inicia sesión nuevamente con una cuenta de administrador',
        })
      } else if (!navigator.onLine) {
        setState({
          kind: 'error',
          message: 'Error de conexión',
          hint: 'Verifica tu red e inténtalo de nuevo',
        })
      } else {
        setState({
          kind: 'error',
          message: err?.error || 'Error del servidor. Inténtalo más tarde.',
        })
      }
    }
  }, [carnetInput])

  function descargarQR() {
    if (state.kind !== 'success') return
    const a = document.createElement('a')
    a.href = state.qrDataUrl
    a.download = `QR_${state.estudiante.carnet}.png`
    a.click()
  }

  function buscarOtro() {
    setCarnetInput('')
    setState({ kind: 'idle' })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      generar()
    }
  }

  const isLoading = state.kind === 'loading'
  const isSuccess = state.kind === 'success'
  const isError = state.kind === 'error'
  const isIdle = state.kind === 'idle'

  return (
    <div style={{ padding: '2rem', maxWidth: 720, margin: '0 auto' }} className="fade-in">
      {/* Encabezado */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 600, color: '#f8fafc', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', letterSpacing: '-0.025em' }}>
        <QrCode size={26} className="text-blue-400" />
        Generador de Carnet por Carnet
      </h1>
      <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 2rem' }}>
        Ingresa el carnet del estudiante para generar su credencial al instante.
      </p>

      {/* Tarjeta de búsqueda */}
      <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
        <label
          htmlFor="carnet-input"
          style={{
            display: 'block',
            fontSize: '0.6875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: 600,
            color: '#94a3b8',
            marginBottom: '0.625rem',
          }}
        >
          Carnet del estudiante
        </label>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
          <input
            id="carnet-input"
            type="text"
            className="input-glass"
            placeholder="EST-2026-0001"
            value={carnetInput}
            onChange={(e) => setCarnetInput(e.target.value.toUpperCase())}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            style={{
              fontFamily: 'Courier New, monospace',
              fontSize: '1rem',
              padding: '0.875rem 1rem',
              flex: 1,
              borderColor: isError && state.kind === 'error' && state.message.includes('formato', 'Formato')
                ? 'rgba(239, 68, 68, 0.5)'
                : undefined,
            }}
            autoFocus
          />
          <button
            className="btn-primary"
            onClick={generar}
            disabled={isLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.875rem 1.5rem',
              minWidth: 120,
              justifyContent: 'center',
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Generando...</span>
              </>
            ) : (
              <>
                <Search size={16} />
                <span>Generar</span>
              </>
            )}
          </button>
        </div>

        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.625rem' }}>
          Formato esperado: EST-YYYY-NNNN (ejemplo: EST-2026-0001)
        </div>
      </div>

      {/* Zona de resultado */}
      {isIdle && (
        <div
          className="glass-card"
          style={{
            padding: '3.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#475569',
            textAlign: 'center',
          }}
        >
          <QrCode size={56} style={{ opacity: 0.4, marginBottom: '1rem' }} />
          <div style={{ fontSize: '0.9375rem', color: '#64748b', fontWeight: 500 }}>
            Ingresa un carnet para generar la credencial
          </div>
          <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: '0.375rem' }}>
            La credencial se generará automáticamente al presionar Enter o el botón Generar
          </div>
        </div>
      )}

      {isError && state.kind === 'error' && (
        <div
          className="glass-card"
          style={{
            padding: '1.75rem',
            borderColor: 'rgba(239, 68, 68, 0.3)',
            background: 'rgba(239, 68, 68, 0.05)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
            <AlertCircle size={24} className="text-red-400" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: '#f87171', marginBottom: '0.375rem' }}>
                {state.message}
              </div>
              {state.hint && (
                <div style={{ fontSize: '0.875rem', color: '#94a3b8', lineHeight: 1.5 }}>
                  {state.hint}
                </div>
              )}
            </div>
          </div>
          <button
            className="btn-secondary"
            onClick={buscarOtro}
            style={{
              marginTop: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              marginLeft: 'auto',
            }}
          >
            <RotateCcw size={14} />
            Intentar de nuevo
          </button>
        </div>
      )}

      {isSuccess && state.kind === 'success' && (
        <div className="slide-in">
          {/* Credencial generada */}
          <div
            className="glass-card"
            style={{
              padding: '1.75rem',
              display: 'flex',
              justifyContent: 'center',
              marginBottom: '1.25rem',
            }}
          >
            <CredentialCardV2 estudiante={state.estudiante} qrDataUrl={state.qrDataUrl} />
          </div>

          {/* Botones de acción */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 600,
                color: '#94a3b8',
                marginBottom: '0.875rem',
              }}
            >
              Acciones disponibles
            </div>
            <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
              <button
                className="btn-secondary"
                onClick={descargarQR}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <Download size={16} />
                Descargar QR (PNG)
              </button>
              <button
                className="btn-primary"
                onClick={() => imprimirCredencialV2(state.estudiante, state.qrDataUrl)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <Printer size={16} />
                Imprimir Carnet
              </button>
              <button
                className="btn-secondary"
                onClick={buscarOtro}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 180, justifyContent: 'center' }}
              >
                <RotateCcw size={16} />
                Buscar Otro
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
