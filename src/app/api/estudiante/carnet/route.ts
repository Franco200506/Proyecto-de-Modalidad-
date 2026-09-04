import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/estudiante/carnet
 * Obtiene los datos del carnet digital del estudiante autenticado.
 * Requiere rol "estudiante".
 *
 * Response 200: { carnet, nombre, apellido, carrera, correo, foto, color_tarjeta, template, qr_data }
 */
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  // Verificar que el usuario autenticado sea estudiante
  if (auth.rol !== 'estudiante') {
    return NextResponse.json(
      { error: 'Acceso denegado. Solo estudiantes.' },
      { status: 403 }
    )
  }

  try {
    // auth.id es el id del estudiante (lo guardamos en el JWT al hacer login)
    const estudiante = await db.estudiante.findUnique({
      where: { id: auth.id },
      select: {
        id: true,
        carnet: true,
        nombre: true,
        apellido: true,
        carrera: true,
        universidad: true,
        correo: true,
        telefono: true,
        foto: true,
        color_tarjeta: true,
        template: true,
        estado: true,
      },
    })

    if (!estudiante) {
      return NextResponse.json(
        { error: 'Estudiante no encontrado' },
        { status: 404 }
      )
    }

    if (estudiante.estado !== 'activo') {
      return NextResponse.json(
        { error: `Estudiante ${estudiante.estado}` },
        { status: 403 }
      )
    }

    // El QR data es el carnet (lo que el guardia escaneará)
    return NextResponse.json({
      ...estudiante,
      qr_data: estudiante.carnet,
    })
  } catch (err: any) {
    console.error('[GET /api/estudiante/carnet]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
