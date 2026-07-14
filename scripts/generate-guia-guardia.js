/**
 * generate-guia-guardia.js — Guía visual para el guardia de seguridad.
 * Estilo idéntico a la guía visual del administrador.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { imageSize } = require("image-size");

const OUT = "/home/z/my-project/download/Guia_Visual_Guardia.docx";
const SHOTS = "/home/z/my-project/download/imgs/screenshots";

const AZUL = "009DD5";
const AZUL_OSCURO = "007BA8";
const VERDE = "5AB24B";
const GRIS = "706F6F";
const AMARILLO = "F5A623";
const BG_SUAVE = "F5F8FA";
const BG_VERDE = "EAF6E5";
const BG_AZUL = "E6F4FA";
const BG_AMARILLO = "FDF2E6";

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };

// === HELPERS (mismos que la guía del admin) ===
function heading1(text, color = "000000") {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 240, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 36, color,
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}
function heading2(text, color = AZUL) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 160, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 28, color,
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}
function heading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 100, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 24, color: "000000",
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 22, color: "000000",
      font: { ascii: "Calibri", eastAsia: "Calibri" },
      ...opts,
    })],
  });
}
function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { line: 312, after: 60 },
    children: [new TextRun({
      text, size: 22, color: "000000",
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}
function colorBox(label, text, bgHex, borderHex, labelColor) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: borderHex },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: borderHex },
      left: { style: BorderStyle.SINGLE, size: 16, color: borderHex },
      right: { style: BorderStyle.SINGLE, size: 4, color: borderHex },
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: bgHex },
        margins: { top: 140, bottom: 140, left: 220, right: 220 },
        children: [new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 312 },
          children: [
            new TextRun({ text: label + " ", bold: true, size: 22, color: labelColor, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
            new TextRun({ text, size: 22, color: "000000", font: { ascii: "Calibri", eastAsia: "Calibri" } }),
          ],
        })],
      })],
    })],
  });
}
const nota = (t) => colorBox("ℹ NOTA:", t, BG_AZUL, AZUL, AZUL_OSCURO);
const tip = (t) => colorBox("✓ TIP:", t, BG_VERDE, VERDE, "3F8A33");
const adv = (t) => colorBox("⚠ ATENCIÓN:", t, BG_AMARILLO, AMARILLO, "B07A1F");

function screenshot(filepath, caption, widthPx = 600) {
  const buf = fs.readFileSync(filepath);
  const dims = imageSize(buf);
  const h = Math.round(widthPx * (dims.height / dims.width));
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 80 },
      children: [new ImageRun({ data: buf, transformation: { width: widthPx, height: h }, type: "png" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 240 },
      children: [new TextRun({ text: caption, italics: true, size: 18, color: GRIS, font: { ascii: "Calibri", eastAsia: "Calibri" } })],
    }),
  ];
}
function paso(num, titulo, descripcion) {
  const result = [];
  result.push(new Paragraph({
    spacing: { before: 200, after: 60, line: 312 },
    children: [
      new TextRun({ text: `${num}. `, bold: true, size: 26, color: VERDE, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
      new TextRun({ text: titulo, bold: true, size: 26, color: "000000", font: { ascii: "Calibri", eastAsia: "Calibri" } }),
    ],
  }));
  if (descripcion) {
    result.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { left: 360 },
      spacing: { line: 312, after: 100 },
      children: [new TextRun({ text: descripcion, size: 22, color: "000000", font: { ascii: "Calibri", eastAsia: "Calibri" } })],
    }));
  }
  return result;
}
function spacer() {
  return new Paragraph({ spacing: { before: 80 }, children: [] });
}

// === PORTADA ===
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];
  children.push(new Paragraph({ spacing: { before: 2500 }, children: [] }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({ text: "Universidad Nacional Multidisciplinaria", size: 32, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({ text: "Ricardo Morales Avilés", size: 32, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: "000000" })],
  }));
  // Banner verde superior (rol guardia)
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 24, color: VERDE, space: 0 } },
    children: [],
  }));
  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({ text: "GUÍA VISUAL DEL GUARDIA", size: 24, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: VERDE, characterSpacing: 100 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 800, lineRule: "atLeast" },
    children: [new TextRun({ text: "Sistema de Control", size: 64, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: "000000" })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 800, lineRule: "atLeast" },
    children: [new TextRun({ text: "de Asistencia por QR", size: 64, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: VERDE })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({ text: "Manual para el guardia de seguridad del portón principal", size: 24, italics: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS })],
  }));
  // Banner azul inferior
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { top: { style: BorderStyle.SINGLE, size: 24, color: AZUL, space: 0 } },
    children: [],
  }));
  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Versión 1.0  ·  Julio 2026", size: 22, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Stack: Next.js 16 + Prisma + SQLite", size: 20, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS })],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB },
    rows: [new TableRow({
      height: { value: PAGE_H, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "FFFFFF" },
        borders: noBorders, verticalAlign: "top",
        margins: { left: simMarginLR, right: simMarginLR },
        children,
      })],
    })],
  })];
}

function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "Guía Visual del Guardia  ·  ", size: 18, color: GRIS, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: VERDE, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
      ],
    })],
  });
}

// === CONTENIDO ===
function buildIntroduccion() {
  return [
    heading1("Bienvenido, Guardia"),
    body("Esta guía te muestra, con capturas reales del sistema, cómo usar las dos funciones que necesitas para tu trabajo diario: escanear el QR del estudiante y hacer el registro manual cuando el QR no funcione. Está pensada para que la leas en 5 minutos."),
    body("Como guardia de seguridad del portón principal, tu rol es fundamental: tú eres quien registra la entrada y salida de cada estudiante. El sistema hace el trabajo pesado (calcular si llegó tarde o puntual); tú solo necesitas escanear el QR o escribir el carnet."),
    heading2("Tus dos herramientas"),
    bullet("Escanear QR: usas la cámara del dispositivo para leer el código QR del carnet del estudiante. Es el método principal y más rápido."),
    bullet("Registro Rápido: escribes el carnet manualmente. Lo usas cuando el QR no funciona o el estudiante olvidó su credencial."),
    spacer(),
    nota("Si tienes dudas sobre una situación específica que no se cubre en esta guía, pregunta al administrador del sistema o consulta la sección de Problemas Frecuentes al final."),
  ];
}

function buildLogin() {
  return [
    heading1("1. Iniciar Sesión"),
    body("Cada vez que inicias tu turno, debes iniciar sesión con tu usuario y contraseña de guardia. El proceso es el mismo que el del administrador."),
    ...screenshot(`${SHOTS}/new_login.png`, "Pantalla de inicio de sesión actualizada. Sin credenciales de prueba visibles y con el enlace \"¿Olvidaste tu contraseña?\"."),
    ...paso(1, "Abre el sistema", "Ingresa la URL del sistema en el navegador (Chrome o Edge recomendados). Si no recuerdas la URL, pregunta al administrador."),
    ...paso(2, "Escribe tu usuario", "Generalmente es \"guardia\" o tu nombre de usuario asignado por el administrador."),
    ...paso(3, "Escribe tu contraseña", "Los caracteres se ocultan con puntos por seguridad. Si la olvidas, usa el enlace \"¿Olvidaste tu contraseña?\"."),
    ...paso(4, "Haz clic en \"Ingresar\"", "Si las credenciales son correctas, serás llevado automáticamente al Lector QR."),
    spacer(),
    adv("Nunca compartas tu contraseña con otras personas, aunque sean colegas. Cada guardia debe tener su propia cuenta."),
    tip("Si cierras el navegador sin cerrar sesión, el sistema te mantendrá logueado hasta 24 horas. En equipos compartidos, siempre cierra sesión al terminar tu turno (botón en la esquina superior derecha)."),
  ];
}

function buildRecuperarPassword() {
  return [
    heading1("2. Recuperar Contraseña"),
    body("Si olvidas tu contraseña y no puedes iniciar sesión, el sistema te permite solicitar una recuperación directamente desde la pantalla de login. Solo necesitas saber tu nombre de usuario."),
    ...screenshot(`${SHOTS}/new_recuperar_paso1.png`, "Modal de recuperar contraseña — Paso 1: instrucciones y campo para verificar tu usuario."),
    heading2("Pasos para recuperar tu contraseña"),
    ...paso(1, "Haz clic en \"¿Olvidaste tu contraseña?\"", "Enlace azul debajo del botón \"Ingresar\" en la pantalla de login."),
    ...paso(2, "Lee las instrucciones del modal", "Verás los pasos a seguir y los datos de contacto del administrador por si necesitas ayuda urgente."),
    ...paso(3, "Escribe tu usuario", "En el campo de texto, ingresa tu nombre de usuario (el que usas para iniciar sesión)."),
    ...paso(4, "Haz clic en \"Continuar\"", "El sistema verifica que tu usuario exista y esté activo."),
    ...screenshot(`${SHOTS}/new_recuperar_paso2.png`, "Paso 2: formulario para completar tu nombre completo y el motivo de la solicitud."),
    ...paso(5, "Completa tu nombre completo", "Escribe tu nombre completo tal como está registrado en el sistema."),
    ...paso(6, "Escribe el motivo", "Por ejemplo: \"Olvidé mi contraseña y necesito acceso para mi turno de hoy\"."),
    ...paso(7, "Haz clic en \"Enviar solicitud\"", "El sistema registra tu solicitud y te muestra una confirmación."),
    ...screenshot(`${SHOTS}/new_recuperar_paso3_confirmacion.png`, "Paso 3: confirmación de envío con detalles y datos de contacto del administrador."),
    heading2("¿Qué pasa después?"),
    body("El administrador recibirá tu solicitud y restablecerá tu contraseña. Te entregará la nueva contraseña temporal a través del canal institucional (correo o llamada) dentro de las 24 horas hábiles."),
    spacer(),
    adv("Si necesitas acceso urgente y no puedes esperar 24 horas (por ejemplo, ya estás en el portón y comienza tu turno), llama directamente al administrador: +502 2222-3333."),
    nota("El sistema solo permite 3 solicitudes pendientes por usuario. Si ya enviaste 3 y ninguna ha sido atendida, debes esperar o contactar directamente al administrador."),
  ];
}

function buildEscanearQR() {
  return [
    heading1("3. Escanear QR"),
    body("Esta es tu herramienta principal. Cada estudiante tiene un código QR en su credencial; al escanearlo, el sistema registra automáticamente la entrada o salida, calcula si llegó puntual o tarde, y actualiza el dashboard del administrador en tiempo real."),
    ...screenshot(`${SHOTS}/guardia_01_lector_qr.png`, "Vista principal del Lector QR. La cámara se activa al hacer clic en \"Iniciar escáner\"."),
    heading2("Pasos para escanear"),
    ...paso(1, "Haz clic en \"Iniciar escáner\"", "Botón grande que verás al centro de la pantalla. El navegador te pedirá permiso para usar la cámara; debes permitirlo."),
    ...paso(2, "Apunta la cámara al QR", "Mantén la credencial del estudiante a unos 15-20 cm de la cámara. El sistema detecta automáticamente el código."),
    ...paso(3, "Espera la confirmación", "Cuando el QR se lee correctamente, la cámara se pausa y aparece un panel de confirmación con los datos del estudiante."),
    ...paso(4, "Verifica los datos", "Revisa que el nombre y carnet mostrados correspondan al estudiante que tienes enfrente."),
    ...paso(5, "Confirma el registro", "El sistema registrará automáticamente la entrada (si es la primera del día) o la salida (si ya tenía entrada previa)."),
    ...paso(6, "Revisa el badge PUNTUAL/TARDÍA", "Después del registro, verás un badge verde \"PUNTUAL\" o amarillo \"TARDÍA\" según la hora de llegada."),
    heading2("El panel de confirmación"),
    body("Después de escanear, aparece un panel con la información del estudiante: nombre completo, carnet, carrera, estado (activo/suspendido). También verás si la entrada fue PUNTUAL o TARDÍA, y la hora exacta del registro. Este panel se cierra automáticamente después de unos segundos para que puedas escanear al siguiente estudiante."),
    spacer(),
    nota("El sistema detecta automáticamente si el registro es entrada o salida: si el estudiante no tiene entrada registrada hoy, se registra como entrada; si ya la tiene, se registra como salida. No necesitas seleccionar el tipo manualmente."),
    adv("Si el panel muestra \"Estado: suspendido\" o \"Estado: inactivo\", NO dejes entrar al estudiante. El sistema bloquea el registro para estudiantes no activos. Informa al estudiante que debe regularizar su situación con administración."),
    tip("Si el QR no se lee después de varios intentos, puede estar dañado o sucio. Pide al estudiante otra identificación y usa el Registro Rápido manual (sección siguiente)."),
  ];
}

function buildRegistroRapido() {
  return [
    heading1("4. Registro Rápido Manual"),
    body("Cuando el QR no se puede escanear (estudiante olvidó su credencial, el código está dañado, la cámara no funciona, etc.), usas el Registro Rápido. Escribes el carnet del estudiante y el sistema hace el resto igual que con el QR."),
    ...screenshot(`${SHOTS}/guardia_02_registro_rapido.png`, "Vista del Registro Rápido. A la izquierda, el formulario de búsqueda. A la derecha, el historial de registros del día."),
    heading2("Pasos para registrar manualmente"),
    ...paso(1, "Haz clic en \"Registro Rápido\" en el menú lateral", "Está debajo de \"Escanear QR\" en el menú de la izquierda."),
    ...paso(2, "Escribe el carnet del estudiante", "En el campo de texto, escribe el carnet completo (ej: EST-2026-0001). El sistema convierte a mayúsculas automáticamente."),
    ...paso(3, "Haz clic en \"Buscar\" o presiona Enter", "El sistema buscará al estudiante en la base de datos."),
    ...paso(4, "Verifica los datos del estudiante", "Si el carnet es válido, aparecerá un panel con nombre, apellido, carrera y estado del estudiante."),
    ...paso(5, "Haz clic en \"Registrar Entrada\" o \"Registrar Salida\"", "Según corresponda. Si no estás seguro, mira el historial: si no hay entrada previa hoy, es entrada."),
    ...paso(6, "Confirma el registro exitoso", "Verás un mensaje verde indicando que se registró, con la hora exacta y el badge PUNTUAL o TARDÍA."),
    ...screenshot(`${SHOTS}/guardia_03_carnet_ingresado.png`, "Carnet ingresado en el campo de búsqueda, listo para hacer clic en \"Buscar\"."),
    ...screenshot(`${SHOTS}/guardia_04_estudiante_encontrado.png`, "Estudiante encontrado tras la búsqueda. Se muestran sus datos y los botones para registrar entrada o salida."),
    heading2("Cuándo usar el Registro Rápido"),
    bullet("El estudiante olvidó o perdió su credencial física."),
    bullet("El código QR está dañado, borroso, o ilegible."),
    bullet("La cámara del dispositivo no funciona o no está disponible."),
    bullet("El estudiante tiene una identificación alterna pero no su credencial con QR."),
    spacer(),
    adv("El registro manual es más propenso a errores que el escaneo QR. Es fácil equivocarse al escribir un carnet (por ejemplo, transponer dígitos). SIEMPRE verifica los datos del estudiante en el panel antes de hacer clic en Registrar."),
    nota("El registro manual se marca con el badge \"MANUAL\" en el historial. Esto permite a los administradores identificar fácilmente los registros que no fueron verificados por QR. No afecta la puntualidad: si el estudiante llegó tarde, se marcará TARDÍA igual que con QR."),
    tip("Si frecuentemente necesitas usar el Registro Rápido para un mismo estudiante, avisa al administrador para que le reimprima la credencial. Un QR dañado causa demoras en el ingreso para todos."),
  ];
}

function buildHistorial() {
  return [
    heading1("5. Historial del Día"),
    body("Tanto en el Lector QR como en el Registro Rápido, verás en la parte derecha (o inferior) una tabla con el historial de registros del día. Esta tabla te permite ver qué estudiantes ya registraron entrada o salida."),
    ...screenshot(`${SHOTS}/guardia_05_lector_qr_historial.png`, "Lector QR con el historial de registros visibles en la parte inferior."),
    heading2("Qué muestra el historial"),
    bullet("Carnet del estudiante (ej: EST-2026-0001)."),
    bullet("Tipo de registro: badge verde \"Entrada\" o badge naranja \"Salida\"."),
    bullet("Puntualidad: badge verde \"PUNTUAL\" o amarillo \"TARDÍA\" (solo para entradas)."),
    bullet("Hora exacta del registro en formato HH:MM:SS."),
    bullet("Método: badge azul \"QR\" o badge gris \"MANUAL\"."),
    heading2("Para qué te sirve"),
    body("El historial te ayuda a: verificar si un estudiante que dice \"ya me registré\" realmente lo hizo; revisar cuántas entradas y salidas has procesado en tu turno; y contestar preguntas de estudiantes sobre su último registro."),
    spacer(),
    tip("Si un estudiante pregunta \"¿a qué hora registré mi entrada?\", busca su carnet en el historial. La información está ordenada de más reciente a más antigua."),
  ];
}

function buildExportar() {
  return [
    heading1("6. Exportar Historial del Día"),
    body("Al final de tu turno, puedes exportar el historial de registros del día a un archivo Excel o Word. Esto es útil para entregar un reporte al supervisor o llevar un control personal de tu jornada."),
    heading2("Pasos para exportar"),
    ...paso(1, "Ve al Lector QR o Registro Rápido", "Cualquiera de las dos vistas tiene el botón de exportación."),
    ...paso(2, "Haz clic en \"Exportar Excel\" o \"Exportar Word\"", "Botones ubicados arriba del historial, generalmente a la derecha."),
    ...paso(3, "Guarda el archivo", "El navegador descargará el archivo automáticamente. Verifica en tu carpeta de descargas."),
    ...paso(4, "Entrega el archivo a tu supervisor", "Si tu institución lo requiere, envía el archivo por correo o imprímelo."),
    spacer(),
    nota("La exportación incluye solo los registros del día en curso. Si necesitas un reporte de varios días, pídelo al administrador (él tiene acceso al módulo completo de Reportes)."),
  ];
}

function buildProblemas() {
  return [
    heading1("7. Problemas Frecuentes"),
    body("Soluciones rápidas a los problemas más comunes que puedes encontrar durante tu turno."),

    heading2("La cámara no se activa"),
    bullet("Verifica que el navegador tiene permiso para usar la cámara. Si bloqueaste el permiso por error, busca el ícono de candado en la barra de direcciones y permite la cámara."),
    bullet("Cierra otras aplicaciones que puedan estar usando la cámara (Zoom, Teams, etc.)."),
    bullet("Si el problema persiste, usa el Registro Rápido manual mientras se soluciona."),

    heading2("El QR no se lee"),
    bullet("Acércate más o aléjate un poco. La distancia ideal es de 15-20 cm."),
    bullet("Limpia el lente de la cámara con un paño suave."),
    bullet("Verifica que haya buena iluminación (ni muy oscura ni reflejos directos)."),
    bullet("Si el QR está dañado físicamente, usa el Registro Rápido manual."),

    heading2("El estudiante no aparece al buscarlo"),
    bullet("Verifica que estás escribiendo el carnet correctamente (sin espacios, con guiones si los lleva)."),
    bullet("Si el carnet es correcto pero no aparece, el estudiante puede no estar registrado en el sistema. Pídele otra identificación y deriva el caso al administrador."),

    heading2("Aparece \"Estado: suspendido\" o \"Estado: inactivo\""),
    bullet("El estudiante NO puede registrar asistencia. Su cuenta está bloqueada por el administrador."),
    bullet("Infórmale al estudiante que debe regularizar su situación con la administración."),
    bullet("No intentes forzar el registro por Registro Rápido: el sistema también lo bloqueará."),

    heading2("Olvidé mi contraseña"),
    bullet("Usa el enlace \"¿Olvidaste tu contraseña?\" en la pantalla de login."),
    bullet("Escribe tu usuario, completa el formulario con tu nombre y motivo, y envía la solicitud."),
    bullet("El administrador restablecerá tu contraseña en máximo 24 horas hábiles."),
    bullet("Si es urgente (comienza tu turno), llama directamente al administrador: +502 2222-3333."),

    heading2("El sistema se quedó congelado"),
    bullet("Presiona F5 para refrescar la página. Si tienes que volver a iniciar sesión, hazlo."),
    bullet("Verifica tu conexión a internet abriendo otra pestaña con cualquier página web."),
    bullet("Si el problema persiste y tienes estudiantes esperando, anota los carnets en una hoja y regístralos manualmente cuando el sistema vuelva a funcionar."),

    spacer(),
    tip("Antes de cada turno, verifica que el sistema funcione correctamente: inicia sesión, abre el escáner QR, confirma que la cámara activa. Es mejor detectar problemas antes de que lleguen los estudiantes."),
  ];
}

function buildCierre() {
  return [
    heading1("8. Buenas Prácticas del Guardia"),
    body("Para que tu trabajo sea eficiente y el sistema funcione correctamente:"),

    heading2("Al inicio del turno"),
    bullet("Inicia sesión y verifica que la cámara funcione."),
    bullet("Revisa que el historial del día esté actualizado (si relevas a otro guardia)."),
    bullet("Ten a mano una libreta y bolígrafo por si el sistema falla y necesitas anotar carnets manualmente."),

    heading2("Durante el turno"),
    bullet("Mantén el dispositivo conectado a la corriente si es posible (la cámara consume batería)."),
    bullet("No dejes el dispositivo desatendido con la sesión iniciada. Si necesitas ausentarte, cierra sesión."),
    bullet("Si un estudiante reporta problemas con su QR, anota su carnet y repórtalo al administrador al final del turno."),

    heading2("Al final del turno"),
    bullet("Exporta el historial del día (sección 6) si tu institución lo requiere."),
    bullet("Cierra sesión explícitamente con el botón \"Cerrar Sesión\"."),
    bullet("Si relevas a otro guardia, infórmale de cualquier incidencia (estudiantes con problemas, cámara lenta, etc.)."),

    heading2("Contacto"),
    body("Para cualquier problema técnico que no puedas resolver con esta guía, contacta al administrador del sistema. Si el administrador no está disponible y el problema impide registrar asistencias, anota los carnets en una hoja para registrarlos posteriormente."),

    spacer(),
    tip("Tu trabajo es clave para que el sistema funcione. Un buen guardia mantiene el ritmo de escaneo, verifica los datos, y reporta problemas a tiempo. ¡Gracias por tu dedicación!"),
  ];
}

// === ENSAMBLAJE ===
async function main() {
  console.log("Generando guía visual del guardia...");

  const bodyChildren = [
    ...buildIntroduccion(),
    ...buildLogin(),
    ...buildRecuperarPassword(),
    ...buildEscanearQR(),
    ...buildRegistroRapido(),
    ...buildHistorial(),
    ...buildExportar(),
    ...buildProblemas(),
    ...buildCierre(),
  ];

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1080, bottom: 1080, left: 1080, right: 1080 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Guía Visual del Guardia",
    description: "Manual dinámico con capturas reales para el guardia de seguridad",
    styles: {
      default: {
        document: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 22, color: "000000" },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 36, bold: true, color: "000000" },
          paragraph: { spacing: { before: 480, after: 240, line: 312 } },
        },
        heading2: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 28, bold: true, color: AZUL },
          paragraph: { spacing: { before: 360, after: 160, line: 312 } },
        },
        heading3: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 24, bold: true, color: "000000" },
          paragraph: { spacing: { before: 240, after: 100, line: 312 } },
        },
      },
    },
    sections: [
      {
        properties: { page: { size: pageSize, margin: coverMargin } },
        children: buildCover(),
      },
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: {
            size: pageSize, margin: pageMargin,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        footers: { default: makeFooter() },
        children: bodyChildren,
      },
    ],
  });

  console.log("Empaquetando...");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buffer);
  console.log(`✅ Guía visual del guardia generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
