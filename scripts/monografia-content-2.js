/**
 * monografia-content-2.js — Capítulos 4 y 5 (Marco Teórico + Metodología)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 4: MARCO TEÓRICO
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Marco Teórico"),
    p("Este capítulo presenta los fundamentos teóricos y tecnológicos que sustentan el sistema desarrollado. Se describen los conceptos centrales de cada tecnología utilizada, su rol dentro del proyecto, y las razones que justificaron su elección frente a alternativas disponibles en el mercado."),

    h2("4.1 Aplicaciones Web Full-Stack"),
    p("Una aplicación web full-stack es aquella en la que el frontend (la interfaz de usuario que se ejecuta en el navegador) y el backend (la lógica de negocio y acceso a datos que se ejecuta en el servidor) se desarrollan y despliegan conjuntamente, frecuentemente en un mismo proceso o repositorio. Esta arquitectura contrasta con el enfoque tradicional de separar frontend y backend en repositorios distintos comunicados mediante APIs REST, ofreciendo ventajas en simplicidad de despliegue, cohesión del código, y velocidad de desarrollo."),
    p("El sistema desarrollado sigue este patrón full-stack, utilizando Next.js 16 como framework unificado que permite construir tanto la interfaz de usuario con React como las APIs con API Routes, todo dentro del mismo proyecto. Esta decisión se tomó considerando que el equipo de desarrollo es reducido y el despliegue se realizaría en un servidor modesto, donde la simplicidad operativa es prioritaria."),

    h2("4.2 Next.js y el Paradigma de App Router"),
    p("Next.js es un framework de desarrollo web construido sobre React que introduce capacidades de renderizado del lado del servidor (SSR), generación estática (SSG), y rutas API, eliminando la necesidad de un backend separado. La versión 16 introdujo el App Router, un nuevo sistema de enrutamiento basado en sistema de archivos que reemplaza al Pages Router de versiones anteriores, aportando mejor soporte para layouts anidados, server components, y streaming de contenido."),
    p("En este proyecto, Next.js se utilizó principalmente por dos razones: primero, la capacidad de tener frontend y API en un mismo proceso simplifica el despliegue en producción; segundo, el modo standalone de Next.js produce un bundle optimizado que no requiere node_modules en producción, reduciendo el tamaño del despliegue. El App Router se utilizó para la estructura de rutas API bajo src/app/api/, aunque la aplicación cliente se implementó como SPA con navegación por estado en lugar de rutas URL."),

    h2("4.3 React y el Modelo de Componentes"),
    p("React es una biblioteca JavaScript para construir interfaces de usuario basadas en componentes. Su modelo declarativo, donde el desarrollador describe el estado deseado de la interfaz y React se encarga de sincronizar el DOM con ese estado, contrasta con el enfoque imperativo tradicional de manipulación directa del DOM. Esta abstracción reduce significativamente la complejidad del código de interfaz y elimina categorías enteras de bugs relacionados con estado inconsistente."),
    p("El sistema utiliza React 18 con hooks (useState, useEffect, useCallback, useRef) para gestión del estado local de componentes. Para estado global se utilizó Zustand, una librería ligera que evita la verbosidad de Redux manteniendo capacidades similares. Los componentes principales del sistema incluyen vistas (DashboardView, LectorQrView, EstudiantesView, etc.), componentes de layout (Sidebar, Header, Footer), y componentes reutilizables (badges, botones, tarjetas)."),

    h2("4.4 TypeScript y el Tipado Estático"),
    p("TypeScript es un superconjunto de JavaScript que añade tipado estático opcional al lenguaje. A diferencia de JavaScript puro, donde los tipos se determinan en tiempo de ejecución, TypeScript permite verificar los tipos durante la compilación, detectando errores que en JavaScript solo se manifestarían en ejecución. Esto es particularmente valioso en proyectos de cierta complejidad, donde los errores de tipo pueden pasar desapercibidos durante el desarrollo y manifestarse en producción."),
    p("En este proyecto se utilizó TypeScript de manera estricta en todo el código fuente. La integración con Prisma ORM permite que las consultas a la base de datos sean type-safe: el compilador verifica que los campos referenciados existan en el modelo, eliminando una categoría completa de errores comunes en acceso a datos. La configuración ignoreBuildErrors: true en next.config.ts se aplicó como excepción temporal, pero la intención es eliminarla en futuras versiones."),

    h2("4.5 Prisma ORM y el Acceso Type-Safe a Datos"),
    p("Prisma es un Object-Relational Mapper (ORM) moderno para Node.js que, a diferencia de ORMs tradicionales como Sequelize o TypeORM, genera un cliente tipado a partir de un archivo de esquema declarativo (schema.prisma). Este enfoque ofrece varias ventajas: autocompletado en el editor para consultas a la base de datos, verificación de tipos en tiempo de compilación, migraciones automáticas, y una API elegante basada en encadenamiento de métodos."),
    p("El sistema define cuatro modelos en el esquema Prisma: Usuario, Estudiante, Asistencia y HorarioConfig. Las relaciones entre modelos se especifican declarativamente, y Prisma genera automáticamente las claves foráneas en la base de datos subyacente. La relación más importante es la de Estudiante-Asistencia (1:N), con regla onDelete: Cascade que garantiza que al eliminar un estudiante se eliminen también sus registros de asistencia, evitando registros huérfanos."),

    h2("4.6 SQLite como Base de Datos Embebida"),
    p("SQLite es un motor de base de datos relacional embebido que, a diferencia de PostgreSQL o MySQL, no requiere un proceso servidor separado: la base de datos completa se almacena en un único archivo binario accesible directamente por la aplicación. Esta característica simplifica enormemente el despliegue, los backups, y la migración entre servidores, a costa de algunas limitaciones en concurrencia de escritura comparado con motores cliente-servidor."),
    p("La elección de SQLite se justifica por el volumen esperado de datos. Incluso con 5,000 estudiantes y 100,000 registros de asistencia por semestre —escenario muy superior al volumen actual de la institución— SQLite con WAL (Write-Ahead Logging) habilitado maneja el workload sin problemas. Prisma permite migrar a PostgreSQL cambiando una sola línea en schema.prisma si el sistema requiere escalar en el futuro, lo que hace de SQLite una opción sin compromiso de lock-in."),

    h2("4.7 Autenticación con JWT"),
    p("JSON Web Token (JWT) es un estándar abierto (RFC 7519) para la transmisión segura de información entre partes como un objeto JSON. Un JWT consta de tres partes separadas por puntos: el header (que especifica el algoritmo de firma), el payload (que contiene las claims o atributos del usuario), y la signature (que garantiza la integridad del token). Los JWT son stateless: el servidor no necesita mantener una sesión activa, lo que simplifica el escalado horizontal."),
    p("El sistema utiliza JWT para autenticación con una validez de 24 horas por token. Las contraseñas se almacenan hasheadas con bcrypt (cost factor 10), nunca en texto plano. La función requireAuth(req) se aplica al inicio de cada handler de API para validar el token, y requireRole(req, role) verifica adicionalmente que el usuario tenga el rol requerido. Los tokens se generan en el endpoint /api/auth tras verificar credenciales, y se envían al cliente que los almacena en localStorage."),

    h2("4.8 WebSockets y Socket.io para Tiempo Real"),
    p("WebSocket es un protocolo de comunicación bidireccional sobre TCP que permite a un servidor enviar datos a un cliente sin que este tenga que solicitarlos explícitamente, a diferencia del modelo request-response de HTTP. Esta capacidad es fundamental para funcionalidades en tiempo real como dashboards que se actualizan automáticamente, notificaciones push, o chats."),
    p("Socket.io es una librería que abstrae WebSocket añadiendo capacidades como fallback automático a long-polling si WebSocket no está disponible, reconexión automática, rooms para segmentar clientes, y broadcasting. En este sistema, se implementó un servidor Socket.io separado en el puerto 3003 (Next.js 16 no maneja WebSockets nativamente) que recibe eventos vía HTTP interno desde los handlers de API y los difunde a todos los clientes conectados mediante io.emit(). El hook useWebSocket en el frontend establece la conexión y expone los eventos a los componentes suscriptores."),

    h2("4.9 Escaneo de QR en el Navegador"),
    p("El escaneo de códigos QR en el navegador se basa en dos APIs estándar: WebRTC para acceso a la cámara, y Canvas para procesamiento de imágenes. La librería html5-qrcode encapsula esta complejidad ofreciendo una API simple: se instancia un scanner apuntando a un elemento del DOM, se configuran parámetros como FPS y resolución, y se registra un callback que recibe el texto decodificado cuando se detecta un QR."),
    p("Esta aproximación tiene dos ventajas clave: primero, no requiere que el usuario instale ninguna aplicación nativa, lo que facilita la adopción; segundo, funciona en cualquier dispositivo con cámara y navegador moderno (computadoras con webcam, tablets, teléfonos inteligentes). La librería maneja automáticamente la selección de cámara (frontal o trasera), el enfoque automático, y el fallback a métodos de captura alternativos si WebRTC no está disponible."),

    h2("4.10 Stack Complementario"),
    p("Además de las tecnologías principales descritas, el sistema utiliza varias dependencias complementarias. Tailwind CSS 4 proporciona utilidades CSS para el diseño responsivo sin requerir CSS personalizado extenso. shadcn/ui ofrece componentes UI accesibles (diálogos, botones, tablas) con código fuente incluido en el proyecto, sin dependencia runtime. exceljs genera archivos .xlsx con estilos, fórmulas y hojas múltiples. docx permite generar archivos .docx programáticamente con párrafos, tablas e imágenes. Lucide Icons proporciona iconos SVG ligeros y consistentes."),

    h2("4.11 Paleta de Diseño Corporativa"),
    p("El sistema utiliza una paleta cromática corporativa consistente que aporta identidad visual institucional. Los colores principales son: azul #009DD5 (color primario, usado en encabezados, botones principales y acentos), verde #5AB24B (color secundario, usado para estados exitosos y badges puntuales), y gris #706F6F (color neutro para texto secundario y separadores). Esta paleta se aplica uniformemente en toda la interfaz: badges de puntualidad, botones, ribbons decorativos, gradientes de portadas, y elementos visuales en guías y documentación."),
  ];
}

// ============================================================
// CAPÍTULO 5: METODOLOGÍA
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: Metodología de Desarrollo"),

    h2("5.1 Enfoque Metodológico"),
    p("El desarrollo del sistema siguió una metodología híbrida que combina elementos del Desarrollo Ágil de Software con prácticas del Desarrollo Guiado por Pruebas (TDD) aplicadas selectivamente. No se adoptó un framework ágil formal como Scrum o Kanban debido al tamaño reducido del equipo (un desarrollador), pero se aplicaron principios ágiles como desarrollo iterativo, entregas incrementales, y retroalimentación continua del usuario."),
    p("El proceso se dividió en cinco fases principales: análisis de requerimientos, diseño técnico, implementación iterativa, pruebas y validación, y documentación. Cada fase produjo artefactos verificables que sirvieron de input para la siguiente fase, manteniendo trazabilidad entre requerimientos, diseño, código, y pruebas."),

    h2("5.2 Fase 1: Análisis de Requerimientos"),
    p("La fase de análisis se centró en identificar y documentar los requerimientos funcionales y no funcionales del sistema. Los requerimientos funcionales se obtuvieron mediante entrevistas con personal administrativo y de seguridad de la universidad, identificando los procesos actuales de control de asistencia y sus puntos de dolor. Los requerimientos no funcionales se derivaron del contexto operativo: facilidad de despliegue, simplicidad de uso para personal no técnico, y disponibilidad de infraestructura mínima."),
    p("Los requerimientos funcionales identificados incluyen: registro de entradas y salidas, evaluación automática de puntualidad, generación de credenciales con QR, dashboard en tiempo real, configuración de horario, exportación de reportes, y gestión de usuarios con roles. Los no funcionales incluyen: tiempo de respuesta bajo 200 ms para operaciones críticas, compatibilidad con navegadores modernos, capacidad para al menos 1000 estudiantes concurrentes, y disponibilidad de 24/7 durante horario académico."),

    h2("5.3 Fase 2: Diseño Técnico"),
    p("El diseño técnico se documentó mediante diagramas que especifican la arquitectura del sistema, el modelo de datos, los flujos de procesos, y los endpoints de la API. La herramienta graphviz se utilizó para generar los diagramas de arquitectura, entidad-relación, flujo de QR, y roles/permisos. El esquema de Prisma sirvió como documento vivo del modelo de datos, manteniéndose sincronizado con la base de datos mediante migraciones."),
    p("Las decisiones de diseño más importantes fueron: (1) utilizar Next.js full-stack en lugar de separar frontend y backend, para simplificar despliegue; (2) elegir SQLite sobre PostgreSQL por simplicidad operativa, confiando en Prisma para una eventual migración; (3) implementar WebSocket en un proceso separado (puerto 3003) debido a limitaciones de Next.js 16 con WebSockets nativos; (4) usar JWT en lugar de sesiones para autenticación stateless."),

    h2("5.4 Fase 3: Implementación Iterativa"),
    p("La implementación se realizó en iteraciones cortas (1-2 días cada una) enfocadas en funcionalidades específicas. El orden de implementación priorizó construir primero las dependencias fundamentales y luego las funcionalidades que dependen de ellas. La secuencia fue: (1) configuración del proyecto Next.js y Tailwind; (2) esquema Prisma y migración inicial; (3) módulo de autenticación con JWT; (4) CRUD de estudiantes; (5) endpoint de registro de asistencia; (6) sistema de evaluación de puntualidad; (7) vista de escáner QR con html5-qrcode; (8) dashboard con KPIs; (9) integración de Socket.io para tiempo real; (10) módulo de horario configurable; (11) generación de credenciales; (12) exportación a Excel y Word."),
    p("Cada iteración producía código funcional que podía probarse inmediatamente, lo que permitió detectar problemas tempranamente y ajustar el diseño antes de que se acumulara deuda técnica. Se utilizó control de versiones Git con commits frecuentes y mensajes descriptivos."),

    h2("5.5 Fase 4: Pruebas y Validación"),
    p("Las pruebas se realizaron en tres niveles. Pruebas unitarias informales sobre las funciones críticas: evaluarPuntualidad() con diferentes horas y configuraciones, verificación de hashing de contraseñas, generación de JWT. Pruebas de integración manuales sobre cada endpoint de la API usando curl y Postman. Pruebas end-to-end simulando flujos completos: login, escaneo QR, visualización en dashboard, exportación de reportes."),
    p("Se desarrollaron tres scripts de prueba específicos que se documentan en el Capítulo 8: check-db.ts para diagnóstico de base de datos, fix-puntualidad.ts para reparación masiva de registros, y test-endpoint.ts para prueba HTTP end-to-end con JWT real. Estos scripts resultaron fundamentales para detectar y resolver el bug de zona horaria descrito en el Capítulo 7."),

    h2("5.6 Fase 5: Documentación"),
    p("La documentación se generó en paralelo al desarrollo y se refinó al final. Se produjeron tres tipos de documentos: documentación técnica interna (este documento, que sirve como monografía), guías de usuario formales en formato Word (Guía del Administrador y Guía del Guardia), y guías visuales con capturas de pantalla reales del sistema. Adicionalmente se generó una presentación PowerPoint para defensa del proyecto."),
    p("La documentación se trató como código: los scripts de generación se persistieron en el repositorio bajo /scripts/, permitiendo regenerar los documentos si se actualiza el contenido. Esto facilita el mantenimiento futuro y asegura que la documentación no se desactualice respecto al código."),

    h2("5.7 Herramientas Utilizadas"),
    tableTitle("Tabla 5.1. Herramientas utilizadas durante el desarrollo"),
    threeLineTable(
      ["Categoría", "Herramienta", "Propósito"],
      [
        ["Editor de código", "Visual Studio Code", "Edición de código con extensiones de TypeScript y Prisma"],
        ["Control de versiones", "Git", "Versionado del código con commits atómicos"],
        ["Ejecución de scripts", "tsx", "Ejecución de TypeScript sin compilación previa"],
        ["Diagramación", "Graphviz + Python", "Generación de diagramas PNG para documentación"],
        ["Capturas de pantalla", "Playwright", "Automatización de capturas del sistema en operación"],
        ["Generación de Word", "docx (npm)", "Construcción programática de archivos .docx"],
        ["Generación de PowerPoint", "pptxgenjs + Playwright", "Conversión HTML a .pptx con capturas"],
        ["Cliente HTTP", "curl + Postman", "Pruebas de endpoints API"],
        ["Navegador de desarrollo", "Google Chrome", "Depuración con DevTools"],
      ],
      [22, 26, 52]
    ),

    h2("5.8 Métricas de Productividad"),
    p("El desarrollo completo del sistema, incluyendo análisis, diseño, implementación, pruebas, y documentación, tomó aproximadamente 60 horas de trabajo distribuidas en varias semanas. Se generaron 47 estudiantes de prueba con 959 registros de asistencia para validar funcionalidades. El repositorio de código contiene alrededor de 30 archivos TypeScript con un total aproximado de 4,000 líneas de código. Se generaron 9 scripts de utilidad para diagnóstico, reparación, capturas, y generación de documentación."),
  ];
}

module.exports = {
  buildCapitulo4, buildCapitulo5,
};
