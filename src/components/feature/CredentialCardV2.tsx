'use client'
/**
 * CredentialCardV2 — Carnet estudiantil estilo tarjeta bancaria.
 * Dimensiones: 540x340px (proporción ISO/IEC 7810 ID-1, 1.586:1).
 * Componente puro de presentación. Recibe datos por props.
 */
import type { Estudiante } from '@/lib/types'
import { GraduationCap } from 'lucide-react'

interface CredentialCardV2Props {
  estudiante: Estudiante
  qrDataUrl: string
}

// Paleta de gradientes por estado
const GRADIENTS: Record<string, { from: string; to: string; chip: string; label: string }> = {
  activo:     { from: '#1e3a8a', to: '#0f172a', chip: '#d4af37', label: 'ACTIVO' },
  suspendido: { from: '#78350f', to: '#451a03', chip: '#d4af37', label: 'SUSPENDIDO' },
  inactivo:   { from: '#374151', to: '#111827', chip: '#9ca3af', label: 'INACTIVO' },
}

const ESTADO_COLORS: Record<string, string> = {
  activo: '#34d399',
  suspendido: '#fbbf24',
  inactivo: '#94a3b8',
}

export function CredentialCardV2({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const palette = GRADIENTS[estudiante.estado] || GRADIENTS.activo
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo

  return (
    <div
      style={{
        width: 540,
        height: 340,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%)`,
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)',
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
          padding: '28px 24px 0 28px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Header: logo + texto universidad */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <GraduationCap size={18} color="white" />
          </div>
          <div>
            <div style={{
              fontSize: 10, fontWeight: 600,
              letterSpacing: '0.12em', color: 'white',
            }}>
              UNIVERSIDAD DE CONTROL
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

        {/* Chip dorado decorativo estilo tarjeta bancaria */}
        <div
          style={{
            width: 44, height: 32,
            borderRadius: 6,
            background: `linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%)`,
            marginBottom: '1.5rem',
            position: 'relative',
            boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.3), inset 0 -1px 2px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Líneas del chip */}
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0, height: 1,
            background: 'rgba(0, 0, 0, 0.2)',
          }} />
          <div style={{
            position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1,
            background: 'rgba(0, 0, 0, 0.2)',
          }} />
        </div>

        {/* Datos del estudiante */}
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: 11, fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.5)',
            letterSpacing: '0.1em', textTransform: 'uppercase',
            marginBottom: '0.25rem',
          }}>
            ESTUDIANTE
          </div>
          <div style={{
            fontSize: 22, fontWeight: 700, color: 'white',
            marginBottom: '0.625rem', lineHeight: 1.1,
          }}>
            {estudiante.nombre} {estudiante.apellido}
          </div>

          <div style={{
            fontSize: 13, fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.8)',
            marginBottom: '0.875rem',
          }}>
            {estudiante.carrera}
          </div>

          {/* Carnet estilo número de tarjeta */}
          <div style={{
            fontSize: 16, fontWeight: 500,
            fontFamily: "'Courier New', monospace",
            color: '#60a5fa',
            letterSpacing: '0.15em',
            marginBottom: '0.5rem',
          }}>
            {estudiante.carnet}
          </div>
        </div>

        {/* Banda magnética visual (decorativa, no funcional) */}
        <div
          style={{
            height: 28,
            margin: '0 -28px 0 -28px',
            background: 'linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%)',
            position: 'relative',
          }}
        >
          {/* Línea sutil del centro de la banda */}
          <div style={{
            position: 'absolute', top: '50%', left: 0, right: 0, height: 1,
            background: 'rgba(255, 255, 255, 0.04)',
          }} />
        </div>
      </div>

      {/* Zona derecha: 40% = 216px (QR + estado) */}
      <div
        style={{
          width: 216,
          padding: '28px 24px 28px 16px',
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
          fontSize: 9, fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.5)',
          letterSpacing: '0.12em', textTransform: 'uppercase',
          textAlign: 'center',
        }}>
          ESCANEAR PARA
          <br />
          REGISTRAR ASISTENCIA
        </div>

        {/* QR centrado */}
        <div
          style={{
            background: 'white',
            padding: 12,
            borderRadius: 12,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR ${estudiante.carnet}`}
              style={{ width: 144, height: 144, display: 'block' }}
            />
          ) : (
            <div
              style={{
                width: 144, height: 144,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#94a3b8', fontSize: 11,
              }}
            >
              Generando QR...
            </div>
          )}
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
          {palette.label}
        </div>
      </div>
    </div>
  )
}

