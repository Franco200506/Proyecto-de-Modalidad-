/**
 * generate-guia-admin.js — Script principal que ensambla la Guía de Usuario.
 */
const {
  Document, Packer, Paragraph, TextRun, PageBreak,
  AlignmentType, HeadingLevel, NumberFormat, SectionType,
  PageOrientation, Header, Footer, PageNumber,
} = require("docx");
const fs = require("fs");

const H = require("./docx-helpers");
const G1 = require("./guia-content-1");
const G2 = require("./guia-content-2");
const G3 = require("./guia-content-3");
const G4 = require("./guia-content-4");

const OUT = "/home/z/my-project/download/Guia_Administrador_Sistema_Asistencia_QR.docx";

const { P, FONTS } = H;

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
  console.log("Iniciando generación de la Guía de Usuario...");

  const bodyChildren = [
    ...G1.buildIntroduccion(),
    ...G1.buildCapitulo1(),
    ...G2.buildCapitulo2(),
    ...G2.buildCapitulo3(),
    ...G3.buildCapitulo4(),
    ...G3.buildCapitulo5(),
    ...G3.buildCapitulo6(),
    ...G4.buildCapitulo7(),
    ...G4.buildCapitulo8(),
  ];

  console.log(`  Cuerpo: ${bodyChildren.length} elementos`);

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
  const coverMargin = { top: 0, bottom: 0, left: 0, right: 0 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR",
    title: "Guía de Usuario — Rol Administrador",
    description: "Manual paso a paso para el uso del sistema por parte del administrador",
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
        properties: {
          page: { size: pageSize, margin: coverMargin },
        },
        children: G1.buildGuiaCover(),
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
  console.log(`✅ Guía generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => {
  console.error("❌ Error:", err);
  process.exit(1);
});
