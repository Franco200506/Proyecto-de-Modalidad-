/**
 * monografia-content-3.js — Capítulos 6 y 7 (Análisis/Diseño + Implementación)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";
const SHOTS = "/home/z/my-project/download/imgs/screenshots";

// ============================================================
// CAPÍTULO 6: ANÁLISIS Y DISEÑO
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Análisis y Diseño del Sistema"),
    p("Este capítulo documenta el análisis funcional y el diseño técnico del sistema. Se presenta la arquitectura general, el modelo de datos, los endpoints de la API, los flujos principales, y la matriz de roles y permisos. Cada componente se ilustra con diagramas generados específicamente para este documento."),

    h2("6.1 Arquitectura del Sistema"),
    p("El sistema sigue una arquitectura en capas organizada verticalmente, donde cada capa tiene responsabilidades delimitadas y se comunica con la capa inferior mediante interfaces estables. Esta separación facilita el mantenimiento, permite reemplazar componentes individuales sin afectar al resto, y hace que el código sea más testeable. La Figura 6.1 ilustra la disposición general de las capas."),
    imageParagraph(`${IMGS}/diagrama_arquitectura.png`, 560),
    caption("Figura 6.1. Arquitectura del sistema en cuatro capas: Cliente, API, Datos y WebSocket."),

    h3("6.1.1 Capa Cliente"),
    p("La capa cliente está compuesta por las vistas React que se ejecutan en el navegador del usuario. Cada vista corresponde a un módulo funcional del sistema y se renderiza mediante Server-Side Rendering (SSR) en la primera carga, hidratándose posteriormente como una Single Page Application (SPA). Las vistas principales son: LoginView (autenticación), DashboardView (panel administrativo), EstudiantesView (gestión CRUD), LectorQrView (escáner del guardia), AsistenciaRapidaView (registro manual), HorarioView (configuración de horario), GeneradorQrView (credenciales) y ReportesView (exportación)."),

    h3("6.1.2 Capa API"),
    p("La capa de API se implementa mediante API Routes de Next.js 16, que ejecutan código TypeScript en el servidor Node. Cada ruta es un archivo route.ts dentro de src/app/api/ que exporta funciones asíncronas nombradas según el método HTTP (GET, POST, PUT, DELETE). Esta capa valida el token JWT en cada petición, recibe y valida el cuerpo de la petición, interactúa con la base de datos a través de Prisma Client, aplica lógica de negocio, y devuelve respuestas JSON con códigos HTTP apropiados."),

    h3("6.1.3 Capa de Datos"),
    p("La capa de datos utiliza Prisma ORM como intermediario entre el código TypeScript y la base de datos SQLite. Prisma genera un cliente tipado a partir del archivo schema.prisma, lo que permite que el compilador verifique en tiempo de compilación que las consultas referencian campos válidos. La base de datos física es un único archivo binario ubicado en /home/z/my-project/db/custom.db, que puede ser respaldado simplemente copiando el archivo. El patrón de acceso es siempre a través del singleton db exportado por src/lib/db.ts, que instancia PrismaClient una sola vez por proceso."),

    h3("6.1.4 Capa WebSocket"),
    p("Para la funcionalidad de actualización en tiempo real del dashboard, el sistema implementa un servidor Socket.io separado que escucha en el puerto 3003. Esta separación del puerto principal de Next.js (3000) se debe a limitaciones técnicas: Next.js 16 no maneja WebSockets nativamente, por lo que se requiere un proceso adicional. El flujo de comunicación es: cuando el endpoint POST /api/asistencias/registrar persiste un nuevo registro, llama a la función emitWebSocket del módulo src/lib/ws-emit.ts, que envía un HTTP request interno al servidor Socket.io, el cual a su vez difunde el evento a todos los clientes conectados mediante io.emit()."),

    h2("6.2 Modelo de Datos"),
    p("El modelo de datos del sistema está compuesto por cuatro tablas relacionales: Usuario, Estudiante, Asistencia y HorarioConfig. A continuación se presenta el diagrama Entidad-Relación y la descripción detallada de cada tabla."),
    imageParagraph(`${IMGS}/diagrama_er.png`, 560),
    caption("Figura 6.2. Diagrama Entidad-Relación de la base de datos."),

    h3("6.2.1 Tabla Usuario"),
    p("Almacena las credenciales de los usuarios autorizados a utilizar el sistema. Existen dos roles: admin (acceso total) y guardia (solo escaneo y registro). Las contraseñas se almacenan como hash bcrypt con factor de costo 10, nunca en texto plano. La unicidad del username se garantiza con un índice único a nivel de base de datos."),
    tableTitle("Tabla 6.1. Estructura de la tabla Usuario"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK, autoincrement)", "Identificador único del usuario"],
        ["username", "String (UNIQUE)", "Nombre de usuario para login, ej: 'admin'"],
        ["password", "String", "Hash bcrypt de la contraseña"],
        ["nombre_completo", "String", "Nombre para mostrar en la interfaz"],
        ["rol", "String", "'admin' o 'guardia'"],
        ["estado", "String", "'activo' o 'inactivo'"],
        ["created_at", "DateTime", "Fecha de creación (default now())"],
      ],
      [22, 28, 50]
    ),

    h3("6.2.2 Tabla Estudiante"),
    p("Contiene la información de cada estudiante registrado en el sistema. El campo carnet es único y funciona como identificador público (es el texto que se codifica en el QR). El campo estado controla si el estudiante puede registrar asistencia: solo los 'activo' son aceptados; los 'suspendido' o 'inactivo' son rechazados con error 403."),
    tableTitle("Tabla 6.2. Estructura de la tabla Estudiante"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK)", "Identificador interno único"],
        ["carnet", "String (UNIQUE)", "Código del estudiante, ej: 'EST-2026-0001'"],
        ["nombre", "String", "Nombres del estudiante"],
        ["apellido", "String", "Apellidos del estudiante"],
        ["carrera", "String", "Carrera que cursa"],
        ["correo", "String", "Correo electrónico institucional"],
        ["telefono", "String?", "Teléfono de contacto (opcional)"],
        ["foto", "String?", "Foto del estudiante en base64"],
        ["color_tarjeta", "String", "Color del carnet (6 opciones)"],
        ["template", "String", "Plantilla de credencial (6 opciones)"],
        ["estado", "String", "'activo', 'inactivo' o 'suspendido'"],
        ["qr_generado", "Boolean", "Indica si ya se generó el QR"],
        ["fecha_registro", "DateTime", "Fecha de alta en el sistema"],
      ],
      [22, 28, 50]
    ),

    h3("6.2.3 Tabla Asistencia"),
    p("Es la tabla central del sistema: cada registro representa un evento de entrada o salida de un estudiante. El campo puntualidad es calculado en el momento de la inserción por la función evaluarPuntualidad() cuando tipo='entrada'. Para tipo='salida' el campo siempre se guarda como 'puntual' (no aplica)."),
    tableTitle("Tabla 6.3. Estructura de la tabla Asistencia"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK)", "Identificador único del registro"],
        ["id_estudiante", "Int (FK)", "Referencia al estudiante (onDelete: Cascade)"],
        ["carnet", "String", "Carnet del estudiante (denormalizado)"],
        ["fecha_hora", "DateTime", "Fecha y hora exactas del registro"],
        ["tipo", "String", "'entrada' o 'salida'"],
        ["metodo", "String", "'qr' o 'manual'"],
        ["estado", "String", "'exitoso' o 'fallido'"],
        ["puntualidad", "String", "'puntual' o 'tardia' (solo para entradas)"],
      ],
      [22, 28, 50]
    ),

    h3("6.2.4 Tabla HorarioConfig"),
    p("Mantiene la configuración del horario oficial de entrada y la tolerancia en minutos. Solo un registro puede estar activo a la vez (campo activo=true). Esta tabla es consultada por la función evaluarPuntualidad() en cada registro de entrada para calcular el estado de puntualidad."),
    tableTitle("Tabla 6.4. Estructura de la tabla HorarioConfig"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK)", "Identificador único"],
        ["hora_entrada", "String", "Hora oficial en formato HH:MM (24h)"],
        ["tolerancia_min", "Int", "Minutos de gracia antes de marcar tardía"],
        ["activo", "Boolean", "Indica si es la configuración vigente"],
        ["creado_en", "DateTime", "Fecha de creación"],
        ["actualizado_en", "DateTime", "Última modificación"],
      ],
      [22, 28, 50]
    ),

    h2("6.3 Endpoints de la API REST"),
    p("La API del sistema está implementada mediante Next.js API Routes bajo el prefijo /api. Todos los endpoints, excepto /api/auth, requieren autenticación mediante token JWT enviado en el header Authorization con formato Bearer <token>. La Tabla 6.5 resume todos los endpoints disponibles."),
    tableTitle("Tabla 6.5. Endpoints de la API REST del sistema"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/auth", "Público", "Autentica usuario y devuelve JWT"],
        ["GET", "/api/estudiantes", "Cualquier rol", "Lista estudiantes con filtros"],
        ["POST", "/api/estudiantes", "Admin", "Crea un nuevo estudiante"],
        ["PUT", "/api/estudiantes/[id]", "Admin", "Actualiza datos del estudiante"],
        ["DELETE", "/api/estudiantes/[id]", "Admin", "Elimina estudiante (cascade)"],
        ["POST", "/api/asistencias/registrar", "Cualquier rol", "Registra entrada/salida"],
        ["GET", "/api/asistencias/reportes/general", "Cualquier rol", "Reporte por rango de fechas"],
        ["GET", "/api/asistencias/historial/[carnet]", "Cualquier rol", "Historial individual"],
        ["GET", "/api/horario", "Cualquier rol", "Obtiene configuración activa"],
        ["PUT", "/api/horario", "Admin", "Actualiza horario y tolerancia"],
        ["GET", "/api/dashboard/stats", "Cualquier rol", "KPIs del día para dashboard"],
        ["GET", "/api/usuarios", "Admin", "Lista usuarios del sistema"],
        ["POST", "/api/usuarios", "Admin", "Crea nuevo usuario"],
        ["GET", "/api/qr/generar", "Cualquier rol", "Genera QR de un estudiante"],
      ],
      [10, 36, 18, 36]
    ),

    h2("6.4 Flujo de Registro por Código QR"),
    p("El flujo de registro por QR es el proceso central del sistema. La Figura 6.3 ilustra los 14 pasos que van desde que el guardia enfoca la cámara hasta que el dashboard del administrador se actualiza. Es importante entender este flujo completo para depurar problemas o extender funcionalidades."),
    imageParagraph(`${IMGS}/diagrama_flujo_qr.png`, 540),
    caption("Figura 6.3. Flujo completo de registro de asistencia por código QR."),
    p("El flujo se resume en cuatro fases principales: (1) Captura, donde el guardia escanea el QR y el frontend extrae el carnet; (2) Validación, donde el servidor verifica JWT, busca el estudiante, y comprueba que está activo; (3) Registro, donde se auto-detecta el tipo (entrada/salida), se evalúa la puntualidad, y se persiste en base de datos; (4) Difusión, donde se emite un evento WebSocket para que el dashboard se actualice en tiempo real y se responde al cliente con el badge de puntualidad."),

    h2("6.5 Roles y Permisos"),
    p("El sistema implementa dos roles de usuario con conjuntos de permisos diferenciados: administrador (admin) y guardia. La autorización se aplica tanto en el frontend (controlando qué vistas y botones se muestran) como en el backend (verificando el rol del token JWT en cada endpoint). Esta doble validación es importante porque el frontend nunca debe ser la única barrera de seguridad: cualquier usuario podría llamar a los endpoints directamente con un token válido."),
    imageParagraph(`${IMGS}/diagrama_roles.png`, 560),
    caption("Figura 6.4. Diagrama de roles y permisos del sistema."),
    p("El rol administrador tiene acceso completo: gestión de estudiantes, configuración de horario, dashboard, reportes, credenciales, y gestión de usuarios. El rol guardia es operativo: solo puede usar el escáner QR y el registro manual. La Tabla 6.6 detalla la matriz de permisos por endpoint."),
    tableTitle("Tabla 6.6. Matriz de permisos por endpoint"),
    threeLineTable(
      ["Endpoint", "Público", "Guardia", "Admin", "Helper utilizado"],
      [
        ["POST /api/auth", "Sí", "—", "—", "(sin auth)"],
        ["GET /api/estudiantes", "No", "Sí", "Sí", "requireAuth"],
        ["POST /api/estudiantes", "No", "No", "Sí", "requireRole(admin)"],
        ["PUT /api/estudiantes/[id]", "No", "No", "Sí", "requireRole(admin)"],
        ["DELETE /api/estudiantes/[id]", "No", "No", "Sí", "requireRole(admin)"],
        ["POST /api/asistencias/registrar", "No", "Sí", "Sí", "requireAuth"],
        ["GET /api/asistencias/reportes/*", "No", "Sí", "Sí", "requireAuth"],
        ["GET /api/horario", "No", "Sí", "Sí", "requireAuth"],
        ["PUT /api/horario", "No", "No", "Sí", "requireRole(admin)"],
        ["GET /api/usuarios", "No", "No", "Sí", "requireRole(admin)"],
        ["POST /api/usuarios", "No", "No", "Sí", "requireRole(admin)"],
      ],
      [38, 12, 12, 12, 26]
    ),
  ];
}

// ============================================================
// CAPÍTULO 7: IMPLEMENTACIÓN
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: Implementación"),
    p("Este capítulo detalla la implementación de los componentes principales del sistema, incluyendo snippets de código reales con comentarios explicativos. Se cubren las funciones críticas para el funcionamiento general, los patrones de diseño aplicados, y las decisiones de implementación más relevantes."),

    h2("7.1 Estructura del Proyecto"),
    p("El proyecto se organiza bajo la estructura estándar de Next.js 16 con App Router, con las siguientes carpetas principales en src/: app/ (rutas de la aplicación y API Routes), components/ (componentes React reutilizables), context/ (contextos de React como AuthProvider), lib/ (utilidades como api-client, db, auth), y views/ (vistas principales del sistema). La estructura se diseñó para favorecer la separación de responsabilidades y facilitar el mantenimiento."),

    h2("7.2 Función evaluarPuntualidad() — Versión Corregida"),
    p("Esta es la función central del sistema de puntualidad, después de aplicar el fix de zona horaria descrito en la sección 7.7. La función consulta la configuración activa de HorarioConfig, obtiene los componentes de fecha/hora en zona horaria America/Guatemala usando Intl.DateTimeFormat, y compara timestamps UTC para determinar si el registro es puntual o tardío."),
    ...codeBlock(
`// src/app/api/horario/route.ts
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

    // Obtener componentes de fecha/hora en zona America/Guatemala
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guatemala',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    }).formatToParts(fechaHora)

    const get = (t: string) => parts.find(p => p.type === t)?.value || '0'
    const gYear = parseInt(get('year'))
    const gMonth = parseInt(get('month')) - 1
    const gDay = parseInt(get('day'))
    const gHour = parseInt(get('hour')) % 24
    const gMinute = parseInt(get('minute'))

    // Guatemala es UTC-6 (sin horario de verano desde 2006)
    const entradaOficialUTC = Date.UTC(
      gYear, gMonth, gDay, horaEntrada + 6, minEntrada, 0, 0
    )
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
}`,
      "Archivo: src/app/api/horario/route.ts"
    ),

    h2("7.3 Endpoint POST /api/asistencias/registrar"),
    p("El handler principal del registro de asistencia. Muestra el flujo completo: autenticación, búsqueda, validación, auto-detección de tipo, evaluación de puntualidad, persistencia, y emisión WebSocket."),
    ...codeBlock(
`// src/app/api/asistencias/registrar/route.ts
export async function POST(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { carnet, tipo, metodo = 'qr' } = body

    if (!carnet) {
      return NextResponse.json({ error: 'carnet es requerido' }, { status: 400 })
    }

    // 1. Buscar estudiante por carnet
    const estudiante = await db.estudiante.findUnique({ where: { carnet } })
    if (!estudiante) {
      return NextResponse.json(
        { error: \`Estudiante con carnet \${carnet} no encontrado\` },
        { status: 404 }
      )
    }

    // 2. Verificar estado activo
    if (estudiante.estado !== 'activo') {
      return NextResponse.json(
        { error: \`Acceso denegado. Estudiante \${estudiante.estado}\` },
        { status: 403 }
      )
    }

    // 3. Buscar registro de hoy para auto-detectar tipo
    const now = new Date()
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)
    const endOfToday = new Date(now)
    endOfToday.setHours(23, 59, 59, 999)

    const registroHoy = await db.asistencia.findFirst({
      where: {
        carnet,
        fecha_hora: { gte: startOfToday, lte: endOfToday },
        estado: 'exitoso',
      },
      orderBy: { fecha_hora: 'desc' },
    })

    let tipoFinal = tipo
    if (!tipoFinal) {
      tipoFinal = registroHoy && registroHoy.tipo === 'entrada' ? 'salida' : 'entrada'
    }

    // 4. Evaluar puntualidad solo para entradas
    let puntualidad = 'puntual'
    if (tipoFinal === 'entrada') {
      puntualidad = await evaluarPuntualidad(new Date())
    }

    // 5. Persistir
    const created = await db.asistencia.create({
      data: {
        id_estudiante: estudiante.id!,
        carnet,
        tipo: tipoFinal,
        metodo,
        estado: 'exitoso',
        puntualidad,
      },
      include: {
        estudiante: { select: { nombre: true, apellido: true, carrera: true } },
      },
    })

    // 6. Emitir WebSocket para actualización en tiempo real
    emitWebSocket('asistencia:registrada', {
      id: created.id,
      carnet: created.carnet,
      tipo: created.tipo,
      metodo: created.metodo,
      puntualidad: created.puntualidad,
      fecha_hora: created.fecha_hora.toISOString(),
      nombre: created.estudiante?.nombre || '',
      apellido: created.estudiante?.apellido || '',
      carrera: created.estudiante?.carrera || 'N/A',
    })

    return NextResponse.json(responseData, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/asistencias/registrar]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}`,
      "Archivo: src/app/api/asistencias/registrar/route.ts"
    ),

    h2("7.4 Helper emitWebSocket()"),
    p("Esta función encapsula la comunicación entre el proceso Next.js y el servidor Socket.io separado. Realiza un HTTP request interno para enviar el evento, evitando acoplar directamente el código de la API con Socket.io."),
    ...codeBlock(
`// src/lib/ws-emit.ts
export function emitWebSocket(event: string, payload: any) {
  try {
    fetch('http://localhost:3003/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, payload }),
    }).catch(err => console.error('[ws-emit]', err))
  } catch (err) {
    console.error('[emitWebSocket]', err)
  }
}`,
      "Archivo: src/lib/ws-emit.ts"
    ),

    h2("7.5 Middleware de Autenticación"),
    p("Las funciones requireAuth y requireRole son la base de la seguridad del sistema. Se invocan al inicio de cada handler de API Route para verificar que el token JWT sea válido y que el usuario tenga el rol requerido."),
    ...codeBlock(
`// src/lib/auth.ts
export function requireAuth(req: Request): JwtPayload | { error: Response } {
  const token = getTokenFromHeaders(req)
  if (!token) {
    return {
      error: new Response(JSON.stringify({ error: 'Token requerido' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  const decoded = verifyToken(token)
  if (!decoded) {
    return {
      error: new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  return decoded
}

export function requireRole(req: Request, role: 'admin' | 'guardia') {
  const auth = requireAuth(req)
  if ('error' in auth) return auth
  // Admin bypasses all role checks
  if (auth.rol === 'admin') return auth
  if (auth.rol !== role) {
    return {
      error: new Response(
        JSON.stringify({ error: 'Acceso denegado. Rol insuficiente.' }),
        { status: 403, headers: { 'content-type': 'application/json' } }
      ),
    }
  }
  return auth
}`,
      "Archivo: src/lib/auth.ts"
    ),

    h2("7.6 Hook useWebSocket()"),
    p("Hook de React que el frontend utiliza para suscribirse a eventos WebSocket. Establece la conexión al montar el componente, expone los eventos recibidos mediante un callback, y limpia la conexión al desmontar."),
    ...codeBlock(
`// src/lib/useWebSocket.ts
export function useWebSocket(event: string, handler: (payload: any) => void) {
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const socket = io('http://localhost:3003', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    })
    socketRef.current = socket

    socket.on(event, handler)
    socket.on('connect', () => console.log('[WS] Conectado'))
    socket.on('disconnect', () => console.log('[WS] Desconectado'))

    return () => {
      socket.off(event, handler)
      socket.disconnect()
    }
  }, [event, handler])
}`,
      "Archivo: src/lib/useWebSocket.ts"
    ),

    h2("7.7 Bug de Zona Horaria y su Solución"),
    p("Durante las pruebas finales del sistema se detectó un bug crítico en la función evaluarPuntualidad() que causaba que los registros manuales de entrada se marcaran incorrectamente como PUNTUAL cuando debían ser TARDÍA. Este caso se documenta como lección aprendida sobre el manejo de zonas horarias en aplicaciones Node.js."),

    h3("7.7.1 Síntoma Reportado"),
    p("El usuario reportó que tras configurar el horario en 7:00 PM con 15 minutos de tolerancia (límite 7:15 PM), dos registros de entrada manuales realizados a las 7:15 PM y posteriores aparecían incorrectamente como PUNTUAL. Sin embargo, otros registros más antiguos creados por scripts de prueba sí aparecían como TARDÍA. Esto sugería que la función de evaluación funcionaba en algunos casos pero no en otros."),

    h3("7.7.2 Diagnóstico"),
    p("Se ejecutó un script de diagnóstico que reveló los siguientes hechos: la configuración HorarioConfig estaba en hora_entrada='19:00', tolerancia_min=15; los dos registros del usuario tenían fecha_hora a las 21:39 hora Guatemala, claramente después del límite; sin embargo, ambos estaban marcados con puntualidad='puntual'; al ejecutar evaluarPuntualidad(new Date()) manualmente a las 21:42 hora Guatemala, la función devolvía 'puntual' cuando debía devolver 'tardia'; el 'límite calculado' que mostraba el script era 13:15 (1:15 PM) en lugar de 19:15 (7:15 PM)."),

    h3("7.7.3 Causa Raíz"),
    p("La causa raíz era una incorrecta interpretación de la zona horaria. El servidor Node.js estaba corriendo en zona horaria UTC (común en contenedores cloud y servidores Linux sin configurar). La función original de evaluarPuntualidad usaba el método setHours(19, 0, 0, 0) sobre un objeto Date, que opera en la zona horaria local del proceso. Como el proceso estaba en UTC, setHours(19, 0) creaba una fecha equivalente a las 19:00 UTC, que en hora Guatemala (UTC-6) son las 13:00 (1:00 PM). En consecuencia, el sistema comparaba la hora real del registro (21:39 Guatemala = 03:39 UTC del día siguiente) contra un límite de 19:00 UTC = 13:00 Guatemala. Como 03:39 UTC es anterior a 19:00 UTC, la función concluía 'puntual' erróneamente."),

    h3("7.7.4 Solución Aplicada"),
    p("Se aplicó una solución de tres niveles para garantizar robustez frente a cualquier configuración de zona horaria del servidor. Nivel 1: reescritura de evaluarPuntualidad() usando Intl.DateTimeFormat con timeZone: 'America/Guatemala' para obtener los componentes de fecha interpretados en Guatemala, y construyendo timestamps UTC explícitos sumando 6 horas (offset de Guatemala). Nivel 2: añadir process.env.TZ = 'America/Guatemala' en next.config.ts para forzar que el proceso Node.js utilice la zona horaria correcta. Nivel 3: añadir TZ=America/Guatemala en el archivo .env para que la variable esté disponible desde el arranque del proceso."),

    h3("7.7.5 Reparación y Verificación"),
    p("Como consecuencia del bug, 120 registros históricos tenían el valor de puntualidad incorrecto. Se desarrolló un script que recorrió todos los registros de tipo 'entrada' y 'estado exitoso', recalculó su puntualidad con la función corregida, y actualizó los que no coincidían. El script revisó 529 registros en total, de los cuales 120 fueron corregidos. Para verificar el fix end-to-end, se desarrolló un script que simula una llamada HTTP completa al endpoint POST /api/asistencias/registrar con un token JWT real, confirmando que la respuesta incluye el campo puntualidad con el valor esperado."),
  ];
}

module.exports = {
  buildCapitulo6, buildCapitulo7,
};
