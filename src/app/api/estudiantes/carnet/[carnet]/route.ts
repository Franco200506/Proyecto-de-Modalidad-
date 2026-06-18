import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ carnet: string }> }
) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const { carnet } = await params
    const estudiante = await db.estudiante.findUnique({ where: { carnet } })
    if (!estudiante) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }
    return NextResponse.json(estudiante)
  } catch (err: any) {
    console.error('[GET /api/estudiantes/carnet/:carnet]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
