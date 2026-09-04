/**
 * manual-tecnico-content-1.js — Capítulos 1-3 (Introducción, Stack, Arquitectura)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 1: INTRODUCCIÓN
// ============================================================
function buildCapitulo1() {
  return [
    h1("Capítulo 1: Introducción al Manual Técnico"),
    p("Este manual documenta paso a paso cómo se construyó el Sistema de Control de Asistencia Estudiantil por Código QR, desde la elección del stack tecnológico hasta la implementación de la PWA con rol estudiante. El objetivo es servir como referencia técnica para desarrolladores que mantengan o extiendan el sistema, explicando no solo qué se hizo sino también por qué se tomó cada decisión y qué herramientas se utilizaron en cada parte."),
    p("El sistema fue desarrollado para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés y cubre el ciclo completo de gestión de asistencia: alta de estudiantes, generación de credenciales con QR, escaneo en tiempo real por guardias, registro manual alternativo, evaluación automática de puntualidad, dashboard administrativo con actualización en tiempo real, exportación de reportes a Excel y Word, y un portal móvil para que los estudiantes consulten su carnet digital y su historial de asistencia."),

    h2("1.1 Alcance del Manual"),
    p("Este manual cubre los siguientes aspectos: la configuración del proyecto Next.js 16 con TypeScript, el diseño del modelo de datos con Prisma ORM sobre SQLite, la implementación de los endpoints REST bajo /api, la lógica del sistema de puntualidad con manejo correcto de zona horaria, la integración de WebSockets para actualización en tiempo real, la conversión del sistema en PWA instalable, la implementación del rol estudiante con su carnet digital móvil, y las correcciones de bugs encontrados durante el desarrollo."),

    h2("1.2 Convenciones del Documento"),
    p("A lo largo del manual se utilizan las siguientes convenciones: los nombres de archivos y rutas se presentan en monoespaciado (ej: src/app/page.tsx); los comandos de terminal se presentan en bloques de código con fondo oscuro; los fragmentos de código TypeScript se incluyen con comentarios explicativos; las decisiones de diseño se justifican con un párrafo explicativo seguido del código correspondiente; las advertencias y notas importantes se destacan en cajas informativas."),
  ];
}

// ============================================================
// CAPÍTULO 2: STACK TECNOLÓGICO
// ============================================================
function buildCapitulo2() {
  return [
    h1("Capítulo 2: Stack Tecnológico Utilizado"),
    p("Este capítulo detalla cada tecnología empleada, su versión, su propósito dentro del proyecto, y la razón por la que se eligió frente a alternativas disponibles. El stack se diseñó priorizando simplicidad operativa (un solo proceso de servidor), facilidad de despliegue (sin dependencias externas pesadas), y experiencia de desarrollo (tipado estático y autocompletado)."),

    h2("2.1 Next.js 16 con App Router"),
    p("Next.js es un framework full-stack construido sobre React que permite desarrollar tanto el frontend como la API en un mismo proyecto. La versión 16 introdujo el App Router, un sistema de enrutamiento basado en sistema de archivos que reemplaza al Pages Router de versiones anteriores."),
    p("Se eligió Next.js por dos razones principales. Primero, permite tener frontend y API en un solo proceso, simplificando el despliegue. Segundo, el modo standalone produce un bundle optimizado que no requiere node_modules en producción, reduciendo el tamaño del despliegue. La estructura del proyecto utiliza App Router para las rutas de API bajo src/app/api/, mientras que la aplicación cliente se implementó como SPA con navegación por estado usando Zustand."),

    h2("2.2 React 18 con Hooks"),
    p("React es la biblioteca de UI que permite construir interfaces componentizadas y reactivas. Se utiliza React 18 con hooks (useState, useEffect, useCallback, useRef) para gestión del estado local de componentes. Para estado global se utiliza Zustand, una librería ligera que evita la verbosidad de Redux manteniendo capacidades similares."),
    p("Los componentes principales del sistema se organizan en tres categorías: vistas (DashboardView, LectorQrView, EstudiantesView, etc.), componentes de layout (Sidebar, Header, Footer, EstudianteHeader, EstudianteBottomNav), y componentes reutilizables (badges, botones, tarjetas, form fields como PhotoUploader, ColorPicker, PinField)."),

    h2("2.3 TypeScript"),
    p("TypeScript añade tipado estático opcional a JavaScript, permitiendo detectar errores en tiempo de compilación que en JavaScript solo se manifestarían en ejecución. El sistema utiliza TypeScript de manera estricta en todo el código fuente, con tipos compartidos definidos en src/lib/types.ts."),
    p("La integración con Prisma ORM permite que las consultas a la base de datos sean type-safe: el compilador verifica que los campos referenciados existan en el modelo. Los tipos de datos compartidos (Usuario, Estudiante, Asistencia, JwtPayload, etc.) se definen una sola vez y se importan en todos los módulos que los necesitan."),

    h2("2.4 Prisma ORM y SQLite"),
    p("Prisma es un Object-Relational Mapper moderno que genera un cliente tipado a partir de un archivo de esquema declarativo (schema.prisma). A diferencia de ORMs tradicionales, ofrece autocompletado para consultas y verificación de tipos en compilación."),
    p("El sistema define cuatro modelos: Usuario (credenciales y roles), Estudiante (datos personales y PIN de acceso móvil), Asistencia (registros de entrada/salida con puntualidad calculada), y HorarioConfig (hora oficial de entrada y tolerancia). La base de datos física es SQLite, un motor embebido que almacena toda la BD en un único archivo binario (db/custom.db). Esta elección simplifica enormemente el despliegue y los backups: copiar un archivo es suficiente."),

    h2("2.5 Autenticación con JWT y bcrypt"),
    p("JSON Web Token (JWT) es el estándar para autenticación stateless. El sistema genera tokens con validez de 24 horas tras verificar credenciales. Las contraseñas se almacenan hasheadas con bcrypt (factor de costo 10), nunca en texto plano. El PIN de los estudiantes se hashea también con bcrypt."),
    p("La función requireAuth(req) se aplica al inicio de cada handler de API para validar el token, y requireRole(req, role) verifica adicionalmente el rol. Los tokens se generan en POST /api/auth (para admin/guardia) y POST /api/auth-estudiante (para estudiantes, usando carnet + PIN)."),

    h2("2.6 Socket.io para Tiempo Real"),
    p("WebSocket es un protocolo de comunicación bidireccional que permite al servidor enviar datos al cliente sin que este los solicite explícitamente. Socket.io es la librería que abstrae WebSocket con fallback automático, reconexión y rooms."),
    p("El sistema implementa un servidor Socket.io separado en el puerto 3003 (Next.js 16 no maneja WebSockets nativamente). El flujo es: el endpoint POST /api/asistencias/registrar persiste el registro, luego llama a emitWebSocket que envía un HTTP interno al servidor Socket.io, el cual difunde el evento a todos los clientes conectados. En el frontend, el hook useWebSocket establece la conexión y expone los eventos."),

    h2("2.7 html5-qrcode para Escaneo en Navegador"),
    p("La librería html5-qrcode permite escanear códigos QR usando la cámara del navegador, sin necesidad de aplicaciones nativas. Funciona sobre las APIs WebRTC (acceso a cámara) y Canvas (procesamiento de imágenes)."),
    p("Se eligió esta aproximación porque elimina la fricción de adopción: cualquier guardia con un teléfono o tablet puede usar el sistema abriendo una URL en el navegador. La librería maneja automáticamente la selección de cámara, el enfoque automático, y el fallback a métodos alternativos si WebRTC no está disponible."),

    h2("2.8 Stack Complementario"),
    tableTitle("Tabla 2.1. Tecnologías complementarias utilizadas"),
    threeLineTable(
      ["Tecnología", "Propósito", "Justificación"],
      [
        ["Tailwind CSS 4", "Estilos utility-first responsivos", "Desarrollo rápido sin CSS personalizado extenso"],
        ["shadcn/ui", "Componentes UI accesibles (diálogos, tablas)", "Código fuente en el proyecto, sin dependencia runtime"],
        ["Lucide React", "Iconos SVG ligeros y consistentes", "Tree-shaking, amplio catálogo de iconos"],
        ["exceljs", "Exportación de reportes a Excel (.xlsx)", "Soporte de estilos, fórmulas y hojas múltiples"],
        ["docx (npm)", "Generación de archivos Word (.docx)", "API completa para párrafos, tablas e imágenes"],
        ["qrcode (npm)", "Generación de códigos QR como data URL", "Generación en servidor, sin dependencias frontend"],
        ["Zustand", "Estado global de navegación", "Ligero, sin boilerplate, API simple"],
        ["bcryptjs", "Hash de contraseñas y PINs", "Resistente a ataques de diccionario"],
        ["jsonwebtoken", "Firma y verificación de JWT", "Estándar de la industria"],
      ],
      [22, 38, 40]
    ),
  ];
}

// ============================================================
// CAPÍTULO 3: ARQUITECTURA Y ESTRUCTURA DEL PROYECTO
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Arquitectura y Estructura del Proyecto"),
    p("El sistema sigue una arquitectura en capas organizada verticalmente. Cada capa tiene responsabilidades delimitadas y se comunica con la inferior mediante interfaces estables. Esta separación facilita el mantenimiento y permite reemplazar componentes sin afectar al resto del sistema."),

    h2("3.1 Diagrama de Arquitectura"),
    imageParagraph(`${IMGS}/diagrama_arquitectura.png`, 560),
    caption("Figura 3.1. Arquitectura del sistema en cuatro capas: Cliente, API, Datos y WebSocket."),

    h2("3.2 Capa Cliente"),
    p("La capa cliente está compuesta por las vistas React que se ejecutan en el navegador. Cada vista corresponde a un módulo funcional y se renderiza como SPA con hidratación. La elección de SPA sobre routing URL se tomó porque el sistema se ejecuta en un sandbox donde solo la ruta raíz está expuesta, haciendo necesario el estado de navegación en cliente."),
    p("Las vistas se organizan según el rol: admin (Dashboard, Estudiantes, Generar QR, Buscador QR, Reportes, Guardias, Horario), guardia (Lector QR, Registro Rápido), estudiante (Carnet Digital, Mi Asistencia). El layout es responsivo: el admin y guardia usan sidebar lateral clásico; el estudiante usa un layout móvil con bottom navigation inferior."),

    h2("3.3 Capa API"),
    p("La capa de API se implementa con API Routes de Next.js bajo src/app/api/. Cada ruta es un archivo route.ts que exporta funciones asíncronas (GET, POST, PUT, DELETE). Esta layer valida el JWT, procesa la lógica de negocio, interactúa con Prisma, y devuelve JSON con códigos HTTP apropiados."),
    p("Se aplica el patrón requireAuth/requireRole al inicio de cada handler para control de acceso. Los errores se manejan con try/catch y se devuelven con mensajes descriptivos en español. Los datos sensibles (como el hash del PIN) nunca se incluyen en las respuestas JSON; en su lugar se devuelve un campo booleano pin_habilitado."),

    h2("3.4 Capa de Datos"),
    p("La capa de datos utiliza Prisma ORM sobre SQLite. El singleton db se instancia una sola vez por proceso en src/lib/db.ts, evitando saturar SQLite con múltiples conexiones. El archivo schema.prisma define los cuatro modelos con sus relaciones, índices y reglas de cascade."),
    imageParagraph(`${IMGS}/diagrama_er.png`, 560),
    caption("Figura 3.2. Diagrama Entidad-Relación de la base de datos."),

    h2("3.5 Capa WebSocket"),
    p("Para la funcionalidad de tiempo real, el sistema implementa un servidor Socket.io separado en el puerto 3003. Esta separación se debe a que Next.js 16 no maneja WebSockets nativamente. El flujo completo es: API persiste registro, llama a emitWebSocket vía HTTP interno, el servidor Socket.io recibe y difunde a todos los clientes con io.emit()."),
    p("El hook useWebSocket en el frontend establece la conexión al montar el componente, expone los eventos mediante callback, y limpia la conexión al desmontar. La conexión tiene reconexión automática con delay de 2 segundos y hasta 10 intentos."),

    h2("3.6 Estructura de Carpetas"),
    p("El proyecto se organiza bajo la estructura estándar de Next.js 16 con App Router:"),
    ...codeBlock(
`src/
├── app/
│   ├── api/                    # API Routes (endpoints REST)
│   │   ├── auth/               # Login admin/guardia (POST)
│   │   ├── auth-estudiante/    # Login estudiante con carnet+PIN
│   │   ├── asistencias/        # Registro y reportes de asistencia
│   │   ├── estudiantes/        # CRUD + configuración PIN
│   │   ├── estudiante/         # Carnet y mi-asistencia (rol estudiante)
│   │   ├── horario/            # Configuración de horario
│   │   ├── usuarios/           # Gestión de usuarios (admin)
│   │   ├── qr/                 # Generación de códigos QR
│   │   └── dashboard/         # KPIs para el dashboard admin
│   ├── globals.css             # Estilos globales + animaciones
│   ├── layout.tsx              # Metadata PWA, fonts, viewport
│   └── page.tsx                # Entry point con routing por estado
├── components/
│   ├── layout/                 # Sidebar, Header, Footer, BottomNav
│   └── feature/                # CredentialCardV2, StudentFormFields
├── context/
│   └── AuthContext.tsx         # Provider de autenticación
├── lib/
│   ├── api-client.ts           # Fetch wrapper con JWT automático
│   ├── auth.ts                 # requireAuth, requireRole, JWT
│   ├── db.ts                   # Singleton de PrismaClient
│   ├── nav.ts                  # Zustand store de navegación
│   ├── types.ts                # Tipos TypeScript compartidos
│   ├── useWebSocket.ts         # Hook de conexión Socket.io
│   └── ws-emit.ts              # Helper para emitir eventos
├── views/                      # 11 vistas principales del sistema
│   ├── LoginView.tsx           # Login con tabs Personal/Estudiante
│   ├── DashboardView.tsx       # Dashboard admin con KPIs real-time
│   ├── EstudiantesView.tsx     # CRUD estudiantes + campo PIN
│   ├── LectorQrView.tsx        # Escáner QR del guardia
│   ├── AsistenciaRapidaView.tsx# Registro manual por carnet
│   ├── HorarioView.tsx         # Configuración horario AM/PM
│   ├── EstudianteCarnetView.tsx# Carnet digital móvil con QR
│   ├── EstudianteAsistenciaView.tsx # Historial móvil real-time
│   └── ... (Generador, Buscador, Reportes, Usuarios)
└── public/
    ├── manifest.json           # Manifiesto PWA
    ├── logo-unmrma.png         # Logo oficial universidad
    └── icons/                  # 10 iconos PWA (72px - 512px)`,
      "Estructura de carpetas del proyecto"
    ),
  ];
}

module.exports = {
  buildCapitulo1, buildCapitulo2, buildCapitulo3,
};
