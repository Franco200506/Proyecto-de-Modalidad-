'use client'
export function Footer() {
  return (
    <footer
      style={{
        height: 40,
        background: 'rgba(15, 23, 42, 0.6)',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.75rem',
        color: '#64748b',
        flexShrink: 0,
      }}
    >
      © 2026 Sistema de Control de Asistencia. Todos los derechos reservados.
    </footer>
  )
}
