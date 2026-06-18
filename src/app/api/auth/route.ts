import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { comparePassword, signToken, requireAuth } from '@/lib/auth'
import type { LoginResponse } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username y password son requeridos' },
        { status: 400 }
      )
    }

    const usuario = await db.usuario.findUnique({ where: { username } })
    if (!usuario) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    if (usuario.estado !== 'activo') {
      return NextResponse.json(
        { error: `Usuario ${usuario.estado}. Contacte al administrador.` },
        { status: 403 }
      )
    }

    const valid = await comparePassword(password, usuario.password)
    if (!valid) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    const token = signToken({
      id: usuario.id,
      username: usuario.username,
      rol: usuario.rol as 'admin' | 'guardia',
      nombre_completo: usuario.nombre_completo,
    })

    const response: LoginResponse = {
      token,
      usuario: {
        id: usuario.id,
        username: usuario.username,
        nombre_completo: usuario.nombre_completo,
        rol: usuario.rol as 'admin' | 'guardia',
      },
    }
    return NextResponse.json(response)
  } catch (err: any) {
    console.error('[POST /api/auth/login]', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error
  try {
    const usuario = await db.usuario.findUnique({ where: { id: auth.id } })
    if (!usuario) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
    }
    const { password: _pw, ...safe } = usuario
    return NextResponse.json(safe)
  } catch (err: any) {
    console.error('[GET /api/auth/perfil]', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
