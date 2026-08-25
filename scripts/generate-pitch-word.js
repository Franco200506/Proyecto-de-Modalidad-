/**
 * generate-pitch-word.js — Presentación del proyecto en Word, 12 páginas, formato pitch.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");

const OUT = "/home/z/my-project/download/Presentacion_Proyecto_Pitch.docx";

const AZUL = "009DD5";
const VERDE = "5AB24B";
const GRIS = "706F6F";
const NEGRO = "000000";
const FONTS = { body: { ascii: "Calibri", eastAsia: "Calibri" }, heading: { ascii: "Calibri", eastAsia: "Calibri" } };
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };

// Helpers minimalistas para pitch
function slideTitle(num, title) {
  return new Paragraph({
    spacing: { before: 0, after: 200 },
    children: [
      new TextRun({ text: `${String(num).padStart(2, '0')}  `, size: 44, bold: true, color: AZUL, font: FONTS.heading }),
      new TextRun({ text: title, size: 36, bold: true, color: NEGRO, font: FONTS.heading }),
    ],
  });
}

function bigText(text, color = NEGRO, size = 28) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 400, after: 200 },
    children: [new TextRun({ text, size, color, font: FONTS.body })],
  });
}

function bulletShort(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { line: 360, after: 100 },
    children: [new TextRun({ text, size: 24, color: NEGRO, font: FONTS.body })],
  });
}

function statBig(num, label) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 100 },
    children: [
      new TextRun({ text: num, size: 64, bold: true, color: AZUL, font: FONTS.heading }),
    ],
  });
}

function statLabel(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text, size: 22, color: GRIS, font: FONTS.body })],
  });
}

function divider() {
  return new Paragraph({
    spacing: { before: 100, after: 300 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: AZUL, space: 4 } },
    children: [],
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        children: [PageNumber.CURRENT],
        size: 18, color: GRIS, font: FONTS.body,
      })],
    })],
  });
}

// ============================================================
// LAS 12 PÁGINAS / SLIDES
// ============================================================
function buildSlides() {
  return [

    // === SLIDE 1: PORTADA ===
    new Paragraph({ spacing: { before: 3000 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: "SISTEMA DE CONTROL DE ASISTENCIA", size: 44, bold: true, color: NEGRO, font: FONTS.heading })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: "ESTUDIANTIL POR CÓDIGO QR", size: 44, bold: true, color: AZUL, font: FONTS.heading })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: "Universidad Nacional Multidisciplinaria Ricardo Morales Avilés", size: 24, italics: true, color: GRIS, font: FONTS.body })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200 },
      border: { top: { style: BorderStyle.SINGLE, size: 12, color: VERDE, space: 8 } },
      children: [new TextRun({ text: "Presentación del Proyecto  ·  2026", size: 22, color: GRIS, font: FONTS.body })],
    }),
    pageBreak(),

    // === SLIDE 2: EL PROBLEMA ===
    slideTitle(2, "El Problema"),
    bigText("El control de asistencia en papel es lento, propenso a errores y no permite análisis en tiempo real.", GRIS, 30),
    bulletShort("📋 Listas en papel que se pierden o se dañan"),
    bulletShort("⏱️ Filas largas en el portón durante horas pico"),
    bulletShort("❌ No hay forma de detectar inasistencias a tiempo"),
    bulletShort("📊 Imposible generar reportes rápidos"),
    bulletShort("🔒 Riesgo de suplantación de identidad"),
    pageBreak(),

    // === SLIDE 3: LA SOLUCIÓN ===
    slideTitle(3, "La Solución"),
    bigText("Un sistema web que reemplaza el papel por códigos QR, con actualización en tiempo real y acceso desde cualquier dispositivo.", GRIS, 30),
    bulletShort("📱 El estudiante muestra su QR desde su teléfono"),
    bulletShort("📷 El guardia lo escanea en 2 segundos"),
    bulletShort("⚡ El dashboard se actualiza al instante"),
    bulletShort("📊 Reportes exportables a Excel y Word"),
    bulletShort("🔐 Tres roles: Admin, Guardia y Estudiante"),
    pageBreak(),

    // === SLIDE 4: TECNOLOGÍA ===
    slideTitle(4, "Tecnología Moderna"),
    bigText("Construido con el stack más actual del mercado:", GRIS, 28),
    bulletShort("Next.js 16 — Framework full-stack"),
    bulletShort("React 18 + TypeScript — UI reactiva y tipada"),
    bulletShort("Prisma ORM + SQLite — Base de datos sin servidor"),
    bulletShort("Socket.io — Tiempo real sin refrescar"),
    bulletShort("PWA — Instalable como app nativa"),
    bulletShort("JWT — Autenticación segura y escalable"),
    pageBreak(),

    // === SLIDE 5: DASHBOARD EN TIEMPO REAL ===
    slideTitle(5, "Dashboard en Tiempo Real"),
    bigText("El administrador ve todo lo que pasa, al instante.", GRIS, 30),
    bulletShort("✅ KPIs: entradas, salidas, puntuales y tardías del día"),
    bulletShort("📡 Actualización automática vía WebSocket"),
    bulletShort("🔍 Filtros por carrera, fecha y puntualidad"),
    bulletShort("🎨 Badges visuales: verde PUNTUAL, amarillo TARDÍA"),
    bigText("Sin refrescar la página. Todo ocurre solo.", AZUL, 26),
    pageBreak(),

    // === SLIDE 6: 3 ROLES, 1 SISTEMA ===
    slideTitle(6, "Tres Roles, Un Sistema"),
    new Paragraph({ spacing: { before: 200 }, children: [] }),
    new Paragraph({
      spacing: { after: 200, line: 400 },
      children: [
        new TextRun({ text: "🛡️ Administrador  ", size: 28, bold: true, color: AZUL, font: FONTS.body }),
        new TextRun({ text: "— Gestiona estudiantes, horarios, reportes y usuarios", size: 24, color: GRIS, font: FONTS.body }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200, line: 400 },
      children: [
        new TextRun({ text: "📷 Guardia  ", size: 28, bold: true, color: GRIS, font: FONTS.body }),
        new TextRun({ text: "— Escanea QR y registra entradas/salidas", size: 24, color: GRIS, font: FONTS.body }),
      ],
    }),
    new Paragraph({
      spacing: { after: 200, line: 400 },
      children: [
        new TextRun({ text: "🎓 Estudiante  ", size: 28, bold: true, color: VERDE, font: FONTS.body }),
        new TextRun({ text: "— Lleva su carnet digital y consulta su historial", size: 24, color: GRIS, font: FONTS.body }),
      ],
    }),
    bigText("Cada rol ve solo lo que necesita. Simple y seguro.", GRIS, 24),
    pageBreak(),

    // === SLIDE 7: APP MÓVIL DEL ESTUDIANTE ===
    slideTitle(7, "App Móvil del Estudiante"),
    bigText("El estudiante lleva su carnet en el teléfono.", GRIS, 30),
    bulletShort("📱 Carnet digital con foto, datos y QR grande"),
    bulletShort("🔔 Se actualiza solo cuando el guardia registra"),
    bulletShort("📊 Ve su historial: cuántas puntuales y tardías"),
    bulletShort("📲 Instalable como app en Android e iPhone"),
    bulletShort("🔐 Acceso con carnet + PIN de 4-6 dígitos"),
    bigText("Sin descargar nada de la tienda. Abre el navegador y listo.", VERDE, 24),
    pageBreak(),

    // === SLIDE 8: PUNTUALIDAD AUTOMÁTICA ===
    slideTitle(8, "Puntualidad Automática"),
    bigText("El sistema decide solo si llegaste puntual o tarde.", GRIS, 30),
    bulletShort("🕐 El admin configura la hora de entrada (AM/PM)"),
    bulletShort("⏱️ Define la tolerancia en minutos (0-120)"),
    bulletShort("✅ Badge verde PUNTUAL si llegas antes del límite"),
    bulletShort("⚠️ Badge amarillo TARDÍA si llegas después"),
    bulletShort("🔒 El valor se congela en el registro: no se puede alterar"),
    pageBreak(),

    // === SLIDE 9: NÚMEROS ===
    slideTitle(9, "El Sistema en Números"),
    new Paragraph({ spacing: { before: 400 }, children: [] }),
    statBig("1000", "Estudiantes registrados"),
    divider(),
    statBig("5000+", "Registros de asistencia"),
    divider(),
    statBig("3", "Roles de usuario"),
    divider(),
    statBig("14", "Endpoints de API"),
    divider(),
    statBig("100%", "Cobertura de requerimientos"),
    pageBreak(),

    // === SLIDE 10: REPORTES Y EXPORTACIÓN ===
    slideTitle(10, "Reportes y Exportación"),
    bigText("Un clic y tienes el reporte listo.", GRIS, 30),
    bulletShort("📊 Exporta a Excel con estilos y fórmulas"),
    bulletShort("📄 Exporta a Word con formato institucional"),
    bulletShort("📅 Filtra por rango de fechas, carrera o estudiante"),
    bulletShort("🖨️ Listo para imprimir y entregar a coordinación"),
    bigText("Adiós a las horas de transcripción manual.", AZUL, 26),
    pageBreak(),

    // === SLIDE 11: POR QUÉ ELEGIRNOS ===
    slideTitle(11, "Por Qué Elegir Este Sistema"),
    bigText("Ventajas reales para la institución:", GRIS, 28),
    bulletShort("💰 Cero costo de licencias — todo open source"),
    bulletShort("🚀 Despliegue simple — un solo servidor, un archivo de BD"),
    bulletShort("📱 Funciona en cualquier dispositivo con navegador"),
    bulletShort("🔒 Seguro — contraseñas hasheadas, JWT, control por roles"),
    bulletShort("📈 Escalable — migra a PostgreSQL cuando lo necesites"),
    bulletShort("🎓 Fácil de usar — capacitación en 2 horas"),
    pageBreak(),

    // === SLIDE 12: CIERRE ===
    new Paragraph({ spacing: { before: 3000 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: "Modernicemos juntos", size: 52, bold: true, color: VERDE, font: FONTS.heading })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: "el control de asistencia.", size: 52, bold: true, color: NEGRO, font: FONTS.heading })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 600, after: 200 },
      border: { top: { style: BorderStyle.SINGLE, size: 12, color: AZUL, space: 12 } },
      children: [new TextRun({ text: "Universidad Nacional Multidisciplinaria", size: 22, color: GRIS, font: FONTS.body })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({ text: "Ricardo Morales Avilés", size: 22, bold: true, color: GRIS, font: FONTS.body })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400 },
      children: [new TextRun({ text: "Guatemala, 2026", size: 20, italics: true, color: GRIS, font: FONTS.body })],
    }),
  ];
}

async function main() {
  console.log("Generando presentación Word...");

  const bodyChildren = buildSlides();

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1080, left: 1701, right: 1417 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR - UNMRMA",
    title: "Presentación del Proyecto",
    styles: {
      default: {
        document: {
          run: { font: { ascii: "Calibri", eastAsia: "Calibri" }, size: 24, color: NEGRO },
          paragraph: { spacing: { line: 312 } },
        },
      },
    },
    sections: [
      {
        properties: {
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

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buffer);
  console.log(`✅ Presentación Word generada: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => { console.error("❌", err); process.exit(1); });
