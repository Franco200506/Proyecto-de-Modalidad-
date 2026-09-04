'use client'
/**
 * CredentialCardV2 — Carnet estudiantil con múltiples plantillas.
 *
 * Plantillas disponibles:
 * 1. minimalista  — Fondo blanco, diseño limpio
 * 2. zona-verde   — Zona verde con foto circular (estilo universitario)
 * 3. clasico      — Banda superior azul, diseño tradicional
 * 4. moderno      — Fondo oscuro con acentos
 * 5. corporativo  — Diseño dividido azul/verde
 */
import type { Estudiante, TemplateCarnet } from '@/lib/types'
import { GraduationCap } from 'lucide-react'

interface CredentialCardV2Props {
  estudiante: Estudiante
  qrDataUrl: string
}

// Estado colors (independientes del template)
const ESTADO_COLORS: Record<string, string> = {
  activo: '#5AB24B',
  suspendido: '#F5A623',
  inactivo: '#706F6F',
}

const ESTADO_LABELS: Record<string, string> = {
  activo: 'ACTIVO',
  suspendido: 'SUSPENDIDO',
  inactivo: 'INACTIVO',
}

function getIniciales(nombre: string, apellido: string): string {
  const n = (nombre || '').trim().charAt(0).toUpperCase()
  const a = (apellido || '').trim().charAt(0).toUpperCase()
  return `${n}${a}` || '?'
}

// Paleta corporativa
const AZUL = '#009DD5'
const AZUL_OSCURO = '#007BA8'
const VERDE = '#5AB24B'
const VERDE_OSCURO = '#3F8A33'
const GRIS = '#706F6F'
const GRIS_OSCURO = '#4A4949'

/**
 * Componente principal que renderiza la plantilla seleccionada
 */
export function CredentialCardV2WithQR({ estudiante, qrDataUrl }: { estudiante: Estudiante; qrDataUrl: string }) {
  const template = estudiante.template || 'minimalista'

  switch (template) {
    case 'zona-verde':
      return <TemplateZonaVerde estudiante={estudiante} qrDataUrl={qrDataUrl} />
    case 'clasico':
      return <TemplateClasico estudiante={estudiante} qrDataUrl={qrDataUrl} />
    case 'moderno':
      return <TemplateModerno estudiante={estudiante} qrDataUrl={qrDataUrl} />
    case 'corporativo':
      return <TemplateCorporativo estudiante={estudiante} qrDataUrl={qrDataUrl} />
    case 'personalizado':
      return <TemplatePersonalizado estudiante={estudiante} qrDataUrl={qrDataUrl} />
    case 'minimalista':
    default:
      return <TemplateMinimalista estudiante={estudiante} qrDataUrl={qrDataUrl} />
  }
}

// Export por defecto
export function CredentialCardV2Default({ estudiante, qrDataUrl }: { estudiante: Estudiante; qrDataUrl: string }) {
  return <CredentialCardV2WithQR estudiante={estudiante} qrDataUrl={qrDataUrl} />
}

/* ============================================================
   PLANTILLA 1: MINIMALISTA (blanco, limpio)
   ============================================================ */
