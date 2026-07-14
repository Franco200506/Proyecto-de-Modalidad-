/**
 * generate-guia-admin.js — Genera la Guía de Usuario para el Rol Administrador
 * en formato Word (.docx).
 *
 * Estructura (11 secciones):
 *   1. Portada
 *   2. TOC
 *   3-11. Cuerpo (numeración arábiga desde 1)
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { imageSize } = require("image-size");

const H = require("./docx-helpers");
const {
  P, FONTS, allNoBorders, noBorders, NB,
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
  buildCover, pageFooter, buildTocSection,
} = H;

const OUT = "/home/z/my-project/download/Guia_Administrador_Sistema_Asistencia_QR.docx";

// ============================================================
// HELPERS ESPECÍFICOS PARA GUÍA DE USUARIO
// ============================================================

// Caja de nota informativa (fondo azul claro)
function notaBox(text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "009DD5" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "009DD5" },
      left: { style: BorderStyle.SINGLE, size: 12, color: "009DD5" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "009DD5" },
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "E6F4FA" },
        margins: { top: 120, bottom: 120, left: 200, right: 200 },
        children: [new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 312 },
          children: [
            new TextRun({ text: "NOTA: ", bold: true, size: 22, color: "007BA8", font: FONTS.body }),
            new TextRun({ text: text, size: 22, color: "000000", font: FONTS.body }),
          ],
        })],
      })],
    })],
  });
}

// Caja de advertencia (fondo amarillo claro)
function advertenciaBox(text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "F5A623" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "F5A623" },
      left: { style: BorderStyle.SINGLE, size: 12, color: "F5A623" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "F5A623" },
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "FDF2E6" },
        margins: { top: 120, bottom: 120, left: 200, right: 200 },
        children: [new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 312 },
          children: [
            new TextRun({ text: "ADVERTENCIA: ", bold: true, size: 22, color: "B07A1F", font: FONTS.body }),
            new TextRun({ text: text, size: 22, color: "000000", font: FONTS.body }),
          ],
        })],
      })],
    })],
  });
}

// Caja de tip (fondo verde claro)
function tipBox(text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "5AB24B" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "5AB24B" },
      left: { style: BorderStyle.SINGLE, size: 12, color: "5AB24B" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "5AB24B" },
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [new TableRow({
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "EAF6E5" },
        margins: { top: 120, bottom: 120, left: 200, right: 200 },
        children: [new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 312 },
          children: [
            new TextRun({ text: "TIP: ", bold: true, size: 22, color: "3F8A33", font: FONTS.body }),
            new TextRun({ text: text, size: 22, color: "000000", font: FONTS.body }),
          ],
        })],
      })],
    })],
  });
}

// Paso numerado grande
function paso(num, titulo, descripcion) {
  const result = [];
  result.push(new Paragraph({
    spacing: { before: 240, after: 80, line: 312 },
    children: [
      new TextRun({ text: `Paso ${num}: `, bold: true, size: 26, color: "009DD5", font: FONTS.heading }),
      new TextRun({ text: titulo, bold: true, size: 26, color: "000000", font: FONTS.heading }),
    ],
  }));
  if (descripcion) {
    result.push(new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { left: 360 },
      spacing: { line: 312, after: 120 },
      children: [new TextRun({ text: descripcion, size: 24, color: "000000", font: FONTS.body })],
    }));
  }
  return result;
}

// Espaciador
function spacer() {
  return new Paragraph({ spacing: { before: 80 }, children: [] });
}

// ============================================================
// PORTADA PERSONALIZADA PARA GUÍA
// ============================================================
function buildGuiaCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 3000 }, children: [] }));

  // Universidad
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400 },
    children: [new TextRun({
      text: "Universidad Nacional Multidisciplinaria",
      size: 36, font: FONTS.body, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [new TextRun({
      text: "Ricardo Morales Avilés",
      size: 36, bold: true, font: FONTS.body, color: "000000",
    })],
  }));

  // Línea separadora
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 600 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 8 } },
    children: [],
  }));

  // Etiqueta superior
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({
      text: "GUÍA DE USUARIO",
      size: 28, bold: true, font: FONTS.body, color: "404040",
      characterSpacing: 80,
    })],
  }));

  // Título principal
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 600, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Rol Administrador",
      size: 56, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 500, line: 600, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control de Asistencia por QR",
      size: 36, bold: true, font: FONTS.heading, color: "009DD5",
    })],
  }));

  // Subtítulo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1400 },
    children: [new TextRun({
      text: "Manual paso a paso para la gestión completa del sistema",
      size: 26, italics: true, font: FONTS.body, color: "404040",
    })],
  }));

  // Tabla de metadatos
  const metaEntries = [
    { label: "Dirigido a", value: "Administradores del sistema" },
    { label: "Versión del documento", value: "1.0" },
    { label: "Sistema", value: "Control de Asistencia QR" },
    { label: "Año", value: "2026" },
  ];
  const metaRows = metaEntries.map(entry => new TableRow({
    children: [
      new TableCell({
        width: { size: 35, type: WidthType.PERCENTAGE },
        borders: noBorders,
        margins: { top: 80, bottom: 80, left: 0, right: 0 },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { line: 360 },
          children: [new TextRun({
            text: entry.label + ":", size: 24, font: FONTS.body, color: "000000",
          })],
        })],
      }),
      new TableCell({
        width: { size: 65, type: WidthType.PERCENTAGE },
        borders: {
          top: NB, left: NB, right: NB,
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
        },
        margins: { top: 80, bottom: 80, left: 100, right: 0 },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { line: 360 },
          children: [new TextRun({
            text: entry.value, size: 24, font: FONTS.body, color: "000000",
          })],
        })],
      }),
    ],
  }));

  children.push(new Table({
    width: { size: 70, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: metaRows,
  }));

  children.push(new Paragraph({ spacing: { before: 1500 }, children: [] }));

  // Footer
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { top: { style: BorderStyle.SINGLE, size: 4, color: "000000", space: 8 } },
    spacing: { before: 300 },
    children: [new TextRun({
      text: "Julio 2026",
      size: 22, font: FONTS.body, color: "404040",
    })],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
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

// ============================================================
// SECCIÓN 3: INTRODUCCIÓN
// ============================================================
function buildIntroduccion() {
  return [
    h1("Introducción"),
    p("La presente guía tiene como propósito proporcionar al administrador del Sistema de Control de Asistencia Estudiantil por Código QR las instrucciones detalladas necesarias para utilizar correctamente todas las funcionalidades disponibles en su rol. El sistema ha sido diseñado para facilitar el registro automatizado de asistencia mediante escaneo de códigos QR, el seguimiento en tiempo real de entradas y salidas, y la generación de reportes exportables para análisis institucional."),
    p("Esta guía está dirigida específicamente al rol de administrador, quien tiene acceso completo al sistema: gestión de estudiantes, configuración de horarios, visualización del dashboard en tiempo real, generación de credenciales estudiantiles, y exportación de reportes. El administrador también puede realizar todas las operaciones del guardia (escaneo QR y registro manual), por lo que esta guía complementa — pero no sustituye — las funciones operativas del guardia de seguridad."),
    p("El documento está organizado en ocho capítulos que siguen el flujo natural de uso del sistema: desde el acceso inicial (login) hasta la resolución de problemas comunes. Cada capítulo incluye instrucciones paso a paso, diagramas de flujo cuando son pertinentes, tablas de referencia rápida, y cajas informativas con notas, advertencias y tips. Se recomienda leer la guía en orden la primera vez, y luego consultarla como manual de referencia según sea necesario."),
    h2("Convenciones Tipográficas"),
    p("Para facilitar la lectura y la identificación rápida de información importante, esta guía utiliza las siguientes convenciones visuales:"),
    spacer(),
    notaBox("Las cajas azules contienen información complementaria que ayuda a comprender mejor el contexto de una operación. No son críticas para realizar la tarea, pero aportan claridad."),
    spacer(),
    advertenciaBox("Las cajas amarillas señalan situaciones que pueden causar errores, pérdida de datos, o comportamientos inesperados. Es importante leerlas con atención antes de continuar."),
    spacer(),
    tipBox("Las cajas verdes ofrecen recomendaciones y mejores prácticas que optimizan el uso del sistema y previenen problemas futuros."),
    spacer(),
    p("Además, los pasos numerados aparecen destacados en color azul corporativo, y los nombres de botones, campos y opciones de menú se presentan en cursiva entre comillas, por ejemplo: \"Guardar\", \"Nuevo Estudiante\", \"Exportar a Excel\"."),
  ];
}

// ============================================================
// CAPÍTULO 1: REQUISITOS Y ACCESO
// ============================================================
function buildCapitulo1() {
  return [
    h1("Capítulo 1: Requisitos y Acceso al Sistema"),
    p("Antes de comenzar a utilizar el sistema, es importante verificar que se cumplen los requisitos técnicos mínimos. Este capítulo describe dichos requisitos y detalla el proceso de inicio de sesión, cierre de sesión y recuperación de credenciales."),

    h2("1.1 Requisitos Técnicos"),
    p("El sistema es una aplicación web que se ejecuta en el navegador, por lo que no requiere instalación de software adicional en el equipo del administrador. Sin embargo, para garantizar una experiencia óptima, se recomienda cumplir con los siguientes requisitos mínimos:"),
    tableTitle("Tabla 1. Requisitos técnicos del sistema"),
    threeLineTable(
      ["Componente", "Mínimo", "Recomendado"],
      [
        ["Navegador web", "Google Chrome 90+, Firefox 88+, Edge 90+, Safari 14+", "Última versión disponible de Chrome o Edge"],
        ["Conexión a internet", "5 Mbps estables", "10 Mbps o superior"],
        ["Resolución de pantalla", "1280 × 720 píxeles", "1920 × 1080 píxeles o superior"],
        ["Sistema operativo", "Cualquiera que soporte los navegadores listados", "Windows 10/11, macOS 12+, o Linux actual"],
        ["Permisos de cámara", "No requeridos para admin", "Requeridos solo si se usa el escáner QR"],
        ["Permisos de descarga", "Habilitados en el navegador", "Habilitados con ruta de descarga definida"],
      ],
      [28, 36, 36]
    ),
    p("El sistema funciona tanto en computadoras de escritorio como en portátiles. Aunque puede usarse en tablets y teléfonos inteligentes, la experiencia está optimizada para pantallas de tamaño mediano o grande, especialmente para las tareas de gestión de estudiantes y visualización de reportes."),

    h2("1.2 Cómo Iniciar Sesión"),
    p("El proceso de inicio de sesión es el primer paso para acceder a las funcionalidades del administrador. A continuación se detalla el procedimiento paso a paso:"),
    imageParagraph("/home/z/my-project/download/imgs/guia_login.png", 480),
    caption("Figura 1. Flujo de inicio de sesión del administrador."),
    ...paso(1, "Abrir el navegador", "Abra su navegador web preferido (se recomienda Google Chrome o Microsoft Edge para mejor compatibilidad)."),
    ...paso(2, "Ingresar la URL del sistema", "En la barra de direcciones del navegador, escriba la URL del sistema. Esta URL le será proporcionada por el equipo de soporte técnico. Presione Enter para navegar a la página."),
    ...paso(3, "Localizar el formulario de login", "Al cargar la página, se mostrará la pantalla de inicio de sesión con dos campos: \"Usuario\" y \"Contraseña\", además de un botón \"Ingresar\"."),
    ...paso(4, "Ingresar el usuario", "En el campo \"Usuario\", escriba su nombre de usuario asignado. Por ejemplo: admin. El sistema distingue entre mayúsculas y minúsculas, así que asegúrese de escribirlo exactamente como le fue proporcionado."),
    ...paso(5, "Ingresar la contraseña", "En el campo \"Contraseña\", escriba su contraseña. Por defecto, los caracteres se ocultan con asteriscos para proteger la confidencialidad. Puede utilizar el ícono del ojo (si está disponible) para mostrar temporalmente la contraseña y verificar que la escribió correctamente."),
    ...paso(6, "Hacer clic en \"Ingresar\"", "Presione el botón \"Ingresar\" o presione la tecla Enter. El sistema validará sus credenciales."),
    ...paso(7, "Verificar redirección", "Si las credenciales son correctas, será redirigido automáticamente al dashboard del administrador. Si son incorrectas, verá un mensaje de error en rojo debajo del formulario."),
    spacer(),
    advertenciaBox("Tras tres intentos fallidos consecutivos, se recomienda esperar unos minutos antes de intentar nuevamente. Si el problema persiste, contacte al soporte técnico para verificar que su cuenta no haya sido suspendida."),
    tipBox("Por seguridad, el sistema cierra automáticamente la sesión tras 24 horas de inactividad. Si va a estar ausente mucho tiempo, cierre sesión manualmente para mayor protección."),

    h2("1.3 Cerrar Sesión"),
    p("Cerrar sesión es importante especialmente cuando se trabaja en equipos compartidos o accesibles a terceros. Para cerrar sesión:"),
    ...paso(1, "Localizar el botón de cierre", "En la esquina superior derecha de cualquier pantalla del sistema, encontrará un botón o ícono de \"Cerrar Sesión\" (generalmente representado con un ícono de salida)."),
    ...paso(2, "Hacer clic en el botón", "Al hacer clic, el sistema eliminará el token de autenticación y lo redirigirá a la pantalla de login."),
    ...paso(3, "Verificar cierre", "Confirme que ha regresado a la pantalla de login. Esto indica que la sesión se cerró correctamente."),
    spacer(),
    notaBox("Si cierra el navegador sin cerrar sesión, el token permanecerá válido hasta que expire (24 horas). Si vuelve a abrir el sistema en el mismo navegador, probablemente seguirá logueado. Para equipos compartidos, siempre cierre sesión explícitamente."),

    h2("1.4 Recuperación de Contraseña"),
    p("Si olvida su contraseña, el sistema no incluye un flujo de recuperación automática por correo electrónico. Esta decisión se tomó por seguridad, dado que el sistema maneja datos de estudiantes. Para restablecer su contraseña:"),
    bullet("Contacte al soporte técnico institucional responsable del sistema."),
    bullet("Proporcione su nombre de usuario y verifique su identidad según el protocolo interno de la universidad."),
    bullet("El soporte técnico le asignará una contraseña temporal que deberá cambiar en su primer acceso."),
    bullet("Una vez que inicie sesión con la contraseña temporal, diríjase a su perfil para cambiarla por una de su preferencia (si la funcionalidad está disponible en esta versión)."),
    spacer(),
    tipBox("Se recomienda utilizar contraseñas de al menos 10 caracteres, combinando mayúsculas, minúsculas, números y símbolos. Evite usar información personal predecible (fechas de nacimiento, nombres de familiares, etc.)."),
  ];
}

module.exports = {
  buildGuiaCover, buildIntroduccion, buildCapitulo1,
  notaBox, advertenciaBox, tipBox, paso, spacer,
};
