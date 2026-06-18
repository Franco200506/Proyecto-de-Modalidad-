import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import type { ReportePorcentajeItem } from '@/lib/types'

// GET /api/reportes/porcentajes - admin only
// Returns totalDiasClase + per-student attendance percentages
export async function GET(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error
  try {
    // totalDiasClase = count of distinct DATE(fecha_hora) for successful 'entrada' rows
    const entradas = await db.asistencia.findMany({
      where: { tipo: 'entrada', estado: 'exitoso' },
      select: { fecha_hora: true },
    })
    const distinctDays = new Set<string>()
    for (const e of entradas) {
      distinctDays.add(e.fecha_hora.toISOString().slice(0, 10))
    }
    const totalDiasClase = distinctDays.size

    const estudiantes = await db.estudiante.findMany({
      orderBy: { apellido: 'asc' },
    })

    const reporte: ReportePorcentajeItem[] = []
    for (const e of estudiantes) {
      const asistencias = await db.asistencia.count({
        where: {
          id_estudiante: e.id,
          tipo: 'entrada',
          estado: 'exitoso',
        },
      })
      const porcentaje =
        totalDiasClase === 0
          ? 0
          : Math.round((asistencias / totalDiasClase) * 100)
      reporte.push({
        id: e.id!,
        carnet: e.carnet,
        nombre: e.nombre,
        apellido: e.apellido,
        nombre_completo: `${e.nombre} ${e.apellido}`,
        carrera: e.carrera,
        estado: e.estado,
        asistencias,
        totalDiasClase,
        porcentaje,
      })
    }

    return NextResponse.json({ totalDiasClase, reporte })
  } catch (err: any) {
    console.error('[GET /api/reportes/porcentajes]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
