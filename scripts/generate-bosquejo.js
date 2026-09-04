// ============================================================
// Generación del documento Word: Bosquejo del Proyecto
// "Sistema de Control de Asistencia Estudiantil mediante Códigos QR"
// Estilo: Académico sobrio (R5 Clean White + ACADEMIC palette)
// Autor: Franco | Periodo: Enero – Junio 2026
// ============================================================

const {
  Document, Packer, Paragraph, TextRun, Header, Footer,
  AlignmentType, HeadingLevel, PageNumber, PageBreak,
  Table, TableRow, TableCell, TableLayoutType, WidthType,
  BorderStyle, ShadingType, SectionType, NumberFormat,
  TableOfContents, LevelFormat, convertInchesToTwip,
} = require("docx");
const fs = require("fs");
const path = require("path");

// ────────────────────────────────────────────────────────────
// 1. PALETA — Academic (Cool + Heavy + Calm)
// ────────────────────────────────────────────────────────────
const P = {
  primary:   "000000",   // Títulos — negro puro
  body:      "000000",   // Cuerpo — negro puro (impresión amigable)
  secondary: "333333",   // Subtítulos/captions — gris oscuro
  accent:    "1E3A5F",   // Decoración académica — azul oscuro sobrio
  surface:   "F5F7FA",   // Fondo de tablas — gris muy claro
};

const FONT = {
  heading: { eastAsia: "SimHei",      ascii: "Times New Roman" },
  body:    { eastAsia: "SimSun",      ascii: "Times New Roman" },
  mono:    { eastAsia: "SimSun",      ascii: "Courier New" },
};

// ────────────────────────────────────────────────────────────
// 2. CONSTANTES DE BORDES
// ────────────────────────────────────────────────────────────
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders   = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB,
                       insideHorizontal: NB, insideVertical: NB };

const tableBorders = {
  top:    { style: BorderStyle.SINGLE, size: 4, color: P.accent },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: P.accent },
  left:   { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  right:  { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideVertical:   { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
};

// ────────────────────────────────────────────────────────────
// 3. HELPERS DE PÁRRAFOS
// ────────────────────────────────────────────────────────────
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 240, line: 360, lineRule: "atLeast" },
    children: [new TextRun({
      text, bold: true, size: 32, color: P.primary, font: FONT.heading,
    })],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 360, after: 180, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 28, color: P.primary, font: FONT.heading,
    })],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 120, line: 312 },
    children: [new TextRun({
      text, bold: true, size: 26, color: P.primary, font: FONT.heading,
    })],
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: 480 },
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body, ...opts,
    })],
  });
}

function pNoIndent(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: 120 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body, ...opts,
    })],
  });
}

function bullet(text, level = 0) {
  return new Paragraph({
    bullet: { level },
    spacing: { line: 312, after: 80 },
    indent: { left: 720 + level * 360 },
    children: [new TextRun({
      text, size: 24, color: P.body, font: FONT.body,
    })],
  });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { line: 280, before: 120, after: 120 },
    indent: { left: 360, right: 360 },
    shading: { type: ShadingType.CLEAR, fill: P.surface },
    children: text.split("\n").flatMap((line, i, arr) => {
      const runs = [new TextRun({
        text: line, size: 20, color: P.body, font: FONT.mono,
      })];
      if (i < arr.length - 1) runs.push(new TextRun({ break: 1 }));
      return runs;
    }),
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240 },
    children: [new TextRun({
      text, size: 20, italics: true, color: P.secondary, font: FONT.body,
    })],
  });
}

// ────────────────────────────────────────────────────────────
// 4. HELPERS DE TABLAS
// ────────────────────────────────────────────────────────────
function tableCell(content, opts = {}) {
  const {
    bold = false, bg = null, align = AlignmentType.LEFT,
    color = P.body, font = FONT.body, size = 22,
    width = null, widthType = WidthType.PERCENTAGE,
  } = opts;

  const cellOpts = {
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    verticalAlign: "center",
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 280 },
      children: [new TextRun({
        text: String(content), bold, size, color, font,
      })],
    })],
  };
  if (bg) cellOpts.shading = { type: ShadingType.CLEAR, fill: bg };
  if (width) cellOpts.width = { size: width, type: widthType };
  return new TableCell(cellOpts);
}

function tableHeaderRow(headers, widths) {
  return new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => tableCell(h, {
      bold: true, bg: P.accent, color: "FFFFFF",
      align: AlignmentType.CENTER,
      width: widths ? widths[i] : null,
      font: FONT.heading,
    })),
  });
}

function tableDataRow(cells, widths, opts = {}) {
  const { mono = -1 } = opts;
  return new TableRow({
    cantSplit: true,
    children: cells.map((c, i) => tableCell(c, {
      width: widths ? widths[i] : null,
      font: i === mono ? FONT.mono : FONT.body,
      align: AlignmentType.LEFT,
    })),
  });
}

function makeTable(headers, rows, widths, opts = {}) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: tableBorders,
    rows: [
      tableHeaderRow(headers, widths),
      ...rows.map(r => tableDataRow(r, widths, opts)),
    ],
  });
}

// ────────────────────────────────────────────────────────────
// 5. PORTADA — R5 Clean White (Académica)
// ────────────────────────────────────────────────────────────
function buildCover() {
  const PAGE_H = 16838;
  const simMarginLR = 1701;
  const children = [];

  // Espacio superior
  children.push(new Paragraph({ spacing: { before: 2400 } }));

  // Institución
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 480, lineRule: "atLeast" },
    children: [new TextRun({
      text: "UNIVERSIDAD DE CONTROL",
      size: 36, bold: true, color: P.primary,
      font: FONT.heading, characterSpacing: 40,
    })],
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600, line: 320 },
    children: [new TextRun({
      text: "Facultad de Ingeniería en Sistemas",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));

  // Línea decorativa superior
  children.push(new Paragraph({
    spacing: { before: 0, after: 360, line: 240 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 },
    },
    children: [new TextRun({ text: "", size: 2 })],
  }));

  // Espacio
  children.push(new Paragraph({ spacing: { before: 1200 } }));

  // Título principal
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Sistema de Control de Asistencia",
      size: 56, bold: true, color: P.primary, font: FONT.heading,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: 720, lineRule: "atLeast" },
    children: [new TextRun({
      text: "Estudiantil mediante Códigos QR",
      size: 56, bold: true, color: P.primary, font: FONT.heading,
    })],
  }));

  // Subtítulo
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: 400 },
    children: [new TextRun({
      text: "Proyecto de Modalidad de Graduación",
      size: 28, italics: true, color: P.secondary, font: FONT.body,
    })],
  }));

  // Línea decorativa inferior
  children.push(new Paragraph({
    spacing: { before: 400, after: 1200, line: 240 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 },
    },
    children: [new TextRun({ text: "", size: 2 })],
  }));

  // Espacio
  children.push(new Paragraph({ spacing: { before: 1800 } }));

  // Tabla de meta info (autor, carrera, periodo)
  const metaRows = [
    ["Autor:", "Franco"],
    ["Carrera:", "Ingeniería en Sistemas de Información"],
    ["Modalidad:", "Proyecto Tecnológico"],
    ["Periodo:", "Enero – Junio 2026"],
    ["Año:", "2026"],
  ];

  const metaTable = new Table({
    width: { size: 65, type: WidthType.PERCENTAGE },
    alignment: AlignmentType.CENTER,
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: metaRows.map(([label, value]) => new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          borders: noBorders,
          margins: { top: 80, bottom: 80, left: 0, right: 0 },
          children: [new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: 360 },
            children: [new TextRun({
              text: label, size: 24, bold: true,
              color: P.primary, font: FONT.body,
            })],
          })],
        }),
        new TableCell({
          width: { size: 70, type: WidthType.PERCENTAGE },
          borders: {
            top: NB, left: NB, right: NB,
            bottom: { style: BorderStyle.SINGLE, size: 4, color: P.primary },
          },
          margins: { top: 80, bottom: 80, left: 80, right: 0 },
          children: [new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: 360 },
            children: [new TextRun({
              text: value, size: 24, color: P.body, font: FONT.body,
            })],
          })],
        }),
      ],
    })),
  });

  children.push(metaTable);

  // Espacio final + ciudad
  children.push(new Paragraph({ spacing: { before: 1600 } }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { line: 320 },
    children: [new TextRun({
      text: "Ciudad de Guatemala, Guatemala",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { line: 320 },
    children: [new TextRun({
      text: "Junio de 2026",
      size: 24, color: P.secondary, font: FONT.body,
    })],
  }));

  // Wrapper 16838 (height exact)
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: PAGE_H, rule: "exact" },
      cantSplit: true,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: "FFFFFF" },
        borders: noBorders,
        verticalAlign: "top",
        margins: { left: simMarginLR, right: simMarginLR },
        children,
      })],
    })],
  })];
}

