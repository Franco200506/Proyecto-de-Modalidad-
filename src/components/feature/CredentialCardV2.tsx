'use client'
/**
 * CredentialCardV2 — Carnet estudiantil estilo tarjeta bancaria con foto.
 *
 * Mejoras:
 * - Foto del estudiante (opcional, muestra iniciales si no hay)
 * - Universidad configurable
 * - Color de tarjeta personalizable (8 opciones)
 * - Dimensiones: 540x340px (proporción ISO/IEC 7810 ID-1, 1.586:1)
 */
import type { Estudiante, ColorTarjeta } from '@/lib/types'
import { COLORES_TARJETA } from '@/lib/types'
import { GraduationCap } from 'lucide-react'

interface CredentialCardV2Props {
  estudiante: Estudiante
  qrDataUrl: string
}

// Mapeo de estado a color de badge (independiente del color de la tarjeta)
const ESTADO_COLORS: Record<string, string> = {
  activo: '#8FCB82',
  suspendido: '#F5A623',
  inactivo: '#000000',
}

const ESTADO_LABELS: Record<string, string> = {
  activo: 'ACTIVO',
  suspendido: 'SUSPENDIDO',
  inactivo: 'INACTIVO',
}

function getPalette(color: ColorTarjeta | undefined) {
  return COLORES_TARJETA.find((c) => c.value === color) || COLORES_TARJETA[0]
}

// Genera iniciales del nombre para mostrar cuando no hay foto
function getIniciales(nombre: string, apellido: string): string {
  const n = (nombre || '').trim().charAt(0).toUpperCase()
  const a = (apellido || '').trim().charAt(0).toUpperCase()
  return `${n}${a}` || '?'
}

export function CredentialCardV2({ estudiante }: CredentialCardV2Props) {
  const palette = getPalette(estudiante.color_tarjeta)
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad de Control'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div
      style={{
        width: 540,
        height: 340,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%)`,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px #007BA8',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        fontFamily: "'Inter', sans-serif",
        color: 'white',
      }}
    >
      {/* Patrón decorativo sutil de fondo */}
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '60%',
          height: '200%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
          transform: 'rotate(-15deg)',
        }}
      />

      {/* Zona izquierda: 60% = 324px */}
      <div
        style={{
          width: 324,
          padding: '24px 20px 0 24px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Header: logo + texto universidad */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <div
            style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <GraduationCap size={16} color="white" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{
              fontSize: 9, fontWeight: 700,
              letterSpacing: '0.1em', color: 'white',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {universidad.toUpperCase()}
            </div>
            <div style={{
              fontSize: 8, fontWeight: 400,
              color: 'rgba(255, 255, 255, 0.6)',
              letterSpacing: '0.05em',
            }}>
              CREDENCIAL ESTUDIANTIL
            </div>
          </div>
        </div>

        {/* Fila con foto + datos básicos */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem', alignItems: 'flex-start' }}>
          {/* Foto del estudiante o iniciales */}
          <div
            style={{
              width: 72, height: 72, borderRadius: 8,
              overflow: 'hidden', flexShrink: 0,
              background: estudiante.foto ? 'white' : 'rgba(255, 255, 255, 0.15)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {estudiante.foto ? (
              <img
                src={estudiante.foto}
                alt={`Foto ${estudiante.nombre}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <span style={{
                fontSize: 26, fontWeight: 700, color: 'white',
                letterSpacing: '0.05em',
              }}>
                {iniciales}
              </span>
            )}
          </div>

          {/* Datos principales */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 9, fontWeight: 600,
              color: 'rgba(255, 255, 255, 0.5)',
              letterSpacing: '0.1em', textTransform: 'uppercase',
              marginBottom: '0.125rem',
            }}>
              ESTUDIANTE
            </div>
            <div style={{
              fontSize: 19, fontWeight: 700, color: 'white',
              lineHeight: 1.15, marginBottom: '0.25rem',
              wordBreak: 'break-word',
            }}>
              {estudiante.nombre} {estudiante.apellido}
            </div>
            <div style={{
              fontSize: 11, fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.8)',
              lineHeight: 1.3,
            }}>
              {estudiante.carrera}
            </div>
          </div>
        </div>

        {/* Chip dorado decorativo */}
        <div
          style={{
            width: 40, height: 30,
            borderRadius: 5,
            background: `linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%)`,
            marginBottom: '0.75rem',
            position: 'relative',
            boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.3), inset 0 -1px 2px rgba(0, 0, 0, 0.3)',
          }}
        >
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0, height: 1,
            background: 'rgba(0, 0, 0, 0.2)',
          }} />
          <div style={{
            position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1,
            background: 'rgba(0, 0, 0, 0.2)',
          }} />
        </div>

        {/* Carnet estilo número de tarjeta */}
        <div style={{
          fontSize: 15, fontWeight: 500,
          fontFamily: "'Courier New', monospace",
          color: '#4DBBE5',
          letterSpacing: '0.15em',
          marginBottom: '0.25rem',
        }}>
          {estudiante.carnet}
        </div>

        {/* Espaciador flexible */}
        <div style={{ flex: 1 }} />

        {/* Banda magnética visual */}
        <div
          style={{
            height: 24,
            margin: '0 -24px 0 -24px',
            background: 'linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%)',
            position: 'relative',
          }}
        >
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0, height: 1,
            background: '#FFFFFF',
          }} />
        </div>
      </div>

      {/* Zona derecha: 40% = 216px (QR + estado) */}
      <div
        style={{
          width: 216,
          padding: '24px 20px 20px 12px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Etiqueta superior */}
        <div style={{
          fontSize: 8, fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.5)',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          textAlign: 'center', lineHeight: 1.4,
        }}>
          ESCANEAR PARA
          <br />
          REGISTRAR ASISTENCIA
        </div>

        {/* QR centrado */}
        <div
          style={{
            background: 'white',
            padding: 10,
            borderRadius: 10,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {/* qrDataUrl se pasa como prop, pero aquí lo manejamos vía children */}
          <QrImage estudiante={estudiante} />
        </div>

        {/* Badge de estado */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center', gap: '0.375rem',
            padding: '0.375rem 0.875rem',
            borderRadius: 12,
            background: `${estadoColor}22`,
            border: `1px solid ${estadoColor}55`,
            color: estadoColor,
            fontSize: 10, fontWeight: 700,
            letterSpacing: '0.1em', textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 6, height: 6, borderRadius: '50%',
              background: estadoColor,
              display: 'inline-block',
            }}
          />
          {estadoLabel}
        </div>
      </div>
    </div>
  )
}

