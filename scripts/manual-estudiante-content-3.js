/**
 * manual-estudiante-content-3.js — Capítulos 6-8 (PWA, FAQ, Seguridad) + Conclusión
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const SHOTS = "/home/z/my-project/download/imgs/screenshots";

// ============================================================
// CAPÍTULO 6: INSTALAR COMO APP (PWA)
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Instalar la App en tu Teléfono"),
    p("Aunque puedes usar la aplicación abriendo el navegador cada vez, lo más cómodo es instalarla como una aplicación nativa en tu teléfono. Una vez instalada, la app se abrirá como cualquier otra aplicación: con su propio ícono en la pantalla de inicio, sin la barra del navegador, y ocupando toda la pantalla. Esto mejora significativamente tu experiencia de uso."),

    h2("6.1 Ventajas de Instalar la App"),
    p("Instalar la app tiene varias ventajas importantes:"),
    bullet("Acceso más rápido: un toque en el ícono y la app se abre, sin necesidad de abrir el navegador y escribir la URL"),
    bullet("Pantalla completa: la app ocupa toda la pantalla sin la barra de direcciones del navegador, lo que da más espacio para tu QR"),
    bullet("Mejor rendimiento: las apps instaladas cargan más rápido porque el navegador cachea los recursos"),
    bullet("Experiencia nativa: la app se comporta como una aplicación nativa, incluyendo transiciones y animaciones suaves"),
    bullet("Funciona offline parcialmente: una vez instalada, la app puede mostrar tu carnet incluso con conexión limitada"),

    h2("6.2 Instalación en Android"),
    p("Si usas un teléfono Android, sigue estos pasos para instalar la app:"),
    ...codeBlock(
`Instalación en Android (Chrome):

1. Abre Chrome y navega a la URL del sistema
2. Inicia sesión con tu carnet y PIN (al menos una vez)
3. Toca el menú de Chrome (tres puntos en esquina superior derecha)
4. Busca y selecciona "Instalar aplicación" 
   o "Añadir a pantalla de inicio"
5. Aparecerá un diálogo confirmando la instalación
6. Toca "Instalar"
7. El ícono con el logo de la universidad aparecerá 
   en tu pantalla de inicio

Para abrir la app: simplemente toca el ícono en tu pantalla 
de inicio, igual que cualquier otra aplicación.`,
      "Pasos para instalar en Android"
    ),

    h2("6.3 Instalación en iPhone (iOS)"),
    p("Si usas un iPhone, el proceso es ligeramente diferente. Necesitas usar Safari (Chrome no soporta instalación de PWAs en iOS):"),
    ...codeBlock(
`Instalación en iPhone (Safari):

1. Abre Safari y navega a la URL del sistema
2. Inicia sesión con tu carnet y PIN (al menos una vez)
3. Toca el botón de Compartir 
   (ícono de cuadrado con flecha hacia arriba, 
   en la parte inferior del navegador)
4. En el menú que aparece, busca y selecciona 
   "Añadir a pantalla de inicio"
5. Aparecerá un diálogo donde puedes editar el nombre 
   de la app (por defecto: "Asistencia QR")
6. Toca "Añadir" en la esquina superior derecha
7. El ícono aparecerá en tu pantalla de inicio

Para abrir la app: toca el ícono en tu pantalla de inicio.
Se abrirá sin la barra de direcciones de Safari.`,
      "Pasos para instalar en iPhone"
    ),

    h2("6.4 Actualizar la App Instalada"),
    p("Cuando el administrador actualice el sistema (por ejemplo, si cambia el logo o agrega nuevas funcionalidades), la app instalada se actualizará automáticamente la próxima vez que la abras con conexión a internet. No necesitas hacer nada manual: el navegador se encarga de descargar la nueva versión en segundo plano."),
    p("Si notas que la app no se actualiza o sigue mostriendo información antigua (por ejemplo, un logo anterior), intenta lo siguiente: cierra completamente la app (no solo minimizada), vuelve a abrirla, y si persiste, desinstálala y vuelve a instalarla siguiendo los pasos anteriores."),
  ];
}

// ============================================================
// CAPÍTULO 7: PREGUNTAS FRECUENTES
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: Preguntas Frecuentes y Solución de Problemas"),
    p("Este capítulo responde las preguntas más comunes que pueden surgir al usar la aplicación. Si tienes un problema que no se cubre aquí, contacta al administrador del sistema."),

    h2("7.1 No Puedo Iniciar Sesión"),
    h3("Problema: ingreso mi carnet y PIN pero me da error"),
    p("Causas posibles y soluciones:"),
    bullet("Carnet incorrecto: verifica que escribiste tu carnet completo y correctamente, incluyendo guiones si los tiene (ej: EST-2026-0001)"),
    bullet("PIN incorrecto: si no recuerdas tu PIN, contacta al administrador del sistema para que lo restablezca"),
    bullet("Cuenta sin acceso habilitado: tu carnet existe pero el admin no configuró tu PIN todavía. Contacta al administrador"),
    bullet("Estudiante inactivo o suspendido: tu cuenta está bloqueada. Debes regularizar tu situación con la administración"),
    bullet("Sin conexión a internet: verifica que tu teléfono tiene conexión abriendo otra página web"),

    h2("7.2 Mi Carnet No Muestra el QR"),
    h3("Problema: el carnet aparece pero el cuadro del QR está en blanco o dice 'Generando QR...'"),
    p("Soluciones:"),
    bullet("Espera unos segundos: el QR se genera en el servidor y puede tardar 2-3 segundos en cargarse"),
    bullet("Verifica tu conexión a internet: el QR se genera en el servidor, no en tu teléfono"),
    bullet("Toca el botón de refrescar (ícono circular en la esquina superior derecha) para volver a intentar"),
    bullet("Cierra sesión y vuelve a iniciar: a veces la conexión se interrumpe y al reiniciar se restablece"),

    h2("7.3 No Veo Mis Registros de Asistencia"),
    h3("Problema: en 'Mi Asistencia' no aparece ningún registro"),
    p("Posibles causas:"),
    bullet("Nunca has registrado una entrada: si nunca has usado tu QR con el guardia, no habrá registros que mostrar. Es normal si es tu primer uso"),
    bullet("Estás mirando la lista sin hacer scroll: la lista de registros está debajo de los KPIs y la caja de 'última entrada'. Desliza hacia abajo para verla"),
    bullet("El indicador de tiempo real está apagado: si el punto verde no parpadea, tu conexión se cayó. Toca el botón de refrescar"),
    bullet("El guardia no completó el registro: si el guardia escaneó tu QR pero no confirmó, el registro no se creó. Verifica con el personal del portón"),

    h2("7.4 La App No Se Actualiza en Tiempo Real"),
    h3("Problema: el guardia registró mi entrada pero no la veo en la app"),
    p("Soluciones:"),
    bullet("Verifica que el indicador verde 'Actualización en tiempo real activada' esté visible y el punto esté parpadeando"),
    bullet("Verifica tu conexión a internet: la actualización en tiempo real requiere conexión activa"),
    bullet("Toca el botón de refrescar (ícono circular) para forzar una recarga manual"),
    bullet("Cierra sesión y vuelve a iniciar: esto restablece la conexión WebSocket"),
    bullet("Si el problema persiste, el servidor WebSocket puede estar caído. Contacta al administrador"),

    h2("7.5 Olvidé Mi PIN"),
    p("Si olvidaste tu PIN, no puedes recuperarlo tú mismo desde la aplicación. Esta es una medida de seguridad para evitar que alguien más acceda a tu carnet. Debes contactar al administrador del sistema para que restablezca tu PIN. El admin te proporcionará un nuevo PIN temporal que podrás cambiar más adelante si la app lo permite."),

    h2("7.6 Cambié de Teléfono"),
    p("Si cambias de teléfono, no necesitas hacer nada especial. Simplemente abre el navegador en tu nuevo teléfono, navega a la URL del sistema, e inicia sesión con tu carnet y PIN. Tu carnet digital y tu historial de asistencia están asociados a tu carnet (tu identificador), no a tu teléfono, así que toda tu información estará disponible en el nuevo dispositivo."),
    p("Si tenías la app instalada en tu teléfono anterior, recuerda instalarla también en el nuevo siguiendo los pasos del Capítulo 6. Tu antiguo teléfono no mantendrá acceso a tu cuenta si no has iniciado sesión recientemente (el token expira después de 24 horas)."),

    h2("7.7 La App Se Quedó Congelada"),
    p("Si la app no responde o se quedó congelada:"),
    bullet("Cierra completamente la app (no solo minimizada): en Android, ve a aplicaciones recientes y desliza la app hacia arriba para cerrarla. En iPhone, desliza hacia arriba desde la parte inferior y desliza la app hacia arriba"),
    bullet("Vuelve a abrir la app"),
    bullet("Si persiste, reinicia tu teléfono"),
    bullet("Si el problema continúa, desinstala la app y vuelve a instalarla (Capítulo 6)"),
  ];
}

// ============================================================
// CAPÍTULO 8: SEGURIDAD Y BUENAS PRÁCTICAS + CONCLUSIÓN
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: Seguridad y Buenas Prácticas"),
    p("Tu carnet digital es una identificación oficial dentro del sistema de la universidad. Es importante que lo uses de manera responsable y sigas estas buenas prácticas para proteger tu información y evitar problemas."),

    h2("8.1 Protege Tu PIN"),
    p("Tu PIN es tu contraseña para acceder a tu carnet digital. Trátalo con el mismo cuidado que tratarías el PIN de tu tarjeta bancaria:"),
    bullet("Nunca compartas tu PIN con otros estudiantes, aunque sean amigos"),
    bullet("No escribas tu PIN en lugares visibles (notas en el teléfono, papeles en la cartera)"),
    bullet("No guardes tu PIN en mensajes de texto o chats donde otros puedan verlo"),
    bullet("Si sospechas que alguien más conoce tu PIN, contacta al administrador para cambiarlo"),
    bullet("El admin nunca te pedirá tu PIN por teléfono o correo: si recibes tal solicitud, es un intento de suplantación"),

    h2("8.2 Cierra Sesión en Dispositivos Compartidos"),
    p("Si usas la app en un teléfono que no es tuyo (por ejemplo, el teléfono de un compañero porque se te descargó la batería), asegúrate de cerrar sesión cuando termines. Toca el botón rojo 'Salir' en la esquina superior derecha antes de devolver el teléfono. Si no cierras sesión, la siguiente persona que use el teléfono podría acceder a tu carnet digital y tu historial."),

    h2("8.3 Muestra tu QR Solo al Guardia"),
    p("Tu código QR es personal y contiene tu carnet. No lo fotografíes ni lo compartas en redes sociales, grupos de chat, ni con otros estudiantes. Si alguien más tiene una foto de tu QR, podría intentar usarla para registrar entradas o salidas a tu nombre, lo cual afectaría tu historial de asistencia."),

    h2("8.4 Verifica tus Registros"),
    p("Revisa periódicamente tu historial de asistencia en la sección 'Mi Asistencia'. Si ves un registro que no reconoces (una entrada a una hora que no estabas en la universidad, por ejemplo), repórtalo inmediatamente al administrador. Podría ser un error del sistema o, en el peor caso, un uso indebido de tu carnet."),

    h2("8.5 Mantén tu Información Actualizada"),
    p("Si cambias de carrera, te casas (cambio de apellido), o cambias tu correo electrónico, informa al administrador para que actualice tus datos en el sistema. Tu carnet digital refleja los datos que el admin tiene registrados: si están desactualizados, tu carnet también lo estará."),

    h2("8.6 Conclusión"),
    p("La aplicación del estudiante del Sistema de Control de Asistencia Estudiantil por QR está diseñada para ser simple, rápida y segura. Con solo dos pantallas principales (tu carnet digital y tu historial de asistencia), puedes gestionar todo lo relacionado con tu control de entrada y salida al campus universitario."),
    p("El carnet digital elimina la necesidad de llevar una credencial física: tu teléfono es tu carnet. El historial de asistencia te permite llevar un control personal de tu puntualidad, y la actualización en tiempo real te mantiene informado al instante cada vez que un guardia registra tu entrada o salida."),
    p("Si sigues las buenas prácticas de seguridad descritas en este capítulo, tu experiencia con la app será fluida y segura. Recuerda: tu PIN es personal, cierra sesión en dispositivos compartidos, y reporta cualquier anomalía al administrador del sistema."),
    p("Para cualquier duda, problema, o sugerencia de mejora, contacta al administrador del sistema o al personal de la facultad. El sistema está en evolución constante y tus comentarios ayudan a mejorarlo para todos los estudiantes de la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés."),
  ];
}

module.exports = {
  buildCapitulo6, buildCapitulo7, buildCapitulo8,
};