// ────────────────────────────────────────────────────────────
// 6. TOC (Tabla de Contenidos)
// ────────────────────────────────────────────────────────────
function buildTOC() {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 480, after: 480, line: 480 },
      children: [new TextRun({
        text: "ÍNDICE",
        bold: true, size: 40, color: P.primary, font: FONT.heading,
        characterSpacing: 80,
      })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 4 },
      },
      children: [new TextRun({ text: "", size: 2 })],
    }),
    new TableOfContents("Tabla de Contenidos", {
      hyperlink: true,
      headingStyleRange: "1-3",
      stylesWithLevels: [],
    }),
    new Paragraph({
      spacing: { before: 360 },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({
        text: "Nota: Esta tabla de contenidos se genera mediante códigos de campo. Para actualizar los números de página, haga clic derecho sobre el índice y seleccione \"Actualizar campos\".",
        italics: true, size: 18, color: "888888", font: FONT.body,
      })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

// ────────────────────────────────────────────────────────────
// 7. CONTENIDO — CAPÍTULOS
// ────────────────────────────────────────────────────────────

function chapter1() {
  return [
    h1("CAPÍTULO 1. INTRODUCCIÓN"),

    h2("1.1 Contexto del Proyecto"),
    p("El control de asistencia estudiantil constituye una tarea administrativa fundamental en cualquier institución educativa. Tradicionalmente, este proceso se ha realizado de manera manual mediante hojas de papel firmadas por los estudiantes al inicio de cada sesión de clase. Esta práctica, aunque extendida, presenta múltiples deficiencias operativas: consume tiempo valioso de clase, propicia el fraude mediante firmas delegadas, dificulta la consolidación de información estadística y retrasa la detección de patrones de ausentismo que podrían requerir intervención académica."),
    p("En el contexto universitario moderno, donde la digitalización de procesos administrativos se ha convertido en un estándar, la implementación de sistemas automatizados de control de asistencia representa una necesidad imperante. La Universidad de Control, consciente de esta realidad, ha promovido el desarrollo de un sistema informático que modernice el registro de asistencia y aproveche las tecnologías disponibles en los dispositivos móviles actuales, específicamente las cámaras para la lectura de códigos QR."),

    h2("1.2 Planteamiento del Problema"),
    p("El problema central radica en la ausencia de un mecanismo eficiente, confiable y trazable para el registro de asistencia en la universidad. Los métodos actuales presentan las siguientes limitaciones: (a) el registro manual consume entre cinco y diez minutos de cada sesión lectiva, lo que se traduce en una pérdida significativa de horas académicas a lo largo del semestre; (b) la verificación de identidad del firmante es prácticamente imposible, permitiendo que un estudiante firme por otro; (c) la consolidación de datos para reportes estadísticos requiere transcripción manual, introduciendo errores y retrasos; y (d) la identificación tardía de estudiantes con patrones crónicos de ausentismo impide intervenciones académicas oportunas."),
    p("Adicionalmente, el personal de seguridad (guardias) de la institución requiere un mecanismo ágil para registrar la entrada y salida de estudiantes al campus, actividad que actualmente se realiza mediante la revisión visual de carnets físicos sin留下 registro digital de los movimientos."),

    h2("1.3 Objetivos"),

    h3("1.3.1 Objetivo General"),
    p("Desarrollar un sistema web de control de asistencia estudiantil basado en códigos QR que permita el registro automatizado de entradas y salidas, la generación de reportes estadísticos y la gestión centralizada de estudiantes, mediante tecnologías web modernas que garanticen eficiencia, seguridad y trazabilidad."),

    h3("1.3.2 Objetivos Específicos"),
    bullet("Implementar un módulo de autenticación con roles diferenciados (administrador y guardia) utilizando JSON Web Tokens para garantizar la seguridad del acceso al sistema."),
    bullet("Desarrollar un CRUD completo para la gestión de estudiantes con validación de campos, generación automática de códigos QR individuales y capacidad de impresión de credenciales."),
    bullet("Construir un lector de códigos QR en tiempo real que utilice la cámara del dispositivo y registre automáticamente las asistencias, con detección inteligente de tipo de movimiento (entrada o salida)."),
    bullet("Diseñar un panel de control administrativo con indicadores clave de rendimiento (KPIs), gráficos de asistencia semanal y distribución por carrera."),
    bullet("Implementar un módulo de reportes con filtros por fecha, carrera y tipo de movimiento, con capacidad de exportación a formato CSV para su análisis externo."),
    bullet("Proveer un mecanismo de registro manual de asistencia como alternativa al escaneo de QR, para casos de pérdida o deterioro del código del estudiante."),

    h2("1.4 Justificación"),
    p("El presente proyecto responde a una necesidad concreta de modernización institucional y se justifica desde tres dimensiones complementarias. En primer lugar, desde la dimensión académica, el sistema constituye una aplicación integral de los conocimientos adquiridos durante la carrera de Ingeniería en Sistemas, abarcando el desarrollo full-stack con tecnologías contemporáneas, el diseño de bases de datos relacionales, la implementación de mecanismos de seguridad y la integración de capacidades multimedia como la lectura de códigos QR mediante cámaras web."),
    p("En segundo lugar, desde la dimensión institucional, el sistema aportará un valor tangible a la universidad al reducir significativamente el tiempo dedicado al control de asistencia, eliminar la posibilidad de fraude mediante suplantación de identidad, y proveer información estadística en tiempo real que facilita la toma de decisiones académicas. La inversión en desarrollo se ve compensada por el ahorro permanente en horas administrativas y la mejora en la calidad del seguimiento estudiantil."),
    p("En tercer lugar, desde la dimensión tecnológica, el proyecto adopta un stack moderno (Next.js 16, React 19, Prisma ORM, TypeScript) que representa el estado del arte en desarrollo web, garantizando mantenibilidad, escalabilidad y alineación con las prácticas industriales actuales. La elección de SQLite como motor de base de datos para el entorno de desarrollo facilita la portabilidad y despliegue en cualquier plataforma sin dependencias externas."),

    h2("1.5 Alcance y Limitaciones"),
    p("El alcance del proyecto comprende el desarrollo completo de una aplicación web monolítica con arquitectura cliente-servidor, abarcando: autenticación de usuarios con dos roles diferenciados; gestión CRUD de estudiantes con generación de códigos QR; escaneo de QR en tiempo real mediante cámara web; registro manual de asistencia; panel de control con visualizaciones gráficas; y generación de reportes con exportación a CSV. El sistema está diseñado para ser utilizado desde navegadores web modernos en dispositivos de escritorio y portátiles con cámara web funcional."),
    p("Como limitaciones, se identifican las siguientes: el sistema no incluye una aplicación móvil nativa (la lectura de QR se realiza a través del navegador); la base de datos SQLite es adecuada para entornos de desarrollo y producción de baja concurrencia, pero requeriría migración a MySQL o PostgreSQL para escenarios de alta demanda; el sistema no integra notificaciones push ni correos electrónicos automatizados; y la gestión de usuarios se limita a dos roles predefinidos sin un módulo de administración granular de permisos."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter2() {
  return [
    h1("CAPÍTULO 2. MARCO TECNOLÓGICO"),
    p("Este capítulo describe el conjunto de tecnologías, frameworks y librerías utilizadas en el desarrollo del sistema, organizadas por capas arquitectónicas. Cada tecnología se presenta con su definición, rol específico dentro del proyecto y versión empleada."),

    h2("2.1 Framework Principal"),

    h3("2.1.1 Next.js 16"),
    p("Next.js es un framework de desarrollo web full-stack construido sobre React que permite la creación de aplicaciones web modernas con renderizado híbrido (SSR, SSG e ISR), enrutamiento basado en archivos y API routes integradas. En este proyecto se utiliza la versión 16 con el App Router, que representa el paradigma más reciente del framework y permite organizar el código en componentes de servidor y cliente de manera explícita. Next.js cumple el rol de orquestador principal: gestiona el enrutamiento, expone los endpoints de la API mediante route handlers, renderiza la interfaz de usuario y sirve archivos estáticos, todo dentro de una misma aplicación."),

    h3("2.1.2 React 19"),
    p("React es la librería de interfaz de usuario declarativa desarrollada por Meta, utilizada en su versión 19. En el sistema, React se encarga de la construcción de componentes reutilizables, el manejo del estado mediante hooks (useState, useEffect, useCallback, useContext) y la renderización eficiente de la interfaz. La versión 19 introduce mejoras en el manejo de acciones, transiciones y el compilador de React, que optimizan automáticamente los renders innecesarios."),

    h3("2.1.3 TypeScript 5"),
    p("TypeScript es un superconjunto tipado de JavaScript que añade verificación estática de tipos en tiempo de compilación. Se emplea en su versión 5 para definir los modelos de datos (Estudiante, Asistencia, Usuario, JwtPayload), los contratos de las funciones de la API y los parámetros de los componentes React. El tipado estático reduce significativamente los errores en tiempo de ejecución y facilita el mantenimiento del código, especialmente en un proyecto con múltiples entidades y relaciones."),

    h2("2.2 Capa de Presentación"),

    h3("2.2.1 Tailwind CSS 4"),
    p("Tailwind CSS es un framework de estilos utilitarios que permite construir interfaces mediante clases CSS predefinidas combinadas directamente en el marcado JSX. La versión 4 introduce un motor de construcción más rápido y soporte nativo para variables CSS. En este proyecto se complementa con un sistema de diseño propio basado en glassmorfismo (efectos de cristal esmerilado) con una paleta de colores oscura (slate/blue) que otorga al sistema una estética moderna y profesional."),

    h3("2.2.2 shadcn/ui"),
    p("shadcn/ui es una colección de componentes de interfaz reutilizables construidos sobre Radix UI y Tailwind CSS. A diferencia de las librerías de componentes tradicionales, shadcn/ui no se instala como dependencia, sino que se copia el código fuente de cada componente al proyecto, permitiendo personalización total. En este sistema se utilizan principalmente componentes de tabla, diálogo, pestañas y notificaciones (toaster)."),

    h3("2.2.3 Lucide React"),
    p("Lucide es una librería de iconos SVG de código abierto que proporciona más de mil iconos consistentes y personalizables. Se utiliza en todo el sistema para iconografía de navegación (LayoutDashboard, Users, ScanLine), acciones (Plus, Pencil, Trash2, Download) y estados (CheckCircle, XCircle, AlertTriangle)."),

    h3("2.2.4 Recharts"),
    p("Recharts es una librería de visualización de datos construida sobre React y D3.js que ofrece componentes declarativos para gráficos de barras, líneas, áreas, circulares y radiales. En el panel de control se emplea para renderizar el gráfico de barras de asistencia semanal y el gráfico circular (doughnut) de distribución por carrera."),

    h2("2.3 Capa de Datos"),

    h3("2.3.1 Prisma ORM"),
    p("Prisma es un Object-Relational Mapper (ORM) de nueva generación para Node.js y TypeScript que reemplaza la escritura manual de SQL con un cliente tipado generado automáticamente a partir de un esquema declarativo. En el proyecto se utiliza la versión 6.11 con el proveedor de SQLite, definiendo tres modelos (Usuario, Estudiante, Asistencia) con sus relaciones, restricciones y eliminaciones en cascada. Prisma maneja la conexión a la base de datos, las migraciones y las consultas de manera type-safe."),

    h3("2.3.2 SQLite"),
    p("SQLite es un motor de base de datos relacional embebido, sin servidor, que almacena toda la información en un único archivo binario. Se eligió para este proyecto por su simplicidad de despliegue (no requiere instalación ni configuración de un servicio separado), su portabilidad entre sistemas operativos y su adecuación para aplicaciones de concurrencia media. La base de datos se almacena físicamente en el archivo db/custom.db dentro del proyecto."),

    h2("2.4 Capa de Seguridad"),

    h3("2.4.1 JSON Web Tokens (JWT)"),
    p("JWT es un estándar abierto (RFC 7519) para la transmisión segura de información entre partes mediante un token JSON firmado. En el sistema se utiliza la librería jsonwebtoken versión 9 para firmar tokens con una validez de 24 horas, conteniendo el identificador del usuario, nombre de usuario, rol y nombre completo. El token se envía en cada petición HTTP mediante la cabecera Authorization con el esquema Bearer."),

    h3("2.4.2 bcryptjs"),
    p("bcryptjs es una librería de hash de contraseñas que implementa el algoritmo bcrypt, diseñado específicamente para ser computacionalmente costoso y resistente a ataques de fuerza bruta. Se utiliza con un factor de costo de 10 rondas para hashear las contraseñas antes de almacenarlas en la base de datos, garantizando que ni siquiera un administrador con acceso a la base de datos pueda conocer las contraseñas originales de los usuarios."),

    h2("2.5 Librerías Especializadas"),

    h3("2.5.1 qrcode"),
    p("La librería qrcode (versión 1.5) permite generar códigos QR en diferentes formatos (PNG, SVG, data URL). En el sistema se utiliza para generar el código QR de cada estudiante con un payload JSON que contiene el carnet, configurado con un tamaño de 300×300 píxeles, nivel de corrección de errores H (alto) y colores azul oscuro sobre blanco."),

    h3("2.5.2 html5-qrcode"),
    p("html5-qrcode (versión 2.3) es una librería JavaScript que proporciona un escáner de códigos QR mediante la API getUserMedia para acceder a la cámara del dispositivo. Se utiliza en el módulo del guardia para el escaneo en tiempo real, configurado con una tasa de muestreo de 10 fps y un área de escaneo cuadrada de 230 píxeles. La librería soporta encendido de linterna en dispositivos compatibles."),

    h3("2.5.3 Zustand"),
    p("Zustand es una librería minimalista de manejo de estado global para React, alternativa más ligera a Redux. En el sistema se emplea para gestionar el estado de navegación entre vistas (dado que la aplicación funciona como SPA en una sola ruta HTML), permitiendo cambiar entre vistas mediante un store simple y tipado."),

    h3("2.5.4 Web Audio API"),
    p("La Web Audio API es una interfaz nativa del navegador para procesamiento de audio. Se utiliza en el lector QR para emitir un pitido de confirmación (frecuencia 800 Hz, duración 150 ms, decay exponencial) cada vez que se registra exitosamente una asistencia, proporcionando feedback sonoro inmediato al guardia."),

    h2("2.6 Resumen del Stack Tecnológico"),
    p("La siguiente tabla consolida el stack tecnológico completo con sus versiones y roles principales dentro del proyecto."),

    makeTable(
      ["Tecnología", "Versión", "Rol en el Proyecto"],
      [
        ["Next.js", "16.1", "Framework full-stack principal"],
        ["React", "19.0", "Construcción de UI declarativa"],
        ["TypeScript", "5.x", "Tipado estático"],
        ["Tailwind CSS", "4.x", "Estilos utilitarios"],
        ["shadcn/ui", "—", "Componentes UI reutilizables"],
        ["Lucide React", "0.525", "Iconografía SVG"],
        ["Recharts", "2.15", "Visualización de gráficos"],
        ["Prisma ORM", "6.11", "ORM con SQLite"],
        ["SQLite", "—", "Base de datos embebida"],
        ["jsonwebtoken", "9.0", "Generación y verificación de JWT"],
        ["bcryptjs", "3.0", "Hash de contraseñas"],
        ["qrcode", "1.5", "Generación de códigos QR"],
        ["html5-qrcode", "2.3", "Escaneo de QR con cámara"],
        ["Zustand", "5.0", "Estado global de navegación"],
      ],
      [25, 15, 60],
    ),

    caption("Tabla 2.1. Stack tecnológico completo del proyecto"),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter3() {
  return [
    h1("CAPÍTULO 3. MODELO DE DATOS"),
    p("El modelo de datos del sistema está compuesto por tres entidades principales: Usuario, Estudiante y Asistencia. Estas entidades se relacionan mediante claves foráneas y respetan las reglas de integridad referencial definidas en el esquema de Prisma. A continuación se detalla cada entidad con sus campos, tipos, restricciones y relaciones."),

    h2("3.1 Entidad: Usuario"),
    p("La entidad Usuario almacena las credenciales y datos de las personas autorizadas para acceder al sistema. Comprende dos roles diferenciados: administrador (acceso total) y guardia (acceso limitado a funciones de registro de asistencia)."),

    makeTable(
      ["Campo", "Tipo", "Restricciones", "Descripción"],
      [
        ["id", "Int", "PK, auto-increment", "Identificador único del usuario"],
        ["username", "String", "UNIQUE, NOT NULL", "Nombre de usuario para login"],
        ["password", "String", "NOT NULL", "Hash bcrypt (10 rondas)"],
        ["nombre_completo", "String", "NOT NULL", "Nombre para mostrar"],
        ["rol", "String", "ENUM('admin','guardia')", "Rol de acceso al sistema"],
        ["estado", "String", "DEFAULT 'activo'", "Estado: activo/inactivo"],
        ["created_at", "DateTime", "DEFAULT now()", "Fecha de creación"],
      ],
      [18, 18, 27, 37],
    ),

    caption("Tabla 3.1. Campos de la entidad Usuario"),

    p("Los valores semilla incluyen dos usuarios de prueba: el usuario admin con contraseña adminpassword (rol administrador) y el usuario guardia con contraseña guardiapassword (rol guardia). Las contraseñas se almacenan hasheadas mediante bcrypt, nunca en texto plano."),

    h2("3.2 Entidad: Estudiante"),
    p("La entidad Estudiante representa a cada alumno registrado en el sistema. Cada estudiante posee un carnet único con formato EST-YYYY-NNNN que sirve como identificador público y se codifica en el código QR personal."),

    makeTable(
      ["Campo", "Tipo", "Restricciones", "Descripción"],
      [
        ["id", "Int", "PK, auto-increment", "Identificador interno"],
        ["carnet", "String", "UNIQUE, NOT NULL, regex", "Formato EST-YYYY-NNNN"],
        ["nombre", "String", "NOT NULL", "Nombre del estudiante"],
        ["apellido", "String", "NOT NULL", "Apellido del estudiante"],
        ["carrera", "String", "NOT NULL", "Carrera universitaria"],
        ["correo", "String", "NOT NULL, email", "Correo institucional"],
        ["telefono", "String?", "Nullable", "Teléfono de contacto"],
        ["estado", "String", "ENUM 3 valores", "activo/inactivo/suspendido"],
        ["qr_generado", "Boolean", "DEFAULT false", "Flag de QR generado"],
        ["fecha_registro", "DateTime", "DEFAULT now()", "Fecha de alta"],
      ],
      [18, 18, 27, 37],
    ),

    caption("Tabla 3.2. Campos de la entidad Estudiante"),

    p("El campo estado admite tres valores que afectan el comportamiento del sistema: activo permite el registro normal de asistencias; inactivo bloquea el registro (mensaje de error); y suspendido produce un mensaje de acceso denegado específico. Esta diferenciación permite manejar situaciones académicas y disciplinarias."),

    p("El formato del carnet se valida mediante la expresión regular ^EST-\\d{4}-\\d{4}$ tanto en el esquema de Prisma como en el formulario de creación del frontend, garantizando consistencia entre capas. Ejemplos válidos: EST-2026-0001, EST-2026-0042."),

    h2("3.3 Entidad: Asistencia"),
    p("La entidad Asistencia registra cada evento de entrada o salida de un estudiante. Se relaciona con la entidad Estudiante mediante una clave foránea con eliminación en cascada: si un estudiante se elimina, todas sus asistencias asociadas se eliminan automáticamente."),

    makeTable(
      ["Campo", "Tipo", "Restricciones", "Descripción"],
      [
        ["id", "Int", "PK, auto-increment", "Identificador único"],
        ["id_estudiante", "Int", "FK → Estudiante.id", "Referencia al estudiante"],
        ["carnet", "String", "NOT NULL", "Carnet desnormalizado"],
        ["fecha_hora", "DateTime", "DEFAULT now()", "Momento del registro"],
        ["tipo", "String", "ENUM('entrada','salida')", "Tipo de movimiento"],
        ["metodo", "String", "DEFAULT 'qr'", "Método: qr o manual"],
        ["estado", "String", "DEFAULT 'exitoso'", "exitoso o fallido"],
      ],
      [18, 18, 27, 37],
    ),

    caption("Tabla 3.3. Campos de la entidad Asistencia"),

    p("El campo carnet se almacena de manera desnormalizada (además de la clave foránea id_estudiante) para optimizar las consultas de búsqueda por carnet, evitando joins innecesarios en operaciones frecuentes como el registro de asistencia o la consulta del historial."),

    h2("3.4 Relaciones entre Entidades"),
    p("Las relaciones definidas en el esquema son las siguientes:"),
    bullet("Estudiante (1) → Asistencia (N): relación uno-a-muchos. Un estudiante puede tener cero o muchos registros de asistencia. La relación se establece mediante el campo id_estudiante en Asistencia, con onDelete: Cascade."),
    bullet("Usuario: entidad independiente sin relaciones directas con las demás. Los usuarios autenticados interactúan con Estudiante y Asistencia a través de los endpoints de la API, pero no existen relaciones foráneas a nivel de base de datos."),

    p("El siguiente diagrama entidad-relación representa gráficamente la estructura del modelo de datos:"),

    codeBlock(
      "┌─────────────────────┐\n" +
      "│      USUARIO        │\n" +
      "├─────────────────────┤\n" +
      "│ id          (PK)    │\n" +
      "│ username    (UQ)    │\n" +
      "│ password    (hash)  │\n" +
      "│ nombre_completo     │\n" +
      "│ rol         (enum)  │\n" +
      "│ estado      (enum)  │\n" +
      "│ created_at          │\n" +
      "└─────────────────────┘\n" +
      "          │\n" +
      "          │ (sin relación FK,\n" +
      "          │  autenticación vía API)\n" +
      "          │\n" +
      "┌─────────────────────┐         ┌─────────────────────┐\n" +
      "│    ESTUDIANTE       │ 1     N │     ASISTENCIA      │\n" +
      "├─────────────────────┤─────────┼─────────────────────┤\n" +
      "│ id          (PK)    │         │ id          (PK)    │\n" +
      "│ carnet      (UQ)    │◀────────│ id_estudiante(FK)   │\n" +
      "│ nombre              │  CASCADE│ carnet              │\n" +
      "│ apellido            │         │ fecha_hora          │\n" +
      "│ carrera             │         │ tipo        (enum)  │\n" +
      "│ correo              │         │ metodo      (enum)  │\n" +
      "│ telefono   (null)   │         │ estado      (enum)  │\n" +
      "│ estado      (enum)  │         └─────────────────────┘\n" +
      "│ qr_generado (bool)  │\n" +
      "│ fecha_registro      │\n" +
      "└─────────────────────┘"
    ),

    caption("Figura 3.1. Diagrama Entidad-Relación del modelo de datos"),

    h2("3.5 Datos Semilla Iniciales"),
    p("Para facilitar las pruebas y demostraciones del sistema, se incluye un script de siembra (scripts/seed.ts) que popula la base de datos con datos representativos. La siembra crea:"),
    bullet("2 usuarios: admin (rol admin) y guardia (rol guardia), con contraseñas adminpassword y guardiapassword respectivamente."),
    bullet("6 estudiantes con estados variados: 4 activos, 1 suspendido (Fernando Morales) y 1 inactivo (Sofía Herrera), para probar todos los caminos de validación del sistema."),
    bullet("11 asistencias históricas distribuidas en los últimos 4 días laborables más el día actual, con horarios realistas (entradas entre 07:30 y 08:15, salidas entre 12:10 y 12:40)."),

    p("Los carnets de los estudiantes sembrados siguen el patrón EST-2026-0001 hasta EST-2026-0006, correspondiendo a las carreras de Ingeniería de Sistemas, Licenciatura en Computación, Arquitectura y Diseño, y Administración de Empresas."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter4() {
  return [
    h1("CAPÍTULO 4. ENDPOINTS DE LA API"),
    p("La API del sistema está implementada mediante los Route Handlers de Next.js 16, exponiendo endpoints RESTful bajo el prefijo /api. Todos los endpoints que requieren autenticación utilizan el esquema Bearer Token JWT en la cabecera Authorization. A continuación se detalla cada endpoint con su método HTTP, ruta, requisitos de autenticación, cuerpo de petición y respuesta esperada."),

    h2("4.1 Autenticación"),
    p("Los endpoints de autenticación gestionan el inicio de sesión y la consulta del perfil del usuario autenticado."),

    makeTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/auth", "No", "Inicia sesión y devuelve JWT"],
        ["GET", "/api/auth", "Sí", "Obtiene el perfil del usuario autenticado"],
      ],
      [10, 25, 12, 53],
    ),
    caption("Tabla 4.1. Endpoints de autenticación"),

    h3("4.1.1 POST /api/auth — Inicio de Sesión"),
    pNoIndent("Cuerpo de la petición (JSON):"),
    codeBlock('{\n  "username": "admin",\n  "password": "adminpassword"\n}'),
    pNoIndent("Respuesta exitosa (200):"),
    codeBlock(
      '{\n' +
      '  "token": "eyJhbGciOiJIUzI1NiIsInR5...",\n' +
      '  "usuario": {\n' +
      '    "id": 1,\n' +
      '    "username": "admin",\n' +
      '    "nombre_completo": "Administrador General",\n' +
      '    "rol": "admin"\n' +
      '  }\n' +
      '}'
    ),
    p("El token JWT tiene una validez de 24 horas y debe incluirse en todas las peticiones subsiguientes. Posibles códigos de error: 400 (campos faltantes), 401 (credenciales inválidas), 403 (usuario inactivo)."),

    h2("4.2 Gestión de Estudiantes"),
    p("Los endpoints de estudiantes permiten el CRUD completo. Las operaciones de creación, edición y eliminación requieren rol de administrador."),

    makeTable(
      ["Método", "Ruta", "Auth", "Rol", "Descripción"],
      [
        ["GET", "/api/estudiantes", "Sí", "Cualquiera", "Lista todos los estudiantes"],
        ["GET", "/api/estudiantes?stats=dashboard", "Sí", "Cualquiera", "Estadísticas agregadas del dashboard"],
        ["GET", "/api/estudiantes/:id", "Sí", "Cualquiera", "Obtiene un estudiante por ID"],
        ["GET", "/api/estudiantes/carnet/:carnet", "Sí", "Cualquiera", "Obtiene un estudiante por carnet"],
        ["POST", "/api/estudiantes", "Sí", "admin", "Crea un nuevo estudiante"],
        ["PUT", "/api/estudiantes/:id", "Sí", "admin", "Actualiza un estudiante"],
        ["DELETE", "/api/estudiantes/:id", "Sí", "admin", "Elimina un estudiante (cascada)"],
      ],
      [10, 33, 10, 16, 31],
    ),
    caption("Tabla 4.2. Endpoints de gestión de estudiantes"),

    h3("4.2.1 Dashboard Agregado (GET /api/estudiantes?stats=dashboard)"),
    p("Este endpoint especial devuelve un objeto JSON con todas las métricas necesarias para renderizar el panel de control administrativo en una sola petición, optimizando el rendimiento."),
    codeBlock(
      '{\n' +
      '  "totalEstudiantes": 6,\n' +
      '  "presentesHoy": 2,\n' +
      '  "ausentesHoy": 4,\n' +
      '  "porcentajeAsistencia": 33,\n' +
      '  "distribucionCarreras": [\n' +
      '    { "carrera": "Ingeniería de Sistemas", "cantidad": 3 },\n' +
      '    { "carrera": "Licenciatura en Computación", "cantidad": 1 }\n' +
      '  ],\n' +
      '  "asistenciaSemanal": [\n' +
      '    { "dia": "Lun", "cantidad": 2 },\n' +
      '    { "dia": "Mar", "cantidad": 2 }\n' +
      '  ],\n' +
      '  "ultimosRegistros": [\n' +
      '    { "id": 11, "carnet": "EST-2026-0002",\n' +
      '      "tipo": "entrada", "fecha_hora": "2026-06-18T14:15:00.000Z",\n' +
      '      "nombre_completo": "Valeria Gómez",\n' +
      '      "carrera": "Licenciatura en Computación" }\n' +
      '  ]\n' +
      '}'
    ),

    h2("4.3 Registro de Asistencias"),
    p("Los endpoints de asistencias gestionan el registro de entradas y salidas, así como la consulta de historiales y reportes filtrados."),

    makeTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/asistencias/registrar", "Sí", "Registra entrada/salida"],
        ["GET", "/api/asistencias/historial/:carnet", "Sí", "Historial de un estudiante (últimos 50)"],
        ["GET", "/api/asistencias/reportes/general", "Sí", "Reporte filtrado por fechas/carrera/tipo"],
      ],
      [10, 38, 10, 42],
    ),
    caption("Tabla 4.3. Endpoints de asistencias"),

    h3("4.3.1 POST /api/asistencias/registrar"),
    p("Este endpoint implementa la lógica de auto-detección de tipo: si no se especifica el parámetro tipo, el sistema consulta el último registro exitoso del día para ese carnet y, si fue entrada, registra salida; si fue salida o no existe registro previo, registra entrada. Esto permite que el escaneo de QR sea siempre de un solo toque."),
    pNoIndent("Cuerpo de la petición:"),
    codeBlock(
      '{\n' +
      '  "carnet": "EST-2026-0001",\n' +
      '  "tipo": "entrada",          // opcional\n' +
      '  "metodo": "qr"              // opcional, default "qr"\n' +
      '}'
    ),
    pNoIndent("Respuesta exitosa (201):"),
    codeBlock(
      '{\n' +
      '  "id": 12,\n' +
      '  "id_estudiante": 1,\n' +
      '  "carnet": "EST-2026-0001",\n' +
      '  "fecha_hora": "2026-06-18T15:30:00.000Z",\n' +
      '  "tipo": "entrada",\n' +
      '  "metodo": "qr",\n' +
      '  "estado": "exitoso",\n' +
      '  "estudiante": {\n' +
      '    "nombre": "Carlos",\n' +
      '    "apellido": "Mendoza",\n' +
      '    "carrera": "Ingeniería de Sistemas"\n' +
      '  }\n' +
      '}'
    ),
    p("Posibles errores: 404 (estudiante no encontrado), 403 (estudiante no activo: suspendido o inactivo)."),

    h3("4.3.2 GET /api/asistencias/reportes/general"),
    p("Endpoint parametrizable mediante query string para construir reportes filtrados. Parámetros soportados: fechaInicio (YYYY-MM-DD), fechaFin (YYYY-MM-DD), carrera (nombre exacto), tipo (entrada o salida). Si no se especifican filtros, devuelve todos los registros exitosos."),

    h2("4.4 Reportes"),
    p("El endpoint de reportes de porcentajes calcula, para cada estudiante, el número de asistencias registradas frente al total de días de clase (días distintos con al menos una entrada exitosa) y devuelve el porcentaje correspondiente."),

    makeTable(
      ["Método", "Ruta", "Auth", "Rol", "Descripción"],
      [
        ["GET", "/api/reportes/porcentajes", "Sí", "admin", "Porcentaje de asistencia por estudiante"],
      ],
      [10, 33, 10, 16, 31],
    ),
    caption("Tabla 4.4. Endpoints de reportes"),

    pNoIndent("Respuesta (200):"),
    codeBlock(
      '{\n' +
      '  "totalDiasClase": 5,\n' +
      '  "reporte": [\n' +
      '    {\n' +
      '      "id": 1,\n' +
      '      "carnet": "EST-2026-0001",\n' +
      '      "nombre": "Carlos",\n' +
      '      "apellido": "Mendoza",\n' +
      '      "nombre_completo": "Carlos Mendoza",\n' +
      '      "carrera": "Ingeniería de Sistemas",\n' +
      '      "estado": "activo",\n' +
      '      "asistencias": 5,\n' +
      '      "totalDiasClase": 5,\n' +
      '      "porcentaje": 100\n' +
      '    }\n' +
      '  ]\n' +
      '}'
    ),

    h2("4.5 Generación de Códigos QR"),
    p("El endpoint de generación de QR produce una imagen PNG codificada como data URL (base64) que puede ser incrustada directamente en el atributo src de una etiqueta img o descargada como archivo."),

    makeTable(
      ["Método", "Ruta", "Auth", "Descripción"],
      [
        ["POST", "/api/qr/generar", "Sí", "Genera imagen QR para un carnet"],
      ],
      [10, 25, 10, 55],
    ),
    caption("Tabla 4.5. Endpoint de generación QR"),

    pNoIndent("Cuerpo de la petición:"),
    codeBlock('{\n  "carnet": "EST-2026-0001"\n}'),
    pNoIndent("Respuesta (200):"),
    codeBlock(
      '{\n' +
      '  "qrDataUrl": "data:image/png;base64,iVBORw0KGgo...",\n' +
      '  "carnet": "EST-2026-0001"\n' +
      '}'
    ),
    p("El payload codificado en el QR es un JSON con el formato {\"carnet\": \"EST-2026-0001\"}. La imagen se genera con 300 píxeles de ancho, nivel de corrección H y colores azul oscuro (#0a58ca) sobre fondo blanco."),

    h2("4.6 Resumen de Endpoints"),
    p("La siguiente tabla consolida los 15 endpoints disponibles en la API del sistema, organizados por recurso."),

    makeTable(
      ["#", "Método", "Ruta", "Rol"],
      [
        ["1",  "POST",   "/api/auth",                              "Público"],
        ["2",  "GET",    "/api/auth",                              "Autenticado"],
        ["3",  "GET",    "/api/estudiantes",                       "Autenticado"],
        ["4",  "GET",    "/api/estudiantes?stats=dashboard",       "Autenticado"],
        ["5",  "GET",    "/api/estudiantes/:id",                   "Autenticado"],
        ["6",  "GET",    "/api/estudiantes/carnet/:carnet",        "Autenticado"],
        ["7",  "POST",   "/api/estudiantes",                       "Admin"],
        ["8",  "PUT",    "/api/estudiantes/:id",                   "Admin"],
        ["9",  "DELETE", "/api/estudiantes/:id",                   "Admin"],
        ["10", "POST",   "/api/asistencias/registrar",             "Autenticado"],
        ["11", "GET",    "/api/asistencias/historial/:carnet",     "Autenticado"],
        ["12", "GET",    "/api/asistencias/reportes/general",      "Autenticado"],
        ["13", "GET",    "/api/reportes/porcentajes",              "Admin"],
        ["14", "POST",   "/api/qr/generar",                        "Autenticado"],
        ["15", "GET",    "/api/health (verificación)",             "Público"],
      ],
      [6, 12, 50, 32],
    ),
    caption("Tabla 4.6. Resumen completo de endpoints de la API"),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter5() {
  return [
    h1("CAPÍTULO 5. VISTAS DE LA INTERFAZ"),
    p("El sistema presenta siete vistas principales que componen la interfaz de usuario. La navegación entre vistas se gestiona mediante un store global de Zustand, ya que la aplicación funciona como Single Page Application (SPA) bajo la restricción de servir solo la ruta HTML raíz. Cada vista se describe a continuación con su propósito, componentes principales y funcionalidades específicas."),

    h2("5.1 Layout Principal"),
    p("Las vistas autenticadas comparten un layout común compuesto por tres elementos: la barra lateral de navegación (Sidebar) de 260 píxeles de ancho, la cabecera superior (Header) de 70 píxeles y el pie de página (Footer) de 40 píxeles. El área central muestra el contenido de la vista activa con scroll vertical independiente."),

    h3("5.1.1 Sidebar"),
    p("La barra lateral presenta el logo del sistema (ShieldCheck) y secciones de navegación agrupadas por rol. Los usuarios administradores ven el grupo ADMINISTRACIÓN con los enlaces: Dashboard, Estudiantes y Reportes; y el grupo SEGURIDAD con Escanear QR y Registro Rápido. Los guardias solo ven el grupo SEGURIDAD. Los enlaces activos se destacan con un gradiente azul translúcido y un borde izquierdo azul sólido, mientras que el hover produce un desplazamiento sutil hacia la derecha (translateX de 4 píxeles)."),

    h3("5.1.2 Header"),
    p("La cabecera muestra a la izquierda el título Control de Asistencia con un icono de graduación y un degradado azul. A la derecha se muestran el nombre completo del usuario, un badge de color con su rol (rojo para admin, verde para guardia) y un botón Salir que cierra la sesión y redirige al login."),

    h3("5.1.3 Footer"),
    p("El pie de página contiene el texto de copyright: © 2026 Sistema de Control de Asistencia. Todos los derechos reservados."),

    h2("5.2 Vista de Login"),
    p("La vista de inicio de sesión presenta una tarjeta glassmórfica centrada sobre un fondo oscuro (#0f172a) con dos esferas de resplandor difuminadas (azul en la esquina superior izquierda, violeta en la inferior derecha) que aportan profundidad visual. La tarjeta contiene: un icono de escudo en un contenedor cuadrado con gradiente azul, el título Control de Asistencia, un subtítulo descriptivo y un formulario con campos de usuario y contraseña, cada uno con su icono lateral."),
    p("Funcionalidades: validación de campos no vacíos, indicador de carga durante la petición, manejo de errores con banner rojo, y redirección automática según rol tras el login exitoso (admin → dashboard, guardia → lector QR). En la parte inferior se muestran las credenciales de prueba para facilitar el acceso durante el desarrollo."),

    h2("5.3 Vista de Dashboard"),
    p("El panel de control administrativo presenta, en la parte superior, cuatro tarjetas de estadísticas (KPIs): Total Estudiantes, Presentes Hoy, Ausentes Hoy y Tasa de Asistencia (con barra de progreso ámbar). Cada tarjeta tiene un icono, un número grande y un resplandor sutil del color temático."),
    p("Debajo de las tarjetas se encuentran dos gráficos en una rejilla de 2:1 columnas: a la izquierda, un gráfico de barras (BarChart de Recharts) con la asistencia semanal de los últimos 7 días; a la derecha, un gráfico circular (PieChart en modo doughnut) con la distribución de estudiantes activos por carrera. La paleta de colores del doughnut combina azul, verde, ámbar, violeta, rojo y cian."),
    p("En la parte inferior se ubica una tabla con los últimos 10 registros de asistencia exitosos, mostrando carnet, nombre completo, carrera, tipo (entrada/salida con badge de color) y fecha-hora. Un botón Actualizar en la esquina superior derecha permite recargar los datos."),

    h2("5.4 Vista de Gestión de Estudiantes"),
    p("Esta vista es la más compleja del sistema y permite el CRUD completo de estudiantes. En la parte superior presenta una barra de filtros con: campo de búsqueda por carnet/nombre/carrera, selector de carrera y selector de estado. La tabla principal muestra columnas para carnet (badge monoespaciado azul), estudiante (apellido, nombre), carrera, contacto (correo y teléfono), estado (badge de color) y acciones."),
    p("Las acciones por fila son tres: Ver QR (abre un modal con la credencial del estudiante), Editar (abre el modal de formulario con datos cargados) y Eliminar (con diálogo de confirmación). El botón Nuevo Estudiante en la parte superior abre el modal de creación con campos validados: carnet (regex EST-YYYY-NNNN), estado, nombre, apellido, carrera (selector), correo (validación de email) y teléfono."),
    p("El modal QR muestra una credencial visual con fondo de gradiente azul oscuro, el QR generado en un contenedor blanco cuadrado de 120 píxeles, los datos del estudiante y tres botones: Descargar QR (PNG), Imprimir Carnet (abre una ventana nueva con la credencial formateada para impresión) y Abrir Generador QR (navega a la vista dedicada)."),

    h2("5.5 Vista de Generador QR"),
    p("Esta vista dedicada se accede mediante el botón Abrir Generador QR del modal de estudiantes. Presenta una disposición de dos columnas: a la izquierda, una vista previa de la credencial idéntica a la del modal; a la derecha, un panel explicativo que describe el propósito del QR, muestra el payload JSON codificado en una caja monoespaciada azul, y dos botones de acción: Descargar Imagen QR e Imprimir Credencial."),
    p("Esta vista es útil cuando se necesita regenerar o reimprimir la credencial de un estudiante sin tener que buscarlo en la tabla principal."),

    h2("5.6 Vista de Reportes"),
    p("La vista de reportes presenta dos pestañas en la parte superior: Historial General y Porcentaje por Estudiante. La primera pestaña muestra una barra de filtros con fecha inicio, fecha fin, carrera, tipo (todos/entradas/salidas) y botones de Consultar y Exportar CSV. La tabla resultante muestra carnet, estudiante, carrera, tipo (con badge) y fecha-hora. El botón Exportar CSV genera un archivo descargable con los datos filtrados."),
    p("La segunda pestaña presenta una tabla con el porcentaje de asistencia de cada estudiante. Las columnas son: carnet, nombre completo, carrera, estado, asistencias, días totales de clase y porcentaje de asistencia. La columna de porcentaje incluye una barra de progreso horizontal cuyo color varía según el valor: verde (≥80%), ámbar (60-79%) o rojo (<60%). También incluye un botón de exportación CSV."),

    h2("5.7 Vista de Lector QR"),
    p("Esta es la vista principal del rol guardia. Presenta una disposición de dos columnas: a la izquierda, el escáner de QR con un indicador de estado (punto pulsante verde cuando está activo, rojo cuando está detenido) y el contenedor del lector (Html5QrcodeScanner) que accede a la cámara del dispositivo. Debajo del escáner, durante el enfriamiento de 2 segundos tras un escaneo, aparece un indicador ámbar Procesando..."),
    p("A la derecha se muestra un panel de resultado que cambia de color según el estado: verde cuando se registra una asistencia exitosamente, rojo cuando se deniega el acceso. En caso de éxito, muestra el icono de verificación, el título ASISTENCIA REGISTRADA, y un panel con los datos del estudiante (nombre, carnet, carrera, tipo de registro, hora, método). Si el registro fue de entrada, aparece un botón Registrar Salida Manualmente. En caso de error, se muestra el mensaje y, si el estudiante existe pero está suspendido o inactivo, se muestran sus datos para referencia del guardia."),
    p("Cada registro exitoso reproduce un pitido de confirmación (800 Hz, 150 ms) mediante la Web Audio API, proporcionando feedback sonoro inmediato sin necesidad de mirar la pantalla."),

    h2("5.8 Vista de Registro Rápido (Manual)"),
    p("Esta vista proporciona un mecanismo alternativo de registro de asistencia para los casos en que el código QR del estudiante no esté disponible (pérdida, deterioro, etc.). Presenta dos columnas: a la izquierda, un formulario de búsqueda por carnet con un botón Buscar; al encontrar el estudiante, se muestran sus datos en una tarjeta y, si está activo, aparecen dos botones: Registrar Entrada (verde) y Registrar Salida (estilo glassmorphic con hover ámbar)."),
    p("A la derecha se muestra una tabla con los registros manuales del día actual, incluyendo carnet, tipo (con badge), hora y método (QR o MANUAL). Un botón Recargar permite actualizar la lista. Esta vista complementa al lector QR y garantiza que el sistema siga siendo operativo aun cuando fallen los códigos QR."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter6() {
  return [
    h1("CAPÍTULO 6. FLUJOS DE USUARIO"),
    p("Este capítulo describe los principales flujos de interacción que los usuarios (administradores y guardias) pueden realizar dentro del sistema. Cada flujo se detalla paso a paso, indicando las validaciones, decisiones y resultados esperados."),

    h2("6.1 Flujo de Autenticación"),
    p("El flujo de autenticación es el punto de entrada común a todos los usuarios y se ejecuta según el siguiente procedimiento:"),
    bullet("1. El usuario accede a la URL principal del sistema. Si no existe un token JWT válido en localStorage, se muestra la vista de Login."),
    bullet("2. El usuario ingresa su nombre de usuario y contraseña en el formulario y presiona el botón Ingresar."),
    bullet("3. El frontend envía una petición POST /api/auth con las credenciales."),
    bullet("4. El backend valida que el usuario exista, esté activo y que la contraseña coincida con el hash almacenado (bcrypt.compare)."),
    bullet("5. Si las credenciales son válidas, el backend firma un JWT con payload {id, username, rol, nombre_completo} y validez de 24 horas, y lo devuelve junto con los datos del usuario (sin contraseña)."),
    bullet("6. El frontend almacena el token en localStorage bajo la clave 'token', decodifica el payload y actualiza el contexto de autenticación."),
    bullet("7. Según el rol del usuario, el sistema redirige automáticamente: admin → Dashboard, guardia → Lector QR."),
    bullet("8. En cada petición posterior, el cliente adjunta el token en la cabecera Authorization: Bearer <token>. Si el backend responde 401 o 403, el frontend cierra la sesión y redirige al login."),

    h2("6.2 Flujos del Rol Administrador"),

    h3("6.2.1 Gestión de Estudiantes (CRUD)"),
    p("El administrador puede crear, consultar, actualizar y eliminar estudiantes. El flujo de creación es:"),
    bullet("1. Navegar a la vista Estudiantes desde el sidebar."),
    bullet("2. Presionar el botón Nuevo Estudiante."),
    bullet("3. Completar el formulario: carnet (formato EST-YYYY-NNNN, validado por regex), nombre, apellido, carrera (selector), correo (validado como email), teléfono (opcional), estado (activo/inactivo/suspendido)."),
    bullet("4. Al perder el foco el campo carnet, el frontend verifica unicidad consultando GET /api/estudiantes/carnet/:carnet."),
    bullet("5. Al guardar, se envía POST /api/estudiantes. El backend valida el formato del carnet, verifica unicidad en base de datos, crea el registro con qr_generado=true y devuelve el estudiante creado."),
    bullet("6. La tabla se actualiza automáticamente mostrando el nuevo estudiante."),

    p("La edición se realiza mediante el botón Editar de cada fila, que abre el mismo modal con los datos cargados (el campo carnet se deshabilita por ser inmutable). La eliminación solicita confirmación y, al aceptar, ejecuta DELETE /api/estudiantes/:id, lo cual elimina también en cascada todas las asistencias asociadas."),

    h3("6.2.2 Generación y Descarga de Códigos QR"),
    p("Desde la tabla de estudiantes, el botón Ver QR abre un modal con la credencial del estudiante y el código QR generado. El flujo es:"),
    bullet("1. Presionar Ver QR en la fila del estudiante deseado."),
    bullet("2. El frontend envía POST /api/qr/generar con el carnet."),
    bullet("3. El backend genera el QR con payload JSON {\"carnet\": \"EST-2026-XXXX\"} y devuelve un data URL PNG de 300×300."),
    bullet("4. El frontend muestra la credencial con el QR incrustado en el atributo src de un img."),
    bullet("5. El botón Descargar QR crea un enlace temporal con el data URL y dispara la descarga como QR_EST-2026-XXXX.png."),
    bullet("6. El botón Imprimir Carnet abre una nueva ventana con HTML inline que replica la credencial en formato imprimible y dispara window.print() automáticamente."),
    bullet("7. El botón Abrir Generador QR navega a la vista dedicada Generador QR con el carnet como parámetro."),

    h3("6.2.3 Consulta del Dashboard"),
    p("Al acceder al Dashboard, el frontend ejecuta automáticamente GET /api/estudiantes?stats=dashboard, que devuelve un objeto consolidado con todas las métricas: total de estudiantes activos, presentes y ausentes de hoy, porcentaje de asistencia, distribución por carrera, asistencia semanal de los últimos 7 días y últimos 10 registros exitosos. Esta información se renderiza en las cuatro tarjetas KPI, los dos gráficos (bar y doughnut) y la tabla de registros recientes. El botón Actualizar en la esquina superior derecha permite refrescar los datos sin recargar la página."),

    h3("6.2.4 Generación de Reportes"),
    p("El administrador puede generar dos tipos de reportes:"),
    p("Reporte General: en la pestaña Historial General, se aplican filtros opcionales por fecha inicio, fecha fin, carrera y tipo (entrada/salida). Al presionar Consultar, se ejecuta GET /api/asistencias/reportes/general con los parámetros como query string. La tabla muestra los resultados paginados visualmente. El botón Exportar CSV genera un archivo con comillas dobles escapadas y separadores de línea CRLF, descargándolo como reporte_asistencia_general.csv."),
    p("Reporte de Porcentajes: en la pestaña Porcentaje por Estudiante, se ejecuta GET /api/reportes/porcentajes (requiere rol admin). Se muestra cada estudiante con su número de asistencias, días totales de clase y porcentaje, acompañado de una barra de progreso coloreada. El CSV se descarga como reporte_porcentaje_asistencia.csv."),

    h2("6.3 Flujos del Rol Guardia"),

    h3("6.3.1 Escaneo de Código QR"),
    p("Este es el flujo principal del guardia y el corazón operativo del sistema:"),
    bullet("1. El guardia accede a la vista Lector QR (redirección automática tras login)."),
    bullet("2. El navegador solicita permiso de cámara. Al aceptar, se inicializa Html5QrcodeScanner con fps=10 y área de escaneo de 230×230 píxeles."),
    bullet("3. El guardia apunta la cámara hacia el código QR del estudiante. La librería decodifica el QR y dispara el callback onSuccess con el texto decodificado."),
    bullet("4. El frontend intenta parsear el texto como JSON {\"carnet\": \"EST-...\"}; si falla, verifica si el texto coincide con el regex EST-\\d{4}-\\d{4}. Si ninguno funciona, muestra error de formato inválido."),
    bullet("5. Se activa un enfriamiento de 2 segundos (cooldown) para evitar duplicados por lecturas múltiples del mismo QR."),
    bullet("6. Se envía POST /api/asistencias/registrar con {carnet, metodo: 'qr'} (sin tipo, para que el backend auto-detecte)."),
    bullet("7. El backend busca el estudiante, valida que esté activo, determina automáticamente el tipo (entrada/salida según el último registro del día), crea la asistencia y devuelve el registro con datos del estudiante."),
    bullet("8. El frontend reproduce un pitido de confirmación (Web Audio API, 800 Hz, 150 ms) y muestra el panel verde con los datos del registro."),
    bullet("9. Si el registro fue de entrada, aparece un botón Registrar Salida Manualmente para casos en que el estudiante sale antes de tiempo."),
    bullet("10. Si el estudiante no existe (404) o no está activo (403), se muestra el panel rojo con el mensaje de error. Si el estudiante existe pero está suspendido/inactivo, se muestran adicionalmente sus datos para referencia del guardia."),

    h3("6.3.2 Registro Manual de Asistencia"),
    p("Como alternativa al escaneo de QR, el guardia puede registrar asistencias manualmente ingresando el carnet del estudiante:"),
    bullet("1. Navegar a Registro Rápido desde el sidebar."),
    bullet("2. Ingresar el carnet (con autocompletado a mayúsculas) en el campo de búsqueda y presionar Enter o hacer clic en Buscar."),
    bullet("3. El frontend ejecuta GET /api/estudiantes/carnet/:carnet. Si no existe, muestra error. Si existe pero no está activo, muestra los datos del estudiante con un mensaje explicativo."),
    bullet("4. Si el estudiante está activo, se muestran sus datos y dos botones: Registrar Entrada y Registrar Salida."),
    bullet("5. Al presionar un botón, se envía POST /api/asistencias/registrar con {carnet, tipo, metodo: 'manual'}."),
    bullet("6. El backend registra la asistencia y devuelve el registro. El frontend muestra un mensaje de éxito, limpia el formulario y actualiza la tabla de registros del día."),
    bullet("7. La tabla lateral Registros Manuales de Hoy muestra todos los registros del día actual con su método (QR o MANUAL), permitiendo al guardia verificar la actividad reciente."),

    h2("6.4 Flujo de Cierre de Sesión"),
    p("Cualquier usuario puede cerrar sesión presionando el botón Salir en la cabecera. Esto elimina el token del localStorage, limpia el contexto de autenticación y redirige a la vista de Login. Las peticiones posteriores sin token serán rechazadas con 401 por el backend."),

    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function chapter7() {
  return [
    h1("CAPÍTULO 7. CONCLUSIONES"),

    h2("7.1 Resumen de lo Conseguido"),
    p("El proyecto ha culminado con la implementación completa de un sistema web funcional para el control de asistencia estudiantil mediante códigos QR. Se han desarrollado las siete vistas planificadas (Login, Dashboard, Estudiantes, Generador QR, Reportes, Lector QR y Registro Rápido), los quince endpoints de la API RESTful, el modelo de datos con tres entidades relacionadas, y un sistema de autenticación basado en JWT con dos roles diferenciados (administrador y guardia). El sistema cumple con todos los objetivos específicos planteados en el capítulo introductorio y se encuentra plenamente operativo para su despliegue en un entorno de producción de baja concurrencia."),
    p("La verificación funcional realizada con Agent Browser confirma que los flujos críticos operan correctamente: el login discrimina por rol, el dashboard carga las métricas y gráficos, el CRUD de estudiantes persiste los datos, los códigos QR se generan y muestran correctamente, los reportes se filtran y exportan en CSV, y el lector QR se inicializa con la cámara del dispositivo. Tanto el lint como el servidor de desarrollo reportan cero errores tras la verificación."),

    h2("7.2 Aprendizajes Técnicos"),
    p("Durante el desarrollo se consolidaron conocimientos en varias áreas clave. En el ámbito del frontend, se profundizó en el uso del App Router de Next.js 16, la gestión de estado con Context API y Zustand, y la integración de librerías multimedia como html5-qrcode que requieren acceso a APIs del navegador (getUserMedia, Web Audio). En el backend, se aplicaron patrones modernos de Route Handlers, validación con TypeScript y ORM con Prisma, apreciando las ventajas del tipado estático en el ciclo de desarrollo."),
    p("En el área de seguridad, se implementó autenticación JWT con hash bcrypt, comprendiendo la importancia de separar la lógica de autorización (requireAuth, requireRole) en funciones reutilizables. También se valoró el principio de defense-in-depth: el frontend oculta opciones según el rol, pero el backend valida nuevamente cada petición, evitando bypass mediante manipulación del cliente."),

    h2("7.3 Mejoras Futuras"),
    p("Como líneas de evolución futura del sistema, se identifican las siguientes oportunidades:"),
    bullet("Migración a MySQL o PostgreSQL para entornos de producción con alta concurrencia, manteniendo el esquema Prisma sin cambios mayores."),
    bullet("Desarrollo de una aplicación móvil nativa (React Native o Flutter) para el rol guardia, aprovechando la cámara del smartphone con mejor rendimiento que el navegador."),
    bullet("Integración con el sistema de gestión educativo (SIGE) de la universidad para sincronizar automáticamente el listado de estudiantes y carreras."),
    bullet("Implementación de notificaciones push y correos electrónicos automatizados para alertar a estudiantes con patrones crónicos de ausentismo."),
    bullet("Módulo de administración de usuarios con gestión granular de permisos, permitiendo crear usuarios con roles personalizados más allá de admin/guardia."),
    bullet("Exportación de reportes en formato PDF además de CSV, con plantillas personalizables por institución."),
    bullet("Modo offline para el lector QR, con sincronización diferida cuando se recupere la conectividad."),

    h2("7.4 Reflexión Final"),
    p("El desarrollo de este proyecto ha representado una oportunidad valiosa para aplicar de manera integrada los conocimientos adquiridos a lo largo de la carrera de Ingeniería en Sistemas. La elección de un stack tecnológico moderno (Next.js, React, TypeScript, Prisma) ha permitido trabajar con las mejores prácticas de la industria, mientras que la complejidad funcional del sistema (autenticación, CRUD, multimedia, reportes, roles) ha exigido un diseño arquitectónico cuidado y una disciplina de desarrollo rigurosa."),
    p("El sistema resultante no solo cumple con los requisitos funcionales planteados, sino que incorpora características de calidad transversales: diseño visual profesional, manejo de errores robusto, validaciones en múltiples capas, y código mantenible con tipado estático. Se espera que esta implementación sirva como base sólida para futuras extensiones y como referencia técnica para proyectos similares dentro de la institución."),
  ];
}

// ────────────────────────────────────────────────────────────
// 8. ENSAMBLAJE DEL DOCUMENTO
// ────────────────────────────────────────────────────────────

const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417, header: 850, footer: 992 };
const pgSize = { width: 11906, height: 16838 };

function pageNumFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { line: 240 },
      children: [new TextRun({
        children: [PageNumber.CURRENT],
        size: 20, color: P.secondary, font: FONT.body,
      })],
    })],
  });
}

const doc = new Document({
  creator: "Franco",
  title: "Sistema de Control de Asistencia Estudiantil mediante Códigos QR",
  description: "Bosquejo del proyecto de modalidad de graduación",
  styles: {
    default: {
      document: {
        run: { font: FONT.body, size: 24, color: P.body },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT.heading, size: 32, bold: true, color: P.primary },
        paragraph: { spacing: { before: 480, after: 240, line: 360 }, alignment: AlignmentType.CENTER },
      },
      heading2: {
        run: { font: FONT.heading, size: 28, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 180, line: 312 } },
      },
      heading3: {
        run: { font: FONT.heading, size: 26, bold: true, color: P.primary },
        paragraph: { spacing: { before: 240, after: 120, line: 312 } },
      },
    },
  },
  numbering: {
    config: [{
      reference: "bullets",
      levels: [{
        level: 0,
        format: LevelFormat.BULLET,
        text: "•",
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } },
      }],
    }],
  },
  sections: [
    // Sección 1: Portada (sin numeración, sin footer)
    {
      properties: {
        page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } },
      },
      children: buildCover(),
    },
    // Sección 2: Front matter (TOC) — numeración romana
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
        },
      },
      footers: { default: pageNumFooter() },
      children: buildTOC(),
    },
    // Sección 3: Cuerpo — numeración arábiga reiniciada
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: pgSize, margin: pgMargin,
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      footers: { default: pageNumFooter() },
      children: [
        ...chapter1(),
        ...chapter2(),
        ...chapter3(),
        ...chapter4(),
        ...chapter5(),
        ...chapter6(),
        ...chapter7(),
      ],
    },
  ],
});

// ────────────────────────────────────────────────────────────
// 9. GENERAR ARCHIVO
// ────────────────────────────────────────────────────────────
const outputPath = "/home/z/my-project/download/Bosquejo_Proyecto_Asistencia_QR.docx";

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(outputPath, buf);
  console.log("✅ Documento generado:", outputPath);
  console.log("   Tamaño:", (buf.length / 1024).toFixed(1), "KB");
}).catch((err) => {
  console.error("❌ Error generando documento:", err);
  process.exit(1);
});
