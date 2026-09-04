/**
 * Utilitario para exportar datos a XLSX con plantillas profesionales.
 * Usa exceljs para generar archivos Excel con estilos, colores corporativos y formato.
 *
 * Paleta corporativa:
 * - Azul: #009DD5 (Pantone 299C)
 * - Verde: #5AB24B (Pantone 7738C)
 * - Gris: #706F6F (Pantone 424C)
 * - Negro: #000000
 */
import ExcelJS from 'exceljs'

// Colores corporativos (sin # para exceljs)
const COLORS = {
  AZUL: '009DD5',
  AZUL_OSCURO: '007BA8',
  AZUL_CLARO: 'B0E5F5',
  VERDE: '5AB24B',
  VERDE_OSCURO: '3F8A33',
  VERDE_CLARO: 'D5ECCF',
  GRIS: '706F6F',
  GRIS_OSCURO: '4A4949',
  GRIS_CLARO: 'F0F2F4',
  NEGRO: '000000',
  BLANCO: 'FFFFFF',
  ROJO: 'DC3545',
  AMARILLO: 'F5A623',
}

export interface ExcelColumn {
  header: string
  key: string
  width?: number
  align?: 'left' | 'center' | 'right'
}

export interface ExportOptions {
  title: string
  subtitle?: string
  guardia?: string
  columns: ExcelColumn[]
  data: Record<string, any>[]
  fileName: string
  sheetName?: string
  summaryStats?: { label: string; value: string | number; color?: string }[]
}

/**
 * Genera y descarga un archivo XLSX con plantilla profesional.
 */
