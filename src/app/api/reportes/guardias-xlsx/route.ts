import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth'
import { exportToXLSX } from '@/lib/export-xlsx'

// GET /api/reportes/guardias-xlsx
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
    const totalGuardias = usuarios.filter((u: any) => u.rol === 'guardia').length
    const totalAdmins = usuarios.filter((u: any) => u.rol === 'admin').length
    const activos = usuarios.filter((u: any) => u.estado === 'activo').length

    // Generar XLSX usando el módulo compartido
    const buffer = await generateGuardiasXLSX(usuarios, { totalUsuarios, totalGuardias, totalAdmins, activos })

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Reporte_Guardias_${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    })
  } catch (err: any) {
    console.error('[GET /api/reportes/guardias-xlsx]', err)
    return NextResponse.json({ error: 'Error generando reporte Excel' }, { status: 500 })
  }
}

async function generateGuardiasXLSX(usuarios: any[], stats: { totalUsuarios: number; totalGuardias: number; totalAdmins: number; activos: number }): Promise<Buffer> {
  // Usar el módulo export-xlsx pero como generamos en el servidor, creamos el buffer directamente
  const ExcelJS = (await import('exceljs')).default
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Sistema de Control de Asistencia'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet('Personal', {
    properties: { defaultColWidth: 18 },
    views: [{ showGridLines: false }],
  })

  const COLORS = {
    AZUL: '009DD5', AZUL_OSCURO: '007BA8', VERDE: '5AB24B',
    GRIS: '706F6F', GRIS_OSCURO: '4A4949', GRIS_CLARO: 'F0F2F4',
    NEGRO: '000000', BLANCO: 'FFFFFF',
  }

  const columns = [
    { header: 'Usuario', key: 'username', width: 20 },
    { header: 'Nombre Completo', key: 'nombre_completo', width: 30 },
    { header: 'Rol', key: 'rol', width: 14, align: 'center' as const },
    { header: 'Estado', key: 'estado', width: 14, align: 'center' as const },
    { header: 'Fecha de Creación', key: 'created_at', width: 22, align: 'center' as const },
  ]

  columns.forEach((col, idx) => { sheet.getColumn(idx + 1).width = col.width })

  let currentRow = 1

  // Banda superior
  const topBand = sheet.getRow(currentRow)
  for (let i = 1; i <= columns.length; i++) {
    topBand.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${COLORS.AZUL}` } }
    topBand.getCell(i).border = { bottom: { style: 'medium', color: { argb: `FF${COLORS.VERDE}` } } }
  }
  topBand.height = 6
  currentRow++

  // Título
  const titleRow = sheet.getRow(currentRow)
  titleRow.getCell(1).value = 'Reporte de Guardias y Trabajadores'
  titleRow.getCell(1).font = { name: 'Calibri', size: 18, bold: true, color: { argb: `FF${COLORS.NEGRO}` } }
  titleRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left' }
  sheet.mergeCells(currentRow, 1, currentRow, columns.length)
  titleRow.height = 32
  currentRow++

  // Subtítulo
  const subRow = sheet.getRow(currentRow)
  subRow.getCell(1).value = `Fecha: ${new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}`
  subRow.getCell(1).font = { name: 'Calibri', size: 12, bold: true, color: { argb: `FF${COLORS.AZUL_OSCURO}` } }
  sheet.mergeCells(currentRow, 1, currentRow, columns.length)
  currentRow++

  currentRow++ // espacio

  // Estadísticas
  const statsLabelRow = sheet.getRow(currentRow)
  const statsData = [
    { label: 'Total Usuarios', value: stats.totalUsuarios, color: COLORS.AZUL_OSCURO, bg: 'E1F2F9' },
    { label: 'Guardias', value: stats.totalGuardias, color: COLORS.VERDE, bg: 'E8F5E8' },
    { label: 'Administradores', value: stats.totalAdmins, color: COLORS.AZUL_OSCURO, bg: 'E1F2F9' },
    { label: 'Activos', value: stats.activos, color: COLORS.GRIS_OSCURO, bg: 'EDECEC' },
  ]
  statsData.forEach((s, idx) => {
    const c = statsLabelRow.getCell(idx + 1)
    c.value = s.label
    c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.NEGRO}` } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${s.bg}` } }
    c.alignment = { vertical: 'middle', horizontal: 'center' }
    c.border = { top: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, bottom: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } } }
  })
  statsLabelRow.height = 24
  currentRow++

  const statsValueRow = sheet.getRow(currentRow)
  statsData.forEach((s, idx) => {
    const c = statsValueRow.getCell(idx + 1)
    c.value = s.value
    c.font = { name: 'Calibri', size: 22, bold: true, color: { argb: `FF${s.color}` } }
    c.alignment = { vertical: 'middle', horizontal: 'center' }
    c.border = { bottom: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } } }
  })
  statsValueRow.height = 48
  currentRow++
  currentRow++ // espacio

  // Cabeceras
  const headerRow = sheet.getRow(currentRow)
  columns.forEach((col, idx) => {
    const c = headerRow.getCell(idx + 1)
    c.value = col.header
    c.font = { name: 'Calibri', size: 11, bold: true, color: { argb: `FF${COLORS.NEGRO}` } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${COLORS.AZUL}` } }
    c.alignment = { vertical: 'middle', horizontal: col.align || 'left' }
    c.border = { top: { style: 'medium', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, bottom: { style: 'medium', color: { argb: `FF${COLORS.VERDE}` } }, left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } }, right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } } }
  })
  headerRow.height = 30
  currentRow++

  // Datos
  usuarios.forEach((u, rowIdx) => {
    const dataRow = sheet.getRow(currentRow)
    const isEven = rowIdx % 2 === 0
    const bgColor = isEven ? COLORS.BLANCO : COLORS.GRIS_CLARO

    const values = [
      u.username,
      u.nombre_completo,
      u.rol.toUpperCase(),
      u.estado.toUpperCase(),
      new Date(u.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    ]

    values.forEach((val, colIdx) => {
      const c = dataRow.getCell(colIdx + 1)
      c.value = val
      c.font = { name: 'Calibri', size: 10, color: { argb: `FF${COLORS.NEGRO}` } }
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${bgColor}` } }
      c.alignment = { vertical: 'middle', horizontal: columns[colIdx].align || 'left' }
      c.border = { bottom: { style: 'thin', color: { argb: 'FFE0E2E5' } } }

      if (colIdx === 2) { // Rol
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${u.rol === 'admin' ? COLORS.AZUL_OSCURO : COLORS.VERDE}` } }
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${u.rol === 'admin' ? 'E1F2F9' : 'E8F5E8'}` } }
      }
      if (colIdx === 3) { // Estado
        c.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${u.estado === 'activo' ? COLORS.VERDE : 'DC3545'}` } }
      }
    })
    dataRow.height = 22
    currentRow++
  })

  currentRow++
  // Banda inferior
  const bottomBand = sheet.getRow(currentRow)
  for (let i = 1; i <= columns.length; i++) {
    bottomBand.getCell(i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: `FF${COLORS.VERDE}` } }
    bottomBand.getCell(i).border = { top: { style: 'medium', color: { argb: `FF${COLORS.AZUL}` } } }
  }
  bottomBand.height = 6
  currentRow++

  // Nota
  currentRow++
  const noteRow = sheet.getRow(currentRow)
  noteRow.getCell(1).value = `Reporte generado automáticamente el ${new Date().toLocaleString('es-ES')} por el Sistema de Control de Asistencia.`
  noteRow.getCell(1).font = { name: 'Calibri', size: 9, italic: true, color: { argb: `FF${COLORS.GRIS}` } }
  noteRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }
  sheet.mergeCells(currentRow, 1, currentRow, columns.length)

  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer)
}
