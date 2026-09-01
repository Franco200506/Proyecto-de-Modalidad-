/**
 * generate-guia-estudio.js — Genera la guía de estudio para la presentación.
 */
const {
  Document, Packer, Paragraph, TextRun, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType,
} = require("docx");
const fs = require("fs");

const H = require("./docx-helpers");
const G = require("./guia-estudio-content");

const OUT = "/home/z/my-project/download/Guia_Estudio_Presentacion.docx";
const { FONTS } = H;

function buildCover() {
  const children = [];
  children.push(new Paragraph({ spacing: { before: 2500 }, children: [] }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 600 },
    children: [new TextRun({ text: "GUÍA DE ESTUDIO", size: 40, bold: true, color: "009DD5", font: { ascii: "Calibri", eastAsia: "Calibri" }, characterSpacing: 100 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 300, line: 720, lineRule: "atLeast" },
    children: [new TextRun({ text: "Sistema de Control de Asistencia", size: 44, bold: true, color: "000000", font: { ascii: "Calibri", eastAsia: "Calibri" } })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 600, line: 720, lineRule: "atLeast" },
    children: [new TextRun({ text: "Estudiantil por Código QR", size: 44, bold: true, color: "5AB24B", font: { ascii: "Calibri", eastAsia: "Calibri" } })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 200 },
    children: [new TextRun({ text: "Todo lo que se utilizó en el proyecto: Frontend, Backend, Base de Datos, Tiempo Real, PWA y Seguridad", size: 22, italics: true, color: "706F6F", font: { ascii: "Calibri", eastAsia: "Calibri" } })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 600 },
    border: { top: { style: BorderStyle.SINGLE, size: 12, color: "009DD5", space: 12 } },
    children: [new TextRun({ text: "Universidad Nacional Multidisciplinaria Ricardo Morales Avilés · 2026", size: 20, color: "706F6F", font: { ascii: "Calibri", eastAsia: "Calibri" } })],
  }));
  children.push(new Paragraph({ children: [new (require("docx").PageBreak)()] }));
  return children;
}

function makeFooter() {
  return new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "706F6F", font: { ascii: "Calibri", eastAsia: "Calibri" } })] })] });
}

async function main() {
  console.log("Generando guía de estudio...");
  const bodyChildren = [
    ...G.buildIntroduccion(),
    ...G.buildFrontend(),
    ...G.buildBackend(),
    ...G.buildBD(),
    ...G.buildTiempoReal(),
    ...G.buildPWA(),
    ...G.buildSeguridad(),
    ...G.buildHerramientas(),
    ...G.buildDefensa(),
  ];
  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1080, bottom: 1080, left: 1080, right: 1080 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR - UNMRMA",
    title: "Guía de Estudio para la Presentación",
    styles: {
      default: {
        document: { run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 24, color: "000000" }, paragraph: { spacing: { line: 312 } } },
        heading1: { run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 36, bold: true, color: "000000" }, paragraph: { spacing: { before: 480, after: 240, line: 312 } } },
        heading2: { run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 28, bold: true, color: "009DD5" }, paragraph: { spacing: { before: 360, after: 160, line: 312 } } },
        heading3: { run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 24, bold: true, color: "5AB24B" }, paragraph: { spacing: { before: 240, after: 120, line: 312 } } },
      },
    },
    sections: [
      {
        properties: { page: { size: pageSize, margin: pageMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } },
        footers: { default: makeFooter() },
        children: [...buildCover(), ...bodyChildren],
      },
    ],
  });

  console.log("Empaquetando...");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buffer);
  console.log(`✅ Guía generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => { console.error("❌", err); process.exit(1); });
