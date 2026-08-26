/**
 * requerimientos-content.js — Requerimientos Funcionales y No Funcionales del sistema.
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 1: INTRODUCCIÓN
// ============================================================
function buildIntroduccion() {
  return [
    h1("1. Introducción"),
    p("El presente documento especifica los requerimientos funcionales y no funcionales del Sistema de Control de Asistencia Estudiantil por Código QR, desarrollado para la Universidad Nacional Multidisciplinaria Ricardo Morales Avilés. El objetivo de este documento es establecer una base formal y verificable de las funcionalidades que el sistema debe cumplir, así como las restricciones de calidad, rendimiento y seguridad bajo las cuales debe operar."),
    p("Los requerimientos funcionales describen qué debe hacer el sistema: las acciones concretas que los usuarios pueden realizar, los datos que el sistema debe procesar, y los comportamientos esperados ante cada evento. Los requerimientos no funcionales describen cómo debe comportarse el sistema en términos de rendimiento, seguridad, usabilidad, disponibilidad, y compatibilidad técnica."),
    p("Este documento sirve como referencia contractual entre los stakeholders (universidad, administradores, guardias, estudiantes) y el equipo de desarrollo. Cada requerimiento tiene un identificador único (RF-XX para funcionales, RNF-XX para no funcionales) que permite su trazabilidad durante las fases de diseño, implementación, y pruebas."),

    h2("1.1 Alcance del Sistema"),
    p("El sistema cubre el ciclo completo de gestión de asistencia estudiantil: registro de estudiantes con generación de credenciales QR, escaneo en tiempo real por guardias, registro manual alternativo, evaluación automática de puntualidad según horario configurable, dashboard administrativo con actualización en tiempo real, portal móvil para estudiantes con carnet digital e historial, exportación de reportes a Excel y Word, y gestión de usuarios con roles diferenciados. El sistema se entrega como una Progressive Web App (PWA) instalable en dispositivos móviles y de escritorio."),

    h2("1.2 Usuarios del Sistema"),
    p("El sistema identifica tres roles de usuario con conjuntos de permisos diferenciados:"),
    bullet("Administrador: personal administrativo con acceso completo al sistema. Gestiona estudiantes, configura horarios, visualiza el dashboard en tiempo real, genera reportes, gestiona credenciales y usuarios, y configura los PINs de acceso de los estudiantes al portal móvil."),
    bullet("Guardia: personal de seguridad del portón principal. Su función es escanear los códigos QR de los estudiantes que ingresan o salen del campus, y realizar registros manuales cuando el QR no funciona. No tiene acceso a gestión de estudiantes ni configuraciones del sistema."),
    bullet("Estudiante: usuario final que accede desde su teléfono móvil. Puede ver su carnet digital con QR para mostrar al guardia, consultar su historial de asistencia en tiempo real, y recibir notificaciones cuando se registre una entrada o salida a su nombre. No puede registrar asistencias ni acceder a datos de otros estudiantes."),
  ];
}

// ============================================================
// CAPÍTULO 2: REQUERIMIENTOS FUNCIONALES
// ============================================================
function buildFuncionales() {
  return [
    h1("2. Requerimientos Funcionales"),
    p("Los requerimientos funcionales describen las acciones específicas que el sistema debe permitir a cada tipo de usuario. Se organizan por módulos funcionales y cada uno tiene un identificador único, una descripción, el rol que lo ejecuta, y la prioridad (Alta, Media, Baja)."),

    h2("2.1 Módulo de Autenticación"),
    tableTitle("Tabla 2.1. Requerimientos funcionales del módulo de autenticación"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-01", "El sistema debe permitir iniciar sesión a personal (admin/guardia) con usuario y contraseña", "Admin, Guardia", "Alta"],
        ["RF-02", "El sistema debe permitir iniciar sesión a estudiantes con carnet y PIN de 4-6 dígitos", "Estudiante", "Alta"],
        ["RF-03", "El sistema debe generar un token JWT con expiración de 24 horas tras login exitoso", "Sistema", "Alta"],
        ["RF-04", "El sistema debe rechazar el acceso a usuarios con estado 'inactivo' o 'suspendido'", "Sistema", "Alta"],
        ["RF-05", "El sistema debe mostrar mensaje de error específico cuando las credenciales sean incorrectas", "Sistema", "Media"],
        ["RF-06", "El sistema debe permitir cerrar sesión en cualquier momento desde cualquier vista", "Todos", "Alta"],
        ["RF-07", "El sistema debe proveer botones de demo instantáneo para acceso rápido sin credenciales", "Todos", "Baja"],
        ["RF-08", "El sistema debe permitir mostrar/ocultar la contraseña y el PIN durante el ingreso", "Todos", "Media"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.2 Módulo de Registro de Asistencia"),
    tableTitle("Tabla 2.2. Requerimientos funcionales del módulo de registro de asistencia"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-09", "El sistema debe permitir escanear códigos QR mediante la cámara del navegador", "Guardia", "Alta"],
        ["RF-10", "El sistema debe extraer el carnet del estudiante desde el QR escaneado", "Sistema", "Alta"],
        ["RF-11", "El sistema debe permitir registro manual de asistencia ingresando el carnet", "Guardia, Admin", "Alta"],
        ["RF-12", "El sistema debe buscar al estudiante por carnet y mostrar sus datos en un panel de confirmación", "Sistema", "Alta"],
        ["RF-13", "El sistema debe verificar que el estudiante tenga estado 'activo' antes de registrar", "Sistema", "Alta"],
        ["RF-14", "El sistema debe bloquear el registro para estudiantes 'suspendido' o 'inactivo' con error 403", "Sistema", "Alta"],
        ["RF-15", "El sistema debe auto-detectar el tipo de registro (entrada/salida) si no se especifica", "Sistema", "Alta"],
        ["RF-16", "El sistema debe calcular la puntualidad (puntual/tardia) para registros de entrada", "Sistema", "Alta"],
        ["RF-17", "El sistema debe persistir el registro con fecha_hora exacta tomada del servidor", "Sistema", "Alta"],
        ["RF-18", "El sistema debe emitir un evento WebSocket tras cada registro exitoso", "Sistema", "Alta"],
        ["RF-19", "El sistema debe mostrar panel de confirmación con datos del estudiante y badge de puntualidad", "Guardia", "Alta"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.3 Módulo de Puntualidad"),
    tableTitle("Tabla 3.3. Requerimientos funcionales del módulo de puntualidad"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-20", "El sistema debe permitir configurar la hora oficial de entrada en formato AM/PM", "Admin", "Alta"],
        ["RF-21", "El sistema debe permitir configurar la tolerancia en minutos (0-120)", "Admin", "Alta"],
        ["RF-22", "El sistema debe calcular el límite de puntualidad como hora_entrada + tolerancia_min", "Sistema", "Alta"],
        ["RF-23", "El sistema debe marcar 'puntual' si el registro es anterior o igual al límite", "Sistema", "Alta"],
        ["RF-24", "El sistema debe marcar 'tardia' si el registro es posterior al límite", "Sistema", "Alta"],
        ["RF-25", "El sistema debe interpretar la hora en zona horaria America/Guatemala (UTC-6)", "Sistema", "Alta"],
        ["RF-26", "El sistema debe persistir el valor de puntualidad congelado en el registro histórico", "Sistema", "Alta"],
        ["RF-27", "El sistema debe mostrar badges visuales: verde PUNTUAL, amarillo TARDIA", "Sistema", "Alta"],
        ["RF-28", "El sistema debe guardar la configuración de horario y aplicarla a registros nuevos", "Admin", "Alta"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.4 Módulo de Dashboard Administrativo"),
    tableTitle("Tabla 2.4. Requerimientos funcionales del módulo de dashboard"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-29", "El sistema debe mostrar KPIs: total entradas, salidas, puntuales y tardías del día", "Admin", "Alta"],
        ["RF-30", "El sistema debe mostrar tabla con los últimos 10 registros de asistencia", "Admin", "Alta"],
        ["RF-31", "El sistema debe actualizar KPIs y tabla en tiempo real vía WebSocket sin refrescar", "Admin", "Alta"],
        ["RF-32", "El sistema debe permitir filtrar registros por rango de fechas, carrera, tipo y puntualidad", "Admin", "Media"],
        ["RF-33", "El sistema debe mostrar badges de color para tipo, puntualidad y método en la tabla", "Admin", "Media"],
        ["RF-34", "El sistema debe mostrar porcentaje de asistencia del día", "Admin", "Media"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.5 Módulo de Gestión de Estudiantes"),
    tableTitle("Tabla 2.5. Requerimientos funcionales del módulo de gestión de estudiantes"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-35", "El sistema debe permitir crear estudiantes con carnet, nombre, apellido, carrera, correo", "Admin", "Alta"],
        ["RF-36", "El sistema debe validar unicidad del carnet al crear", "Sistema", "Alta"],
        ["RF-37", "El sistema debe permitir editar datos de estudiantes existentes", "Admin", "Alta"],
        ["RF-38", "El sistema debe permitir eliminar estudiantes con eliminación en cascada de asistencias", "Admin", "Media"],
        ["RF-39", "El sistema debe permitir buscar estudiantes por carnet, nombre, apellido o carrera", "Admin", "Alta"],
        ["RF-40", "El sistema debe permitir filtrar por estado (activo, suspendido, inactivo)", "Admin", "Media"],
        ["RF-41", "El sistema debe permitir configurar el PIN de acceso móvil del estudiante", "Admin", "Alta"],
        ["RF-42", "El sistema debe permitir generar PIN aleatorio de 4 dígitos", "Admin", "Media"],
        ["RF-43", "El sistema debe permitir deshabilitar el PIN (dejar null) para revocar acceso móvil", "Admin", "Alta"],
        ["RF-44", "El sistema no debe exponer el hash del PIN en ninguna respuesta de API", "Sistema", "Alta"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.6 Módulo de Carnet Digital del Estudiante"),
    tableTitle("Tabla 2.6. Requerimientos funcionales del módulo de carnet digital"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-45", "El sistema debe mostrar el carnet digital con foto, nombre, apellido, carnet y carrera", "Estudiante", "Alta"],
        ["RF-46", "El sistema debe generar un código QR con el carnet del estudiante", "Sistema", "Alta"],
        ["RF-47", "El sistema debe mostrar el QR en tamaño grande para fácil escaneo por el guardia", "Estudiante", "Alta"],
        ["RF-48", "El sistema debe permitir refrescar los datos del carnet manualmente", "Estudiante", "Baja"],
        ["RF-49", "El sistema debe mostrar instrucciones de uso del carnet", "Estudiante", "Media"],
        ["RF-50", "El sistema debe permitir cerrar sesión desde el header del estudiante", "Estudiante", "Alta"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.7 Módulo de Historial de Asistencia del Estudiante"),
    tableTitle("Tabla 2.7. Requerimientos funcionales del módulo de historial del estudiante"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-51", "El sistema debe mostrar KPIs: entradas, salidas, puntuales y tardías del estudiante", "Estudiante", "Alta"],
        ["RF-52", "El sistema debe mostrar la fecha y hora de la última entrada registrada", "Estudiante", "Media"],
        ["RF-53", "El sistema debe mostrar lista cronológica de registros con tipo, hora, método y puntualidad", "Estudiante", "Alta"],
        ["RF-54", "El sistema debe actualizar la lista en tiempo real cuando un guardia registre asistencia", "Estudiante", "Alta"],
        ["RF-55", "El sistema debe filtrar eventos WebSocket por carnet (solo del estudiante autenticado)", "Sistema", "Alta"],
        ["RF-56", "El sistema debe mostrar notificación visual temporal (5 segundos) al recibir nuevo registro", "Estudiante", "Media"],
        ["RF-57", "El sistema debe mostrar indicador permanente de 'conexión en tiempo real activada'", "Estudiante", "Baja"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.8 Módulo de Reportes y Exportación"),
    tableTitle("Tabla 2.8. Requerimientos funcionales del módulo de reportes"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-58", "El sistema debe permitir generar reportes por rango de fechas", "Admin", "Alta"],
        ["RF-59", "El sistema debe permitir filtrar reportes por carrera y estado del estudiante", "Admin", "Media"],
        ["RF-60", "El sistema debe mostrar resultados en tabla en pantalla antes de exportar", "Admin", "Media"],
        ["RF-61", "El sistema debe permitir exportar reportes a formato Excel (.xlsx)", "Admin", "Alta"],
        ["RF-62", "El sistema debe permitir exportar reportes a formato Word (.docx)", "Admin", "Media"],
        ["RF-63", "El sistema debe incluir encabezados, estilos y badges visuales en archivos exportados", "Sistema", "Media"],
        ["RF-64", "El sistema debe permitir exportar el historial del día desde la vista del guardia", "Guardia", "Media"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.9 Módulo de Generación de Credenciales"),
    tableTitle("Tabla 2.9. Requerimientos funcionales del módulo de credenciales"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-65", "El sistema debe permitir generar credenciales con QR individuales por estudiante", "Admin", "Alta"],
        ["RF-66", "El sistema debe ofrecer 6 plantillas de credencial: minimalista, zona-verde, clásico, moderno, corporativo, personalizado", "Admin", "Media"],
        ["RF-67", "El sistema debe permitir generar credenciales en lote por carrera", "Admin", "Media"],
        ["RF-68", "El sistema debe permitir descargar credenciales como PDF para impresión", "Admin", "Media"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.10 Módulo de Gestión de Usuarios"),
    tableTitle("Tabla 2.10. Requerimientos funcionales del módulo de gestión de usuarios"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-69", "El sistema debe permitir crear usuarios admin y guardia con usuario, nombre, rol y contraseña", "Admin", "Alta"],
        ["RF-70", "El sistema debe hashear contraseñas con bcrypt (factor de costo 10)", "Sistema", "Alta"],
        ["RF-71", "El sistema debe permitir editar y eliminar usuarios", "Admin", "Media"],
        ["RF-72", "El sistema no debe permitir eliminar la propia cuenta del admin autenticado", "Sistema", "Media"],
        ["RF-73", "El sistema debe validar unicidad del username al crear usuario", "Sistema", "Alta"],
      ],
      [8, 52, 18, 14]
    ),

    h2("2.11 Módulo de Navegación y Layout"),
    tableTitle("Tabla 2.11. Requerimientos funcionales del módulo de navegación"),
    threeLineTable(
      ["ID", "Descripción", "Rol", "Prioridad"],
      [
        ["RF-74", "El sistema debe mostrar sidebar con opciones de navegación según el rol", "Admin, Guardia", "Alta"],
        ["RF-75", "El sistema debe permitir colapsar/expander el sidebar con botón de hamburguesa", "Admin, Guardia", "Media"],
        ["RF-76", "El sistema debe mostrar header con logo, nombre de usuario, rol y botón de cerrar sesión", "Admin, Guardia", "Alta"],
        ["RF-77", "El sistema debe mostrar bottom navigation en la vista móvil del estudiante", "Estudiante", "Alta"],
        ["RF-78", "El sistema debe aplicar layout móvil (max-width 480px) para el rol estudiante", "Estudiante", "Alta"],
        ["RF-79", "El sistema debe aplicar layout con sidebar para admin y guardia", "Admin, Guardia", "Alta"],
      ],
      [8, 52, 18, 14]
    ),
  ];
}

module.exports = {
  buildIntroduccion, buildFuncionales,
};
