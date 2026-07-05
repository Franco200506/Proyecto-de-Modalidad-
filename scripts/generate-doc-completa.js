// ============================================================
// Documentación Técnica Completa del Proyecto
// Sistema de Control de Asistencia Estudiantil QR
// ============================================================
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, ShadingType, WidthType,
  TableLayoutType, Header, Footer, PageNumber, PageBreak,
  TableOfContents, LevelFormat, SectionType, NumberFormat,
} = require("docx");
const fs = require("fs");

const P = {
  primary: "000000", body: "000000", secondary: "333333",
  accent: "009DD5", surface: "F5F7FA",
};
const FONT = { heading: { eastAsia: "SimHei", ascii: "Times New Roman" }, body: { eastAsia: "SimSun", ascii: "Times New Roman" }, mono: { eastAsia: "SimSun", ascii: "Courier New" } };
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { ...noBorders, insideHorizontal: NB, insideVertical: NB };
const tableBorders = {
  top: { style: BorderStyle.SINGLE, size: 6, color: P.accent },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent },
  left: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" },
};

function h1(t) { return new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER, spacing: { before: 480, after: 240, line: 360, lineRule: "atLeast" }, children: [new TextRun({ text: t, bold: true, size: 32, color: P.primary, font: FONT.heading })] }); }
function h2(t) { return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 360, after: 180, line: 312 }, children: [new TextRun({ text: t, bold: true, size: 28, color: P.primary, font: FONT.heading })] }); }
function h3(t) { return new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 240, after: 120, line: 312 }, children: [new TextRun({ text: t, bold: true, size: 26, color: P.primary, font: FONT.heading })] }); }
function p(t) { return new Paragraph({ alignment: AlignmentType.JUSTIFIED, indent: { firstLine: 480 }, spacing: { line: 312, after: 120 }, children: [new TextRun({ text: t, size: 24, color: P.body, font: FONT.body })] }); }
function pNI(t) { return new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { line: 312, after: 120 }, children: [new TextRun({ text: t, size: 24, color: P.body, font: FONT.body })] }); }
function b(t) { return new Paragraph({ bullet: { level: 0 }, spacing: { line: 312, after: 80 }, indent: { left: 720 }, children: [new TextRun({ text: t, size: 24, color: P.body, font: FONT.body })] }); }
function code(t) { return new Paragraph({ spacing: { line: 280, before: 120, after: 120 }, indent: { left: 360, right: 360 }, shading: { type: ShadingType.CLEAR, fill: P.surface }, children: t.split("\n").flatMap((l, i, a) => { const r = [new TextRun({ text: l, size: 20, color: P.body, font: FONT.mono })]; if (i < a.length - 1) r.push(new TextRun({ break: 1 })); return r; }) }); }
function cap(t) { return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80, after: 240 }, children: [new TextRun({ text: t, size: 20, italics: true, color: P.secondary, font: FONT.body })] }); }
function tc(v, o = {}) { return new TableCell({ margins: { top: 100, bottom: 100, left: 120, right: 120 }, verticalAlign: "center", shading: o.bg ? { type: ShadingType.CLEAR, fill: o.bg } : undefined, children: [new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { line: 280 }, children: [new TextRun({ text: String(v), bold: o.bold, size: o.size || 22, color: o.color || P.body, font: o.font || FONT.body })] })] }); }
function thRow(hs, ws) { return new TableRow({ tableHeader: true, cantSplit: true, children: hs.map((h, i) => tc(h, { bold: true, bg: P.accent, color: "FFFFFF", align: AlignmentType.CENTER, width: ws ? ws[i] : null, font: FONT.heading })) }); }
function tdRow(cs, ws, o = {}) { return new TableRow({ cantSplit: true, children: cs.map((c, i) => tc(c, { width: ws ? ws[i] : null, font: i === (o.mono ?? -1) ? FONT.mono : FONT.body })) }); }
function tbl(hs, rs, ws, o) { return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED, borders: tableBorders, rows: [thRow(hs, ws), ...rs.map(r => tdRow(r, ws, o))] }); }

