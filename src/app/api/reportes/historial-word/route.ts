import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, ShadingType, WidthType,
  TableLayoutType, Header, Footer, PageNumber,
} from 'docx'

// Paleta corporativa de la universidad
const AZUL = '009DD5'
const AZUL_OSCURO = '007BA8'
const VERDE = '5AB24B'
const GRIS = '706F6F'
const GRIS_OSCURO = '4A4949'

const FONT = { eastAsia: 'Inter', ascii: 'Inter' }

// GET /api/reportes/historial-word?fecha=YYYY-MM-DD
// Genera un archivo .docx con el historial de asistencia del día
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    const url = new URL(req.url)
    const fechaParam = url.searchParams.get('fecha')
    const hoy = new Date().toISOString().slice(0, 10)
    const fecha = fechaParam || hoy

    // Consultar asistencias del día
    const startOfDay = new Date(fecha + 'T00:00:00')
    const endOfDay = new Date(fecha + 'T23:59:59.999')

    const asistencias = await db.asistencia.findMany({
      where: {
        estado: 'exitoso',
        fecha_hora: { gte: startOfDay, lte: endOfDay },
      },
      orderBy: { fecha_hora: 'desc' },
      include: {
        estudiante: { select: { nombre: true, apellido: true, carrera: true } },
      },
    })

    // Calcular estadísticas
    const entradas = asistencias.filter(a => a.tipo === 'entrada').length
    const salidas = asistencias.filter(a => a.tipo === 'salida').length
    const total = asistencias.length

    // Estudiantes únicos que ingresaron (entradas)
    const carnetUnicos = new Set(
      asistencias.filter(a => a.tipo === 'entrada').map(a => a.carnet)
    )
    const estudiantesUnicos = carnetUnicos.size

    // Generar el documento Word
    const doc = buildDocxReport({
      fecha,
      asistencias: asistencias.map(a => ({
        carnet: a.carnet,
        nombre: a.estudiante?.nombre || 'N/A',
        apellido: a.estudiante?.apellido || '',
        carrera: a.estudiante?.carrera || 'N/A',
        tipo: a.tipo,
        metodo: a.metodo,
        fecha_hora: a.fecha_hora.toISOString(),
      })),
      stats: { entradas, salidas, total, estudiantesUnicos },
      guardia: auth.nombre_completo,
    })

    const buffer = await Packer.toBuffer(doc)

    const nombreArchivo = `Historial_Asistencia_${fecha}.docx`

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
        'Content-Length': buffer.length.toString(),
      },
    })
  } catch (err: any) {
    console.error('[GET /api/reportes/historial-word]', err)
    return NextResponse.json(
      { error: 'Error generando reporte Word' },
      { status: 500 }
    )
  }
}

interface HistorialItem {
  carnet: string
  nombre: string
  apellido: string
  carrera: string
  tipo: string
  metodo: string
  fecha_hora: string
}

interface Stats {
  entradas: number
  salidas: number
  total: number
  estudiantesUnicos: number
}

