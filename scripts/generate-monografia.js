/**
 * generate-monografia.js — Genera la monografía técnica completa del proyecto.
 *
 * Estructura (15+ secciones):
 *   1. Portada formal de monografía
 *   2. TOC (Tabla de Contenido)
 *   3. Resumen
 *   4-12. 9 capítulos (Introducción a Conclusiones)
 *   13. Bibliografía
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");

const H = require("./docx-helpers");
const M1 = require("./monografia-content-1");
const M2 = require("./monografia-content-2");
const M3 = require("./monografia-content-3");
const M4 = require("./monografia-content-4");

const OUT = "/home/z/my-project/download/Monografia_Sistema_Asistencia_QR.docx";

const { P, FONTS } = H;

// ============================================================
// PORTADA FORMAL DE MONOGRAFÍA
// ============================================================
function buildMonografiaCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 1400 }, children: [] }));

  // Institución
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({
      text: "UNIVERSIDAD NACIONAL MULTIDISCIPLINARIA",
      size: 28, bold: true, font: FONTS.body, color: "000000",
      characterSpacing: 60,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({
      text: "RICARDO MORALES AVILÉS",
      size: 28, bold: true, font: FONTS.body, color: "000000",
      characterSpacing: 60,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [new TextRun({
      text: "FACULTAD DE INGENIERÍA",
      size: 22, font: FONTS.body, color: "404040",
      characterSpacing: 80,
    })],
  }));

  // Línea separadora
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 800 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 4 } },
    children: [],
  }));

  children.push(new Paragraph({ spacing: { before: 600 }, children: [] }));

  // Tipo de documento
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({
      text: "MONOGRAFÍA",
      size: 36, bold: true, font: FONTS.body, color: "404040",
      characterSpacing: 200,
    })],
  }));

  // Título del trabajo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "SISTEMA DE CONTROL DE ASISTENCIA",
      size: 52, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "ESTUDIANTIL POR CÓDIGO QR",
      size: 52, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));

  // Subtítulo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({
      text: "Diseño, desarrollo e implementación de un sistema web full-stack basado en Next.js 16, Prisma ORM y SQLite para la automatización del control de asistencia estudiantil",
      size: 24, italics: true, font: FONTS.body, color: "404040",
    })],
  }));

  children.push(new Paragraph({ spacing: { before: 600 }, children: [] }));

  // Tabla de metadatos
  const metaEntries = [
    { label: "Trabajo presentado por", value: "Estudiante de Ingeniería de Sistemas" },
    { label: "Carrera", value: "Ingeniería de Sistemas" },
    { label: "Año académico", value: "2026" },
    { label: "Versión del documento", value: "1.0" },
  ];
  const metaRows = metaEntries.map(entry => new TableRow({
    children: [
      new TableCell({
        width: { size: 40, type: WidthType.PERCENTAGE },
        borders: { top: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE } },
        margins: { top: 80, bottom: 80, left: 0, right: 0 },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { line: 360 },
          children: [new TextRun({
            text: entry.label + ":", size: 22, font: FONTS.body, color: "000000",
          })],
        })],
      }),
      new TableCell({
        width: { size: 60, type: WidthType.PERCENTAGE },
        borders: {
          top: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
          bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
        },
        margins: { top: 80, bottom: 80, left: 100, right: 0 },
        children: [new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { line: 360 },
          children: [new TextRun({
            text: entry.value, size: 22, font: FONTS.body, color: "000000",
          })],
        })],
      }),
    ],
  }));

  children.push(new Table({
    width: { size: 75, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
    },
    rows: metaRows,
  }));

  children.push(new Paragraph({ spacing: { before: 800 }, children: [] }));

  // Footer con lugar y año
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { top: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 8 } },
    spacing: { before: 400 },
    children: [new TextRun({
      text: "GUATEMALA, CENTRO AMÉRICA",
      size: 22, bold: true, font: FONTS.body, color: "000000",
      characterSpacing: 100,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100 },
    children: [new TextRun({
      text: "JULIO DE 2026",
      size: 22, bold: true, font: FONTS.body, color: "000000",
      characterSpacing: 100,
    })],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
    },
    rows: [new TableRow({
      height: { value: PAGE_H, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "FFFFFF" },
        borders: {
          top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
          left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
        },
        verticalAlign: "top",
        margins: { left: simMarginLR, right: simMarginLR },
        children,
      })],
    })],
  })];
}

// ============================================================
// FOOTER CON NÚMERO DE PÁGINA
// ============================================================
function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        children: [PageNumber.CURRENT],
        size: 20, color: "000000", font: FONTS.body,
      })],
    })],
  });
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log("Generando monografía...");

  const bodyChildren = [
    ...M1.buildResumen(),
    ...M1.buildCapitulo1(),
    ...M1.buildCapitulo2(),
    ...M1.buildCapitulo3(),
    ...M2.buildCapitulo4(),
    ...M2.buildCapitulo5(),
    ...M3.buildCapitulo6(),
    ...M3.buildCapitulo7(),
    ...M4.buildCapitulo8(),
    ...M4.buildCapitulo9(),
    ...M4.buildBibliografia(),
  ];

  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Monografía - Sistema de Control de Asistencia Estudiantil por QR",
    description: "Monografía técnica del proyecto de fin de carrera",
    styles: {
      default: {
        document: {
          run: {
            font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
            size: 24, color: "000000",
          },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: {
            font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
            size: 32, bold: true, color: "000000",
          },
          paragraph: { spacing: { before: 480, after: 240, line: 312 } },
        },
        heading2: {
          run: {
            font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
            size: 28, bold: true, color: "000000",
          },
          paragraph: { spacing: { before: 360, after: 180, line: 312 } },
        },
        heading3: {
          run: {
            font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
            size: 24, bold: true, color: "000000",
          },
          paragraph: { spacing: { before: 240, after: 120, line: 312 } },
        },
      },
    },
    sections: [
      // SECCIÓN 1: PORTADA
      {
        properties: { page: { size: pageSize, margin: coverMargin } },
        children: buildMonografiaCover(),
      },
      // SECCIÓN 2: TOC (numeración romana)
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: {
            size: pageSize, margin: pageMargin,
            pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
          },
        },
        footers: { default: makeFooter() },
        children: H.buildTocSection(),
      },
      // SECCIÓN 3: CUERPO (numeración arábiga)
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
  console.log(`✅ Monografía generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
