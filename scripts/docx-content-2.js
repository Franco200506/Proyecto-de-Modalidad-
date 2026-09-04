/**
 * docx-content-2.js — Capítulos 3, 4 y 5 (Arquitectura, Modelo de Datos, Endpoints)
 */
const {
  Paragraph, TextRun, AlignmentType,
} = require("docx");

const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 3: ARQUITECTURA DEL SISTEMA
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Arquitectura del Sistema"),
    p("El sistema sigue una arquitectura de capas organizada verticalmente, donde cada capa tiene responsabilidades claramente delimitadas y se comunica con la capa inferior mediante interfaces estables. Esta separación facilita el mantenimiento, permite reemplazar componentes individuales sin afectar al resto, y hace que el código sea más testeable. A continuación se describe cada capa y se incluye un diagrama que muestra las relaciones entre los componentes principales."),

    imageParagraph(`${IMGS}/diagrama_arquitectura.png`, 580),
    caption("Figura 1. Diagrama de arquitectura del sistema mostrando las cuatro capas principales y sus interacciones."),

    h2("3.1 Capa Cliente (Navegador)"),
    p("La capa cliente está compuesta por las vistas React que se ejecutan en el navegador del usuario. Cada vista corresponde a un módulo funcional del sistema y se renderiza mediante Server-Side Rendering (SSR) en la primera carga, hidratándose posteriormente como una Single Page Application (SPA). Las vistas principales son:"),
    bullet("Login (AuthContext.tsx): formulario de autenticación que envía credenciales al endpoint /api/auth/login y almacena el token JWT en localStorage."),
    bullet("DashboardView.tsx: panel principal del administrador con KPIs (total de entradas, salidas, tardías, gráfico de barras por carrera) que se actualiza en tiempo real vía WebSocket."),
    bullet("LectorQrView.tsx: vista del guardia con escáner de cámara, panel de confirmación en dos pasos, e historial del día."),
    bullet("AsistenciaRapidaView.tsx: registro manual por carnet cuando el QR no funciona o no está disponible."),
    bullet("HorarioView.tsx: configuración de la hora oficial de entrada con selector AM/PM y tolerancia en minutos."),
    bullet("EstudiantesView.tsx: gestión CRUD de estudiantes con generación de credenciales en 6 plantillas."),

    h2("3.2 Capa API (Next.js API Routes)"),
    p("La capa de API se implementa mediante API Routes de Next.js 16, que ejecutan código TypeScript en el servidor Node. Cada ruta es un archivo route.ts dentro de src/app/api/ que exporta funciones asíncronas nombradas según el método HTTP (GET, POST, PUT, DELETE). Esta capa se encarga de:"),
    bullet("Validar el token JWT en cada petición mediante los helpers requireAuth y requireRole del módulo src/lib/auth.ts."),
    bullet("Recibir y validar el cuerpo de la petición (carnet, tipo, metodo, etc.)."),
    bullet("Interactuar con la base de datos a través de Prisma Client."),
    bullet("Aplicar lógica de negocio: evaluación de puntualidad, auto-detección de entrada/salida, emisión de eventos WebSocket."),
    bullet("Devolver respuestas JSON con códigos HTTP apropiados (200, 201, 400, 401, 403, 404, 500)."),

    h2("3.3 Capa de Datos (Prisma + SQLite)"),
    p("La capa de datos utiliza Prisma ORM como intermediario entre el código TypeScript y la base de datos SQLite. Prisma genera un cliente tipado a partir del archivo schema.prisma, lo que permite que el compilador verifique en tiempo de compilación que las consultas referencian campos válidos. La base de datos física es un único archivo binario ubicado en /home/z/my-project/db/custom.db, que puede ser respaldado simplemente copiando el archivo."),
    p("El patrón de acceso es siempre a través del singleton db exportado por src/lib/db.ts, que instancia PrismaClient una sola vez por proceso. Esto evita saturar SQLite con múltiples conexiones paralelas, especialmente importante en desarrollo con hot-reloading de Next.js donde sin este patrón podrían llegarse a crear decenas de instancias."),

    h2("3.4 Capa WebSocket (Socket.io en puerto 3003)"),
    p("Para la funcionalidad de actualización en tiempo real del dashboard, el sistema implementa un servidor Socket.io separado que escucha en el puerto 3003. Esta separación del puerto principal de Next.js (3000) se debe a limitaciones técnicas: Next.js 16 no maneja WebSockets nativamente, por lo que se requiere un proceso adicional. En desarrollo, ambos procesos corren lado a lado."),
    p("El flujo de comunicación es: cuando el endpoint /api/asistencias/registrar persiste un nuevo registro, llama a la función emitWebSocket('asistencia:registrada', payload) del módulo src/lib/ws-emit.ts, que envía un HTTP request interno al servidor Socket.io (que escucha en localhost:3003/emit). Este servidor a su vez difunde el evento a todos los clientes conectados mediante io.emit(). En el frontend, el hook useWebSocket establece la conexión y expone los eventos a los componentes suscriptores."),
  ];
}

