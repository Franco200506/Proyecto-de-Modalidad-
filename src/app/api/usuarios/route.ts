import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth, requireRole, hashPassword } from '@/lib/auth'

// GET /api/usuarios — lista todos los usuarios (o busca por username si se pasa ?username=)
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    const { searchParams } = new URL(req.url)
    const usernameFilter = searchParams.get('username')

    if (usernameFilter) {
      // Búsqueda por username específico
      const usuario = await db.usuario.findUnique({
        where: { username: usernameFilter },
        select: {
          id: true,
          username: true,
          nombre_completo: true,
          rol: true,
          estado: true,
          created_at: true,
        },
      })
      if (!usuario) {
        return NextResponse.json(
          { error: 'Usuario no encontrado' },
          { status: 404 }
        )
      }
      return NextResponse.json(usuario)
    }

    // Lista completa
    const usuarios = await db.usuario.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        username: true,
        nombre_completo: true,
        rol: true,
        estado: true,
        created_at: true,
      },
    })
    return NextResponse.json(usuarios)
  } catch (err: any) {
    console.error('[GET /api/usuarios]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// POST /api/usuarios — crear usuario (solo admin)
export async function POST(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { username, password, nombre_completo, rol, estado } = body

    if (!username || !password || !nombre_completo || !rol) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos (username, password, nombre_completo, rol)' },
        { status: 400 }
      )
    }

    const exists = await db.usuario.findUnique({ where: { username } })
    if (exists) {
      return NextResponse.json(
        { error: `Ya existe un usuario con username "${username}"` },
        { status: 400 }
      )
    }

    const hashedPassword = await hashPassword(password)
    const created = await db.usuario.create({
      data: {
        username,
        password: hashedPassword,
        nombre_completo,
        rol,
        estado: estado || 'activo',
      },
      select: {
        id: true, username: true, nombre_completo: true, rol: true, estado: true, created_at: true,
      },
    })
    return NextResponse.json(created, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/usuarios]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
