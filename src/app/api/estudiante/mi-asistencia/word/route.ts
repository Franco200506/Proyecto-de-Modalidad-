import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/estudiante/mi-asistencia/word
 * Descarga el historial de asistencia del estudiante autenticado en formato Word.
 * Requiere rol 'estudiante'.
 */
export async function GET(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  if (auth.rol !== 'estudiante') {
    return NextResponse.json({ error: 'Acceso denegado. Solo estudiantes.' }, { status: 403 })
  }

  try {
    const asistencias = await db.asistencia.findMany({
      where: { id_estudiante: auth.id },
      orderBy: { fecha_hora: 'desc' },
      select: {
        id: true, tipo: true, metodo: true, estado: true,
        puntualidad: true, fecha_hora: true,
      },
    })

    const estudiante = await db.estudiante.findUnique({
      where: { id: auth.id },
      select: { carnet: true, nombre: true, apellido: true, carrera: true },
    })

    if (!estudiante) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }

    // Generar Word con docx
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      AlignmentType, WidthType, BorderStyle, ShadingType } = await import('docx')

    const doc = new Document({
      creator: 'Sistema de Control de Asistencia',
      title: 'Mi Historial de Asistencia',
      sections: [{
        properties: {},
        children: [
          // Título
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [new TextRun({ text: 'Mi Historial de Asistencia', bold: true, size: 32, color: '009DD5' })],
          }),
          // Datos del estudiante
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [new TextRun({ text: `${estudiante.nombre} ${estudiante.apellido}`, bold: true, size: 24 })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
            children: [new TextRun({ text: `Carnet: ${estudiante.carnet}`, size: 20, color: '706F6F' })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [new TextRun({ text: estudiante.carrera, size: 20, color: '706F6F' })],
          }),
          // Tabla
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              // Header
              new TableRow({
                tableHeader: true,
                children: ['N°', 'Fecha', 'Hora', 'Tipo', 'Puntualidad', 'Método'].map(h =>
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '009DD5' },
                    margins: { top: 60, bottom: 60, left: 80, right: 80 },
                    children: [new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [new TextRun({ text: h, bold: true, size: 20, color: 'FFFFFF' })],
                    })],
                  })
                ),
              }),
              // Datos
              ...asistencias.map((a, idx) => {
                const fecha = new Date(a.fecha_hora)
                const fechaStr = fecha.toLocaleDateString('es-GT', { timeZone: 'America/Guatemala', day: '2-digit', month: '2-digit', year: 'numeric' })
                const horaStr = fecha.toLocaleTimeString('es-GT', { timeZone: 'America/Guatemala', hour: '2-digit', minute: '2-digit', hour12: true })
                const values = [
                  String(idx + 1),
                  fechaStr,
                  horaStr,
                  a.tipo === 'entrada' ? 'Entrada' : 'Salida',
                  a.tipo === 'entrada' ? (a.puntualidad === 'tardia' ? 'TARDÍA' : 'PUNTUAL') : '—',
                  a.metodo.toUpperCase(),
                ]
                const bg = idx % 2 === 0 ? 'FFFFFF' : 'F5F8FA'
                return new TableRow({
                  children: values.map(v => new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: bg },
                    margins: { top: 40, bottom: 40, left: 80, right: 80 },
                    children: [new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [new TextRun({ text: v, size: 18 })],
                    })],
                  })),
                })
              }),
            ],
          }),
          // Footer
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 400 },
            children: [new TextRun({ text: `Generado el ${new Date().toLocaleString('es-GT', { timeZone: 'America/Guatemala' })}`, italics: true, size: 16, color: 'A8A7A7' })],
          }),
        ],
      }],
    })

    const buffer = await Packer.toBuffer(doc)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="Mi_Asistencia_${estudiante.carnet}.docx"`,
      },
    })
  } catch (err: any) {
    console.error('[GET /api/estudiante/mi-asistencia/word]', err)
    return NextResponse.json({ error: 'Error generando Word' }, { status: 500 })
  }
}