// ============================================================
// CAPÍTULO 4: MODELO DE DATOS
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Modelo de Datos"),
    p("El modelo de datos del sistema está compuesto por cuatro tablas relacionales: Usuario, Estudiante, Asistencia y HorarioConfig. A continuación se presenta el diagrama Entidad-Relación y la descripción detallada de cada tabla, incluyendo campos, tipos, restricciones y relaciones."),

    imageParagraph(`${IMGS}/diagrama_er.png`, 580),
    caption("Figura 2. Diagrama Entidad-Relación de la base de datos. La flecha indica la relación 1:N entre Estudiante y Asistencia. La línea punteada indica referencia lógica (no foreign key) entre HorarioConfig y Asistencia."),

    h2("4.1 Tabla Usuario (usuarios)"),
    p("Almacena las credenciales de los usuarios autorizados a utilizar el sistema. Existen dos roles: admin (acceso total) y guardia (solo escaneo y registro). Las contraseñas se almacenan como hash bcrypt con factor de costo 10, nunca en texto plano."),
    tableTitle("Tabla 2. Estructura de la tabla Usuario"),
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

    h2("4.2 Tabla Estudiante (estudiantes)"),
    p("Contiene la información de cada estudiante registrado en el sistema. El campo carnet es único y funciona como identificador público (es el texto que se codifica en el QR). El campo estado controla si el estudiante puede registrar asistencia: solo los 'activo' son aceptados; los 'suspendido' o 'inactivo' son rechazados con error 403."),
    tableTitle("Tabla 3. Estructura de la tabla Estudiante"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK, autoincrement)", "Identificador interno único"],
        ["carnet", "String (UNIQUE)", "Código del estudiante, ej: 'EST-2026-0001'"],
        ["nombre", "String", "Nombres del estudiante"],
        ["apellido", "String", "Apellidos del estudiante"],
        ["carrera", "String", "Carrera que cursa, ej: 'Ingeniería de Sistemas'"],
        ["universidad", "String (default)", "Nombre de la universidad"],
        ["correo", "String", "Correo electrónico institucional"],
        ["telefono", "String?", "Teléfono de contacto (opcional)"],
        ["foto", "String?", "Foto del estudiante en base64 data URL"],
        ["color_tarjeta", "String (default 'azul')", "Color del carnet: azul, verde, morado, rojo, naranja, gris"],
        ["template", "String (default 'minimalista')", "Plantilla de credencial: 6 opciones"],
        ["custom_template_image", "String?", "Diseño personalizado en base64"],
        ["custom_qr_position", "String (default 'bottom-right')", "Posición del QR en diseño personalizado"],
        ["estado", "String (default 'activo')", "'activo', 'inactivo' o 'suspendido'"],
        ["qr_generado", "Boolean (default false)", "Indica si ya se generó el QR del estudiante"],
        ["fecha_registro", "DateTime (default now())", "Fecha de alta en el sistema"],
      ],
      [22, 28, 50]
    ),

    h2("4.3 Tabla Asistencia (asistencias)"),
    p("Es la tabla central del sistema: cada registro representa un evento de entrada o salida de un estudiante. El campo puntualidad es calculado en el momento de la inserción por la función evaluarPuntualidad() cuando tipo='entrada'. Para tipo='salida' el campo siempre se guarda como 'puntual' (no aplica)."),
    tableTitle("Tabla 4. Estructura de la tabla Asistencia"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK, autoincrement)", "Identificador único del registro"],
        ["id_estudiante", "Int (FK → Estudiante.id)", "Referencia al estudiante (onDelete: Cascade)"],
        ["carnet", "String", "Carnet del estudiante (denormalizado para consultas rápidas)"],
        ["fecha_hora", "DateTime (default now())", "Fecha y hora exactas del registro"],
        ["tipo", "String", "'entrada' o 'salida'"],
        ["metodo", "String (default 'qr')", "'qr' o 'manual'"],
        ["estado", "String (default 'exitoso')", "'exitoso' o 'fallido'"],
        ["puntualidad", "String (default 'puntual')", "'puntual' o 'tardia' (solo para entradas)"],
      ],
      [22, 28, 50]
    ),

    h2("4.4 Tabla HorarioConfig (horario_config)"),
    p("Mantiene la configuración del horario oficial de entrada y la tolerancia en minutos. Solo un registro puede estar activo a la vez (campo activo=true). Esta tabla es consultada por la función evaluarPuntualidad() en cada registro de entrada."),
    tableTitle("Tabla 5. Estructura de la tabla HorarioConfig"),
    threeLineTable(
      ["Campo", "Tipo", "Descripción"],
      [
        ["id", "Int (PK, autoincrement)", "Identificador único"],
        ["hora_entrada", "String (default '07:00')", "Hora oficial en formato 24h HH:MM"],
        ["tolerancia_min", "Int (default 15)", "Minutos de gracia antes de marcar tardía"],
        ["activo", "Boolean (default true)", "Indica si es la configuración vigente"],
        ["creado_en", "DateTime (default now())", "Fecha de creación"],
        ["actualizado_en", "DateTime (updatedAt)", "Última modificación"],
      ],
      [22, 28, 50]
    ),

    h2("4.5 Relaciones entre Tablas"),
    p("La única relación de clave foránea (foreign key) explícita en el modelo es entre Asistencia y Estudiante: cada registro de asistencia pertenece a un único estudiante (relación N:1), y cada estudiante puede tener múltiples registros de asistencia (relación 1:N). La regla onDelete: Cascade garantiza que si se elimina un estudiante, todos sus registros de asistencia se eliminan automáticamente, evitando registros huérfanos."),
    p("La relación entre HorarioConfig y Asistencia es lógica, no física: no existe foreign key, sino que la función evaluarPuntualidad() consulta HorarioConfig en el momento de insertar una asistencia, calcula el valor de puntualidad, y lo almacena como campo en la tabla Asistencia. Esto significa que si se cambia la configuración de horario posteriormente, los registros históricos conservan el valor calculado al momento del registro, lo que es el comportamiento deseado para auditoría."),
  ];
}

