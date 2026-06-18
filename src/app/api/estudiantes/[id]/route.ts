import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const { id } = await params
    const estudiante = await db.estudiante.findUnique({ where: { id: Number(id) } })
    if (!estudiante) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }
    return NextResponse.json(estudiante)
  } catch (err: any) {
    console.error('[GET /api/estudiantes/:id]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error
  try {
    const { id } = await params
    const body = await req.json()
    const exists = await db.estudiante.findUnique({ where: { id: Number(id) } })
    if (!exists) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }
    const { id: _id, fecha_registro: _fr, ...updateData } = body
    const updated = await db.estudiante.update({
      where: { id: Number(id) },
      data: updateData,
    })
    return NextResponse.json(updated)
  } catch (err: any) {
    console.error('[PUT /api/estudiantes/:id]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error
  try {
    const { id } = await params
    const exists = await db.estudiante.findUnique({ where: { id: Number(id) } })
    if (!exists) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }
    // Cascade deletes asistencias via onDelete: Cascade
    await db.estudiante.delete({ where: { id: Number(id) } })
    return NextResponse.json({ message: 'Estudiante eliminado correctamente' })
  } catch (err: any) {
    console.error('[DELETE /api/estudiantes/:id]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
