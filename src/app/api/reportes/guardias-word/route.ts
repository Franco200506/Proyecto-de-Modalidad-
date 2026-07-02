import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, ShadingType, WidthType,
  TableLayoutType, Header, Footer, PageNumber,
} from 'docx'

const AZUL = '009DD5'
const VERDE = '5AB24B'
const GRIS = '706F6F'
const GRIS_OSCURO = '4A4949'
const FONT = { eastAsia: 'Inter', ascii: 'Inter' }

// GET /api/reportes/guardias-word
export async function GET(req: NextRequest) {
  const auth = requireRole(req, 'admin')
  if ('error' in auth) return auth.error

  try {
    const usuarios = await db.usuario.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true, username: true, nombre_completo: true, rol: true, estado: true, created_at: true,
      },
    })

    const totalUsuarios = usuarios.length
    const totalGuardias = usuarios.filter(u => u.rol === 'guardia').length
    const totalAdmins = usuarios.filter(u => u.rol === 'admin').length
    const activos = usuarios.filter(u => u.estado === 'activo').length

    const doc = buildDoc(usuarios, { totalUsuarios, totalGuardias, totalAdmins, activos })
    const buffer = await Packer.toBuffer(doc)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="Reporte_Guardias_${new Date().toISOString().slice(0, 10)}.docx"`,
      },
    })
  } catch (err: any) {
    console.error('[GET /api/reportes/guardias-word]', err)
    return NextResponse.json({ error: 'Error generando reporte' }, { status: 500 })
  }
}

function buildDoc(usuarios: any[], stats: { totalUsuarios: number; totalGuardias: number; totalAdmins: number; activos: number }) {
  const NB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB }
  const tableBorders = {
    top: { style: BorderStyle.SINGLE, size: 6, color: AZUL },
    bottom: { style: BorderStyle.SINGLE, size: 6, color: AZUL },
    left: { style: BorderStyle.SINGLE, size: 4, color: 'D0D3D6' },
    right: { style: BorderStyle.SINGLE, size: 4, color: 'D0D3D6' },
    insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'E0E2E5' },
    insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'E0E2E5' },
  }

  function cell(text: string, opts: { bold?: boolean; bg?: string; color?: string; align?: any; size?: number } = {}) {
    return new TableCell({
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      verticalAlign: 'center',
      shading: opts.bg ? { type: ShadingType.CLEAR, fill: opts.bg } : undefined,
      children: [new Paragraph({
        alignment: opts.align || AlignmentType.LEFT,
        spacing: { line: 280 },
        children: [new TextRun({
          text: String(text), bold: opts.bold, size: opts.size || 22,
          color: opts.color || GRIS_OSCURO, font: FONT,
        })],
      })],
    })
  }

  const headers = ['Usuario', 'Nombre Completo', 'Rol', 'Estado', 'Fecha de Creación']
  const headerRow = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map(h => cell(h, { bold: true, bg: AZUL, color: 'FFFFFF', align: AlignmentType.CENTER })),
  })

  const dataRows = usuarios.map((u, idx) => {
    const bgColor = idx % 2 === 0 ? 'FFFFFF' : 'F5F7FA'
    const rolColor = u.rol === 'admin' ? AZUL : VERDE
    const estadoColor = u.estado === 'activo' ? VERDE : 'DC3545'
    return new TableRow({
      cantSplit: true,
      children: [
        cell(u.username, { bg: bgColor }),
        cell(u.nombre_completo, { bg: bgColor, bold: true }),
        cell(u.rol.toUpperCase(), { bg: bgColor, color: rolColor, bold: true, align: AlignmentType.CENTER }),
        cell(u.estado.toUpperCase(), { bg: bgColor, color: estadoColor, bold: true, align: AlignmentType.CENTER }),
        cell(new Date(u.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }), { bg: bgColor, align: AlignmentType.CENTER, size: 20 }),
      ],
    })
  })

  // Estadísticas
  const statsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      cantSplit: true,
      children: [
        cell('Total Usuarios', { bold: true, bg: 'E1F2F9', color: AZUL, align: AlignmentType.CENTER, size: 20 }),
        cell('Guardias', { bold: true, bg: 'E8F5E8', color: VERDE, align: AlignmentType.CENTER, size: 20 }),
        cell('Administradores', { bold: true, bg: 'E1F2F9', color: AZUL, align: AlignmentType.CENTER, size: 20 }),
        cell('Activos', { bold: true, bg: 'EDECEC', color: GRIS_OSCURO, align: AlignmentType.CENTER, size: 20 }),
      ],
    }), new TableRow({
      cantSplit: true,
      children: [
        cell(String(stats.totalUsuarios), { bold: true, color: AZUL, align: AlignmentType.CENTER, size: 36 }),
        cell(String(stats.totalGuardias), { bold: true, color: VERDE, align: AlignmentType.CENTER, size: 36 }),
        cell(String(stats.totalAdmins), { bold: true, color: AZUL, align: AlignmentType.CENTER, size: 36 }),
        cell(String(stats.activos), { bold: true, color: GRIS_OSCURO, align: AlignmentType.CENTER, size: 36 }),
      ],
    })],
  })

  const usuariosTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: tableBorders,
    rows: [headerRow, ...dataRows],
  })

  return new Document({
    creator: 'Sistema de Control de Asistencia',
    title: 'Reporte de Guardias y Trabajadores',
    styles: { default: { document: { run: { font: FONT, size: 22, color: GRIS_OSCURO }, paragraph: { spacing: { line: 312 } } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Sistema de Control de Asistencia — Reporte de Personal', size: 18, color: GRIS, font: FONT, italics: true })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Página ', size: 18, color: GRIS, font: FONT }), new TextRun({ children: [PageNumber.CURRENT], size: 18, color: GRIS, font: FONT })] })] }) },
      children: [
        new Paragraph({ spacing: { before: 0, after: 100 }, border: { top: { style: BorderStyle.SINGLE, size: 24, color: AZUL, space: 1 }, bottom: { style: BorderStyle.SINGLE, size: 8, color: VERDE, space: 4 } }, children: [new TextRun({ text: '', size: 2 })] }),
        new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, spacing: { before: 240, after: 120, line: 360, lineRule: 'atLeast' }, children: [new TextRun({ text: 'Reporte de Guardias y Trabajadores', bold: true, size: 36, color: GRIS_OSCURO, font: FONT })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: `Fecha: ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}`, bold: true, color: AZUL, size: 24, font: FONT })] }),
        new Paragraph({ spacing: { before: 200 }, children: [] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: 'Resumen de Personal', bold: true, size: 26, color: AZUL, font: FONT })] }),
        statsTable,
        new Paragraph({ spacing: { before: 300 }, children: [] }),
        new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: 'Listado de Usuarios', bold: true, size: 26, color: AZUL, font: FONT })] }),
        usuariosTable,
        new Paragraph({ spacing: { before: 400 }, children: [] }),
        new Paragraph({ border: { top: { style: BorderStyle.SINGLE, size: 8, color: VERDE, space: 4 } }, children: [new TextRun({ text: '', size: 2 })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 100 }, children: [new TextRun({ text: `Reporte generado automáticamente el ${new Date().toLocaleString('es-ES')} por el Sistema de Control de Asistencia.`, italics: true, size: 18, color: GRIS, font: FONT })] }),
      ],
    }],
  })
}
