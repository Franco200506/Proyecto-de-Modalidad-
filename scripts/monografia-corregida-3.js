/**
 * monografia-corregida-3.js — Capítulos 6-9 + Referencias APA + Figuras/Tablas
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs/compressed";
const SHOTS = "/home/z/my-project/download/imgs/compressed";

// ============================================================
// CAPÍTULO 6: ANÁLISIS Y DISEÑO
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Análisis y Diseño del Sistema"),
    p("Este capítulo documenta el análisis funcional y el diseño técnico del sistema, incluyendo la arquitectura, el modelo de datos, los endpoints de la API, y los flujos principales."),
    h2("6.1 Arquitectura del Sistema"),
    p("El sistema sigue una arquitectura en capas organizada verticalmente. La Figura 1 ilustra la disposición general."),
    imageParagraph(`${IMGS}/diagrama_arquitectura.jpg`, 450),
    caption("Figura 1. Arquitectura del sistema en cuatro capas: Cliente, API, Datos y WebSocket."),
    h2("6.2 Modelo de Datos"),
    imageParagraph(`${IMGS}/diagrama_er.jpg`, 450),
    caption("Figura 2. Diagrama Entidad-Relación de la base de datos."),
    h2("6.3 Endpoints de la API REST"),
    p("La API sigue los principios REST descritos por Fielding (2000). La Tabla 6 resume los endpoints disponibles."),
    tableTitle("Tabla 6. Endpoints de la API REST del sistema"),
    threeLineTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/auth", "Público", "Autentica usuario y devuelve JWT"],
        ["POST", "/api/auth-estudiante", "Público", "Login estudiante con carnet+PIN"],
        ["GET", "/api/estudiantes", "Cualquiera", "Lista estudiantes"],
        ["POST", "/api/estudiantes", "Admin", "Crea estudiante"],
        ["POST", "/api/asistencias/registrar", "Cualquiera", "Registra entrada/salida"],
        ["GET", "/api/horario", "Cualquiera", "Obtiene configuración activa"],
        ["PUT", "/api/horario", "Admin", "Actualiza horario"],
      ],
      [10, 36, 18, 36]
    ),
    h2("6.4 Flujo de Registro por QR"),
    imageParagraph(`${IMGS}/diagrama_flujo_qr.jpg`, 450),
    caption("Figura 3. Flujo de registro de asistencia por código QR."),
    h2("6.5 Roles y Permisos"),
    imageParagraph(`${IMGS}/diagrama_roles.jpg`, 450),
    caption("Figura 4. Diagrama de roles y permisos del sistema."),
    h2("6.6 Casos de Uso"),
    imageParagraph(`${IMGS}/diagrama_casos_uso.jpg`, 450),
    caption("Figura 9. Diagrama de casos de uso del sistema."),
    h2("6.7 Flujo de la Base de Datos"),
    imageParagraph(`${IMGS}/diagrama_flujo_bd.jpg`, 450),
    caption("Figura 10. Diagrama de flujo de la base de datos."),
  ];
}

// ============================================================
// CAPÍTULO 7: IMPLEMENTACIÓN
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: Implementación"),
    h2("7.1 Función evaluarPuntualidad()"),
    p("La función central del sistema de puntualidad utiliza la API de internacionalización de ECMAScript (Ecma International, 2017) para interpretar la zona horaria America/Guatemala de forma robusta, independientemente de la zona horaria del proceso servidor."),
    h2("7.2 Bug de Zona Horaria"),
    p("Durante las pruebas se detectó un problema crítico: el servidor Node.js operaba en UTC, causando que setHours() interpretara la hora en UTC en lugar de hora local de Guatemala. La solución se aplicó en tres niveles: reescritura de evaluarPuntualidad() usando Intl.DateTimeFormat, configuración de process.env.TZ, y reparación de 120 registros históricos."),
    h2("7.3 PWA y Rol Estudiante"),
    p("El sistema fue convertido en Progressive Web App (Russell, 2015) mediante la implementación de un manifiesto W3C (Cáceres et al., 2026) con iconos en múltiples tamaños. Se agregó un rol estudiante con autenticación por carnet y PIN, y un portal móvil con carnet digital e historial de asistencia en tiempo real."),
  ];
}

// ============================================================
// CAPÍTULO 8: PRUEBAS Y RESULTADOS
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: Pruebas y Resultados"),
    h2("8.1 Casos de Prueba de Puntualidad"),
    tableTitle("Tabla 8. Casos de prueba de evaluación de puntualidad"),
    threeLineTable(
      ["#", "Hora del registro", "Esperado", "Obtenido", "Estado"],
      [
        ["1", "21:43 (actual)", "tardia", "tardia", "PASS"],
        ["2", "19:15 (límite)", "puntual", "puntual", "PASS"],
        ["3", "19:16 (+1 min)", "tardia", "tardia", "PASS"],
        ["4", "19:14 (-1 min)", "puntual", "puntual", "PASS"],
      ],
      [6, 36, 18, 18, 22]
    ),
    h2("8.2 Capturas del Sistema"),
    imageParagraph(`${SHOTS}/album_04_dashboard.jpg`, 450),
    caption("Figura 5. Dashboard del administrador con KPIs en tiempo real."),
    imageParagraph(`${SHOTS}/guardia_01_lector_qr.jpg`, 450),
    caption("Figura 6. Vista del Lector QR del guardia con cámara activa."),
    imageParagraph(`${SHOTS}/album_05_estudiantes_lista.jpg`, 450),
    caption("Figura 7. Módulo de gestión de estudiantes."),
    imageParagraph(`${SHOTS}/album_13_horario.jpg`, 450),
    caption("Figura 8. Configuración de horario con selector AM/PM."),
  ];
}

// ============================================================
// CAPÍTULO 9: CONCLUSIONES
// ============================================================
function buildCapitulo9() {
  return [
    h1("Capítulo 9: Conclusiones y Recomendaciones"),
    h2("9.1 Cumplimiento de Objetivos"),
    p("El objetivo general del proyecto se cumplió en su totalidad. El sistema quedó funcionalmente completo y operativo, con todas las funcionalidades planificadas implementadas: escaneo QR, registro manual, dashboard en tiempo real, configuración de horario, generación de credenciales, exportación de reportes, y portal móvil para estudiantes."),
    h2("9.2 Lecciones Aprendidas"),
    p("El bug de zona horaria fue la lección más importante. Node.js, al correr en servidores cloud, frecuentemente opera en UTC. Cualquier cálculo de fechas con significado geográfico debe manejar la zona horaria explícitamente mediante Intl.DateTimeFormat (Ecma International, 2017)."),
    h2("9.3 Recomendaciones para Producción"),
    p("Se recomienda migrar a PostgreSQL si el sistema se expande, implementar pruebas automatizadas con frameworks como Jest o Playwright, configurar un pipeline de CI/CD, y establecer backups automáticos periódicos."),
    h2("9.4 Bugs Corregidos"),
    tableTitle("Tabla 10. Bugs corregidos durante el desarrollo"),
    threeLineTable(
      ["Bug", "Causa", "Solución"],
      [
        ["Puntualidad incorrecta", "Zona horaria UTC vs Guatemala", "Intl.DateTimeFormat con timeZone explícito"],
        ["Logo deformado en PWA", "resize() sin mantener proporción", "Función con aspect ratio preservado"],
        ["Scroll bloqueado en móvil", "overflow:hidden en body", "Layout con position:fixed + overflowY:auto"],
        ["flexShrink error en React", "Props en iconos Lucide", "Mover a style={{ flexShrink: 0 }}"],
      ],
      [22, 38, 40]
    ),
  ];
}

// ============================================================
// REFERENCIAS (APA 7ma, orden alfabético)
// ============================================================
function buildReferencias() {
  const refs = [
    "Cáceres, M., Christiansen, K., Giuca, M., Gustafson, A., Murphy, D., & Kostiainen, A. (2026). Web application manifest. W3C. https://www.w3.org/TR/appmanifest",
    "Ecma International. (2017). Standard ECMA-402: ECMAScript Internationalization API Specification (4th ed.). https://ecma-international.org/publications-and-standards/standards/ecma-402/",
    "exceljs. (2023). exceljs (Version 4.4.0) [Software library]. GitHub. https://github.com/exceljs/exceljs",
    "Fielding, R. T. (2000). Architectural styles and the design of network-based software architectures [Doctoral dissertation, University of California, Irvine]. https://www.ics.uci.edu/~fielding/pubs/dissertation/top.htm",
    "Fette, I., & Melnikov, A. (2011). The WebSocket protocol (RFC 6455). Internet Engineering Task Force. https://www.rfc-editor.org/info/rfc6455",
    "Google. (2026). Progressive web apps. web.dev. https://web.dev/explore/progressive-web-apps",
    "Hipp, D. R. (2020). Architecture of SQLite. SQLite Documentation. https://www.sqlite.org/arch.html",
    "International Organization for Standardization. (2015). ISO/IEC 18004:2015: QR Code bar code symbology specification. https://www.iso.org/standard/62021.html",
    "International Organization for Standardization. (2016). ISO/IEC 9075-1:2016: Database languages — SQL — Part 1: Framework. https://www.iso.org/standard/63555.html",
    "Jones, M., Bradley, J., & Sakimura, N. (2015). JSON Web Token (JWT) (RFC 7519). Internet Engineering Task Force. https://www.rfc-editor.org/info/rfc7519",
    "Kirkpatrick, A., O'Connor, J., Campbell, A., & Cooper, M. (2018). Web Content Accessibility Guidelines (WCAG) 2.1. W3C. https://www.w3.org/TR/WCAG21/",
    "Kornienko, D. V. (2021). The single page application architecture when developing a web service. Journal of Physics: Conference Series, 2091(1), 012065. https://doi.org/10.1088/1742-6596/2091/1/012065",
    "mebjas. (2023). html5-qrcode (Version 2.3.8) [Software library]. GitHub. https://github.com/mebjas/html5-qrcode",
    "Meta Platforms, Inc. (2026). React (Version 18) [Software library]. Meta Open Source. https://react.dev",
    "Microsoft. (2025). TypeScript (Version 5.9) [Programming language]. Microsoft Corporation. https://www.typescriptlang.org/docs/",
    "Miu, D. (2026). docx (Version 9.7.1) [Software library]. GitHub. https://github.com/dolanmiu/docx",
    "OpenJS Foundation. (2026). Node.js documentation (Version 22 LTS). OpenJS Foundation. https://nodejs.org/en/docs",
    "OWASP Foundation. (2021). OWASP Top 10:2021 — The ten most critical web application security risks. https://owasp.org/Top10/2021/",
    "Prisma. (2025). Prisma ORM (Version 6) [Computer software]. Prisma Data, Inc. https://www.prisma.io/docs/",
    "Project Management Institute. (2021). A guide to the project management body of knowledge (PMBOK guide) (7th ed.). PMI. https://www.pmi.org/standards/pmbok",
    "Provos, N., & Mazières, D. (1999). A future-adaptable password scheme. Proceedings of the FREENIX Track: 1999 USENIX Annual Technical Conference, 81–91. https://www.usenix.org/legacy/events/usenix99/provos/provos_html/",
    "Russell, A. (2015, June 15). Progressive web apps: Escaping tabs without losing our soul [Blog post]. Infrequently Noted. https://infrequently.org/2015/06/progressive-apps-escaping-tabs-without-losing-our-soul/",
    "Socket.IO. (2025). Socket.IO (Version 4.8.3) [Software library]. https://socket.io/docs/v4",
    "SQLite Consortium. (2026). SQLite (Version 3.53.4) [Database engine]. https://sqlite.org",
    "Tailwind Labs. (2026). Tailwind CSS (Version 4.3) [CSS framework]. Tailwind Labs Inc. https://tailwindcss.com",
    "Vercel. (2025). Next.js (Version 16) [Computer software]. Vercel Inc. https://nextjs.org/docs",
    "World Wide Web Consortium. (2023). WebRTC 1.0: Real-Time Communication Between Browsers. W3C. https://www.w3.org/TR/webrtc/",
  ];

  const result = [h1("Referencias")];
  result.push(p("Las siguientes referencias siguen el formato APA 7ma edición, organizadas en orden alfabético por apellido del primer autor."));
  for (const ref of refs) {
    result.push(new (require("docx").Paragraph)({
      alignment: 3, // JUSTIFIED
      spacing: { line: 312, after: 120 },
      indent: { hanging: 480, left: 480 },
      children: [new (require("docx").TextRun)({
        text: ref, size: 24, color: "000000",
        font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
      })],
    }));
  }
  return result;
}

module.exports = {
  buildCapitulo6, buildCapitulo7, buildCapitulo8, buildCapitulo9, buildReferencias,
};
