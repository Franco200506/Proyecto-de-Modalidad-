/**
 * guia-content-4.js — Capítulos 7 y 8 (FAQ + Buenas Prácticas)
 */
const H = require("./docx-helpers");
const G1 = require("./guia-content-1");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;
const { notaBox, advertenciaBox, tipBox, paso, spacer } = G1;

// ============================================================
// CAPÍTULO 7: PREGUNTAS FRECUENTES Y SOLUCIÓN DE PROBLEMAS
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: Preguntas Frecuentes y Solución de Problemas"),
    p("Este capítulo reúne las preguntas y problemas más comunes que pueden surgir durante el uso del sistema. Para cada problema se ofrece una explicación de la causa probable y los pasos para solucionarlo. Si después de seguir estos pasos el problema persiste, contacte al soporte técnico institucional."),

    h2("7.1 No Puedo Iniciar Sesión"),
    h3("Problema"),
    p("Al ingresar usuario y contraseña y presionar \"Ingresar\", el sistema muestra un mensaje de error o no responde."),
    h3("Causas probables y soluciones"),
    p("Causa 1: Credenciales incorrectas. Verifique que está escribiendo el usuario y la contraseña exactamente como le fueron proporcionados, respetando mayúsculas y minúsculas. Si tiene dudas sobre su contraseña, solicite un restablecimiento al soporte técnico."),
    p("Causa 2: Usuario inactivo. Su cuenta puede haber sido suspendida o desactivada. Contacte al soporte técnico para verificar el estado de su cuenta."),
    p("Causa 3: Problema de conexión a internet. Verifique que su equipo tenga conexión a internet activa abriendo otra página web. Si la conexión está intermitente, intente nuevamente cuando sea estable."),
    p("Causa 4: URL incorrecta. Asegúrese de estar accediendo a la URL correcta del sistema. Si la URL cambió recientemente, solicite la nueva al soporte técnico."),

    h2("7.2 El Dashboard No Se Actualiza en Tiempo Real"),
    h3("Problema"),
    p("Cuando se registra una nueva asistencia, los KPIs y la tabla de últimos registros del dashboard no se actualizan automáticamente. Es necesario refrescar la página manualmente para ver los cambios."),
    h3("Causas probables y soluciones"),
    p("Causa 1: Conexión WebSocket interrumpida. La conexión en tiempo real puede haberse caído por inactividad prolongada o por una caída temporal de internet. Solución: presione F5 para refrescar la página. El sistema intentará restablecer la conexión automáticamente."),
    p("Causa 2: Navegador bloqueando WebSockets. Algunos navegadores o extensiones de privacidad pueden bloquear WebSockets. Verifique que no tiene bloqueadores de contenido activos, o intente con otro navegador (se recomienda Chrome o Edge)."),
    p("Causa 3: Firewall de red bloqueando el puerto 3003. Si está en una red institucional con restricciones, el firewall puede bloquear el puerto que usa WebSocket. Contacte al administrador de red para verificar que el puerto 3003 está permitido."),
    p("Causa 4: Servidor Socket.io caído. En raras ocasiones, el proceso del servidor WebSocket puede haberse detenido. Si el problema afecta a todos los usuarios y persiste tras varios minutos, contacte al soporte técnico para reiniciar el servicio."),

    h2("7.3 Un Estudiante No Aparece en el Sistema"),
    h3("Problema"),
    p("Al buscar un estudiante en el módulo de Estudiantes, no aparece en los resultados, pero debería estar registrado."),
    h3("Causas probables y soluciones"),
    p("Causa 1: Filtro de estado activo. Por defecto, la lista muestra solo estudiantes activos. Si el estudiante está suspendido o inactivo, no aparecerá. Solución: cambie el filtro de estado a \"todos\" o \"suspendido\" según corresponda."),
    p("Causa 2: Búsqueda mal escrita. Verifique que está escribiendo el carnet o nombre correctamente. El sistema distingue mayúsculas y minúsculas en algunos campos. Intente con fragmentos del carnet (ej: \"EST-2026\" en lugar del carnet completo)."),
    p("Causa 3: Estudiante nunca fue creado. Si es un estudiante nuevo, es posible que no haya sido dado de alta en el sistema. Solución: créelo siguiendo los pasos del Capítulo 3.3."),
    p("Causa 4: Estudiante eliminado. Si el estudiante fue eliminado previamente, no aparecerá en la lista. Tendrá que crearlo nuevamente, pero tenga en cuenta que el historial de asistencia previo se perdió con la eliminación."),

    h2("7.4 Los Reportes Salen Vacíos"),
    h3("Problema"),
    p("Al generar un reporte, la tabla de resultados está vacía aunque debería contener registros."),
    h3("Causas probables y soluciones"),
    p("Causa 1: Rango de fechas incorrecto. La causa más común. Verifique que la fecha inicio sea anterior o igual a la fecha fin. Si invirtió los campos, el sistema no encontrará registros."),
    p("Causa 2: Filtros muy restrictivos. Si aplicó filtros de carrera, estado, tipo, o puntualidad, intente quitarlos para verificar si hay datos sin filtrar. Si los hay, reaplique los filtros uno por uno para identificar cuál está eliminando los registros esperados."),
    p("Causa 3: No hay registros en el período. Es posible que genuinamente no haya registros de asistencia en el rango seleccionado. Verifique en el dashboard los KPIs del día; si también están en cero, el problema no es del reporte sino de la ausencia de datos."),
    p("Causa 4: Zona horaria del servidor. En casos excepcionales, los registros pueden haberse guardado con una fecha ligeramente diferente debido a diferencias de zona horaria. Intente ampliar el rango de fechas en un día antes y un día después del período esperado."),

    h2("7.5 Las Tardías No Se Marcan Correctamente"),
    h3("Problema"),
    p("Los registros de entrada se marcan como PUNTUAL cuando deberían ser TARDÍA, o viceversa."),
    h3("Causas probables y soluciones"),
    p("Causa 1: Configuración de horario incorrecta. Revise el módulo de Horario y verifique que la hora de entrada y la tolerancia son correctas. Preste especial atención al badge AM/PM (es el error más común, ver Capítulo 4.7.1)."),
    p("Causa 2: Cambio de horario reciente. Si la configuración de horario se cambió recientemente, los registros anteriores conservan el valor calculado con la configuración antigua. Esto es intencional y no es un error. Para reportes del pasado, use los valores históricos."),
    p("Causa 3: Zona horaria del servidor. Si el servidor tiene una zona horaria diferente a la de Guatemala, las horas de los registros pueden estar desfasadas. Este problema fue identificado y corregido en versiones recientes del sistema; si vuelve a aparecer, contacte inmediatamente al soporte técnico."),
    p("Causa 4: Hora del dispositivo cliente incorrecta. La hora del registro se toma del servidor, no del dispositivo cliente, por lo que esto no debería ser un problema. Sin embargo, si nota horas claramente incorrectas en los registros, reporte el problema al soporte técnico."),

    h2("7.6 Cómo Cambiar Mi Contraseña"),
    h3("Problema"),
    p("Necesita cambiar su contraseña actual por una nueva (por seguridad, olvido, o política institucional de rotación)."),
    h3("Solución"),
    p("Esta versión del sistema no incluye funcionalidad de autogestión de contraseña desde la interfaz de administrador. Para cambiar su contraseña:"),
    bullet("Contacte al soporte técnico institucional responsable del sistema."),
    bullet("Solicite el cambio de contraseña y verifique su identidad según el protocolo interno."),
    bullet("Reciba la nueva contraseña temporal e inicie sesión con ella."),
    bullet("Se recomienda cambiarla nuevamente (si la funcionalidad está disponible) a una contraseña personalizada lo antes posible."),
    spacer(),
    tipBox("Se recomienda rotar las contraseñas del administrador al menos cada 90 días. Utilice contraseñas robustas de al menos 10 caracteres, combinando mayúsculas, minúsculas, números y símbolos. Evite reutilizar contraseñas de otros servicios."),

    h2("7.7 Cómo Agregar un Nuevo Administrador o Guardia"),
    h3("Problema"),
    p("Necesita crear una cuenta de usuario nueva para otro administrador o para un guardia de seguridad."),
    h3("Solución"),
    p("La gestión de usuarios se realiza desde el módulo de Usuarios, accesible solo para administradores:"),
    ...paso(1, "Acceder al módulo de Usuarios", "Desde el menú lateral, haga clic en \"Usuarios\". Se mostrará la lista de usuarios actuales."),
    ...paso(2, "Hacer clic en \"Nuevo Usuario\"", "En la parte superior de la lista, presione el botón \"Nuevo Usuario\"."),
    ...paso(3, "Completar los campos", "Ingrese: nombre de usuario (único), nombre completo, rol (admin o guardia), y contraseña inicial."),
    ...paso(4, "Guardar", "Presione \"Guardar\". El nuevo usuario podrá iniciar sesión inmediatamente con las credenciales proporcionadas."),
    spacer(),
    advertenciaBox("Cuando cree una cuenta nueva, proporcione la contraseña inicial al usuario por un canal seguro (no por correo electrónico sin cifrar). Se recomienda que el usuario cambie esta contraseña temporal en su primer acceso."),
  ];
}

