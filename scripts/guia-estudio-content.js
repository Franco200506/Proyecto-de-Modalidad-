/**
 * guia-estudio-content.js — Guía de estudio: todo lo que se usó en el proyecto,
 * separado por Frontend, Backend, Base de Datos, y Herramientas.
 * Pensado para estudiar antes de la presentación.
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

const AZUL = "009DD5";
const VERDE = "5AB24B";

// ============================================================
// INTRODUCCIÓN
// ============================================================
function buildIntroduccion() {
  return [
    h1("Guía de Estudio para la Presentación"),
    p("Este documento resume todo lo que se utilizó para construir el Sistema de Control de Asistencia Estudiantil por Código QR, organizado por capítulos: Frontend, Backend, Base de Datos, Tiempo Real, PWA y Seguridad. Cada sección explica qué tecnología se usó, para qué sirve, y por qué se eligió. Está diseñado para estudiar antes de la defensa del proyecto."),
    p("El sistema se divide en tres roles: Administrador (gestiona todo desde la computadora), Guardia (escanea QR desde un dispositivo móvil) y Estudiante (ve su carnet digital e historial desde su celular). Toda la aplicación funciona desde el navegador web, sin necesidad de instalar nada."),
  ];
}

// ============================================================
// CAPÍTULO 1: FRONTEND
// ============================================================
function buildFrontend() {
  return [
    h1("1. Frontend — Lo que ve el usuario"),

    h2("1.1 Next.js 16 (Framework principal)"),
    p("Next.js es el framework que une el frontend y el backend en un solo proyecto. En lugar de tener un proyecto separado para la interfaz visual y otro para el servidor, Next.js permite tener todo junto. Esto simplifica el despliegue porque solo se necesita un servidor."),
    p("Versión utilizada: Next.js 16 con App Router. El App Router es el sistema nuevo de enrutamiento que organiza las páginas por carpetas. Por ejemplo, la carpeta src/app/api/ contiene los endpoints del servidor, y la carpeta src/views/ contiene las pantallas que ve el usuario."),
    bullet("Permite Server-Side Rendering (SSR): la página se renderiza en el servidor antes de enviarla al navegador, lo que hace que cargue más rápido."),
    bullet("Incluye API Routes: se pueden crear endpoints REST directamente en el proyecto, sin necesidad de un servidor separado."),
    bullet("Modo standalone: genera un bundle optimizado para producción que no necesita toda la carpeta node_modules."),

    h2("1.2 React 18 (Biblioteca de interfaz)"),
    p("React es la biblioteca que permite construir interfaces de usuario con componentes. Un componente es una pieza reutilizable de la interfaz, como un botón, una tabla o un formulario. En el proyecto, cada pantalla (Dashboard, Lector QR, Carnet del Estudiante) es un componente de React."),
    p("React usa \"hooks\" para manejar el estado y los efectos. Los hooks principales que se usaron son:"),
    bullet("useState: guarda valores que cambian, como el texto que el usuario escribe en un input."),
    bullet("useEffect: ejecuta código cuando el componente se monta o cambia, como cargar datos del servidor al abrir una pantalla."),
    bullet("useCallback: memoriza funciones para evitar que se recreen innecesariamente."),
    bullet("useRef: guarda referencias a elementos del DOM, como la conexión WebSocket."),

    h2("1.3 TypeScript (Lenguaje de programación)"),
    p("TypeScript es JavaScript con tipado estático. Esto significa que cada variable, función y objeto tiene un tipo definido (string, number, boolean, etc.). Si intentas asignar un string a una variable que debería ser un número, TypeScript te avisa antes de ejecutar el código."),
    p("Esto reduce los errores en producción porque el compilador verifica que todo esté correcto antes de ejecutar. En el proyecto, todos los archivos terminan en .tsx (TypeScript + React) o .ts (TypeScript puro)."),

    h2("1.4 Tailwind CSS 4 (Estilos)"),
    p("Tailwind CSS es un framework de estilos que usa clases de utilidad. En lugar de escribir CSS personalizado, se usan clases predefinidas como \"p-4\" (padding de 4 unidades) o \"text-center\" (texto centrado). Esto hace que el desarrollo sea más rápido y consistente."),
    p("En el proyecto se usó Tailwind para los estilos base, pero muchas vistas usan estilos inline (style={{ }}) para personalización fina. La paleta de colores corporativa de la universidad se aplicó en todo el sistema: azul #009DD5, verde #5AB24B y gris #706F6F."),

    h2("1.5 Lucide React (Iconos)"),
    p("Lucide React es una biblioteca de iconos SVG. Proporciona iconos como User, Lock, QrCode, Calendar, etc. Son ligeros (no pesan como imágenes) y se pueden personalizar con colores y tamaños. Se usaron en botones, menús, badges y paneles de información."),

    h2("1.6 Zustand (Estado global)"),
    p("Zustand es una biblioteca para manejar el estado global de la aplicación. Cuando el usuario cambia de pantalla (por ejemplo, de Dashboard a Estudiantes), Zustand guarda la pantalla actual para que todos los componentes sepan qué mostrar. Es más simple que Redux (otra biblioteca popular) y suficiente para este proyecto."),
    p("En el proyecto se usa en src/lib/nav.ts para manejar la navegación entre vistas y el estado del sidebar (colapsado/expandido)."),

    h2("1.7 Vistas principales del Frontend"),
    tableTitle("Tabla 1. Vistas del sistema y su propósito"),
    threeLineTable(
      ["Vista", "Rol", "Función"],
      [
        ["LoginView", "Todos", "Pantalla de inicio de sesión con tabs Personal/Estudiante y botones demo"],
        ["DashboardView", "Admin", "Panel con KPIs en tiempo real y tabla de últimos registros"],
        ["EstudiantesView", "Admin", "Lista, búsqueda, creación, edición y eliminación de estudiantes"],
        ["LectorQrView", "Guardia", "Escáner de QR con cámara y panel de confirmación"],
        ["AsistenciaRapidaView", "Guardia", "Registro manual ingresando el carnet"],
        ["HorarioView", "Admin", "Configuración de hora de entrada (AM/PM) y tolerancia"],
        ["ReportesView", "Admin", "Filtros por fecha/carrera y exportación a Excel/Word"],
        ["GeneradorQrView", "Admin", "Generación de credenciales con QR en 6 plantillas"],
        ["UsuariosView", "Admin", "Gestión de usuarios admin y guardia"],
        ["EstudianteCarnetView", "Estudiante", "Carnet digital con foto, datos y QR grande"],
        ["EstudianteAsistenciaView", "Estudiante", "Historial con KPIs y descarga Excel/Word"],
      ],
      [24, 14, 62]
    ),
  ];
}

// ============================================================
// CAPÍTULO 2: BACKEND
// ============================================================
function buildBackend() {
  return [
    h1("2. Backend — El servidor y la lógica"),

    h2("2.1 API Routes de Next.js"),
    p("El backend del sistema no es un servidor separado. Es parte del mismo proyecto Next.js. Las API Routes son archivos TypeScript que viven en la carpeta src/app/api/ y manejan las peticiones HTTP (GET, POST, PUT, DELETE). Cada carpeta dentro de api/ es un endpoint."),
    p("Por ejemplo, el archivo src/app/api/asistencias/registrar/route.ts maneja el registro de asistencia. Cuando el guardia escanea un QR, el frontend envía una petición POST a /api/asistencias/registrar con el carnet del estudiante, y este archivo procesa la lógica: busca al estudiante, verifica que esté activo, evalúa la puntualidad, guarda el registro, y emite un evento WebSocket."),

    h2("2.2 Endpoints principales"),
    tableTitle("Tabla 2. Endpoints de la API del sistema"),
    threeLineTable(
      ["Endpoint", "Método", "Qué hace"],
      [
        ["/api/auth", "POST", "Login de admin/guardia con usuario y contraseña"],
        ["/api/auth-estudiante", "POST", "Login de estudiante con carnet y PIN"],
        ["/api/estudiantes", "GET/POST", "Listar o crear estudiantes"],
        ["/api/estudiantes/[id]", "PUT/DELETE", "Editar o eliminar estudiante"],
        ["/api/estudiantes/[id]/pin", "PUT", "Configurar PIN del estudiante"],
        ["/api/asistencias/registrar", "POST", "Registrar entrada o salida (QR o manual)"],
        ["/api/asistencias/reportes/general", "GET", "Reporte por rango de fechas"],
        ["/api/horario", "GET/PUT", "Ver o actualizar configuración de horario"],
        ["/api/dashboard/stats", "GET", "KPIs para el dashboard del admin"],
        ["/api/estudiante/carnet", "GET", "Datos del carnet digital del estudiante"],
        ["/api/estudiante/mi-asistencia", "GET", "Historial del estudiante + KPIs"],
        ["/api/estudiante/mi-asistencia/excel", "GET", "Descargar historial en Excel"],
        ["/api/estudiante/mi-asistencia/word", "GET", "Descargar historial en Word"],
        ["/api/qr/generar", "POST", "Generar código QR como imagen base64"],
      ],
      [36, 14, 50]
    ),

    h2("2.3 Autenticación con JWT"),
    p("JWT (JSON Web Token) es el método de autenticación. Cuando un usuario inicia sesión, el servidor genera un token (una cadena larga de caracteres) que contiene la información del usuario (id, username, rol). Este token se guarda en el localStorage del navegador y se envía en cada petición al servidor mediante el header Authorization: Bearer <token>."),
    p("El token tiene una validez de 24 horas. Después de ese tiempo, el usuario debe iniciar sesión nuevamente. El servidor no guarda ninguna sesión: cada petición es independiente (stateless), lo que facilita el escalado."),
    bullet("jsonwebtoken: librería para generar y verificar tokens JWT."),
    bullet("bcryptjs: librería para hashear contraseñas. Nunca se guardan en texto plano. Se usa un factor de costo 10, lo que hace que cada hash tome ~100ms en generarse, resistiendo ataques de fuerza bruta."),

    h2("2.4 Función evaluarPuntualidad()"),
    p("Es la función más importante del sistema. Recibe la fecha y hora del registro, consulta la configuración de horario (hora de entrada + tolerancia), y determina si el estudiante llegó 'puntual' o 'tardia'. Usa Intl.DateTimeFormat con timeZone: 'America/Guatemala' para interpretar correctamente la hora sin importar en qué zona horaria esté el servidor."),

    h2("2.5 Control de Acceso por Roles"),
    p("El sistema tiene dos funciones que controlan quién puede acceder a qué:"),
    bullet("requireAuth(req): verifica que el token JWT sea válido. Si no lo es, devuelve error 401."),
    bullet("requireRole(req, 'admin'): verifica además que el usuario tenga rol admin. Si no lo es, devuelve error 403. El admin puede acceder a todo; el guardia solo a escanear y registrar."),
    p("Esto se aplica al inicio de cada endpoint. El frontend también oculta botones y menús según el rol, pero la validación real está en el backend porque el frontend nunca debe ser la única barrera de seguridad."),
  ];
}

// ============================================================
// CAPÍTULO 3: BASE DE DATOS
// ============================================================
function buildBD() {
  return [
    h1("3. Base de Datos"),

    h2("3.1 Prisma ORM"),
    p("Prisma es un ORM (Object-Relational Mapper) que funciona como intermediario entre el código TypeScript y la base de datos. En lugar de escribir consultas SQL a mano, se usa el cliente de Prisma que tiene métodos como db.estudiante.findMany() o db.asistencia.create(). Prisma genera automáticamente el código tipado a partir del archivo schema.prisma, donde se definen las tablas y sus campos."),
    bullet("Type-safe: el compilador verifica que los campos existan antes de ejecutar."),
    bullet("Migraciones: prisma db push sincroniza el esquema con la base de datos."),
    bullet("Cliente generado: se ejecuta npx prisma generate para crear el código TypeScript."),

    h2("3.2 SQLite"),
    p("SQLite es el motor de base de datos. A diferencia de PostgreSQL o MySQL que requieren un servidor separado, SQLite es un archivo único (db/custom.db) que se accede directamente desde Node.js. Esto simplifica enormemente el despliegue y los backups: copiar el archivo es suficiente."),
    p("Se eligió SQLite porque el volumen de datos del sistema (unos 1000 estudiantes y 5000 registros) es perfectamente manejable. Si en el futuro se necesita escalar, Prisma permite migrar a PostgreSQL cambiando una sola línea en el archivo schema.prisma."),

    h2("3.3 Tablas del sistema"),
    tableTitle("Tabla 3. Tablas de la base de datos"),
    threeLineTable(
      ["Tabla", "Propósito", "Campos clave"],
      [
        ["Usuario", "Credenciales de admin y guardia", "username, password (hash), rol, estado"],
        ["Estudiante", "Datos personales del estudiante", "carnet (único), nombre, carrera, pin (hash), estado"],
        ["Asistencia", "Registro de cada entrada/salida", "carnet, fecha_hora, tipo, metodo, puntualidad"],
        ["HorarioConfig", "Configuración del horario", "hora_entrada, tolerancia_min, activo"],
      ],
      [18, 36, 46]
    ),
    p("La relación principal es Estudiante → Asistencia (1 a muchos): un estudiante puede tener muchos registros de asistencia. Si se elimina un estudiante, todos sus registros se eliminan automáticamente (onDelete: Cascade)."),
  ];
}

// ============================================================
// CAPÍTULO 4: TIEMPO REAL
// ============================================================
function buildTiempoReal() {
  return [
    h1("4. Tiempo Real (WebSocket)"),

    h2("4.1 Socket.io"),
    p("Socket.io es una biblioteca que permite comunicación bidireccional en tiempo real entre el servidor y el navegador. A diferencia de HTTP, donde el cliente debe pedir información al servidor, con WebSocket el servidor puede enviar datos al cliente en cualquier momento, sin que este los solicite."),
    p("En el sistema, cuando un guardia escanea un QR y registra una asistencia, el servidor emite un evento 'asistencia:registrada' que llega instantáneamente al dashboard del administrador (que actualiza los KPIs) y al teléfono del estudiante (que muestra una notificación y actualiza su historial). Todo esto sin que ningún usuario tenga que refrescar la página."),

    h2("4.2 Cómo funciona en el proyecto"),
    bullet("El servidor Socket.io corre en el puerto 3003 (separado de Next.js que corre en el 3000)."),
    bullet("Cuando se registra una asistencia, el endpoint llama a emitWebSocket() que envía un HTTP interno al servidor Socket.io."),
    bullet("Socket.io difunde el evento a todos los clientes conectados con io.emit()."),
    bullet("El frontend usa el hook useWebSocket() para escuchar eventos y ejecutar código cuando llegan."),
    bullet("El estudiante filtra los eventos por carnet: solo procesa los que corresponden a su propio carnet."),

    h2("4.3 Hook useWebSocket()"),
    p("Es un hook de React que gestiona la conexión Socket.io. Se conecta al servidor al montar el componente, expone los eventos mediante un callback, y limpia la conexión al desmontar. Tiene reconexión automática: si la conexión se cae, intenta reconectar cada 2 segundos hasta 10 veces."),
  ];
}

// ============================================================
// CAPÍTULO 5: PWA Y ROL ESTUDIANTE
// ============================================================
function buildPWA() {
  return [
    h1("5. PWA y App Móvil del Estudiante"),

    h2("5.1 Progressive Web App (PWA)"),
    p("Una PWA es una aplicación web que puede instalarse en el teléfono como una app nativa. El usuario abre el navegador, va a la URL del sistema, y el navegador ofrece la opción 'Instalar app'. Una vez instalada, aparece un ícono en la pantalla de inicio y se abre sin la barra del navegador, igual que una app descargada de la tienda."),
    p("Para que funcione como PWA, el sistema necesita:"),
    bullet("manifest.json: archivo que define el nombre, iconos, colores y orientación de la app."),
    bullet("Iconos en múltiples tamaños (72px a 512px) generados con Python y Pillow."),
    bullet("Metadatos en el HTML: theme-color, apple-mobile-web-app-capable, etc."),
    bullet("Logo oficial de la universidad en todos los iconos y pantallas."),

    h2("5.2 Carnet Digital del Estudiante"),
    p("El estudiante accede con su carnet y un PIN de 4-6 dígitos. Una vez dentro, ve su carnet digital: una tarjeta con su foto, nombre, carrera y un código QR grande que el guardia escaneará. No necesita llevar una credencial física: su teléfono es su carnet."),

    h2("5.3 Historial del Estudiante en Tiempo Real"),
    p("El estudiante puede ver su historial de asistencia: cuántas entradas, salidas, puntuales y tardías tiene. Cuando un guardia escanea su QR, la pantalla se actualiza automáticamente y aparece una notificación verde diciendo 'Entrada registrada a las 7:05 AM'. También puede descargar su historial en Excel o Word."),
  ];
}

// ============================================================
// CAPÍTULO 6: SEGURIDAD
// ============================================================
function buildSeguridad() {
  return [
    h1("6. Seguridad"),

    h2("6.1 Hash de Contraseñas con bcrypt"),
    p("Las contraseñas nunca se guardan en texto plano. Se usa bcrypt, un algoritmo que transforma la contraseña en un hash (una cadena irreversible de caracteres). Incluso si alguien accede a la base de datos, no puede ver las contraseñas originales. bcrypt usa un 'factor de costo' (10 en este proyecto) que determina cuántas veces se aplica el algoritmo: a mayor costo, más difícil de descifrar."),

    h2("6.2 Autenticación Stateless con JWT"),
    p("El servidor no guarda sesiones. Cada petición incluye el token JWT en el header, y el servidor lo verifica en cada request. Si el token es inválido o expiró (24 horas), se rechaza la petición. Esto facilita el escalado porque no hay estado que sincronizar entre servidores."),

    h2("6.3 Control de Acceso por Roles"),
    p("Cada endpoint verifica el rol del usuario antes de procesar la petición. El admin puede acceder a todo. El guardia solo puede escanear QR y registrar asistencias. El estudiante solo puede ver su propio carnet e historial. Esta validación está en el backend, no solo en el frontend."),

    h2("6.4 Protección del PIN del Estudiante"),
    p("El PIN del estudiante se hashea con bcrypt, igual que las contraseñas. El hash nunca se envía al frontend: el endpoint GET /api/estudiantes devuelve un campo booleano 'pin_habilitado' (true/false) en lugar del hash. Esto previene que alguien pueda extraer el hash y intentar descifrarlo."),

    h2("6.5 Validación de Entrada"),
    p("Todos los endpoints validan los datos de entrada antes de procesarlos. Por ejemplo, el carnet debe ser una cadena no vacía, el PIN debe tener 4-6 dígitos numéricos, el email debe tener formato válido. Prisma además sanitiza las consultas para prevenir inyección SQL."),
  ];
}

// ============================================================
// CAPÍTULO 7: HERRAMIENTAS Y LIBRERÍAS
// ============================================================
function buildHerramientas() {
  return [
    h1("7. Herramientas y Librerías Completas"),
    p("Esta es la lista completa de todo lo que se instaló y usó en el proyecto:"),

    h2("7.1 Frontend"),
    tableTitle("Tabla 4. Librerías del frontend"),
    threeLineTable(
      ["Librería", "Versión", "Para qué sirve"],
      [
        ["next", "16.x", "Framework full-stack (frontend + API)"],
        ["react", "18.x", "Biblioteca de UI con componentes"],
        ["react-dom", "18.x", "Renderizador de React en el navegador"],
        ["typescript", "5.x", "Lenguaje con tipado estático"],
        ["tailwindcss", "4.x", "Framework de estilos utility-first"],
        ["lucide-react", "0.x", "Iconos SVG ligeros"],
        ["zustand", "5.x", "Manejo de estado global"],
        ["html5-qrcode", "2.x", "Escaneo de QR con cámara del navegador"],
        ["socket.io-client", "4.x", "Cliente WebSocket para tiempo real"],
      ],
      [22, 12, 66]
    ),

    h2("7.2 Backend"),
    tableTitle("Tabla 5. Librerías del backend"),
    threeLineTable(
      ["Librería", "Versión", "Para qué sirve"],
      [
        ["prisma", "6.x", "ORM para acceder a la base de datos"],
        ["@prisma/client", "6.x", "Cliente generado por Prisma (tipado)"],
        ["bcryptjs", "2.x", "Hash de contraseñas y PINs"],
        ["jsonwebtoken", "9.x", "Generación y verificación de JWT"],
        ["socket.io", "4.x", "Servidor WebSocket para tiempo real"],
        ["qrcode", "1.x", "Generación de códigos QR como imágenes"],
        ["exceljs", "4.x", "Generación de archivos Excel (.xlsx)"],
        ["docx", "9.x", "Generación de archivos Word (.docx)"],
      ],
      [22, 12, 66]
    ),

    h2("7.3 Base de Datos"),
    bullet("SQLite: motor de base de datos embebido, archivo único (db/custom.db)."),
    bullet("Prisma Studio: interfaz visual para explorar y editar datos (npx prisma studio)."),

    h2("7.4 Herramientas de Desarrollo"),
    tableTitle("Tabla 6. Herramientas de desarrollo"),
    threeLineTable(
      ["Herramienta", "Para qué sirve"],
      [
        ["Node.js 22 LTS", "Entorno de ejecución de JavaScript en el servidor"],
        ["npm", "Gestor de paquetes (instalar librerías)"],
        ["tsx", "Ejecutar scripts TypeScript sin compilar"],
        ["Playwright", "Automatización de capturas de pantalla para documentación"],
        ["graphviz + Python", "Generación de diagramas (arquitectura, ER, casos de uso)"],
        ["Pillow (Python)", "Generación de iconos PWA y compresión de imágenes"],
        ["Git", "Control de versiones"],
      ],
      [28, 72]
    ),
  ];
}

// ============================================================
// CAPÍTULO 8: PREGUNTAS FRECUENTES DE LA DEFENSA
// ============================================================
function buildDefensa() {
  return [
    h1("8. Posibles Preguntas de la Defensa"),
    p("Estas son preguntas que te pueden hacer durante la presentación, con respuestas preparadas:"),

    h2("¿Por qué eligieron Next.js y no un framework separado para frontend y backend?"),
    p("Porque Next.js permite tener frontend y API en un solo proyecto, lo que simplifica el despliegue. No necesitamos dos servidores ni dos repositorios. Además, el modo standalone genera un bundle optimizado para producción."),

    h2("¿Por qué SQLite y no PostgreSQL o MySQL?"),
    p("Porque el volumen de datos es pequeño (unos 1000 estudiantes y 5000 registros). SQLite no requiere un servidor separado: es un archivo que se copia fácilmente para backup. Si el sistema crece, Prisma permite migrar a PostgreSQL cambiando una línea."),

    h2("¿Cómo funciona la actualización en tiempo real?"),
    p("Con WebSocket mediante Socket.io. Cuando el guardia registra una asistencia, el servidor emite un evento que llega instantáneamente al dashboard del admin y al teléfono del estudiante. Sin refrescar la página."),

    h2("¿Cómo aseguraron que la puntualidad se calcule correctamente?"),
    p("Inicialmente hubo un bug de zona horaria: el servidor corría en UTC y marcaba todo como puntual. Se corrigió usando Intl.DateTimeFormat con timeZone: 'America/Guatemala', que interpreta la hora correctamente sin importar la zona del servidor."),

    h2("¿Cómo se protegen las contraseñas?"),
    p("Con bcrypt, un algoritmo de hashing que transforma la contraseña en una cadena irreversible. El hash se guarda en la base de datos, nunca la contraseña original. El factor de costo 10 hace que cada hash tome ~100ms, resistiendo ataques de fuerza bruta."),

    h2("¿Qué es una PWA y por qué la usaron?"),
    p("Progressive Web App. Es una web que se instala como app nativa en el teléfono. Se eligió porque el estudiante no necesita descargar nada de la tienda: abre el navegador, instala, y ya tiene su carnet digital con QR."),

    h2("¿Cuáles son los tres roles del sistema?"),
    p("Administrador: gestiona estudiantes, horarios, reportes y usuarios. Guardia: escanea QR y registra entradas/salidas. Estudiante: ve su carnet digital e historial de asistencia desde su móvil."),

    h2("¿Qué pasa si el QR no funciona?"),
    p("El guardia puede usar el Registro Rápido Manual: escribe el carnet del estudiante manualmente, el sistema lo busca, y registra la asistencia igual que con QR. La puntualidad se evalúa igual."),
  ];
}

module.exports = {
  buildIntroduccion, buildFrontend, buildBackend, buildBD,
  buildTiempoReal, buildPWA, buildSeguridad, buildHerramientas, buildDefensa,
};
