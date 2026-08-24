/**
 * manual-estudiante-content-1.js — Capítulos 1-3 (Introducción, Acceso, Carnet)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const SHOTS = "/home/z/my-project/download/imgs/screenshots";

// ============================================================
// CAPÍTULO 1: INTRODUCCIÓN
// ============================================================
function buildCapitulo1() {
  return [
    h1("Capítulo 1: Introducción"),
    p("Bienvenido al manual del estudiante del Sistema de Control de Asistencia Estudiantil por Código QR de la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. Este manual te explicará, paso a paso y con capturas reales del sistema, cómo usar la aplicación móvil para llevar tu carnet digital, mostrar tu código QR al guardia y consultar tu historial de asistencia en tiempo real."),
    p("La aplicación está diseñada específicamente para uso móvil. Puedes acceder desde tu teléfono inteligente abriendo el navegador web (Chrome, Safari, Edge) y navegando a la URL del sistema. Como es una PWA (Progressive Web App), puedes instalarla en tu teléfono como una aplicación nativa: aparecerá un ícono en tu pantalla de inicio y se ejecutará sin la barra del navegador, igual que una app descargada de la tienda de aplicaciones."),
    p("El sistema te permite hacer tres cosas principales: ver tu carnet digital con el código QR que el guardia escaneará al ingresar al campus, consultar tu historial completo de entradas y salidas con sus respectivos estados de puntualidad, y recibir notificaciones en tiempo real cuando un guardia registre una asistencia para ti. No necesitas hacer nada más: el sistema calcula automáticamente si llegaste puntual o tarde según el horario configurado por el administrador."),

    h2("1.1 Requisitos Técnicos"),
    p("Para usar la aplicación necesitas un teléfono inteligente con cámara y un navegador web moderno. No se requiere descargar ninguna aplicación de la tienda: todo funciona desde el navegador."),
    tableTitle("Tabla 1.1. Requisitos técnicos para usar la app del estudiante"),
    threeLineTable(
      ["Requisito", "Mínimo", "Recomendado"],
      [
        ["Teléfono", "Cualquiera con cámara y navegador", "Android 8+ o iOS 13+"],
        ["Navegador", "Chrome 90+, Safari 14+, Edge 90+", "Última versión de Chrome o Safari"],
        ["Conexión a internet", "3G o superior", "4G o WiFi"],
        ["Pantalla", "Mínimo 360 píxeles de ancho", "Cualquier teléfono moderno"],
        ["Permisos necesarios", "Ninguno (no accede a tu cámara ni ubicación)", "—"],
      ],
      [28, 36, 36]
    ),

    h2("1.2 Cómo Obtener Acceso"),
    p("Para acceder al portal del estudiante necesitas dos datos: tu carnet (ej: EST-2026-0001) y un PIN de 4 a 6 dígitos. Estos datos te los proporciona el administrador del sistema o el personal de la facultad al momento de generar tu carnet físico. El PIN es personal e intransferible: no lo compartas con otros estudiantes."),
    p("Si olvidas tu PIN, debes contactar al administrador del sistema para que lo restablezca. No hay forma de recuperarlo por tu cuenta desde la aplicación, lo cual es una medida de seguridad para evitar que alguien más acceda a tu carnet digital."),
  ];
}

// ============================================================
// CAPÍTULO 2: ACCESO AL SISTEMA
// ============================================================
function buildCapitulo2() {
  return [
    h1("Capítulo 2: Cómo Iniciar Sesión"),
    p("Este capítulo te explica cómo acceder al portal del estudiante. El proceso es simple: abres la aplicación, seleccionas la pestaña 'Estudiante', e ingresas tu carnet y PIN. En menos de 30 segundos estarás viendo tu carnet digital listo para mostrar al guardia."),

    h2("2.1 Pantalla de Inicio de Sesión"),
    p("Al abrir la aplicación por primera vez, verás la pantalla de inicio de sesión. La pantalla tiene dos pestañas en la parte superior: 'Personal' (para guardias y administradores) y 'Estudiante' (para ti). Debes seleccionar la pestaña 'Estudiante'."),
    imageParagraph(`${SHOTS}/estudiante_01_login_vacio.png`, 280),
    caption("Figura 2.1. Pantalla de inicio de sesión del sistema. La pestaña 'Estudiante' está resaltada en verde."),

    h2("2.2 Seleccionar la Pestaña Estudiante"),
    p("Toca el botón verde que dice 'Estudiante' en la parte superior del formulario. Al hacerlo, el formulario cambiará y mostrará dos campos: 'Carnet' y 'PIN'. El color del formulario cambiará a verde, indicando que estás en la sección correcta."),
    imageParagraph(`${SHOTS}/estudiante_02_login_tab_estudiante.png`, 280),
    caption("Figura 2.2. Formulario de login del estudiante. Pestaña 'Estudiante' activa (verde)."),

    h2("2.3 Ingresar Carnet y PIN"),
    p("En el primer campo, escribe tu carnet completo tal como te lo proporcionó el administrador (por ejemplo: EST-2026-0001). El sistema convertirá automáticamente las letras a mayúsculas, así que no importa si escribes en minúsculas. En el segundo campo, escribe tu PIN de 4 a 6 dígitos. Los dígitos se ocultan con puntos por seguridad, igual que cuando ingresas una contraseña bancaria."),
    imageParagraph(`${SHOTS}/estudiante_03_login_lleno.png`, 280),
    caption("Figura 2.3. Formulario con carnet y PIN ingresados, listo para presionar 'Ver mi Carnet'."),

    h2("2.4 Botón 'Ver mi Carnet'"),
    p("Una vez que hayas ingresado tu carnet y PIN, presiona el botón verde 'Ver mi Carnet'. El sistema verificará tus credenciales y, si son correctas, te redirigirá automáticamente a tu carnet digital. Si algún dato es incorrecto, verás un mensaje de error en rojo debajo del formulario indicando qué falló."),
    p("Los errores más comunes son: 'Carnet no registrado en el sistema' (verifica que escribiste bien el carnet), 'PIN incorrecto' (verifica el PIN con el administrador), o 'No tiene acceso habilitado' (tu cuenta existe pero el admin no configuró tu PIN todavía, contacta al administrador)."),

    h2("2.5 Instalar la App en tu Teléfono"),
    p("Para no tener que abrir el navegador cada vez, puedes instalar la aplicación en tu teléfono. El proceso varía según el dispositivo:"),
    h3("En Android (Chrome):"),
    bullet("Abre la URL del sistema en Chrome"),
    bullet("Toca el ícono de menú (tres puntos) en la esquina superior derecha"),
    bullet("Selecciona 'Añadir a pantalla de inicio' o 'Instalar aplicación'"),
    bullet("Confirma y aparecerá un ícono con el logo de la universidad en tu pantalla de inicio"),
    h3("En iPhone (Safari):"),
    bullet("Abre la URL del sistema en Safari"),
    bullet("Toca el botón de Compartir (cuadrado con flecha hacia arriba)"),
    bullet("Selecciona 'Añadir a pantalla de inicio'"),
    bullet("Confirma el nombre y aparecerá el ícono en tu pantalla de inicio"),
    p("Una vez instalada, la app se abrirá como una aplicación nativa, sin la barra del navegador, ocupando toda la pantalla. Esto también mejora el rendimiento y permite que la app funcione incluso con conexión limitada."),
  ];
}

// ============================================================
// CAPÍTULO 3: EL CARNET DIGITAL
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Tu Carnet Digital"),
    p("El carnet digital es la pantalla principal del portal del estudiante. Es tu identificación oficial dentro del sistema: contiene tu foto, tus datos personales y, lo más importante, un código QR que el guardia escaneará cuando ingreses o salgas del campus."),

    h2("3.1 Cómo Llegar al Carnet"),
    p("Tras iniciar sesión correctamente con tu carnet y PIN, el sistema te lleva automáticamente a esta pantalla. Si estás en otra sección (por ejemplo, en 'Mi Asistencia'), puedes volver al carnet tocando el botón 'Carnet' en la barra inferior de navegación."),
    imageParagraph(`${SHOTS}/manual_est_01_carnet_full.png`, 280),
    caption("Figura 3.1. Pantalla principal del carnet digital del estudiante. Se ven el header con avatar y nombre, el carnet con datos y QR, y las instrucciones de uso."),

    h2("3.2 Partes del Carnet"),
    p("El carnet digital tiene varias secciones importantes que debes conocer. De arriba hacia abajo:"),
    h3("3.2.1 Header Superior"),
    p("En la parte superior de la pantalla verás una barra con un avatar (un círculo con tus iniciales en gradiente azul-verde) y tu nombre completo a la izquierda. A la derecha hay un botón rojo 'Salir' que te permite cerrar sesión cuando termines de usar la app. Es importante cerrar sesión si estás usando un dispositivo compartido."),
    h3("3.2.2 Tarjeta del Carnet"),
    p("La tarjeta del carnet tiene fondo azul con gradiente (del azul corporativo de la universidad). En ella encontrarás:"),
    bullet("Logo y nombre de la universidad en la parte superior"),
    bullet("Tu foto en un cuadro blanco a la izquierda (si el admin la cargó al crear tu cuenta)"),
    bullet("Tu nombre completo y apellido, grandes y en blanco"),
    bullet("Tu carnet con un ícono de # al lado"),
    bullet("Tu carrera con un ícono de graduación"),
    h3("3.2.3 Código QR Grande"),
    p("Debajo de tus datos, en un recuadro blanco, está el código QR que el guardia escaneará. Es importante que mantengas la pantalla de tu teléfono con suficiente brillo cuando se lo muestres al guardia, para que la cámara pueda leer el código fácilmente. Debajo del QR aparece el texto 'ESCANEA AQUÍ' como referencia."),
    imageParagraph(`${SHOTS}/manual_est_02_carnet_qr.png`, 280),
    caption("Figura 3.2. Vista del carnet con el código QR grande visible, listo para ser escaneado por el guardia."),

    h2("3.3 Cómo Usar tu Carnet"),
    p("El uso del carnet digital es muy sencillo. Sigue estos pasos cuando llegues al portón de la universidad:"),
    ...codeBlock(
`Pasos para usar tu carnet digital:

1. Abre la aplicación en tu teléfono (o el navegador si no la instalaste)
2. Inicia sesión con tu carnet y PIN
3. El sistema te lleva directamente a tu carnet digital
4. Aumenta el brillo de tu pantalla al máximo (recomendado)
5. Muestra el código QR al guardia a una distancia de 15-20 cm
6. Espera a que el guardia escanee tu QR
7. El guardia verá tus datos en su dispositivo y confirmará
8. Recibirás la confirmación de entrada o salida automáticamente

No necesitas hacer clic en nada más: el QR está siempre 
visible en tu pantalla mientras tengas la app abierta.`,
      "Pasos para usar el carnet digital"
    ),

    h2("3.4 Botón de Refrescar"),
    p("En la parte superior derecha de la pantalla del carnet (al lado del título 'Mi Carnet Digital') verás un ícono de circular con flechas. Este botón te permite refrescar la información del carnet por si cambió algo (por ejemplo, si el admin actualizó tu foto o tus datos). Normalmente no necesitas usarlo: el carnet se carga automáticamente al iniciar sesión."),

    h2("3.5 Botón de Cerrar Sesión"),
    p("En la esquina superior derecha del header verás un botón rojo con el ícono de salida y la palabra 'Salir'. Toca este botón cuando termines de usar la app para cerrar sesión. Esto es especialmente importante si estás usando un teléfono compartido o prestado. Al cerrar sesión, el sistema elimina tu token de acceso y nadie más podrá ver tu carnet sin volver a ingresar el PIN."),
  ];
}

module.exports = {
  buildCapitulo1, buildCapitulo2, buildCapitulo3,
};
