import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole, hashPassword } from '@/lib/auth'

/**
 * PUT /api/estudiantes/[id]/pin
 * Configura o actualiza el PIN de acceso del estudiante (rol estudiante).
 * Requiere rol admin.
 *
 * Body: { pin: string (4-6 dígitos) }  — pin "" (vacío) para deshabilitar
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const { id } = await params
    const body = await req.json()
    const { pin } = body

    // Verificar que el estudiante existe
    const estudiante = await db.estudiante.findUnique({
      where: { id: Number(id) },
      select: { id: true, carnet: true, nombre: true, apellido: true, estado: true },
    })

    if (!estudiante) {
      return NextResponse.json(
        { error: 'Estudiante no encontrado' },
        { status: 404 }
      )
    }

    // Si el PIN es vacío, lo deshabilitamos (null)
    if (!pin || pin.toString().trim() === '') {
      const actualizado = await db.estudiante.update({
        where: { id: Number(id) },
        data: { pin: null },
        select: { id: true, carnet: true, nombre: true, apellido: true },
      })
      console.log(`[PUT /api/estudiantes/${id}/pin] PIN deshabilitado por admin ${auth.username}`)
      return NextResponse.json({
        ...actualizado,
        pin_habilitado: false,
        message: 'PIN deshabilitado. El estudiante no podrá acceder al portal móvil.',
      })
    }

    // Validar PIN: 4-6 dígitos numéricos
    const pinStr = pin.toString().trim()
    if (!/^\d{4,6}$/.test(pinStr)) {
      return NextResponse.json(
        { error: 'El PIN debe tener entre 4 y 6 dígitos numéricos' },
        { status: 400 }
      )
    }

    // Hashear PIN con bcrypt
    const pinHash = await hashPassword(pinStr)

    const actualizado = await db.estudiante.update({
      where: { id: Number(id) },
      data: { pin: pinHash },
      select: { id: true, carnet: true, nombre: true, apellido: true },
    })

    console.log(`[PUT /api/estudiantes/${id}/pin] PIN actualizado por admin ${auth.username} para ${estudiante.carnet}`)

    return NextResponse.json({
      ...actualizado,
      pin_habilitado: true,
      message: `PIN configurado para ${estudiante.nombre} ${estudiante.apellido} (${estudiante.carnet})`,
    })
  } catch (err: any) {
    console.error('[PUT /api/estudiantes/[id]/pin]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
