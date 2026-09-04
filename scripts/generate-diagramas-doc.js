/**
 * generate-diagramas-doc.js — Documento Word con diagramas de casos de uso
 * y flujo de base de datos del sistema.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { imageSize } = require("image-size");

const H = require("./docx-helpers");
const { P, FONTS } = H;
const OUT = "/home/z/my-project/download/Diagramas_Casos_Uso_Flujo_BD.docx";

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 480, after: 240, line: 312 },
    children: [new TextRun({ text, bold: true, size: 32, color: "000000", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 160, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: "000000", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
  });
}
function p(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 480 },
    spacing: { line: 312, after: 120 },
    children: [new TextRun({ text, size: 24, color: "000000", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
  });
}
function bullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { line: 312, after: 60 },
    children: [new TextRun({ text, size: 24, color: "000000", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
  });
}
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240 },
    children: [new TextRun({ text, italics: true, size: 20, color: "706F6F", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
  });
}
function image(filepath, width = 580) {
  const buf = fs.readFileSync(filepath);
  const dims = imageSize(buf);
  const h = Math.round(width * (dims.height / dims.width));
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 80 },
    children: [new ImageRun({ data: buf, transformation: { width, height: h }, type: "png" })],
  });
}

function makeFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 20, color: "000000", font: { ascii: "Times New Roman", eastAsia: "Times New Roman" } })],
    })],
  });
}

async function main() {
  console.log("Generando documento de diagramas...");

  const IMGS = "/home/z/my-project/download/imgs";

  const bodyChildren = [
    // === INTRODUCCIÓN ===
    h1("Introducción"),
    p("El presente documento contiene los diagramas de casos de uso y de flujo de la base de datos del Sistema de Control de Asistencia Estudiantil por Código QR. Estos diagramas permiten visualizar de manera gráfica las interacciones de los usuarios con el sistema y el flujo de datos a través de las tablas de la base de datos."),

    // === CAPÍTULO 1: CASOS DE USO ===
    h1("Capítulo 1: Diagrama de Casos de Uso"),
    p("El diagrama de casos de uso muestra las interacciones entre los tres actores del sistema (Administrador, Guardia y Estudiante) y las funcionalidades que cada uno puede realizar. Cada óvalo representa un caso de uso, y cada rectángulo agrupa los casos por actor."),
    image(`${IMGS}/diagrama_casos_uso.png`, 580),
    caption("Figura 1. Diagrama de casos de uso del sistema."),

    h2("1.1 Actor: Administrador"),
    p("El administrador tiene acceso completo al sistema. Sus casos de uso son:"),
    bullet("Iniciar Sesión: autenticación con usuario y contraseña."),
    bullet("Gestionar Estudiantes: crear, editar, eliminar y buscar estudiantes."),
    bullet("Gestionar Usuarios: crear y administrar cuentas de admin y guardia."),
    bullet("Configurar Horario: definir hora de entrada y tolerancia en minutos."),
    bullet("Ver Dashboard: visualizar KPIs en tiempo real."),
    bullet("Generar Credenciales QR: crear carnets con QR individual o en lote."),
    bullet("Generar Reportes: exportar a Excel y Word."),
    bullet("Configurar PIN Estudiante: asignar o revocar el PIN de acceso móvil."),
    bullet("Cerrar Sesión: salir del sistema."),

    h2("1.2 Actor: Guardia"),
    p("El guardia es el usuario operativo del portón. Sus casos de uso son:"),
    bullet("Iniciar Sesión: autenticación con usuario y contraseña."),
    bullet("Escanear QR: usar la cámara para leer el código del estudiante."),
    bullet("Registro Manual: ingresar carnet manualmente cuando el QR no funciona."),
    bullet("Ver Historial del Día: consultar los registros del turno."),
    bullet("Exportar Historial del Día: descargar en Excel o Word."),
    bullet("Cerrar Sesión: salir del sistema."),

    h2("1.3 Actor: Estudiante"),
    p("El estudiante accede desde su teléfono móvil. Sus casos de uso son:"),
    bullet("Iniciar Sesión: autenticación con carnet y PIN."),
    bullet("Ver Carnet Digital: mostrar su credencial con QR para el guardia."),
    bullet("Ver Mi Historial: consultar entradas, salidas, puntuales y tardías."),
    bullet("Descargar Mi Historial: exportar a Excel o Word."),
    bullet("Cerrar Sesión: salir del sistema."),

    h2("1.4 Relaciones <<include>>"),
    p("Algunos casos de uso incluyen a otros como parte de su flujo:"),
    bullet("Escanear QR y Registro Manual incluyen Ver Historial del Día (para confirmar el registro)."),
    bullet("Descargar Mi Historial incluye Ver Mi Historial (necesita los datos para exportar)."),

    new Paragraph({ children: [new PageBreak()] }),

    // === CAPÍTULO 2: FLUJO DE BASE DE DATOS ===
    h1("Capítulo 2: Diagrama de Flujo de la Base de Datos"),
    p("Este diagrama muestra cómo fluyen los datos a través de las tablas de la base de datos durante el proceso de registro de asistencia. Incluye las cuatro tablas principales (Usuario, Estudiante, Asistencia, HorarioConfig), los procesos de validación, y los eventos de tiempo real."),
    image(`${IMGS}/diagrama_flujo_bd.png`, 580),
    caption("Figura 2. Diagrama de flujo de la base de datos."),

    h2("2.1 Tablas de la Base de Datos"),
    p("El sistema utiliza cuatro tablas relacionales:"),
    bullet("Usuario: almacena credenciales de admin y guardia (username, password hasheado, rol)."),
    bullet("Estudiante: datos personales del estudiante (carnet, nombre, carrera, foto, PIN hasheado)."),
    bullet("Asistencia: registro de cada entrada/salida (fecha_hora, tipo, método, puntualidad)."),
    bullet("HorarioConfig: configuración del horario oficial (hora_entrada, tolerancia_min)."),

    h2("2.2 Flujo de Registro de Asistencia"),
    p("El flujo principal del sistema sigue estos pasos:"),
    bullet("1. Login: el estudiante se autentica con carnet + PIN, verificando contra la tabla Estudiante."),
    bullet("2. Escanear QR / Registro Manual: el guardía escanea el QR o ingresa el carnet manualmente."),
    bullet("3. Validación: el sistema busca al estudiante en la tabla Estudiante y verifica que esté 'activo'."),
    bullet("4. Auto-detección: si no se especifica el tipo, el sistema detecta automáticamente si es entrada o salida consultando registros previos del día."),
    bullet("5. Evaluación de Puntualidad: si es entrada, el sistema consulta HorarioConfig y calcula si es puntual o tardía."),
    bullet("6. Persistencia: se inserta un nuevo registro en la tabla Asistencia con todos los datos (tipo, método, puntualidad, fecha_hora)."),
    bullet("7. WebSocket: se emite un evento en tiempo real que actualiza el dashboard del admin y el historial del estudiante."),

    h2("2.3 Relaciones entre Tablas"),
    p("Las relaciones principales son:"),
    bullet("Estudiante → Asistencia (1:N): un estudiante puede tener muchos registros de asistencia. La regla onDelete: Cascade elimina los registros al borrar el estudiante."),
    bullet("HorarioConfig → Asistencia (referencia lógica): la configuración de horario se consulta al momento de insertar una asistencia, pero no hay foreign key directa. El valor de puntualidad se congela en el registro."),
    bullet("Usuario (independiente): la tabla de usuarios no tiene relación con las demás; solo se usa para autenticación."),

    h2("2.4 Flujo de Reportes"),
    p("Los reportes leen de la tabla Asistencia con filtros por rango de fechas y carnet. El sistema genera archivos Excel y Word con los datos consultados, sin modificar la base de datos."),

    h2("2.5 Flujo de Tiempo Real"),
    p("El flujo de tiempo real opera en paralelo al flujo principal: cuando se inserta un registro en Asistencia, el sistema emite un evento WebSocket que es recibido por dos clientes simultáneamente: el dashboard del administrador (que actualiza KPIs) y la vista del estudiante (que actualiza su historial y muestra una notificación). El filtrado por carnet asegura que cada estudiante solo reciba sus propios eventos."),
  ];

  const pageSize = { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT };
  const pageMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

  const doc = new Document({
    creator: "Sistema de Control de Asistencia QR - UNMRMA",
    title: "Diagramas de Casos de Uso y Flujo de Base de Datos",
    styles: {
      default: {
        document: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 24, color: "000000" },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 32, bold: true, color: "000000" },
          paragraph: { spacing: { before: 480, after: 240, line: 312 } },
        },
        heading2: {
          run: { font: { ascii: "Times New Roman", eastAsia: "Times New Roman" }, size: 28, bold: true, color: "000000" },
          paragraph: { spacing: { before: 360, after: 180, line: 312 } },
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

  console.log("Empaquetando...");
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(OUT, buffer);
  console.log(`✅ Documento generado: ${OUT}`);
  console.log(`   Tamaño: ${(buffer.length / 1024).toFixed(1)} KB`);
}

main().catch(err => { console.error("❌", err); process.exit(1); });
