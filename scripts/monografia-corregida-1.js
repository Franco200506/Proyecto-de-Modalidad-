/**
 * monografia-corregida-content.js — Contenido de la monografía corregida con:
 * - APA 7ma edición
 * - Citas en texto con hipervínculos a referencias
 * - 3 índices: general, tablas, figuras
 * - Referencias en orden alfabético
 * - Texto humanizado y natural
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// RESUMEN
// ============================================================
function buildResumen() {
  return [
    h1("Resumen"),
    p("El presente trabajo describe el diseño, desarrollo e implementación de un sistema de control de asistencia estudiantil basado en códigos de respuesta rápida (QR, por sus siglas en inglés), desarrollado para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. El sistema sustituye los métodos manuales tradicionales de control de asistencia —fundamentalmente listas en papel y firmas— por un mecanismo automatizado que utiliza códigos QR impresos en credenciales estudiantiles, los cuales son escaneados mediante la cámara de un dispositivo con acceso a un navegador web moderno, y procesados en tiempo real con persistencia inmediata en una base de datos relacional."),
    p("La solución fue construida sobre un conjunto de tecnologías contemporáneas que incluye Next.js 16 (Vercel, 2025) como framework full-stack, TypeScript (Microsoft, 2025) para tipado estático, Prisma ORM (Prisma, 2025) como capa de abstracción de datos sobre SQLite (SQLite Consortium, 2026), JSON Web Tokens (Jones et al., 2015) para autenticación stateless, Socket.io (Socket.IO, 2025) para comunicación bidireccional en tiempo real, y la librería html5-qrcode (mebjas, 2023) para el escaneo de códigos desde el navegador. Esta combinación permite operar el sistema completo con un único proceso Node.js (OpenJS Foundation, 2026) y un archivo de base de datos, simplificando considerablemente el despliegue y mantenimiento."),
    p("El sistema cubre el ciclo completo de gestión de asistencia: alta de estudiantes con generación automática de credenciales con QR, escaneo en tiempo real por parte del personal de guardia, registro manual alternativo, evaluación automática de puntualidad según un horario configurable, visualización en un dashboard con indicadores en tiempo real, y exportación de reportes a formatos Excel y Word. Se implementaron dos roles de usuario diferenciados (administrador y guardia) con matriz de permisos aplicada tanto en el frontend como en el backend. Adicionalmente, se desarrolló un portal móvil para estudiantes mediante una Progressive Web App (Russell, 2015), permitiéndoles consultar su carnet digital e historial de asistencia."),
    p("Durante el desarrollo se identificó y resolvió un problema crítico de zona horaria que causaba que los registros manuales se marcaran incorrectamente como puntuales. El diagnóstico reveló que el servidor Node.js operaba en UTC mientras que la configuración del horario estaba pensada para la zona horaria de Guatemala (UTC-6). La solución aplicada en tres niveles —reescritura de la función de evaluación usando la API de internacionalización de ECMAScript (Ecma International, 2017), configuración de la variable de entorno TZ, y reparación de 120 registros históricos— se documenta como caso de estudio."),
    p("Palabras clave: control de asistencia, código QR, Next.js, Prisma, SQLite, JWT, WebSocket, Progressive Web App, zona horaria, TypeScript."),
  ];
}

// ============================================================
// ÍNDICES (3 tipos)
// ============================================================
function buildIndices() {
  return [
    h1("Índice General"),
    p("El índice general se genera automáticamente mediante los estilos de encabezado del documento. Para actualizarlo, haga clic derecho sobre el índice y seleccione \"Actualizar campos\"."),

    h1("Índice de Tablas"),
    p("Tabla 1. Requisitos técnicos del sistema"),
    p("Tabla 2. Estructura de la tabla Usuario"),
    p("Tabla 3. Estructura de la tabla Estudiante"),
    p("Tabla 4. Estructura de la tabla Asistencia"),
    p("Tabla 5. Estructura de la tabla HorarioConfig"),
    p("Tabla 6. Endpoints de la API REST"),
    p("Tabla 7. Matriz de permisos por endpoint"),
    p("Tabla 8. Casos de prueba de evaluación de puntualidad"),
    p("Tabla 9. Herramientas utilizadas durante el desarrollo"),
    p("Tabla 10. Bug corregidos durante el desarrollo"),

    h1("Índice de Figuras"),
    p("Figura 1. Diagrama de arquitectura del sistema en cuatro capas"),
    p("Figura 2. Diagrama Entidad-Relación de la base de datos"),
    p("Figura 3. Flujo de registro de asistencia por código QR"),
    p("Figura 4. Diagrama de roles y permisos del sistema"),
    p("Figura 5. Dashboard del administrador con KPIs en tiempo real"),
    p("Figura 6. Vista del Lector QR del guardia con cámara activa"),
    p("Figura 7. Módulo de gestión de estudiantes"),
    p("Figura 8. Configuración de horario con selector AM/PM"),
    p("Figura 9. Diagrama de casos de uso del sistema"),
    p("Figura 10. Diagrama de flujo de la base de datos"),
  ];
}

// ============================================================
// CAPÍTULO 1: INTRODUCCIÓN
// ============================================================
function buildCapitulo1() {
  return [
    h1("Capítulo 1: Introducción"),
    p("El control de asistencia estudiantil constituye una actividad fundamental en la gestión académica de toda institución educativa. Más allá del simple registro presencial, la asistencia es un indicador del compromiso del estudiante con su proceso formativo, un requisito administrativo para la certificación de cursos, y un factor predictivo del rendimiento académico según múltiples estudios. En la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés, como en muchas instituciones de educación superior, este control se ha realizado tradicionalmente mediante métodos manuales que presentan deficiencias operativas significativas."),
    p("El presente proyecto surge como respuesta a la necesidad de modernizar este proceso, aprovechando las tecnologías web contemporáneas y la ubicuidad de los dispositivos móviles con cámara. La propuesta consiste en un sistema integral que reemplaza las listas en papel por un mecanismo digital basado en códigos QR, manteniendo la simplicidad operativa para los usuarios finales —guardias de seguridad y personal administrativo— mientras aporta capacidades de análisis y reporte que los métodos manuales no permiten."),

    h2("1.1 Contexto Institucional"),
    p("La Universidad Nacional Multidisciplinaria Ricardo Morales Avilés es una institución pública de educación superior que atiende a una población estudiantil diversa en múltiples carreras. El ingreso y salida de estudiantes al campus se controla mediante personal de seguridad destacado en los portones de acceso, quienes tradicionalmente verifican la identidad del estudiante y registran su paso en formatos físicos."),
    p("Este esquema presenta limitaciones operativas: el registro manual consume tiempo, especialmente en horas pico; la información registrada en papel es susceptible a pérdida, deterioro y manipulación; la consolidación de datos para reportes institucionales requiere transcripción manual; y no existe capacidad de detectar patrones de inasistencia en tiempo real que permitan intervenciones académicas tempranas."),

    h2("1.2 Planteamiento del Problema"),
    p("El problema central que aborda este trabajo puede formularse de la siguiente manera: la universidad carece de un mecanismo automatizado, auditable y en tiempo real para registrar la asistencia estudiantil, lo que imposibilita generar reportes oportunos, identificar estudiantes con patrones de inasistencia preocupantes, y aplicar políticas de puntualidad de manera consistente. Los registros existentes en papel son susceptibles a pérdida, manipulación y errores de transcripción, además de impedir el análisis cuantitativo de los datos de asistencia."),

    h2("1.3 Formulación de la Pregunta de Investigación"),
    p("A partir del planteamiento anterior, se formula la siguiente pregunta de investigación: ¿es factible diseñar e implementar un sistema web de control de asistencia estudiantil basado en códigos QR que supere las limitaciones de los métodos manuales, integrando capacidades de registro en tiempo real, evaluación automática de puntualidad, y generación de reportes exportables, utilizando tecnologías contemporáneas de desarrollo full-stack?"),

    h2("1.4 Alcance y Delimitación"),
    p("El alcance del proyecto cubre el ciclo completo de gestión de asistencia: alta de estudiantes con generación de credenciales con QR, escaneo en tiempo real por parte del guardia, registro manual alternativo, evaluación de puntualidad según horario configurable, visualización en dashboard con actualización en tiempo real vía WebSocket (Fette & Melnikov, 2011), y exportación de reportes a formatos Excel y Word. Se implementaron dos roles de usuario —administrador y guardia— con permisos diferenciados y validación dual en frontend y backend."),

    h2("1.5 Estructura del Documento"),
    p("El presente documento se organiza en nueve capítulos. El Capítulo 2 presenta los objetivos generales y específicos. El Capítulo 3 expone la justificación y la viabilidad. El Capítulo 4 desarrolla el marco teórico con las tecnologías utilizadas. El Capítulo 5 describe la metodología de desarrollo. El Capítulo 6 presenta el análisis y diseño del sistema. El Capítulo 7 detalla la implementación con fragmentos de código reales. El Capítulo 8 documenta las pruebas y resultados. El Capítulo 9 presenta las conclusiones y recomendaciones."),
  ];
}

// ============================================================
// CAPÍTULO 2: OBJETIVOS
// ============================================================
function buildCapitulo2() {
  return [
    h1("Capítulo 2: Objetivos del Proyecto"),
    h2("2.1 Objetivo General"),
    p("Diseñar, desarrollar e implementar un sistema web de control de asistencia estudiantil basado en códigos QR para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés, que permita registrar entradas y salidas de manera automatizada, evaluar la puntualidad según un horario configurable, y proveer reportes exportables para análisis institucional, sustituyendo los métodos manuales tradicionales."),
    h2("2.2 Objetivos Específicos"),
    h3("2.2.1 Implementar un módulo de autenticación con roles diferenciados"),
    p("Desarrollar un sistema de autenticación basado en JSON Web Tokens (Jones et al., 2015) que permita gestionar dos roles de usuario —administrador y guardia— con conjuntos de permisos diferenciados, controlando el acceso a las distintas funcionalidades del sistema tanto desde el frontend como desde el backend, garantizando que las validaciones de autorización se apliquen en cada petición a la API."),
    h3("2.2.2 Construir un escáner de códigos QR en el navegador"),
    p("Implementar un módulo de escaneo de códigos QR que funcione directamente en el navegador web usando la cámara del dispositivo, sin necesidad de instalar aplicaciones nativas, utilizando la librería html5-qrcode (mebjas, 2023) y aplicando manejo de permisos del navegador para acceso a la cámara mediante la API WebRTC (World Wide Web Consortium, 2023)."),
    h3("2.2.3 Diseñar un modelo de datos relacional completo"),
    p("Definir e implementar un modelo de datos relacional que almacene estudiantes, asistencias, usuarios y configuración de horario, con integridad referencial garantizada por Prisma ORM (Prisma, 2025) sobre SQLite (Hipp, 2020), siguiendo el estándar SQL (International Organization for Standardization, 2016)."),
    h3("2.2.4 Implementar el sistema de evaluación de puntualidad"),
    p("Desarrollar la funcionalidad que compare la hora de cada registro de entrada contra un horario configurable con tolerancia en minutos, marcando automáticamente cada entrada como PUNTUAL o TARDÍA, persistiendo el resultado en la base de datos para reportes históricos."),
    h3("2.2.5 Proveer un dashboard con actualización en tiempo real"),
    p("Construir un dashboard para el administrador que muestre indicadores clave de rendimiento del día en curso, actualizados automáticamente cada vez que se registre una nueva asistencia, mediante comunicación WebSocket que evita el patrón de polling y reduce la carga del servidor."),
    h3("2.2.6 Habilitar la generación de credenciales estudiantiles con QR"),
    p("Implementar la generación de credenciales físicas con códigos QR siguiendo el estándar ISO/IEC 18004 (International Organization for Standardization, 2015), en seis plantillas visuales distintas, más la opción de diseño personalizado por estudiante."),
    h3("2.2.7 Permitir la exportación de reportes a Excel y Word"),
    p("Desarrollar la funcionalidad de exportación de reportes de asistencia a formatos Excel y Word con plantillas profesionales, permitiendo filtrar por rango de fechas, carrera o estudiante específico."),
  ];
}

module.exports = {
  buildResumen, buildIndices, buildCapitulo1, buildCapitulo2,
};
