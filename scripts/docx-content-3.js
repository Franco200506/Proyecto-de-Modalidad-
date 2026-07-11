/**
 * docx-content-3.js — Capítulos 6, 7, 8 (Flujo QR, Roles, Puntualidad)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const IMGS = "/home/z/my-project/download/imgs";

// ============================================================
// CAPÍTULO 6: FLUJO DE REGISTRO POR QR
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Flujo de Registro por Código QR"),
    p("Este capítulo describe paso a paso el proceso completo de registro de asistencia mediante el escaneo de un código QR, desde que el guardia enfoca la cámara hasta que el dashboard administrativo se actualiza. Es el flujo central del sistema y conviene entenderlo en detalle para depurar problemas o extender funcionalidades."),

    imageParagraph(`${IMGS}/diagrama_flujo_qr.png`, 540),
    caption("Figura 3. Diagrama de flujo del registro de asistencia por QR. Los nodos en forma de diamante representan decisiones; los óvalos rojos indican salidas por error; el óvalo verde indica finalización exitosa."),

    h2("6.1 Paso 1: Captura del QR con la Cámara"),
    p("El guardia accede a la vista LectorQrView.tsx desde su navegador. Al hacer clic en el botón \"Iniciar escáner\", se carga dinámicamente la librería html5-qrcode mediante import() y se instancia Html5QrcodeScanner, que solicita permiso de cámara al navegador. Una vez concedido, la cámara comienza a capturar frames en tiempo real y se ejecuta un algoritmo de detección de QR sobre cada frame. Cuando se detecta un QR válido, se dispara el callback onScan con el texto decodificado."),

    h2("6.2 Paso 2: Extracción del Carnet"),
    p("El texto decodificado del QR es exactamente el carnet del estudiante, por ejemplo \"EST-2026-0001\". La vista valida que el texto tenga el formato esperado (cadena no vacía que contenga al menos un guion) y lo almacena en el estado de React. Inmediatamente se pausa el escáner para evitar lecturas duplicadas y se muestra un panel de confirmación con los datos del estudiante."),

    h2("6.3 Paso 3: Petición al Endpoint /api/asistencias/registrar"),
    p("La vista construye el payload { carnet, metodo: 'qr' } y envía una petición POST al endpoint /api/asistencias/registrar, incluyendo el token JWT en el header Authorization. El token fue obtenido en el login y se mantiene en localStorage. La función apiFetch del módulo src/lib/api-client.ts centraliza la lógica de añadir el header y manejar errores 401 (token expirado)."),

    h2("6.4 Paso 4: Validación de Autenticación"),
    p("En el servidor, la primera línea del handler POST es requireAuth(req), que extrae el token del header, lo verifica con jwt.verify(), y devuelve el payload decodificado o un error 401/403. Si el token es inválido, la petición se interrumpe inmediatamente y el frontend recibe un error que redirige al login."),

    h2("6.5 Paso 5: Búsqueda del Estudiante"),
    p("Con el carnet recibido en el cuerpo, se ejecuta db.estudiante.findUnique({ where: { carnet } }) a través de Prisma. Si no se encuentra el estudiante, se devuelve 404 con un mensaje descriptivo. Si se encuentra, se procede a verificar su estado."),

    h2("6.6 Paso 6: Verificación de Estado del Estudiante"),
    p("El sistema solo permite registrar asistencia a estudiantes con estado='activo'. Si el estudiante está 'suspendido' o 'inactivo', se devuelve 403 con el mensaje \"Acceso denegado. Estudiante {estado}\". Esto permite suspender estudiantes sin eliminarlos, manteniendo el historial pero bloqueando nuevos registros."),

    h2("6.7 Paso 7-8: Auto-detección de Tipo (Entrada/Salida)"),
    p("Si el cliente no especificó explícitamente el tipo en el cuerpo de la petición, el servidor lo auto-detecta. Para ello, busca si existe un registro de asistencia exitoso para el mismo carnet en el día actual: si no existe, se asume 'entrada'; si existe y el último fue 'entrada', se asume 'salida'. Esta lógica permite que el guardia solo escanee el QR sin tener que decidir el tipo manualmente, acelerando el proceso."),

    h2("6.8 Paso 9: Evaluación de Puntualidad"),
    p("Únicamente cuando tipo='entrada' se ejecuta la función evaluarPuntualidad(new Date()) importada de /api/horario/route.ts. Esta función consulta la configuración activa de HorarioConfig, calcula la hora límite (hora_entrada + tolerancia_min), y compara la hora actual contra ese límite. El resultado es 'puntual' o 'tardia'. Para tipo='salida', el campo puntualidad se guarda directamente como 'puntual' (no aplica). El detalle del algoritmo y el bug encontrado se documenta en el Capítulo 9."),

    h2("6.9 Paso 10: Persistencia en Base de Datos"),
    p("Se ejecuta db.asistencia.create() con los datos: id_estudiante, carnet, tipo, metodo, estado='exitoso' y puntualidad calculada. Prisma genera el INSERT SQL correspondiente y lo ejecuta sobre SQLite. El include: { estudiante: { select: { nombre, apellido, carrera } } } hace que la respuesta incluya los datos del estudiante en la misma consulta, evitando una segunda petición."),

    h2("6.10 Paso 11: Emisión del Evento WebSocket"),
    p("Inmediatamente después de la inserción en base de datos, se llama a emitWebSocket('asistencia:registrada', payload) del módulo src/lib/ws-emit.ts. Esta función hace un fetch interno al servidor Socket.io que corre en localhost:3003/emit, enviando el evento y el payload. El servidor Socket.io recibe esta solicitud y difunde el evento a todos los clientes conectados mediante io.emit(). El payload incluye: id, carnet, tipo, metodo, puntualidad, fecha_hora, nombre, apellido y carrera del estudiante."),

    h2("6.11 Paso 12: Respuesta HTTP al Cliente"),
    p("El endpoint devuelve HTTP 201 Created con el cuerpo JSON del registro recién creado, incluyendo el campo puntualidad. El frontend recibe esta respuesta y actualiza la interfaz."),

    h2("6.12 Paso 13: Actualización de la Interfaz del Guardia"),
    p("En la vista LectorQrView, se muestra un panel de confirmación en dos pasos: primero los datos del estudiante con un botón de confirmación, y después del registro exitoso, un mensaje destacado con el badge TARDÍA (fondo amarillo) o PUNTUAL (fondo verde) según corresponda. El historial del día en la parte inferior se actualiza automáticamente con el nuevo registro al inicio de la lista."),

    h2("6.13 Paso 14: Actualización en Tiempo Real del Dashboard"),
    p("En paralelo (asíncrono), el dashboard del administrador recibe el evento WebSocket 'asistencia:registrada' a través del hook useWebSocket. El handler del evento incrementa los KPIs correspondientes (entradas, tardías) y agrega el registro al inicio de la tabla de \"últimos registros\". Todo esto ocurre sin que el administrador tenga que refrescar la página, gracias a la arquitectura WebSocket descrita en el Capítulo 3."),
  ];
}

// ============================================================
// CAPÍTULO 7: FLUJO DE ROLES Y PERMISOS
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: Flujo de Roles y Permisos"),
    p("El sistema implementa dos roles de usuario con conjuntos de permisos diferenciados: administrador (admin) y guardia. La autorización se aplica tanto en el frontend (controlando qué vistas y botones se muestran) como en el backend (verificando el rol del token JWT en cada endpoint). Esta doble validación es importante porque el frontend nunca debe ser la única barrera de seguridad: cualquier usuario podría llamar a los endpoints directamente con un token válido."),

    imageParagraph(`${IMGS}/diagrama_roles.png`, 580),
    caption("Figura 4. Diagrama de roles y permisos. El nodo central representa el login; las ramas muestran las vistas accesibles por cada rol y los endpoints que pueden consumir."),

    h2("7.1 Rol Administrador (admin)"),
    p("El administrador tiene acceso completo al sistema. Puede gestionar estudiantes (crear, editar, eliminar), configurar el horario oficial de entrada, ver el dashboard con KPIs en tiempo real, generar reportes en Excel y Word, generar credenciales estudiantiles con seis plantillas distintas, gestionar usuarios del sistema (crear nuevos admins o guardias), y hacer todo lo que un guardia puede hacer (escanear QR, registro rápido manual)."),
    p("Las vistas exclusivas del administrador son: DashboardView, EstudiantesView, HorarioView, ReportesView, CredencialesView y UsuariosView. El acceso a estas vistas está controlado por el componente AuthGuard del contexto de autenticación, que redirige al login si el rol no coincide."),

    h2("7.2 Rol Guardia (guardia)"),
    p("El guardia es el usuario operativo que está en el portón de entrada. Su función principal es escanear los códigos QR de los estudiantes que ingresan y, eventualmente, registrar salidas. También puede usar el registro rápido manual cuando el QR no funciona (estudiante olvidó la credencial, código dañado, etc.) y exportar el historial del día en curso a Excel o Word."),
    p("Las vistas accesibles al guardia son: LectorQrView y AsistenciaRapidaView. No puede gestionar estudiantes, ni configurar horario, ni ver el dashboard completo con KPIs, ni gestionar usuarios."),

    h2("7.3 Matriz de Permisos"),
    p("La siguiente tabla detalla, para cada endpoint del sistema, qué roles pueden acceder. Esta matriz está implementada en el código mediante las funciones requireAuth (cualquier rol autenticado) y requireRole(req, 'admin') (solo admin)."),
    tableTitle("Tabla 7. Matriz de permisos por endpoint"),
    threeLineTable(
      ["Endpoint", "Público", "Guardia", "Admin", "Helper utilizado"],
      [
        ["POST /api/auth/login", "Sí", "—", "—", "(sin auth)"],
        ["GET /api/estudiantes", "No", "Sí", "Sí", "requireAuth"],
        ["POST /api/estudiantes", "No", "No", "Sí", "requireRole(admin)"],
        ["PUT /api/estudiantes/[id]", "No", "No", "Sí", "requireRole(admin)"],
        ["DELETE /api/estudiantes/[id]", "No", "No", "Sí", "requireRole(admin)"],
        ["POST /api/asistencias/registrar", "No", "Sí", "Sí", "requireAuth"],
        ["GET /api/asistencias/reportes/*", "No", "Sí", "Sí", "requireAuth"],
        ["GET /api/horario", "No", "Sí", "Sí", "requireAuth"],
        ["PUT /api/horario", "No", "No", "Sí", "requireRole(admin)"],
        ["GET /api/dashboard/stats", "No", "Sí", "Sí", "requireAuth"],
        ["GET /api/usuarios", "No", "No", "Sí", "requireRole(admin)"],
        ["POST /api/usuarios", "No", "No", "Sí", "requireRole(admin)"],
      ],
      [40, 12, 12, 12, 24]
    ),

    h2("7.4 Implementación Técnica de la Autorización"),
    p("La autorización se implementa en el módulo src/lib/auth.ts mediante dos funciones: requireAuth(req) que verifica que el token JWT sea válido y esté presente, y requireRole(req, role) que además verifica que el rol del usuario coincida con el requerido. Ambas funciones devuelven el payload decodificado si la autorización es exitosa, o un objeto con un Response de error (401 o 403) que el handler debe retornar inmediatamente."),
    p("Una característica importante es que el rol admin tiene bypass total: si requireRole(req, 'guardia') es llamado y el usuario es admin, la autorización se concede igualmente. Esto permite que el administrador pueda usar funcionalidades de guardia sin necesidad de tener una cuenta separada. La implementación es una simple verificación: if (auth.rol === 'admin') return auth."),
  ];
}

// ============================================================
// CAPÍTULO 8: SISTEMA DE PUNTUALIDAD
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: Implementación del Sistema de Puntualidad"),
    p("El sistema de puntualidad es una de las funcionalidades centrales del proyecto. Su objetivo es clasificar automáticamente cada registro de entrada como PUNTUAL o TARDÍA según una hora oficial de entrada configurable y una tolerancia en minutos. Este capítulo describe el modelo de datos, la lógica del algoritmo, la interfaz de configuración y la persistencia del resultado."),

    h2("8.1 Modelo de Datos: HorarioConfig"),
    p("La configuración del horario se almacena en la tabla HorarioConfig, que mantiene un único registro activo a la vez. Los campos clave son: hora_entrada (formato HH:MM en 24 horas, ej: '07:00' para 7 AM o '19:00' para 7 PM), y tolerancia_min (número entero entre 0 y 120 que representa los minutos de gracia antes de considerar una entrada como tardía)."),
    p("Por ejemplo, con hora_entrada='07:00' y tolerancia_min=15, la hora límite para llegar puntual es 07:15. Una entrada a las 07:10 se marcará como PUNTUAL, mientras que una a las 07:20 se marcará como TARDÍA. Una entrada a las 06:45 (antes de la hora oficial) también se considera PUNTUAL."),

    h2("8.2 Función evaluarPuntualidad()"),
    p("La lógica de evaluación está centralizada en la función evaluarPuntualidad(fechaHora: Date) exportada desde src/app/api/horario/route.ts. Esta función recibe la fecha y hora del registro (típicamente new Date() al momento del registro) y devuelve la cadena 'puntual' o 'tardia'."),
    p("El algoritmo, en su versión final corregida (ver Capítulo 9 para el detalle del bug y su fix), funciona así:"),
    bullet("Consulta la configuración activa de HorarioConfig desde la base de datos."),
    bullet("Obtiene los componentes de fecha y hora (año, mes, día, hora, minuto) de la fecha del registro, interpretados en la zona horaria America/Guatemala, usando Intl.DateTimeFormat."),
    bullet("Construye un timestamp UTC que representa \"hoy a las hora_entrada:minuto en hora Guatemala\" sumando 6 horas al offset (Guatemala es UTC-6, sin horario de verano desde 2006)."),
    bullet("Calcula el límite tardío sumando tolerancia_min minutos al timestamp anterior."),
    bullet("Compara el timestamp del registro contra el límite: si registro > límite, devuelve 'tardia'; en caso contrario, 'puntual'."),

    h2("8.3 Persistencia del Resultado"),
    p("El resultado de evaluarPuntualidad() se guarda directamente como valor del campo puntualidad en la tabla Asistencia en el momento de la inserción. Esto significa que el valor queda \"congelado\" en el registro histórico: si posteriormente se cambia la configuración del horario, los registros anteriores conservan el valor calculado al momento del registro. Este comportamiento es importante para auditoría y reportes: un reporte de \"entradas tardías del mes pasado\" debe reflejar la política de puntualidad que estaba vigente en ese momento, no la actual."),
    p("Para los registros de tipo 'salida', el campo puntualidad se guarda con el valor por defecto 'puntual', ya que el concepto de tardía no aplica a las salidas. El frontend filtra y solo muestra el badge TARDÍA/PUNTUAL en los registros de tipo 'entrada'."),

    h2("8.4 Interfaz de Configuración: HorarioView"),
    p("La vista HorarioView.tsx proporciona una interfaz amigable para que el administrador configure el horario. La hora de entrada se captura con tres controles separados: un selector de hora en formato 12h (1-12), un selector de minutos en incrementos de 5 (00, 05, 10, ..., 55), y un par de botones AM/PM. Esta separación evita la ambigüedad del formato 24h para usuarios no técnicos."),
    p("Internamente, la vista convierte el formato 12h a 24h antes de enviarlo al endpoint PUT /api/horario. Por ejemplo, 7:00 PM se convierte a '19:00'. El sistema muestra en tiempo real la \"hora límite\" calculada (hora de entrada más tolerancia) para que el administrador pueda verificar visualmente el efecto de su configuración."),
    p("Adicionalmente, la vista incluye un panel explicativo con dos ejemplos visuales: un badge verde PUNTUAL con la descripción \"Entrada antes de las {hora límite}\" y un badge amarillo TARDÍA con la descripción \"Entrada después de las {hora límite}\". Esto elimina cualquier ambigüedad sobre cómo se aplicará la configuración."),

    h2("8.5 Visualización en las Vistas"),
    p("El estado de puntualidad se muestra visualmente en tres lugares principales del sistema:"),
    bullet("Panel de confirmación del escáner QR (LectorQrView): cuando se registra una entrada, se muestra un banner destacado con el texto \"ENTRADA TARDÍA\" en fondo amarillo si aplica, junto al badge correspondiente en la fila de detalles."),
    bullet("Historial del guardia (LectorQrView) y del registro rápido (AsistenciaRapidaView): cada fila de la tabla de historial muestra el badge TARDÍA o PUNTUAL debajo del tipo de registro, pero solo para entradas (las salidas no muestran badge)."),
    bullet("Dashboard del administrador (DashboardView): la tabla de \"últimos registros\" muestra el badge TARDÍA en color amarillo, y los KPIs incluyen un contador total de tardías del día."),
    p("Los estilos CSS para los badges están definidos en src/app/globals.css con las clases .badge-tardia (fondo amarillo #F5A623, texto blanco) y .badge-puntual (fondo verde #5AB24B, texto blanco)."),
  ];
}

module.exports = {
  buildCapitulo6, buildCapitulo7, buildCapitulo8,
};
