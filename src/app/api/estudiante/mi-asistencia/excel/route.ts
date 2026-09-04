import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

/**
 * GET /api/estudiante/mi-asistencia/excel
 * Descarga el historial de asistencia del estudiante autenticado en formato Excel.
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
        id: true,
        tipo: true,
        metodo: true,
        estado: true,
        puntualidad: true,
        fecha_hora: true,
      },
    })

    const estudiante = await db.estudiante.findUnique({
      where: { id: auth.id },
      select: { carnet: true, nombre: true, apellido: true, carrera: true },
    })

    if (!estudiante) {
      return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })
    }

    // Generar Excel
    const ExcelJS = (await import('exceljs')).default
    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'Sistema de Control de Asistencia'
    workbook.created = new Date()

    const sheet = workbook.addWorksheet('Mi Asistencia', {
      properties: { defaultColWidth: 18 },
      views: [{ showGridLines: false }],
    })

    // Banda superior
    const topRow = sheet.getRow(1)
    for (let i = 1; i <= 6; i++) {
      topRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF009DD5' } }
    }
    topRow.height = 6

    // Título
    const titleRow = sheet.getRow(2)
    titleRow.getCell(1).value = 'Mi Historial de Asistencia'
    titleRow.getCell(1).font = { name: 'Calibri', size: 16, bold: true }
    sheet.mergeCells(2, 1, 2, 6)
    titleRow.height = 30

    // Datos del estudiante
    const infoRow = sheet.getRow(3)
    infoRow.getCell(1).value = `${estudiante.nombre} ${estudiante.apellido} — ${estudiante.carnet} — ${estudiante.carrera}`
    infoRow.getCell(1).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF007BA8' } }
    sheet.mergeCells(3, 1, 3, 6)

    // Espacio
    sheet.getRow(4).height = 8

    // Cabeceras
    const headers = ['N°', 'Fecha', 'Hora', 'Tipo', 'Puntualidad', 'Método']
    const headerRow = sheet.getRow(5)
    headers.forEach((h, i) => {
      const c = headerRow.getCell(i + 1)
      c.value = h
      c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF009DD5' } }
      c.alignment = { vertical: 'middle', horizontal: 'center' }
    })
    headerRow.height = 28

    // Configurar anchos de columna
    sheet.getColumn(1).width = 8
    sheet.getColumn(2).width = 18
    sheet.getColumn(3).width = 14
    sheet.getColumn(4).width = 14
    sheet.getColumn(5).width = 16
    sheet.getColumn(6).width = 12

    // Datos
    asistencias.forEach((a, idx) => {
      const dataRow = sheet.getRow(6 + idx)
      const fecha = new Date(a.fecha_hora)
      const fechaStr = fecha.toLocaleDateString('es-GT', { timeZone: 'America/Guatemala', day: '2-digit', month: '2-digit', year: 'numeric' })
      const horaStr = fecha.toLocaleTimeString('es-GT', { timeZone: 'America/Guatemala', hour: '2-digit', minute: '2-digit', hour12: true })

      const isEven = idx % 2 === 0
      const bg = isEven ? 'FFFFFF' : 'F5F8FA'

      const values = [
        idx + 1,
        fechaStr,
        horaStr,
        a.tipo === 'entrada' ? 'Entrada' : 'Salida',
        a.tipo === 'entrada' ? (a.puntualidad === 'tardia' ? 'TARDÍA' : 'PUNTUAL') : '—',
        a.metodo.toUpperCase(),
      ]

      values.forEach((val, colIdx) => {
        const c = dataRow.getCell(colIdx + 1)
        c.value = val
        c.font = { name: 'Calibri', size: 10, color: { argb: 'FF000000' } }
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${bg}` } }
        c.alignment = { vertical: 'middle', horizontal: 'center' }
        c.border = { bottom: { style: 'thin', color: { argb: 'FFE0E2E5' } } }

        // Colorear puntualidad
        if (colIdx === 4) {
          if (val === 'TARDÍA') {
            c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFB07A1F' } }
            c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDF2E6' } }
          } else if (val === 'PUNTUAL') {
            c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF3F8A33' } }
            c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF6E5' } }
          }
        }
      })
      dataRow.height = 22
    })

    // Banda inferior
    const lastRow = 6 + asistencias.length + 1
    const bottomRow = sheet.getRow(lastRow)
    for (let i = 1; i <= 6; i++) {
      bottomRow.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF5AB24B' } }
    }
    bottomRow.height = 6

    const buffer = await workbook.xlsx.writeBuffer()

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Mi_Asistencia_${estudiante.carnet}.xlsx"`,
      },
    })
  } catch (err: any) {
    console.error('[GET /api/estudiante/mi-asistencia/excel]', err)
    return NextResponse.json({ error: 'Error generando Excel' }, { status: 500 })
  }
}
