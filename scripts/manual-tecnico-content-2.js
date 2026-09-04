/**
 * manual-tecnico-content-2.js — Capítulos 4-5 (Modelo de Datos + API REST)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 4: MODELO DE DATOS
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Modelo de Datos"),
    p("Este capítulo documenta el modelo de datos completo del sistema, incluyendo el esquema de Prisma, la estructura de cada tabla, las relaciones entre ellas, y las decisiones de diseño tomadas. El modelo se diseñó priorizando la simplicidad (solo 4 tablas), la integridad referencial garantizada por Prisma, y la capacidad de auditar registros históricos."),

    h2("4.1 Esquema de Prisma"),
    p("El esquema se define en prisma/schema.prisma. Prisma genera el cliente tipado a partir de este archivo, sincroniza la base de datos con prisma db push, y maneja migraciones automáticamente."),
    ...codeBlock(
`// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // file:./db/custom.db
}

model Usuario {
  id              Int      @id @default(autoincrement())
  username        String   @unique
  password        String   // hash bcrypt
  nombre_completo String
  rol             String   // 'admin' | 'guardia'
  estado          String   @default("activo")
  created_at      DateTime @default(now())
  @@map("usuarios")
}

model Estudiante {
  id             Int       @id @default(autoincrement())
  carnet         String    @unique
  nombre         String
  apellido       String
  carrera        String
  universidad    String    @default("UNMRMA")
  correo         String
  telefono       String?
  foto           String?   // base64 data URL
  color_tarjeta  String    @default("azul")
  template       String    @default("minimalista")
  pin            String?   // hash bcrypt, null si no tiene acceso móvil
  estado         String    @default("activo")
  qr_generado    Boolean   @default(false)
  fecha_registro DateTime  @default(now())
  asistencias    Asistencia[]
  @@map("estudiantes")
}

model Asistencia {
  id            Int        @id @default(autoincrement())
  id_estudiante Int
  carnet        String     // denormalizado para consultas rápidas
  fecha_hora    DateTime   @default(now())
  tipo          String     // 'entrada' | 'salida'
  metodo        String     @default("qr")
  estado        String     @default("exitoso")
  puntualidad   String     @default("puntual")
  estudiante    Estudiante @relation(fields: [id_estudiante], references: [id], onDelete: Cascade)
  @@map("asistencias")
}

model HorarioConfig {
  id              Int      @id @default(autoincrement())
  hora_entrada    String   @default("07:00")
  tolerancia_min  Int      @default(15)
  activo          Boolean  @default(true)
  creado_en       DateTime @default(now())
  actualizado_en  DateTime @updatedAt
  @@map("horario_config")
}`,
      "Archivo: prisma/schema.prisma"
    ),

    h2("4.2 Decisiones de Diseño del Modelo"),
    p("El campo carnet en la tabla Asistencia está denormalizado (se repite aunque exista la relación con Estudiante) para acelerar las consultas de reportes sin requerir JOINs. La regla onDelete: Cascade en la relación Estudiante-Asistencia garantiza que al eliminar un estudiante se eliminen también sus registros, evitando huérfanos."),
    p("El campo pin en Estudiante es nullable: si es null, el estudiante no tiene acceso al portal móvil habilitado. El hash bcrypt se guarda ahí, nunca en texto plano. El frontend nunca recibe el hash; el endpoint GET /api/estudiantes devuelve un campo calculado pin_habilitado (booleano)."),
    p("El campo puntualidad en Asistencia se calcula al momento de la inserción (no dinámicamente) y se congela en el registro histórico. Esto significa que si el administrador cambia la configuración de horario a mitad del semestre, los registros anteriores conservan el valor calculado con la política vigente en ese momento, lo cual es importante para auditoría."),

    h2("4.3 Comandos de Prisma Utilizados"),
    tableTitle("Tabla 4.1. Comandos de Prisma más utilizados"),
    threeLineTable(
      ["Comando", "Propósito"],
      [
        ["npx prisma db push", "Sincroniza el schema.prisma con la BD (sin migraciones formales, ideal para SQLite)"],
        ["npx prisma generate", "Regenera el cliente Prisma tipado (necesario tras cambios en schema.prisma)"],
        ["npx prisma studio", "Abre interfaz web para explorar/editar datos de la BD"],
        ["npx prisma migrate dev", "Crea migración formal (recomendado para producción con PostgreSQL)"],
      ],
      [40, 60]
    ),
  ];
}

// ============================================================
// CAPÍTULO 5: API REST
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: API REST"),
    p("Este capítulo documenta todos los endpoints de la API REST del sistema, organizados por funcionalidad. Cada endpoint incluye su método HTTP, ruta, autenticación requerida, cuerpo de solicitud, y respuesta. La API está bajo el prefijo /api y se implementa con API Routes de Next.js."),

    h2("5.1 Endpoints de Autenticación"),
    p("El sistema maneja dos flujos de autenticación separados: uno para personal (admin/guardia) con usuario+contraseña, y otro para estudiantes con carnet+PIN. Ambos generan JWT con expiración de 24 horas."),
    tableTitle("Tabla 5.1. Endpoints de autenticación"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/auth", "Público", "Login admin/guardia con {username, password} → {token, usuario}"],
        ["POST", "/api/auth-estudiante", "Público", "Login estudiante con {carnet, pin} → {token, estudiante}"],
      ],
      [10, 30, 16, 44]
    ),

    h3("5.1.1 Implementación del Login de Estudiante"),
    p("El login del estudiante usa el carnet como identificador y un PIN de 4-6 dígitos como credencial. El PIN se hashea con bcrypt al configurarlo (en PUT /api/estudiantes/[id]/pin) y se compara con bcrypt.compare en el login."),
    ...codeBlock(
`// src/app/api/auth-estudiante/route.ts
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { carnet, pin } = body

  // Buscar estudiante por carnet (uppercase para normalizar)
  const estudiante = await db.estudiante.findUnique({
    where: { carnet: carnet.trim().toUpperCase() },
  })

  if (!estudiante) return NextResponse.json({ error: 'Carnet no registrado' }, { status: 404 })
  if (estudiante.estado !== 'activo') return NextResponse.json({ error: 'Estudiante inactivo' }, { status: 403 })
  if (!estudiante.pin) return NextResponse.json({ error: 'Sin acceso habilitado' }, { status: 403 })

  // Verificar PIN con bcrypt
  const pinValido = await comparePassword(pin.toString(), estudiante.pin)
  if (!pinValido) return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 })

  // Generar JWT con rol 'estudiante'
  const token = signToken({
    id: estudiante.id,           // importante: el id del estudiante
    username: estudiante.carnet, // el carnet como username
    rol: 'estudiante',
    nombre_completo: \`\${estudiante.nombre} \${estudiante.apellido}\`,
  })

  return NextResponse.json({ token, estudiante: { ...sin pin } })
}`,
      "Endpoint POST /api/auth-estudiante (simplificado)"
    ),

    h2("5.2 Endpoints de Estudiantes"),
    tableTitle("Tabla 5.2. Endpoints de gestión de estudiantes"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["GET", "/api/estudiantes", "Cualquiera", "Lista estudiantes (sin hash de PIN, con pin_habilitado booleano)"],
        ["GET", "/api/estudiantes?carnet=X", "Cualquiera", "Busca estudiante por carnet"],
        ["POST", "/api/estudiantes", "Admin", "Crea estudiante"],
        ["PUT", "/api/estudiantes/[id]", "Admin", "Actualiza datos del estudiante"],
        ["DELETE", "/api/estudiantes/[id]", "Admin", "Elimina estudiante (cascade asistencias)"],
        ["PUT", "/api/estudiantes/[id]/pin", "Admin", "Configura o deshabilita PIN del estudiante"],
      ],
      [10, 36, 16, 38]
    ),

    h3("5.2.1 Configuración del PIN del Estudiante"),
    p("El endpoint PUT /api/estudiantes/[id]/pin permite al administrador configurar el PIN de acceso móvil del estudiante. Si se envía pin vacío, se deshabilita el acceso (se pone null en la BD). El PIN se valida: 4-6 dígitos numéricos."),
    ...codeBlock(
`// src/app/api/estudiantes/[id]/pin/route.ts
export async function PUT(req, { params }) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  const { id } = await params
  const { pin } = await req.json()

  // Si pin es vacío, deshabilitar acceso
  if (!pin || pin.toString().trim() === '') {
    await db.estudiante.update({ where: { id: Number(id) }, data: { pin: null } })
    return NextResponse.json({ pin_habilitado: false, message: 'PIN deshabilitado' })
  }

  // Validar PIN: 4-6 dígitos
  if (!/^\\d{4,6}$/.test(pin.toString().trim())) {
    return NextResponse.json({ error: 'PIN debe tener 4-6 dígitos' }, { status: 400 })
  }

  // Hashear y guardar
  const pinHash = await hashPassword(pin.toString().trim())
  await db.estudiante.update({ where: { id: Number(id) }, data: { pin: pinHash } })
  return NextResponse.json({ pin_habilitado: true, message: 'PIN configurado' })
}`,
      "Endpoint PUT /api/estudiantes/[id]/pin (simplificado)"
    ),

    h2("5.3 Endpoint de Registro de Asistencia"),
    p("Es el endpoint central del sistema. Recibe el carnet del estudiante y registra entrada/salida. Si no se especifica el tipo, lo auto-detecta: si no hay entrada previa el día de hoy, registra entrada; si ya la hay, registra salida."),
    ...codeBlock(
`// src/app/api/asistencias/registrar/route.ts (simplificado)
export async function POST(req) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  const { carnet, tipo, metodo = 'qr' } = await req.json()
  const estudiante = await db.estudiante.findUnique({ where: { carnet } })
  if (!estudiante) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  if (estudiante.estado !== 'activo') return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })

  // Auto-detectar tipo (entrada/salida)
  const hoy = new Date()
  const registroHoy = await db.asistencia.findFirst({
    where: { carnet, fecha_hora: { gte: startOfToday, lte: endOfToday }, estado: 'exitoso' },
    orderBy: { fecha_hora: 'desc' },
  })
  const tipoFinal = tipo || (registroHoy?.tipo === 'entrada' ? 'salida' : 'entrada')

  // Evaluar puntualidad (solo para entradas)
  const puntualidad = tipoFinal === 'entrada' ? await evaluarPuntualidad(new Date()) : 'puntual'

  // Persistir
  const created = await db.asistencia.create({
    data: { id_estudiante: estudiante.id, carnet, tipo: tipoFinal, metodo, estado: 'exitoso', puntualidad },
  })

  // Emitir WebSocket para actualización en tiempo real
  emitWebSocket('asistencia:registrada', {
    id: created.id, carnet: created.carnet, tipo: created.tipo,
    metodo: created.metodo, puntualidad: created.puntualidad,
    fecha_hora: created.fecha_hora.toISOString(),
    nombre: estudiante.nombre, apellido: estudiante.apellido,
  })

  return NextResponse.json(created, { status: 201 })
}`,
      "Endpoint POST /api/asistencias/registrar (simplificado)"
    ),

    h2("5.4 Endpoints del Portal Estudiante"),
    tableTitle("Tabla 5.3. Endpoints exclusivos del rol estudiante"),
    threeLineTable(
      ["Método", "Ruta", "Descripción"],
      [
        ["GET", "/api/estudiante/carnet", "Devuelve datos del carnet digital con qr_data (el carnet)"],
        ["GET", "/api/estudiante/mi-asistencia", "Historial de asistencia + KPIs (entradas, puntuales, tardías)"],
      ],
      [10, 36, 54]
    ),
    p("Estos endpoints verifican que el token JWT tenga rol='estudiante' y usan auth.id como id_estudiante (guardado en el JWT al hacer login). El estudiante solo puede ver sus propios datos, nunca los de otros estudiantes."),

    h2("5.5 Otros Endpoints"),
    tableTitle("Tabla 5.4. Endpoints restantes del sistema"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["GET", "/api/horario", "Cualquiera", "Obtiene configuración activa de horario"],
        ["PUT", "/api/horario", "Admin", "Actualiza hora_entrada y tolerancia_min"],
        ["GET", "/api/dashboard/stats", "Cualquiera", "KPIs para el dashboard admin"],
        ["GET", "/api/usuarios", "Admin", "Lista usuarios del sistema"],
        ["POST", "/api/usuarios", "Admin", "Crea nuevo usuario admin/guardia"],
        ["GET", "/api/asistencias/reportes/general", "Cualquiera", "Reporte por rango de fechas"],
        ["POST", "/api/qr/generar", "Cualquiera", "Genera QR como data URL (PNG base64)"],
      ],
      [10, 40, 16, 34]
    ),
  ];
}

module.exports = {
  buildCapitulo4, buildCapitulo5,
};
