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
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 360 },
      children: [new TextRun({
        text: "Tabla de Contenido",
        bold: true, size: 36, font: FONTS.heading, color: "000000",
      })],
    }),
    new TableOfContents("Tabla de Contenido", {
      hyperlink: true,
      headingStyleRange: "1-3",
    }),
    new Paragraph({
      spacing: { before: 200 },
      children: [new TextRun({
        text: "Nota: Esta tabla de contenido se genera mediante códigos de campo. Para actualizar los números de página después de editar, haga clic derecho sobre la tabla y seleccione \"Actualizar campos\".",
        italics: true, size: 18, color: "888888", font: FONTS.body,
      })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

module.exports = {
  // exports para uso modular si hace falta
  P, FONTS, NB, noBorders, allNoBorders,
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
  buildCover, pageFooter, buildTocSection,
};
