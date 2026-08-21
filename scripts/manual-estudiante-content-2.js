/**
 * manual-estudiante-content-2.js — Capítulos 4-5 (Mi Asistencia + Tiempo Real)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const SHOTS = "/home/z/my-project/download/imgs/screenshots";

// ============================================================
// CAPÍTULO 4: MI ASISTENCIA
// ============================================================
function buildCapitulo4() {
  return [
    h1("Capítulo 4: Mi Historial de Asistencia"),
    p("Además de tu carnet digital, la aplicación te permite consultar tu historial completo de asistencia. Aquí podrás ver cuántas entradas y salidas has registrado, cuántas veces llegaste puntual y cuántas veces llegaste tarde, y un listado cronológico de todos tus registros con sus fechas y horas exactas."),

    h2("4.1 Cómo Acceder a Mi Asistencia"),
    p("Para ver tu historial de asistencia, toca el botón 'Asistencia' en la barra inferior de navegación. La barra inferior siempre está visible mientras uses la app, así que puedes cambiar entre tu carnet y tu historial en cualquier momento."),
    imageParagraph(`${SHOTS}/manual_est_03_asistencia_kpis.png`, 280),
    caption("Figura 4.1. Vista de 'Mi Asistencia' con los KPIs (entradas, salidas, puntuales, tardías) y el indicador de tiempo real."),

    h2("4.2 Los Cuatro Indicadores (KPIs)"),
    p("En la parte superior de la pantalla verás cuatro tarjetas con números grandes. Estos son tus indicadores de asistencia:"),
    tableTitle("Tabla 4.1. Significado de los cuatro KPIs de asistencia"),
    threeLineTable(
      ["KPI", "Color", "Significado"],
      [
        ["Entradas", "Verde", "Total de veces que has registrado entrada al campus"],
        ["Salidas", "Azul", "Total de veces que has registrado salida del campus"],
        ["Puntuales", "Verde", "Entradas que registraste llegando antes del límite de tolerancia"],
        ["Tardías", "Amarillo", "Entradas que registraste llegando después del límite de tolerancia"],
      ],
      [16, 16, 68]
    ),
    p("Estos números se actualizan automáticamente cada vez que un guardia registra una asistencia para ti. No necesitas refrescar la página: los números cambiarán solos en tiempo real."),

    h2("4.3 Última Entrada Registrada"),
    p("Debajo de los KPIs verás una caja verde con la información de tu última entrada al campus. Muestra la fecha y hora exacta en que registraste entrada por última vez. Si nunca has registrado una entrada, esta caja no aparecerá."),

    h2("4.4 Lista de Registros Recientes"),
    p("Más abajo encontrarás una lista de todos tus registros de asistencia, ordenados del más reciente al más antiguo. Cada registro se muestra como una tarjeta con la siguiente información:"),
    bullet("Ícono verde de entrada o ícono azul de salida (según corresponda)"),
    bullet("Palabra 'Entrada' o 'Salida' en negrita"),
    bullet("Badge de puntualidad: 'PUNTUAL' (verde) o 'TARDÍA' (amarillo), solo para entradas"),
    bullet("Fecha (día, mes abreviado, año)"),
    bullet("Hora en formato de 12 horas (ej: 04:30 PM)"),
    bullet("Método: 'QR' (escaneo de tu carnet) o 'MANUAL' (registro por carnet escrito)"),
    imageParagraph(`${SHOTS}/manual_est_04_asistencia_lista.png`, 280),
    caption("Figura 4.2. Lista de registros de asistencia con badges de puntualidad y método."),

    h2("4.5 Cómo Interpretar tus Registros"),
    p("Cada vez que el guardia escanea tu QR o registra tu carnet manualmente, se crea un registro en tu historial. El sistema evalúa automáticamente si llegaste puntual o tarde según la hora oficial de entrada configurada por el administrador más la tolerancia en minutos. Por ejemplo, si el horario configurado es 7:00 AM con 15 minutos de tolerancia, el límite para llegar puntual es 7:15 AM. Una entrada a las 7:10 AM será PUNTUAL; una a las 7:20 AM será TARDÍA."),
    p("Si llegas antes de la hora oficial (por ejemplo, a las 6:45 AM con horario configurado a las 7:00 AM), también se considera PUNTUAL, ya que llegaste temprano. Las salidas nunca se marcan como tardías: el concepto de puntualidad solo aplica a las entradas."),
  ];
}

// ============================================================
// CAPÍTULO 5: ACTUALIZACIÓN EN TIEMPO REAL
// ============================================================
function buildCapitulo5() {
  return [
    h1("Capítulo 5: Actualización en Tiempo Real"),
    p("Una de las características más útiles de la aplicación es que se actualiza automáticamente en tiempo real. Cuando un guardia escanee tu QR al ingresar o salir del campus, verás la actualización en tu pantalla de 'Mi Asistencia' casi de inmediato, sin necesidad de refrescar la página manualmente."),

    h2("5.1 Cómo Funciona la Actualización Automática"),
    p("La aplicación mantiene una conexión permanente con el servidor mediante una tecnología llamada WebSocket. Esta conexión permite que el servidor envíe datos a tu teléfono sin que tú tengas que solicitarlos. Cuando el guardia registra tu asistencia, el servidor envía una señal a tu aplicación, que inmediatamente recarga la lista y muestra una notificación."),
    imageParagraph(`${SHOTS}/manual_est_03_asistencia_kpis.png`, 280),
    caption("Figura 5.1. El indicador verde 'Actualización en tiempo real activada' confirma que la conexión está operativa."),

    h2("5.2 El Indicador de Conexión"),
    p("Debajo de los KPIs verás un pequeño texto que dice 'Actualización en tiempo real activada' acompañado de un punto verde que parpadea suavemente. Este indicador te confirma que la conexión con el servidor está activa y que recibirás las actualizaciones automáticamente. Si el punto deja de parpadear o desaparece, puede que tu conexión a internet esté interrumpida; en ese caso, presiona el botón de refrescar (ícono circular en la esquina superior derecha) para restablecer la conexión."),

    h2("5.3 La Notificación de Nuevo Registro"),
    p("Cuando un guardia registre una entrada o salida para ti, verás aparecer una notificación verde en la parte superior de la pantalla de 'Mi Asistencia'. La notificación muestra un mensaje como: '✓ Entrada registrada a las 04:30 PM' o '✓ Salida registrada a las 12:15 PM'. Si la entrada fue tardía, la notificación incluirá '(TARDÍA)' al final."),
    p("Esta notificación se mantiene visible durante 5 segundos y luego desaparece automáticamente. No necesitas hacer nada: la lista de registros debajo se actualizará sola con el nuevo registro al inicio, y los KPIs (entradas, salidas, puntuales, tardías) se incrementarán según corresponda."),

    h2("5.4 Cuándo Recibirás Actualizaciones"),
    p("Recibirás una actualización en tiempo real cada vez que un guardia o administrador registre una asistencia para tu carnet. Esto incluye:"),
    bullet("Cuando el guardia escanea tu QR al ingresar al campus"),
    bullet("Cuando el guardia escanea tu QR al salir del campus"),
    bullet("Cuando un guardia registra tu entrada manualmente (si no tenías tu QR)"),
    bullet("Cuando un guardia registra tu salida manualmente"),
    bullet("Cuando un administrador registra una asistencia para ti desde el dashboard"),
    p("No recibirás actualizaciones por asistencias de otros estudiantes: el sistema filtra las notificaciones y solo te muestra las que corresponden a tu carnet, manteniendo la privacidad de tu información."),

    h2("5.5 Qué Hacer si No Ves las Actualizaciones"),
    p("Si crees que debería haber un nuevo registro pero no lo ves en tu historial, prueba lo siguiente:"),
    bullet("Verifica que el indicador verde 'Actualización en tiempo real activada' esté visible y el punto esté parpadeando"),
    bullet("Verifica tu conexión a internet abriendo otra página web"),
    bullet("Toca el botón de refrescar (ícono circular en la esquina superior derecha) para forzar una recarga"),
    bullet("Si el problema persiste, cierra sesión y vuelve a iniciar con tu carnet y PIN"),
    bullet("Si después de todo sigues sin ver el registro, es posible que el guardia no haya completado el registro; verifica con el personal del portón"),
  ];
}

module.exports = {
  buildCapitulo4, buildCapitulo5,
};