// Componente interno para el QR (lo gestiona el padre mediante contexto)
function QrImage({ estudiante }: { estudiante: Estudiante }) {
  // Este componente se usa cuando se quiere mostrar el QR
  // Pero como el QR viene del padre, usamos un truco: el padre inyecta qrDataUrl
  // Solución: el componente CredentialCardV2 acepta qrDataUrl directamente
  return null
}

/**
 * Versión que acepta qrDataUrl como prop (la que se usa realmente)
 */
export function CredentialCardV2WithQR({ estudiante, qrDataUrl }: { estudiante: Estudiante; qrDataUrl: string }) {
  const palette = getPalette(estudiante.color_tarjeta)
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad de Control'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div
      style={{
        width: 540,
        height: 340,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%)`,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px #007BA8',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        fontFamily: "'Inter', sans-serif",
        color: 'white',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '60%',
          height: '200%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)',
          transform: 'rotate(-15deg)',
        }}
      />

      {/* Zona izquierda */}
      <div style={{ width: 324, padding: '24px 20px 0 24px', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
        {/* Header universidad */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <GraduationCap size={16} color="white" />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: 'white',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {universidad.toUpperCase()}
            </div>
            <div style={{
              fontSize: 8, fontWeight: 400, color: 'rgba(255, 255, 255, 0.6)',
              letterSpacing: '0.05em',
            }}>
              CREDENCIAL ESTUDIANTIL
            </div>
          </div>
        </div>

        {/* Foto + datos */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem', alignItems: 'flex-start' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 8,
            overflow: 'hidden', flexShrink: 0,
            background: estudiante.foto ? 'white' : 'rgba(255, 255, 255, 0.15)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {estudiante.foto ? (
              <img src={estudiante.foto} alt={`Foto ${estudiante.nombre}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <span style={{ fontSize: 26, fontWeight: 700, color: 'white', letterSpacing: '0.05em' }}>
                {iniciales}
              </span>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(255, 255, 255, 0.5)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.125rem' }}>
              ESTUDIANTE
            </div>
            <div style={{ fontSize: 19, fontWeight: 700, color: 'white', lineHeight: 1.15, marginBottom: '0.25rem', wordBreak: 'break-word' }}>
              {estudiante.nombre} {estudiante.apellido}
            </div>
            <div style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.3 }}>
              {estudiante.carrera}
            </div>
          </div>
        </div>

        {/* Chip */}
        <div style={{
          width: 40, height: 30, borderRadius: 5,
          background: `linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%)`,
          marginBottom: '0.75rem', position: 'relative',
          boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.3), inset 0 -1px 2px rgba(0, 0, 0, 0.3)',
        }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: 'rgba(0, 0, 0, 0.2)' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1, background: 'rgba(0, 0, 0, 0.2)' }} />
        </div>

        {/* Carnet */}
        <div style={{
          fontSize: 15, fontWeight: 500, fontFamily: "'Courier New', monospace",
          color: '#4DBBE5', letterSpacing: '0.15em', marginBottom: '0.25rem',
        }}>
          {estudiante.carnet}
        </div>

        <div style={{ flex: 1 }} />

        {/* Banda magnética */}
        <div style={{
          height: 24, margin: '0 -24px 0 -24px',
          background: 'linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%)',
          position: 'relative',
        }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 1, background: '#FFFFFF' }} />
        </div>
      </div>

      {/* Zona derecha */}
      <div style={{
        width: 216, padding: '24px 20px 20px 12px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
        position: 'relative', zIndex: 1,
      }}>
        <div style={{
          fontSize: 8, fontWeight: 600, color: 'rgba(255, 255, 255, 0.5)',
          letterSpacing: '0.12em', textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.4,
        }}>
          ESCANEAR PARA<br />REGISTRAR ASISTENCIA
        </div>

        <div style={{
          background: 'white', padding: 10, borderRadius: 10,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR ${estudiante.carnet}`} style={{ width: 130, height: 130, display: 'block' }} />
          ) : (
            <div style={{
              width: 130, height: 130,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#000000', fontSize: 11,
            }}>
              Generando QR...
            </div>
          )}
        </div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
          padding: '0.375rem 0.875rem', borderRadius: 12,
          background: `${estadoColor}22`, border: `1px solid ${estadoColor}55`,
          color: estadoColor, fontSize: 10, fontWeight: 700,
          letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: estadoColor, display: 'inline-block' }} />
          {estadoLabel}
        </div>
      </div>
    </div>
  )
}

// Export por defecto: usa la versión con QR
export function CredentialCardV2Default({ estudiante, qrDataUrl }: { estudiante: Estudiante; qrDataUrl: string }) {
  return <CredentialCardV2WithQR estudiante={estudiante} qrDataUrl={qrDataUrl} />
}

/**
 * Genera el HTML para impresión de la credencial.
 */
export function imprimirCredencialV2(estudiante: Estudiante, qrDataUrl: string) {
  const w = window.open('', '_blank', 'width=720,height=520')
  if (!w) return

  const palette = getPalette(estudiante.color_tarjeta)
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad de Control'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)
  const fotoHtml = estudiante.foto
    ? `<img src="${estudiante.foto}" alt="Foto" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<span style="font-size:26px;font-weight:700;color:white;letter-spacing:0.05em;">${iniciales}</span>`

  w.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Credencial ${estudiante.carnet}</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        /* Configuración de página para impresión — sin márgenes */
        @page {
          size: landscape;
          margin: 0;
        }
        html, body {
          width: 100%;
          height: 100%;
          font-family: 'Inter', sans-serif;
          /* Forzar impresión de colores de fondo */
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
        body {
          background: white;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
        }
        .card {
          width: 540px;
          height: 340px;
          border-radius: 16px;
          background: linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%);
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          position: relative;
          overflow: hidden;
          display: flex;
          color: white;
          /* Forzar impresión del fondo */
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .card::before {
          content: '';
          position: absolute;
          top: -50%; right: -20%; width: 60%; height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%);
          transform: rotate(-15deg);
        }
        /* Banda lateral verde que identifica la credencial */
        .card::after {
          content: '';
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 6px;
          background: #5AB24B;
        }
        .left {
          width: 324px;
          padding: 20px 16px 0 22px;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 1;
        }
        .header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
        }
        .logo {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          border: 2px solid rgba(255,255,255,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 16px;
          font-weight: 800;
          color: white;
        }
        .uni-name {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: white;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }
        .uni-sub {
          font-size: 9px;
          font-weight: 600;
          color: rgba(255,255,255,0.85);
          letter-spacing: 0.05em;
        }
        .photo-row {
          display: flex;
          gap: 14px;
          margin-bottom: 14px;
          align-items: center;
        }
        .photo {
          width: 80px; height: 80px;
          border-radius: 8px;
          overflow: hidden;
          flex-shrink: 0;
          background: ${estudiante.foto ? 'white' : 'rgba(255,255,255,0.2)'};
          border: 3px solid rgba(255,255,255,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
        .info { flex: 1; min-width: 0; }
        .label {
          font-size: 9px;
          font-weight: 700;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 3px;
        }
        .name {
          font-size: 18px;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 4px;
          word-break: break-word;
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }
        .carrera {
          font-size: 11px;
          font-weight: 600;
          color: rgba(255,255,255,0.9);
          line-height: 1.3;
        }
        .chip {
          width: 42px; height: 32px;
          border-radius: 6px;
          background: linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%);
          margin-bottom: 10px;
          position: relative;
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.3);
        }
        .chip::before, .chip::after {
          content: '';
          position: absolute;
          background: rgba(0,0,0,0.2);
        }
        .chip::before { top: 50%; left: 0; right: 0; height: 1px; }
        .chip::after { top: 0; bottom: 0; left: 50%; width: 1px; }
        .carnet {
          font-size: 16px;
          font-weight: 700;
          font-family: 'Courier New', monospace;
          color: #4DBBE5;
          letter-spacing: 0.15em;
          margin-bottom: 4px;
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }
        .spacer { flex: 1; }
        .stripe {
          height: 26px;
          margin: 0 -22px;
          background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%);
          position: relative;
        }
        .stripe::after {
          content: '';
          position: absolute;
          top: 50%; left: 0; right: 0; height: 1px;
          background: rgba(255,255,255,0.06);
        }
        .right {
          width: 216px;
          padding: 20px 18px 18px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 1;
        }
        .hint {
          font-size: 9px;
          font-weight: 700;
          color: rgba(255,255,255,0.7);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          text-align: center;
          line-height: 1.4;
        }
        .qr-box {
          background: white;
          padding: 8px;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        .qr-box img {
          width: 130px; height: 130px;
          display: block;
        }
        .estado {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 12px;
          background: ${estadoColor}33;
          border: 1px solid ${estadoColor}77;
          color: ${estadoColor};
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .estado .dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: ${estadoColor};
        }
        /* Estilos específicos para impresión */
        @media print {
          body {
            background: white;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .card {
            box-shadow: none;
            margin: 0 auto;
          }
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="left">
          <div class="header">
            <div class="logo">U</div>
            <div>
              <div class="uni-name">${universidad.toUpperCase()}</div>
              <div class="uni-sub">CREDENCIAL ESTUDIANTIL</div>
            </div>
          </div>
          <div class="photo-row">
            <div class="photo">${fotoHtml}</div>
            <div class="info">
              <div class="label">ESTUDIANTE</div>
              <div class="name">${estudiante.nombre} ${estudiante.apellido}</div>
              <div class="carrera">${estudiante.carrera}</div>
            </div>
          </div>
          <div class="chip"></div>
          <div class="carnet">${estudiante.carnet}</div>
          <div class="spacer"></div>
          <div class="stripe"></div>
        </div>
        <div class="right">
          <div class="hint">ESCANEAR PARA<br>REGISTRAR ASISTENCIA</div>
          <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
          <div class="estado"><span class="dot"></span>${estadoLabel}</div>
        </div>
      </div>
      <script>window.onload = () => { setTimeout(() => window.print(), 300); }</script>
    </body>
    </html>
  `)
  w.document.close()
}
