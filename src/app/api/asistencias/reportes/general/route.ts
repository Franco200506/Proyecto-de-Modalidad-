import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/asistencias/reportes/general?fechaInicio=&fechaFin=&carrera=&tipo=
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const url = new URL(req.url)
    const fechaInicio = url.searchParams.get('fechaInicio')
    const fechaFin = url.searchParams.get('fechaFin')
    const carrera = url.searchParams.get('carrera')
    const tipo = url.searchParams.get('tipo')

    const where: any = { estado: 'exitoso' }
    if (fechaInicio || fechaFin) {
      where.fecha_hora = {}
      if (fechaInicio) {
        where.fecha_hora.gte = new Date(fechaInicio + 'T00:00:00')
      }
      if (fechaFin) {
        where.fecha_hora.lte = new Date(fechaFin + 'T23:59:59.999')
      }
    }
    if (tipo && tipo !== 'todos') {
      where.tipo = tipo
    }
    if (carrera && carrera !== 'todas') {
      where.estudiante = { carrera }
    }

    const asistencias = await db.asistencia.findMany({
      where,
      orderBy: { fecha_hora: 'desc' },
      include: {
        estudiante: { select: { nombre: true, apellido: true, carrera: true } },
      },
    })

    const result = asistencias.map((a) => ({
      id: a.id,
      carnet: a.carnet,
      tipo: a.tipo,
      metodo: a.metodo,
      estado: a.estado,
      puntualidad: a.puntualidad || 'puntual',
      fecha_hora: a.fecha_hora.toISOString(),
      nombre: a.estudiante?.nombre || '',
      apellido: a.estudiante?.apellido || '',
      carrera: a.estudiante?.carrera || 'N/A',
    }))

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[GET /api/asistencias/reportes/general]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
