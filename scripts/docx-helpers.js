/**
 * generate-docx.js — Genera el documento Word con la documentación técnica
 * del Sistema de Control de Asistencia Estudiantil por QR.
 *
 * Estructura (15 secciones):
 *   1. Portada (R5 Academic, paleta ACADEMIC)
 *   2. TOC (numeración romana)
 *   3-15. Cuerpo (numeración arábiga desde 1)
 *
 * Genera: /home/z/my-project/download/Documentacion_Sistema_Asistencia_QR.docx
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, TableOfContents, SectionType, TableLayoutType,
  LevelFormat,
} = require("docx");
const fs = require("fs");
const path = require("path");
const { imageSize } = require("image-size");

// ============================================================
// PALETA ACADEMIC (B/N puro)
// ============================================================
const P = {
  bg: "FFFFFF",
  primary: "000000",
  body: "000000",
  secondary: "404040",
  accent: "000000",
  surface: "F5F5F5",
};

const FONTS = {
  body: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
  heading: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
  mono: { ascii: "Courier New", eastAsia: "Courier New" },
};

// ============================================================
// BORDES UTILITARIOS
// ============================================================
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = {
  top: NB, bottom: NB, left: NB, right: NB,
  insideHorizontal: NB, insideVertical: NB,
};

// ============================================================
// HELPERS DE PÁRRAFOS
// ============================================================
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.LEFT,
    spacing: { before: 480, after: 240, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 32, color: P.primary, font: FONTS.heading,
    })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 180, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 28, color: P.primary, font: FONTS.heading,
    })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 120, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 24, color: P.primary, font: FONTS.heading,
    })],
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 480 },
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONTS.body,
      ...opts,
    })],
  });
}

function pNoIndent(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONTS.body,
      ...opts,
    })],
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240, line: 312 },
    children: [new TextRun({
      text, size: 20, italics: true, color: P.secondary, font: FONTS.body,
    })],
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { line: 312, after: 80 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONTS.body,
    })],
  });
}

function code(text) {
  // Bloque de código: monoespaciado, fondo gris claro, sin indent, line-height ajustado
  const lines = text.split("\n");
  return lines.map(line => new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 260, after: 0 },
    shading: { type: ShadingType.CLEAR, fill: "F4F4F4" },
    indent: { left: 240 },
    children: [new TextRun({
      text: line || " ",
      size: 18, color: "000000", font: FONTS.mono,
    })],
  }));
}

function codeBlock(text, title) {
  const result = [];
  if (title) {
    result.push(new Paragraph({
      keepNext: true,
      spacing: { before: 200, after: 60 },
      children: [new TextRun({
        text: title, bold: true, size: 22, color: P.primary, font: FONTS.heading,
      })],
    }));
  }
  result.push(...code(text));
  result.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
  return result;
}

// ============================================================
// HELPERS DE TABLAS (Three-Line Academic)
// ============================================================
function tableCell(text, opts = {}) {
  const {
    bold = false, header = false, align = AlignmentType.LEFT,
    widthPct = null, fontSize = 20,
  } = opts;
  return new TableCell({
    ...(widthPct ? { width: { size: widthPct, type: WidthType.PERCENTAGE } } : {}),
    shading: header
      ? { type: ShadingType.CLEAR, fill: "EEEEEE" }
      : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 280 },
      children: [new TextRun({
        text: String(text), bold: bold || header, size: fontSize,
        color: "000000", font: FONTS.body,
      })],
    })],
  });
}

function threeLineTable(headers, rows, widths = null) {
  // widths: array de porcentajes opcional
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => tableCell(h, {
      header: true,
      widthPct: widths ? widths[i] : null,
      align: AlignmentType.CENTER,
    })),
  });
  const dataRows = rows.map(row => new TableRow({
    cantSplit: true,
    children: row.map((c, i) => tableCell(c, {
      widthPct: widths ? widths[i] : null,
    })),
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 8, color: "000000" },
      bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000" },
      left: NB, right: NB,
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [headerRow, ...dataRows],
  });
}

function tableTitle(text) {
  return new Paragraph({
    keepNext: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({
      text, bold: true, size: 22, color: P.primary, font: FONTS.heading,
    })],
  });
}

// ============================================================
// HELPER DE IMÁGENES (con compresión para reducir tamaño del doc)
// ============================================================
function imageParagraph(filepath, displayWidth = 450) {
  const buf = fs.readFileSync(filepath);
  const dims = imageSize(buf);
  const displayHeight = Math.round(displayWidth * (dims.height / dims.width));
  const isJpg = filepath.toLowerCase().endsWith('.jpg') || filepath.toLowerCase().endsWith('.jpeg');
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 80 },
    children: [new ImageRun({
      data: buf,
      transformation: { width: displayWidth, height: displayHeight },
      type: isJpg ? "jpg" : "png",
    })],
  });
}

// ============================================================
// PORTADA R5 (Academic, paleta ACADEMIC = B/N puro)
// ============================================================
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  // Top whitespace
  children.push(new Paragraph({ spacing: { before: 3000 }, children: [] }));

  // Nombre de la universidad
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

  // Línea separadora (border paragraph)
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 600 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "000000", space: 8 } },
    children: [],
  }));

  // Título principal
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 600, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control de Asistencia",
      size: 56, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 500, line: 600, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Estudiantil por Código QR",
      size: 56, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));

  // Subtítulo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1400 },
    children: [new TextRun({
      text: "Documentación Técnica del Proyecto",
      size: 30, italics: true, font: FONTS.body, color: "404040",
    })],
  }));

  // Tabla de metadatos (R5 meta table)
  const metaEntries = [
    { label: "Proyecto", value: "Control de Asistencia QR" },
    { label: "Tecnología principal", value: "Next.js 16 + Prisma + SQLite" },
    { label: "Año", value: "2026" },
    { label: "Versión del documento", value: "1.0" },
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

  // Bottom whitespace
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

  // Wrapper table 16838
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
// FOOTER (número de página)
// ============================================================
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        children: [PageNumber.CURRENT], size: 20, font: FONTS.body, color: "000000",
      })],
    })],
  });
}

// ============================================================
// SECCIÓN 2: TOC
// ============================================================
function buildTocSection() {
  // Índice manual simple (sin TableOfContents que causa errores en Word)
  const tocItems = [
    { level: 1, text: "Resumen" },
    { level: 1, text: "Índice General" },
    { level: 1, text: "Índice de Tablas" },
    { level: 1, text: "Índice de Figuras" },
    { level: 1, text: "Capítulo 1: Introducción" },
    { level: 2, text: "1.1 Contexto Institucional" },
    { level: 2, text: "1.2 Planteamiento del Problema" },
    { level: 2, text: "1.3 Formulación de la Pregunta de Investigación" },
    { level: 2, text: "1.4 Alcance y Delimitación" },
    { level: 2, text: "1.5 Estructura del Documento" },
    { level: 1, text: "Capítulo 2: Objetivos del Proyecto" },
    { level: 2, text: "2.1 Objetivo General" },
    { level: 2, text: "2.2 Objetivos Específicos" },
    { level: 1, text: "Capítulo 3: Justificación y Viabilidad" },
    { level: 2, text: "3.1 Justificación Operativa" },
    { level: 2, text: "3.2 Justificación Analítica" },
    { level: 2, text: "3.3 Viabilidad Técnica" },
    { level: 2, text: "3.4 Viabilidad Económica" },
    { level: 1, text: "Capítulo 4: Marco Teórico" },
    { level: 2, text: "4.1 Aplicaciones Web Full-Stack y SPA" },
    { level: 2, text: "4.2 Next.js y el Paradigma de App Router" },
    { level: 2, text: "4.3 TypeScript y el Tipado Estático" },
    { level: 2, text: "4.4 Prisma ORM y SQLite" },
    { level: 2, text: "4.5 Autenticación con JWT y bcrypt" },
    { level: 2, text: "4.6 WebSockets y Socket.io" },
    { level: 2, text: "4.7 Escaneo de QR en el Navegador" },
    { level: 2, text: "4.8 Progressive Web Apps" },
    { level: 2, text: "4.9 Seguridad" },
    { level: 2, text: "4.10 Gestión del Proyecto" },
    { level: 1, text: "Capítulo 5: Metodología de Desarrollo" },
    { level: 1, text: "Capítulo 6: Análisis y Diseño del Sistema" },
    { level: 1, text: "Capítulo 7: Implementación" },
    { level: 1, text: "Capítulo 8: Pruebas y Resultados" },
    { level: 1, text: "Capítulo 9: Conclusiones y Recomendaciones" },
    { level: 1, text: "Referencias" },
  ];

  const result = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 360 },
      children: [new TextRun({
        text: "Tabla de Contenido",
        bold: true, size: 36, font: FONTS.heading, color: "000000",
      })],
    }),
  ];

  for (const item of tocItems) {
    result.push(new Paragraph({
      spacing: { line: 312, after: 60 },
      indent: item.level === 2 ? { left: 720 } : {},
      children: [new TextRun({
        text: item.text,
        size: item.level === 1 ? 24 : 22,
        bold: item.level === 1,
        color: item.level === 1 ? "000000" : "404040",
        font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
      })],
    }));
  }

  result.push(new Paragraph({ children: [new PageBreak()] }));
  return result;
}

module.exports = {
  // exports para uso modular si hace falta
  P, FONTS, NB, noBorders, allNoBorders,
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
  buildCover, pageFooter, buildTocSection,
};