// ============================================================
// CAPÍTULO 5: ENDPOINTS DE LA API REST
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: Endpoints de la API REST"),
    p("La API del sistema está implementada mediante Next.js API Routes bajo el prefijo /api. Todos los endpoints —excepto /api/auth/login— requieren autenticación mediante token JWT enviado en el header Authorization con formato Bearer <token>. La siguiente tabla resume todos los endpoints disponibles."),

    tableTitle("Tabla 6. Resumen general de endpoints"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/auth/login", "Público", "Autentica usuario y devuelve JWT"],
        ["GET", "/api/estudiantes", "Cualquier rol", "Lista estudiantes (con filtros opcionales)"],
        ["POST", "/api/estudiantes", "Admin", "Crea un nuevo estudiante"],
        ["GET", "/api/estudiantes/[id]", "Cualquier rol", "Obtiene un estudiante por ID o carnet"],
        ["PUT", "/api/estudiantes/[id]", "Admin", "Actualiza datos del estudiante"],
        ["DELETE", "/api/estudiantes/[id]", "Admin", "Elimina estudiante (cascade asistencias)"],
        ["POST", "/api/asistencias/registrar", "Cualquier rol", "Registra entrada/salida (QR o manual)"],
        ["GET", "/api/asistencias/reportes/general", "Cualquier rol", "Reporte por rango de fechas"],
        ["GET", "/api/asistencias/reportes/estudiante/[carnet]", "Cualquier rol", "Historial individual de un estudiante"],
        ["GET", "/api/horario", "Cualquier rol", "Obtiene configuración de horario activa"],
        ["PUT", "/api/horario", "Admin", "Actualiza hora de entrada y tolerancia"],
        ["GET", "/api/dashboard/stats", "Cualquier rol", "KPIs para el dashboard (totales del día)"],
        ["GET", "/api/usuarios", "Admin", "Lista usuarios del sistema"],
        ["POST", "/api/usuarios", "Admin", "Crea nuevo usuario (admin o guardia)"],
      ],
      [10, 36, 18, 36]
    ),

    h2("5.1 Endpoint POST /api/auth/login"),
    p("Recibe username y password en el cuerpo. Verifica que el usuario exista y esté activo, compara el hash bcrypt de la contraseña, y si todo es correcto devuelve un objeto con el token JWT firmado (válido por 24 horas) y los datos del usuario (id, username, rol, nombre_completo)."),
    h3("Solicitud"),
    ...codeBlock(
`POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "secreto123"
}`,
      "Cuerpo de la petición:"
    ),
    h3("Respuesta (200 OK)"),
    ...codeBlock(
`{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "rol": "admin",
    "nombre_completo": "Administrador del Sistema"
  }
}`,
      "Cuerpo de la respuesta:"
    ),

    h2("5.2 Endpoint POST /api/asistencias/registrar"),
    p("Es el endpoint central del sistema: recibe el carnet del estudiante y registra una entrada o salida. Si no se especifica el tipo, el sistema lo auto-detecta: si no hay entrada previa el día de hoy, se registra como 'entrada'; si ya existe una entrada, se registra como 'salida'. Cuando es entrada, se llama a evaluarPuntualidad() para calcular el estado. Finalmente, emite un evento WebSocket para que el dashboard se actualice en tiempo real."),
    h3("Solicitud"),
    ...codeBlock(
`POST /api/asistencias/registrar
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "carnet": "EST-2026-0001",
  "tipo": "entrada",        // opcional, se auto-detecta si se omite
  "metodo": "qr"            // default "qr", también "manual"
}`,
      "Cuerpo de la petición:"
    ),
    h3("Respuesta (201 Created)"),
    ...codeBlock(
`{
  "id": 960,
  "id_estudiante": 7,
  "carnet": "EST-2026-0001",
  "fecha_hora": "2026-07-04T03:44:40.081Z",
  "tipo": "entrada",
  "metodo": "qr",
  "estado": "exitoso",
  "puntualidad": "tardia",
  "estudiante": {
    "nombre": "Carlos",
    "apellido": "Mendoza",
    "carrera": "Ingeniería de Sistemas"
  }
}`,
      "Cuerpo de la respuesta:"
    ),
    p("Los códigos de error posibles son: 400 (carnet faltante), 401 (token inválido), 403 (estudiante no activo), 404 (estudiante no encontrado), 500 (error interno del servidor)."),

    h2("5.3 Endpoint GET /api/dashboard/stats"),
    p("Devuelve los KPIs principales para el dashboard: total de entradas del día, total de salidas, total de tardías, total de puntuales, lista de los últimos 10 registros, y desglose por carrera. Este endpoint se llama una vez al cargar el dashboard; las actualizaciones posteriores llegan vía WebSocket."),
    h3("Respuesta (200 OK)"),
    ...codeBlock(
`{
  "resumen": {
    "entradas": 47,
    "salidas": 12,
    "tardias": 18,
    "puntuales": 29
  },
  "ultimos_registros": [
    { "id": 960, "carnet": "EST-2026-0001", "tipo": "entrada", "puntualidad": "tardia", ... },
    ...
  ],
  "por_carrera": [
    { "carrera": "Ingeniería de Sistemas", "total": 25, "tardias": 8 },
    { "carrera": "Agronomía", "total": 12, "tardias": 5 },
    ...
  ]
}`,
      "Cuerpo de la respuesta:"
    ),

    h2("5.4 Endpoint GET/PUT /api/horario"),
    p("Permite consultar y actualizar la configuración del horario. El método GET devuelve la configuración activa (si no existe, crea una con valores por defecto: 07:00 con 15 minutos de tolerancia). El método PUT requiere rol admin y actualiza los campos hora_entrada y tolerancia_min. La validación verifica que hora_entrada tenga formato HH:MM y tolerancia_min esté entre 0 y 120."),

    h2("5.5 Endpoints de Estudiantes"),
    p("El grupo /api/estudiantes implementa CRUD completo. El método GET soporta filtros por query params: ?carnet=EST-2026-0001 para buscar por carnet, ?carrera=Ingeniería para filtrar por carrera, ?estado=activo para filtrar por estado. El método POST recibe todos los campos del estudiante y genera el QR correspondiente. El método DELETE elimina el estudiante y, por la regla onDelete: Cascade de Prisma, todos sus registros de asistencia se eliminan automáticamente."),

    h2("5.6 Endpoints de Reportes"),
    p("El sistema cuenta con dos endpoints de reportes: GET /api/asistencias/reportes/general que acepta fechaInicio y fechaFin como query params y devuelve todos los registros en ese rango, y GET /api/asistencias/reportes/estudiante/[carnet] que devuelve el historial completo de un estudiante específico. Ambos endpoints son consumidos por las funciones de exportación a Excel y Word."),
  ];
}

module.exports = {
  buildCapitulo3, buildCapitulo4, buildCapitulo5,
};
