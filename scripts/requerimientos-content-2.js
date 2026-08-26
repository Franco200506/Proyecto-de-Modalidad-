/**
 * requerimientos-content-2.js — Requerimientos No Funcionales + Matriz de Trazabilidad
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 3: REQUERIMIENTOS NO FUNCIONALES
// ============================================================
function buildNoFuncionales() {
  return [
    h1("3. Requerimientos No Funcionales"),
    p("Los requerimientos no funcionales describen las restricciones de calidad, rendimiento, seguridad, y compatibilidad que el sistema debe cumplir. Estos requerimientos no describen qué hace el sistema sino cómo lo hace, y son fundamentales para garantizar que el sistema sea utilizable, seguro, y mantenible en un entorno de producción institucional."),

    h2("3.1 Rendimiento"),
    tableTitle("Tabla 3.1. Requerimientos no funcionales de rendimiento"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-01", "El tiempo de respuesta de la API debe ser menor a 200 ms para operaciones de lectura", "Latencia < 200 ms", "Alta"],
        ["RNF-02", "El tiempo de respuesta del registro de asistencia debe ser menor a 500 ms", "Latencia < 500 ms", "Alta"],
        ["RNF-03", "El dashboard debe actualizar KPIs en tiempo real con latencia menor a 2 segundos", "WebSocket < 2s", "Alta"],
        ["RNF-04", "La generación de QR debe completarse en menos de 1 segundo", "Generación < 1s", "Media"],
        ["RNF-05", "La exportación de reportes Excel/Word debe procesar 1000 registros en menos de 5 segundos", "1000 reg < 5s", "Media"],
        ["RNF-06", "El sistema debe soportar al menos 1000 estudiantes activos sin degradación", "1000 estudiantes", "Alta"],
        ["RNF-07", "El sistema debe soportar al menos 50 conexiones WebSocket simultáneas", "50 conexiones", "Media"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.2 Seguridad"),
    tableTitle("Tabla 3.2. Requerimientos no funcionales de seguridad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-08", "Todas las contraseñas y PINs deben almacenarse hasheados con bcrypt (costo 10)", "bcrypt hash", "Alta"],
        ["RNF-09", "El sistema debe usar JWT para autenticación stateless con expiración de 24 horas", "JWT 24h", "Alta"],
        ["RNF-10", "Todas las rutas de API (excepto /api/auth) deben requerir token JWT válido", "100% endpoints", "Alta"],
        ["RNF-11", "El sistema debe aplicar control de acceso por rol en cada endpoint (requireRole)", "Validación dual", "Alta"],
        ["RNF-12", "El hash del PIN nunca debe incluirse en respuestas JSON de la API", "PIN oculto", "Alta"],
        ["RNF-13", "El sistema debe validar entrada de usuario en cada endpoint para prevenir inyección SQL", "Prisma sanitize", "Alta"],
        ["RNF-14", "El sistema debe usar HTTPS en producción para cifrar tráfico", "TLS 1.2+", "Alta"],
        ["RNF-15", "El sistema no debe mostrar credenciales de prueba en la pantalla de login", "Sin credenciales visibles", "Media"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.3 Usabilidad"),
    tableTitle("Tabla 3.3. Requerimientos no funcionales de usabilidad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-16", "La interfaz debe ser responsiva y funcionar en móvil (mínimo 360px), tablet y desktop", "Responsive 360px+", "Alta"],
        ["RNF-17", "El sistema debe usar la paleta corporativa: azul #009DD5, verde #5AB24B, gris #706F6F", "Paleta corporativa", "Media"],
        ["RNF-18", "El login del estudiante debe estar optimizado para uso con una sola mano en móvil", "Layout móvil", "Media"],
        ["RNF-19", "El sistema debe mostrar badges visuales de colores para diferenciar estados (PUNTUAL/TARDIA)", "Badges de color", "Alta"],
        ["RNF-20", "El sistema debe mostrar mensajes de error claros y específicos en español", "Mensajes en español", "Alta"],
        ["RNF-21", "El sistema debe proveer botones de mostrar/ocultar contraseña en el login", "Toggle contraseña", "Media"],
        ["RNF-22", "El sidebar debe poder colapsarse con botón de hamburguesa en desktop", "Sidebar colapsable", "Media"],
        ["RNF-23", "El sistema debe proveer accesos directos de demo instantáneo para pruebas", "Botones demo", "Baja"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.4 Disponibilidad y Fiabilidad"),
    tableTitle("Tabla 3.4. Requerimientos no funcionales de disponibilidad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-24", "El sistema debe estar disponible 24/7 durante horario académico", "99.5% uptime", "Alta"],
        ["RNF-25", "El sistema debe reconectar WebSocket automáticamente tras caída de conexión", "Reconexión auto", "Alta"],
        ["RNF-26", "El sistema debe manejar errores con try/catch en todos los endpoints", "100% endpoints", "Alta"],
        ["RNF-27", "El sistema debe funcionar sin pérdida de datos ante reinicio del servidor", "Persistencia SQLite", "Alta"],
        ["RNF-28", "El sistema debe permitir backup copiando un único archivo (custom.db)", "Backup de archivo", "Media"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.5 Compatibilidad y Portabilidad"),
    tableTitle("Tabla 3.5. Requerimientos no funcionales de compatibilidad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-29", "El sistema debe funcionar en Chrome 90+, Firefox 88+, Edge 90+, Safari 14+", "4 navegadores", "Alta"],
        ["RNF-30", "El sistema debe ser instalable como PWA en Android e iOS", "PWA instalable", "Media"],
        ["RNF-31", "El sistema debe incluir manifest.json con iconos de 72px a 512px", "8+ iconos", "Media"],
        ["RNF-32", "El sistema debe usar el logo oficial de la UNMRMA en iconos y pantallas", "Logo oficial", "Media"],
        ["RNF-33", "El sistema debe operar en servidor Linux con Node.js 18+ sin dependencias externas", "Node.js 18+", "Alta"],
        ["RNF-34", "El sistema debe usar SQLite como base de datos embebida (sin servidor separado)", "SQLite embebido", "Alta"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.6 Mantenibilidad"),
    tableTitle("Tabla 3.6. Requerimientos no funcionales de mantenibilidad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-35", "El código debe estar escrito en TypeScript con tipado estricto", "TypeScript strict", "Alta"],
        ["RNF-36", "El código debe seguir el patrón de arquitectura en capas (Cliente, API, Datos, WebSocket)", "4 capas", "Media"],
        ["RNF-37", "El sistema debe usar Prisma ORM para acceso type-safe a datos", "Prisma ORM", "Alta"],
        ["RNF-38", "El sistema debe incluir logs de errores en consola para diagnóstico", "Console.error", "Media"],
        ["RNF-39", "El esquema de base de datos debe ser migrable a PostgreSQL cambiando una línea", "Migrable a PG", "Baja"],
        ["RNF-40", "La documentación técnica debe incluir manual de desarrollador y de usuario", "2 manuales", "Media"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.7 Internacionalización y Zona Horaria"),
    tableTitle("Tabla 3.7. Requerimientos no funcionales de zona horaria"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-41", "El sistema debe interpretar fechas en zona horaria America/Guatemala (UTC-6)", "TZ Guatemala", "Alta"],
        ["RNF-42", "El sistema debe usar Intl.DateTimeFormat con timeZone explícito para cálculos", "Intl API", "Alta"],
        ["RNF-43", "El sistema debe forzar process.env.TZ = America/Guatemala en el servidor", "Env TZ", "Alta"],
        ["RNF-44", "El sistema debe mostrar fechas y horas en formato local es-GT", "Formato es-GT", "Media"],
        ["RNF-45", "La interfaz debe estar en español (es)", "UI en español", "Alta"],
      ],
      [8, 42, 28, 14]
    ),

    h2("3.8 Escalabilidad"),
    tableTitle("Tabla 3.8. Requerimientos no funcionales de escalabilidad"),
    threeLineTable(
      ["ID", "Descripción", "Métrica", "Prioridad"],
      [
        ["RNF-46", "El sistema debe manejar al menos 10,000 registros de asistencia sin degradación", "10K registros", "Media"],
        ["RNF-47", "El sistema debe paginar consultas de listados largos (estudiantes, asistencias)", "Paginación", "Media"],
        ["RNF-48", "El servidor Socket.io debe poder escalarse independientemente del Next.js", "WS separable", "Baja"],
        ["RNF-49", "La base de datos debe poder migrarse a PostgreSQL sin reescribir código", "Migración PG", "Baja"],
      ],
      [8, 42, 28, 14]
    ),
  ];
}

// ============================================================
// CAPÍTULO 4: MATRIZ DE TRAZABILIDAD
// ============================================================
function buildTrazabilidad() {
  return [
    h1("4. Matriz de Trazabilidad"),
    p("La matriz de trazabilidad relaciona cada requerimiento funcional con el módulo del sistema que lo implementa, permitiendo verificar que todos los requerimientos están cubiertos. Esta matriz es fundamental para auditorías de calidad y para asegurar que ninguna funcionalidad planificada quedó sin implementar."),

    tableTitle("Tabla 4.1. Matriz de trazabilidad de requerimientos funcionales"),
    threeLineTable(
      ["Requerimiento", "Módulo", "Archivo/Vista", "Estado"],
      [
        ["RF-01 a RF-06", "Autenticación", "LoginView.tsx + /api/auth + /api/auth-estudiante", "Implementado"],
        ["RF-07", "Demo instantáneo", "LoginView.tsx (botones Admin/Guardia/Estudiante)", "Implementado"],
        ["RF-08", "Mostrar/ocultar contraseña", "LoginView.tsx (PasswordToggle)", "Implementado"],
        ["RF-09 a RF-11", "Registro de asistencia", "LectorQrView.tsx + AsistenciaRapidaView.tsx", "Implementado"],
        ["RF-12 a RF-14", "Validación de estudiante", "/api/asistencias/registrar/route.ts", "Implementado"],
        ["RF-15 a RF-19", "Registro y WebSocket", "/api/asistencias/registrar + ws-emit.ts", "Implementado"],
        ["RF-20 a RF-28", "Sistema de puntualidad", "HorarioView.tsx + /api/horario/route.ts", "Implementado"],
        ["RF-29 a RF-34", "Dashboard", "DashboardView.tsx + useWebSocket.ts", "Implementado"],
        ["RF-35 a RF-44", "Gestión de estudiantes", "EstudiantesView.tsx + /api/estudiantes", "Implementado"],
        ["RF-45 a RF-50", "Carnet digital", "EstudianteCarnetView.tsx + /api/estudiante/carnet", "Implementado"],
        ["RF-51 a RF-57", "Historial del estudiante", "EstudianteAsistenciaView.tsx + WebSocket", "Implementado"],
        ["RF-58 a RF-64", "Reportes y exportación", "ReportesView.tsx + exceljs + docx", "Implementado"],
        ["RF-65 a RF-68", "Credenciales", "GeneradorQrView.tsx + CredentialCardV2", "Implementado"],
        ["RF-69 a RF-73", "Gestión de usuarios", "UsuariosView.tsx + /api/usuarios", "Implementado"],
        ["RF-74 a RF-79", "Navegación y layout", "Sidebar + Header + EstudianteBottomNav", "Implementado"],
      ],
      [16, 22, 42, 20]
    ),

    tableTitle("Tabla 4.2. Matriz de trazabilidad de requerimientos no funcionales"),
    threeLineTable(
      ["Requerimiento", "Tecnología/Mecanismo", "Estado"],
      [
        ["RNF-01 a RNF-07", "Next.js API Routes + Prisma + SQLite WAL", "Cumplido"],
        ["RNF-08 a RNF-15", "bcryptjs + jsonwebtoken + requireAuth/requireRole", "Cumplido"],
        ["RNF-16 a RNF-23", "CSS responsive + Tailwind + paleta corporativa", "Cumplido"],
        ["RNF-24 a RNF-28", "try/catch + SQLite persistente + Socket.io reconnect", "Cumplido"],
        ["RNF-29 a RNF-34", "PWA manifest + iconos 72-512px + logo UNMRMA", "Cumplido"],
        ["RNF-35 a RNF-40", "TypeScript strict + Prisma ORM + 4 capas", "Cumplido"],
        ["RNF-41 a RNF-45", "Intl.DateTimeFormat + TZ=America/Guatemala + es-GT", "Cumplido"],
        ["RNF-46 a RNF-49", "Prisma paginación + migración PG disponible", "Parcial"],
      ],
      [22, 50, 28]
    ),

    h2("4.1 Resumen de Cobertura"),
    p("El sistema cumple con 79 requerimientos funcionales (RF-01 a RF-79) y 49 requerimientos no funcionales (RNF-01 a RNF-49). De los requerimientos no funcionales, 46 están totalmente cumplidos y 3 están parcialmente cumplidos (relacionados con escalabilidad futura a PostgreSQL y paginación de listados largos, que están diseñados pero no son necesarios para el volumen actual del sistema)."),
    p("Todos los requerimientos de prioridad Alta están implementados y verificados. Los requerimientos de prioridad Media y Baja están implementados en su mayoría, con algunos identificados como trabajo futuro (como la paginación automática de listados y la migración formal a PostgreSQL)."),

    h2("4.2 Conclusión"),
    p("El sistema cumple con todos los requerimientos funcionales y no funcionales críticos para su operación institucional. La arquitectura basada en Next.js 16, Prisma ORM, SQLite, JWT, y Socket.io proporciona una base sólida que satisface los requisitos de rendimiento, seguridad, usabilidad, y compatibilidad. La conversión a PWA con soporte para tres roles (admin, guardia, estudiante) extiende el alcance del sistema a todos los usuarios de la comunidad universitaria."),
    p("Los requerimientos parciales (escalabilidad y paginación) no afectan la operatividad del sistema para el volumen actual de la institución (1000 estudiantes, 5000 registros), pero se recomienda su implementación completa si el sistema se expande a toda la universidad en el futuro."),
  ];
}

module.exports = {
  buildNoFuncionales, buildTrazabilidad,
};
