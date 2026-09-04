import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * POST /api/auth/verificar-usuario
 * Verifica si un nombre de usuario existe en el sistema.
 * Endpoint público (no requiere auth) — usado por el flujo de "Olvidé mi contraseña".
 *
 * Body: { username: string }
 * Response 200: { exists: true, message: "Usuario verificado" }
 * Response 404: { error: "Usuario no encontrado" }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { username } = body

    if (!username || typeof username !== 'string') {
      return NextResponse.json(
        { error: 'Nombre de usuario requerido' },
        { status: 400 }
      )
    }

    const usuario = await db.usuario.findUnique({
      where: { username: username.trim() },
      select: {
        id: true,
        username: true,
        nombre_completo: true,
        rol: true,
        estado: true,
      },
    })

    if (!usuario) {
      return NextResponse.json(
        { error: 'El usuario no existe en el sistema. Verifique e intente nuevamente.' },
        { status: 404 }
      )
    }

    if (usuario.estado !== 'activo') {
      return NextResponse.json(
        { error: `El usuario está ${usuario.estado}. Contacte al administrador.` },
        { status: 403 }
      )
    }

    // No devolver información sensible — solo confirmar que existe
    return NextResponse.json({
      exists: true,
      message: 'Usuario verificado correctamente',
    })
  } catch (err: any) {
    console.error('[POST /api/auth/verificar-usuario]', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
