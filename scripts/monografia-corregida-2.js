/**
 * monografia-corregida-2.js — Capítulos 3-5 (Justificación, Marco Teórico, Metodología)
 * Con citas APA 7ma en texto y referencias verificadas
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 3: JUSTIFICACIÓN
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Justificación y Viabilidad"),
    h2("3.1 Justificación Operativa"),
    p("El sistema propuesto justifica su desarrollo por los beneficios tangibles que aporta en tres dimensiones. En la dimensión operativa, el escaneo de un código QR toma aproximadamente dos segundos, comparado con los treinta a sesenta segundos que requiere la búsqueda manual en una lista de papel. Para un portón con flujo de 200 estudiantes en hora pico, esto representa una reducción de tiempo de registro de hasta 90 minutos diarios, eliminando filas y mejorando la experiencia del estudiante."),
    p("Adicionalmente, el registro digital elimina los errores de transcripción que ocurren cuando la información en papel se consolida manualmente para reportes. Cada registro queda con marca temporal exacta tomada del servidor, con identificación del método utilizado, y con el cálculo automático de puntualidad, eliminando la subjetividad del registro humano."),

    h2("3.2 Justificación Analítica"),
    p("En la dimensión analítica, el sistema permite por primera vez a la institución generar reportes consolidados en tiempo real. Las preguntas que antes requerían horas de trabajo manual pueden responderse instantáneamente desde el dashboard o exportando un reporte. Esta capacidad analítica habilita la identificación temprana de estudiantes con patrones problemáticos de asistencia, permitiendo intervenciones académicas preventivas."),

    h2("3.3 Viabilidad Técnica"),
    p("La viabilidad técnica del proyecto está garantizada por la madurez de las tecnologías seleccionadas. Next.js 16 (Vercel, 2025) es un framework mantenido activamente con documentación extensa. Prisma ORM (Prisma, 2025) es ampliamente utilizado en producción. SQLite (SQLite Consortium, 2026), aunque frecuentemente subestimado, es perfectamente capaz de manejar el volumen esperado. Socket.io (Socket.IO, 2025) es el estándar de facto para WebSockets en Node.js."),

    h2("3.4 Viabilidad Económica"),
    p("Económicamente, el sistema representa una inversión inicial baja y costos operativos mínimos. Todas las tecnologías utilizadas son de código abierto con licencias permisivas. Los costos de despliegue se limitan a un servidor modesto y el consumo eléctrico asociado. Comparado con el costo de un sistema comercial equivalente, el sistema desarrollado representa un ahorro sustancial para la institución."),
  ];
}

// ============================================================
// CAPÍTULO 4: MARCO TEÓRICO (con citas APA)
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Marco Teórico"),
    p("Este capítulo presenta los fundamentos teóricos y tecnológicos que sustentan el sistema desarrollado, con referencias verificadas en formato APA 7ma edición."),

    h2("4.1 Aplicaciones Web Full-Stack y SPA"),
    p("Una aplicación web full-stack es aquella en la que el frontend y el backend se desarrollan y despliegan conjuntamente. El sistema desarrollado sigue este patrón utilizando Next.js 16 (Vercel, 2025), que permite construir tanto la interfaz de usuario con React (Meta Platforms, Inc., 2026) como las APIs con API Routes en un mismo proyecto. La aplicación cliente se implementa como una Single Page Application (SPA), arquitectura descrita por Kornienko (2021) como aquella donde la interfaz se actualiza dinámicamente sin recargas de página completas."),

    h2("4.2 Next.js y el Paradigma de App Router"),
    p("Next.js es un framework de desarrollo web construido sobre React que introduce capacidades de renderizado del lado del servidor (SSR), generación estática (SSG), y rutas API. La versión 16 introdujo el App Router, un nuevo sistema de enrutamiento basado en sistema de archivos (Vercel, 2025). En este proyecto, Next.js se utilizó por la capacidad de tener frontend y API en un mismo proceso, simplificando el despliegue."),

    h2("4.3 TypeScript y el Tipado Estático"),
    p("TypeScript es un superconjunto de JavaScript que añade tipado estático opcional al lenguaje (Microsoft, 2025). A diferencia de JavaScript puro, donde los tipos se determinan en tiempo de ejecución, TypeScript permite verificar los tipos durante la compilación. La integración con Prisma ORM permite que las consultas a la base de datos sean type-safe."),

    h2("4.4 Prisma ORM y SQLite"),
    p("Prisma es un Object-Relational Mapper moderno que genera un cliente tipado a partir de un archivo de esquema declarativo (Prisma, 2025). SQLite es un motor de base de datos relacional embebido que no requiere un proceso servidor separado (Hipp, 2020), cumpliendo con el estándar SQL (International Organization for Standardization, 2016). La elección de SQLite se justifica por el volumen esperado de datos y la simplicidad operativa."),

    h2("4.5 Autenticación con JWT y bcrypt"),
    p("JSON Web Token (JWT) es un estándar abierto (Jones et al., 2015) para la transmisión segura de información entre partes. Las contraseñas se almacenan hasheadas con bcrypt (Provos & Mazières, 1999), un algoritmo de hashing adaptativo que resiste ataques de fuerza bruta mediante un factor de costo configurable."),

    h2("4.6 WebSockets y Socket.io"),
    p("WebSocket es un protocolo de comunicación bidireccional sobre TCP (Fette & Melnikov, 2011) que permite a un servidor enviar datos a un cliente sin que este tenga que solicitarlos explícitamente. Socket.io (Socket.IO, 2025) es una librería que abstrae WebSocket añadiendo capacidades como fallback automático y reconexión."),

    h2("4.7 Escaneo de QR en el Navegador"),
    p("El escaneo de códigos QR en el navegador se basa en dos APIs estándar: WebRTC (World Wide Web Consortium, 2023) para acceso a la cámara, y Canvas para procesamiento de imágenes. Los códigos QR siguen el estándar ISO/IEC 18004 (International Organization for Standardization, 2015). La librería html5-qrcode (mebjas, 2023) encapsula esta complejidad."),

    h2("4.8 Progressive Web Apps"),
    p("Las Progressive Web Apps (PWA) fueron definidas originalmente por Russell (2015) como aplicaciones web que combinan lo mejor de la web y las aplicaciones nativas. El sistema implementa el manifiesto W3C (Cáceres et al., 2026) para permitir la instalación en dispositivos móviles. La accesibilidad sigue las directrices WCAG 2.1 (Kirkpatrick et al., 2018)."),

    h2("4.9 Seguridad"),
    p("La seguridad del sistema sigue las recomendaciones de OWASP (OWASP Foundation, 2021), incluyendo validación de entrada en cada endpoint, hash de contraseñas con bcrypt, y control de acceso basado en roles. La autenticación stateless con JWT elimina la necesidad de mantener sesiones en el servidor."),

    h2("4.10 Gestión del Proyecto"),
    p("El desarrollo del sistema siguió principios de gestión de proyectos del PMBOK (Project Management Institute, 2021), adaptando las prácticas al contexto de un equipo de desarrollo reducido."),
  ];
}

// ============================================================
// CAPÍTULO 5: METODOLOGÍA
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: Metodología de Desarrollo"),
    h2("5.1 Enfoque Metodológico"),
    p("El desarrollo del sistema siguió una metodología híbrida que combina elementos del Desarrollo Ágil de Software con prácticas del Desarrollo Guiado por Pruebas aplicadas selectivamente. No se adoptó un framework ágil formal como Scrum o Kanban debido al tamaño reducido del equipo, pero se aplicaron principios ágiles como desarrollo iterativo, entregas incrementales, y retroalimentación continua."),

    h2("5.2 Fases del Desarrollo"),
    p("El proceso se dividió en cinco fases: análisis de requerimientos, diseño técnico, implementación iterativa, pruebas y validación, y documentación. Cada fase produjo artefactos verificables que sirvieron de input para la siguiente."),

    h2("5.3 Herramientas Utilizadas"),
    tableTitle("Tabla 9. Herramientas utilizadas durante el desarrollo"),
    threeLineTable(
      ["Categoría", "Herramienta", "Propósito"],
      [
        ["Framework", "Next.js 16 (Vercel, 2025)", "Desarrollo full-stack"],
        ["Lenguaje", "TypeScript (Microsoft, 2025)", "Tipado estático"],
        ["ORM", "Prisma ORM (Prisma, 2025)", "Acceso type-safe a datos"],
        ["Base de datos", "SQLite (SQLite Consortium, 2026)", "Almacenamiento embebido"],
        ["Autenticación", "JWT (Jones et al., 2015)", "Tokens stateless"],
        ["Hash", "bcrypt (Provos & Mazières, 1999)", "Hash de contraseñas"],
        ["Tiempo real", "Socket.io (Socket.IO, 2025)", "WebSocket bidireccional"],
        ["QR", "html5-qrcode (mebjas, 2023)", "Escaneo en navegador"],
        ["Estilos", "Tailwind CSS (Tailwind Labs, 2026)", "CSS utility-first"],
        ["Exportación", "exceljs (exceljs, 2023)", "Generación de Excel"],
        ["Exportación", "docx (Miu, 2026)", "Generación de Word"],
        ["Runtime", "Node.js (OpenJS Foundation, 2026)", "Entorno de ejecución"],
      ],
      [22, 30, 48]
    ),
  ];
}

module.exports = {
  buildCapitulo3, buildCapitulo4, buildCapitulo5,
};
