// ============================================================
// Plan de Mejora del Sistema de Asistencia QR
// Rediseño de UI, Nuevas Funciones y Generador QR por Carnet
// ============================================================

const {
  Document, Packer, Paragraph, TextRun, Header, Footer,
  AlignmentType, HeadingLevel, PageNumber, PageBreak,
  Table, TableRow, TableCell, TableLayoutType, WidthType,
  BorderStyle, ShadingType, SectionType, NumberFormat,
  TableOfContents, LevelFormat,
} = require("docx");
const fs = require("fs");

// ────────────────────────────────────────────────────────────
// 1. PALETA — Académica sobria
// ────────────────────────────────────────────────────────────
const P = {
  primary:   "000000",
  body:      "000000",
  secondary: "333333",
  accent:    "1E3A5F",     // Azul oscuro académico
  surface:   "F5F7FA",
  accent2:   "C9A961",     // Dorado para detalles
};

const FONT = {
  heading: { eastAsia: "SimHei",      ascii: "Times New Roman" },
  body:    { eastAsia: "SimSun",      ascii: "Times New Roman" },
  mono:    { eastAsia: "SimSun",      ascii: "Courier New" },
};

// ────────────────────────────────────────────────────────────
// 2. BORDES
// ────────────────────────────────────────────────────────────
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders   = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB,
                       insideHorizontal: NB, insideVertical: NB };

const tableBorders = {
  top:    { style: BorderStyle.SINGLE, size: 6, color: P.accent },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent },
  left:   { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  right:  { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideVertical:   { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
};

// ────────────────────────────────────────────────────────────
// 3. HELPERS DE PÁRRAFOS
// ────────────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 240, line: 360, lineRule: "atLeast" },
    children: [new TextRun({
      text, bold: true, size: 32, color: P.primary, font: FONT.heading,
    })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 180, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 28, color: P.primary, font: FONT.heading,
    })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 120, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 26, color: P.primary, font: FONT.heading,
    })],
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 480 },
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body, ...opts,
    })],
  });
}

function pNoIndent(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body, ...opts,
    })],
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { line: 312, after: 80 },
    indent: { left: 720 + level * 360 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body,
    })],
  });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { line: 280, before: 120, after: 120 },
    indent: { left: 360, right: 360 },
    shading: { type: ShadingType.CLEAR, fill: P.surface },
    children: text.split("\n").flatMap((line, i, arr) => {
      const runs = [new TextRun({
        text: line, size: 20, color: P.body, font: FONT.mono,
      })];
      if (i < arr.length - 1) runs.push(new TextRun({ break: 1 }));
      return runs;
    }),
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240 },
    children: [new TextRun({
      text, size: 20, italics: true, color: P.secondary, font: FONT.body,
    })],
  });
}

// ────────────────────────────────────────────────────────────
// 4. HELPERS DE TABLAS
// ────────────────────────────────────────────────────────────
function tableCell(content, opts = {}) {
  const {
    bold = false, bg = null, align = AlignmentType.LEFT,
    color = P.body, font = FONT.body, size = 22,
    width = null, widthType = WidthType.PERCENTAGE,
  } = opts;

  const cellOpts = {
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    verticalAlign: "center",
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 280 },
      children: [new TextRun({
        text: String(content), bold, size, color, font,
      })],
    })],
  };
  if (bg) cellOpts.shading = { type: ShadingType.CLEAR, fill: bg };
  if (width) cellOpts.width = { size: width, type: widthType };
  return new TableCell(cellOpts);
}

function tableHeaderRow(headers, widths) {
  return new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => tableCell(h, {
      bold: true, bg: P.accent, color: "FFFFFF",
      align: AlignmentType.CENTER,
      width: widths ? widths[i] : null,
      font: FONT.heading,
    })),
  });
}

function tableDataRow(cells, widths, opts = {}) {
  const { mono = -1, bold = -1 } = opts;
  return new TableRow({
    cantSplit: true,
    children: cells.map((c, i) => tableCell(c, {
      width: widths ? widths[i] : null,
      font: i === mono ? FONT.mono : FONT.body,
      align: AlignmentType.LEFT,
      bold: i === bold,
    })),
  });
}

function makeTable(headers, rows, widths, opts = {}) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: tableBorders,
    rows: [
      tableHeaderRow(headers, widths),
      ...rows.map(r => tableDataRow(r, widths, opts)),
    ],
  });
}

// ────────────────────────────────────────────────────────────
// 5. PORTADA
// ────────────────────────────────────────────────────────────
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 2400 } }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 480, lineRule: "atLeast" },
    children: [new TextRun({
      text: "UNIVERSIDAD DE CONTROL",
      size: 36, bold: true, color: P.primary,
      font: FONT.heading, characterSpacing: 40,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600, line: 320 },
    children: [new TextRun({
      text: "Facultad de Ingeniería en Sistemas",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));

  children.push(new Paragraph({
    spacing: { before: 0, after: 360, line: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 } },
    children: [new TextRun({ text: "", size: 2 })],
  }));

  children.push(new Paragraph({ spacing: { before: 1200 } }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Plan de Mejora del Sistema",
      size: 56, bold: true, color: P.primary, font: FONT.heading,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "de Asistencia Estudiantil QR",
      size: 56, bold: true, color: P.primary, font: FONT.heading,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 400 },
    children: [new TextRun({
      text: "Rediseño de Interfaz, Nuevas Funciones y Generador QR por Carnet",
      size: 26, italics: true, color: P.secondary, font: FONT.body,
    })],
  }));

  children.push(new Paragraph({
    spacing: { before: 400, after: 1200, line: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 } },
    children: [new TextRun({ text: "", size: 2 })],
  }));

  children.push(new Paragraph({ spacing: { before: 1800 } }));

  const metaRows = [
    ["Autor:", "Franco"],
    ["Carrera:", "Ingeniería en Sistemas de Información"],
    ["Documento:", "Plan Técnico de Mejora"],
    ["Periodo:", "Junio 2026"],
    ["Versión:", "1.0"],
  ];

  const metaTable = new Table({
    width: { size: 65, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: metaRows.map(([label, value]) => new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          borders: noBorders,
          margins: { top: 80, bottom: 80, left: 0, right: 0 },
          children: [new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: 360 },
            children: [new TextRun({
              text: label, size: 24, bold: true,
              color: P.primary, font: FONT.body,
            })],
          })],
        }),
        new TableCell({
          width: { size: 70, type: WidthType.PERCENTAGE },
          borders: {
            top: NB, left: NB, right: NB,
            bottom: { style: BorderStyle.SINGLE, size: 4, color: P.primary },
          },
          margins: { top: 80, bottom: 80, left: 80, right: 0 },
          children: [new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: 360 },
            children: [new TextRun({
              text: value, size: 24, color: P.body, font: FONT.body,
            })],
          })],
        }),
      ],
    })),
  });

  children.push(metaTable);

  children.push(new Paragraph({ spacing: { before: 1600 } }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { line: 320 },
    children: [new TextRun({
      text: "Ciudad de Guatemala, Guatemala",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { line: 320 },
    children: [new TextRun({
      text: "Junio de 2026",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: PAGE_H, rule: "exact" },
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "FFFFFF" },
        borders: noBorders,
        verticalAlign: "top",
        margins: { left: simMarginLR, right: simMarginLR },
        children,
      })],
    })],
  })];
}

