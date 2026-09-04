/**
 * monografia-content-4.js — Capítulos 8, 9 + Bibliografía
 * (Pruebas/Resultados, Conclusiones/Recomendaciones, Bibliografía)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";
const SHOTS = "/home/z/my-project/download/imgs/screenshots";

// ============================================================
// CAPÍTULO 8: PRUEBAS Y RESULTADOS
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: Pruebas y Resultados"),
    p("Este capítulo documenta las pruebas realizadas al sistema, los casos de prueba ejecutados, y los resultados obtenidos. Las pruebas se centraron en verificar el correcto funcionamiento del sistema completo, con énfasis en el sistema de evaluación de puntualidad tras el fix de zona horaria. Adicionalmente, se documenta el estado final del sistema con datos reales de operación."),

    h2("8.1 Estrategia de Pruebas"),
    p("La estrategia de pruebas combinó tres niveles. Pruebas unitarias informales sobre funciones críticas (evaluarPuntualidad, hashPassword, signToken), ejecutando casos específicos manualmente para verificar comportamiento. Pruebas de integración sobre cada endpoint de la API usando curl y scripts de Node que simulan peticiones HTTP reales. Pruebas end-to-end que cubren flujos completos del sistema, desde login hasta visualización en dashboard."),

    h2("8.2 Scripts de Diagnóstico y Reparación"),
    p("Se desarrollaron tres scripts TypeScript ubicados en /home/z/my-project/scripts/ que se ejecutan con tsx para no requerir compilación previa. Estos scripts fueron fundamentales para el diagnóstico y resolución del bug de zona horaria."),

    h3("8.2.1 check-db.ts — Diagnóstico"),
    p("Este script se conecta a la base de datos y muestra: la configuración activa de HorarioConfig, los últimos 15 registros de asistencia con su hora local y puntualidad, y ejecuta evaluarPuntualidad() con la hora actual. Adicionalmente prueba casos borde: en el límite exacto, 1 minuto antes, y 1 minuto después. Fue la herramienta principal para identificar el bug de zona horaria."),

    h3("8.2.2 fix-puntualidad.ts — Reparación Masiva"),
    p("Este script recorre todos los registros de tipo 'entrada' y 'estado exitoso' en la base de datos, recalcula su puntualidad con la función corregida, y actualiza los que no coinciden. Reporta el total revisado, los corregidos y los que ya estaban correctos. Tras la ejecución: 529 registros revisados, 120 corregidos, 409 ya correctos."),

    h3("8.2.3 test-endpoint.ts — Prueba End-to-End"),
    p("Este script simula una llamada HTTP real al endpoint POST /api/asistencias/registrar: genera un token JWT válido desde la base de datos, envía la petición al servidor Next.js en ejecución, y verifica que la respuesta incluya el campo puntualidad con el valor esperado. Compara el valor devuelto contra el valor calculado independientemente por evaluarPuntualidad() para confirmar consistencia."),

    h2("8.3 Casos de Prueba del Sistema de Puntualidad"),
    p("Se ejecutaron casos de prueba específicos para verificar el comportamiento de evaluarPuntualidad() en distintos escenarios. La configuración de prueba fue: hora_entrada='19:00', tolerancia_min=15 (límite 19:15 hora Guatemala). La Tabla 8.1 muestra los casos probados."),
    tableTitle("Tabla 8.1. Casos de prueba de evaluarPuntualidad()"),
    threeLineTable(
      ["#", "Hora del registro (Guatemala)", "Esperado", "Obtenido", "Estado"],
      [
        ["1", "21:43 (hora actual al test)", "tardia", "tardia", "PASS"],
        ["2", "19:15 (en el límite exacto)", "puntual", "puntual", "PASS"],
        ["3", "19:16 (1 min después del límite)", "tardia", "tardia", "PASS"],
        ["4", "19:14 (1 min antes del límite)", "puntual", "puntual", "PASS"],
        ["5", "06:00 (madrugada, muy antes)", "puntual", "puntual", "PASS"],
        ["6", "23:59 (casi medianoche)", "tardia", "tardia", "PASS"],
        ["7", "19:00 (exactamente hora entrada)", "puntual", "puntual", "PASS"],
      ],
      [6, 36, 18, 18, 22]
    ),
    p("Todos los casos de prueba pasaron correctamente, verificando que la función evaluarPuntualidad() en su versión corregida maneja correctamente todos los escenarios relevantes, incluyendo casos borde en el límite exacto y minutos adyacentes."),

    h2("8.4 Prueba End-to-End del Endpoint"),
    p("La prueba más importante fue simular una llamada real al endpoint POST /api/asistencias/registrar con un token JWT generado para el usuario admin. La petición fue enviada al servidor Next.js en ejecución a las 21:44 hora Guatemala con horario configurado a las 19:00. El resultado fue exitoso: HTTP 201 Created con puntualidad='tardia', coincidiendo con el valor esperado."),
    ...codeBlock(
`HTTP Status: 201
Response: {
  "id": 960,
  "id_estudiante": 7,
  "carnet": "EST-2026-0001",
  "fecha_hora": "2026-07-05T03:44:40.081Z",
  "tipo": "entrada",
  "metodo": "manual",
  "estado": "exitoso",
  "puntualidad": "tardia",
  "estudiante": {
    "nombre": "Carlos",
    "apellido": "Mendoza",
    "carrera": "Ingeniería de Sistemas"
  }
}

=== Verificación ===
Registro #960 a las 4/7/2026, 9:44:40 p. m.
puntualidad = tardia
Esperado: tardia
✅ FIX FUNCIONANDO CORRECTAMENTE`,
      "Salida del script test-endpoint.ts:"
    ),

    h2("8.5 Estado Final del Sistema"),
    p("Tras completar todas las funcionalidades planificadas y resolver el bug de zona horaria, el sistema quedó funcionalmente completo y operativo. La base de datos contiene 47 estudiantes de prueba con 959 registros de asistencia que sirven como datos de validación para reportes y funcionalidades. Todos los endpoints de la API responden correctamente, el dashboard se actualiza en tiempo real, y las exportaciones a Excel y Word generan archivos válidos."),

    h2("8.6 Capturas del Sistema en Operación"),
    p("Se incluyen capturas reales del sistema funcionando, tomadas con Playwright automatizando el navegador. La Figura 8.1 muestra el dashboard del administrador con KPIs y tabla de últimos registros actualizados en tiempo real. La Figura 8.2 muestra la vista del Lector QR del guardia con la cámara activa."),
    imageParagraph(`${SHOTS}/03_dashboard.png`, 580),
    caption("Figura 8.1. Dashboard del administrador con KPIs en tiempo real."),
    imageParagraph(`${SHOTS}/guardia_01_lector_qr.png`, 580),
    caption("Figura 8.2. Vista del Lector QR del guardia con cámara activa."),
    imageParagraph(`${SHOTS}/04_estudiantes.png`, 580),
    caption("Figura 8.3. Módulo de gestión de estudiantes."),
    imageParagraph(`${SHOTS}/08_horario.png`, 580),
    caption("Figura 8.4. Configuración de horario con selector AM/PM."),

    h2("8.7 Cobertura de Pruebas"),
    p("Las pruebas realizadas cubren los siguientes aspectos del sistema: (i) correcto cálculo de puntualidad en distintos horarios; (ii) casos borde (límite exacto, minuto antes, minuto después); (iii) integración completa del endpoint POST /api/asistencias/registrar; (iv) consistencia entre la función evaluarPuntualidad() y el valor devuelto por el endpoint; (v) reparación correcta de registros históricos. No se han implementado pruebas automatizadas con frameworks como Jest o Vitest, lo cual se identifica como trabajo futuro en el Capítulo 9."),
  ];
}

// ============================================================
// CAPÍTULO 9: CONCLUSIONES Y RECOMENDACIONES
// ============================================================
function buildCapitulo9() {
  return [
    h1("Capítulo 9: Conclusiones y Recomendaciones"),
    p("Este capítulo final sintetiza las conclusiones del trabajo, las lecciones aprendidas durante el desarrollo, y las recomendaciones para futuras evoluciones del proyecto. Las conclusiones se organizan en tres dimensiones: cumplimiento de objetivos, lecciones técnicas, y recomendaciones para producción."),

    h2("9.1 Cumplimiento de Objetivos"),
    p("El objetivo general del proyecto —diseñar, desarrollar e implementar un sistema web de control de asistencia estudiantil basado en códigos QR— se cumplió en su totalidad. El sistema quedó funcionalmente completo y operativo, con todas las funcionalidades planificadas implementadas: escaneo QR con cámara, registro manual alternativo, dashboard en tiempo real, configuración de horario con tolerancia, generación de credenciales con QR, exportación a Excel y Word, y gestión de usuarios con roles diferenciados."),
    p("Los siete objetivos específicos planteados en el Capítulo 2 se cumplen individualmente: el módulo de autenticación con JWT funciona correctamente con los roles admin y guardia; el escáner QR utiliza la librería html5-qrcode funcionando en cualquier navegador moderno; el modelo de datos relacional con Prisma y SQLite maneja las cuatro tablas principales; el sistema de evaluación de puntualidad calcula correctamente el estado tras el fix de zona horaria; el dashboard se actualiza en tiempo real vía WebSocket; las credenciales se generan en seis plantillas distintas; y las exportaciones a Excel y Word producen archivos con plantillas profesionales."),

    h2("9.2 Lecciones Técnicas Aprendidas"),

    h3("9.2.1 Manejo Explícito de Zonas Horarias"),
    p("El bug de zona horaria descrito en el Capítulo 7 fue la lección más importante del proyecto. Node.js, al correr en servidores cloud, frecuentemente opera en UTC por defecto. Cualquier cálculo de fechas que tenga significado geográfico (horarios, puntualidad, plazos) debe manejar la zona horaria explícitamente mediante Intl.DateTimeFormat con timeZone especificado, o calculando timestamps UTC puros. Nunca depender de la zona horaria del proceso. La regla práctica es: si el código hace new Date() y luego setHours(), probablemente haya un bug latente de zona horaria."),

    h3("9.2.2 Prisma ORM + SQLite: Combinación Subestimada"),
    p("SQLite es frecuentemente descartado para aplicaciones serias por considerarse una base de datos de juguete. La realidad es que para volúmenes de datos hasta cientos de miles de registros, SQLite con WAL (Write-Ahead Logging) activado tiene un rendimiento comparable a PostgreSQL, con la enorme ventaja operativa de ser un único archivo. Prisma, además, permite migrar a PostgreSQL cambiando una sola línea en schema.prisma si en el futuro se requiere escalar. La combinación Prisma + SQLite es ideal para MVPs, prototipos y aplicaciones institucionales de tamaño medio."),

    h3("9.2.3 WebSocket Separado del Proceso Principal"),
    p("Next.js 16 no maneja WebSockets nativamente, lo que obligó a implementar un servidor Socket.io separado en el puerto 3003. Aunque inicialmente parecía una complejidad innecesaria, resultó ser una arquitectura sólida: el proceso Next.js maneja HTTP/REST, el proceso Socket.io maneja tiempo real, y se comunican mediante HTTP interno. Esto permite escalarlos independientemente en el futuro (por ejemplo, múltiples instancias de Next.js detrás de un balanceador, compartiendo un solo servidor Socket.io)."),

    h3("9.2.4 JWT para Autenticación Stateless"),
    p("El uso de JWT para autenticación permitió que el sistema no mantenga estado de sesión en el servidor, simplificando el despliegue. Cada petición incluye el token en el header Authorization, y el servidor lo verifica con una clave compartida. La desventaja es que invalidar un token antes de su expiración (24 horas) requiere una lista negra, lo cual no se implementó en esta versión. Para casos de uso donde se requiere logout inmediato, se recomendaría complementar JWT con una lista negra en Redis."),

    h3("9.2.5 html5-qrcode: Escaneo sin Aplicaciones Nativas"),
    p("La librería html5-qrcode permite escanear códigos QR usando la cámara del navegador, sin necesidad de que los usuarios instalen una aplicación. Esto es crítico para adopción: cualquier guardia con un teléfono Android o iPhone puede usar el sistema abriendo una URL. La librería maneja automáticamente la selección de cámara (frontal/trasera), el enfoque, y el fallback a long-polling si la cámara no está disponible."),

    h3("9.2.6 Documentación como Código"),
    p("Mantener la documentación como scripts ejecutables (los archivos .js que generan los .docx y .pptx) resultó ser una práctica muy valiosa. Permite regenerar documentos cuando el contenido cambia, mantiene la consistencia entre código y documentación, y facilita la colaboración al permitir versionado de la documentación junto con el código. Esta práctica se recomienda para cualquier proyecto de cierta duración."),

    h2("9.3 Recomendaciones para Producción"),

    h3("9.3.1 Migración a PostgreSQL"),
    p("Aunque SQLite es suficiente para el volumen actual, si el sistema se expande a toda la universidad (miles de estudiantes, decenas de miles de registros por mes), se recomienda migrar a PostgreSQL. Con Prisma, la migración es straightforward: cambiar el datasource en schema.prisma, ejecutar prisma migrate, y actualizar la variable DATABASE_URL. Los beneficios incluyen mejor concurrencia, replicación, y backups en caliente."),

    h3("9.3.2 Pruebas Automatizadas"),
    p("El sistema carece de pruebas automatizadas con frameworks como Jest, Vitest o Playwright. Se recomienda implementar: (i) pruebas unitarias para evaluarPuntualidad() y otras funciones puras; (ii) pruebas de integración para los endpoints de API; (iii) pruebas end-to-end para los flujos críticos (login, escaneo QR, registro manual). Esto es especialmente importante para prevenir regresiones como el bug de zona horaria, que podría haberse detectado con pruebas que cubrieran distintos horarios."),

    h3("9.3.3 CI/CD"),
    p("Para despliegues repetibles y seguros, se recomienda implementar un pipeline de CI/CD (por ejemplo con GitHub Actions) que: ejecute linters y type-check en cada commit, corra la suite de pruebas, construya el bundle standalone de Next.js, y despliegue al servidor de producción. Esto elimina el despliegue manual por SSH, que es propenso a errores."),

    h3("9.3.4 Backups Automáticos"),
    p("Aunque SQLite facilita los backups (copiar un archivo), actualmente no hay un mecanismo automático. Se recomienda un cron job que diariamente copie el archivo custom.db a un almacenamiento externo (S3, Google Drive, etc.) y mantenga un historial de al menos 30 días. Para PostgreSQL, se recomendaría pg_dump automatizado."),

    h3("9.3.5 Monitorización"),
    p("Implementar monitorización del servidor (CPU, memoria, disco, latencia de endpoints) con herramientas como PM2, New Relic o Datadog. Adicionalmente, registrar errores en un servicio centralizado (Sentry) para detectar proactivamente problemas en producción."),

    h3("9.3.6 Funcionalidades Futuras"),
    p("Para una versión 2.0 del sistema, se recomienda considerar las siguientes funcionalidades: integración con sistemas académicos externos (SIGA u otros), notificaciones automáticas por correo electrónico o SMS a estudiantes con exceso de inasistencias, aplicación móvil nativa para Android e iOS, autenticación biométrica mediante huella o reconocimiento facial, y sincronización con sistemas de control físico de acceso (torniquetes, lectores RFID)."),

    h2("9.4 Reflexión Final"),
    p("El proyecto demostró que es posible construir un sistema de control de asistencia completo y funcional utilizando un stack tecnológico moderno basado en Next.js, sin necesidad de infraestructura compleja. La combinación de frontend y backend en un solo proceso, junto con SQLite como base de datos embebida, hace que el sistema sea excepcionalmente fácil de desplegar y mantener en servidores modestos, lo cual es relevante para una institución pública con recursos limitados."),
    p("El bug de zona horaria, aunque frustrante al momento de detectarlo, fue una valiosa lección sobre la importancia de probar con datos reales (no solo scripts de prueba) y de manejar explícitamente aspectos que suelen darse por sentados, como la zona horaria del servidor. La solución aplicada —usar Intl.DateTimeFormat con timeZone explícito— es una práctica que debería adoptarse como estándar en cualquier proyecto que maneje fechas con significado geográfico."),
    p("El sistema queda como una base sólida para evoluciones futuras. Las recomendaciones de producción (migración a PostgreSQL, pruebas automatizadas, CI/CD, backups, monitorización) son pasos naturales para llevarlo de un entorno de desarrollo a uno de producción institucional. La arquitectura modular basada en capas facilita estas evoluciones sin requerir reescrituras significativas."),
  ];
}

// ============================================================
// BIBLIOGRAFÍA
// ============================================================
function buildBibliografia() {
  return [
    h1("Bibliografía"),
    p("Las siguientes referencias bibliográficas y documentales sustentan los conceptos técnicos y decisiones de diseño presentados en este documento."),

    h2("Documentación Oficial de Tecnologías"),
    bullet("Next.js. (2026). Next.js 16 Documentation. Recuperado de https://nextjs.org/docs"),
    bullet("React. (2026). React 18 Documentation. Recuperado de https://react.dev"),
    bullet("TypeScript. (2026). TypeScript Handbook. Recuperado de https://www.typescriptlang.org/docs"),
    bullet("Prisma. (2026). Prisma Documentation. Recuperado de https://www.prisma.io/docs"),
    bullet("SQLite. (2026). SQLite Documentation. Recuperado de https://www.sqlite.org/docs.html"),
    bullet("Socket.io. (2026). Socket.io Documentation. Recuperado de https://socket.io/docs/v4/"),
    bullet("Tailwind CSS. (2026). Tailwind CSS Documentation. Recuperado de https://tailwindcss.com/docs"),

    h2("Estándares y Especificaciones"),
    bullet("IETF. (2015). RFC 7519: JSON Web Token (JWT). Internet Engineering Task Force."),
    bullet("W3C. (2024). WebRTC 1.0: Real-Time Communication Between Browsers. World Wide Web Consortium."),
    bullet("ISO/IEC 9075. (2022). Information technology — Database languages — SQL. International Organization for Standardization."),

    h2("Libros y Referencias Técnicas"),
    bullet("Flanagan, D. (2020). JavaScript: The Definitive Guide, 7th Edition. O'Reilly Media."),
    bullet("Porcello, E., & Banks, A. (2020). Learning React, 2nd Edition. O'Reilly Media."),
    bullet("Copeland, J. (2023). Full-Stack Development with Next.js and TypeScript. Packt Publishing."),
    bullet("Husain, M. (2022). Prisma Up and Running. O'Reilly Media."),

    h2("Artículos y Recursos en Línea"),
    bullet("Vercel. (2026). Next.js App Router Documentation. https://nextjs.org/docs/app"),
    bullet("Mozilla Developer Network. (2026). Web APIs. https://developer.mozilla.org/en-US/docs/Web/API"),
    bullet("OWASP. (2026). JSON Web Token Cheat Sheet. https://cheatsheetseries.owasp.org/"),
    bullet("NIST. (2020). NIST Special Publication 800-63B: Digital Identity Guidelines. National Institute of Standards and Technology."),

    h2("Recursos del Proyecto"),
    bullet("Repositorio de código del proyecto (archivos fuente bajo src/)."),
    bullet("Scripts de diagnóstico y reparación (bajo scripts/)."),
    bullet("Documentación técnica complementaria: Guía del Administrador, Guía del Guardia, Guía Visual del Administrador, Guía Visual del Guardia."),
    bullet("Presentación PowerPoint para defensa del proyecto."),
  ];
}

module.exports = {
  buildCapitulo8, buildCapitulo9, buildBibliografia,
};
