import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { signToken, comparePassword } from '@/lib/auth'

/**
 * POST /api/auth-estudiante
 * Autenticación del estudiante con carnet + PIN.
 * Endpoint público (no requiere auth).
 *
 * Body: { carnet, pin }
 * Response 200: { token, estudiante: {...sin pin} }
 * Response 401: { error: "Credenciales inválidas" }
 * Response 403: { error: "Estudiante no activo" }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { carnet, pin } = body

    if (!carnet || !pin) {
      return NextResponse.json(
        { error: 'Carnet y PIN son requeridos' },
        { status: 400 }
      )
    }

    // Buscar estudiante por carnet
    const estudiante = await db.estudiante.findUnique({
      where: { carnet: carnet.trim().toUpperCase() },
    })

    if (!estudiante) {
      return NextResponse.json(
        { error: 'Carnet no registrado en el sistema' },
        { status: 404 }
      )
    }

    if (estudiante.estado !== 'activo') {
      return NextResponse.json(
        { error: `Estudiante ${estudiante.estado}. Contacte al administrador.` },
        { status: 403 }
      )
    }

    // Verificar que tenga PIN configurado
    if (!estudiante.pin) {
      return NextResponse.json(
        { error: 'No tiene acceso habilitado. Contacte al administrador para configurar su PIN.' },
        { status: 403 }
      )
    }

    // Verificar PIN
    const pinValido = await comparePassword(pin.toString(), estudiante.pin)
    if (!pinValido) {
      return NextResponse.json(
        { error: 'PIN incorrecto' },
        { status: 401 }
      )
    }

    // Generar JWT con rol "estudiante" e id_estudiante
    const token = signToken({
      id: estudiante.id,
      username: estudiante.carnet,
      rol: 'estudiante',
      nombre_completo: `${estudiante.nombre} ${estudiante.apellido}`,
    })

    return NextResponse.json({
      token,
      estudiante: {
        id: estudiante.id,
        carnet: estudiante.carnet,
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        carrera: estudiante.carrera,
        correo: estudiante.correo,
        foto: estudiante.foto,
        color_tarjeta: estudiante.color_tarjeta,
        template: estudiante.template,
        estado: estudiante.estado,
      },
    })
  } catch (err: any) {
    console.error('[POST /api/auth-estudiante]', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