function buildDocxReport(params: {
  fecha: string
  asistencias: HistorialItem[]
  stats: Stats
  guardia: string
}): Document {
  const { fecha, asistencias, stats, guardia } = params

  // Formatear fecha para mostrar (ej: "02 de Julio de 2026")
  const fechaObj = new Date(fecha + 'T00:00:00')
  const fechaFormateada = fechaObj.toLocaleDateString('es-ES', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  const NB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  const noBorders = { top: NB, bottom: NB, left: NB, right: NB }
  const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB }

  const tableBorders = {
    top:    { style: BorderStyle.SINGLE, size: 6, color: AZUL },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: AZUL },
    left:   { style: BorderStyle.SINGLE, size: 4, color: 'D0D3D6' },
    right:  { style: BorderStyle.SINGLE, size: 4, color: 'D0D3D6' },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E0E2E5' },
    insideVertical:   { style: BorderStyle.SINGLE, size: 4, color: 'E0E2E5' },
  }

  // Helpers
  function h1(text: string) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 120, line: 360, lineRule: 'atLeast' },
      children: [new TextRun({
        text, bold: true, size: 36, color: GRIS_OSCURO, font: FONT,
      })],
    })
  }

  function h2(text: string) {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120, line: 312 },
      children: [new TextRun({
        text, bold: true, size: 26, color: AZUL_OSCURO, font: FONT,
      })],
    })
  }

  function bodyText(text: string, opts: { bold?: boolean; color?: string; size?: number; align?: typeof AlignmentType[keyof typeof AlignmentType] } = {}) {
    return new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      spacing: { line: 312, after: 100 },
      children: [new TextRun({
        text, bold: opts.bold, size: opts.size || 22,
        color: opts.color || GRIS_OSCURO, font: FONT,
      })],
    })
  }

  function infoCell(text: string, opts: { bold?: boolean; bg?: string; align?: typeof AlignmentType[keyof typeof AlignmentType]; color?: string; size?: number } = {}) {
    return new TableCell({
      margins: { top: 100, bottom: 100, left: 120, right: 120 },
      verticalAlign: 'center',
      shading: opts.bg ? { type: ShadingType.CLEAR, fill: opts.bg } : undefined,
      children: [new Paragraph({
        alignment: opts.align || AlignmentType.LEFT,
        spacing: { line: 280 },
        children: [new TextRun({
          text: String(text), bold: opts.bold,
          size: opts.size || 22,
          color: opts.color || GRIS_OSCURO, font: FONT,
        })],
      })],
    })
  }

  // Cabecera de la tabla del historial
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      infoCell('Carnet', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
      infoCell('Estudiante', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
      infoCell('Carrera', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
      infoCell('Tipo', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
      infoCell('Método', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
      infoCell('Hora', { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER }),
    ],
  })

  // Filas de datos
  const dataRows = asistencias.map((a, idx) => {
    const hora = new Date(a.fecha_hora).toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
    })
    const bgColor = idx % 2 === 0 ? 'F5F7FA' : 'FFFFFF'
    const tipoColor = a.tipo === 'entrada' ? VERDE : AZUL_OSCURO

    return new TableRow({
      cantSplit: true,
      children: [
        infoCell(a.carnet, { bg: bgColor, size: 20 }),
        infoCell(`${a.apellido}, ${a.nombre}`, { bg: bgColor, bold: true }),
        infoCell(a.carrera, { bg: bgColor, size: 20 }),
        infoCell(a.tipo.toUpperCase(), { bg: bgColor, color: tipoColor, bold: true, align: AlignmentType.CENTER }),
        infoCell(a.metodo.toUpperCase(), { bg: bgColor, align: AlignmentType.CENTER, size: 20 }),
        infoCell(hora, { bg: bgColor, align: AlignmentType.CENTER, size: 20 }),
      ],
    })
  })

  // Tabla de estadísticas
  const statsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      cantSplit: true,
      children: [
        infoCell('Entradas', { bold: true, bg: 'E8F5E8', color: VERDE, align: AlignmentType.CENTER, size: 20 }),
        infoCell('Salidas', { bold: true, bg: 'E1F2F9', color: AZUL_OSCURO, align: AlignmentType.CENTER, size: 20 }),
        infoCell('Total Registros', { bold: true, bg: 'EDECEC', color: GRIS_OSCURO, align: AlignmentType.CENTER, size: 20 }),
        infoCell('Estudiantes Únicos', { bold: true, bg: 'E1F2F9', color: AZUL_OSCURO, align: AlignmentType.CENTER, size: 20 }),
      ],
    }), new TableRow({
      cantSplit: true,
      children: [
        infoCell(String(stats.entradas), { bold: true, color: VERDE, align: AlignmentType.CENTER, size: 36 }),
        infoCell(String(stats.salidas), { bold: true, color: AZUL_OSCURO, align: AlignmentType.CENTER, size: 36 }),
        infoCell(String(stats.total), { bold: true, color: GRIS_OSCURO, align: AlignmentType.CENTER, size: 36 }),
        infoCell(String(stats.estudiantesUnicos), { bold: true, color: AZUL_OSCURO, align: AlignmentType.CENTER, size: 36 }),
      ],
    })],
  })

  // Tabla del historial
  const historialTable = asistencias.length > 0
    ? new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        borders: tableBorders,
        rows: [headerRow, ...dataRows],
      })
    : new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 200 },
        children: [new TextRun({
          text: 'No hay registros de asistencia para esta fecha.',
          italics: true, size: 24, color: GRIS, font: FONT,
        })],
      })

  // Cabecera del documento (se repite en cada página)
  const docHeader = new Header({
    children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({
        text: 'Sistema de Control de Asistencia — Universidad',
        size: 18, color: GRIS, font: FONT, italics: true,
      })],
    })],
  })

  // Pie de página con número de página
  const docFooter = new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: 'Página ', size: 18, color: GRIS, font: FONT }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GRIS, font: FONT }),
        new TextRun({ text: ' de ', size: 18, color: GRIS, font: FONT }),
        new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: GRIS, font: FONT }),
      ],
    })],
  })

  return new Document({
    creator: 'Sistema de Control de Asistencia',
    title: `Historial de Asistencia ${fecha}`,
    description: `Reporte generado el ${new Date().toLocaleString('es-ES')}`,
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 22, color: GRIS_OSCURO },
          paragraph: { spacing: { line: 312 } },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
        },
      },
      headers: { default: docHeader },
      footers: { default: docFooter },
      children: [
        // Banda azul superior (decorativa)
        new Paragraph({
          spacing: { before: 0, after: 100 },
          border: {
            top: { style: BorderStyle.SINGLE, size: 24, color: AZUL, space: 1 },
            bottom: { style: BorderStyle.SINGLE, size: 8, color: VERDE, space: 4 },
          },
          children: [new TextRun({ text: '', size: 2 })],
        }),

        // Título principal
        h1('Historial de Asistencia'),
        bodyText(`Fecha: ${fechaFormateada}`, {
          bold: true, color: AZUL_OSCURO, size: 24, align: AlignmentType.CENTER,
        }),
        bodyText(`Guardia responsable: ${guardia}`, {
          color: GRIS, size: 20, align: AlignmentType.CENTER,
        }),

        // Espacio
        new Paragraph({ spacing: { before: 200 }, children: [] }),

        // Sección de estadísticas
        h2('Resumen del Día'),
        statsTable,

        // Espacio
        new Paragraph({ spacing: { before: 300 }, children: [] }),

        // Sección de historial detallado
        h2('Registro Detallado de Asistencia'),
        historialTable,

        // Espacio final
        new Paragraph({ spacing: { before: 400 }, children: [] }),

        // Banda inferior decorativa
        new Paragraph({
          spacing: { before: 200, after: 0 },
          border: {
            top: { style: BorderStyle.SINGLE, size: 8, color: VERDE, space: 4 },
          },
          children: [new TextRun({ text: '', size: 2 })],
        }),

        // Nota de generación
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 100 },
          children: [new TextRun({
            text: `Reporte generado automáticamente el ${new Date().toLocaleString('es-ES')} por el Sistema de Control de Asistencia.`,
            italics: true, size: 18, color: GRIS, font: FONT,
          })],
        }),
      ],
    }],
  })
}
