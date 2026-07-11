/**
 * generate-docx.js — Genera el documento Word completo de documentación técnica.
 *
 * Estructura (15 secciones, ~35-45 páginas):
 *   1. Portada (R5 Academic)
 *   2. TOC (numeración romana)
 *   3. Resumen ejecutivo
 *   4-15. Cuerpo (numeración arábiga desde 1)
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  PageOrientation, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const path = require("path");

const H = require("./docx-helpers");
const {
  P, FONTS, allNoBorders,
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
  buildCover, pageFooter, buildTocSection,
} = H;

const IMGS = "/home/z/my-project/download/imgs";
const OUT = "/home/z/my-project/download/Documentacion_Sistema_Asistencia_QR.docx";

// ============================================================
// SECCIÓN 3: RESUMEN EJECUTIVO
// ============================================================
function buildResumenEjecutivo() {
  return [
    h1("Resumen Ejecutivo"),
    p("El presente documento describe de manera exhaustiva el diseño, implementación y puesta en marcha del Sistema de Control de Asistencia Estudiantil por Código QR, desarrollado para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. El sistema reemplaza el control manual de asistencia —tradicionalmente realizado mediante listas en papel o firmas— por un mecanismo automatizado basado en códigos QR, registro manual rápido y validación en tiempo real a través de WebSockets."),
    p("La plataforma fue construida sobre un stack tecnológico moderno compuesto por Next.js 16 con App Router, TypeScript para tipado estático, Prisma ORM como capa de abstracción de datos sobre SQLite, JWT para autenticación stateless, Socket.io para comunicación en tiempo real, y la librería html5-qrcode para el escaneo mediante cámara en el navegador. Esta combinación permite que el sistema funcione con una sola dependencia de base de datos ligera (SQLite) y sin necesidad de servidores adicionales más allá del propio proceso de Node.js."),
    p("Entre las funcionalidades clave destacan: (i) escaneo de credenciales estudiantiles mediante la cámara del dispositivo del guardia, (ii) panel de confirmación en dos pasos que muestra el estado del estudiante y si su llegada fue puntual o tardía, (iii) dashboard administrativo con KPIs en tiempo real, (iv) configuración de horario de entrada con tolerancia en minutos y selector AM/PM, (v) exportación a Excel y Word, (vi) credenciales estudiantiles con seis plantillas personalizables, y (vii) sistema de alertas de inasistencia automática. Durante el desarrollo se identificó y corrigió un bug crítico de zona horaria que causaba que los registros manuales se marcaran incorrectamente como puntuales; este hallazgo y su solución se documentan en el Capítulo 9."),
  ];
}

// ============================================================
// SECCIÓN 4: CAPÍTULO 1 — INTRODUCCIÓN Y CONTEXTO
// ============================================================
function buildCapitulo1() {
  return [
    h1("Capítulo 1: Introducción y Contexto del Proyecto"),

    h2("1.1 Contexto Institucional"),
    p("La Universidad Nacional Multidisciplinaria Ricardo Morales Avilés, como institución de educación superior, requiere mecanismos confiables para registrar la asistencia de los estudiantes a sus clases. Tradicionalmente, este proceso se ha llevado a cabo mediante listas en papel que el catedrático pasa manualmente, o mediante firmas en hojas preimpresas. Estos métodos presentan múltiples deficiencias: consumo de tiempo al inicio de cada sesión, riesgo de suplantación de identidad, dificultad para consolidar información a nivel institucional, y la imposibilidad de detectar patrones de inasistencia en tiempo real que permitan intervenciones tempranas."),
    p("En este contexto, la Dirección de la carrera de Ingeniería de Sistemas identificó la necesidad de implementar un sistema digital de control de asistencia que aproveche la infraestructura existente —computadoras, tablets y teléfonos inteligentes con cámara— y elimine la dependencia de papel. La solución propuesta se basa en códigos QR impresos en credenciales estudiantiles, los cuales pueden ser escaneados por el personal de guardia en el ingreso al campus o por el catedrático en el aula, registrando automáticamente la fecha y hora exactas de cada entrada o salida."),

    h2("1.2 Problema a Resolver"),
    p("El problema central que aborda el sistema puede enunciarse así: la universidad carece de un mecanismo automatizado, auditável y en tiempo real para registrar la asistencia estudiantil, lo que impide generar reportes oportunos, identificar estudiantes con patrones de inasistencia preocupantes, y aplicar políticas de puntualidad de manera consistente. Adicionalmente, los registros existentes en papel son susceptibles a pérdida, manipulación y errores de transcripción."),

    h2("1.3 Objetivos del Sistema"),
    h3("1.3.1 Objetivo General"),
    p("Desarrollar una aplicación web para el control automatizado de la asistencia estudiantil mediante códigos QR, que permita registrar entradas y salidas, evaluar la puntualidad según un horario configurable, y proveer reportes exportables para análisis institucional."),
    h3("1.3.2 Objetivos Específicos"),
    bullet("Implementar un módulo de autenticación con dos roles (administrador y guardia) basado en JWT, que permita controlar el acceso a las distintas funcionalidades del sistema."),
    bullet("Construir un escáner de códigos QR que funcione en el navegador usando la cámara del dispositivo, sin necesidad de instalar aplicaciones nativas."),
    bullet("Diseñar un modelo de datos relacional que almacene estudiantes, asistencias, usuarios y configuración de horario, con integridad referencial garantizada por Prisma ORM."),
    bullet("Implementar un sistema de evaluación de puntualidad que compare la hora de cada registro contra una hora oficial de entrada más una tolerancia configurable en minutos."),
    bullet("Proveer un dashboard administrativo con indicadores en tiempo real (KPIs) actualizados vía WebSockets cada vez que se registra una nueva asistencia."),
    bullet("Habilitar la generación de credenciales estudiantiles con códigos QR en seis plantillas visuales distintas, más la opción de diseño personalizado por estudiante."),
    bullet("Permitir exportación del historial de asistencias a formatos Excel (.xlsx) y Word (.docx) con plantillas profesionales para uso institucional."),

    h2("1.4 Alcance del Proyecto"),
    p("El sistema cubre el ciclo completo de registro de asistencia: alta de estudiantes, generación de credenciales con QR, escaneo en tiempo real por parte del guardia, registro manual alternativo, evaluación de puntualidad, visualización en dashboard, y exportación de reportes. Quedan fuera del alcance de esta versión: integración con sistemas académicos externos (como SIGA o similares), notificaciones por correo electrónico o SMS automáticas, aplicación móvil nativa, y autenticación biométrica. Estas funcionalidades se consideran como posibles evoluciones futuras del sistema."),

    h2("1.5 Justificación"),
    p("La elección de un stack basado en Next.js 16 se justifica por la posibilidad de tener frontend y API en un solo proceso, lo que simplifica el despliegue en servidores modestos. SQLite, aunque frecuentemente subestimado para entornos de producción, es perfectamente adecuado para el volumen esperado —del orden de miles de registros por semestre— y elimina la complejidad de administrar un servidor de base de datos separado. La elección de WebSockets para actualizaciones en tiempo real evita el patrón de polling, reduciendo la carga del servidor y mejorando la experiencia del administrador que ve el dashboard actualizarse instantáneamente."),
  ];
}

// ============================================================
// SECCIÓN 5: CAPÍTULO 2 — STACK TECNOLÓGICO
// ============================================================
function buildCapitulo2() {
  return [
    h1("Capítulo 2: Stack Tecnológico"),
    p("Este capítulo detalla cada una de las tecnologías utilizadas en la construcción del sistema, su versión, propósito dentro del proyecto y la justificación de su elección frente a alternativas."),

    tableTitle("Tabla 1. Stack tecnológico completo del sistema"),
    threeLineTable(
      ["Tecnología", "Versión", "Propósito en el Proyecto", "Justificación"],
      [
        ["Next.js", "16.x", "Framework web full-stack: renderizado React, API Routes, SSR/CSR", "App Router nativo, soporte TS, API Routes en el mismo proceso, standalone output para despliegue simple"],
        ["React", "18.x", "Biblioteca UI para componentes reactivos", "Ecosistema maduro, hooks, integración nativa con Next.js"],
        ["TypeScript", "5.x", "Tipado estático sobre JavaScript", "Detecta errores en compilación, autocompletado, refactoring seguro"],
        ["Prisma ORM", "6.x", "Capa de acceso a datos con schema tipado", "Type-safe queries, migraciones, cliente generado, soporte SQLite"],
        ["SQLite", "3.x", "Base de datos relacional embebida", "Sin servidor separado, archivo único, ideal para volumen esperado"],
        ["Tailwind CSS", "4.x", "Framework de utilidades CSS", "Desarrollo rápido de UI consistente, sin CSS personalizado extenso"],
        ["shadcn/ui", "—", "Componentes UI accesibles (diálogos, botones, tablas)", "Código fuente en el proyecto, personalizable, sin dependencia runtime"],
        ["jsonwebtoken", "9.x", "Generación y verificación de tokens JWT", "Estándar de la industria, sin estado, escalable"],
        ["bcryptjs", "2.x", "Hash de contraseñas con salt", "Resistencia a ataques de diccionario, ampliamente auditado"],
        ["Socket.io", "4.x", "Comunicación bidireccional en tiempo real", "Fallback automático a long-polling, rooms, broadcasting"],
        ["html5-qrcode", "1.x", "Escaneo de QR con cámara en el navegador", "Sin dependencias nativas, funciona en móvil y desktop"],
        ["exceljs", "4.x", "Generación de archivos .xlsx con plantillas", "Soporte completo de Excel: estilos, fórmulas, hojas múltiples"],
        ["docx", "9.x", "Generación de archivos .docx programáticamente", "API completa para Word: párrafos, tablas, imágenes, encabezados"],
        ["Lucide Icons", "0.x", "Iconos SVG para la interfaz", "Ligeros, consistentes, tree-shaking"],
      ],
      [18, 10, 36, 36]
    ),

    h2("2.1 Decisiones de Arquitectura"),
    p("La elección de mantener API y frontend en un solo proceso Next.js responde a dos criterios: simplicidad operativa (un solo comando de arranque) y facilidad de despliegue en servidores con recursos limitados. Esto se complementa con el modo standalone de Next.js, que produce un bundle optimizado sin dependencias de node_modules en producción."),
    p("La elección de SQLite sobre PostgreSQL o MySQL se justifica por el volumen esperado de datos: incluso con 5,000 estudiantes y 100,000 registros de asistencia por semestre, SQLite maneja el workload sin problemas. La ventaja de un único archivo de base de datos simplifica enormemente las copias de seguridad y la migración entre servidores. Prisma permite cambiar de motor de base de datos modificando una sola línea en schema.prisma si en el futuro se requiere escalar."),

    h2("2.2 Dependencias de Desarrollo"),
    p("Adicionalmente, el proyecto utiliza dependencias de desarrollo como ESLint para linting, Prettier para formateo automático, y tsx para ejecución de scripts TypeScript en el proceso Node sin necesidad de compilación previa. Esta última herramienta resultó invaluable para los scripts de diagnóstico y reparación de datos descritos en el Capítulo 9."),
  ];
}

module.exports = {
  buildResumenEjecutivo, buildCapitulo1, buildCapitulo2,
};