// ============================================================
// CAPÍTULO 8: BUENAS PRÁCTICAS Y RECOMENDACIONES
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: Buenas Prácticas y Recomendaciones"),
    p("Este capítulo final ofrece recomendaciones para garantizar el uso correcto, seguro y eficiente del sistema a largo plazo. Seguir estas prácticas ayuda a mantener la integridad de los datos, prevenir problemas, y aprovechar al máximo todas las funcionalidades del sistema."),

    h2("8.1 Backups Periódicos"),
    p("Aunque el sistema es robusto y los datos se almacenan de forma segura, es fundamental realizar copias de seguridad periódicas para prevenir pérdida de información ante fallas de hardware, errores humanos, o eventos imprevistos. Se recomienda:"),
    bullet("Realizar un backup completo de la base de datos al menos una vez por semana, idealmente al cierre del día viernes."),
    bullet("Almacenar los backups en una ubicación diferente al servidor principal (idealmente en almacenamiento externo o en la nube)."),
    bullet("Mantener al menos 4 semanas de backups históricos para permitir recuperación ante problemas detectados tardíamente."),
    bullet("Verificar periódicamente que los backups pueden ser restaurados (un backup que no se puede restaurar es tan malo como no tener backup)."),
    spacer(),
    tipBox("La base de datos del sistema es un único archivo ubicado en /home/z/my-project/db/custom.db. Para hacer un backup manual, simplemente copie este archivo a una ubicación segura. Con el sistema detenido, este backup será consistente y restaurable."),

    h2("8.2 Gestión Responsable de Credenciales Estudiantiles"),
    p("El sistema almacena información personal de los estudiantes: nombres completos, correos institucionales, teléfonos, y fotografías. Esta información está sujeta a políticas de protección de datos y debe manejarse con responsabilidad:"),
    bullet("Acceda a la información de un estudiante solo cuando haya una razón institucional válida para hacerlo."),
    bullet("No comparta las credenciales de administrador con personas no autorizadas, incluso si son colegas."),
    bullet("Al imprimir credenciales físicas, asegúrese de que no queden copias en la impresora o en bandejas de salida."),
    bullet("Si descarga reportes que contienen datos personales, almacéncelos en ubicaciones seguras y elimínelos cuando ya no sean necesarios."),
    bullet("Ante cualquier sospecha de acceso no autorizado o filtración de datos, notifique inmediatamente al soporte técnico."),

    h2("8.3 Revisión Periódica de Horario"),
    p("La configuración del horario de entrada y tolerancia debe revisarse periódicamente para asegurar que refleja la política institucional vigente. Se recomienda:"),
    bullet("Al inicio de cada semestre académico, verificar que la configuración coincide con los horarios oficiales de clase."),
    bullet("Después de cualquier cambio en la política de puntualidad, actualizar la configuración inmediatamente y notificar al personal de guardia."),
    bullet("Si se detectan patrones anómalos (por ejemplo, todos los registros aparecen como puntuales o todos como tardíos), revisar la configuración de horario como primera medida de diagnóstico."),
    bullet("Documentar los cambios de configuración con fecha y razón, para mantener un historial auditable."),

    h2("8.4 Cuándo Suspender vs Eliminar Estudiantes"),
    p("Cuando un estudiante debe ser dado de baja del sistema (por ejemplo, por abandono de estudios, sanción disciplinaria, o transferencia a otra institución), el administrador tiene dos opciones: suspender o eliminar. La elección correcta depende del caso:"),
    tableTitle("Tabla 9. Comparativa entre suspender y eliminar estudiantes"),
    threeLineTable(
      ["Aspecto", "Suspender (cambiar estado)", "Eliminar"],
      [
        ["Historial de asistencia", "Se conserva", "Se elimina permanentemente"],
        ["Capacidad de registrar", "Bloqueada", "No aplica (no existe)"],
        ["Reversibilidad", "Reversible (cambiar a activo)", "Irreversible"],
        ["Aparición en reportes", "Aparece con estado 'suspendido'", "No aparece"],
        ["Recomendado para", "Sanciones temporales, becas suspendidas", "Abandono definitivo, error de creación"],
      ],
      [22, 39, 39]
    ),
    p("Como regla general, se recomienda preferir la suspensión sobre la eliminación. La eliminación debe reservarse para casos donde se está seguro de que el historial no será necesario en el futuro, ya que es una acción irreversible que borra todos los registros asociados."),

    h2("8.5 Monitoreo de Puntualidad Institucional"),
    p("El sistema proporciona herramientas para monitorear patrones de puntualidad a nivel institucional, lo que puede informar decisiones académicas y administrativas. Recomendaciones para aprovechar esta capacidad:"),
    bullet("Generar reportes semanales o mensuales y revisarlos para identificar carreras o estudiantes con problemas recurrentes de puntualidad."),
    bullet("Comparar los KPIs de tardías entre diferentes días de la semana para identificar patrones (por ejemplo, lunes con más tardías que otros días)."),
    bullet("Si una carrera específica muestra tasas inusualmente altas de tardías, coordinar con la coordinación de carrera para investigar causas (horarios de transporte, ubicación de aulas, etc.)."),
    bullet("Comunicar a los estudiantes la política de puntualidad al inicio de cada semestre para establecer expectativas claras."),

    h2("8.6 Contacto Técnico"),
    p("Para cualquier problema técnico no resuelto con esta guía, sugerencia de mejora, o solicitud de nuevas funcionalidades, contacte al equipo de soporte técnico institucional responsable del sistema. Al contactar, proporcione la siguiente información para facilitar la resolución:"),
    bullet("Descripción detallada del problema o solicitud."),
    bullet("Fecha y hora aproximada en que ocurrió (si aplica)."),
    bullet("Capturas de pantalla del error (si aplica)."),
    bullet("Pasos que ya intentó para solucionar el problema (referidos a esta guía)."),
    bullet("Su nombre de usuario y rol (admin o guardia)."),
    spacer(),
    p("Esta guía será actualizada periódicamente conforme se agreguen nuevas funcionalidades al sistema o se identifiquen áreas de mejora. Se recomienda consultar la versión más reciente antes de reportar problemas, ya que algunas soluciones pueden haber cambiado."),
  ];
}

module.exports = {
  buildCapitulo7, buildCapitulo8,
};
