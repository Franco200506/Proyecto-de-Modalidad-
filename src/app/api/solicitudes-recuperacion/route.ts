import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

/**
 * GET /api/solicitudes-recuperacion
 * Lista todas las solicitudes de recuperación de contraseña.
 * Requiere rol admin.
 */
export async function GET(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const solicitudes = await db.solicitudRecuperacion.findMany({
      orderBy: { creado_en: 'desc' },
      take: 200,
    })

    return NextResponse.json(solicitudes)
  } catch (err: any) {
    console.error('[GET /api/solicitudes-recuperacion]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
