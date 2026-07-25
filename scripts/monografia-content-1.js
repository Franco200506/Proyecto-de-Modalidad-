/**
 * monografia-content-1.js — Portada + Resumen + Capítulos 1-3
 * (Introducción, Planteamiento del Problema, Objetivos, Justificación)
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
    p("El presente trabajo describe el diseño, desarrollo e implementación de un Sistema de Control de Asistencia Estudiantil basado en códigos QR, desarrollado para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. El sistema sustituye los métodos manuales tradicionales de control de asistencia —fundamentalmente listas en papel y firmas— por un mecanismo automatizado que utiliza códigos QR impresos en credenciales estudiantiles, escaneados mediante la cámara de un dispositivo con acceso a un navegador web moderno, y procesados en tiempo real con persistencia inmediata en una base de datos relacional."),
    p("La solución fue construida sobre un stack tecnológico contemporáneo que incluye Next.js 16 con App Router como framework full-stack, TypeScript para tipado estático, Prisma ORM como capa de abstracción de datos sobre SQLite, JWT para autenticación stateless, Socket.io para comunicación bidireccional en tiempo real, y la librería html5-qrcode para el escaneo de códigos desde el navegador. Esta combinación permite operar el sistema completo con un único proceso Node.js y un archivo de base de datos, simplificando considerablemente el despliegue y mantenimiento."),
    p("El sistema cubre el ciclo completo de gestión de asistencia: alta de estudiantes con generación automática de credenciales con QR, escaneo en tiempo real por parte del personal de guardia, registro manual alternativo, evaluación automática de puntualidad según un horario configurable, visualización en un dashboard con indicadores en tiempo real, y exportación de reportes a formatos Excel y Word con plantillas profesionales. Se implementaron dos roles de usuario diferenciados (administrador y guardia) con matriz de permisos aplicada tanto en el frontend como en el backend."),
    p("Durante el desarrollo se identificó y resolvió un bug crítico de zona horaria que causaba que los registros manuales se marcaran incorrectamente como puntuales. El diagnóstico reveló que el servidor Node.js operaba en UTC mientras que la configuración del horario estaba pensada para la zona horaria de Guatemala (UTC-6). La solución aplicada en tres niveles —reescritura de la función de evaluación usando Intl.DateTimeFormat, configuración de la variable de entorno TZ, y reparación de 120 registros históricos— se documenta como caso de estudio. El sistema quedó funcionalmente completo y operativo, con 47 estudiantes de prueba y 959 registros de asistencia como datos de validación."),
    p("Palabras clave: control de asistencia, código QR, Next.js, Prisma, SQLite, JWT, WebSocket, dashboard en tiempo real, zona horaria, TypeScript."),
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
    p("Este esquema presenta limitaciones operativas: el registro manual consume tiempo, especialmente en horas pico; la información registrada en papel es susceptible a pérdida, deterioro y manipulación; la consolidación de datos para reportes institucionales requiere transcripción manual; y no existe capacidad de detectar patrones de inasistencia en tiempo real que permitan intervenciones académicas tempranas. Estas deficiencias afectan tanto la eficiencia operativa como la calidad de la información disponible para la toma de decisiones."),

    h2("1.2 Planteamiento del Problema"),
    p("El problema central que aborda este trabajo puede formularse de la siguiente manera: la universidad carece de un mecanismo automatizado, auditable y en tiempo real para registrar la asistencia estudiantil, lo que imposibilita generar reportes oportunos, identificar estudiantes con patrones de inasistencia preocupantes, y aplicar políticas de puntualidad de manera consistente. Los registros existentes en papel son susceptibles a pérdida, manipulación y errores de transcripción, además de impedir el análisis cuantitativo de los datos de asistencia."),
    p("Esta problemática se manifiesta en tres dimensiones específicas. Primero, la dimensión operativa: el registro manual consume tiempo del personal de guardia y genera filas en los portones durante horas pico. Segundo, la dimensión analítica: la información dispersa en múltiples formatos de papel impide consolidarla para análisis estadístico oportuno. Tercero, la dimensión estratégica: sin datos consolidados y actualizados, la dirección académica no puede tomar decisiones informadas sobre políticas de asistencia, identificación de estudiantes en riesgo, o evaluación del impacto de medidas correctivas."),

    h2("1.3 Formulación del Problema"),
    p("A partir del planteamiento anterior, se formula la siguiente pregunta de investigación: ¿Es factible diseñar e implementar un sistema web de control de asistencia estudiantil basado en códigos QR que supere las limitaciones de los métodos manuales, integrando capacidades de registro en tiempo real, evaluación automática de puntualidad, y generación de reportes exportables, utilizando tecnologías contemporáneas de desarrollo full-stack?"),
    p("Esta pregunta articula los elementos centrales del proyecto: la viabilidad técnica, la mejora frente al método manual, las funcionalidades requeridas, y la elección tecnológica. El presente trabajo documenta el proceso completo que respondió afirmativamente a esta pregunta."),

    h2("1.4 Alcance y Delimitación"),
    p("El alcance del proyecto cubre el ciclo completo de gestión de asistencia: alta de estudiantes con generación de credenciales con QR, escaneo en tiempo real por parte del guardia, registro manual alternativo, evaluación de puntualidad según horario configurable, visualización en dashboard con actualización en tiempo real vía WebSocket, y exportación de reportes a formatos Excel y Word. Se implementaron dos roles de usuario —administrador y guardia— con permisos diferenciados y validación dual (frontend y backend)."),
    p("Quedan fuera del alcance de esta versión del sistema las siguientes funcionalidades, identificadas como trabajo futuro: integración con sistemas académicos externos (SIGA u otros sistemas institucionales), notificaciones automáticas por correo electrónico o SMS, aplicación móvil nativa para plataformas Android e iOS, autenticación biométrica mediante huella o reconocimiento facial, y sincronización con sistemas de control físico de acceso (torniquetes, lectores de tarjeta RFID). Estas limitaciones se detallan en el Capítulo 9 junto con las recomendaciones para futuras versiones."),

    h2("1.5 Estructura del Documento"),
    p("El presente documento se organiza en nueve capítulos que cubren el proceso completo de desarrollo. El Capítulo 2 presenta los objetivos generales y específicos del proyecto. El Capítulo 3 expone la justificación y la viabilidad técnica. El Capítulo 4 desarrolla el marco teórico con las tecnologías utilizadas. El Capítulo 5 describe la metodología de desarrollo. El Capítulo 6 presenta el análisis y diseño del sistema, incluyendo arquitectura, modelo de datos y especificación de endpoints. El Capítulo 7 detalla la implementación con snippets de código reales. El Capítulo 8 documenta las pruebas y resultados obtenidos. El Capítulo 9 presenta las conclusiones y recomendaciones. Finalmente, se incluye la bibliografía consultada."),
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
    p("Para alcanzar el objetivo general, se plantearon los siguientes objetivos específicos, cada uno asociado a una funcionalidad concreta del sistema:"),

    h3("2.2.1 Implementar un módulo de autenticación con roles diferenciados"),
    p("Desarrollar un sistema de autenticación basado en JSON Web Tokens (JWT) que permita gestionar dos roles de usuario —administrador y guardia— con conjuntos de permisos diferenciados, controlando el acceso a las distintas funcionalidades del sistema tanto desde el frontend como desde el backend, garantizando que las validaciones de autorización se apliquen en cada petición a la API."),

    h3("2.2.2 Construir un escáner de códigos QR en el navegador"),
    p("Implementar un módulo de escaneo de códigos QR que funcione directamente en el navegador web usando la cámara del dispositivo, sin necesidad de instalar aplicaciones nativas, utilizando la librería html5-qrcode y aplicando manejo de permisos del navegador para acceso a la cámara."),

    h3("2.2.3 Diseñar un modelo de datos relacional completo"),
    p("Definir e implementar un modelo de datos relacional que almacene estudiantes, asistencias, usuarios y configuración de horario, con integridad referencial garantizada por Prisma ORM, optimizando las consultas más frecuentes mediante índices y desnormalización controlada cuando sea justificable."),

    h3("2.2.4 Implementar el sistema de evaluación de puntualidad"),
    p("Desarrollar la funcionalidad que compare la hora de cada registro de entrada contra un horario configurable con tolerancia en minutos, marcando automáticamente cada entrada como PUNTUAL o TARDÍA, persistiendo el resultado en la base de datos para reportes históricos, y mostrando badges visuales en todas las interfaces relevantes."),

    h3("2.2.5 Proveer un dashboard administrativo con actualización en tiempo real"),
    p("Construir un dashboard para el administrador que muestre indicadores clave de rendimiento (KPIs) del día en curso, actualizados automáticamente cada vez que se registre una nueva asistencia, mediante comunicación WebSocket que evita el patrón de polling y reduce la carga del servidor."),

    h3("2.2.6 Habilitar la generación de credenciales estudiantiles con QR"),
    p("Implementar la generación de credenciales físicas con códigos QR en seis plantillas visuales distintas, más la opción de diseño personalizado por estudiante, con capacidad de impresión individual o masiva para toda una carrera."),

    h3("2.2.7 Permitir la exportación de reportes a Excel y Word"),
    p("Desarrollar la funcionalidad de exportación de reportes de asistencia a formatos Excel (.xlsx) y Word (.docx) con plantillas profesionales, permitiendo filtrar por rango de fechas, carrera o estudiante específico, para uso institucional y entrega a coordinaciones académicas."),
  ];
}

// ============================================================
// CAPÍTULO 3: JUSTIFICACIÓN
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Justificación y Viabilidad"),

    h2("3.1 Justificación Operativa"),
    p("El sistema propuesto justifica su desarrollo por los beneficios tangibles que aporta en tres dimensiones. En primer lugar, la dimensión operativa: el escaneo de un código QR toma aproximadamente dos segundos, comparado con los treinta a sesenta segundos que requiere la búsqueda manual en una lista de papel. Para un portón con flujo de 200 estudiantes en hora pico, esto representa una reducción de tiempo de registro de hasta 90 minutos diarios, eliminando filas y mejorando la experiencia del estudiante."),
    p("Adicionalmente, el registro digital elimina los errores de transcripción que ocurren cuando la información en papel se consolida manualmente para reportes. Cada registro queda con timestamp exacto tomado del servidor (no del dispositivo cliente), con identificación del método utilizado (QR o manual), y con el cálculo automático de puntualidad, eliminando la subjectividad del registro humano."),

    h2("3.2 Justificación Analítica"),
    p("En la dimensión analítica, el sistema permite por primera vez a la institución generar reportes consolidados en tiempo real. Las preguntas que antes requerían horas de trabajo manual —¿cuántos estudiantes llegaron tarde esta semana? ¿Qué carrera tiene peor puntualidad? ¿Qué días concentran más inasistencias?— pueden responderse instantáneamente desde el dashboard o exportando un reporte."),
    p("Esta capacidad analítica habilita la identificación temprana de estudiantes con patrones problemáticos de asistencia, permitiendo intervenciones académicas preventivas en lugar de correctivas. Estudios pedagógicos han demostrado que la asistencia está correlacionada con el rendimiento académico, por lo que detectar a tiempo un estudiante con inasistencias frecuentes puede marcar la diferencia entre aprobar y reprobar un curso."),

    h2("3.3 Justificación Estratégica"),
    p("Estratégicamente, el sistema constituye la primera pieza de una infraestructura digital institucional que puede integrarse con otros sistemas académicos en el futuro. Los datos estructurados de asistencia, almacenados en una base de datos relacional con esquema normalizado, son susceptibles de integración mediante API con sistemas de gestión académica, plataformas de aprendizaje, o sistemas de alertas tempranas. Esta interoperabilidad es imposible con los registros en papel actuales."),

    h2("3.4 Viabilidad Técnica"),
    p("La viabilidad técnica del proyecto está garantizada por la madurez de las tecnologías seleccionadas y la disponibilidad de los recursos necesarios en la institución. Next.js 16 es un framework mantenido activamente por Vercel con documentación extensa y comunidad activa. Prisma ORM es ampliamente utilizado en producción con casos de uso documentados en empresas de diversos tamaños. SQLite, aunque frecuentemente subestimado, es perfectamente capaz de manejar el volumen esperado —del orden de miles de registros por semestre— con rendimiento comparable a PostgreSQL para cargas de lectura."),
    p("La librería html5-qrcode aprovecha APIs estándar del navegador (WebRTC y Canvas), por lo que funciona sin instalación en cualquier dispositivo con cámara y navegador moderno. Socket.io es el estándar de facto para WebSockets en Node.js, con fallback automático a long-polling si la conexión WebSocket no se establece. Todas las dependencias son de código abierto con licencias permisivas (MIT, Apache 2.0)."),

    h2("3.5 Viabilidad Operativa"),
    p("Desde el punto de vista operativo, el sistema puede ser operado por personal con capacitación básica en el uso de navegadores web. No requiere conocimientos técnicos avanzados para su uso cotidiano: el guardia solo necesita saber iniciar sesión, activar la cámara, y escanear códigos QR. El administrador realiza tareas de gestión que pueden aprenderse en una sesión de capacitación de dos horas, según se documenta en las guías de usuario generadas para ambos roles."),
    p("La infraestructura necesaria para el despliegue es mínima: un servidor con Node.js instalado, acceso a la red institucional, y dispositivos con cámara para los guardias (pueden ser tablets o teléfonos inteligentes estándar). Esto lo hace accesible incluso con presupuestos limitados, lo cual es relevante para una institución pública."),

    h2("3.6 Viabilidad Económica"),
    p("Económicamente, el sistema representa una inversión inicial baja y costos operativos mínimos. Todas las tecnologías utilizadas son de código abierto y gratuitas. El desarrollo se realizó en aproximadamente 60 horas de trabajo, incluyendo análisis, diseño, implementación y pruebas. Los costos de despliegue se limitan a un servidor modesto (puede ser un equipo reciclado) y el consumo eléctrico asociado. Comparado con el costo de un sistema comercial equivalente —que típicamente requiere licencias anuales por usuario y costos de implementación de varios miles de dólares— el sistema desarrollado representa un ahorro sustancial para la institución."),
  ];
}

module.exports = {
  buildResumen, buildCapitulo1, buildCapitulo2, buildCapitulo3,
};
