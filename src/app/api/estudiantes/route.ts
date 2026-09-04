import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth, requireRole } from '@/lib/auth'

// GET /api/estudiantes - list all
// GET /api/estudiantes?stats=dashboard - dashboard aggregate
// GET /api/estudiantes?carnet=XXX - find one by carnet (any format, including special chars)
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  const url = new URL(req.url)
  const stats = url.searchParams.get('stats')
  const carnet = url.searchParams.get('carnet')

  if (stats === 'dashboard') {
    return getDashboard()
  }

  // Búsqueda por carnet vía query param (soporta cualquier formato de carnet)
  if (carnet) {
    try {
      const estudiante = await db.estudiante.findUnique({ where: { carnet } })
      if (!estudiante) {
        return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
      }
      // No devolver el hash del PIN; en su lugar, devolver pin_habilitado como booleano
      const { pin, ...resto } = estudiante
      return NextResponse.json({ ...resto, pin_habilitado: !!pin })
    } catch (err: any) {
      console.error('[GET /api/estudiantes?carnet]', err)
      return NextResponse.json({ error: 'Error interno' }, { status: 500 })
    }
  }

  try {
    const estudiantes = await db.estudiante.findMany({
      orderBy: { fecha_registro: 'desc' },
    })
    // No devolver el hash del PIN a ningún cliente
    const sanitized = estudiantes.map(({ pin, ...resto }) => ({
      ...resto,
      pin_habilitado: !!pin,
    }))
    return NextResponse.json(sanitized)
  } catch (err: any) {
    console.error('[GET /api/estudiantes]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

async function getDashboard() {
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)
  const endOfToday = new Date(now)
  endOfToday.setHours(23, 59, 59, 999)

  // totalEstudiantes: active students
  const totalEstudiantes = await db.estudiante.count({
    where: { estado: 'activo' },
  })

  // presentesHoy: distinct carnet with successful 'entrada' today
  const entradasHoy = await db.asistencia.findMany({
    where: {
      tipo: 'entrada',
      estado: 'exitoso',
      fecha_hora: { gte: startOfToday, lte: endOfToday },
    },
    select: { carnet: true },
    distinct: ['carnet'],
  })
  const presentesHoy = entradasHoy.length
  const ausentesHoy = Math.max(0, totalEstudiantes - presentesHoy)
  const porcentajeAsistencia =
    totalEstudiantes === 0
      ? 0
      : Math.round((presentesHoy / totalEstudiantes) * 100)

  // Distribución por carrera (activos)
  const estudiantesActivos = await db.estudiante.findMany({
    where: { estado: 'activo' },
    select: { carrera: true },
  })
  const carreraMap = new Map<string, number>()
  for (const e of estudiantesActivos) {
    carreraMap.set(e.carrera, (carreraMap.get(e.carrera) || 0) + 1)
  }
  const distribucionCarreras = Array.from(carreraMap.entries()).map(([carrera, cantidad]) => ({
    carrera,
    cantidad,
  }))

  // Asistencia semanal (últimos 7 días)
  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
  const asistenciaSemanal: { dia: string; cantidad: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    const start = new Date(d); start.setHours(0, 0, 0, 0)
    const end = new Date(d); end.setHours(23, 59, 59, 999)
    const count = await db.asistencia.count({
      where: {
        tipo: 'entrada',
        estado: 'exitoso',
        fecha_hora: { gte: start, lte: end },
      },
    })
    asistenciaSemanal.push({ dia: diasSemana[d.getDay()], cantidad: count })
  }

  // Últimos 10 registros exitosos
  const ultimos = await db.asistencia.findMany({
    where: { estado: 'exitoso' },
    orderBy: { fecha_hora: 'desc' },
    take: 10,
    include: { estudiante: { select: { nombre: true, apellido: true, carrera: true } } },
  })
  const ultimosRegistros = ultimos.map((a) => ({
    id: a.id,
    carnet: a.carnet,
    tipo: a.tipo,
    fecha_hora: a.fecha_hora.toISOString(),
    nombre_completo: a.estudiante
      ? `${a.estudiante.nombre} ${a.estudiante.apellido}`
      : 'Estudiante Eliminado',
    carrera: a.estudiante?.carrera || 'N/A',
    puntualidad: a.puntualidad || 'puntual',
  }))

  // === DATOS PARA KPIs INTERACTIVOS ===

  // Lista de todos los estudiantes activos (para KPI Total)
  const listaEstudiantes = await db.estudiante.findMany({
    where: { estado: 'activo' },
    select: { id: true, carnet: true, nombre: true, apellido: true, carrera: true, estado: true },
    orderBy: { nombre: 'asc' },
    take: 50,
  })

  // Lista de estudiantes presentes hoy (para KPI Presentes)
  const presentesCarnets = entradasHoy.map(e => e.carnet)
  const listaPresentes = presentesCarnets.length > 0
    ? await db.estudiante.findMany({
        where: { carnet: { in: presentesCarnets } },
        select: { id: true, carnet: true, nombre: true, apellido: true, carrera: true },
        orderBy: { nombre: 'asc' },
      })
    : []

  // Lista de estudiantes ausentes hoy (para KPI Ausentes)
  const listaAusentes = await db.estudiante.findMany({
    where: {
      estado: 'activo',
      carnet: { notIn: presentesCarnets },
    },
    select: { id: true, carnet: true, nombre: true, apellido: true, carrera: true },
    orderBy: { nombre: 'asc' },
    take: 50,
  })

  // Detalle de tasa de asistencia por carrera (para KPI Tasa)
  const tasaPorCarrera = distribucionCarreras.map(dc => {
    const presentesCarrera = listaPresentes.filter(p => p.carrera === dc.carrera).length
    return {
      carrera: dc.carrera,
      total: dc.cantidad,
      presentes: presentesCarrera,
      porcentaje: dc.cantidad > 0 ? Math.round((presentesCarrera / dc.cantidad) * 100) : 0,
    }
  })

  return NextResponse.json({
    totalEstudiantes,
    presentesHoy,
    ausentesHoy,
    porcentajeAsistencia,
    distribucionCarreras,
    asistenciaSemanal,
    ultimosRegistros,
    // Listas para KPIs interactivos
    listaEstudiantes,
    listaPresentes,
    listaAusentes,
    tasaPorCarrera,
  })
}

// POST /api/estudiantes - create (admin only)
export async function POST(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { carnet, nombre, apellido, carrera, universidad, correo, telefono, foto, color_tarjeta, template, custom_template_image, custom_qr_position, estado } = body

    if (!carnet || !nombre || !apellido || !carrera || !correo) {
      return NextResponse.json(
        { error: 'Faltan campos requeridos (carnet, nombre, apellido, carrera, correo)' },
        { status: 400 }
      )
    }

    // Carnet acepta cualquier formato: con/sin barra, con/sin letra, números, etc.
    // Solo se valida unicidad en la base de datos.
    const exists = await db.estudiante.findUnique({ where: { carnet } })
    if (exists) {
      return NextResponse.json(
        { error: `Ya existe un estudiante con carnet ${carnet}` },
        { status: 400 }
      )
    }

    const created = await db.estudiante.create({
      data: {
        carnet,
        nombre,
        apellido,
        carrera,
        universidad: universidad || 'Universidad Nacional Multidisciplinaria Ricardo Morales Avilés',
        correo,
        telefono: telefono || null,
        foto: foto || null,
        color_tarjeta: color_tarjeta || 'azul',
        template: template || 'minimalista',
        custom_template_image: custom_template_image || null,
        custom_qr_position: custom_qr_position || 'bottom-right',
        estado: estado || 'activo',
        qr_generado: true,
      },
    })
    return NextResponse.json(created, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/estudiantes]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
