import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'

// GET /api/horario — obtiene la configuración de horario activa
export async function GET(req: NextRequest) {
  const auth = requireRole(req)
  if ('error' in auth) return auth.error

  try {
    let config = await db.horarioConfig.findFirst({
      where: { activo: true },
      orderBy: { actualizado_en: 'desc' },
    })

    // Si no existe, crear una con valores por defecto
    if (!config) {
      config = await db.horarioConfig.create({
        data: {
          hora_entrada: '07:00',
          tolerancia_min: 15,
          activo: true,
        },
      })
    }

    return NextResponse.json(config)
  } catch (err: any) {
    console.error('[GET /api/horario]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// PUT /api/horario — actualiza la configuración de horario (solo admin)
export async function PUT(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { hora_entrada, tolerancia_min } = body

    if (!hora_entrada || !/^\d{2}:\d{2}$/.test(hora_entrada)) {
      return NextResponse.json(
        { error: 'hora_entrada debe tener formato HH:MM (ej: 07:00)' },
        { status: 400 }
      )
    }

    if (tolerancia_min === undefined || tolerancia_min < 0 || tolerancia_min > 120) {
      return NextResponse.json(
        { error: 'tolerancia_min debe estar entre 0 y 120' },
        { status: 400 }
      )
    }

    // Buscar config existente
    let config = await db.horarioConfig.findFirst({ where: { activo: true } })

    if (config) {
      config = await db.horarioConfig.update({
        where: { id: config.id },
        data: { hora_entrada, tolerancia_min: parseInt(tolerancia_min) },
      })
    } else {
      config = await db.horarioConfig.create({
        data: { hora_entrada, tolerancia_min: parseInt(tolerancia_min), activo: true },
      })
    }

    return NextResponse.json(config)
  } catch (err: any) {
    console.error('[PUT /api/horario]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

/**
 * Helper: Determina si una entrada es puntual o tardía basándose en la config de horario.
 * Retorna 'puntual' o 'tardia'.
 */
export async function evaluarPuntualidad(fechaHora: Date): Promise<string> {
  try {
    let config = await db.horarioConfig.findFirst({ where: { activo: true } })
    if (!config) {
      config = await db.horarioConfig.create({
        data: { hora_entrada: '07:00', tolerancia_min: 15, activo: true },
      })
    }

    const [horaStr, minStr] = config.hora_entrada.split(':')
    const horaEntrada = parseInt(horaStr)
    const minEntrada = parseInt(minStr)

    // Crear fecha de hoy con la hora de entrada configurada
    const fechaEntradaOficial = new Date(fechaHora)
    fechaEntradaOficial.setHours(horaEntrada, minEntrada, 0, 0)

    // Calcular límite: hora entrada + tolerancia
    const limiteTardia = new Date(fechaEntradaOficial)
    limiteTardia.setMinutes(limiteTardia.getMinutes() + config.tolerancia_min)

    // Si el registro es después del límite, es tardía
    if (fechaHora > limiteTardia) {
      return 'tardia'
    }

    return 'puntual'
  } catch (err) {
    console.error('[evaluarPuntualidad]', err)
    return 'puntual' // en caso de error, asumir puntual
  }
}
