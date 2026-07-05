import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/reportes/alertas-inasistencia
// Detecta estudiantes activos con más de X días sin registrar entrada
// Query params: dias (default: 3) — umbral de días de inasistencia
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    const url = new URL(req.url)
    const diasUmbral = parseInt(url.searchParams.get('dias') || '3')

    // Obtener todos los estudiantes activos
    const estudiantes = await db.estudiante.findMany({
      where: { estado: 'activo' },
      select: {
        id: true, carnet: true, nombre: true, apellido: true,
        carrera: true, correo: true,
      },
    })

    const ahora = new Date()
    const alertas: any[] = []

    for (const est of estudiantes) {
      // Buscar la última entrada exitosa del estudiante
      const ultimaEntrada = await db.asistencia.findFirst({
        where: {
          id_estudiante: est.id,
          tipo: 'entrada',
          estado: 'exitoso',
        },
        orderBy: { fecha_hora: 'desc' },
      })

      let diasAusente = 0

      if (!ultimaEntrada) {
        // Nunca ha registrado entrada — contar desde la fecha de registro
        const estudianteFull = await db.estudiante.findUnique({
          where: { id: est.id },
          select: { fecha_registro: true },
        })
        if (estudianteFull) {
          const diff = ahora.getTime() - estudianteFull.fecha_registro.getTime()
          diasAusente = Math.floor(diff / (1000 * 60 * 60 * 24))
        }
      } else {
        const diff = ahora.getTime() - ultimaEntrada.fecha_hora.getTime()
        diasAusente = Math.floor(diff / (1000 * 60 * 60 * 24))
      }

      // Solo alertar si supera el umbral Y han pasado días laborables
      // (excluir fines de semana para no dar falsas alertas)
      if (diasAusente >= diasUmbral) {
        // Verificar que al menos uno de esos días fue laborable
        let diasLaborables = 0
        for (let i = 1; i <= diasAusente; i++) {
          const d = new Date(ahora)
          d.setDate(ahora.getDate() - i)
          const day = d.getDay()
          if (day !== 0 && day !== 6) diasLaborables++
        }

        if (diasLaborables >= diasUmbral) {
          alertas.push({
            id: est.id,
            carnet: est.carnet,
            nombre: est.nombre,
            apellido: est.apellido,
            carrera: est.carrera,
            correo: est.correo,
            diasAusente,
            ultimaEntrada: ultimaEntrada ? ultimaEntrada.fecha_hora.toISOString() : null,
            diasLaborables,
            nivel: diasAusente >= 7 ? 'critico' : diasAusente >= 5 ? 'alto' : 'medio',
          })
        }
      }
    }

    // Ordenar por días de ausencia descendente
    alertas.sort((a, b) => b.diasAusente - a.diasAusente)

    return NextResponse.json(alertas)
  } catch (err: any) {
    console.error('[GET /api/reportes/alertas-inasistencia]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
