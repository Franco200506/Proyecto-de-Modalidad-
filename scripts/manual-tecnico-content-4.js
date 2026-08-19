/**
 * manual-tecnico-content-4.js — Capítulos 9-10 (Pruebas, Lecciones) + Conclusión
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 9: PRUEBAS Y VERIFICACIÓN
// ============================================================
function buildCapitulo9() {
  return [
    h1("Capítulo 9: Pruebas y Verificación"),
    p("Este capítulo documenta las pruebas realizadas al sistema, los scripts de diagnóstico desarrollados, y los resultados obtenidos. Las pruebas se centraron en verificar el correcto funcionamiento del sistema de puntualidad tras el fix de zona horaria, y en validar el flujo completo de registro de asistencia end-to-end."),

    h2("9.1 Estrategia de Pruebas"),
    p("Se combinaron tres niveles de pruebas. Pruebas unitarias informales sobre funciones críticas (evaluarPuntualidad, hashPassword, signToken). Pruebas de integración sobre cada endpoint con curl. Pruebas end-to-end con scripts de Node que simulan peticiones HTTP reales con JWT válido."),

    h2("9.2 Scripts de Diagnóstico"),
    p("Se desarrollaron tres scripts TypeScript ejecutables con tsx (sin compilación previa) que fueron fundamentales para el diagnóstico y resolución del bug de zona horaria."),

    h3("9.2.1 check-db.ts — Diagnóstico"),
    p("Conecta a la BD, muestra la configuración de HorarioConfig activa, los últimos 15 registros con su hora local y puntualidad, y ejecuta evaluarPuntualidad() con la hora actual. Prueba casos borde: en el límite exacto, 1 minuto antes, 1 minuto después."),

    h3("9.2.2 fix-puntualidad.ts — Reparación Masiva"),
    p("Recorre todos los registros de tipo 'entrada' exitosos, recalcula su puntualidad con la función corregida, y actualiza los que no coinciden. Resultados: 529 registros revisados, 120 corregidos, 409 ya correctos."),

    h3("9.2.3 test-endpoint.ts — Prueba End-to-End"),
    p("Simula una llamada HTTP real al endpoint POST /api/asistencias/registrar: genera un token JWT válido, envía la petición al servidor, y verifica que la respuesta incluya el campo puntualidad con el valor esperado."),

    h2("9.3 Casos de Prueba del Sistema de Puntualidad"),
    p("Se ejecutaron casos específicos para verificar el comportamiento de evaluarPuntualidad() con la configuración hora_entrada='19:00', tolerancia_min=15 (límite 19:15)."),
    tableTitle("Tabla 9.1. Casos de prueba de evaluarPuntualidad()"),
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

    h2("9.4 Verificación del Flujo Estudiante"),
    p("Tras implementar el rol estudiante, se verificó el flujo completo end-to-end: configuración de PIN desde el admin, login del estudiante con carnet+PIN, visualización del carnet digital, y actualización en tiempo real del historial cuando un guardia registra una asistencia."),
    ...codeBlock(
`// Flujo verificado:
1. PUT /api/estudiantes/1/pin con {pin:"5678"} → 200 OK
2. POST /api/auth-estudiante con {carnet:"EST-2026-0001", pin:"5678"} → 200 + JWT
3. GET /api/estudiante/carnet con token estudiante → datos + qr_data
4. POST /api/asistencias/registrar con token guardia → 201 Created + WebSocket emit
5. GET /api/estudiante/mi-asistencia → nuevo registro aparece automáticamente

Resultado: el estudiante ve la actualización en su móvil sin refrescar.`,
      "Verificación del flujo estudiante end-to-end"
    ),
  ];
}

// ============================================================
// CAPÍTULO 10: LECCIONES APRENDIDAS
// ============================================================
function buildCapitulo10() {
  return [
    h1("Capítulo 10: Lecciones Aprendidas y Recomendaciones"),
    p("Este capítulo final sintetiza las lecciones técnicas aprendidas durante el desarrollo del sistema, las correcciones de bugs realizadas, y las recomendaciones para futuras evoluciones del proyecto."),

    h2("10.1 Lecciones Técnicas"),

    h3("10.1.1 Manejo Explícito de Zonas Horarias"),
    p("El bug de zona horaria fue la lección más importante. Node.js, al correr en servidores cloud, frecuentemente opera en UTC por defecto. Cualquier cálculo de fechas con significado geográfico (horarios, puntualidad) debe manejar la zona horaria explícitamente mediante Intl.DateTimeFormat con timeZone especificado, o calculando timestamps UTC puros. La regla práctica: si el código hace new Date() y luego setHours(), probablemente haya un bug latente."),

    h3("10.1.2 Prisma + SQLite: Combinación Subestimada"),
    p("SQLite es frecuentemente descartado para aplicaciones serias por considerarse simple. La realidad es que para volúmenes hasta cientos de miles de registros, SQLite con WAL tiene rendimiento comparable a PostgreSQL, con la enorme ventaja operativa de ser un único archivo. Prisma permite migrar a PostgreSQL cambiando una sola línea en schema.prisma."),

    h3("10.1.3 WebSocket Separado del Proceso Principal"),
    p("La separación del servidor Socket.io (puerto 3003) del proceso Next.js (puerto 3000) resultó ser una arquitectura sólida. Permite escalarlos independientemente en el futuro y evita acoplar la lógica de la API con la de tiempo real."),

    h3("10.1.4 PWA con Iconos Maskable"),
    p("La generación de iconos PWA requiere dos variantes: 'any' (con fondo propio) y 'maskable' (con fondo completo para adaptive icons de Android). Además, es crítico mantener la proporción del logo original: usar resize() directo deforma imágenes verticales (como un escudo) al forzarlas a un cuadrado. La función resize_logo_keep_aspect() resuelve esto calculando el aspect ratio y redimensionando proporcionalmente."),

    h3("10.1.5 Layout Móvil con position:fixed"),
    p("Para que el scroll funcione en iOS Safari dentro de una PWA, el layout debe usar position:fixed en el contenedor padre con overflow:hidden, y solo el <main> debe tener overflowY:auto. Usar minHeight:100vh no limita la altura máxima, causando que el body entero intente scrollear (y como el body tiene overflow:hidden, se bloquea)."),

    h2("10.2 Correcciones de Bugs Realizadas"),
    tableTitle("Tabla 10.1. Bugs corregidos durante el desarrollo"),
    threeLineTable(
      ["Bug", "Causa", "Solución"],
      [
        ["Puntualidad incorrecta", "Zona horaria del proceso UTC vs configuración Guatemala", "Reescribir evaluarPuntualidad con Intl.DateTimeFormat + TZ=America/Guatemala en env"],
        ["Logo deformado en PWA", "resize() forzaba logo vertical a cuadrado, distorsionando", "Función resize_logo_keep_aspect() mantiene proporción"],
        ["Scroll bloqueado en móvil", "minHeight:100vh no limita altura, body overflow:hidden bloquea", "Layout con position:fixed + main overflowY:auto + overscrollBehavior:contain"],
        ["flexShrink prop error", "Props flexShrink={0} en iconos Lucide no reconocidas por React", "Mover a style={{ flexShrink: 0 }} en lugar de prop"],
        ["Hash PIN expuesto al frontend", "Endpoint devolvía el hash bcrypt en la respuesta JSON", "Filtrar pin del response, devolver pin_habilitado booleano"],
      ],
      [22, 38, 40]
    ),

    h2("10.3 Recomendaciones para Producción"),

    h3("10.3.1 Migración a PostgreSQL"),
    p("Si el sistema se expande a toda la universidad (miles de estudiantes, decenas de miles de registros por mes), se recomienda migrar a PostgreSQL. Con Prisma, la migración es straightforward: cambiar el datasource en schema.prisma y ejecutar prisma migrate."),

    h3("10.3.2 Pruebas Automatizadas"),
    p("Implementar pruebas automatizadas con Jest, Vitest o Playwright. Cobertura recomendada: pruebas unitarias para evaluarPuntualidad() y otras funciones puras; pruebas de integración para endpoints de API; pruebas end-to-end para flujos críticos (login, escaneo QR, registro manual)."),

    h3("10.3.3 CI/CD"),
    p("Implementar pipeline de CI/CD con GitHub Actions: lint, type-check, pruebas, build standalone, y despliegue automático al servidor de producción. Esto elimina el despliegue manual por SSH."),

    h3("10.3.4 Backups Automáticos"),
    p("Implementar cron job que diariamente copie el archivo custom.db a almacenamiento externo (S3, Google Drive). Mantener historial de al menos 30 días."),

    h3("10.3.5 Funcionalidades Futuras"),
    p("Para una versión 2.0, considerar: integración con sistemas académicos externos (SIGA), notificaciones automáticas por correo o SMS a estudiantes con exceso de inasistencias, aplicación móvil nativa, autenticación biométrica, y sincronización con sistemas de control físico de acceso."),

    h2("10.4 Conclusión"),
    p("El sistema demostró que es posible construir una aplicación institucional completa y funcional utilizando un stack moderno basado en Next.js, sin necesidad de infraestructura compleja. La combinación de frontend y backend en un solo proceso, junto con SQLite como base de datos embebida, hace que el sistema sea excepcionalmente fácil de desplegar y mantener."),
    p("La conversión a PWA con rol estudiante extendió significativamente el alcance del sistema: los estudiantes ahora pueden llevar su carnet digital en su móvil y consultar su historial de asistencia en tiempo real. Las correcciones de bugs (zona horaria, scroll móvil, logo deformado) ensured que la experiencia del usuario final sea profesional y confiable."),
    p("El sistema queda como una base sólida para evoluciones futuras. Las recomendaciones de producción son pasos naturales para llevarlo de un entorno de desarrollo a uno de producción institucional. La arquitectura modular basada en capas facilita estas evoluciones sin requerir reescrituras significativas."),
  ];
}

module.exports = {
  buildCapitulo9, buildCapitulo10,
};
