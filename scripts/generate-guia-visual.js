/**
 * generate-guia-visual.js — Guía de usuario VISUAL y DINÁMICA con capturas reales.
 * Estilo moderno: paleta corporativa, capturas grandes, texto resumido.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { imageSize } = require("image-size");

const OUT = "/home/z/my-project/download/Guia_Visual_Administrador.docx";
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

// ============================================================
// HELPERS
// ============================================================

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

// Caja de color (nota/tip/advertencia)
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
            new TextRun({
              text: label + " ", bold: true, size: 22, color: labelColor,
              font: { ascii: "Calibri", eastAsia: "Calibri" },
            }),
            new TextRun({
              text, size: 22, color: "000000",
              font: { ascii: "Calibri", eastAsia: "Calibri" },
            }),
          ],
        })],
      })],
    })],
  });
}

const nota = (t) => colorBox("ℹ NOTA:", t, BG_AZUL, AZUL, AZUL_OSCURO);
const tip = (t) => colorBox("✓ TIP:", t, BG_VERDE, VERDE, "3F8A33");
const adv = (t) => colorBox("⚠ ATENCIÓN:", t, BG_AMARILLO, AMARILLO, "B07A1F");

// Imagen grande (captura de pantalla)
function screenshot(filepath, caption, widthPx = 600) {
  const buf = fs.readFileSync(filepath);
  const dims = imageSize(buf);
  const h = Math.round(widthPx * (dims.height / dims.width));
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 80 },
      children: [new ImageRun({
        data: buf,
        transformation: { width: widthPx, height: h },
        type: "png",
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 240 },
      children: [new TextRun({
        text: caption, italics: true, size: 18, color: GRIS,
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
  ];
}

// Pasos numerados
function paso(num, titulo, descripcion) {
  const result = [];
  result.push(new Paragraph({
    spacing: { before: 200, after: 60, line: 312 },
    children: [
      new TextRun({
        text: `${num}. `, bold: true, size: 26, color: AZUL,
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      }),
      new TextRun({
        text: titulo, bold: true, size: 26, color: "000000",
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      }),
    ],
  }));
  if (descripcion) {
    result.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { left: 360 },
      spacing: { line: 312, after: 100 },
      children: [new TextRun({
        text: descripcion, size: 22, color: "000000",
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }));
  }
  return result;
}

function spacer() {
  return new Paragraph({ spacing: { before: 80 }, children: [] });
}

// ============================================================
// PORTADA
// ============================================================
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 2500 }, children: [] }));

  // Universidad
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({
      text: "Universidad Nacional Multidisciplinaria",
      size: 32, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({
      text: "Ricardo Morales Avilés",
      size: 32, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: "000000",
    })],
  }));

  // Banner azul superior
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 24, color: AZUL, space: 0 } },
    children: [],
  }));

  // Espacio
  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));

  // Etiqueta superior
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({
      text: "GUÍA VISUAL DEL ADMINISTRADOR",
      size: 24, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" },
      color: AZUL, characterSpacing: 100,
    })],
  }));

  // Título grande
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 800, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control",
      size: 64, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 800, lineRule: "atLeast" },
    children: [new TextRun({
      text: "de Asistencia por QR",
      size: 64, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: AZUL,
    })],
  }));

  // Subtítulo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({
      text: "Manual dinámico con capturas reales del sistema",
      size: 24, italics: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
  }));

  // Banner verde inferior
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { top: { style: BorderStyle.SINGLE, size: 24, color: VERDE, space: 0 } },
    children: [],
  }));

  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));

  // Pie con metadatos
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({
      text: "Versión 1.0  ·  Julio 2026",
      size: 22, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({
      text: "Stack: Next.js 16 + Prisma + SQLite",
      size: 20, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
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

// Footer
function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "Guía Visual del Administrador  ·  ",
          size: 18, color: GRIS, font: { ascii: "Calibri", eastAsia: "Calibri" },
        }),
        new TextRun({
          children: [PageNumber.CURRENT],
          size: 18, color: AZUL, font: { ascii: "Calibri", eastAsia: "Calibri" },
        }),
      ],
    })],
  });
}

// ============================================================
// CONTENIDO DE LA GUÍA
// ============================================================
function buildIntroduccion() {
  return [
    heading1("Bienvenido a tu Guía Visual"),
    body("Esta guía te muestra, con capturas reales del sistema, cómo usar todas las funciones del administrador. Cada sección incluye una imagen grande de referencia y explicaciones cortas y directas. Está pensada para que la leas en 15 minutos y consultes rápidamente cuando tengas dudas."),
    body("El sistema tiene 6 módulos principales para el administrador: Dashboard, Estudiantes, Generar QR, Reportes, Guardias y Horario. Cada uno se explica en una sección dedicada con capturas y pasos numerados."),

    heading2("Convences visuales que usaré"),
    bullet("ℹ NOTA (caja azul): información complementaria útil para entender el contexto."),
    bullet("✓ TIP (caja verde): recomendaciones y mejores prácticas para aprovechar mejor el sistema."),
    bullet("⚠ ATENCIÓN (caja amarilla): advertencias sobre acciones que pueden causar errores o pérdida de datos."),
    spacer(),
    nota("Esta guía asume que ya tienes una cuenta de administrador activa. Si necesitas acceso, contacta al soporte técnico de la universidad."),
  ];
}

function buildLogin() {
  return [
    heading1("1. Iniciar Sesión"),
    body("Para acceder al sistema necesitas tu usuario y contraseña de administrador. El proceso es simple y rápido."),
    ...screenshot(`${SHOTS}/new_login.png`, "Pantalla de inicio de sesión actualizada. Sin credenciales visibles y con el enlace \"¿Olvidaste tu contraseña?\"."),
    ...paso(1, "Abre el sistema", "Ingresa la URL del sistema en tu navegador (Chrome o Edge recomendados)."),
    ...paso(2, "Escribe tu usuario", "En el primer campo, ingresa tu nombre de usuario asignado (ej: admin)."),
    ...paso(3, "Escribe tu contraseña", "En el segundo campo, ingresa tu contraseña. Los caracteres se ocultan por seguridad."),
    ...paso(4, "Haz clic en \"Ingresar\"", "Si las credenciales son correctas, serás llevado al Dashboard."),
    spacer(),
    adv("Si fallas 3 veces seguidas, espera unos minutos antes de reintentar. Si persiste, usa el enlace \"¿Olvidaste tu contraseña?\"."),
    tip("Por seguridad, cierra sesión cuando termines (botón en la esquina superior derecha). El sistema cierra sesión automáticamente tras 24 horas de inactividad."),
  ];
}

function buildRecuperarPassword() {
  return [
    heading1("2. Recuperar Contraseña"),
    body("Si olvidas tu contraseña, el sistema tiene un flujo de recuperación que te permite solicitar una nueva contraseña al administrador directamente desde la pantalla de login."),
    ...screenshot(`${SHOTS}/new_recuperar_paso1.png`, "Modal de recuperar contraseña — Paso 1: instrucciones y verificación de usuario."),
    heading2("Cómo recuperar tu contraseña"),
    ...paso(1, "Haz clic en \"¿Olvidaste tu contraseña?\"", "Enlace azul debajo del botón \"Ingresar\" en la pantalla de login."),
    ...paso(2, "Lee las instrucciones", "El modal explica el proceso en 4 pasos y muestra los datos de contacto del administrador."),
    ...paso(3, "Escribe tu usuario", "En el campo de texto, ingresa tu nombre de usuario para verificar que existe en el sistema."),
    ...paso(4, "Haz clic en \"Continuar\"", "El sistema verifica que tu usuario exista y esté activo."),
    ...screenshot(`${SHOTS}/new_recuperar_paso2.png`, "Paso 2: formulario para verificar tu identidad con nombre completo y motivo."),
    ...paso(5, "Completa el formulario", "Escribe tu nombre completo y el motivo de la solicitud (ej: \"Olvidé mi contraseña\")."),
    ...paso(6, "Envía la solicitud", "Haz clic en \"Enviar solicitud\". Verás una pantalla de confirmación."),
    ...screenshot(`${SHOTS}/new_recuperar_paso3_confirmacion.png`, "Paso 3: confirmación de envío con detalles de la solicitud y datos de contacto."),
    heading2("¿Qué pasa después?"),
    body("El administrador recibirá tu solicitud en su panel de \"Solicitudes\". La revisará y, si todo está correcto, restablecerá tu contraseña. Recibirás la nueva contraseña temporal a través del canal institucional (correo o llamada) dentro de las 24 horas hábiles."),
    spacer(),
    nota("El sistema limita a 3 solicitudes pendientes por usuario. Si ya tienes 3 solicitudes sin atender, debes esperar a que el administrador las procese o contactarlo directamente."),
    adv("Si necesitas acceso urgente (no puedes esperar 24 horas), llama directamente al administrador: +502 2222-3333."),
  ];
}

function buildDashboard() {
  return [
    heading1("3. Dashboard"),
    body("El Dashboard es tu pantalla principal. Aquí ves en tiempo real cuántos estudiantes han ingresado, cuántos llegaron tarde, y los últimos registros. Es como el \"tablero de control\" del sistema."),
    ...screenshot(`${SHOTS}/03_dashboard.png`, "Dashboard del administrador con KPIs y tabla de últimos registros."),
    heading2("Qué verás en el Dashboard"),
    bullet("KPIs en la parte superior: total de entradas, salidas, puntuales y tardías del día actual."),
    bullet("Tabla de últimos registros: los 10 registros más recientes, actualizados automáticamente."),
    bullet("Badges visuales: verde \"PUNTUAL\", amarillo \"TARDÍA\", azul \"QR\", gris \"MANUAL\"."),
    bullet("Filtros: por rango de fechas, carrera, tipo, y puntualidad (encima de la tabla)."),
    heading2("Cómo interpretar los KPIs"),
    body("Los 4 indicadores se actualizan solos cada vez que un guardia escanea un QR o registra manualmente. Solo cuentan los registros del día en curso — al cambiar el día, se reinician."),
    spacer(),
    nota("Si la tabla no se actualiza sola tras un registro nuevo, presiona F5 para refrescar. La conexión en tiempo real puede caerse por inactividad."),
    tip("Revisa el Dashboard cada mañana para verificar el comportamiento del día anterior y planificar el actual."),
  ];
}

function buildEstudiantes() {
  return [
    heading1("4. Gestión de Estudiantes"),
    body("Aquí creas, editas, buscas y eliminas los estudiantes del sistema. Cada estudiante tiene un carnet único que se codifica en su QR. Es el módulo que más usarás al inicio de cada semestre."),
    ...screenshot(`${SHOTS}/04_estudiantes.png`, "Lista de estudiantes registrados con búsqueda y filtros."),
    heading2("Buscar un estudiante"),
    ...paso(1, "Escribe en la barra de búsqueda", "Puedes buscar por carnet, nombre, o apellido. Los resultados se filtran en tiempo real."),
    ...paso(2, "Usa filtros opcionales", "Filtra por carrera o estado (activo, inactivo, suspendido) si lo necesitas."),
    heading2("Crear un nuevo estudiante"),
    ...screenshot(`${SHOTS}/09_estudiante_nuevo_form.png`, "Formulario para crear un nuevo estudiante con todos los campos."),
    ...paso(1, "Haz clic en \"Nuevo Estudiante\"", "Botón ubicado arriba a la derecha de la lista."),
    ...paso(2, "Completa los campos obligatorios", "Carnet (único), nombre, apellido, carrera, correo. Sin estos no se puede guardar."),
    ...paso(3, "Completa los campos opcionales", "Teléfono, foto, color de tarjeta, plantilla de credencial. Recomendados pero no bloqueantes."),
    ...paso(4, "Haz clic en \"Guardar\"", "El sistema valida y, si todo está bien, crea el estudiante y genera su QR automáticamente."),
    spacer(),
    adv("El carnet debe ser único. Si intentas crear un estudiante con un carnet ya existente, el sistema mostrará un error."),
    tip("Si necesitas bloquear a un estudiante sin perder su historial, cambia su estado a \"suspendido\" en lugar de eliminarlo."),
  ];
}

function buildGenerarQR() {
  return [
    heading1("5. Generar QR"),
    body("Este módulo te permite generar códigos QR para estudiantes individuales o en lote. El QR contiene el carnet del estudiante y es lo que el guardia escanea para registrar la asistencia."),
    ...screenshot(`${SHOTS}/05_generar_qr.png`, "Módulo de generación de códigos QR para credenciales estudiantiles."),
    heading2("Cuándo usarlo"),
    bullet("Al inicio del semestre: para generar QR masivos de todos los estudiantes nuevos."),
    bullet("Cuando un estudiante pierde su credencial: para imprimirle una nueva."),
    bullet("Cuando se actualiza el carnet de un estudiante (raro): el QR anterior deja de funcionar."),
    heading2("Proceso básico"),
    ...paso(1, "Selecciona el estudiante o grupo", "Puedes generar QR individual por carnet, o en lote por carrera."),
    ...paso(2, "Elige la plantilla", "6 plantillas disponibles: minimalista, zona-verde, clásico, moderno, corporativo, personalizado."),
    ...paso(3, "Descarga o imprime", "El sistema genera un PDF listo para imprimir en formato credencial."),
    spacer(),
    tip("Usa la opción de generación masiva al inicio del semestre para ahorrar tiempo. Imprime todas las credenciales de una carrera en un solo PDF."),
  ];
}

function buildReportes() {
  return [
    heading1("6. Reportes"),
    body("El módulo de reportes te permite generar informes de asistencia por rango de fechas, carrera, o estudiante específico. Puedes verlos en pantalla o exportarlos a Excel y Word para enviar a coordinación académica."),
    ...screenshot(`${SHOTS}/06_reportes.png`, "Módulo de reportes con filtros y tabla de resultados."),
    heading2("Tipos de reporte"),
    bullet("General: todos los registros en un rango de fechas. Útil para reportes mensuales."),
    bullet("Por estudiante: historial completo de un estudiante. Útil para citaciones o justificaciones."),
    bullet("Por carrera: registros filtrados por una carrera específica. Útil para coordinadores de carrera."),
    heading2("Exportar a Excel o Word"),
    ...paso(1, "Genera el reporte en pantalla", "Aplica los filtros y verifica que la tabla tenga datos."),
    ...paso(2, "Haz clic en \"Exportar a Excel\" o \"Exportar a Word\"", "Botones ubicados arriba de la tabla de resultados."),
    ...paso(3, "Guarda el archivo descargado", "El navegador te preguntará si guardar o abrir. Recomendado: guardar."),
    ...paso(4, "Abre y revisa", "Abre el archivo en Excel, LibreOffice Calc, Word, o Google Docs/Sheets."),
    spacer(),
    adv("Si el reporte sale vacío, revisa el rango de fechas (la fecha inicio debe ser anterior a la fecha fin) y los filtros aplicados."),
    tip("Para reportes oficiales que no deben modificarse, exporta a Word y luego guárdalo como PDF desde Word."),
  ];
}

function buildGuardias() {
  return [
    heading1("7. Gestión de Guardias"),
    body("Aquí gestionas los usuarios del sistema: administradores y guardias de seguridad. Puedes crear nuevas cuentas, cambiar contraseñas, o suspender usuarios cuando sea necesario."),
    ...screenshot(`${SHOTS}/07_guardias.png`, "Lista de usuarios del sistema con sus roles y estados."),
    heading2("Crear un nuevo usuario"),
    ...paso(1, "Haz clic en \"Nuevo Usuario\"", "Botón ubicado arriba de la lista de usuarios."),
    ...paso(2, "Completa los datos", "Usuario (único), nombre completo, rol (admin o guardia), contraseña inicial."),
    ...paso(3, "Guarda", "El nuevo usuario podrá iniciar sesión inmediatamente."),
    heading2("Diferencia entre roles"),
    bullet("Administrador: acceso completo. Ve y puede modificar todo: dashboard, estudiantes, reportes, horario, usuarios."),
    bullet("Guardia: acceso limitado. Solo ve el escáner QR y el registro manual. No puede gestionar estudiantes ni ver reportes completos."),
    spacer(),
    adv("Comparte la contraseña inicial del nuevo usuario por un canal seguro, nunca por correo sin cifrar."),
    tip("Revisa periódicamente la lista de usuarios y desactiva las cuentas de guardias que ya no laboran en la institución."),
  ];
}

function buildHorario() {
  return [
    heading1("8. Configuración de Horario"),
    body("Aquí defines la hora oficial de entrada y la tolerancia en minutos. Esta configuración determina qué registros se marcan como PUNTUAL o TARDÍA. Es una de las configuraciones más importantes del sistema."),
    ...screenshot(`${SHOTS}/08_horario.png`, "Configuración de horario con selector AM/PM y tolerancia en minutos."),
    heading2("Cómo funciona la puntualidad"),
    body("El sistema calcula una \"hora límite\" sumando la hora de entrada + la tolerancia. Si un estudiante llega antes o en el límite, es PUNTUAL. Si llega después, es TARDÍA."),
    body("Ejemplo: con hora de entrada 7:00 AM y tolerancia 15 minutos, el límite es 7:15 AM. Una entrada a las 7:10 es PUNTUAL; una a las 7:20 es TARDÍA."),
    heading2("Cómo cambiar la configuración"),
    ...paso(1, "Selecciona la hora", "Usa los selectores de hora (1-12) y minutos (00, 05, 10, ..., 55)."),
    ...paso(2, "Elige AM o PM", "Haz clic en el botón AM (antes del mediodía) o PM (después del mediodía)."),
    ...paso(3, "Ajusta la tolerancia", "Escribe el número de minutos de gracia (entre 0 y 120). Recomendado: 10-15 min."),
    ...paso(4, "Guarda los cambios", "Haz clic en \"Guardar Configuración\". Verás un mensaje verde de confirmación."),
    spacer(),
    adv("Verifica siempre el badge AM/PM antes de guardar. Es el error más común: configurar 7:00 AM pensando en una clase vespertina (que sería 7:00 PM)."),
    nota("Los cambios solo afectan a los registros NUEVOS. Los registros históricos conservan la puntualidad calculada al momento de su creación."),
    tip("Revisa la configuración de horario al inicio de cada semestre para asegurarte de que coincide con los horarios oficiales de clase."),
  ];
}

function buildSolicitudes() {
  return [
    heading1("9. Solicitudes de Recuperación"),
    body("Cuando un usuario (admin o guardia) olvida su contraseña, puede solicitar recuperación desde la pantalla de login. Esas solicitudes llegan a este módulo, donde puedes verlas, atenderlas y restablecer la contraseña directamente."),
    ...screenshot(`${SHOTS}/new_admin_solicitudes.png`, "Vista de Solicitudes del administrador con tarjetas de cada solicitud y opciones para restablecer o rechazar."),
    heading2("Cómo atender una solicitud"),
    ...paso(1, "Ve a \"Solicitudes\" en el menú lateral", "Verás el conteo de solicitudes pendientes en el badge del menú."),
    ...paso(2, "Filtra por \"Pendientes\"", "Por defecto se muestran solo las pendientes. Puedes ver todas o solo atendidas con los filtros."),
    ...paso(3, "Revisa los datos del solicitante", "Cada tarjeta muestra: nombre, username, motivo, fecha, IP, y datos del usuario verificado."),
    ...paso(4, "Verifica la identidad", "Confirma que el nombre completo proporcionado coincide con el del usuario registrado en el sistema."),
    ...paso(5, "Restablece la contraseña", "Haz clic en \"Restablecer contraseña\", escribe la nueva contraseña temporal (mín. 6 caracteres), y confirma."),
    ...paso(6, "Comunica la nueva contraseña", "Entrega la contraseña temporal al usuario a través de un canal seguro (correo institucional o llamada)."),
    heading2("Si necesitas rechazar una solicitud"),
    body("Si la solicitud es sospechosa o los datos no coinciden, haz clic en \"Rechazar\". La solicitud se marca como rechazada y queda registrada para auditoría."),
    spacer(),
    adv("Nunca restablezcas una contraseña sin verificar primero que el nombre completo proporcionado coincide con el del usuario registrado. Esto previene suplantaciones."),
    tip("El sistema registra la IP y el User-Agent de cada solicitud para auditoría. Si ves solicitudes desde IPs inusuales, verifica antes de atender."),
  ];
}

function buildProblemasFrecuentes() {
  return [
    heading1("10. Problemas Frecuentes"),
    body("Soluciones rápidas a los problemas más comunes que puedes encontrar."),

    heading2("No puedo iniciar sesión"),
    bullet("Verifica que escribes usuario y contraseña exactamente como te los dieron (respeta mayúsculas/minúsculas)."),
    bullet("Si olvidaste tu contraseña, usa el enlace \"¿Olvidaste tu contraseña?\" para solicitar recuperación."),
    bullet("Verifica tu conexión a internet abriendo otra página web."),

    heading2("El Dashboard no se actualiza en tiempo real"),
    bullet("Presiona F5 para refrescar la página. La conexión WebSocket puede haberse caído por inactividad."),
    bullet("Verifica que no tienes bloqueadores de contenido activos en el navegador."),
    bullet("Si el problema persiste y afecta a todos los usuarios, contacta al soporte técnico."),

    heading2("Las tardías no se marcan correctamente"),
    bullet("Revisa la configuración de Horario: el badge AM/PM es el error más común."),
    bullet("Si cambiaste el horario recientemente, los registros anteriores conservan su valor original (es intencional)."),
    bullet("Si el problema persiste, contacta al soporte técnico para verificar la zona horaria del servidor."),

    heading2("Los reportes salen vacíos"),
    bullet("Verifica que la fecha inicio sea anterior a la fecha fin."),
    bullet("Quita los filtros opcionales y reintenta para descartar filtros muy restrictivos."),
    bullet("Verifica en el Dashboard que hubo registros en el período seleccionado."),

    heading2("Un estudiante no aparece en el sistema"),
    bullet("Cambia el filtro de estado a \"todos\" por si está suspendido o inactivo."),
    bullet("Verifica que estás escribiendo el carnet correctamente."),
    bullet("Si nunca fue creado, créalo siguiendo los pasos de la sección 4."),

    heading2("Recibí una solicitud de recuperación sospechosa"),
    bullet("Verifica que el nombre completo proporcionado coincide con el del usuario registrado."),
    bullet("Revisa la IP y User-Agent de la solicitud para detectar anomalías."),
    bullet("Si tienes dudas, rechaza la solicitud y contacta directamente al usuario para confirmar."),

    spacer(),
    tip("Antes de contactar a soporte técnico, toma captura de pantalla del problema. Acelera mucho la resolución."),
  ];
}

function buildCierre() {
  return [
    heading1("11. Buenas Prácticas"),
    body("Para sacar el máximo provecho del sistema y evitar problemas a largo plazo:"),

    heading2("Backups periódicos"),
    body("Pide al soporte técnico que realice copias de seguridad de la base de datos al menos una vez por semana. La BD es un único archivo, así que el backup es rápido y simple."),

    heading2("Revisión del horario"),
    body("Al inicio de cada semestre, verifica que la configuración de horario coincide con los horarios oficiales. Cualquier cambio debe comunicarse al personal de guardia para evitar inconsistencias."),

    heading2("Gestión responsable de datos"),
    body("El sistema almacena información personal de estudiantes (nombres, correos, fotos). Accede a ella solo cuando haya razón institucional válida. No compartas tus credenciales con nadie."),

    heading2("Atención de solicitudes de recuperación"),
    body("Revisa diariamente el módulo de Solicitudes para atender a tiempo las peticiones de los usuarios. Restablece contraseñas solo tras verificar la identidad del solicitante."),

    heading2("Monitoreo de puntualidad"),
    body("Genera reportes mensuales y revisa patrones: carreras con muchas tardías, días de la semana con peor puntualidad, etc. Esta información puede informar decisiones académicas."),

    heading2("Contacto técnico"),
    body("Para cualquier problema no resuelto con esta guía, contacta al soporte técnico con: descripción del problema, fecha y hora, captura de pantalla si aplica, y tu nombre de usuario."),

    spacer(),
    tip("Esta guía se actualiza periódicamente. Consulta la versión más reciente antes de reportar problemas."),
  ];
}

// ============================================================
// ENSAMBLAJE
// ============================================================
async function main() {
  console.log("Generando guía visual...");

  const bodyChildren = [
    ...buildIntroduccion(),
    ...buildLogin(),
    ...buildRecuperarPassword(),
    ...buildDashboard(),
    ...buildEstudiantes(),
    ...buildGenerarQR(),
    ...buildReportes(),
    ...buildGuardias(),
    ...buildHorario(),
    ...buildSolicitudes(),
    ...buildProblemasFrecuentes(),
    ...buildCierre(),
  ];

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1080, bottom: 1080, left: 1080, right: 1080 };  // márgenes más pequeños
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Guía Visual del Administrador",
    description: "Manual dinámico con capturas reales del sistema",
    styles: {
      default: {
        document: {
          run: {
            font: { ascii: "Calibri", eastAsia: "Calibri" },
            size: 22, color: "000000",
          },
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
  console.log(`✅ Guía visual generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
