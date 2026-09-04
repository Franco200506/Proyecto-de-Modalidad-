import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'

// GET /api/horario — obtiene la configuración de horario activa
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    let config = await db.horarioConfig.findFirst({
      where: { activo: true },
      orderBy: { actualizado_en: 'desc' },
    })

    if (!config) {
      config = await db.horarioConfig.create({
        data: { hora_entrada: '07:00', tolerancia_min: 15, activo: true },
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
 * Helper: Determina si una entrada es puntual o tardía.
 * Lógica: Si la hora actual (en zona horaria America/Guatemala) es DESPUÉS
 * de (hora_entrada + tolerancia), es TARDÍA.
 *
 * Ej: hora_entrada=07:00, tolerancia=15 → límite 07:15 (hora Guatemala).
 *     Entrada a las 07:10 Guatemala → PUNTUAL
 *     Entrada a las 07:20 Guatemala → TARDÍA
 *
 * IMPORTANTE: Esta función interpreta la hora configurada en zona horaria
 * America/Guatemala (UTC-6), sin depender de la zona horaria del proceso
 * (que puede ser UTC si el servidor corre en un contenedor cloud).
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

    // Obtener los componentes de fecha/hora en zona horaria America/Guatemala
    // Esto es robusto a cualquier TZ del proceso (UTC, America/Guatemala, etc.)
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guatemala',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    }).formatToParts(fechaHora)

    const get = (t: string) => parts.find(p => p.type === t)?.value || '0'
    const gYear = parseInt(get('year'))
    const gMonth = parseInt(get('month')) - 1  // JS months: 0-11
    const gDay = parseInt(get('day'))
    const gHour = parseInt(get('hour')) % 24    // hour='24' puede aparecer, normalizar a 0
    const gMinute = parseInt(get('minute'))

    // Guatemala es UTC-6 (sin horario de verano desde 2006).
    // Para construir una fecha UTC que represente "hoy a las horaEntrada:minEntrada"
    // en hora Guatemala, sumamos 6 horas.
    const entradaOficialUTC = Date.UTC(gYear, gMonth, gDay, horaEntrada + 6, minEntrada, 0, 0)
    const limiteTardiaUTC = entradaOficialUTC + config.tolerancia_min * 60 * 1000
    const registroUTC = fechaHora.getTime()

    if (registroUTC > limiteTardiaUTC) {
      return 'tardia'
    }

    return 'puntual'
  } catch (err) {
    console.error('[evaluarPuntualidad]', err)
    return 'puntual'
  }
}
