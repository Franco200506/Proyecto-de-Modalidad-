import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { emitWebSocket } from '@/lib/ws-emit'
import { evaluarPuntualidad } from '@/app/api/horario/route'

// POST /api/asistencias/registrar
// Body: { carnet, tipo?, metodo? }
// tipo default: auto-detect (salida if last was entrada, else entrada)
// metodo default: 'qr'
export async function POST(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const body = await req.json()
    const { carnet, tipo, metodo = 'qr' } = body

    if (!carnet) {
      return NextResponse.json({ error: 'carnet es requerido' }, { status: 400 })
    }

    const estudiante = await db.estudiante.findUnique({ where: { carnet } })
    if (!estudiante) {
      return NextResponse.json(
        { error: `Estudiante con carnet ${carnet} no encontrado` },
        { status: 404 }
      )
    }

    if (estudiante.estado !== 'activo') {
      return NextResponse.json(
        { error: `Acceso denegado. Estudiante ${estudiante.estado}` },
        { status: 403 }
      )
    }

    // Look up today's prior successful asistencia for this carnet
    const now = new Date()
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)
    const endOfToday = new Date(now)
    endOfToday.setHours(23, 59, 59, 999)

    const registroHoy = await db.asistencia.findFirst({
      where: {
        carnet,
        fecha_hora: { gte: startOfToday, lte: endOfToday },
        estado: 'exitoso',
      },
      orderBy: { fecha_hora: 'desc' },
    })

    let tipoFinal = tipo
    if (!tipoFinal) {
      tipoFinal = registroHoy && registroHoy.tipo === 'entrada' ? 'salida' : 'entrada'
    }

    // Evaluar puntualidad si es entrada
    let puntualidad = 'puntual'
    if (tipoFinal === 'entrada') {
      puntualidad = await evaluarPuntualidad(new Date())
    }

    const created = await db.asistencia.create({
      data: {
        id_estudiante: estudiante.id!,
        carnet,
        tipo: tipoFinal,
        metodo,
        estado: 'exitoso',
        puntualidad,
      },
      include: {
        estudiante: { select: { nombre: true, apellido: true, carrera: true } },
      },
    })

    const responseData = {
      ...created,
      estudiante: {
        nombre: created.estudiante?.nombre,
        apellido: created.estudiante?.apellido,
        carrera: created.estudiante?.carrera,
      },
    }

    // Emitir evento WebSocket para actualización en tiempo real del dashboard
    emitWebSocket('asistencia:registrada', {
      id: created.id,
      carnet: created.carnet,
      tipo: created.tipo,
      metodo: created.metodo,
      puntualidad: created.puntualidad,
      fecha_hora: created.fecha_hora.toISOString(),
      nombre: created.estudiante?.nombre || '',
      apellido: created.estudiante?.apellido || '',
      carrera: created.estudiante?.carrera || 'N/A',
    })

    return NextResponse.json(responseData, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/asistencias/registrar]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
