/**
 * guia-content-3.js — Capítulos 4, 5, 6 (Horario, Reportes, Registro Manual)
 */
const H = require("./docx-helpers");
const G1 = require("./guia-content-1");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;
const { notaBox, advertenciaBox, tipBox, paso, spacer } = G1;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 4: CONFIGURACIÓN DE HORARIO
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Configuración de Horario"),
    p("La configuración del horario es una de las responsabilidades más importantes del administrador, ya que define el criterio con el cual el sistema marca automáticamente cada entrada como PUNTUAL o TARDÍA. Una configuración incorrecta puede causar que todos los registros se marquen erróneamente, afectando los reportes institucionales. Este capítulo explica cada parámetro y cómo ajustarlo correctamente."),

    h2("4.1 Cómo Acceder al Módulo"),
    p("Para acceder a la configuración de horario, haga clic en la opción \"Horario\" del menú lateral izquierdo. El sistema mostrará el formulario con la configuración actual (o la configuración por defecto si es la primera vez que se accede)."),

    h2("4.2 Parámetros Configurables"),
    p("El módulo permite configurar dos parámetros fundamentales que juntos definen el criterio de puntualidad:"),
    tableTitle("Tabla 5. Parámetros de configuración de horario"),
    threeLineTable(
      ["Parámetro", "Tipo", "Rango", "Descripción"],
      [
        ["Hora de entrada", "Hora (formato 24h)", "00:00 - 23:59", "Hora oficial en la que se espera que lleguen los estudiantes. Se captura mediante selector AM/PM."],
        ["Tolerancia (minutos)", "Entero", "0 - 120", "Minutos de gracia adicionales después de la hora de entrada. Durante este período, las entradas aún se consideran puntuales."],
      ],
      [22, 16, 16, 46]
    ),

    h2("4.3 Hora de Entrada (Selector AM/PM)"),
    p("Para facilitar la captura de la hora y evitar ambigüedades entre el formato de 12 y 24 horas, el sistema utiliza tres controles separados:"),
    bullet("Selector de hora (1-12): permite elegir la hora en formato de 12 horas."),
    bullet("Selector de minutos (00, 05, 10, 15, ..., 55): incrementos de 5 minutos para captura rápida."),
    bullet("Botones AM/PM: dos botones que alternan entre \"antes del mediodía\" (AM) y \"después del mediodía\" (PM)."),
    p("Internamente, el sistema convierte este formato a 24 horas antes de guardarlo. Por ejemplo:"),
    bullet("7:00 AM se convierte en \"07:00\"."),
    bullet("7:00 PM se convierte en \"19:00\"."),
    bullet("12:00 PM (mediodía) se convierte en \"12:00\"."),
    bullet("12:00 AM (medianoche) se convierte en \"00:00\"."),
    spacer(),
    notaBox("El sistema muestra en tiempo real tanto la hora configurada en formato 12 horas como en formato 24 horas, para que pueda verificar visualmente que la configuración es la deseada antes de guardar."),

    h2("4.4 Tolerancia en Minutos"),
    p("La tolerancia define cuántos minutos adicionales después de la hora oficial de entrada se consideran aún como puntuales. Es un número entero entre 0 (sin tolerancia, cualquier llegada después de la hora exacta es tardía) y 120 (2 horas de tolerancia, casos excepcionales)."),
    p("El valor recomendado para la mayoría de instituciones es de 10 a 15 minutos, lo que permite a los estudiantes pequeños retrasos por tráfico, transporte, o búsqueda de aula sin penalizarlos."),

    h2("4.5 Cómo Afecta al Sistema de Puntualidad"),
    p("La combinación de hora de entrada y tolerancia define una \"hora límite\" a partir de la cual toda entrada se considera tardía. La fórmula es:"),
    pNoIndent("Hora límite = Hora de entrada + Tolerancia (minutos)"),
    p("Algunos ejemplos concretos para ilustrar el funcionamiento:"),
    tableTitle("Tabla 6. Ejemplos de configuración y comportamiento"),
    threeLineTable(
      ["Configuración", "Hora límite", "Entrada a las 7:10", "Entrada a las 7:20"],
      [
        ["7:00 AM + 10 min", "7:10 AM", "PUNTUAL (en el límite)", "TARDÍA (10 min después del límite)"],
        ["7:00 AM + 15 min", "7:15 AM", "PUNTUAL (5 min antes)", "TARDÍA (5 min después del límite)"],
        ["7:00 AM + 30 min", "7:30 AM", "PUNTUAL (20 min antes)", "PUNTUAL (10 min antes del límite)"],
        ["8:00 AM + 0 min", "8:00 AM", "TARDÍA (antes de la hora oficial pero no entra)", "TARDÍA"],
        ["19:00 (7 PM) + 15 min", "19:15 (7:15 PM)", "TARDÍA (12 horas de diferencia)", "TARDÍA"],
      ],
      [22, 18, 30, 30]
    ),
    p("Note que una entrada antes de la hora oficial (por ejemplo, a las 6:50 AM con horario configurado a las 7:00 AM) se considera PUNTUAL, ya que el estudiante llegó temprano. La regla es: si el registro es anterior o igual a la hora límite, es PUNTUAL; si es posterior, es TARDÍA."),

    h2("4.6 Guardar Cambios"),
    p("Una vez ajustados los parámetros, debe guardar los cambios para que surtan efecto:"),
    ...paso(1, "Verificar la configuración", "Antes de guardar, revise cuidadosamente la hora configurada y la tolerancia. El sistema muestra un resumen visual con badges PUNTUAL y TARDÍA indicando cómo se aplicará la nueva configuración."),
    ...paso(2, "Hacer clic en \"Guardar Configuración\"", "El botón de guardado se encuentra en la parte inferior del formulario. Al hacer clic, el sistema enviará la nueva configuración al servidor."),
    ...paso(3, "Verificar mensaje de éxito", "Si la configuración es válida, verá un mensaje verde: \"Configuración guardada correctamente\". La nueva configuración se aplicará inmediatamente a todos los registros nuevos."),
    ...paso(4, "Confirmar en el dashboard", "Para verificar que el cambio está activo, observe el dashboard: los próximos registros de entrada se evaluarán con la nueva configuración."),
    spacer(),
    notaBox("Los cambios en la configuración solo afectan a los registros NUEVOS. Los registros históricos conservan el valor de puntualidad que se calculó al momento de su creación. Esto es intencional: si cambia el horario a mitad del semestre, los reportes del pasado seguirán reflejando la política de puntualidad que estaba vigente en ese momento."),

    h2("4.7 Errores Comunes al Configurar"),
    p("A continuación se listan los errores más frecuentes al configurar el horario y cómo evitarlos:"),
    h3("4.7.1 Configurar AM en lugar de PM (o viceversa)"),
    p("Es el error más común. Si configura 7:00 AM pensando en una clase vespertina, todas las entradas de la tarde se marcarán como TARDÍA (porque 19:00 > 07:15). Solución: siempre verifique el badge AM/PM antes de guardar, y confirme la hora en formato 24h que muestra el sistema."),
    h3("4.7.2 Tolerancia excesiva"),
    p("Configurar tolerancias muy altas (más de 30 minutos) hace que el sistema sea permisivo en exceso y pierde su propósito de control de puntualidad. Recomendación: mantenga la tolerancia entre 5 y 20 minutos según la política institucional."),
    h3("4.7.3 Olvidar guardar los cambios"),
    p("Si cambia los selectores pero no hace clic en \"Guardar\", los cambios se perderán al refrescar la página o cerrar sesión. Siempre presione el botón de guardado y verifique el mensaje de éxito antes de salir del módulo."),
    h3("4.7.4 Cambiar el horario sin avisar al personal"),
    p("Si cambia la configuración de horario a mitad de la jornada, los registros que lleguen después del cambio se evaluarán con la nueva configuración, lo que puede causar confusión. Recomendación: los cambios de horario deben hacerse al inicio del día o coordinarse con el personal de guardia para evitar inconsistencias en los reportes del día."),
  ];
}

