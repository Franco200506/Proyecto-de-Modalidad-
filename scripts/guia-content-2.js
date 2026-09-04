/**
 * guia-content-2.js — Capítulos 2 y 3 (Dashboard + Gestión de Estudiantes)
 */
const {
  Paragraph, TextRun, AlignmentType,
} = require("docx");

const H = require("./docx-helpers");
const G1 = require("./guia-content-1");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;
const { notaBox, advertenciaBox, tipBox, paso, spacer } = G1;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 2: PANEL PRINCIPAL (DASHBOARD)
// ============================================================
function buildCapitulo2() {
  return [
    h1("Capítulo 2: Panel Principal (Dashboard)"),
    p("El dashboard es la pantalla principal del administrador y funciona como el centro de operaciones del sistema. Desde aquí puede monitorear en tiempo real las entradas y salidas de los estudiantes, identificar patrones de puntualidad, y acceder rápidamente a las demás funcionalidades. Este capítulo explica cada componente del dashboard y cómo interpretarlo."),

    h2("2.1 Cómo Acceder al Dashboard"),
    p("Tras iniciar sesión correctamente, el sistema lo redirige automáticamente al dashboard. Si se encuentra en otra sección del sistema y desea volver al dashboard, simplemente haga clic en la opción \"Dashboard\" del menú lateral izquierdo o en el logo del sistema en la esquina superior izquierda."),

    h2("2.2 Estructura del Dashboard"),
    p("El dashboard está organizado en cuatro zonas principales, cada una con una función específica. La siguiente figura ilustra la disposición general:"),
    imageParagraph(`${IMGS}/guia_dashboard.png`, 580),
    caption("Figura 2. Estructura general del dashboard del administrador."),

    h3("2.2.1 Cabecera (Header)"),
    p("La cabecera se encuentra en la parte superior de la pantalla y contiene: el título \"Dashboard\" que confirma la sección actual, el botón \"Cerrar Sesión\" en la esquina superior derecha, y un indicador del rol actual (\"admin\") que le permite verificar que está operando con el rol correcto."),

    h3("2.2.2 KPIs en Tiempo Real"),
    p("Justo debajo de la cabecera se encuentran cuatro tarjetas con indicadores clave de rendimiento (KPIs) que se actualizan automáticamente cada vez que se registra una nueva asistencia. Los cuatro KPIs son:"),
    tableTitle("Tabla 2. KPIs del dashboard y su significado"),
    threeLineTable(
      ["KPI", "Descripción", "Cuándo se actualiza"],
      [
        ["ENTRADAS", "Total de registros de tipo 'entrada' del día actual", "Cada vez que un estudiante registra entrada (QR o manual)"],
        ["SALIDAS", "Total de registros de tipo 'salida' del día actual", "Cada vez que un estudiante registra salida"],
        ["PUNTUALES", "Entradas marcadas como 'puntual' (dentro de tolerancia)", "Cada vez que se registra una entrada puntual"],
        ["TARDÍAS", "Entradas marcadas como 'tardia' (después de tolerancia)", "Cada vez que se registra una entrada tardía"],
      ],
      [16, 50, 34]
    ),
    p("Los KPIs reflejan únicamente los registros del día en curso, desde las 00:00 hasta las 23:59 hora local. Al cambiar de día, los contadores se reinician automáticamente. Los registros de días anteriores pueden consultarse desde el módulo de Reportes."),

    h3("2.2.3 Tabla de Últimos Registros"),
    p("Debajo de los KPIs se encuentra la tabla con los últimos 10 registros de asistencia. Esta tabla se actualiza automáticamente cada vez que un nuevo registro llega al sistema, gracias a la comunicación WebSocket. Las columnas de la tabla son:"),
    bullet("Carnet: identificador único del estudiante (ej: EST-2026-0001)."),
    bullet("Estudiante: nombre completo del estudiante."),
    bullet("Tipo: badge verde \"Entrada\" o badge naranja \"Salida\"."),
    bullet("Puntualidad: badge verde \"PUNTUAL\" o badge amarillo \"TARDÍA\" (solo para entradas)."),
    bullet("Hora: timestamp del registro en formato HH:MM:SS."),
    bullet("Método: badge \"QR\" (escaneo de cámara) o \"MANUAL\" (registro por carnet)."),
    spacer(),
    tipBox("Si la tabla no se actualiza automáticamente tras un registro nuevo, presione F5 para refrescar la página. Esto restablece la conexión WebSocket si se había interrumpido por inactividad o pérdida temporal de conexión a internet."),

    h3("2.2.4 Filtros Disponibles"),
    p("En la parte superior de la tabla de registros se encuentran los filtros que permiten acotar la información mostrada. Los filtros disponibles son:"),
    bullet("Rango de fechas: permite especificar fecha de inicio y fecha de fin para mostrar registros de un período específico."),
    bullet("Carrera: filtra los registros por la carrera del estudiante (ej: Ingeniería de Sistemas, Agronomía, etc.)."),
    bullet("Tipo: filtra solo entradas o solo salidas."),
    bullet("Puntualidad: filtra solo puntuales o solo tardías (aplica únicamente a entradas)."),
    p("Para aplicar un filtro, seleccione el valor deseado en el control correspondiente y la tabla se actualizará automáticamente. Para limpiar todos los filtros y volver a la vista por defecto, utilice el botón \"Limpiar filtros\"."),

    h2("2.3 Actualización en Tiempo Real"),
    p("Una de las características distintivas del sistema es la actualización en tiempo real del dashboard. Esta funcionalidad se implementa mediante WebSockets, una tecnología que permite la comunicación bidireccional entre el servidor y el navegador sin necesidad de refrescar la página."),
    p("Cuando un guardia escanea un QR o registra una asistencia manualmente, el servidor procesa el registro y emite un evento WebSocket que el dashboard recibe instantáneamente. Como resultado, los KPIs se incrementan y la tabla de últimos registros se actualiza al instante. Esto permite al administrador tener visibilidad total del flujo de estudiantes sin necesidad de intervenir manualmente."),
    spacer(),
    notaBox("La actualización en tiempo real requiere una conexión a internet estable. Si la conexión se interrumpe temporalmente, el sistema intentará reconectarse automáticamente. Si tras varios intentos no logra reconectar, será necesario refrescar la página manualmente (F5)."),

    h2("2.4 Interpretación de los Badges de Puntualidad"),
    p("Los badges de puntualidad son elementos visuales que permiten identificar rápidamente el estado de cada registro. Es importante entender su significado para una correcta interpretación:"),
    tableTitle("Tabla 3. Badges visuales y su significado"),
    threeLineTable(
      ["Badge", "Color", "Significado"],
      [
        ["PUNTUAL", "Verde (#5AB24B)", "El estudiante ingresó antes o en el límite de tolerancia (hora_entrada + tolerancia_min)"],
        ["TARDÍA", "Amarillo (#F5A623)", "El estudiante ingresó después del límite de tolerancia. Se muestra solo para entradas."],
        ["Entrada", "Verde claro", "Indica que el registro es de tipo entrada (no confundir con PUNTUAL)"],
        ["Salida", "Naranja", "Indica que el registro es de tipo salida. Las salidas no tienen badge de puntualidad."],
        ["QR", "Azul", "El registro se hizo escaneando el código QR del carnet"],
        ["MANUAL", "Gris", "El registro se hizo por búsqueda manual del carnet (registro rápido)"],
      ],
      [16, 22, 62]
    ),

    h2("2.5 Acciones Rápidas desde el Dashboard"),
    p("Desde el dashboard puede acceder rápidamente a las acciones más frecuentes mediante los accesos directos ubicados en el menú lateral izquierdo. Estos accesos están siempre visibles sin importar en qué sección del sistema se encuentre:"),
    bullet("Dashboard: vuelve a la pantalla principal."),
    bullet("Estudiantes: abre el módulo de gestión de estudiantes (ver Capítulo 3)."),
    bullet("Registro Rápido: abre el formulario de registro manual por carnet (ver Capítulo 6)."),
    bullet("Horario: abre la configuración de horario de entrada y tolerancia (ver Capítulo 4)."),
    bullet("Reportes: abre el módulo de reportes y exportación (ver Capítulo 5)."),
    bullet("Cerrar Sesión: cierra la sesión actual."),
  ];
}