// ────────────────────────────────────────────────────────────
// 6. TOC
// ────────────────────────────────────────────────────────────
function buildTOC() {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 480, line: 480 },
      children: [new TextRun({
        text: "ÍNDICE",
        bold: true, size: 40, color: P.primary, font: FONT.heading,
        characterSpacing: 80,
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 4 } },
      children: [new TextRun({ text: "", size: 2 })],
    }),
    new TableOfContents("Tabla de Contenidos", {
      hyperlink: true,
      headingStyleRange: "1-3",
    }),
    new Paragraph({
      spacing: { before: 360 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        text: "Nota: Esta tabla de contenidos se genera mediante códigos de campo. Para actualizar los números de página, haga clic derecho sobre el índice y seleccione \"Actualizar campos\".",
        italics: true, size: 18, color: "888888", font: FONT.body,
      })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

// ────────────────────────────────────────────────────────────
// 7. CAPÍTULOS
// ────────────────────────────────────────────────────────────

function chapter1() {
  return [
    h1("CAPÍTULO 1. RESUMEN EJECUTIVO"),

    h2("1.1 Objetivo del Plan"),
    p("El presente documento establece un plan estructurado para mejorar el sistema de control de asistencia estudiantil mediante códigos QR, con tres ejes de trabajo fundamentales: la limpieza visual de la interfaz eliminando todos los emojis y reemplazándolos por iconos profesionales de la librería Lucide; el rediseño profundo del dashboard administrativo y del carnet estudiantil con estética más sobria y moderna; y la incorporación de nuevas funciones, destacando la creación de un generador dedicado de QR y carnet a partir del ingreso manual de un carnet."),
    p("El plan está organizado en cuatro fases secuenciales que totalizan una estimación de trece horas de trabajo de desarrollo. Cada fase produce un entregable verificable de forma independiente, lo que permite pausar el plan entre fases sin comprometer la estabilidad del sistema."),

    h2("1.2 Alcance"),
    p("El alcance del plan cubre únicamente el frontend de la aplicación (vistas React, componentes de layout y estilos). No se contempla la modificación del modelo de datos, los endpoints de la API ni la lógica de negocio del backend, salvo en el caso de la nueva función de generador QR por carnet, que reutiliza el endpoint existente POST /api/qr/generar. Las credenciales de prueba (admin/adminpassword y guardia/guardiapassword) y la base de datos sembrada se mantienen sin cambios."),

    h2("1.3 Entregables del Plan"),
    p("La siguiente tabla resume los entregables previstos por fase, con su estimación de esfuerzo y el archivo principal que se modifica."),

    makeTable(
      ["Fase", "Entregable", "Estimación", "Archivos Afectados"],
      [
        ["F1", "Limpieza de emojis y ajustes visuales menores", "2 horas", "7 vistas + Sidebar"],
        ["F2", "Rediseño del dashboard limpio y espacioso", "4 horas", "DashboardView.tsx"],
        ["F3", "Rediseño del carnet estilo tarjeta bancaria", "4 horas", "EstudiantesView.tsx + GeneradorQrView.tsx + nuevo componente CredentialCardV2"],
        ["F4", "Nueva función: Generador QR por carnet", "3 horas", "Nuevo BuscadorQrView.tsx + nav.ts + Sidebar.tsx"],
      ],
      [8, 42, 18, 32],
    ),
    caption("Tabla 1.1. Entregables por fase del plan de mejora"),

    h2("1.4 Criterios Generales de Aceptación"),
    p("Cada fase se considerará completa cuando cumpla los siguientes criterios transversales: el lint debe pasar sin errores; el servidor de desarrollo debe mostrar la vista afectada sin errores en consola; la verificación con Agent Browser debe confirmar que la funcionalidad se mantiene intacta; el registro de cambios debe asentarse en el archivo worklog.md del proyecto; y los datos sembrados deben seguir cargando correctamente sin necesidad de reseed."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter2() {
  return [
    h1("CAPÍTULO 2. PLAN DE LIMPIEZA DE EMOJIS"),

    h2("2.1 Justificación"),
    p("El uso de emojis en la interfaz actual, aunque aporta un tono amigable, resta profesionalismo a la aplicación y resulta inconsistente entre sistemas operativos (cada plataforma renderiza los emojis con estilos diferentes). Para un sistema universitario de control de asistencia, la estética debe transmitir seriedad y formalidad. La librería Lucide React ya instalada en el proyecto ofrece más de mil iconos SVG vectoriales que se renderizan de manera idéntica en cualquier plataforma, con la ventaja adicional de que su color y tamaño se controlan mediante clases CSS de Tailwind, manteniendo coherencia con la paleta del sistema."),

    h2("2.2 Inventario de Emojis por Vista"),
    p("La siguiente tabla detalla cada emoji presente en el sistema, su ubicación exacta y el icono Lucide que lo reemplazará."),

    makeTable(
      ["Emoji Actual", "Ubicación", "Reemplazo Lucide", "Contexto"],
      [
        ["📊", "DashboardView - título", "LayoutDashboard", "Encabezado principal del panel"],
        ["📅", "DashboardView - chart semanal", "CalendarDays", "Gráfico de asistencia semanal"],
        ["🎓", "DashboardView - chart carreras", "GraduationCap", "Distribución por carrera"],
        ["🕒", "DashboardView - tabla registros", "Clock", "Últimos registros de asistencia"],
        ["📈", "DashboardView - KPI tasa", "TrendingUp", "Tasa de asistencia"],
        ["👥", "EstudiantesView - título", "Users", "Gestión de estudiantes"],
        ["➕", "EstudiantesView - botón nuevo", "Plus", "Crear nuevo estudiante"],
        ["🔍", "EstudiantesView - búsqueda", "Search", "Campo de búsqueda"],
        ["🖼", "EstudiantesView - modal QR", "Image", "Vista previa del QR"],
        ["💾", "EstudiantesView - descargar", "Download", "Descargar imagen QR"],
        ["🖨", "EstudiantesView - imprimir", "Printer", "Imprimir credencial"],
        ["📁", "ReportesView - título", "FolderClock", "Reportes de asistencia"],
        ["🕒", "ReportesView - tab historial", "Clock", "Historial general"],
        ["📊", "ReportesView - tab porcentaje", "BarChart3", "Porcentaje por estudiante"],
        ["📷", "LectorQrView - título", "ScanLine", "Lector de códigos QR"],
        ["🎴", "LectorQrView - placeholder", "QrCode", "Esperando escaneo"],
        ["⚡", "AsistenciaRapidaView - título", "Zap", "Registro rápido manual"],
        ["🛡", "Sidebar - logo", "ShieldCheck", "Marca del sistema"],
        ["🚪", "Header - salir", "LogOut", "Cerrar sesión"],
        ["🎓", "Header - título", "GraduationCap", "Control de Asistencia"],
      ],
      [12, 28, 28, 32],
    ),
    caption("Tabla 2.1. Inventario completo de emojis a reemplazar"),

    h2("2.3 Reglas de Reemplazo"),
    p("Durante el proceso de reemplazo se aplicarán las siguientes reglas para garantizar consistencia visual:"),
    bullet("Todos los iconos de navegación (sidebar) usarán size={18} y se alinearán verticalmente con el texto mediante flexbox."),
    bullet("Los iconos en encabezados de vistas usarán size={24} o size={28} para jerarquía visual."),
    bullet("Los iconos en botones usarán size={16} con gap de 0.375rem respecto al texto."),
    bullet("Los iconos en tablas y badges usarán size={12} o size={14} para no romper la alineación."),
    bullet("El color de los iconos heredará del color de texto del contenedor (currentColor) salvo casos específicos donde se use text-blue-400, text-emerald-400, etc."),

    h2("2.4 Archivos Afectados"),
    p("La limpieza de emojis afecta a los siete archivos de vistas y un archivo de layout, sin requerir modificaciones en la API ni en los tipos. La inspección con la herramienta grep confirma la presencia de emojis en los siguientes archivos:"),
    bullet("src/views/DashboardView.tsx — 5 emojis en encabezados y KPIs"),
    bullet("src/views/EstudiantesView.tsx — 6 emojis en título, botones y modales"),
    bullet("src/views/GeneradorQrView.tsx — 1 emoji en título"),
    bullet("src/views/ReportesView.tsx — 3 emojis en título y tabs"),
    bullet("src/views/LectorQrView.tsx — 2 emojis en título y placeholder"),
    bullet("src/views/AsistenciaRapidaView.tsx — 1 emoji en título"),
    bullet("src/components/layout/Sidebar.tsx — 1 emoji en logo de marca"),
    bullet("src/components/layout/Header.tsx — 1 emoji en título de cabecera"),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter3() {
  return [
    h1("CAPÍTULO 3. REDISEÑO DEL DASHBOARD ADMINISTRATIVO"),

    h2("3.1 Enfoque de Diseño"),
    p("El rediseño del dashboard adopta el enfoque \"limpio y espacioso\" característico de aplicaciones SaaS modernas como Linear, Stripe Dashboard y Vercel. Los principios rectores son: maximizar el whitespace para reducir la carga cognitiva, establecer una jerarquía tipográfica clara con tres niveles (título de página, subtítulos de sección, datos), agrupar visualmente la información relacionada mediante tarjetas con bordes sutiles, y reducir la densidad de elementos por pantalla priorizando la legibilidad sobre la cantidad de información."),

    h2("3.2 Estructura del Nuevo Layout"),
    p("El dashboard rediseñado se organizará en cuatro secciones verticales claramente diferenciadas, cada una separada por un espaciado generoso de 2rem (32 píxeles) entre secciones:"),

    h3("3.2.1 Sección de Encabezado"),
    p("Se reemplazará el título actual con emoji por un encabezado más sobrio compuesto por: un título principal \"Panel de Control\" en tipografía de 28 píxeles con peso semibold; un subtítulo descriptivo en color slate-400 de 14 píxeles que indique el periodo actual (por ejemplo, \"Resumen de actividad - Junio 2026\"); y el botón de actualizar alineado a la derecha con icono RefreshCw."),

    h3("3.2.2 Sección de KPIs"),
    p("Las cuatro tarjetas de KPI se rediseñarán con las siguientes mejoras: aumento del padding interno de 1.25rem a 1.75rem; tipografía del número principal aumentada de 1.75rem a 2.5rem con peso bold; etiqueta descriptiva en mayúsculas con tracking amplio (uppercase, tracking-wider) y tamaño 0.6875rem; icono en contenedor cuadrado de 48x48 píxeles (aumentado desde 36x36) con border-radius de 12 píxeles; eliminación del emoji del encabezado de la tarjeta; y una línea sutil de 1 píxel en la parte inferior con el color temático del KPI para identificarlo visualmente."),

    makeTable(
      ["KPI", "Icono", "Color Temático", "Tendencia"],
      [
        ["Total Estudiantes", "Users", "Azul #3b82f6", "Comparativa vs mes anterior"],
        ["Presentes Hoy", "UserCheck", "Verde #10b981", "Porcentaje del total"],
        ["Ausentes Hoy", "UserX", "Rojo #ef4444", "Porcentaje del total"],
        ["Tasa de Asistencia", "Percent", "Ámbar #f59e0b", "Barra de progreso"],
      ],
      [25, 18, 25, 32],
    ),
    caption("Tabla 3.1. Configuración de KPIs rediseñados"),

    h3("3.2.3 Sección de Gráficos"),
    p("Los dos gráficos (asistencia semanal y distribución por carrera) se reorganizarán en una rejilla de dos columnas iguales (1fr 1fr) en lugar de la proporción actual 2:1, para equilibrar visualmente el peso de ambos. Cada gráfico se alojará en una tarjeta con padding de 1.5rem, título en 16 píxeles semibold con icono Lucide a la izquierda, y un espacio de 1.5rem entre el título y el canvas del gráfico. La altura del canvas se aumentará de 280 a 320 píxeles para mejorar la legibilidad de etiquetas."),

    h3("3.2.4 Sección de Últimos Registros"),
    p("La tabla de últimos registros recibirá las siguientes mejoras: aumento del padding de celdas de 0.75rem a 1rem; encabezados en mayúsculas con tracking amplio y color slate-500; separación visual entre filas mediante border-bottom de 1 píxel en color slate-800; badges de tipo de registro (entrada/salida) con padding aumentado y bordes más sutiles; y la columna de fecha-hora se moverá a la derecha con tipografía monoespaciada para mejor escaneo visual."),

    h2("3.3 Sistema de Espaciado"),
    p("Se adoptará una escala de espaciado consistente basada en múltiplos de 4 píxeles, alineada con la convención de Tailwind:"),
    bullet("Espacio entre secciones verticales: 2rem (32px)"),
    bullet("Espacio entre tarjetas en una rejilla: 1.5rem (24px)"),
    bullet("Padding interno de tarjetas: 1.75rem (28px)"),
    bullet("Padding interno de tablas: 1rem (16px)"),
    bullet("Espacio entre título de tarjeta y contenido: 1.5rem (24px)"),
    bullet("Margen superior de encabezados de sección: 1.5rem (24px)"),

    h2("3.4 Paleta de Colores Refinada"),
    p("Se mantiene la paleta oscura glassmórfica actual pero se ajustan las saturaciones para una apariencia más sobria:"),
    bullet("Fondo de página: #0b0f19 (sin cambios)"),
    bullet("Fondo de tarjetas: rgba(30, 41, 59, 0.4) con blur(10px) (sin cambios)"),
    bullet("Bordes de tarjetas: rgba(255, 255, 255, 0.06) — más sutil que el 0.08 actual"),
    bullet("Texto primario: #f8fafc (sin cambios)"),
    bullet("Texto secundario: #94a3b8 (sin cambios)"),
    bullet("Texto terciario: #64748b (nuevo nivel para captions y metadatos)"),
    bullet("Acento principal: #3b82f6 (sin cambios)"),
    bullet("Sombras de tarjetas KPI: reducir opacidad del glow de 0.15 a 0.08 para efecto más sutil"),

    h2("3.5 Tipografía Jerárquica"),
    p("Se establecen tres niveles tipográficos claros para el dashboard:"),
    makeTable(
      ["Nivel", "Uso", "Tamaño", "Peso", "Color"],
      [
        ["H1", "Título de página", "28px (1.75rem)", "semibold (600)", "#f8fafc"],
        ["H2", "Títulos de tarjeta/sección", "16px (1rem)", "semibold (600)", "#f8fafc"],
        ["H3", "Subtítulos internos", "14px (0.875rem)", "medium (500)", "#cbd5e1"],
        ["Body", "Texto normal", "14px (0.875rem)", "normal (400)", "#cbd5e1"],
        ["Caption", "Metadatos, fechas", "12px (0.75rem)", "normal (400)", "#64748b"],
        ["Display", "Números KPI", "40px (2.5rem)", "bold (700)", "#f8fafc"],
      ],
      [10, 32, 20, 20, 18],
    ),
    caption("Tabla 3.2. Escala tipográfica del dashboard rediseñado"),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter4() {
  return [
    h1("CAPÍTULO 4. REDISEÑO DEL CARNET ESTUDIANTIL"),

    h2("4.1 Concepto de Diseño"),
    p("El carnet estudiantil se rediseñará adoptando el estilo de una tarjeta bancaria moderna, con proporciones horizontales estándar ISO/IEC 7810 ID-1 (85.6 mm x 54 mm, relación de aspecto 1.586:1). Este formato es universalmente reconocido, cabe en cualquier billetera o tarjeta de identificación, y transmite seriedad e identidad institucional. El diseño se inspira en tarjetas de crédito premium como American Express Platinum y tarjetas de identificación corporativas de empresas tecnológicas."),

    h2("4.2 Especificaciones Técnicas"),

    h3("4.2.1 Dimensiones y Proporciones"),
    p("Para la representación en pantalla, se escalará manteniendo la proporción 1.586:1. Las dimensiones en píxeles serán: 540 píxeles de ancho x 340 píxeles de alto (escala aproximada 6.3:1 respecto al tamaño físico). Esta dimensión permite visualizar claramente todos los elementos sin saturar la pantalla y es suficientemente grande para impresión de alta calidad."),

    h3("4.2.2 Distribución de Elementos"),
    p("El carnet se dividirá en dos zonas horizontales:"),
    bullet("Zona izquierda (60% del ancho, 324px): contiene el logo de la universidad en la parte superior, los datos del estudiante (nombre, apellido, carrera, carnet) en el centro, y una banda de color en la parte inferior que indica el estado."),
    bullet("Zona derecha (40% del ancho, 216px): contiene el código QR centrado en un contenedor blanco cuadrado de 180x180 píxeles, con el texto \"ESCANEAME\" debajo en tipografía pequeña."),

    h3("4.2.3 Elementos Decorativos"),
    p("Para evocar la estética de tarjeta bancaria sin caer en imitaciones literales, se incorporarán los siguientes elementos:"),
    bullet("Chip dorado decorativo en la esquina superior izquierda (40x30 píxeles) con gradiente dorado y bordes redondeados, puramente estético."),
    bullet("Banda magnética visual en la parte inferior (no funcional) con gradiente gris oscuro a negro, simulando la banda de las tarjetas de crédito."),
    bullet("Logo de la universidad en la esquina superior izquierda, representado por un icono GraduationCap de Lucide en color blanco dentro de un círculo azul."),
    bullet("Texto \"UNIVERSIDAD DE CONTROL\" en la parte superior central con tracking amplio y peso light."),
    bullet("Texto \"CREDENCIAL ESTUDIANTIL\" en la parte inferior con tamaño pequeño y color semi-transparente."),
    bullet("Número de carnet en tipografía monoespaciada Courier New simulando el número de tarjeta."),

    h2("4.3 Paleta de Colores por Estado"),
    p("El color del gradiente de fondo del carnet variará según el estado del estudiante, permitiendo identificación visual inmediata:"),
    makeTable(
      ["Estado", "Color Primario", "Color Secundario", "Significado"],
      [
        ["Activo", "#1e3a8a (azul oscuro)", "#0f172a (slate oscuro)", "Estudiante con acceso permitido"],
        ["Suspendido", "#78350f (ámbar oscuro)", "#451a03 (ámbar muy oscuro)", "Acceso denegado temporalmente"],
        ["Inactivo", "#374151 (gris)", "#111827 (gris muy oscuro)", "Estudiante dado de baja"],
      ],
      [15, 25, 25, 35],
    ),
    caption("Tabla 4.1. Codificación de colores por estado del estudiante"),

    h2("4.4 Tipografía del Carnet"),
    p("La tipografía del carnet seguirá una jerarquía clara para destacar la información más relevante:"),
    makeTable(
      ["Elemento", "Fuente", "Tamaño", "Peso", "Color"],
      [
        ["Nombre completo", "Inter", "22px", "bold", "Blanco"],
        ["Carrera", "Inter", "13px", "medium", "rgba(255,255,255,0.8)"],
        ["Carnet", "Courier New", "16px", "medium", "#60a5fa (azul claro)"],
        ["Estado", "Inter", "10px", "bold uppercase", "Color del estado"],
        ["Logo texto", "Inter", "11px", "light tracking-wider", "Blanco"],
        ["Footer texto", "Inter", "9px", "normal", "rgba(255,255,255,0.5)"],
      ],
      [22, 22, 12, 22, 22],
    ),
    caption("Tabla 4.2. Jerarquía tipográfica del carnet"),

    h2("4.5 Comparativa con el Diseño Actual"),
    p("La siguiente tabla contrasta el diseño actual del carnet con el nuevo diseño propuesto:"),
    makeTable(
      ["Aspecto", "Diseño Actual", "Diseño Propuesto"],
      [
        ["Orientación", "Vertical", "Horizontal (tarjeta bancaria)"],
        ["Dimensiones", "~350x500px", "540x340px (proporción ISO)"],
        ["Estilo", "Gradiente azul simple", "Gradiente con chip y banda decorativos"],
        ["QR", "Centrado, 120x120px", "Lateral derecho, 180x180px"],
        ["Datos", "Centrados verticalmente", "Izquierda, jerarquía clara"],
        ["Estado", "Badge inferior", "Banda inferior codificada por color"],
        ["Logo", "Solo texto", "Icono + texto universidad"],
        ["Profesionalidad", "Media", "Alta (estilo corporativo)"],
      ],
      [22, 38, 40],
    ),
    caption("Tabla 4.3. Comparativa diseño actual vs. propuesto"),

    h2("4.6 Componente Reutilizable CredentialCardV2"),
    p("Se creará un nuevo componente CredentialCardV2 en src/components/CredentialCardV2.tsx que reemplazará al actual CredentialCard embebido en EstudiantesView. Este componente recibirá como props el estudiante y la URL del QR, y será utilizado en tres ubicaciones: el modal de vista previa de QR en EstudiantesView, la vista GeneradorQrView y la nueva vista BuscadorQrView. Esto evita duplicar lógica de renderizado y garantiza consistencia visual en todas las apariciones del carnet."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter5() {
  return [
    h1("CAPÍTULO 5. NUEVA FUNCIÓN: GENERADOR QR POR CARNET"),

    h2("5.1 Descripción Funcional"),
    p("La nueva función consiste en una vista dedicada accesible desde el sidebar del administrador, donde el usuario ingresa manualmente un carnet (con formato EST-YYYY-NNNN) y el sistema genera instantáneamente el código QR y la vista previa del carnet correspondiente, sin necesidad de navegar por la tabla de estudiantes. Esta función es útil para regenerar credenciales de estudiantes que perdieron su carnet físico, reimprimir códigos QR deteriorados, o verificar visualmente la información de un estudiante específico de manera ágil."),

    h2("5.2 Acceso y Ubicación"),
    p("La vista se añadirá como una nueva entrada en el sidebar del administrador, bajo la sección ADMINISTRACIÓN, con el nombre \"Generar QR\" y el icono QrCode de Lucide. Se ubicará entre \"Estudiantes\" y \"Reportes\" en el orden de navegación. La ruta interna de Zustand nav será 'admin-buscador-qr'."),

    h2("5.3 Flujo de Uso Paso a Paso"),
    p("El flujo de interacción de la nueva función es el siguiente:"),
    bullet("1. El administrador hace clic en \"Generar QR\" en el sidebar."),
    bullet("2. Se muestra la vista con un campo de texto para ingresar el carnet y un botón \"Generar\"."),
    bullet("3. El administrador ingresa el carnet (con autocompletado a mayúsculas y validación visual del formato EST-YYYY-NNNN)."),
    bullet("4. Al presionar Enter o hacer clic en \"Generar\", se deshabilita el botón y se muestra un indicador de carga."),
    bullet("5. El frontend hace dos peticiones en paralelo: GET /api/estudiantes/carnet/:carnet para obtener los datos del estudiante y POST /api/qr/generar con el carnet para obtener el QR."),
    bullet("6. Si ambas peticiones tienen éxito, se renderiza el componente CredentialCardV2 con los datos y el QR."),
    bullet("7. Aparecen los botones \"Descargar QR\" (PNG), \"Imprimir Carnet\" (abre ventana de impresión) y \"Buscar Otro\" (limpia el formulario)."),
    bullet("8. Si el carnet no existe (404), se muestra un mensaje de error claro con una sugerencia de verificar el carnet."),
    bullet("9. Si el formato del carnet es inválido, se muestra error de validación antes de hacer la petición."),

    h2("5.4 Diseño de la Interfaz"),
    p("La vista tendrá una disposición vertical centrada con un ancho máximo de 720 píxeles para mantener legibilidad en pantallas anchas. La estructura de arriba a abajo será:"),
    bullet("Encabezado con icono QrCode (size 28, color azul) y título \"Generador de Carnet por Carnet\" en 24px semibold."),
    bullet("Subtítulo descriptivo en slate-400: \"Ingresa el carnet del estudiante para generar su credencial al instante.\""),
    bullet("Tarjeta de búsqueda con input grande (padding 1rem, font-size 1rem, font-family Courier New) y botón \"Generar\" primario a la derecha."),
    bullet("Hint de formato debajo del input: \"Formato esperado: EST-YYYY-NNNN (ejemplo: EST-2026-0001)\" en color slate-500."),
    bullet("Zona de resultado: inicialmente muestra un placeholder con icono QrCode grande y texto \"Ingresa un carnet para generar la credencial\". Tras la búsqueda exitosa, muestra el CredentialCardV2 centrado con los tres botones de acción debajo."),

    h2("5.5 Manejo de Errores"),
    p("La función debe manejar explícitamente los siguientes casos de error:"),
    makeTable(
      ["Caso", "Mensaje al Usuario", "Acción Adicional"],
      [
        ["Carnet vacío", "Ingresa un carnet para continuar", "Foco vuelve al input"],
        ["Formato inválido", "Formato inválido. Debe ser EST-YYYY-NNNN", "Borde del input rojo"],
        ["Carnet no existe (404)", "No se encontró estudiante con carnet EST-XXXX-XXXX", "Sugerencia de verificar"],
        ["Error de red", "Error de conexión. Verifica tu red e inténtalo de nuevo.", "Botón Reintentar"],
        ["Error del servidor (500)", "Error del servidor. Inténtalo más tarde.", "Log en consola"],
      ],
      [25, 45, 30],
    ),
    caption("Tabla 5.1. Matriz de manejo de errores del generador QR"),

    h2("5.6 Endpoints Utilizados"),
    p("La nueva función reutiliza dos endpoints existentes en la API, por lo que no requiere modificaciones en el backend:"),
    bullet("GET /api/estudiantes/carnet/:carnet — Devuelve los datos completos del estudiante (nombre, apellido, carrera, correo, teléfono, estado). Requiere autenticación JWT."),
    bullet("POST /api/qr/generar — Recibe {carnet} en el body y devuelve {qrDataUrl, carnet} donde qrDataUrl es un PNG en base64 de 300x300 píxeles con el QR codificando el JSON {\"carnet\": \"EST-XXXX-XXXX\"}. Requiere autenticación JWT."),

    h2("5.7 Archivos a Crear o Modificar"),
    p("La implementación de esta función requiere la siguiente modificación de archivos:"),
    bullet("CREAR: src/views/BuscadorQrView.tsx — Componente principal de la nueva vista."),
    bullet("MODIFICAR: src/lib/nav.ts — Añadir 'admin-buscador-qr' al tipo ViewKey."),
    bullet("MODIFICAR: src/components/layout/Sidebar.tsx — Añadir entrada de navegación."),
    bullet("MODIFICAR: src/app/page.tsx — Añadir caso al switch de vistas."),
    bullet("REUTILIZAR: src/components/CredentialCardV2.tsx — Componente de carnet rediseñado (creado en Fase 3)."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter6() {
  return [
    h1("CAPÍTULO 6. NUEVAS FUNCIONES PROPUESTAS"),

    h2("6.1 Catálogo de Funciones"),
    p("Además del generador QR por carnet (detallado en el capítulo 5), se proponen siete funciones adicionales que podrían incorporarse al sistema en futuras iteraciones. La siguiente tabla las cataloga con su descripción, complejidad estimada, esfuerzo en horas y prioridad recomendada."),

    makeTable(
      ["#", "Función", "Descripción", "Complejidad", "Horas", "Prioridad"],
      [
        ["1", "Buscador QR por carnet", "Vista dedicada para generar QR y carnet ingresando un carnet", "Media", "3h", "Alta"],
        ["2", "Exportación masiva de QR", "Generar y descargar QR de todos los estudiantes en un ZIP o PDF", "Alta", "6h", "Media"],
        ["3", "Plantillas de carnet múltiples", "Selector de diseño: bancario, vertical, minimalista, oficial", "Alta", "8h", "Baja"],
        ["4", "Estadísticas avanzadas", "Nuevos gráficos: asistencia por carrera, tendencia mensual, ranking", "Media", "5h", "Media"],
        ["5", "Gestión de usuarios", "CRUD de usuarios admin/guardia desde la interfaz", "Media", "4h", "Media"],
        ["6", "Notificaciones in-app", "Sistema de toasts para acciones críticas", "Baja", "2h", "Alta"],
        ["7", "Modo claro/oscuro", "Toggle para alternar entre tema oscuro actual y claro", "Media", "4h", "Baja"],
        ["8", "Backup de base de datos", "Botón para exportar toda la BD a JSON/CSV desde la UI", "Baja", "2h", "Baja"],
      ],
      [5, 28, 38, 12, 8, 9],
    ),
    caption("Tabla 6.1. Catálogo de nuevas funciones propuestas"),

    h2("6.2 Detalle de Funciones Prioritarias"),

    h3("6.2.1 Notificaciones In-App (Prioridad Alta)"),
    p("La implementación de un sistema de notificaciones toast permitiría dar feedback inmediato al usuario ante acciones críticas sin interrumpir el flujo de trabajo. Actualmente el proyecto ya tiene instalado el componente Toaster de shadcn/ui y la librería sonner, por lo que solo sería necesario integrar llamadas a toast() en los puntos clave: cuando un estudiante suspendido intenta registrar asistencia, cuando se crea/edita/elimina un estudiante, cuando falla una petición de red, y cuando se genera exitosamente un QR. Esta función tiene baja complejidad porque los componentes ya existen."),

    h3("6.2.2 Gestión de Usuarios (Prioridad Media)"),
    p("Actualmente la gestión de usuarios solo es posible mediante el script seed.ts. Una vista de administración de usuarios permitiría al administrador crear nuevos usuarios admin o guardia, cambiar contraseñas, suspender usuarios temporalmente y ver el listado completo. Requeriría nuevos endpoints (GET/POST/PUT/DELETE /api/usuarios) y una nueva vista UsuariosView.tsx con tabla CRUD similar a la de estudiantes."),

    h3("6.2.3 Exportación Masiva de QR (Prioridad Media)"),
    p("Esta función permitiría generar un archivo ZIP con todos los códigos QR de los estudiantes activos en una sola operación, útil al inicio de un semestre cuando se distribuyen las credenciales. Alternativamente, podría generarse un PDF con múltiples credenciales formateadas para impresión en lote. La implementación requeriría un nuevo endpoint GET /api/qr/generar-todos que devuelva un stream o un archivo, y la librería jszip en el frontend para empaquetar los PNG."),

    h2("6.3 Funciones Descartadas por Ahora"),
    p("Las funciones de \"Plantillas de carnet múltiples\" y \"Modo claro/oscuro\" se descartan para esta iteración por tener baja prioridad y alto costo de implementación. La función de \"Backup de base de datos\" se posterga por considerarse una característica más propia de un panel de administración del sistema que de un panel funcional de asistencia."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter7() {
  return [
    h1("CAPÍTULO 7. ROADMAP DE IMPLEMENTACIÓN"),

    h2("7.1 Visión General"),
    p("El plan se ejecuta en cuatro fases secuenciales, cada una de las cuales produce un entregable verificable de forma independiente. La estimación total es de trece horas de trabajo de desarrollo, distribuidas según se detalla en la siguiente tabla."),

    makeTable(
      ["Fase", "Descripción", "Tareas", "Horas", "Dependencia"],
      [
        ["F1", "Limpieza de emojis", "8 reemplazos en vistas y layout", "2h", "Ninguna"],
        ["F2", "Rediseño dashboard", "KPIs, gráficos, tabla, espaciado", "4h", "F1 (recomendada)"],
        ["F3", "Rediseño carnet", "Componente CredentialCardV2 estilo bancario", "4h", "F1 (recomendada)"],
        ["F4", "Generador QR por carnet", "Nueva vista BuscadorQrView + nav + sidebar", "3h", "F3 (usa CredentialCardV2)"],
      ],
      [8, 30, 35, 12, 15],
    ),
    caption("Tabla 7.1. Roadmap de implementación por fases"),

    h2("7.2 Detalle por Fase"),

    h3("7.2.1 Fase 1 - Limpieza de Emojis (2 horas)"),
    p("Esta es la fase más rápida y de menor riesgo. Se realiza primero porque establece la base visual sobre la que se construirán los rediseños posteriores. Las tareas concretas son:"),
    bullet("Reemplazar los 20 emojis catalogados en la Tabla 2.1 por sus iconos Lucide equivalentes."),
    bullet("Verificar que los tamaños de iconos sean consistentes (16px en botones, 18px en sidebar, 24-28px en encabezados)."),
    bullet("Ajustar gaps y alineaciones flexbox donde sea necesario tras el cambio de emoji a icono SVG."),
    bullet("Ejecutar bun run lint para validar que no haya errores."),
    bullet("Verificar con Agent Browser que todas las vistas sigan funcionando."),

    h3("7.2.2 Fase 2 - Rediseño del Dashboard (4 horas)"),
    p("Esta fase requiere más tiempo porque implica ajustes finos de espaciado, tipografía y jerarquía visual. Las tareas son:"),
    bullet("Aumentar el padding de las tarjetas KPI de 1.25rem a 1.75rem."),
    bullet("Cambiar el tamaño del número principal de KPI de 1.75rem a 2.5rem."),
    bullet("Reorganizar la rejilla de gráficos de 2:1 a 1:1."),
    bullet("Aumentar la altura de los canvas de gráficos de 280px a 320px."),
    bullet("Ajustar encabezados: pasar títulos de sección a 16px semibold con icono Lucide."),
    bullet("Refinar la tabla de últimos registros con padding aumentado y tipografía mejorada."),
    bullet("Añadir tracking-wider y uppercase a los encabezados de tabla."),
    bullet("Reducir la opacidad de los glows de tarjetas KPI de 0.15 a 0.08."),

    h3("7.2.3 Fase 3 - Rediseño del Carnet (4 horas)"),
    p("Esta fase crea el componente CredentialCardV2 reutilizable con estilo de tarjeta bancaria. Las tareas son:"),
    bullet("Crear el archivo src/components/CredentialCardV2.tsx."),
    bullet("Implementar la estructura horizontal 540x340px con dos zonas (60% datos / 40% QR)."),
    bullet("Añadir el gradiente de fondo codificado por estado (azul para activo, ámbar para suspendido, gris para inactivo)."),
    bullet("Añadir los elementos decorativos: chip dorado, banda magnética, logo universidad, textos secundarios."),
    bullet("Implementar la jerarquía tipográfica de la Tabla 4.2."),
    bullet("Reemplazar el componente CredentialCard actual en EstudiantesView.tsx y GeneradorQrView.tsx."),
    bullet("Actualizar la función imprimirCredencial para que genere HTML con el nuevo diseño."),
    bullet("Verificar la impresión con el diálogo de impresión del navegador."),

    h3("7.2.4 Fase 4 - Generador QR por Carnet (3 horas)"),
    p("Esta fase añade la nueva vista dedicada. Las tareas son:"),
    bullet("Añadir 'admin-buscador-qr' al tipo ViewKey en src/lib/nav.ts."),
    bullet("Crear src/views/BuscadorQrView.tsx con la estructura descrita en el capítulo 5."),
    bullet("Añadir la entrada \"Generar QR\" en el Sidebar con icono QrCode."),
    bullet("Añadir el caso al switch de vistas en src/app/page.tsx."),
    bullet("Implementar la validación de formato de carnet antes de la petición."),
    bullet("Implementar el manejo de errores de la Tabla 5.1."),
    bullet("Integrar el componente CredentialCardV2 para mostrar el resultado."),
    bullet("Verificar con Agent Browser el flujo completo: login como admin, navegar a Generar QR, ingresar carnet válido, verificar carnet generado."),

    h2("7.3 Orden de Ejecución Recomendado"),
    p("Aunque las fases F2 y F3 son independientes entre sí (pueden ejecutarse en cualquier orden tras F1), se recomienda el orden F1 → F2 → F3 → F4 porque: la fase F2 (dashboard) es más visible y el usuario notará la mejora inmediatamente, lo que da confianza para continuar; la fase F3 (carnet) establece el componente reutilizable que F4 necesita; y la fase F4 cierra el plan con la nueva función solicitada."),

    h2("7.4 Verificación Post-Implementación"),
    p("Tras completar cada fase, se debe realizar la siguiente verificación obligatoria:"),
    bullet("Ejecutar bun run lint y confirmar cero errores."),
    bullet("Revisar el dev.log para confirmar que no hay errores de runtime."),
    bullet("Usar Agent Browser para navegar a la vista afectada y verificar que se renderiza correctamente."),
    bullet("Probar el flujo funcional principal de la vista (login, CRUD, generación QR, etc.)."),
    bullet("Registrar el cambio en /home/z/my-project/worklog.md con el formato establecido."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter8() {
  return [
    h1("CAPÍTULO 8. RECOMENDACIONES Y CRITERIOS DE ACEPTACIÓN"),

    h2("8.1 Recomendaciones Técnicas"),

    h3("8.1.1 Mantenibilidad del Componente CredentialCardV2"),
    p("El nuevo componente CredentialCardV2 debe diseñarse como un componente puro de presentación que reciba todos los datos por props, sin lógica de estado ni llamadas a la API. Esto permite reutilizarlo en tres ubicaciones (modal de estudiantes, vista Generador QR y nueva vista Buscador QR) sin duplicar código. La firma del componente debería ser: function CredentialCardV2({ estudiante, qrDataUrl, onDownload, onPrint }: CredentialCardV2Props) donde las callbacks onDownload y onPrint son opcionales y permiten a cada vista padre manejar las acciones según su contexto."),

    h3("8.1.2 Uso de Framer Motion para Micro-Animaciones"),
    p("El proyecto ya tiene instalada la librería framer-motion. Se recomienda utilizarla para añadir micro-animaciones sutiles que mejoren la percepción de calidad sin distraer: transición fade-in al cargar vistas, animación de slide-up al abrir modales, y un hover scale de 1.02 en las tarjetas KPI. Estas animaciones deben tener una duración corta (200-300ms) y usar easing ease-out para no afectar la sensación de velocidad."),

    h3("8.1.3 Documentación de Cambios en worklog.md"),
    p("Cada fase completada debe registrarse en el archivo /home/z/my-project/worklog.md siguiendo el formato establecido en las instrucciones del sistema. El registro debe incluir: el identificador de la tarea (por ejemplo, \"Fase 1 - Limpieza de emojis\"), el agente que la ejecutó, las tareas concretas realizadas, los archivos modificados, y un resumen de los resultados. Esto permite trazabilidad y facilita la reversión si se detectan problemas posteriores."),

    h3("8.1.4 Validación con Agent Browser tras Cada Fase"),
    p("La verificación visual con Agent Browser es obligatoria tras cada fase. El procedimiento es: abrir el navegador en localhost:3000, iniciar sesión como admin, navegar a la vista afectada, hacer clic en los elementos principales (botones, modales, tabs) y confirmar que la funcionalidad se mantiene. Si se detecta cualquier defecto visual o funcional, se debe corregir antes de pasar a la siguiente fase."),

    h3("8.1.5 Preservación de la Estructura de Datos"),
    p("Ninguna de las fases del plan debe modificar la estructura de la base de datos, los endpoints de la API ni los tipos de TypeScript en src/lib/types.ts. Esto garantiza que los datos sembrados sigan siendo válidos y que no se introduzcan regresiones en el backend. Si alguna mejora futura requiere cambios en el modelo de datos, debe gestionarse como un plan separado."),

    h2("8.2 Criterios de Aceptación por Fase"),

    h3("8.2.1 Criterios Fase 1 - Limpieza de Emojis"),
    bullet("No queda ningún emoji en los siete archivos de vistas ni en los componentes de layout."),
    bullet("Todos los iconos de reemplazo son de la librería Lucide React."),
    bullet("Los tamaños de iconos son consistentes según las reglas de la sección 2.3."),
    bullet("La herramienta grep no encuentra emojis en src/views/ ni src/components/layout/."),
    bullet("Las siete vistas se renderizan sin errores tras el cambio."),

    h3("8.2.2 Criterios Fase 2 - Rediseño Dashboard"),
    bullet("Las tarjetas KPI tienen padding de 1.75rem y número principal de 2.5rem."),
    bullet("La rejilla de gráficos usa proporción 1:1 con altura de canvas de 320px."),
    bullet("Los encabezados de sección tienen icono Lucide y tamaño 16px semibold."),
    bullet("La tabla de últimos registros tiene padding de celda de 1rem y encabezados uppercase tracking-wider."),
    bullet("El espaciado entre secciones verticales es de 2rem consistente."),

    h3("8.2.3 Criterios Fase 3 - Rediseño Carnnet"),
    bullet("El componente CredentialCardV2 existe en src/components/CredentialCardV2.tsx."),
    bullet("Las dimensiones del carnet son 540x340 píxeles (proporción 1.586:1)."),
    bullet("El gradiente de fondo varía según el estado del estudiante (azul/ámbar/gris)."),
    bullet("Los elementos decorativos (chip, banda, logo) están presentes."),
    bullet("El componente se utiliza en EstudiantesView, GeneradorQrView y BuscadorQrView."),
    bullet("La función de impresión genera el nuevo diseño correctamente."),

    h3("8.2.4 Criterios Fase 4 - Generador QR por Carnet"),
    bullet("La vista BuscadorQrView.tsx existe y es accesible desde el sidebar admin."),
    bullet("La entrada \"Generar QR\" aparece en el sidebar con icono QrCode."),
    bullet("El input valida el formato EST-YYYY-NNNN antes de hacer la petición."),
    bullet("Al ingresar un carnet válido, se muestra el CredentialCardV2 con QR."),
    bullet("Los botones Descargar QR e Imprimir Carnet funcionan correctamente."),
    bullet("Los errores (carnet no encontrado, formato inválido) muestran mensajes claros."),
    bullet("El botón \"Buscar Otro\" limpia el formulario y permite una nueva búsqueda."),

    h2("8.3 Riesgos y Mitigaciones"),
    p("Se identifican los siguientes riesgos durante la ejecución del plan, con sus mitigaciones correspondientes:"),
    makeTable(
      ["Riesgo", "Probabilidad", "Impacto", "Mitigación"],
      [
        ["Iconos Lucide no encontrados para algún caso", "Baja", "Bajo", "La librería tiene 1000+ iconos; usar iconos alternativos similares"],
        ["El rediseño del carnet rompe la impresión", "Media", "Medio", "Probar la impresión tras cada ajuste con el diálogo del navegador"],
        ["La nueva vista BuscadorQrView no se registra en nav.ts", "Baja", "Alto", "Verificar el tipo ViewKey y el switch en page.tsx tras añadir la entrada"],
        ["Conflictos de estilos tras los cambios de espaciado", "Media", "Bajo", "Validar con Agent Browser cada vista tras cambios de CSS"],
        ["Pérdida de funcionalidad CRUD en EstudiantesView", "Baja", "Alto", "No modificar la lógica de handlers, solo el componente visual del carnet"],
      ],
      [30, 15, 15, 40],
    ),
    caption("Tabla 8.1. Matriz de riesgos del plan"),

    h2("8.4 Cierre del Plan"),
    p("Una vez completadas las cuatro fases y verificados todos los criterios de aceptación, el plan se considera finalizado. El sistema habrá mejorado su estética profesional mediante la eliminación de emojis y el rediseño del dashboard y carnet; habrá incorporado una nueva función útil para la generación ágil de credenciales por carnet; y mantendrá intacta toda la funcionalidad existente. El siguiente paso natural sería abordar las funciones adicionales catalogadas en el capítulo 6, priorizando las notificaciones in-app y la gestión de usuarios por su alto impacto y baja complejidad."),
  ];
}

// ────────────────────────────────────────────────────────────
// 8. ENSAMBLAJE
// ────────────────────────────────────────────────────────────
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417, header: 850, footer: 992 };
const pgSize = { width: 11906, height: 16838 };

function pageNumFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: 240 },
      children: [new TextRun({
        children: [PageNumber.CURRENT],
        size: 20, color: P.secondary, font: FONT.body,
      })],
    })],
  });
}

const doc = new Document({
  creator: "Franco",
  title: "Plan de Mejora del Sistema de Asistencia QR",
  description: "Rediseño de UI, nuevas funciones y generador QR por carnet",
  styles: {
    default: {
      document: {
        run: { font: FONT.body, size: 24, color: P.body },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT.heading, size: 32, bold: true, color: P.primary },
        paragraph: { spacing: { before: 480, after: 240, line: 360 }, alignment: AlignmentType.CENTER },
      },
      heading2: {
        run: { font: FONT.heading, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 180, line: 312 } },
      },
      heading3: {
        run: { font: FONT.heading, size: 26, bold: true, color: P.primary },
        paragraph: { spacing: { before: 240, after: 120, line: 312 } },
      },
    },
  },
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{
        level: 0,
        format: LevelFormat.BULLET,
        text: "•",
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } },
      }],
    }],
  },
  sections: [
    {
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCover(),
    },
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
        },
      },
      footers: { default: pageNumFooter() },
      children: buildTOC(),
    },
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      footers: { default: pageNumFooter() },
      children: [
        ...chapter1(),
        ...chapter2(),
        ...chapter3(),
        ...chapter4(),
        ...chapter5(),
        ...chapter6(),
        ...chapter7(),
        ...chapter8(),
      ],
    },
  ],
});

const outputPath = "/home/z/my-project/download/Plan_Mejora_Sistema_QR.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(outputPath, buf);
  console.log("✅ Plan generado:", outputPath);
  console.log("   Tamaño:", (buf.length / 1024).toFixed(1), "KB");
}).catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