// ============================================================
// CAPÍTULO 5: REPORTES Y EXPORTACIÓN
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: Reportes y Exportación"),
    p("El módulo de reportes permite generar informes detallados de asistencia para análisis institucional, auditorías, o envío a coordinaciones académicas. Los reportes pueden visualizarse en pantalla o exportarse a formato Excel (.xlsx) y Word (.docx) con plantillas profesionales. Este capítulo explica cómo utilizar cada opción."),

    h2("5.1 Cómo Acceder a Reportes"),
    p("Haga clic en la opción \"Reportes\" del menú lateral izquierdo. Se mostrará la pantalla de reportes con los filtros disponibles y una vista previa de los datos en formato tabla."),

    h2("5.2 Tipos de Reporte Disponibles"),
    p("El sistema ofrece tres tipos principales de reporte, según el alcance requerido:"),
    tableTitle("Tabla 7. Tipos de reporte disponibles"),
    threeLineTable(
      ["Tipo", "Alcance", "Casos de uso"],
      [
        ["General", "Todos los estudiantes en un rango de fechas", "Reportes mensuales institucionales, auditorías"],
        ["Por estudiante", "Historial completo de un estudiante específico", "Seguimiento individual, citaciones, justificaciones"],
        ["Por carrera", "Filtrado por una carrera específica", "Reportes por coordinación de carrera"],
      ],
      [20, 40, 40]
    ),

    h2("5.3 Filtros Disponibles"),
    p("Antes de generar un reporte, debe aplicar los filtros que delimitarán la información mostrada. Los filtros disponibles son:"),
    bullet("Fecha inicio: fecha a partir de la cual se incluyen registros (formato DD/MM/AAAA)."),
    bullet("Fecha fin: fecha hasta la cual se incluyen registros (formato DD/MM/AAAA). Inclusive."),
    bullet("Carrera: filtro opcional para mostrar solo registros de estudiantes de una carrera específica."),
    bullet("Estado del estudiante: filtro opcional para mostrar solo activos, inactivos, o suspendidos."),
    bullet("Tipo de registro: entrada, salida, o ambos (por defecto)."),
    bullet("Puntualidad: puntual, tardía, o ambas (por defecto)."),

    h2("5.4 Proceso de Generación"),
    p("El siguiente diagrama ilustra el proceso completo de generación y exportación de un reporte:"),
    imageParagraph(`${IMGS}/guia_exportacion.png`, 480),
    caption("Figura 4. Proceso de generación y exportación de reportes."),

    h3("5.4.1 Ver Reporte en Pantalla"),
    ...paso(1, "Acceder al módulo de Reportes", "Desde el menú lateral, haga clic en \"Reportes\"."),
    ...paso(2, "Seleccionar tipo de reporte", "Elija entre General, Por estudiante, o Por carrera según sus necesidades."),
    ...paso(3, "Definir rango de fechas", "Especifique la fecha de inicio y la fecha de fin. Puede usar el selector de fecha del navegador o escribir directamente en formato DD/MM/AAAA."),
    ...paso(4, "Aplicar filtros adicionales (opcional)", "Si lo desea, filtre por carrera, estado, tipo, o puntualidad."),
    ...paso(5, "Hacer clic en \"Generar\"", "El sistema procesará la consulta y mostrará los resultados en una tabla en la parte inferior de la pantalla."),
    ...paso(6, "Revisar los resultados", "Verifique que la tabla contiene datos. Si está vacía, revise los filtros y el rango de fechas (especialmente que la fecha inicio sea anterior a la fecha fin)."),
    spacer(),
    advertenciaBox("Si el reporte sale vacío, no asuma inmediatamente que es un error del sistema. Las causas más comunes son: (1) rango de fechas incorrecto (fecha inicio después de fecha fin), (2) filtros muy restrictivos, (3) no hay registros en el período seleccionado. Ajuste los filtros y reintente antes de contactar a soporte."),

    h2("5.5 Exportar a Excel (.xlsx)"),
    p("La exportación a Excel genera un archivo con formato profesional, columnas encabezadas, estilos, y todos los datos del reporte visible en pantalla. Para exportar:"),
    ...paso(1, "Generar el reporte en pantalla", "Siga los pasos de la sección 5.4.1 para generar y verificar el reporte que desea exportar."),
    ...paso(2, "Localizar el botón de exportación", "Encima de la tabla de resultados, encontrará los botones de exportación: \"Exportar a Excel\" y \"Exportar a Word\"."),
    ...paso(3, "Hacer clic en \"Exportar a Excel\"", "El sistema generará el archivo .xlsx en el servidor y lo enviará a su navegador como descarga."),
    ...paso(4, "Guardar el archivo", "Su navegador le preguntará si desea guardar o abrir el archivo. Se recomienda guardarlo en una ubicación conocida para facilitar su posterior uso."),
    ...paso(5, "Abrir el archivo", "Localice el archivo descargado y ábralo con Microsoft Excel, LibreOffice Calc, o Google Sheets. Verifique que todos los datos estén presentes y bien formateados."),
    spacer(),
    notaBox("El archivo Excel exportado incluye: una fila de encabezado con los nombres de columna (congelada para facilitar el scroll), formato de celdas adecuado (fechas como fecha, horas como hora), badges visuales de puntualidad (celdas coloreadas), y una fila de totales al final con el resumen (entradas, puntuales, tardías)."),

    h2("5.6 Exportar a Word (.docx)"),
    p("La exportación a Word genera un documento con un formato más formal, apropiado para compartir con autoridades académicas o incluir en expedientes institucionales. El proceso es similar al de Excel:"),
    ...paso(1, "Generar el reporte en pantalla", "Siga los pasos de la sección 5.4.1."),
    ...paso(2, "Hacer clic en \"Exportar a Word\"", "El sistema generará un archivo .docx y lo enviará como descarga."),
    ...paso(3, "Guardar y abrir", "Guarde el archivo y ábralo con Microsoft Word, LibreOffice Writer, o Google Docs."),
    p("El documento Word exportado incluye: un encabezado con el título del reporte y la fecha de generación, una tabla formal con todos los registros, badges de puntualidad como texto formateado, y un pie de página con el número de página."),

    h2("5.7 Estructura del Archivo Exportado"),
    p("Tanto el archivo Excel como el Word comparten la misma estructura de columnas, que corresponde a los campos de la tabla de asistencia:"),
    tableTitle("Tabla 8. Columnas del archivo exportado"),
    threeLineTable(
      ["Columna", "Tipo de dato", "Descripción"],
      [
        ["ID", "Entero", "Identificador único del registro"],
        ["Carnet", "Texto", "Carnet del estudiante"],
        ["Estudiante", "Texto", "Nombre completo (nombre + apellido)"],
        ["Carrera", "Texto", "Carrera del estudiante"],
        ["Fecha", "Fecha (DD/MM/AAAA)", "Fecha del registro"],
        ["Hora", "Hora (HH:MM:SS)", "Hora exacta del registro"],
        ["Tipo", "Texto", "\"entrada\" o \"salida\""],
        ["Método", "Texto", "\"qr\" o \"manual\""],
        ["Puntualidad", "Texto", "\"puntual\" o \"tardia\" (solo para entradas)"],
      ],
      [14, 22, 64]
    ),

    h2("5.8 Casos de Uso Típicos"),
    h3("5.8.1 Reporte Mensual Institucional"),
    p("Para generar un reporte mensual que se enviará a coordinación académica:"),
    bullet("Tipo de reporte: General"),
    bullet("Fecha inicio: primer día del mes (ej: 01/07/2026)"),
    bullet("Fecha fin: último día del mes (ej: 31/07/2026)"),
    bullet("Formato de exportación: Word (.docx) por su formalidad"),
    h3("5.8.2 Reporte por Carrera"),
    p("Para generar un reporte específico de una carrera para su coordinador:"),
    bullet("Tipo de reporte: Por carrera"),
    bullet("Carrera: seleccionar la carrera específica (ej: Ingeniería de Sistemas)"),
    bullet("Rango de fechas: según período solicitado"),
    bullet("Formato de exportación: Excel (.xlsx) por su facilidad de análisis"),
    h3("5.8.3 Reporte Individual de Estudiante"),
    p("Para generar el historial completo de un estudiante (por ejemplo, para una citación o justificación):"),
    bullet("Tipo de reporte: Por estudiante"),
    bullet("Carnet del estudiante: escribir el carnet completo (ej: EST-2026-0001)"),
    bullet("Rango de fechas: amplio (ej: desde el inicio del semestre hasta hoy)"),
    bullet("Formato de exportación: PDF (convertir desde Word) para entrega oficial"),
    spacer(),
    tipBox("Para convertir un archivo Word a PDF después de exportarlo, ábralo en Microsoft Word o LibreOffice Writer y use la opción \"Guardar como PDF\". Esto preserva el formato y es útil para entregas oficiales que no deben ser modificadas."),
  ];
}