function TemplateMinimalista({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 12,
      background: '#FFFFFF', border: '1px solid #D0D3D6',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'relative', overflow: 'hidden', display: 'flex',
      fontFamily: "'Inter', sans-serif", color: GRIS_OSCURO,
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: VERDE }} />
      {/* Foto */}
      <div style={{ width: 140, padding: '32px 16px 16px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 8, fontWeight: 700, color: GRIS, letterSpacing: '0.08em', textTransform: 'uppercase', textAlign: 'center', marginBottom: 16, width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {universidad.toUpperCase()}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: 6, overflow: 'hidden', background: estudiante.foto ? '#FFFFFF' : '#F0F2F4', border: '1px solid #D0D3D6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {estudiante.foto ? <img src={estudiante.foto} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 32, fontWeight: 700, color: GRIS }}>{iniciales}</span>}
        </div>
      </div>
      {/* Datos */}
      <div style={{ flex: 1, padding: '32px 16px 16px 8px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        <div style={{ fontSize: 8, fontWeight: 600, color: '#A8A7A7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>CREDENCIAL ESTUDIANTIL</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1.2, marginBottom: 4 }}>{estudiante.nombre}</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1.2, marginBottom: 12 }}>{estudiante.apellido}</div>
        <div style={{ fontSize: 10, fontWeight: 500, color: GRIS, lineHeight: 1.3, marginBottom: 10 }}>{estudiante.carrera}</div>
        <div style={{ fontSize: 13, fontWeight: 600, fontFamily: 'Courier New, monospace', color: AZUL, letterSpacing: '0.1em' }}>{estudiante.carnet}</div>
      </div>
      {/* QR */}
      <div style={{ width: 170, padding: '28px 20px 20px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #D0D3D6', padding: 6, borderRadius: 6 }}>
          {qrDataUrl ? <img src={qrDataUrl} alt="QR" style={{ width: 110, height: 110 }} /> : <div style={{ width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 10 }}>Generando...</div>}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 10, background: `${estadoColor}15`, border: `1px solid ${estadoColor}44`, color: estadoColor, fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 12 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: estadoColor }} />{estadoLabel}
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   PLANTILLA 2: ZONA VERDE (estilo universitario con foto circular)
   ============================================================ */
function TemplateZonaVerde({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 12,
      background: '#FFFFFF', border: '1px solid #D0D3D6',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Zona verde superior izquierda con esquina redondeada */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: 200, height: 170,
        background: `linear-gradient(135deg, ${VERDE} 0%, ${VERDE_OSCURO} 100%)`,
        borderBottomRightRadius: 40,
      }}>
        {/* Texto ESTUDIANTE */}
        <div style={{
          position: 'absolute', top: 14, left: 20,
          fontSize: 11, fontWeight: 800, color: '#FFFFFF',
          letterSpacing: '0.1em',
        }}>
          ESTUDIANTE
        </div>
        {/* Foto circular */}
        <div style={{
          position: 'absolute', top: 50, left: 55,
          width: 90, height: 90, borderRadius: '50%',
          overflow: 'hidden',
          background: estudiante.foto ? '#FFFFFF' : 'rgba(255,255,255,0.2)',
          border: '3px solid #FFFFFF',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {estudiante.foto ? <img src={estudiante.foto} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF' }}>{iniciales}</span>}
        </div>
      </div>

      {/* Logo universidad esquina superior derecha */}
      <div style={{
        position: 'absolute', top: 16, right: 20,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: `${AZUL}15`, border: `1px solid ${AZUL}33`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <GraduationCap size={18} color={AZUL} />
        </div>
        <div style={{ fontSize: 7, fontWeight: 700, color: GRIS, lineHeight: 1.2, maxWidth: 100 }}>
          {universidad.toUpperCase()}
        </div>
      </div>

      {/* Universidad texto */}
      <div style={{
        position: 'absolute', top: 60, right: 20,
        fontSize: 8, fontWeight: 600, color: '#A8A7A7',
        letterSpacing: '0.08em', textTransform: 'uppercase',
        textAlign: 'right', maxWidth: 200,
      }}>
        CREDENCIAL<br />ESTUDIANTIL
      </div>

      {/* Número de carnet */}
      <div style={{
        position: 'absolute', top: 105, right: 20,
        fontSize: 16, fontWeight: 800, color: GRIS_OSCURO,
        fontFamily: 'Courier New, monospace',
        textAlign: 'right',
      }}>
        {estudiante.carnet}
      </div>

      {/* Carrera */}
      <div style={{
        position: 'absolute', top: 135, right: 20,
        fontSize: 10, fontWeight: 500, color: GRIS,
        textAlign: 'right', maxWidth: 200,
      }}>
        {estudiante.carrera}
      </div>

      {/* Nombre completo abajo */}
      <div style={{
        position: 'absolute', bottom: 60, left: 24,
        fontSize: 14, fontWeight: 700, color: GRIS_OSCURO,
        lineHeight: 1.3,
      }}>
        {estudiante.nombre} {estudiante.apellido}
      </div>

      {/* Estado + QR abajo */}
      <div style={{
        position: 'absolute', bottom: 16, left: 24, right: 20,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '4px 12px', borderRadius: 10,
          background: `${estadoColor}15`, border: `1px solid ${estadoColor}44`,
          color: estadoColor, fontSize: 9, fontWeight: 700,
          letterSpacing: '0.08em', textTransform: 'uppercase',
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: estadoColor }} />{estadoLabel}
        </div>
        <div style={{
          background: '#FFFFFF', border: '1px solid #D0D3D6',
          padding: 4, borderRadius: 6,
        }}>
          {qrDataUrl ? <img src={qrDataUrl} alt="QR" style={{ width: 70, height: 70 }} /> : <div style={{ width: 70, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 8 }}>...</div>}
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   PLANTILLA 3: CLÁSICO (banda superior azul)
   ============================================================ */
function TemplateClasico({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 12,
      background: '#FFFFFF', border: '1px solid #D0D3D6',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif", color: GRIS_OSCURO,
    }}>
      {/* Banda superior azul */}
      <div style={{
        height: 60, background: `linear-gradient(90deg, ${AZUL}, ${AZUL_OSCURO})`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <GraduationCap size={24} color="#FFFFFF" />
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.05em' }}>{universidad.toUpperCase()}</div>
            <div style={{ fontSize: 8, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>CREDENCIAL ESTUDIANTIL</div>
          </div>
        </div>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#FFFFFF', background: VERDE, padding: '4px 12px', borderRadius: 8, letterSpacing: '0.05em' }}>
          ESTUDIANTE
        </div>
      </div>

      {/* Contenido */}
      <div style={{ display: 'flex', padding: '20px 24px', height: 'calc(100% - 60px)' }}>
        {/* Foto */}
        <div style={{ marginRight: 20 }}>
          <div style={{
            width: 100, height: 100, borderRadius: 8, overflow: 'hidden',
            background: estudiante.foto ? '#FFFFFF' : '#F0F2F4',
            border: `2px solid ${AZUL}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {estudiante.foto ? <img src={estudiante.foto} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 32, fontWeight: 700, color: GRIS }}>{iniciales}</span>}
          </div>
        </div>

        {/* Datos */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: 8, fontWeight: 600, color: '#A8A7A7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>NOMBRE COMPLETO</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1.2, marginBottom: 8 }}>{estudiante.nombre} {estudiante.apellido}</div>
          <div style={{ fontSize: 8, fontWeight: 600, color: '#A8A7A7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>CARRERA</div>
          <div style={{ fontSize: 11, fontWeight: 500, color: GRIS, marginBottom: 8 }}>{estudiante.carrera}</div>
          <div style={{ fontSize: 8, fontWeight: 600, color: '#A8A7A7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>CARNET</div>
          <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'Courier New, monospace', color: AZUL }}>{estudiante.carnet}</div>
        </div>

        {/* QR + Estado */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', marginLeft: 16 }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #D0D3D6', padding: 6, borderRadius: 8 }}>
            {qrDataUrl ? <img src={qrDataUrl} alt="QR" style={{ width: 90, height: 90 }} /> : <div style={{ width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 9 }}>...</div>}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '3px 10px', borderRadius: 8,
            background: `${estadoColor}15`, border: `1px solid ${estadoColor}44`,
            color: estadoColor, fontSize: 8, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: estadoColor }} />{estadoLabel}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   PLANTILLA 4: MODERNO (fondo oscuro)
   ============================================================ */
function TemplateModerno({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 16,
      background: `linear-gradient(135deg, ${AZUL_OSCURO} 0%, #003D5C 100%)`,
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif", color: '#FFFFFF',
    }}>
      {/* Banda verde lateral */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: VERDE }} />
      {/* Patrón decorativo */}
      <div style={{
        position: 'absolute', top: '-30%', right: '-10%',
        width: '50%', height: '160%',
        background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)',
        transform: 'rotate(-15deg)',
      }} />

      <div style={{ display: 'flex', height: '100%', position: 'relative', zIndex: 1 }}>
        {/* Izquierda */}
        <div style={{ width: 320, padding: '24px 16px 0 28px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={16} color="#FFFFFF" />
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.08em' }}>{universidad.toUpperCase()}</div>
              <div style={{ fontSize: 7, color: 'rgba(255,255,255,0.6)' }}>CREDENCIAL ESTUDIANTIL</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
            <div style={{
              width: 76, height: 76, borderRadius: 8, overflow: 'hidden',
              background: estudiante.foto ? '#FFFFFF' : 'rgba(255,255,255,0.15)',
              border: '2px solid rgba(255,255,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {estudiante.foto ? <img src={estudiante.foto} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 26, fontWeight: 700, color: '#FFFFFF' }}>{iniciales}</span>}
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.2, marginBottom: 4 }}>{estudiante.nombre} {estudiante.apellido}</div>
              <div style={{ fontSize: 10, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{estudiante.carrera}</div>
            </div>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, fontFamily: 'Courier New, monospace', color: '#4DBBE5', letterSpacing: '0.1em' }}>{estudiante.carnet}</div>
        </div>
        {/* Derecha */}
        <div style={{ flex: 1, padding: '24px 20px 20px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <div style={{ background: '#FFFFFF', padding: 8, borderRadius: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
            {qrDataUrl ? <img src={qrDataUrl} alt="QR" style={{ width: 110, height: 110 }} /> : <div style={{ width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 10 }}>...</div>}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 12px', borderRadius: 10,
            background: `${estadoColor}33`, border: `1px solid ${estadoColor}66`,
            color: estadoColor, fontSize: 9, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: estadoColor }} />{estadoLabel}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   PLANTILLA 5: CORPORATIVO (dividido azul/verde)
   ============================================================ */
function TemplateCorporativo({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 12,
      background: '#FFFFFF', border: '1px solid #D0D3D6',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif", color: GRIS_OSCURO,
      display: 'flex',
    }}>
      {/* Lado izquierdo verde */}
      <div style={{
        width: 180, background: `linear-gradient(180deg, ${VERDE} 0%, ${VERDE_OSCURO} 100%)`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: 20,
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', overflow: 'hidden',
          background: estudiante.foto ? '#FFFFFF' : 'rgba(255,255,255,0.2)',
          border: '3px solid #FFFFFF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        }}>
          {estudiante.foto ? <img src={estudiante.foto} alt="Foto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF' }}>{iniciales}</span>}
        </div>
        <div style={{ fontSize: 10, fontWeight: 800, color: '#FFFFFF', textAlign: 'center', letterSpacing: '0.05em', marginBottom: 4 }}>ESTUDIANTE</div>
        <div style={{ fontSize: 8, fontWeight: 500, color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}>{universidad.toUpperCase()}</div>
      </div>

      {/* Lado derecho blanco */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 24px 20px 20px' }}>
        <div style={{ fontSize: 8, fontWeight: 600, color: '#A8A7A7', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>CREDENCIAL ESTUDIANTIL</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1.2, marginBottom: 4 }}>{estudiante.nombre}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: GRIS_OSCURO, lineHeight: 1.2, marginBottom: 14 }}>{estudiante.apellido}</div>
        <div style={{ fontSize: 10, fontWeight: 500, color: GRIS, marginBottom: 4, lineHeight: 1.3 }}>{estudiante.carrera}</div>
        <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'Courier New, monospace', color: AZUL, letterSpacing: '0.1em', marginBottom: 14 }}>{estudiante.carnet}</div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 12px', borderRadius: 10,
            background: `${estadoColor}15`, border: `1px solid ${estadoColor}44`,
            color: estadoColor, fontSize: 9, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: estadoColor }} />{estadoLabel}
          </div>
          <div style={{ background: '#FFFFFF', border: '1px solid #D0D3D6', padding: 4, borderRadius: 6 }}>
            {qrDataUrl ? <img src={qrDataUrl} alt="QR" style={{ width: 70, height: 70 }} /> : <div style={{ width: 70, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 8 }}>...</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ============================================================
   PLANTILLA 6: PERSONALIZADO (imagen subida por el usuario)
   ============================================================ */
function TemplatePersonalizado({ estudiante, qrDataUrl }: CredentialCardV2Props) {
  const qrPos = estudiante.custom_qr_position || 'bottom-right'
  const customImage = estudiante.custom_template_image

  // Posiciones del QR
  const qrPositions: Record<string, React.CSSProperties> = {
    'top-left':     { top: 12, left: 12 },
    'top-right':    { top: 12, right: 12 },
    'bottom-left':  { bottom: 12, left: 12 },
    'bottom-right': { bottom: 12, right: 12 },
    'center':       { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
  }

  if (!customImage) {
    // Si no hay imagen, mostrar mensaje
    return (
      <div style={{
        width: 540, height: 340, borderRadius: 12,
        background: '#FFFFFF', border: '1px solid #D0D3D6',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Inter', sans-serif", color: '#706F6F',
        gap: '0.5rem',
      }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>Diseño personalizado no configurado</div>
        <div style={{ fontSize: 11, color: '#A8A7A7' }}>Edita el estudiante y sube una imagen de diseño</div>
      </div>
    )
  }

  return (
    <div style={{
      width: 540, height: 340, borderRadius: 12,
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      position: 'relative', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Imagen de fondo (diseño del usuario) */}
      <img
        src={customImage}
        alt="Diseño personalizado"
        style={{
          width: '100%', height: '100%',
          objectFit: 'cover', display: 'block',
          position: 'absolute', top: 0, left: 0,
        }}
      />
      {/* QR superpuesto en la posición seleccionada */}
      <div style={{
        position: 'absolute',
        ...qrPositions[qrPos],
        background: '#FFFFFF',
        padding: 6, borderRadius: 6,
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        border: '1px solid #D0D3D6',
        zIndex: 2,
      }}>
        {qrDataUrl ? (
          <img src={qrDataUrl} alt="QR" style={{ width: 80, height: 80, display: 'block' }} />
        ) : (
          <div style={{ width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A8A7A7', fontSize: 9 }}>...</div>
        )}
      </div>
    </div>
  )
}

/**
 * Genera el HTML para impresión de la credencial según la plantilla seleccionada
 */
export function imprimirCredencialV2(estudiante: Estudiante, qrDataUrl: string) {
  const w = window.open('', '_blank', 'width=720,height=520')
  if (!w) return

  const template = estudiante.template || 'minimalista'
  const estadoColor = ESTADO_COLORS[estudiante.estado] || ESTADO_COLORS.activo
  const estadoLabel = ESTADO_LABELS[estudiante.estado] || 'ACTIVO'
  const universidad = estudiante.universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés'
  const iniciales = getIniciales(estudiante.nombre, estudiante.apellido)
  const fotoHtml = estudiante.foto
    ? `<img src="${estudiante.foto}" alt="Foto" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<span style="font-size:28px;font-weight:700;letter-spacing:0.05em;">${iniciales}</span>`

  const fotoHtmlCircle = estudiante.foto
    ? `<img src="${estudiante.foto}" alt="Foto" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<span style="font-size:28px;font-weight:700;color:white;">${iniciales}</span>`

  const fotoHtmlCircleGreen = estudiante.foto
    ? `<img src="${estudiante.foto}" alt="Foto" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : `<span style="font-size:28px;font-weight:700;color:white;">${iniciales}</span>`

  let cardHtml = ''

  if (template === 'zona-verde') {
    cardHtml = `
      <div class="card zona-verde">
        <div class="green-zone">
          <div class="estudiante-label">ESTUDIANTE</div>
          <div class="photo-circle">${fotoHtmlCircleGreen}</div>
        </div>
        <div class="logo-top-right">
          <div class="logo-circle">U</div>
          <div class="uni-text">${universidad.toUpperCase()}</div>
        </div>
        <div class="credential-label">CREDENCIAL<br>ESTUDIANTIL</div>
        <div class="carnet-num">${estudiante.carnet}</div>
        <div class="carrera-text">${estudiante.carrera}</div>
        <div class="name-bottom">${estudiante.nombre} ${estudiante.apellido}</div>
        <div class="bottom-row">
          <div class="estado-badge"><span class="dot"></span>${estadoLabel}</div>
          <div class="qr-small"><img src="${qrDataUrl}" alt="QR" /></div>
        </div>
      </div>`
  } else if (template === 'clasico') {
    cardHtml = `
      <div class="card clasico">
        <div class="header-band">
          <div class="header-left">
            <div class="header-logo">U</div>
            <div>
              <div class="header-uni">${universidad.toUpperCase()}</div>
              <div class="header-sub">CREDENCIAL ESTUDIANTIL</div>
            </div>
          </div>
          <div class="estudiante-tag">ESTUDIANTE</div>
        </div>
        <div class="body-content">
          <div class="photo-box">${fotoHtml}</div>
          <div class="data-col">
            <div class="data-label">NOMBRE COMPLETO</div>
            <div class="data-value">${estudiante.nombre} ${estudiante.apellido}</div>
            <div class="data-label">CARRERA</div>
            <div class="data-value-small">${estudiante.carrera}</div>
            <div class="data-label">CARNET</div>
            <div class="data-carnet">${estudiante.carnet}</div>
          </div>
          <div class="qr-col">
            <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
            <div class="estado-badge"><span class="dot"></span>${estadoLabel}</div>
          </div>
        </div>
      </div>`
  } else if (template === 'moderno') {
    cardHtml = `
      <div class="card moderno">
        <div class="left-side">
          <div class="header-row">
            <div class="logo-circle">U</div>
            <div>
              <div class="uni-name">${universidad.toUpperCase()}</div>
              <div class="uni-sub">CREDENCIAL ESTUDIANTIL</div>
            </div>
          </div>
          <div class="photo-row">
            <div class="photo-box">${fotoHtml}</div>
            <div class="info-col">
              <div class="name-text">${estudiante.nombre} ${estudiante.apellido}</div>
              <div class="carrera-text">${estudiante.carrera}</div>
            </div>
          </div>
          <div class="carnet-text">${estudiante.carnet}</div>
        </div>
        <div class="right-side">
          <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
          <div class="estado-badge"><span class="dot"></span>${estadoLabel}</div>
        </div>
      </div>`
  } else if (template === 'corporativo') {
    cardHtml = `
      <div class="card corporativo">
        <div class="green-side">
          <div class="photo-circle">${fotoHtmlCircle}</div>
          <div class="estudiante-label">ESTUDIANTE</div>
          <div class="uni-text">${universidad.toUpperCase()}</div>
        </div>
        <div class="white-side">
          <div class="credential-label">CREDENCIAL ESTUDIANTIL</div>
          <div class="name-text">${estudiante.nombre}</div>
          <div class="name-text">${estudiante.apellido}</div>
          <div class="carrera-text">${estudiante.carrera}</div>
          <div class="carnet-text">${estudiante.carnet}</div>
          <div class="bottom-row">
            <div class="estado-badge"><span class="dot"></span>${estadoLabel}</div>
            <div class="qr-small"><img src="${qrDataUrl}" alt="QR" /></div>
          </div>
        </div>
      </div>`
  } else if (template === 'personalizado') {
    const qrPosCss: Record<string, string> = {
      'top-left':     'top: 12px; left: 12px;',
      'top-right':    'top: 12px; right: 12px;',
      'bottom-left':  'bottom: 12px; left: 12px;',
      'bottom-right': 'bottom: 12px; right: 12px;',
      'center':       'top: 50%; left: 50%; transform: translate(-50%, -50%);',
    }
    const posCss = qrPosCss[estudiante.custom_qr_position || 'bottom-right'] || qrPosCss['bottom-right']
    const customImg = estudiante.custom_template_image || ''
    cardHtml = `
      <div class="card personalizado" style="background: #FFFFFF; border: 1px solid #D0D3D6;">
        ${customImg ? `<img src="${customImg}" alt="Diseño" style="width:100%;height:100%;object-fit:cover;position:absolute;top:0;left:0;" />` : '<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:#706F6F;font-size:14px;">Diseño personalizado no configurado</div>'}
        <div style="position:absolute;${posCss}background:#FFFFFF;padding:6px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,0.3);border:1px solid #D0D3D6;z-index:2;">
          <img src="${qrDataUrl}" alt="QR" style="width:80px;height:80px;display:block;" />
        </div>
      </div>`
  } else {
    // minimalista
    cardHtml = `
      <div class="card minimalista">
        <div class="top-band"></div>
        <div class="left-col">
          <div class="uni-name">${universidad.toUpperCase()}</div>
          <div class="photo-box">${fotoHtml}</div>
        </div>
        <div class="center-col">
          <div class="credential-label">CREDENCIAL ESTUDIANTIL</div>
          <div class="name-text">${estudiante.nombre}</div>
          <div class="name-text">${estudiante.apellido}</div>
          <div class="carrera-text">${estudiante.carrera}</div>
          <div class="carnet-text">${estudiante.carnet}</div>
        </div>
        <div class="right-col">
          <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
          <div class="estado-badge"><span class="dot"></span>${estadoLabel}</div>
        </div>
      </div>`
  }

  w.document.write(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Credencial ${estudiante.carnet}</title>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        @page { size: landscape; margin: 0; }
        html, body { width: 100%; height: 100%; font-family: 'Inter', sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
        body { background: white; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; }
        .card { width: 540px; height: 340px; border-radius: 12px; position: relative; overflow: hidden; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }

        /* === MINIMALISTA === */
        .card.minimalista { background: #FFFFFF; border: 1px solid #D0D3D6; display: flex; color: #4A4949; }
        .minimalista .top-band { position: absolute; top: 0; left: 0; right: 0; height: 4px; background: #5AB24B; }
        .minimalista .left-col { width: 140px; padding: 32px 16px 16px 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .minimalista .uni-name { font-size: 8px; font-weight: 700; color: #706F6F; letter-spacing: 0.08em; text-transform: uppercase; text-align: center; margin-bottom: 16px; width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .minimalista .photo-box { width: 92px; height: 92px; border-radius: 6px; overflow: hidden; background: #F0F2F4; border: 1px solid #D0D3D6; display: flex; align-items: center; justify-content: center; }
        .minimalista .center-col { flex: 1; padding: 32px 16px 16px 8px; display: flex; flex-direction: column; justify-content: center; min-width: 0; }
        .minimalista .credential-label { font-size: 8px; font-weight: 600; color: #A8A7A7; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 6px; }
        .minimalista .name-text { font-size: 17px; font-weight: 700; color: #4A4949; line-height: 1.2; margin-bottom: 4px; }
        .minimalista .name-text:last-of-type { margin-bottom: 12px; }
        .minimalista .carrera-text { font-size: 10px; font-weight: 500; color: #706F6F; margin-bottom: 10px; }
        .minimalista .carnet-text { font-size: 13px; font-weight: 600; font-family: 'Courier New', monospace; color: #009DD5; letter-spacing: 0.1em; }
        .minimalista .right-col { width: 170px; padding: 28px 20px 20px 8px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
        .minimalista .qr-box { background: #FFFFFF; border: 1px solid #D0D3D6; padding: 6px; border-radius: 6px; }
        .minimalista .qr-box img { width: 110px; height: 110px; display: block; }

        /* === ZONA VERDE === */
        .card.zona-verde { background: #FFFFFF; border: 1px solid #D0D3D6; }
        .zona-verde .green-zone { position: absolute; top: 0; left: 0; width: 200px; height: 170px; background: linear-gradient(135deg, #5AB24B 0%, #3F8A33 100%); border-bottom-right-radius: 40px; }
        .zona-verde .estudiante-label { position: absolute; top: 14px; left: 20px; font-size: 11px; font-weight: 800; color: #FFFFFF; letter-spacing: 0.1em; }
        .zona-verde .photo-circle { position: absolute; top: 50px; left: 55px; width: 90px; height: 90px; border-radius: 50%; overflow: hidden; background: rgba(255,255,255,0.2); border: 3px solid #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; }
        .zona-verde .logo-top-right { position: absolute; top: 16px; right: 20px; display: flex; align-items: center; gap: 8px; }
        .zona-verde .logo-circle { width: 32px; height: 32px; border-radius: 50%; background: rgba(0,157,213,0.15); border: 1px solid rgba(0,157,213,0.33); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800; color: #009DD5; }
        .zona-verde .uni-text { font-size: 7px; font-weight: 700; color: #706F6F; line-height: 1.2; max-width: 100px; }
        .zona-verde .credential-label { position: absolute; top: 60px; right: 20px; font-size: 8px; font-weight: 600; color: #A8A7A7; letter-spacing: 0.08em; text-transform: uppercase; text-align: right; }
        .zona-verde .carnet-num { position: absolute; top: 105px; right: 20px; font-size: 16px; font-weight: 800; color: #4A4949; font-family: 'Courier New', monospace; text-align: right; }
        .zona-verde .carrera-text { position: absolute; top: 135px; right: 20px; font-size: 10px; font-weight: 500; color: #706F6F; text-align: right; max-width: 200px; }
        .zona-verde .name-bottom { position: absolute; bottom: 60px; left: 24px; font-size: 14px; font-weight: 700; color: #4A4949; line-height: 1.3; }
        .zona-verde .bottom-row { position: absolute; bottom: 16px; left: 24px; right: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
        .zona-verde .qr-small { background: #FFFFFF; border: 1px solid #D0D3D6; padding: 4px; border-radius: 6px; }
        .zona-verde .qr-small img { width: 70px; height: 70px; display: block; }

        /* === CLASICO === */
        .card.clasico { background: #FFFFFF; border: 1px solid #D0D3D6; }
        .clasico .header-band { height: 60px; background: linear-gradient(90deg, #009DD5, #007BA8); display: flex; align-items: center; justify-content: space-between; padding: 0 24px; }
        .clasico .header-left { display: flex; align-items: center; gap: 10px; }
        .clasico .header-logo { width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.4); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800; color: white; }
        .clasico .header-uni { font-size: 12px; font-weight: 800; color: #FFFFFF; }
        .clasico .header-sub { font-size: 8px; color: rgba(255,255,255,0.8); }
        .clasico .estudiante-tag { font-size: 10px; font-weight: 700; color: #FFFFFF; background: #5AB24B; padding: 4px 12px; border-radius: 8px; }
        .clasico .body-content { display: flex; padding: 20px 24px; height: calc(100% - 60px); }
        .clasico .photo-box { width: 100px; height: 100px; border-radius: 8px; overflow: hidden; background: #F0F2F4; border: 2px solid #009DD5; display: flex; align-items: center; justify-content: center; margin-right: 20px; flex-shrink: 0; }
        .clasico .data-col { flex: 1; display: flex; flex-direction: column; justify-content: center; }
        .clasico .data-label { font-size: 8px; font-weight: 600; color: #A8A7A7; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 4px; }
        .clasico .data-value { font-size: 16px; font-weight: 700; color: #4A4949; margin-bottom: 8px; }
        .clasico .data-value-small { font-size: 11px; font-weight: 500; color: #706F6F; margin-bottom: 8px; }
        .clasico .data-carnet { font-size: 14px; font-weight: 700; font-family: 'Courier New', monospace; color: #009DD5; }
        .clasico .qr-col { display: flex; flex-direction: column; align-items: center; justify-content: space-between; margin-left: 16px; }
        .clasico .qr-box { background: #FFFFFF; border: 1px solid #D0D3D6; padding: 6px; border-radius: 8px; }
        .clasico .qr-box img { width: 90px; height: 90px; display: block; }

        /* === MODERNO === */
        .card.moderno { background: linear-gradient(135deg, #007BA8 0%, #003D5C 100%); display: flex; color: white; }
        .moderno .left-side { width: 320px; padding: 24px 16px 0 28px; display: flex; flex-direction: column; position: relative; z-index: 1; }
        .moderno .header-row { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
        .moderno .logo-circle { width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800; color: white; }
        .moderno .uni-name { font-size: 10px; font-weight: 700; color: white; letter-spacing: 0.08em; }
        .moderno .uni-sub { font-size: 7px; color: rgba(255,255,255,0.6); }
        .moderno .photo-row { display: flex; gap: 12px; margin-bottom: 14px; }
        .moderno .photo-box { width: 76px; height: 76px; border-radius: 8px; overflow: hidden; background: rgba(255,255,255,0.15); border: 2px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .moderno .info-col { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
        .moderno .name-text { font-size: 17px; font-weight: 700; color: white; line-height: 1.2; margin-bottom: 4px; }
        .moderno .carrera-text { font-size: 10px; font-weight: 500; color: rgba(255,255,255,0.8); }
        .moderno .carnet-text { font-size: 14px; font-weight: 600; font-family: 'Courier New', monospace; color: #4DBBE5; letter-spacing: 0.1em; }
        .moderno .right-side { flex: 1; padding: 24px 20px 20px 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; position: relative; z-index: 1; }
        .moderno .qr-box { background: white; padding: 8px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
        .moderno .qr-box img { width: 110px; height: 110px; display: block; }

        /* === CORPORATIVO === */
        .card.corporativo { background: #FFFFFF; border: 1px solid #D0D3D6; display: flex; }
        .corporativo .green-side { width: 180px; background: linear-gradient(180deg, #5AB24B 0%, #3F8A33 100%); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
        .corporativo .photo-circle { width: 80px; height: 80px; border-radius: 50%; overflow: hidden; background: rgba(255,255,255,0.2); border: 3px solid white; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
        .corporativo .estudiante-label { font-size: 10px; font-weight: 800; color: white; text-align: center; letter-spacing: 0.05em; margin-bottom: 4px; }
        .corporativo .uni-text { font-size: 8px; font-weight: 500; color: rgba(255,255,255,0.8); text-align: center; }
        .corporativo .white-side { flex: 1; display: flex; flex-direction: column; padding: 24px 24px 20px 20px; }
        .corporativo .credential-label { font-size: 8px; font-weight: 600; color: #A8A7A7; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 8px; }
        .corporativo .name-text { font-size: 18px; font-weight: 700; color: #4A4949; line-height: 1.2; margin-bottom: 4px; }
        .corporativo .carrera-text { font-size: 10px; font-weight: 500; color: #706F6F; margin-bottom: 4px; }
        .corporativo .carnet-text { font-size: 14px; font-weight: 700; font-family: 'Courier New', monospace; color: #009DD5; letter-spacing: 0.1em; margin-bottom: 14px; }
        .corporativo .bottom-row { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; }
        .corporativo .qr-small { background: white; border: 1px solid #D0D3D6; padding: 4px; border-radius: 6px; }
        .corporativo .qr-small img { width: 70px; height: 70px; display: block; }

        /* Estado badge común */
        .estado-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 10px; background: ${estadoColor}15; border: 1px solid ${estadoColor}44; color: ${estadoColor}; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
        .estado-badge .dot { width: 5px; height: 5px; border-radius: 50%; background: ${estadoColor}; }

        @media print { body { background: white; padding: 0; } .card { box-shadow: none; margin: 0 auto; } }
      </style>
    </head>
    <body>
      ${cardHtml}
      <script>window.onload = () => { setTimeout(() => window.print(), 300); }</script>
    </body>
    </html>
  `)
  w.document.close()
}
