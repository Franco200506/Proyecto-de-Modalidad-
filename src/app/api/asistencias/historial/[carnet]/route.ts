import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/asistencias/historial/:carnet - last 50 successful records for a student
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ carnet: string }> }
) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const { carnet } = await params
    const historial = await db.asistencia.findMany({
      where: { carnet, estado: 'exitoso' },
      orderBy: { fecha_hora: 'desc' },
      take: 50,
    })
    return NextResponse.json(historial)
  } catch (err: any) {
    console.error('[GET /api/asistencias/historial/:carnet]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
