/**
 * generate-album-capturas.js — Documento solo con capturas del sistema en uso,
 * explicación rápida por cada una (qué es, qué se usó, cómo se usa).
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { imageSize } = require("image-size");

const OUT = "/home/z/my-project/download/Album_Capturas_Sistema.docx";
const SHOTS = "/home/z/my-project/download/imgs/screenshots";

const AZUL = "009DD5";
const VERDE = "5AB24B";
const GRIS = "706F6F";
const NEGRO = "000000";
const BG_AZUL = "E6F4FA";
const BG_VERDE = "EAF6E5";
const BG_GRIS = "F5F8FA";

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };

// ============================================================
// HELPERS
// ============================================================

// Título de sección grande
function sectionTitle(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 200, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 36, color: NEGRO,
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}

// Subtítulo numerado de captura
function captionTitle(num, title) {
  return new Paragraph({
    spacing: { before: 360, after: 100, line: 312 },
    children: [
      new TextRun({
        text: `Captura ${num} — `,
        bold: true, size: 26, color: AZUL,
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      }),
      new TextRun({
        text: title, bold: true, size: 26, color: NEGRO,
        font: { ascii: "Calibri", eastAsia: "Calibri" },
      }),
    ],
  });
}

// Caja de información (qué es, qué se usó, cómo se usa)
function infoBox(queEs, queSeUsa, comoSeUsa) {
  const filas = [
    { label: "QUÉ ES", text: queEs, bg: BG_AZUL, color: AZUL },
    { label: "QUÉ SE USÓ", text: queSeUsa, bg: BG_VERDE, color: "3F8A33" },
    { label: "CÓMO SE USA", text: comoSeUsa, bg: BG_GRIS, color: "404040" },
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "D0D3D6" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "D0D3D6" },
      left: { style: BorderStyle.SINGLE, size: 4, color: "D0D3D6" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "D0D3D6" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E0E2E5" },
      insideVertical: NB,
    },
    rows: filas.map(fila => new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 22, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, fill: fila.bg },
          margins: { top: 100, bottom: 100, left: 200, right: 100 },
          borders: noBorders,
          children: [new Paragraph({
            spacing: { line: 280 },
            children: [new TextRun({
              text: fila.label, bold: true, size: 18, color: fila.color,
              font: { ascii: "Calibri", eastAsia: "Calibri" },
              characterSpacing: 40,
            })],
          })],
        }),
        new TableCell({
          width: { size: 78, type: WidthType.PERCENTAGE },
          margins: { top: 100, bottom: 100, left: 150, right: 200 },
          borders: noBorders,
          children: [new Paragraph({
            alignment: AlignmentType.JUSTIFIED,
            spacing: { line: 300 },
            children: [new TextRun({
              text: fila.text, size: 22, color: NEGRO,
              font: { ascii: "Calibri", eastAsia: "Calibri" },
            })],
          })],
        }),
      ],
    })),
  });
}

// Imagen grande centrada
function bigImage(filepath, widthPx = 560) {
  const buf = fs.readFileSync(filepath);
  const dims = imageSize(buf);
  const h = Math.round(widthPx * (dims.height / dims.width));
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [new ImageRun({
      data: buf,
      transformation: { width: widthPx, height: h },
      type: "png",
    })],
  });
}

// Pie de imagen pequeño
function imageCaption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 240 },
    children: [new TextRun({
      text, italics: true, size: 18, color: GRIS,
      font: { ascii: "Calibri", eastAsia: "Calibri" },
    })],
  });
}

// Separador entre capturas
function separator() {
  return new Paragraph({
    spacing: { before: 240, after: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: AZUL, space: 4 } },
    children: [],
  });
}

// ============================================================
// PORTADA
// ============================================================
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 3000 }, children: [] }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
    children: [new TextRun({
      text: "Universidad Nacional Multidisciplinaria",
      size: 30, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({
      text: "Ricardo Morales Avilés",
      size: 30, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: NEGRO,
    })],
  }));

  // Banner azul superior
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 24, color: AZUL, space: 0 } },
    children: [],
  }));
  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({
      text: "ÁLBUM DE CAPTURAS",
      size: 28, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" },
      color: AZUL, characterSpacing: 100,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control",
      size: 56, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: NEGRO,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "de Asistencia por QR",
      size: 56, bold: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: AZUL,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({
      text: "Recorrido visual por todas las pantallas del sistema en operación, con explicación rápida de qué son, qué tecnologías las soportan y cómo se utilizan.",
      size: 22, italics: true, font: { ascii: "Calibri", eastAsia: "Calibri" }, color: GRIS,
    })],
  }));

  // Banner verde inferior
  children.push(new Paragraph({
    spacing: { before: 100, after: 0 },
    border: { top: { style: BorderStyle.SINGLE, size: 24, color: VERDE, space: 0 } },
    children: [],
  }));
  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));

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
      text: "Stack: Next.js 16 + Prisma + SQLite + Socket.io",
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
          text: "Álbum de Capturas  ·  ",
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
// CONTENIDO DEL ÁLBUM
// ============================================================
function buildIntroduccion() {
  return [
    sectionTitle("Introducción"),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [new TextRun({
        text: "Este documento presenta un recorrido visual por todas las pantallas del Sistema de Control de Asistencia Estudiantil por QR en operación. Cada captura se acompaña de una explicación rápida dividida en tres preguntas: QUÉ ES, QUÉ SE USÓ para construir esa pantalla, y CÓMO SE USA en la operación diaria.",
        size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [new TextRun({
        text: "El sistema cubre 10 vistas principales: Login, Dashboard, Estudiantes, Generar QR, Buscador QR, Reportes, Guardias/Usuarios, Horario para el administrador; y Lector QR, Registro Rápido para el guardia. En total son 17 capturas que muestran cada apartado del sistema.",
        size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [
        new TextRun({ text: "Stack tecnológico: ", bold: true, size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
        new TextRun({ text: "Next.js 16, React 18, TypeScript, Prisma ORM, SQLite, JWT, Socket.io, html5-qrcode, Tailwind CSS, Lucide Icons. Todas las capturas son reales, tomadas con Playwright automatizando el navegador.", size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" } }),
      ],
    }),
  ];
}

// Helper para crear una captura completa (título + imagen + caja info)
function captura(num, titulo, imagePath, queEs, queSeUsa, comoSeUsa) {
  return [
    captionTitle(num, titulo),
    bigImage(imagePath, 580),
    imageCaption(`Captura ${num}: ${titulo}`),
    infoBox(queEs, queSeUsa, comoSeUsa),
    separator(),
  ];
}

function buildCapturasLogin() {
  return [
    sectionTitle("1. Pantalla de Login"),
    ...captura(
      "1.1", "Login vacío (estado inicial)",
      `${SHOTS}/album_01_login_vacio.png`,
      "Pantalla inicial del sistema. Se accede sin autenticación. Muestra el logo de la universidad, el título de la aplicación y dos campos de entrada: usuario y contraseña. Debajo hay un botón grande 'Ingresar' que se habilita cuando ambos campos tienen contenido.",
      "React con componentes funcionales y hooks (useState, useEffect). LoginView.tsx en src/views/. Tailwind CSS y CSS inline con la paleta corporativa (#009DD5 azul, #5AB24B verde). Íconos de Lucide React (User, Lock). El fondo usa un gradiente lineal con la paleta institucional.",
      "Al abrir el sistema en el navegador, esta es la primera pantalla que aparece. El usuario debe escribir su nombre de usuario en el primer campo y su contraseña en el segundo. Los caracteres de la contraseña se ocultan automáticamente por seguridad. Al hacer clic en 'Ingresar' (o presionar Enter), el sistema valida las credenciales contra el endpoint POST /api/auth y redirige al Dashboard (si es admin) o al Lector QR (si es guardia)."
    ),
    ...captura(
      "1.2", "Login con credenciales de admin",
      `${SHOTS}/album_02_login_admin_lleno.png`,
      "Mismo formulario de login pero con las credenciales del administrador ya ingresadas en los campos. El botón 'Ingresar' está listo para ser presionado.",
      "Componente LoginView.tsx con estado React (useState) que actualiza el valor de los inputs en tiempo real. Validación en el cliente antes de enviar: si algún campo está vacío, muestra un error. Autenticación vía fetch al endpoint POST /api/auth con cuerpo JSON {username, password}.",
      "Para acceder como administrador: escribe 'admin' en el campo usuario y 'adminpassword' en el campo contraseña. Presiona 'Ingresar'. Si las credenciales son correctas, el sistema devuelve un token JWT que se almacena en localStorage y redirige al Dashboard. Si son incorrectas, muestra un mensaje rojo de error debajo del formulario."
    ),
    ...captura(
      "1.3", "Login con credenciales de guardia",
      `${SHOTS}/album_03_login_guardia_lleno.png`,
      "Formulario de login con las credenciales del guardia 'jose.cordonero' ya ingresadas. Visualmente idéntico al login de admin — la diferencia de rol se procesa en el servidor al validar el token.",
      "Mismo componente LoginView.tsx. La distinción admin/guardia se hace en el servidor (auth.ts) consultando el campo 'rol' de la tabla usuarios en SQLite. El JWT incluye el rol en el payload, lo que permite al frontend decidir a qué vista redirigir tras el login exitoso.",
      "Para acceder como guardia: escribe 'jose.cordonero' en usuario y '12345' en contraseña. Tras 'Ingresar', el sistema redirige automáticamente al Lector QR (la única vista del guardia además del Registro Rápido). El guardia no puede ver el Dashboard ni gestionar estudiantes — el menú lateral solo muestra sus dos vistas permitidas."
    ),
  ];
}

function buildCapturasAdmin() {
  return [
    sectionTitle("2. Vistas del Administrador"),

    ...captura(
      "2.1", "Dashboard principal",
      `${SHOTS}/album_04_dashboard.png`,
      "Pantalla principal del administrador tras el login. Muestra 4 KPIs en la parte superior (entradas, salidas, puntuales, tardías del día) y una tabla con los últimos 10 registros de asistencia. Los KPIs y la tabla se actualizan en tiempo real vía WebSocket cada vez que un guardia escanea un QR.",
      "Componente DashboardView.tsx. KPIs como tarjetas con números grandes en color azul (#009DD5). Tabla three-line con badges de colores: verde PUNTUAL, amarillo TARDÍA, azul QR, gris MANUAL. Hook useWebSocket (src/lib/useWebSocket.ts) que conecta con el servidor Socket.io en el puerto 3003 para recibir eventos 'asistencia:registrada'.",
      "El Dashboard se carga automáticamente al iniciar sesión como admin. No requiere acción manual para actualizar: cada vez que un guardia registra una asistencia, los KPIs suben y la tabla agrega el registro al inicio. Para filtrar por rango de fechas, carrera o tipo, usa los controles superiores. Para refrescar manualmente, presiona F5 (útil si la conexión WebSocket se cae por inactividad)."
    ),

    ...captura(
      "2.2", "Gestión de Estudiantes (lista)",
      `${SHOTS}/album_05_estudiantes_lista.png`,
      "Lista completa de estudiantes registrados en el sistema. Cada fila muestra: carnet, nombre completo, carrera, correo, estado (activo/inactivo/suspendido) y botones de acción (editar, eliminar, generar credencial). Arriba hay una barra de búsqueda y filtros por carrera y estado.",
      "Componente EstudiantesView.tsx. Tabla con CSS Grid para responsividad. Consulta el endpoint GET /api/estudiantes que retorna un array JSON desde Prisma. Búsqueda en tiempo real en el frontend filtrando el array ya cargado. Badges de estado con colores: verde activo, amarillo suspendido, gris inactivo.",
      "Para buscar: escribe en la barra superior (por carnet, nombre o apellido). Para crear un nuevo estudiante: haz clic en el botón 'Nuevo Estudiante' arriba a la derecha. Para editar uno existente: haz clic en el ícono de lápiz en su fila. Para eliminar: ícono de papelera (con confirmación). Para generar su credencial con QR: ícono de carnet. Para filtrar por carrera o estado: usa los dropdowns superiores."
    ),

    ...captura(
      "2.3", "Formulario nuevo estudiante (vacío)",
      `${SHOTS}/album_06_estudiantes_nuevo_vacio.png`,
      "Modal que se abre al hacer clic en 'Nuevo Estudiante'. Muestra todos los campos del formulario: carnet, nombre, apellido, carrera, correo, teléfono, foto, color de tarjeta, plantilla de credencial. Los campos obligatorios están marcados.",
      "Modal implementado con un overlay fijo (position: fixed) y backdrop semi-transparente. Componente del mismo EstudiantesView.tsx. Inputs con la clase 'input-glass' para el estilo glassmorphism. Selectores para color de tarjeta (6 opciones) y plantilla (6 opciones). Carga de foto vía FileReader para convertir a base64.",
      "Completa los campos obligatorios (carnet, nombre, apellido, carrera, correo). Opcionalmente añade teléfono, foto y selecciona color de tarjeta y plantilla. El carnet debe ser único — si ya existe, el sistema mostrará un error. Al hacer clic en 'Guardar', el sistema valida, crea el estudiante en la BD vía POST /api/estudiantes, y genera automáticamente su código QR. Para cerrar sin guardar: botón 'Cancelar' o presiona Escape."
    ),

    ...captura(
      "2.4", "Formulario nuevo estudiante (llenado)",
      `${SHOTS}/album_07_estudiantes_nuevo_lleno.png`,
      "El mismo modal anterior pero con todos los campos ya completados con datos de prueba: carnet 'EST-2026-TEST', nombre 'Carlos Manuel', apellido 'Mendoza López', correo institucional. Listo para presionar 'Guardar'.",
      "Mismo modal de EstudiantesView.tsx. Estado de React (useState) que actualiza los valores al escribir. Validación en el cliente: el correo debe tener formato válido, el carnet no debe contener espacios. La foto se carga como base64 directamente en el campo (no se sube a servidor).",
      "Tras completar todos los campos requeridos, presiona 'Guardar'. El sistema validará que: el carnet no exista ya, el correo tenga formato válido, los campos obligatorios no estén vacíos. Si todo es correcto, verás un mensaje de éxito y el nuevo estudiante aparecerá al inicio de la lista. Si hay errores, se mostrarán en rojo debajo de los campos correspondientes."
    ),

    ...captura(
      "2.5", "Generar QR (credenciales)",
      `${SHOTS}/album_08_generar_qr.png`,
      "Módulo para generar códigos QR de estudiantes individuales o en lote. Permite generar una credencial con QR a partir del carnet del estudiante, con opción de elegir plantilla y descargar o imprimir directamente.",
      "Componente GeneradorQrView.tsx. Usa la librería 'qrcode' (npm) para generar el QR como data URL en el frontend, sin necesidad de llamada al servidor. Las 6 plantillas de credencial son componentes React con estilos inline. La descarga usa el elemento canvas.toDataURL() para producir un PNG descargable.",
      "Para generar una credencial individual: escribe el carnet del estudiante, elige la plantilla deseada, y haz clic en 'Generar'. Para generar en lote (toda una carrera): selecciona la carrera en el dropdown y presiona 'Generar Lote'. El sistema producirá un PDF con todas las credenciales listas para imprimir. Para imprimir directamente: usa el botón 'Imprimir' que abre el diálogo de impresión del navegador."
    ),

    ...captura(
      "2.6", "Reportes (vacío)",
      `${SHOTS}/album_10_reportes_vacio.png`,
      "Módulo de reportes recién abierto, sin filtros aplicados y sin datos en la tabla. Muestra los controles: rango de fechas (fecha inicio, fecha fin), filtros por carrera y tipo, y los botones de exportación a Excel y Word (deshabilitados hasta que haya datos).",
      "Componente ReportesView.tsx. Inputs de fecha con type='date' nativos del navegador. Endpoint GET /api/asistencias/reportes/general recibe los query params (fechaInicio, fechaFin, carrera, tipo) y retorna un array JSON. Exportación a Excel con 'exceljs' y a Word con 'docx', ambos generados en el servidor y descargados como blob.",
      "Selecciona la fecha de inicio y la fecha de fin. Opcionalmente filtra por carrera o tipo de registro. Haz clic en 'Generar' o 'Filtrar' para ver los resultados en la tabla inferior. Si la tabla está vacía, verifica que la fecha inicio sea anterior a la fecha fin y que existan registros en ese rango. Una vez que la tabla tenga datos, los botones 'Exportar a Excel' y 'Exportar a Word' se habilitan."
    ),

    ...captura(
      "2.7", "Reportes con datos",
      `${SHOTS}/album_11_reportes_con_datos.png`,
      "Mismo módulo de reportes después de aplicar un filtro (rango de fechas 04/07/2026 a 15/07/2026). La tabla muestra los registros encontrados con todas sus columnas: carnet, estudiante, tipo, puntualidad, hora, método. Los botones de exportación ahora están habilitados.",
      "Tabla three-line con CSS Grid. Badges de colores para puntualidad (verde PUNTUAL, amarillo TARDÍA) y método (azul QR, gris MANUAL). Hora formateada con toLocaleTimeString en zona horaria America/Guatemala. Las fechas se envían al servidor en formato ISO (YYYY-MM-DD) para evitar ambigüedades.",
      "Tras ver los datos en la tabla, puedes exportarlos: 'Exportar a Excel' genera un archivo .xlsx con columnas, estilos y fórmulas de totales; 'Exportar a Word' genera un .docx con encabezado institucional y tabla formateada. Ambos archivos se descargan automáticamente al navegador. Para reportes oficiales, exporta a Word y luego guárdalo como PDF desde Word."
    ),

    ...captura(
      "2.8", "Gestión de Guardias/Usuarios",
      `${SHOTS}/album_12_usuarios.png`,
      "Lista de todos los usuarios del sistema (administradores y guardias). Muestra: username, nombre completo, rol, estado (activo/inactivo) y fecha de creación. Permite crear nuevos usuarios, editarlos o eliminarlos.",
      "Componente UsuariosView.tsx. Consulta el endpoint GET /api/usuarios que requiere rol admin (validado en el backend con requireRole). Creación vía POST /api/usuarios, edición vía PUT /api/usuarios/[id], eliminación vía DELETE /api/usuarios/[id]. Las contraseñas se hashean con bcryptjs antes de almacenarlas (jamás se guardan en texto plano).",
      "Para crear un nuevo usuario: clic en 'Nuevo Usuario' arriba a la derecha, completa el formulario (username único, nombre, rol, contraseña inicial), y guarda. Para editar: ícono de lápiz en la fila del usuario. Para eliminar: ícono de papelera (con confirmación). No puedes eliminar tu propia cuenta. Las contraseñas nuevas se hashean automáticamente con bcrypt antes de guardar."
    ),

    ...captura(
      "2.9", "Configuración de Horario",
      `${SHOTS}/album_13_horario.png`,
      "Módulo para configurar la hora oficial de entrada y la tolerancia en minutos. Usa selectores AM/PM separados para evitar ambigüedades. Muestra en tiempo real la 'hora límite' calculada (hora entrada + tolerancia) para que el admin verifique visualmente el efecto de su configuración.",
      "Componente HorarioView.tsx. Tres controles: selector de hora (1-12), selector de minutos (00, 05, 10, ..., 55), y botones AM/PM. Internamente convierte a formato 24h antes de enviar al endpoint PUT /api/horario. Resumen visual con badges PUNTUAL (verde) y TARDÍA (amarillo) para ilustrar el comportamiento. La función evaluarPuntualidad() usa Intl.DateTimeFormat con timeZone America/Guatemala.",
      "Selecciona la hora de entrada usando los 3 controles (hora, minutos, AM/PM). Ajusta la tolerancia en minutos (0-120, recomendado 10-15). El sistema mostrará la hora límite calculada automáticamente. Verifica el badge AM/PM (es el error más común). Haz clic en 'Guardar Configuración'. Los cambios solo afectan a los registros NUEVOS; los históricos conservan su valor original. Revisa esta configuración al inicio de cada semestre."
    ),
  ];
}

function buildCapturasGuardia() {
  return [
    sectionTitle("3. Vistas del Guardia"),

    ...captura(
      "3.1", "Lector QR (vista principal del guardia)",
      `${SHOTS}/album_14_guardia_lector_qr.png`,
      "Pantalla principal del guardia tras el login. Muestra el panel del escáner QR con un botón grande 'Iniciar escáner' y, en la parte inferior, el historial de los registros del día. Es la pantalla que el guardia ve el 90% del tiempo durante su turno.",
      "Componente LectorQrView.tsx. Usa la librería html5-qrcode (cargada dinámicamente con import()) para acceder a la cámara vía WebRTC. Botón grande con estilo llamativo para activar el escáner. Historial en tabla three-line con los mismos badges que el dashboard del admin. Auto-detección de cámara (frontal/trasera) y manejo de permisos del navegador.",
      "Para empezar a escanear: clic en 'Iniciar escáner'. El navegador pedirá permiso para la cámara — debes permitirlo. Apunta la cámara al QR del carnet del estudiante (15-20 cm de distancia). Cuando el QR se lee, la cámara se pausa y aparece un panel de confirmación con los datos del estudiante y el badge PUNTUAL/TARDÍA. Tras unos segundos, el sistema vuelve al estado de escaneo para el siguiente estudiante."
    ),

    ...captura(
      "3.2", "Registro Rápido Manual",
      `${SHOTS}/album_15_guardia_registro_rapido.png`,
      "Vista alternativa al escáner QR para registrar asistencias manualmente. A la izquierda: formulario con campo de carnet y botón 'Buscar'. A la derecha: historial de los registros manuales del día. Útil cuando el QR no funciona o el estudiante olvidó su credencial.",
      "Componente AsistenciaRapidaView.tsx. Input de texto con auto-mayúsculas. Búsqueda vía GET /api/estudiantes/[carnet] que retorna los datos del estudiante. Registro vía POST /api/asistencias/registrar con método 'manual'. La evaluación de puntualidad se hace igual que con QR (misma función evaluarPuntualidad).",
      "Escribe el carnet del estudiante (ej: EST-2026-0001) en el campo. Presiona 'Buscar' o Enter. Si el estudiante existe y está activo, aparecerá un panel con sus datos y dos botones: 'Registrar Entrada' (verde) y 'Registrar Salida' (gris). Haz clic en el botón correspondiente. Verás un mensaje de éxito con la hora exacta y el badge PUNTUAL o TARDÍA. El registro se marca con badge 'MANUAL' en el historial."
    ),

    ...captura(
      "3.3", "Registro Rápido con carnet ingresado",
      `${SHOTS}/album_16_guardia_carnet_ingresado.png`,
      "Mismo formulario de Registro Rápido con el carnet 'EST-2026-0001' ya escrito en el campo de texto. El botón 'Buscar' está listo para ser presionado. El sistema convertirá el texto a mayúsculas automáticamente.",
      "Componente AsistenciaRapidaView.tsx con estado React (useState) para el campo carnet. Handler onChange que aplica toUpperCase() al valor antes de actualizar el estado. Validación en el cliente: el campo no debe estar vacío. Si se presiona Enter en lugar de hacer clic en 'Buscar', el formulario se envía automáticamente (handler onKeyDown).",
      "Tras escribir el carnet, presiona 'Buscar' o Enter. El sistema buscará al estudiante en la base de datos. Si lo encuentra, mostrará sus datos en un panel de confirmación. Si no lo encuentra, mostrará un error. Si el estudiante está suspendido o inactivo, el sistema bloqueará el registro y mostrará un mensaje de acceso denegado."
    ),

    ...captura(
      "3.4", "Registro Rápido con estudiante encontrado",
      `${SHOTS}/album_17_guardia_estudiante_encontrado.png`,
      "Tras buscar el carnet, el sistema muestra un panel con los datos del estudiante: nombre completo, carnet, carrera y estado. Aparecen dos botones grandes: 'Registrar Entrada' (verde) y 'Registrar Salida' (gris). El guardia elige cuál según corresponda.",
      "Panel de confirmación generado dinámicamente tras la respuesta exitosa de GET /api/estudiantes/[carnet]. Badges de estado (verde activo, amarillo suspendido). Botones con estilos inline usando la paleta corporativa. El botón de 'Registrar Entrada' usa la clase 'btn-success' (verde); el de 'Registrar Salida' usa estilos personalizados.",
      "Verifica que los datos mostrados (nombre, carrera) corresponden al estudiante que tienes enfrente. Luego decide: si el estudiante está entrando al campus (no tiene entrada previa hoy), presiona 'Registrar Entrada'. Si está saliendo (ya tiene entrada registrada), presiona 'Registrar Salida'. El sistema calcula automáticamente la puntualidad y muestra el resultado. Tras el registro, el formulario se limpia para el siguiente estudiante."
    ),

    ...captura(
      "3.5", "Historial de registros del día",
      `${SHOTS}/album_18_guardia_historial.png`,
      "Tabla inferior del Lector QR que se actualiza automáticamente con cada registro. Muestra: carnet, tipo (entrada/salida), puntualidad (PUNTUAL/TARDÍA), hora exacta y método (QR/MANUAL). Ordenada de más reciente a más antigua.",
      "Mismo componente LectorQrView.tsx con sección de historial. Se actualiza en tiempo real vía WebSocket (evento 'asistencia:registrada') además de la consulta inicial al endpoint GET /api/asistencias/reportes/general con rango de hoy. Badges de colores consistentes con el dashboard del admin.",
      "Esta tabla se llena automáticamente cada vez que registras una asistencia. No necesitas hacer nada manual. Te sirve para: verificar si un estudiante que dice 'ya me registré' realmente lo hizo; revisar cuántas entradas y salidas has procesado en tu turno; contestar preguntas de estudiantes sobre su último registro. Si la tabla no se actualiza tras un registro, presiona F5 para refrescar."
    ),
  ];
}

function buildCierre() {
  return [
    sectionTitle("Resumen del Recorrido"),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [new TextRun({
        text: "Este recorrido visual cubrió las 10 vistas principales del sistema en sus diferentes estados: Login (vacío y con credenciales admin/guardia), Dashboard, Estudiantes (lista y formulario), Generar QR, Reportes (vacío y con datos), Guardias/Usuarios, Horario para el administrador; y Lector QR, Registro Rápido (vacío, con carnet, con estudiante encontrado), e Historial para el guardia.",
        size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [new TextRun({
        text: "Cada pantalla fue construida con React + TypeScript, estilizada con Tailwind CSS y la paleta corporativa institucional (#009DD5 azul, #5AB24B verde, #706F6F gris), y se comunica con el backend Next.js vía fetch a los endpoints REST bajo /api/*. La autenticación es stateless con JWT almacenado en localStorage, y la actualización en tiempo real del dashboard se logra con Socket.io en un proceso separado (puerto 3003).",
        size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 312, after: 200 },
      children: [new TextRun({
        text: "Para una explicación más detallada del funcionamiento de cada vista, consulta la 'Guía Visual del Administrador' y la 'Guía Visual del Guardia', que incluyen pasos numerados y mejores prácticas. Para la documentación técnica completa del proyecto (arquitectura, modelo de datos, endpoints, código fuente), consulta la 'Monografía del Sistema'.",
        size: 22, color: NEGRO, font: { ascii: "Calibri", eastAsia: "Calibri" },
      })],
    }),
  ];
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("Generando álbum de capturas...");

  const bodyChildren = [
    ...buildIntroduccion(),
    ...buildCapturasLogin(),
    ...buildCapturasAdmin(),
    ...buildCapturasGuardia(),
    ...buildCierre(),
  ];

  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1080, bottom: 1080, left: 1080, right: 1080 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Álbum de Capturas del Sistema",
    description: "Recorrido visual por todas las pantallas del sistema en operación",
    styles: {
      default: {
        document: {
          run: {
            font: { ascii: "Calibri", eastAsia: "Calibri" },
            size: 22, color: NEGRO,
          },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 36, bold: true, color: NEGRO },
          paragraph: { spacing: { before: 480, after: 200, line: 312 } },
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

  console.log("Empaquetando documento...");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buffer);
  console.log(`✅ Álbum generado: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