/**
 * Genera el HTML para impresión de la credencial (abre nueva ventana).
 * Reutiliza el mismo diseño visual del componente.
 */
export function imprimirCredencialV2(estudiante: Estudiante, qrDataUrl: string) {
  const w = window.open('', '_blank', 'width=720,height=520')
  if (!w) return

  const palette = GRADIENTS[estudiante.estado] || GRADIENTS.activo
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo

  w.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Credencial ${estudiante.carnet}</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          padding: 40px;
          background: #f1f5f9;
          display: flex; justify-content: center; align-items: center;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }
        .card {
          width: 540px; height: 340px;
          border-radius: 16px;
          background: linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%);
          box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05);
          position: relative; overflow: hidden;
          display: flex; color: white;
        }
        .card::before {
          content: ''; position: absolute;
          top: -50%; right: -20%; width: 60%; height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%);
          transform: rotate(-15deg);
        }
        .left {
          width: 324px; padding: 28px 24px 0 28px;
          display: flex; flex-direction: column; position: relative; z-index: 1;
        }
        .header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
        .logo {
          width: 32px; height: 32px; border-radius: 50%;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.25);
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
        }
        .uni-name { font-size: 10px; font-weight: 600; letter-spacing: 0.12em; }
        .uni-sub { font-size: 8px; color: rgba(255,255,255,0.6); letter-spacing: 0.05em; }
        .chip {
          width: 44px; height: 32px; border-radius: 6px;
          background: linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%);
          margin-bottom: 24px; position: relative;
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.3);
        }
        .chip::before, .chip::after {
          content: ''; position: absolute; background: rgba(0,0,0,0.2);
        }
        .chip::before { top: 50%; left: 0; right: 0; height: 1px; }
        .chip::after { top: 0; bottom: 0; left: 50%; width: 1px; }
        .label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 4px; }
        .name { font-size: 22px; font-weight: 700; margin-bottom: 10px; line-height: 1.1; }
        .carrera { font-size: 13px; font-weight: 500; color: rgba(255,255,255,0.8); margin-bottom: 14px; }
        .carnet { font-size: 16px; font-weight: 500; font-family: 'Courier New', monospace; color: #60a5fa; letter-spacing: 0.15em; margin-bottom: 8px; }
        .stripe { height: 28px; margin: 0 -28px; background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%); }
        .right {
          width: 216px; padding: 28px 24px;
          display: flex; flex-direction: column; align-items: center; justify-content: space-between;
          position: relative; z-index: 1;
        }
        .hint { font-size: 9px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.12em; text-transform: uppercase; text-align: center; line-height: 1.4; }
        .qr-box { background: white; padding: 12px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
        .qr-box img { width: 144px; height: 144px; display: block; }
        .estado {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 12px;
          background: ${estadoColor}22; border: 1px solid ${estadoColor}55;
          color: ${estadoColor}; font-size: 10px; font-weight: 700;
          letter-spacing: 0.1em; text-transform: uppercase;
        }
        .estado .dot { width: 6px; height: 6px; border-radius: 50%; background: ${estadoColor}; }
        @media print { body { background: white; padding: 0; } }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="left">
          <div class="header">
            <div class="logo">U</div>
            <div>
              <div class="uni-name">UNIVERSIDAD DE CONTROL</div>
              <div class="uni-sub">CREDENCIAL ESTUDIANTIL</div>
            </div>
          </div>
          <div class="chip"></div>
          <div class="label">ESTUDIANTE</div>
          <div class="name">${estudiante.nombre} ${estudiante.apellido}</div>
          <div class="carrera">${estudiante.carrera}</div>
          <div class="carnet">${estudiante.carnet}</div>
          <div style="flex:1"></div>
          <div class="stripe"></div>
        </div>
        <div class="right">
          <div class="hint">ESCANEAR PARA<br>REGISTRAR ASISTENCIA</div>
          <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
          <div class="estado"><span class="dot"></span>${palette.label}</div>
        </div>
      </div>
      <script>window.onload = () => { window.print(); }</script>
    </body>
    </html>
  `)
  w.document.close()
}
