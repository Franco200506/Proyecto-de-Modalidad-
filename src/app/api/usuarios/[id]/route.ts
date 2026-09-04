import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, hashPassword } from '@/lib/auth'

// PUT /api/usuarios/:id — actualizar usuario (solo admin)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const { id } = await params
    const body = await req.json()
    const exists = await db.usuario.findUnique({ where: { id: Number(id) } })
    if (!exists) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    const { username, password, nombre_completo, rol, estado } = body

    // Si cambia el username, verificar que no exista
    if (username && username !== exists.username) {
      const dup = await db.usuario.findUnique({ where: { username } })
      if (dup) {
        return NextResponse.json({ error: `Ya existe un usuario con username "${username}"` }, { status: 400 })
      }
    }

    const updateData: any = {}
    if (username) updateData.username = username
    if (nombre_completo) updateData.nombre_completo = nombre_completo
    if (rol) updateData.rol = rol
    if (estado) updateData.estado = estado
    if (password) {
      updateData.password = await hashPassword(password)
    }

    const updated = await db.usuario.update({
      where: { id: Number(id) },
      data: updateData,
      select: {
        id: true, username: true, nombre_completo: true, rol: true, estado: true, created_at: true,
      },
    })
    return NextResponse.json(updated)
  } catch (err: any) {
    console.error('[PUT /api/usuarios/:id]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// DELETE /api/usuarios/:id — eliminar usuario (solo admin)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const { id } = await params
    const exists = await db.usuario.findUnique({ where: { id: Number(id) } })
    if (!exists) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }

    // No permitir eliminarse a sí mismo
    const tokenUser = (req as any).user
    if (tokenUser && tokenUser.id === Number(id)) {
      return NextResponse.json({ error: 'No puedes eliminar tu propia cuenta' }, { status: 400 })
    }

    await db.usuario.delete({ where: { id: Number(id) } })
    return NextResponse.json({ message: 'Usuario eliminado correctamente' })
  } catch (err: any) {
    console.error('[DELETE /api/usuarios/:id]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
