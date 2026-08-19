import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/estudiante/mi-asistencia
 * Obtiene el historial de asistencia del estudiante autenticado.
 * Requiere rol "estudiante".
 *
 * Query params: ?limite=50 (opcional, default 50, max 200)
 *
 * Response 200: { asistencias: [...], resumen: {...} }
 */
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  if (auth.rol !== 'estudiante') {
    return NextResponse.json(
      { error: 'Acceso denegado. Solo estudiantes.' },
      { status: 403 }
    )
  }

  try {
    const { searchParams } = new URL(req.url)
    const limite = Math.min(parseInt(searchParams.get('limite') || '50'), 200)

    // Obtener asistencias del estudiante ordenadas por fecha descendente
    const asistencias = await db.asistencia.findMany({
      where: { id_estudiante: auth.id },
      orderBy: { fecha_hora: 'desc' },
      take: limite,
      select: {
        id: true,
        tipo: true,
        metodo: true,
        estado: true,
        puntualidad: true,
        fecha_hora: true,
      },
    })

    // Calcular resumen
    const total = asistencias.length
    const entradas = asistencias.filter(a => a.tipo === 'entrada').length
    const salidas = asistencias.filter(a => a.tipo === 'salida').length
    const puntuales = asistencias.filter(a => a.tipo === 'entrada' && a.puntualidad === 'puntual').length
    const tardias = asistencias.filter(a => a.tipo === 'entrada' && a.puntualidad === 'tardia').length

    // Última entrada (para mostrar en la home del estudiante)
    const ultimaEntrada = asistencias.find(a => a.tipo === 'entrada')
    const ultimaSalida = asistencias.find(a => a.tipo === 'salida')

    return NextResponse.json({
      asistencias,
      resumen: {
        total,
        entradas,
        salidas,
        puntuales,
        tardias,
        ultima_entrada: ultimaEntrada?.fecha_hora || null,
        ultima_salida: ultimaSalida?.fecha_hora || null,
      },
    })
  } catch (err: any) {
    console.error('[GET /api/estudiante/mi-asistencia]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
