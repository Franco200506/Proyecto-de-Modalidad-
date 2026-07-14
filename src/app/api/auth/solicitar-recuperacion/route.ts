import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * POST /api/auth/solicitar-recuperacion
 * Registra una nueva solicitud de recuperación de contraseña.
 * Endpoint público (no requiere auth).
 *
 * Body: { username, nombre_completo, motivo }
 * Response 201: { id, message: "Solicitud registrada" }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { username, nombre_completo, motivo } = body

    // Validaciones
    if (!username || typeof username !== 'string' || !username.trim()) {
      return NextResponse.json(
        { error: 'Nombre de usuario requerido' },
        { status: 400 }
      )
    }
    if (!nombre_completo || typeof nombre_completo !== 'string' || nombre_completo.trim().length < 3) {
      return NextResponse.json(
        { error: 'Nombre completo es requerido (mínimo 3 caracteres)' },
        { status: 400 }
      )
    }
    if (!motivo || typeof motivo !== 'string' || motivo.trim().length < 5) {
      return NextResponse.json(
        { error: 'Motivo es requerido (mínimo 5 caracteres)' },
        { status: 400 }
      )
    }

    // Verificar que el usuario existe (doble verificación)
    const usuario = await db.usuario.findUnique({
      where: { username: username.trim() },
      select: { id: true, username: true, estado: true },
    })

    if (!usuario) {
      return NextResponse.json(
        { error: 'El usuario no existe en el sistema' },
        { status: 404 }
      )
    }

    if (usuario.estado !== 'activo') {
      return NextResponse.json(
        { error: `El usuario está ${usuario.estado}. Contacte directamente al administrador.` },
        { status: 403 }
      )
    }

    // Rate limiting suave: máximo 3 solicitudes pendientes por usuario
    const solicitudesPendientes = await db.solicitudRecuperacion.count({
      where: {
        username: username.trim(),
        estado: 'pendiente',
      },
    })

    if (solicitudesPendientes >= 3) {
      return NextResponse.json(
        {
          error: 'Ya tiene solicitudes pendientes. Espere a que el administrador las atienda o contacte directamente.',
        },
        { status: 429 }
      )
    }

    // Extraer IP y User-Agent para auditoría
    const forwarded = req.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') || 'desconocida'
    const userAgent = req.headers.get('user-agent') || 'desconocido'

    // Crear la solicitud
    const solicitud = await db.solicitudRecuperacion.create({
      data: {
        username: username.trim(),
        nombre_completo: nombre_completo.trim(),
        motivo: motivo.trim(),
        estado: 'pendiente',
        ip_solicitante: ip,
        user_agent: userAgent,
      },
      select: {
        id: true,
        username: true,
        creado_en: true,
      },
    })

    console.log(`[Recuperación] Nueva solicitud #${solicitud.id} para usuario "${solicitud.username}" desde IP ${ip}`)

    return NextResponse.json({
      id: solicitud.id,
      message: 'Solicitud registrada correctamente',
      creado_en: solicitud.creado_en,
    }, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/auth/solicitar-recuperacion]', err)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
