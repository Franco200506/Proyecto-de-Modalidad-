import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

/**
 * PATCH /api/solicitudes-recuperacion/[id]
 * Actualiza el estado de una solicitud de recuperación.
 * Requiere rol admin.
 *
 * Body: { estado: 'atendida' | 'rechazada' }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const { id } = await params
    const body = await req.json()
    const { estado } = body

    if (!['atendida', 'rechazada'].includes(estado)) {
      return NextResponse.json(
        { error: 'Estado inválido. Debe ser "atendida" o "rechazada".' },
        { status: 400 }
      )
    }

    const existe = await db.solicitudRecuperacion.findUnique({
      where: { id: Number(id) },
    })
    if (!existe) {
      return NextResponse.json(
        { error: 'Solicitud no encontrada' },
        { status: 404 }
      )
    }

    const actualizada = await db.solicitudRecuperacion.update({
      where: { id: Number(id) },
      data: {
        estado,
        atendida_en: new Date(),
        atendida_por: auth.id,
      },
    })

    console.log(`[Solicitudes] Solicitud #${id} marcada como ${estado} por admin ${auth.username}`)

    return NextResponse.json(actualizada)
  } catch (err: any) {
    console.error('[PATCH /api/solicitudes-recuperacion/[id]]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