// ============================================================
// CAPÍTULO 3: GESTIÓN DE ESTUDIANTES
// ============================================================
function buildCapitulo3() {
  return [
    h1("Capítulo 3: Gestión de Estudiantes"),
    p("El módulo de gestión de estudiantes es donde el administrador crea, edita, busca y elimina los registros de los estudiantes que utilizarán el sistema. Cada estudiante tiene un carnet único que funciona como identificador público y es el texto que se codifica en su código QR. Este capítulo detalla todas las operaciones disponibles."),

    h2("3.1 Cómo Acceder al Módulo"),
    p("Para acceder al módulo de gestión de estudiantes, haga clic en la opción \"Estudiantes\" del menú lateral izquierdo. Al hacerlo, se mostrará la lista paginada de todos los estudiantes registrados en el sistema, ordenados por fecha de registro (los más recientes primero)."),

    h2("3.2 Listar y Buscar Estudiantes"),
    p("La pantalla principal del módulo muestra una tabla con todos los estudiantes. Cada fila muestra: carnet, nombre completo, carrera, correo, estado (activo/inactivo/suspendido), y botones de acción (editar, eliminar, generar credencial)."),
    p("Para buscar un estudiante específico, utilice la barra de búsqueda ubicada en la parte superior de la tabla. Puede buscar por:"),
    bullet("Carnet: escriba el carnet completo o parcial (ej: \"EST-2026\" mostrará todos los estudiantes con ese prefijo)."),
    bullet("Nombre: escriba el nombre o apellido del estudiante."),
    bullet("Carrera: utilice el filtro desplegable para seleccionar una carrera específica."),
    bullet("Estado: utilice el filtro desplegable para mostrar solo activos, inactivos o suspendidos."),
    tipBox("Si no encuentra un estudiante que debería estar registrado, verifique que está buscando en el estado correcto. Un estudiante suspendido no aparece en la vista por defecto de \"activos\"; debe cambiar el filtro de estado a \"suspendido\" o \"todos\"."),

    h2("3.3 Crear un Nuevo Estudiante"),
    p("La creación de un nuevo estudiante es una de las tareas más frecuentes del administrador. A continuación se detalla el proceso completo:"),
    imageParagraph(`${IMGS}/guia_crear_estudiante.png`, 480),
    caption("Figura 3. Flujo completo para crear un nuevo estudiante."),
    ...paso(1, "Acceder al módulo de Estudiantes", "Desde el menú lateral, haga clic en \"Estudiantes\". Se mostrará la lista de estudiantes registrados."),
    ...paso(2, "Hacer clic en \"Nuevo Estudiante\"", "En la esquina superior derecha de la tabla, localice el botón \"Nuevo Estudiante\" (generalmente con un ícono de \"+\") y haga clic. Se abrirá un formulario en blanco."),
    ...paso(3, "Completar campos obligatorios", "Llene los siguientes campos, todos obligatorios:"),
    bullet("Carnet: identificador único del estudiante. Debe seguir el formato institucional (ej: EST-2026-0001). No se permiten duplicados."),
    bullet("Nombre: nombres del estudiante (sin apellidos)."),
    bullet("Apellido: apellidos del estudiante."),
    bullet("Carrera: seleccione del desplegable la carrera del estudiante."),
    bullet("Correo: correo electrónico institucional. Debe tener formato válido (ej: estudiante@unahur.edu)."),
    bullet("Universidad: pre-rellenado con \"Universidad Nacional Multidisciplinaria Ricardo Morales Avilés\". No modificar."),
    ...paso(4, "Completar campos opcionales", "Los siguientes campos son opcionales pero recomendados:"),
    bullet("Teléfono: número de contacto del estudiante."),
    bullet("Foto: imagen del estudiante en formato JPG o PNG. Se almacenará como base64. Tamaño máximo recomendado: 500 KB."),
    bullet("Color de tarjeta: seleccione entre 6 colores disponibles (azul, verde, morado, rojo, naranja, gris). Por defecto: azul."),
    bullet("Plantilla: seleccione entre 6 plantillas de credencial (minimalista, zona-verde, clásico, moderno, corporativo, personalizado). Por defecto: minimalista."),
    ...paso(5, "Revisar la información", "Antes de guardar, revise que toda la información sea correcta. Verifique especialmente el carnet, ya que no se podrá modificar fácilmente después (es la clave primaria del estudiante)."),
    ...paso(6, "Hacer clic en \"Guardar\"", "Presione el botón \"Guardar\" en la parte inferior del formulario. El sistema validará todos los campos."),
    ...paso(7, "Verificar el guardado", "Si todo es correcto, verá un mensaje de \"Estudiante creado exitosamente\" y el estudiante aparecerá al inicio de la lista. Adicionalmente, el sistema generará automáticamente el código QR asociado al carnet."),
    spacer(),
    advertenciaBox("El carnet del estudiante debe ser único. Si intenta crear un estudiante con un carnet ya existente, el sistema mostrará un error y no permitirá el guardado. Verifique siempre la unicidad antes de intentar crear un nuevo estudiante."),
    notaBox("El estado inicial del estudiante será \"activo\". Si necesita suspender temporalmente a un estudiante (por ejemplo, por sanción disciplinaria), puede cambiar el estado posteriormente editando el registro."),

    h2("3.4 Editar un Estudiante"),
    p("Para modificar la información de un estudiante existente:"),
    ...paso(1, "Localizar el estudiante", "Use la búsqueda o los filtros para encontrar al estudiante en la lista."),
    ...paso(2, "Hacer clic en \"Editar\"", "En la columna de acciones de la fila del estudiante, haga clic en el ícono de editar (generalmente un lápiz). Se abrirá el formulario con los datos actuales."),
    ...paso(3, "Modificar los campos necesarios", "Realice los cambios en los campos que requiera actualizar. Tenga en cuenta las mismas validaciones que al crear."),
    ...paso(4, "Guardar los cambios", "Presione \"Guardar\". El sistema validará y, si todo es correcto, mostrará un mensaje de éxito."),
    spacer(),
    advertenciaBox("Tenga especial cuidado al modificar el campo \"estado\". Cambiar un estudiante a \"suspendido\" o \"inactivo\" bloqueará inmediatamente su capacidad de registrar asistencia. Esta acción debe usarse solo cuando haya una razón institucional válida."),

    h2("3.5 Eliminar un Estudiante"),
    p("La eliminación de un estudiante es una acción permanente que borra tanto el registro del estudiante como todos sus registros de asistencia históricos. Esta acción no se puede deshacer."),
    ...paso(1, "Localizar el estudiante", "Use la búsqueda para encontrar al estudiante."),
    ...paso(2, "Hacer clic en \"Eliminar\"", "En la columna de acciones, haga clic en el ícono de eliminar (generalmente un papelera)."),
    ...paso(3, "Confirmar la eliminación", "Aparecerá un diálogo de confirmación advirtiendo que la acción es irreversible y que se eliminarán también los registros de asistencia asociados. Escriba el nombre del estudiante o haga clic en \"Confirmar\" según el diálogo."),
    ...paso(4, "Verificar eliminación", "El estudiante desaparecerá de la lista. Si necesita mantener el historial pero bloquear nuevos registros, considere cambiar el estado a \"inactivo\" en lugar de eliminar."),
    spacer(),
    advertenciaBox("La eliminación de un estudiante es IRREVERSIBLE. Antes de eliminar, verifique que no necesitará el historial de asistencia del estudiante para fines institucionales, auditorías, o reportes oficiales. Como alternativa más segura, considere cambiar el estado a \"inactivo\" o \"suspendido\", lo cual bloquea nuevos registros pero conserva el historial."),

    h2("3.6 Generar Credenciales con QR"),
    p("Una vez creado el estudiante, puede generar su credencial física con el código QR que será escaneado por los guardias. El sistema ofrece seis plantillas de credencial:"),
    tableTitle("Tabla 4. Plantillas de credencial disponibles"),
    threeLineTable(
      ["Plantilla", "Descripción", "Casos de uso recomendados"],
      [
        ["Minimalista", "Diseño limpio, fondo blanco, datos esenciales", "Carnets institucionales estándar"],
        ["Zona Verde", "Acentos verdes, ideal para carreras agroambientales", "Estudiantes de Agronomía, recursos naturales"],
        ["Clásico", "Diseño tradicional con bordes y sellos", "Ceremonias oficiales, eventos institucionales"],
        ["Moderno", "Tipografía sans-serif, gradientes sutiles", "Carnets para eventos tecnológicos"],
        ["Corporativo", "Estilo empresarial, paleta azul corporativa", "Personal administrativo, docentes"],
        ["Personalizado", "Diseño subido por el administrador", "Credenciales especiales con logo de carrera"],
      ],
      [22, 38, 40]
    ),
    p("Para generar la credencial de un estudiante:"),
    ...paso(1, "Localizar el estudiante", "Use la búsqueda para encontrar al estudiante en la lista."),
    ...paso(2, "Hacer clic en \"Generar Credencial\"", "En la columna de acciones, haga clic en el ícono de credencial (generalmente un carnet o ID)."),
    ...paso(3, "Seleccionar plantilla", "Si el estudiante ya tiene una plantilla asignada, se usará esa. Si no, elija una de las seis disponibles."),
    ...paso(4, "Vista previa", "El sistema mostrará una vista previa de la credencial con los datos del estudiante y el código QR."),
    ...paso(5, "Descargar o imprimir", "Haga clic en \"Descargar\" para obtener un archivo PDF de la credencial, o en \"Imprimir\" para enviarla directamente a la impresora."),
    tipBox("Para imprimir credenciales en lote (varios estudiantes a la vez), use la opción \"Exportar credenciales\" disponible en la parte superior de la lista de estudiantes. Esta opción genera un PDF con todas las credenciales listas para imprimir en formato trenchera."),
  ];
}

module.exports = {
  buildCapitulo2, buildCapitulo3,
};