export async function exportToXLSX(options: ExportOptions): Promise<void> {
  const {
    title,
    subtitle,
    guardia,
    columns,
    data,
    fileName,
    sheetName = 'Reporte',
    summaryStats,
  } = options

  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Sistema de Control de Asistencia'
  workbook.created = new Date()
  workbook.modified = new Date()

  const sheet = workbook.addWorksheet(sheetName, {
    properties: { defaultColWidth: 18 },
    views: [{ showGridLines: false }],
  })

  // Configurar anchos de columna
  columns.forEach((col, idx) => {
    sheet.getColumn(idx + 1).width = col.width || 20
  })

  let currentRow = 1

  // === BANDA DECORATIVA SUPERIOR (azul) ===
  const topBandRow = sheet.getRow(currentRow)
  for (let i = 1; i <= columns.length; i++) {
    const cell = topBandRow.getCell(i)
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${COLORS.AZUL}` },
    }
    cell.border = {
      bottom: { style: 'medium', color: { argb: `FF${COLORS.VERDE}` } },
    }
  }
  topBandRow.height = 6
  currentRow++

  // === TÍTULO PRINCIPAL ===
  const titleRow = sheet.getRow(currentRow)
  const titleCell = titleRow.getCell(1)
  titleCell.value = title
  titleCell.font = {
    name: 'Calibri',
    size: 18,
    bold: true,
    color: { argb: `FF${COLORS.NEGRO}` },
  }
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' }
  // Merge celdas del título
  sheet.mergeCells(currentRow, 1, currentRow, columns.length)
  titleRow.height = 32
  currentRow++

  // === SUBTÍTULO (fecha) ===
  if (subtitle) {
    const subtitleRow = sheet.getRow(currentRow)
    const subtitleCell = subtitleRow.getCell(1)
    subtitleCell.value = subtitle
    subtitleCell.font = {
      name: 'Calibri',
      size: 12,
      bold: true,
      color: { argb: `FF${COLORS.AZUL_OSCURO}` },
    }
    subtitleCell.alignment = { vertical: 'middle', horizontal: 'left' }
    sheet.mergeCells(currentRow, 1, currentRow, columns.length)
    subtitleRow.height = 22
    currentRow++
  }

  // === GUARDIA RESPONSABLE ===
  if (guardia) {
    const guardiaRow = sheet.getRow(currentRow)
    const guardiaCell = guardiaRow.getCell(1)
    guardiaCell.value = `Guardia responsable: ${guardia}`
    guardiaCell.font = {
      name: 'Calibri',
      size: 10,
      italic: true,
      color: { argb: `FF${COLORS.GRIS}` },
    }
    guardiaCell.alignment = { vertical: 'middle', horizontal: 'left' }
    sheet.mergeCells(currentRow, 1, currentRow, columns.length)
    guardiaRow.height = 18
    currentRow++
  }

  // Espacio en blanco
  currentRow++

  // === ESTADÍSTICAS RESUMEN (si hay) ===
  if (summaryStats && summaryStats.length > 0) {
    // Etiqueta de sección
    const statsLabelRow = sheet.getRow(currentRow)
    const statsLabelCell = statsLabelRow.getCell(1)
    statsLabelCell.value = 'RESUMEN'
    statsLabelCell.font = {
      name: 'Calibri',
      size: 10,
      bold: true,
      color: { argb: `FF${COLORS.GRIS}` },
    }
    statsLabelCell.alignment = { vertical: 'middle', horizontal: 'left' }
    sheet.mergeCells(currentRow, 1, currentRow, columns.length)
    currentRow++

    // Cabeceras de estadísticas
    const statsHeaderRow = sheet.getRow(currentRow)
    summaryStats.forEach((stat, idx) => {
      const cell = statsHeaderRow.getCell(idx + 1)
      cell.value = stat.label
      cell.font = {
        name: 'Calibri',
        size: 10,
        bold: true,
        color: { argb: `FF${COLORS.NEGRO}` },
      }
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: `FF${COLORS.GRIS_CLARO}` },
      }
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
      cell.border = {
        top: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
        bottom: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
        left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
        right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
      }
    })
    statsHeaderRow.height = 24
    currentRow++

    // Valores de estadísticas
    const statsValueRow = sheet.getRow(currentRow)
    summaryStats.forEach((stat, idx) => {
      const cell = statsValueRow.getCell(idx + 1)
      cell.value = stat.value
      cell.font = {
        name: 'Calibri',
        size: 22,
        bold: true,
        color: { argb: `FF${stat.color || COLORS.AZUL_OSCURO}` },
      }
      cell.alignment = { vertical: 'middle', horizontal: 'center' }
      cell.border = {
        bottom: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
        left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
        right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
      }
    })
    statsValueRow.height = 48
    currentRow++

    // Espacio
    currentRow++
  }

  // === CABECERAS DE LA TABLA ===
  const headerRow = sheet.getRow(currentRow)
  columns.forEach((col, idx) => {
    const cell = headerRow.getCell(idx + 1)
    cell.value = col.header
    cell.font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: { argb: `FF${COLORS.NEGRO}` },
    }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${COLORS.AZUL}` },
    }
    cell.alignment = {
      vertical: 'middle',
      horizontal: col.align || 'left',
    }
    cell.border = {
      top: { style: 'medium', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
      bottom: { style: 'medium', color: { argb: `FF${COLORS.VERDE}` } },
      left: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
      right: { style: 'thin', color: { argb: `FF${COLORS.AZUL_OSCURO}` } },
    }
  })
  headerRow.height = 30
  currentRow++

  // === FILAS DE DATOS ===
  if (data.length === 0) {
    const emptyRow = sheet.getRow(currentRow)
    const emptyCell = emptyRow.getCell(1)
    emptyCell.value = 'No hay registros para mostrar'
    emptyCell.font = {
      name: 'Calibri',
      size: 11,
      italic: true,
      color: { argb: `FF${COLORS.GRIS}` },
    }
    emptyCell.alignment = { vertical: 'middle', horizontal: 'center' }
    sheet.mergeCells(currentRow, 1, currentRow, columns.length)
    emptyRow.height = 28
    currentRow++
  } else {
    data.forEach((row, rowIdx) => {
      const dataRow = sheet.getRow(currentRow)
      const isEven = rowIdx % 2 === 0
      const bgColor = isEven ? COLORS.BLANCO : COLORS.GRIS_CLARO

      columns.forEach((col, colIdx) => {
        const cell = dataRow.getCell(colIdx + 1)
        const value = row[col.key]
        cell.value = formatCellValue(value, col)

        cell.font = {
          name: 'Calibri',
          size: 10,
          color: { argb: `FF${COLORS.NEGRO}` },
        }
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: `FF${bgColor}` },
        }
        cell.alignment = {
          vertical: 'middle',
          horizontal: col.align || 'left',
        }
        cell.border = {
          bottom: { style: 'thin', color: { argb: `FFE0E2E5` } },
        }

        // Color especial para tipo de asistencia
        if (col.key === 'tipo') {
          if (value === 'entrada') {
            cell.font = {
              name: 'Calibri',
              size: 10,
              bold: true,
              color: { argb: `FF${COLORS.VERDE_OSCURO}` },
            }
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: `FF${COLORS.VERDE_CLARO}` },
            }
          } else if (value === 'salida') {
            cell.font = {
              name: 'Calibri',
              size: 10,
              bold: true,
              color: { argb: `FF${COLORS.AZUL_OSCURO}` },
            }
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: `FF${COLORS.AZUL_CLARO}` },
            }
          }
        }

        // Color para estado
        if (col.key === 'estado') {
          if (value === 'activo') {
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.VERDE_OSCURO}` } }
          } else if (value === 'suspendido') {
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.AMARILLO}` } }
          } else if (value === 'inactivo') {
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.GRIS}` } }
          }
        }

        // Formato para porcentaje
        if (col.key === 'porcentaje' || col.key.includes('porcentaje')) {
          cell.alignment = { vertical: 'middle', horizontal: 'right' }
          if (typeof value === 'number') {
            if (value >= 80) {
              cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.VERDE_OSCURO}` } }
            } else if (value >= 60) {
              cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.AMARILLO}` } }
            } else {
              cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: `FF${COLORS.ROJO}` } }
            }
          }
        }
      })
      dataRow.height = 22
      currentRow++
    })
  }

  // Espacio
  currentRow++

  // === BANDA DECORATIVA INFERIOR (verde) ===
  const bottomBandRow = sheet.getRow(currentRow)
  for (let i = 1; i <= columns.length; i++) {
    const cell = bottomBandRow.getCell(i)
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: `FF${COLORS.VERDE}` },
    }
    cell.border = {
      top: { style: 'medium', color: { argb: `FF${COLORS.AZUL}` } },
    }
  }
  bottomBandRow.height = 6
  currentRow++

  // === NOTA DE GENERACIÓN ===
  currentRow++
  const noteRow = sheet.getRow(currentRow)
  const noteCell = noteRow.getCell(1)
  noteCell.value = `Reporte generado automáticamente el ${new Date().toLocaleString('es-ES')} por el Sistema de Control de Asistencia.`
  noteCell.font = {
    name: 'Calibri',
    size: 9,
    italic: true,
    color: { argb: `FF${COLORS.GRIS}` },
  }
  noteCell.alignment = { vertical: 'middle', horizontal: 'center' }
  sheet.mergeCells(currentRow, 1, currentRow, columns.length)
  noteRow.height = 18

  // === GENERAR Y DESCARGAR ===
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Formatea el valor de una celda según su tipo y columna.
 */
function formatCellValue(value: any, col: ExcelColumn): any {
  if (value === null || value === undefined) return ''

  // Fechas ISO
  if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
    const d = new Date(value)
    if (col.key === 'hora' || col.key.includes('hora')) {
      return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
    }
    return d.toLocaleString('es-ES', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true,
    })
  }

  // Capitalizar tipo
  if (col.key === 'tipo' || col.key === 'metodo' || col.key === 'estado') {
    return String(value).toUpperCase()
  }

  // Porcentaje
  if (col.key === 'porcentaje' || col.key.includes('porcentaje')) {
    if (typeof value === 'number') return `${value}%`
  }

  return value
}
