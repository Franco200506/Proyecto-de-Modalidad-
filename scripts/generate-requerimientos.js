/**
 * generate-requerimientos.js — Genera el documento de Requerimientos Funcionales
 * y No Funcionales del sistema.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");

const H = require("./docx-helpers");
const R1 = require("./requerimientos-content-1");
const R2 = require("./requerimientos-content-2");

const OUT = "/home/z/my-project/download/Requerimientos_Sistema_Asistencia_QR.docx";
const { P, FONTS } = H;

function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  children.push(new Paragraph({ spacing: { before: 1800 }, children: [] }));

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
    spacing: { after: 600 },
    children: [new TextRun({
      text: "FACULTAD DE INGENIERÍA",
      size: 22, font: FONTS.body, color: "404040",
      characterSpacing: 80,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new ImageRun({
      data: fs.readFileSync("/home/z/my-project/public/logo-unmrma.png"),
      transformation: { width: 120, height: 171 },
      type: "png",
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 800 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 4 } },
    children: [],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({
      text: "ESPECIFICACIÓN DE REQUERIMIENTOS",
      size: 36, bold: true, font: FONTS.body, color: "404040",
      characterSpacing: 200,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control de Asistencia",
      size: 44, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Estudiantil por Código QR",
      size: 44, bold: true, font: FONTS.heading, color: "000000",
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({
      text: "Documento formal de requerimientos funcionales y no funcionales del sistema, con matriz de trazabilidad",
      size: 22, italics: true, font: FONTS.body, color: "404040",
    })],
  }));

  const metaEntries = [
    { label: "Versión del documento", value: "1.0" },
    { label: "Total requerimientos", value: "79 funcionales + 49 no funcionales" },
    { label: "Año", value: "2026" },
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
          children: [new TextRun({ text: entry.label + ":", size: 22, font: FONTS.body, color: "000000" })],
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
          children: [new TextRun({ text: entry.value, size: 22, font: FONTS.body, color: "000000" })],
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

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    border: { top: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 8 } },
    spacing: { before: 400 },
    children: [new TextRun({
      text: "GUATEMALA, CENTRO AMÉRICA  ·  2026",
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

async function main() {
  console.log("Generando documento de Requerimientos...");

  const bodyChildren = [
    ...R1.buildIntroduccion(),
    ...R1.buildFuncionales(),
    ...R2.buildNoFuncionales(),
    ...R2.buildTrazabilidad(),
  ];

  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR - UNMRMA",
    title: "Requerimientos Funcionales y No Funcionales del Sistema",
    description: "Especificación formal de requerimientos del sistema",
    styles: {
      default: {
        document: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 24, color: "000000" },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 32, bold: true, color: "000000" },
          paragraph: { spacing: { before: 480, after: 240, line: 312 } },
        },
        heading2: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 28, bold: true, color: "000000" },
          paragraph: { spacing: { before: 360, after: 180, line: 312 } },
        },
        heading3: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 24, bold: true, color: "000000" },
          paragraph: { spacing: { before: 240, after: 120, line: 312 } },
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
            pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
          },
        },
        footers: { default: makeFooter() },
        children: H.buildTocSection(),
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
  console.log(`✅ Documento generado: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => { console.error("❌ Error:", err); process.exit(1); });