// === PORTADA ===
function buildCover() {
  const children = [];
  children.push(new Paragraph({ spacing: { before: 2400 } }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200, line: 480 }, children: [new TextRun({ text: "UNIVERSIDAD NACIONAL", size: 36, bold: true, color: P.primary, font: FONT.heading, characterSpacing: 40 })] }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "MULTIDISCIPLINARIA", size: 28, bold: true, color: P.primary, font: FONT.heading })] }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: "RICARDO MORALES AVILÉS", size: 24, color: P.secondary, font: FONT.body })] }));
  children.push(new Paragraph({ spacing: { after: 360 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 } }, children: [new TextRun({ text: "", size: 2 })] }));
  children.push(new Paragraph({ spacing: { before: 1200 } }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200, line: 720 }, children: [new TextRun({ text: "Documentación Técnica", size: 52, bold: true, color: P.primary, font: FONT.heading })] }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400, line: 720 }, children: [new TextRun({ text: "Sistema de Control de Asistencia", size: 44, bold: true, color: P.primary, font: FONT.heading })] }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "Estudiantil mediante Códigos QR", size: 28, italics: true, color: P.secondary, font: FONT.body })] }));
  children.push(new Paragraph({ spacing: { before: 400, after: 1200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: P.accent, space: 1 } }, children: [new TextRun({ text: "", size: 2 })] }));
  const meta = [["Autor:", "Franco"], ["Carrera:", "Ingeniería en Sistemas"], ["Documento:", "Manual Técnico de Estudio"], ["Periodo:", "Enero – Junio 2026"]];
  children.push(new Table({ width: { size: 65, type: WidthType.PERCENTAGE }, alignment: AlignmentType.CENTER, layout: TableLayoutType.FIXED, borders: allNoBorders, rows: meta.map(([l, v]) => new TableRow({ cantSplit: true, children: [new TableCell({ width: { size: 30, type: WidthType.PERCENTAGE }, borders: noBorders, margins: { top: 80, bottom: 80, left: 0, right: 0 }, children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { line: 360 }, children: [new TextRun({ text: l, size: 24, bold: true, color: P.primary, font: FONT.body })] })] }), new TableCell({ width: { size: 70, type: WidthType.PERCENTAGE }, borders: { top: NB, left: NB, right: NB, bottom: { style: BorderStyle.SINGLE, size: 4, color: P.primary } }, margins: { top: 80, bottom: 80, left: 80, right: 0 }, children: [new Paragraph({ alignment: AlignmentType.LEFT, spacing: { line: 360 }, children: [new TextRun({ text: v, size: 24, color: P.body, font: FONT.body })] })] })] })) }));
  children.push(new Paragraph({ spacing: { before: 1600 } }));
  children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 320 }, children: [new TextRun({ text: "2026", size: 24, color: P.secondary, font: FONT.body })] }));
  return [new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED, borders: allNoBorders, rows: [new TableRow({ height: { value: 16838, rule: "exact" }, cantSplit: true, children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: "FFFFFF" }, borders: noBorders, verticalAlign: "top", margins: { left: 1701, right: 1701 }, children })] })] })];
}

// === TOC ===
function buildTOC() {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 480, after: 480, line: 480 }, children: [new TextRun({ text: "ÍNDICE", bold: true, size: 40, color: P.primary, font: FONT.heading, characterSpacing: 80 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 480 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 4 } }, children: [new TextRun({ text: "", size: 2 })] }),
    new TableOfContents("Tabla de Contenidos", { hyperlink: true, headingStyleRange: "1-3" }),
    new Paragraph({ spacing: { before: 360 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Nota: Haga clic derecho sobre el índice y seleccione \"Actualizar campos\" para refrescar los números de página.", italics: true, size: 18, color: "888888", font: FONT.body })] }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