// ============================================================
// CAPÍTULO 6: REGISTRO RÁPIDO MANUAL
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Registro Rápido Manual"),
    p("El registro rápido manual es una funcionalidad alternativa al escaneo de QR que permite registrar la asistencia de un estudiante escribiendo directamente su carnet. Está pensado para situaciones donde el QR no funciona: el estudiante olvidó su credencial, el código está dañado, la cámara del dispositivo no está disponible, o simplemente se prefiere el registro manual."),

    h2("6.1 Cuándo Usar el Registro Manual"),
    p("Aunque el escaneo QR es el método preferido por su velocidad y precisión, el registro manual es útil en los siguientes casos:"),
    bullet("El estudiante olvidó o perdió su credencial física."),
    bullet("El código QR está dañado, borroso, o ilegible."),
    bullet("La cámara del dispositivo no funciona o no está disponible."),
    bullet("Se requiere registrar una asistencia retroactiva (con la hora actual, pero justificando el registro manual)."),
    bullet("Para pruebas rápidas durante la configuración o verificación del sistema."),

    h2("6.2 Cómo Acceder"),
    p("Desde el menú lateral izquierdo, haga clic en la opción \"Registro Rápido\". Se mostrará la pantalla de registro manual con dos secciones: a la izquierda, el formulario de búsqueda y registro; a la derecha, el historial de registros manuales del día."),

    h2("6.3 Proceso de Registro Manual"),
    ...paso(1, "Escribir el carnet", "En el campo de texto \"Carnet\", escriba el carnet del estudiante (ej: EST-2026-0001). El sistema convertirá automáticamente a mayúsculas."),
    ...paso(2, "Hacer clic en \"Buscar\" o presionar Enter", "El sistema buscará el estudiante en la base de datos. Si lo encuentra, mostrará sus datos en un panel de confirmación."),
    ...paso(3, "Verificar los datos del estudiante", "Revise que los datos mostrados (nombre, apellido, carrera, estado) correspondan al estudiante que desea registrar."),
    ...paso(4, "Hacer clic en \"Registrar Entrada\" o \"Registrar Salida\"", "Según corresponda, presione el botón verde \"Registrar Entrada\" o el botón \"Registrar Salida\". El sistema procesará el registro igual que si hubiera sido por QR."),
    ...paso(5, "Verificar mensaje de éxito", "Verá un mensaje verde indicando que el registro fue exitoso, junto con la hora exacta y el badge PUNTUAL o TARDÍA según corresponda."),
    ...paso(6, "Revisar el historial", "En la columna derecha, el nuevo registro aparecerá al inicio del historial de registros manuales del día."),
    spacer(),
    notaBox("El registro manual se evalúa con el mismo criterio de puntualidad que el registro por QR. Si el estudiante llega tarde y se registra manualmente, aparecerá con el badge TARDÍA igual que si hubiera escaneado su QR. Esto garantiza consistencia en los reportes, sin importar el método utilizado."),

    h2("6.4 Consideraciones Importantes"),
    advertenciaBox("El registro manual es más propenso a errores humanos que el escaneo QR. Es fácil escribir mal un carnet (por ejemplo, transponer dígitos) y registrar la asistencia al estudiante equivocado. Siempre verifique los datos mostrados en el panel de confirmación antes de presionar el botón de registro."),
    p("Adicionalmente, el registro manual se marca con el badge \"MANUAL\" en el historial y en los reportes, lo que permite a los auditores identificar fácilmente los registros que no fueron verificados por QR. Si el porcentaje de registros manuales es alto, puede ser indicador de problemas con las credenciales físicas de los estudiantes."),
    tipBox("Si frecuentemente necesita usar el registro manual para un mismo estudiante, considere reimprimir su credencial. Un QR dañado o ilegible causará demoras repetidas en el ingreso y puede afectar la puntualidad reportada."),
  ];
}

module.exports = {
  buildCapitulo4, buildCapitulo5, buildCapitulo6,
};
