/**
 * generate-docx.js — Script principal que ensambla todas las secciones
 * y genera el documento Word final.
 */
const {
  Document, Packer, Paragraph, TextRun, PageBreak,
  AlignmentType, HeadingLevel, NumberFormat, SectionType,
  PageOrientation, Header, Footer, PageNumber,
} = require("docx");
const fs = require("fs");

const H = require("./docx-helpers");
const C1 = require("./docx-content-1");
const C2 = require("./docx-content-2");
const C3 = require("./docx-content-3");
const C4 = require("./docx-content-4");

const OUT = "/home/z/my-project/download/Documentacion_Sistema_Asistencia_QR.docx";

const { P, FONTS } = H;

// ============================================================
// PIE DE PÁGINA (número de página)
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
// ENSAMBLAJE DEL DOCUMENTO
// ============================================================
async function main() {
  console.log("Iniciando generación del documento Word...");

  // Recopilar todas las secciones del cuerpo
  const bodyChildren = [
    ...C1.buildResumenEjecutivo(),
    ...C1.buildCapitulo1(),
    ...C1.buildCapitulo2(),
    ...C2.buildCapitulo3(),
    ...C2.buildCapitulo4(),
    ...C2.buildCapitulo5(),
    ...C3.buildCapitulo6(),
    ...C3.buildCapitulo7(),
    ...C3.buildCapitulo8(),
    ...C4.buildCapitulo9(),
    ...C4.buildCapitulo10(),
    ...C4.buildCapitulo11(),
    ...C4.buildCapitulo12(),
  ];

  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  // Tamaño de página A4 estándar
  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Documentación Técnica del Sistema de Control de Asistencia Estudiantil por QR",
    description: "Documento generado automáticamente con docx-js",
    styles: {
      default: {
        document: {
          run: {
            font: { ascii: "Times New Roman", eastAsia: "Times New Roman" },
            size: 24, color: "000000",
          },
          paragraph: {
            spacing: { line: 312 },
          },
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
      // === SECCIÓN 1: PORTADA ===
      {
        properties: {
          page: {
            size: pageSize,
            margin: coverMargin,
          },
        },
        children: H.buildCover(),
      },
      // === SECCIÓN 2: TOC (numeración romana) ===
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: {
            size: pageSize,
            margin: pageMargin,
            pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
          },
        },
        footers: { default: makeFooter() },
        children: H.buildTocSection(),
      },
      // === SECCIÓN 3: CUERPO (numeración arábiga desde 1) ===
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: {
            size: pageSize,
            margin: pageMargin,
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

main().catch(err => {
  console.error("❌ Error generando documento:", err);
  process.exit(1);
});