// === CAPÍTULOS ===
function ch1() {
  return [
    h1("CAPÍTULO 1. RESUMEN DEL PROYECTO"),
    h2("1.1 ¿Qué es el Sistema?"),
    p("El Sistema de Control de Asistencia Estudiantil mediante Códigos QR es una aplicación web full-stack diseñada para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. El sistema permite registrar de forma automatizada la entrada y salida de estudiantes al campus universitario mediante el escaneo de códigos QR personalizados, eliminando el control manual tradicional que consumía tiempo de clase y era propenso al fraude."),
    h2("1.2 Problema que Resuelve"),
    p("El control de asistencia manual mediante hojas firmadas presenta múltiples deficiencias: consume entre cinco y diez minutos de cada sesión, permite la suplantación de identidad, dificulta la consolidación estadística y retrasa la detección de patrones de ausentismo. Este sistema digitaliza completamente el proceso con identificación inequívoca mediante QR, registro en tiempo real, reportes exportables y gestión centralizada."),
    h2("1.3 Objetivos"),
    h3("1.3.1 Objetivo General"),
    p("Desarrollar un sistema web de control de asistencia estudiantil basado en códigos QR que permita el registro automatizado de entradas y salidas, la generación de reportes estadísticos y la gestión centralizada de estudiantes."),
    h3("1.3.2 Objetivos Específicos"),
    b("Implementar autenticación con roles diferenciados (administrador y guardia) usando JWT."),
    b("Desarrollar un CRUD completo para gestión de estudiantes con generación de códigos QR."),
    b("Construir un lector de QR en tiempo real con cámara web y confirmación previa."),
    b("Diseñar un panel de control con KPIs interactivos y gráficos de asistencia."),
    b("Implementar 6 plantillas de credenciales estudiantiles imprimibles, incluyendo diseño personalizado subible."),
    b("Crear un módulo de reportes con exportación a Word (.docx) y Excel (.xlsx)."),
    b("Gestionar usuarios guardias con CRUD completo y exportación de reportes de personal."),
    h2("1.4 Alcance"),
    p("El sistema cubre: autenticación de usuarios, gestión CRUD de estudiantes, generación y escaneo de QR, 6 plantillas de credenciales, panel de control interactivo, reportes exportables en Word y Excel, gestión de guardias, y registro manual de asistencia. Las limitaciones incluyen: no tiene aplicación móvil nativa, usa SQLite (adecuado para concurrencia media), y no incluye notificaciones push."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch2() {
  return [
    h1("CAPÍTULO 2. STACK TECNOLÓGICO"),
    p("El proyecto utiliza tecnologías modernas de desarrollo web full-stack, cada una seleccionada por su madurez, rendimiento y alineación con las mejores prácticas industriales actuales."),
    h2("2.1 Framework Principal"),
    h3("Next.js 16 con App Router"),
    p("Framework full-stack construido sobre React que gestiona el enrutamiento, los endpoints de la API (Route Handlers), el renderizado de la interfaz y los archivos estáticos. Se usa el App Router con componentes de servidor y cliente diferenciados mediante la directiva 'use client'."),
    h3("React 19"),
    p("Librería de interfaz declarativa. Se utilizan hooks (useState, useEffect, useCallback, useContext, useRef) para estado, efectos y referencias. La versión 19 introduce mejoras en el compilador de React."),
    h3("TypeScript 5"),
    p("Superconjunto tipado de JavaScript que añade verificación estática en compilación. Define los modelos de datos (Estudiante, Asistencia, Usuario, JwtPayload), los contratos de funciones y los parámetros de componentes."),
    h2("2.2 Capa de Presentación"),
    p("Tailwind CSS 4 para estilos utilitarios. shadcn/ui para componentes reutilizables. Lucide React para iconografía SVG. Recharts para gráficos de barras y circulares en el dashboard."),
    h2("2.3 Capa de Datos"),
    p("Prisma ORM 6 con SQLite como motor de base de datos embebido. El esquema define tres modelos (Usuario, Estudiante, Asistencia) con relaciones y eliminación en cascada. El cliente Prisma se instancia en src/lib/db.ts con patrón singleton."),
    h2("2.4 Seguridad"),
    p("JSON Web Tokens (jsonwebtoken 9) para autenticación con validez de 24 horas. bcryptjs 3 para hash de contraseñas con 10 rondas. Los middlewares requireAuth y requireRole validan cada petición a la API."),
    h2("2.5 Librerías Especializadas"),
    p("qrcode 1.5 para generación de códigos QR. html5-qrcode 2.3 para escaneo con cámara. Zustand 5 para navegación SPA. exceljs 4.4 para exportación Excel con plantillas. docx 9.7 para generación de documentos Word. Web Audio API para pitidos de confirmación."),
    tbl(
      ["Tecnología", "Versión", "Rol"],
      [
        ["Next.js", "16.1", "Framework full-stack"],
        ["React", "19.0", "Construcción de UI"],
        ["TypeScript", "5.x", "Tipado estático"],
        ["Tailwind CSS", "4.x", "Estilos utilitarios"],
        ["Prisma ORM", "6.11", "ORM con SQLite"],
        ["jsonwebtoken", "9.0", "Autenticación JWT"],
        ["bcryptjs", "3.0", "Hash de contraseñas"],
        ["qrcode", "1.5", "Generación de QR"],
        ["html5-qrcode", "2.3", "Escaneo de QR"],
        ["Recharts", "2.15", "Gráficos del dashboard"],
        ["Zustand", "5.0", "Estado de navegación"],
        ["exceljs", "4.4", "Exportación Excel"],
        ["docx", "9.7", "Exportación Word"],
      ],
      [25, 15, 60],
    ),
    cap("Tabla 2.1. Stack tecnológico completo"),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch3() {
  return [
    h1("CAPÍTULO 3. ARQUITECTURA DEL SISTEMA"),
    h2("3.1 Arquitectura General"),
    p("El sistema sigue una arquitectura monolítica full-stack en una sola aplicación Next.js. El frontend y el backend coexisten en el mismo proyecto, comunicándose mediante API Routes internas. La navegación del frontend se gestiona con Zustand (SPA de ruta única) debido a la restricción del sandbox de desarrollo."),
    h2("3.2 Frontend (App Router)"),
    p("El frontend usa App Router con una sola ruta HTML ('/') que renderiza diferentes vistas según el estado de navegación de Zustand. El componente AppShell en page.tsx actúa como orquestador: gestiona autenticación, redirección por rol, guards de acceso y renderizado condicional de vistas."),
    h2("3.3 Backend (API Routes)"),
    p("Los endpoints están organizados por recurso en /src/app/api/. Cada archivo route.ts exporta funciones HTTP (GET, POST, PUT, DELETE). Todas las rutas protegidas usan los middlewares requireAuth o requireRole para validar el JWT y los permisos."),
    h2("3.4 Flujo de Autenticación"),
    p("1. El usuario envía credenciales (POST /api/auth). 2. El backend valida con bcrypt y firma un JWT con payload {id, username, rol, nombre_completo}. 3. El frontend almacena el token en localStorage. 4. Cada petición posterior incluye el token en la cabecera Authorization: Bearer. 5. El AuthContext lee el token al montar y establece el estado de usuario."),
    h2("3.5 Estructura de Carpetas"),
    code("src/\n  app/\n    api/          → Endpoints REST\n      auth/         → Login y perfil\n      estudiantes/   → CRUD + dashboard\n      asistencias/   → Registro y reportes\n      reportes/      → Porcentajes, Word, Excel\n      qr/            → Generación de QR\n      usuarios/      → CRUD de guardias\n    globals.css     → Estilos globales\n    layout.tsx      → Layout raíz\n    page.tsx        → AppShell (orquestador)\n  components/\n    layout/         → Sidebar, Header, Footer\n    feature/        → CredentialCardV2, StudentFormFields\n    ui/             → Componentes shadcn/ui\n  context/\n    AuthContext.tsx → Estado de autenticación\n  lib/\n    auth.ts         → JWT, bcrypt, middlewares\n    api-client.ts   → Fetch wrapper con token\n    db.ts           → Cliente Prisma singleton\n    nav.ts          → Store de Zustand\n    types.ts        → Tipos TypeScript\n    export-xlsx.ts  → Módulo de exportación Excel\n  views/\n    LoginView, DashboardView, EstudiantesView,\n    BuscadorQrView, GeneradorQrView, ReportesView,\n    LectorQrView, AsistenciaRapidaView, UsuariosView"),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch4() {
  return [
    h1("CAPÍTULO 4. MODELO DE DATOS"),
    h2("4.1 Entidad: Usuario"),
    p("Almacena las credenciales y datos del personal autorizado. Roles: admin (acceso total) y guardia (acceso al portón)."),
    tbl(["Campo", "Tipo", "Restricciones", "Descripción"], [
      ["id", "Int", "PK, auto-increment", "Identificador único"],
      ["username", "String", "UNIQUE, NOT NULL", "Nombre de usuario"],
      ["password", "String", "NOT NULL", "Hash bcrypt (10 rondas)"],
      ["nombre_completo", "String", "NOT NULL", "Nombre para mostrar"],
      ["rol", "String", "admin | guardia", "Rol de acceso"],
      ["estado", "String", "activo | inactivo", "Estado del usuario"],
      ["created_at", "DateTime", "DEFAULT now()", "Fecha de creación"],
    ], [18, 15, 27, 40]),
    cap("Tabla 4.1. Campos de Usuario"),
    h2("4.2 Entidad: Estudiante"),
    p("Representa a cada alumno. El carnet acepta cualquier formato (con/sin barra, letras, números). Soporta foto, color de tarjeta, plantilla de credencial y diseño personalizado."),
    tbl(["Campo", "Tipo", "Descripción"], [
      ["id", "Int PK", "Identificador interno"],
      ["carnet", "String UNIQUE", "Cualquier formato"],
      ["nombre", "String", "Nombre del estudiante"],
      ["apellido", "String", "Apellido"],
      ["carrera", "String", "Carrera universitaria"],
      ["universidad", "String", "Default: UNAH Ricardo Morales Avilés"],
      ["correo", "String", "Correo institucional"],
      ["telefono", "String?", "Opcional"],
      ["foto", "String?", "base64 data URL de la foto"],
      ["color_tarjeta", "String", "8 colores disponibles"],
      ["template", "String", "6 plantillas: minimalista, zona-verde, clasico, moderno, corporativo, personalizado"],
      ["custom_template_image", "String?", "base64 del diseño personalizado"],
      ["custom_qr_position", "String", "Posición del QR: top-left, top-right, bottom-left, bottom-right, center"],
      ["estado", "String", "activo | inactivo | suspendido"],
    ], [22, 18, 60]),
    cap("Tabla 4.2. Campos de Estudiante"),
    h2("4.3 Entidad: Asistencia"),
    p("Registra cada evento de entrada o salida. Se relaciona con Estudiante mediante FK con onDelete: Cascade."),
    tbl(["Campo", "Tipo", "Descripción"], [
      ["id", "Int PK", "Identificador único"],
      ["id_estudiante", "Int FK", "Referencia al estudiante"],
      ["carnet", "String", "Denormalizado para búsquedas rápidas"],
      ["fecha_hora", "DateTime", "Momento del registro"],
      ["tipo", "String", "entrada | salida"],
      ["metodo", "String", "qr | manual"],
      ["estado", "String", "exitoso | fallido"],
    ], [22, 18, 60]),
    cap("Tabla 4.3. Campos de Asistencia"),
    h2("4.4 Auto-detección de Entrada/Salida"),
    p("El endpoint POST /api/asistencias/registrar implementa lógica inteligente: si no se especifica el tipo, consulta el último registro exitoso del día para ese carnet. Si fue entrada, registra salida; si fue salida o no existe, registra entrada. Esto permite que el escaneo QR sea de un solo toque."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch5() {
  return [
    h1("CAPÍTULO 5. API REST — ENDPOINTS"),
    p("La API expone más de 20 endpoints organizados por recurso. Todos los endpoints protegidos requieren el JWT en la cabecera Authorization: Bearer."),
    h2("5.1 Autenticación"),
    tbl(["Método", "Ruta", "Auth", "Descripción"], [
      ["POST", "/api/auth", "No", "Login, devuelve JWT + datos del usuario"],
      ["GET", "/api/auth", "Sí", "Obtiene el perfil del usuario autenticado"],
    ], [10, 25, 10, 55]),
    h2("5.2 Estudiantes"),
    tbl(["Método", "Ruta", "Auth", "Rol", "Descripción"], [
      ["GET", "/api/estudiantes", "Sí", "Cualquiera", "Lista todos los estudiantes"],
      ["GET", "/api/estudiantes?stats=dashboard", "Sí", "Cualquiera", "Estadísticas + listas para KPIs interactivos"],
      ["GET", "/api/estudiantes?carnet=XXX", "Sí", "Cualquiera", "Busca por carnet (cualquier formato)"],
      ["GET", "/api/estudiantes/:id", "Sí", "Cualquiera", "Obtiene por ID"],
      ["POST", "/api/estudiantes", "Sí", "admin", "Crea estudiante (con foto, color, template)"],
      ["PUT", "/api/estudiantes/:id", "Sí", "admin", "Actualiza estudiante"],
      ["DELETE", "/api/estudiantes/:id", "Sí", "admin", "Elimina (cascada asistencias)"],
    ], [8, 33, 8, 14, 37]),
    h2("5.3 Asistencias"),
    tbl(["Método", "Ruta", "Auth", "Descripción"], [
      ["POST", "/api/asistencias/registrar", "Sí", "Registra entrada/salida con auto-detección"],
      ["GET", "/api/asistencias/historial/:carnet", "Sí", "Historial del estudiante (últimos 50)"],
      ["GET", "/api/asistencias/reportes/general", "Sí", "Reporte filtrado por fecha/carrera/tipo"],
    ], [10, 38, 10, 42]),
    h2("5.4 Reportes y Exportaciones"),
    tbl(["Método", "Ruta", "Auth", "Rol", "Descripción"], [
      ["GET", "/api/reportes/porcentajes", "Sí", "admin", "Porcentaje de asistencia por estudiante"],
      ["GET", "/api/reportes/historial-word", "Sí", "Cualquiera", "Historial del día en Word (.docx)"],
      ["GET", "/api/reportes/guardias-word", "Sí", "admin", "Reporte de personal en Word (.docx)"],
      ["GET", "/api/reportes/guardias-xlsx", "Sí", "admin", "Reporte de personal en Excel (.xlsx)"],
    ], [8, 33, 8, 14, 37]),
    h2("5.5 QR y Usuarios"),
    tbl(["Método", "Ruta", "Auth", "Descripción"], [
      ["POST", "/api/qr/generar", "Sí", "Genera imagen QR PNG (data URL base64)"],
      ["GET", "/api/usuarios", "Sí", "Lista usuarios (sin contraseñas)"],
      ["POST", "/api/usuarios", "Sí (admin)", "Crea usuario con bcrypt"],
      ["PUT", "/api/usuarios/:id", "Sí (admin)", "Edita usuario"],
      ["DELETE", "/api/usuarios/:id", "Sí (admin)", "Elimina usuario (no auto-eliminarse)"],
    ], [10, 25, 12, 53]),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch6() {
  return [
    h1("CAPÍTULO 6. SISTEMA DE AUTENTICACIÓN"),
    h2("6.1 Flujo Completo de JWT"),
    p("El sistema usa JSON Web Tokens para autenticación stateless. El flujo es: 1) El usuario envía credenciales (username, password) vía POST /api/auth. 2) El backend busca el usuario en la BD, verifica que esté activo, y compara la contraseña con bcrypt.compare. 3) Si es válido, firma un JWT con payload {id, username, rol, nombre_completo} y expiración de 24 horas. 4) El frontend almacena el token en localStorage y lo adjunta en cada petición."),
    h2("6.2 AuthContext"),
    p("El contexto de autenticación usa un lazy initializer en useState para leer el token del localStorage al montar el componente, decodificar el payload y establecer el usuario. Esto evita el parpadeo de carga. Proporciona login(), logout() y hasRole() para que los componentes verifiquen permisos."),
    h2("6.3 Middlewares de API"),
    p("requireAuth(req): Extrae el token de la cabecera Authorization, lo verifica con jwt.verify y devuelve el payload o un error 401/403. requireRole(req, role): Llama a requireAuth y además verifica que el rol sea el requerido (admin bypasses todos los checks)."),
    h2("6.4 Guards de Frontend"),
    p("El AppShell implementa guards que verifican: si el usuario no está logueado, redirige al login; si un guardia intenta acceder a vistas de admin, lo redirige al portón; si un admin intenta acceder a vistas de guardia, lo redirige al dashboard."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch7() {
  return [
    h1("CAPÍTULO 7. VISTAS DEL SISTEMA"),
    h2("7.1 Login"),
    p("Pantalla de inicio de sesión con gradiente azul-verde, logo de la universidad, campos de usuario y contraseña con iconos, validación y redirección automática según rol."),
    h2("7.2 Dashboard (Admin)"),
    p("Panel de control con 4 KPIs interactivos que despliegan listas al hover: Total Estudiantes (lista completa), Presentes Hoy (quienes registraron entrada), Ausentes Hoy (quienes no), Tasa de Asistencia (desglose por carrera con barras de progreso). Incluye gráficos de barras (asistencia semanal) y circular (distribución por carrera) con Recharts, más tabla de últimos 10 registros."),
    h2("7.3 Gestión de Estudiantes"),
    p("CRUD completo con filtros (búsqueda, carrera, estado), tabla con acciones (Ver QR, Editar, Eliminar), modal de creación/edición con campos: carnet, nombre, apellido, carrera, universidad, correo, teléfono, estado, foto (PhotoUploader), color (ColorPicker con 8 opciones), plantilla (TemplatePicker con 6 opciones), y si elige Diseño Propio: CustomTemplateUploader + QrPositionSelector."),
    h2("7.4 Generar QR por Carnet"),
    p("Vista donde se ingresa cualquier carnet. Si el estudiante existe, muestra la credencial con QR. Si no existe, abre modal de creación automática. Soporta descarga PNG e impresión."),
    h2("7.5 Reportes (Admin)"),
    p("Dos pestañas: Historial General (con filtros de fecha, carrera, tipo; exportable a Excel) y Porcentaje por Estudiante (con barras de progreso coloreadas; exportable a Excel)."),
    h2("7.6 Portón Principal — Lector QR (Guardia)"),
    p("Vista principal del guardia con: escáner html5-qrcode, flujo de confirmación de 2 pasos (consulta estudiante → panel de confirmación → registro), beep con Web Audio API, cooldown anti-duplicados, estadísticas del día (entradas, salidas, total), historial en tiempo real con búsqueda, y botones de exportación a Excel y Word."),
    h2("7.7 Registro Rápido (Guardia)"),
    p("Registro manual de asistencia para casos sin QR. Búsqueda por carnet, muestra datos del estudiante, botones de entrada/salida, tabla de registros del día."),
    h2("7.8 Gestión de Guardias (Admin)"),
    p("CRUD completo de usuarios (guardias y administradores) con: tabla de usuarios, filtros por rol, estadísticas (total, guardias, admins, activos), modal de creación/edición (username, nombre, rol, estado, contraseña), y botones de exportación a Word y Excel."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch8() {
  return [
    h1("CAPÍTULO 8. SISTEMA DE CREDENCIALES CON QR"),
    h2("8.1 Generación de QR"),
    p("El endpoint POST /api/qr/generar recibe {carnet} y devuelve un data URL PNG de 300x300px con el QR codificando JSON {\"carnet\": \"XXX\"}. Usa la librería qrcode con nivel de corrección H y colores azul oscuro sobre blanco."),
    h2("8.2 Las 6 Plantillas de Carnet"),
    tbl(["Plantilla", "Descripción", "Características"], [
      ["Minimalista", "Fondo blanco, diseño limpio", "Foto cuadrada, banda verde superior"],
      ["Zona Verde", "Estilo universitario con foto circular", "Zona verde con esquina redondeada, foto circular"],
      ["Clásico", "Banda superior azul, tradicional", "Header azul, foto con borde azul, etiquetas"],
      ["Moderno", "Fondo oscuro con acentos", "Gradiente azul oscuro, banda verde lateral"],
      ["Corporativo", "Diseño dividido verde/blanco", "Lado verde con foto circular, lado blanco con datos"],
      ["Diseño Propio", "Usuario sube su imagen", "Imagen de fondo + QR superpuesto en posición seleccionable"],
    ], [18, 32, 50]),
    cap("Tabla 8.1. Plantillas de credencial disponibles"),
    h2("8.3 Componente CredentialCardV2"),
    p("Componente que recibe {estudiante, qrDataUrl} y renderiza la plantilla según estudiante.template. Usa un switch con 6 casos, cada uno con su propio función de renderizado. La función imprimirCredencialV2 genera HTML para impresión con CSS específico por plantilla, incluyendo print-color-adjust: exact y @page landscape."),
    h2("8.4 Diseño Personalizado"),
    p("Cuando se selecciona 'personalizado', aparecen dos componentes: CustomTemplateUploader (sube imagen, redimensiona a 540x340 con canvas) y QrPositionSelector (5 posiciones: superior izq/der, inferior izq/der, centro). El QR se superpone sobre la imagen del usuario."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch9() {
  return [
    h1("CAPÍTULO 9. MÓDULO DEL GUARDIA DE SEGURIDAD"),
    h2("9.1 Vista del Portón Principal"),
    p("La vista LectorQrView es la pantalla principal del guardia. Se accede con las credenciales jose.cordonero / 12345 (José Manolo Cordonero Flores). Incluye: badge 'Zona de Seguridad', título 'Portón Principal — Lector QR', 3 KPIs (Entradas, Salidas, Total), escáner con cámara, panel de resultado, historial en tiempo real, y botones de exportación."),
    h2("9.2 Flujo de Confirmación de 2 Pasos"),
    p("Para evitar registros duplicados por lecturas múltiples del mismo QR: 1) Al escanear, se consulta el estudiante (GET /api/estudiantes?carnet=XXX). 2) Se consulta el historial para predecir el tipo (entrada/salida). 3) Se muestra un panel de confirmación con todos los datos. 4) El guardia debe hacer clic en 'Confirmar Registro'. 5) Solo entonces se registra la asistencia. Mientras hay confirmación pendiente, el escáner se bloquea."),
    h2("9.3 Beep de Confirmación"),
    p("Usa la Web Audio API para emitir un pitido de 800Hz, 150ms con decay exponencial, cada vez que se registra exitosamente una asistencia. Proporciona feedback sonoro inmediato sin mirar la pantalla."),
    h2("9.4 Historial en Tiempo Real"),
    p("Tras cada registro exitoso, se recarga automáticamente el historial del día. La tabla muestra carnet, estudiante, tipo (entrada/salida con badge), método (QR/MANUAL) y hora. Incluye búsqueda y contador de registros."),
    h2("9.5 Exportación del Guardia"),
    p("Botón 'Excel' que genera un .xlsx con plantilla profesional (título, fecha, guardia responsable, estadísticas, tabla detallada, nota de generación). Botón 'Exportar Word' que genera un .docx con la misma estructura."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch10() {
  return [
    h1("CAPÍTULO 10. REPORTES Y EXPORTACIONES"),
    h2("10.1 Módulo export-xlsx.ts"),
    p("Función reutilizable exportToXLSX(options) que genera archivos Excel con plantilla profesional usando exceljs. La plantilla incluye: banda decorativa superior azul con borde verde, título (18pt), subtítulo con fecha, guardia responsable, tabla de estadísticas con valores coloreados, cabeceras de tabla azules con borde inferior verde, filas alternadas blanco/gris, celdas coloreadas según tipo/estado/porcentaje, banda inferior verde, y nota de generación automática."),
    h2("10.2 Exportación a Word"),
    p("Los endpoints /api/reportes/historial-word y /api/reportes/guardias-word generan documentos .docx usando la librería docx. Incluyen: portada con bandas decorativas, título, fecha, tablas con cabeceras azules, estadísticas resumidas, y nota de generación. Se descargan directamente como blob."),
    h2("10.3 Tipos de Reportes"),
    b("Historial General (ReportesView): Filtrable por fecha, carrera, tipo. Exportable a Excel."),
    b("Porcentaje por Estudiante (ReportesView): Con barras de progreso coloreadas. Exportable a Excel."),
    b("Historial del Día (LectorQrView): Del guardia, con estadísticas. Exportable a Excel y Word."),
    b("Reporte de Guardias (UsuariosView): Lista de personal con roles y estados. Exportable a Word y Excel."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch11() {
  return [
    h1("CAPÍTULO 11. DISEÑO VISUAL Y PALETA CORPORATIVA"),
    h2("11.1 Paleta de Colores"),
    p("El sistema usa exclusivamente la paleta corporativa de la universidad:"),
    tbl(["Color", "Pantone", "HEX", "Uso"], [
      ["Azul", "299C", "#009DD5", "Acentos, botones azules, cabeceras de tabla, links activos"],
      ["Verde", "7738C", "#5AB24B", "Botones primarios, éxito, entradas, links hover"],
      ["Gris", "424C", "#706F6F", "Texto secundario, bordes, elementos neutros"],
      ["Negro", "—", "#000000", "Todo el texto principal"],
    ], [12, 12, 15, 61]),
    cap("Tabla 11.1. Paleta corporativa"),
    h2("11.2 Logo de la Universidad"),
    p("El logo oficial de la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés se muestra en: Login (90x90px con borde), Sidebar (48x48px), y Header (40x40px). El nombre completo aparece en todas las ubicaciones."),
    h2("11.3 Elementos de Diseño"),
    p("Tarjetas con sombras de doble capa y bordes suaves. Botones con gradientes sutiles (verde: #5AB24B a #4A9F3D, azul: #009DD5 a #007BA8). Inputs con fondo gris claro y foco azul con halo. Tablas con cabeceras azul y hover azul claro. Sidebar links con hover verde translúcido y activo con gradiente azul. KPIs con efectos hover (elevación, sombra coloreada, icono agrandado, despliegue de listas)."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch12() {
  return [
    h1("CAPÍTULO 12. MEJORAS Y OPTIMIZACIONES"),
    h2("12.1 KPIs Interactivos"),
    p("Los 4 cuadros del dashboard ahora son dinámicos: al pasar el mouse se elevan, muestran sombra coloreada, agrandan el icono, y despliegan una lista scrollable con los estudiantes correspondientes (presentes, ausentes, total) o el desglose por carrera con barras de progreso."),
    h2("12.2 Confirmación Previa en Escaneo QR"),
    p("Se añadió un flujo de 2 pasos para evitar registros duplicados: el escáner consulta los datos del estudiante antes de registrar, muestra un panel de confirmación, y solo registra al hacer clic en 'Confirmar'."),
    h2("12.3 Seis Plantillas de Carnet"),
    p("Además de las 5 plantillas predefinidas, se añadió la opción de subir un diseño propio. El usuario sube una imagen que se usa como fondo del carnet, y el sistema le agrega automáticamente el QR en la posición seleccionada."),
    h2("12.4 Gestión de Guardias"),
    p("Se creó una sección completa en el admin para gestionar usuarios (guardias y administradores) con CRUD, filtros, estadísticas, y exportación a Word y Excel."),
    h2("12.5 Exportaciones con Plantillas"),
    p("Todas las exportaciones CSV se reemplazaron por XLSX con plantillas profesionales (banda decorativa, estadísticas, celdas coloreadas). Se añadieron exportaciones a Word (.docx) para el historial del guardia y el reporte de personal."),
    h2("12.6 Rediseño Visual"),
    p("Se aplicó la paleta corporativa en todo el proyecto con gradientes en botones, sombras en tarjetas, transiciones suaves, y el logo de la universidad en todas las interfaces."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch13() {
  return [
    h1("CAPÍTULO 13. CREDENCIALES DE ACCESO"),
    p("El sistema incluye dos usuarios de prueba con roles diferenciados:"),
    tbl(["Usuario", "Contraseña", "Nombre", "Rol", "Acceso"], [
      ["admin", "adminpassword", "Administrador General", "admin", "Dashboard, Estudiantes, QR, Reportes, Guardias"],
      ["jose.cordonero", "12345", "José Manolo Cordonero Flores", "guardia", "Portón Principal (Lector QR), Registro Rápido"],
    ], [18, 15, 28, 12, 27]),
    cap("Tabla 13.1. Credenciales de acceso al sistema"),
    h2("13.1 Flujo de Acceso"),
    p("1. Abrir el sistema en el navegador. 2. Ingresar usuario y contraseña. 3. El sistema redirige automáticamente: admin al Dashboard, guardia al Portón Principal. 4. Para cerrar sesión, hacer clic en 'Salir' en el header."),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

function ch14() {
  return [
    h1("CAPÍTULO 14. CONCLUSIONES Y APRENDIZAJES"),
    h2("14.1 Resumen de lo Conseguido"),
    p("El proyecto culminó con un sistema web completo y funcional para el control de asistencia estudiantil mediante QR. Se desarrollaron 9 vistas, más de 20 endpoints de API, 3 entidades de base de datos, 6 plantillas de credenciales, sistema de autenticación JWT, escáner QR con confirmación, KPIs interactivos, y exportaciones a Word y Excel con plantillas profesionales."),
    h2("14.2 Aprendizajes Técnicos"),
    b("Desarrollo full-stack con Next.js 16 App Router y TypeScript."),
    b("Diseño de API REST con middlewares de autenticación y autorización."),
    b("Manejo de base de datos con Prisma ORM y SQLite."),
    b("Autenticación con JWT y hash de contraseñas con bcrypt."),
    b("Generación y escaneo de códigos QR con qrcode y html5-qrcode."),
    b("Exportación de documentos Word y Excel con plantillas profesionales."),
    b("Diseño de UI con paleta corporativa, gradientes y efectos dinámicos."),
    b("Gestión de estado con Context API y Zustand."),
    b("Integración de Web Audio API para feedback sonoro."),
    h2("14.3 Mejoras Futuras"),
    b("Aplicación móvil nativa (React Native) para el guardia."),
    b("Migración a MySQL o PostgreSQL para producción de alta concurrencia."),
    b("Notificaciones push y correos para alertas de ausentismo."),
    b("Modo offline para el lector QR con sincronización diferida."),
    b("Integración con el sistema de gestión educativo (SIGE) de la universidad."),
    b("Reconocimiento facial como complemento al QR."),
    b("Dashboard con métricas avanzadas (horas pico, tendencias mensuales)."),
  ];
}

// === ENSAMBLAJE ===
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417, header: 850, footer: 992 };
const pgSize = { width: 11906, height: 16838 };
function pageNumFooter() { return new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 240 }, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20, color: P.secondary, font: FONT.body })] })] }); }

const doc = new Document({
  creator: "Franco",
  title: "Documentación Técnica - Sistema de Control de Asistencia QR",
  styles: { default: { document: { run: { font: FONT.body, size: 24, color: P.body }, paragraph: { spacing: { line: 312 } } }, heading1: { run: { font: FONT.heading, size: 32, bold: true, color: P.primary }, paragraph: { spacing: { before: 480, after: 240, line: 360 }, alignment: AlignmentType.CENTER } }, heading2: { run: { font: FONT.heading, size: 28, bold: true, color: P.primary }, paragraph: { spacing: { before: 360, after: 180, line: 312 } } }, heading3: { run: { font: FONT.heading, size: 26, bold: true, color: P.primary }, paragraph: { spacing: { before: 240, after: 120, line: 312 } } } } },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [
    { properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } }, children: buildCover() },
    { properties: { type: SectionType.NEXT_PAGE, page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } } }, footers: { default: pageNumFooter() }, children: buildTOC() },
    { properties: { type: SectionType.NEXT_PAGE, page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } }, footers: { default: pageNumFooter() }, children: [...ch1(), ...ch2(), ...ch3(), ...ch4(), ...ch5(), ...ch6(), ...ch7(), ...ch8(), ...ch9(), ...ch10(), ...ch11(), ...ch12(), ...ch13(), ...ch14()] },
  ],
});

const out = "/home/z/my-project/download/Documentacion_Completa_Proyecto_QR.docx";
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(out, buf); console.log("Generado:", out, (buf.length / 1024).toFixed(1), "KB"); }).catch(e => { console.error(e); process.exit(1); });
