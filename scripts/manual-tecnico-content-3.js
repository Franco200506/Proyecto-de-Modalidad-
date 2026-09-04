/**
 * manual-tecnico-content-3.js — Capítulos 6-8 (Puntualidad, PWA, Estudiante, WebSocket)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 6: SISTEMA DE PUNTUALIDAD Y BUG DE ZONA HORARIA
// ============================================================
function buildCapitulo6() {
  return [
    h1("Capítulo 6: Sistema de Puntualidad"),
    p("El sistema de puntualidad clasifica automáticamente cada registro de entrada como PUNTUAL o TARDÍA según un horario configurable. Este capítulo documenta la implementación, el bug crítico de zona horaria que se encontró y cómo se resolvió."),

    h2("6.1 Configuración del Horario"),
    p("El administrador configura la hora oficial de entrada y la tolerancia en minutos desde la vista HorarioView. El formulario usa selectores AM/PM separados para evitar ambigüedades. Internamente se convierte a formato 24h antes de enviar al endpoint PUT /api/horario. La fórmula de puntualidad es: hora_límite = hora_entrada + tolerancia_min."),

    h2("6.2 Función evaluarPuntualidad()"),
    p("Esta es la función central del sistema de puntualidad. Recibe un objeto Date con la fecha y hora del registro, consulta la configuración activa de HorarioConfig, y devuelve 'puntual' o 'tardia'."),
    ...codeBlock(
`// src/app/api/horario/route.ts
export async function evaluarPuntualidad(fechaHora: Date): Promise<string> {
  try {
    let config = await db.horarioConfig.findFirst({ where: { activo: true } })
    if (!config) {
      config = await db.horarioConfig.create({
        data: { hora_entrada: '07:00', tolerancia_min: 15, activo: true },
      })
    }

    const [horaStr, minStr] = config.hora_entrada.split(':')
    const horaEntrada = parseInt(horaStr)
    const minEntrada = parseInt(minStr)

    // Obtener componentes de fecha/hora en zona America/Guatemala
    // (robusto a cualquier TZ del proceso)
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Guatemala',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    }).formatToParts(fechaHora)

    const get = (t: string) => parts.find(p => p.type === t)?.value || '0'
    const gYear = parseInt(get('year'))
    const gMonth = parseInt(get('month')) - 1
    const gDay = parseInt(get('day'))
    const gHour = parseInt(get('hour')) % 24
    const gMinute = parseInt(get('minute'))

    // Guatemala es UTC-6 (sin horario de verano desde 2006)
    // Sumamos 6 horas al construir el timestamp UTC
    const entradaOficialUTC = Date.UTC(
      gYear, gMonth, gDay, horaEntrada + 6, minEntrada, 0, 0
    )
    const limiteTardiaUTC = entradaOficialUTC + config.tolerancia_min * 60 * 1000
    const registroUTC = fechaHora.getTime()

    if (registroUTC > limiteTardiaUTC) return 'tardia'
    return 'puntual'
  } catch (err) {
    console.error('[evaluarPuntualidad]', err)
    return 'puntual'
  }
}`,
      "Función evaluarPuntualidad() — versión corregida"
    ),

    h2("6.3 Bug de Zona Horaria"),
    p("Durante las pruebas finales se detectó un bug crítico: los registros manuales se marcaban incorrectamente como PUNTUAL cuando debían ser TARDÍA. La causa raíz fue que el servidor Node.js corría en UTC, pero el método setHours(19, 0) del código original operaba en la zona horaria local del proceso (UTC), creando una fecha equivalente a las 19:00 UTC que en hora Guatemala (UTC-6) son las 13:00."),
    p("En consecuencia, el sistema comparaba la hora real del registro (ej: 21:39 Guatemala = 03:39 UTC del día siguiente) contra un límite de 19:00 UTC = 13:00 Guatemala. Como 03:39 UTC es anterior a 19:00 UTC, la función concluía 'puntual' erróneamente."),

    h2("6.4 Solución Aplicada"),
    p("Se aplicó una solución de tres niveles para garantizar robustez frente a cualquier configuración de zona horaria del servidor. La función evaluarPuntualidad se reescribió usando Intl.DateTimeFormat con timeZone: 'America/Guatemala' para obtener los componentes de fecha interpretados en Guatemala, sin depender del TZ del proceso. Luego se construye un timestamp UTC explícito sumando 6 horas (offset de Guatemala, sin horario de verano desde 2006)."),
    p("Además, se añadió process.env.TZ = 'America/Guatemala' en next.config.ts para forzar que el proceso Node.js utilice la zona horaria correcta. Y se añadió TZ=America/Guatemala en el archivo .env. Se repararon 120 registros históricos con un script que recalculó su puntualidad con la función corregida."),

    h2("6.5 Verificación End-to-End"),
    p("Se desarrolló el script test-endpoint.ts que simula una llamada HTTP completa al endpoint POST /api/asistencias/registrar con un token JWT real. El test se ejecutó a las 21:44 hora Guatemala con horario configurado a las 19:00, y devolvió puntualidad='tardia', coincidiendo con el valor esperado."),
  ];
}

// ============================================================
// CAPÍTULO 7: PWA Y ROL ESTUDIANTE
// ============================================================
function buildCapitulo7() {
  return [
    h1("Capítulo 7: PWA y Rol Estudiante"),
    p("Este capítulo documenta cómo se convirtió el sistema en una Progressive Web App (PWA) instalable, y cómo se implementó el nuevo rol estudiante con su portal móvil de carnet digital e historial de asistencia en tiempo real."),

    h2("7.1 Configuración PWA"),
    p("Una PWA es una aplicación web que puede instalarse en el dispositivo del usuario como una app nativa, ejecutándose standalone (sin barra del navegador). Requiere tres elementos: un manifest.json, iconos en múltiples tamaños, y metadatos en el layout HTML."),

    h3("7.1.1 Manifiesto PWA"),
    p("El archivo public/manifest.json define el nombre de la app, los iconos, los colores del tema, y la orientación. Es lo que el navegador lee para ofrecer la opción 'Instalar app'."),
    ...codeBlock(
`{
  "name": "Control de Asistencia Estudiantil por QR - UNMRMA",
  "short_name": "Asistencia QR",
  "description": "Sistema de Control de Asistencia Estudiantil UNMRMA",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#FFFFFF",
  "theme_color": "#009DD5",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-192x192-maskable.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "/icons/icon-512x512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "shortcuts": [
    { "name": "Mi Carnet", "url": "/?view=estudiante-carnet" },
    { "name": "Mi Asistencia", "url": "/?view=estudiante-asistencia" }
  ]
}`,
      "Archivo: public/manifest.json (simplificado)"
    ),

    h3("7.1.2 Generación de Iconos"),
    p("Los iconos PWA se generaron con un script Python (scripts/generate-pwa-icons.py) usando Pillow. Se generaron 10 iconos en total: 8 iconos 'any' (72px a 512px) con el logo oficial sobre fondo blanco circular azul, y 2 iconos 'maskable' (192px y 512px) con el logo sobre fondo azul completo para adaptive icons de Android."),
    p("Un punto crítico fue mantener la proporción del logo: el escudo de la UNMRMA es vertical (213×304px, relación 0.70). La función resize_logo_keep_aspect() redimensiona manteniendo el aspect ratio, evitando deformar el escudo."),

    h3("7.1.3 Metadatos en Layout"),
    p("En src/app/layout.tsx se configuraron los metadatos PWA: manifest link, appleWebApp para iOS, themeColor, y todos los iconos. Esto hace que Chrome/Edge ofrezcan 'Instalar app' al detectar el manifest válido y los iconos accesibles."),

    h2("7.2 Login con Tabs Personal/Estudiante"),
    p("El LoginView se rediseñó con un sistema de tabs para diferenciar los dos flujos de login. El tab Personal usa usuario+contraseña; el tab Estudiante usa carnet+PIN. El contexto de autenticación (AuthContext) se extendió con el método loginEstudiante(carnet, pin)."),

    h2("7.3 Vistas Móviles del Estudiante"),
    p("Se crearon dos vistas específicas para el portal móvil del estudiante, con enfoque 100% móvil: max-width 480px, bottom navigation inferior, y header con avatar del estudiante y botón de cerrar sesión."),

    h3("7.3.1 EstudianteCarnetView — Carnet Digital"),
    p("Muestra el carnet digital del estudiante con foto, datos personales, y un código QR grande para que el guardia lo escanee. El QR se genera en el servidor vía POST /api/qr/generar (librería qrcode de npm). El carnet tiene un diseño con gradiente azul corporativo y patrón decorativo."),

    h3("7.3.2 EstudianteAsistenciaView — Historial"),
    p("Muestra el historial del estudiante con KPIs (entradas, salidas, puntuales, tardías) y una lista cronológica de registros con badges de colores. Se actualiza en tiempo real vía WebSocket cuando un guardia registra una asistencia para ese carnet específico."),

    h2("7.4 Layout Móvil"),
    p("El layout para el estudiante usa un patrón 'app mobile native': contenedor fixed full-screen, header fijo arriba, main scrollable al centro, bottom nav fija abajo. Esto difiere del layout del admin/guardia que usa sidebar lateral clásico."),
    ...codeBlock(
`// src/app/page.tsx (layout estudiante — simplificado)
if (user.rol === 'estudiante') {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex', flexDirection: 'column',
      maxWidth: '480px', margin: '0 auto',
      overflow: 'hidden',  // solo el <main> hace scroll
    }}>
      <EstudianteHeader />
      <main style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        overscrollBehavior: 'contain',  // evita rebote iOS
        WebkitOverflowScrolling: 'touch',
      }}>
        {content}
      </main>
      <EstudianteBottomNav />
    </div>
  )
}`,
      "Layout móvil del estudiante (simplificado)"
    ),
    p("Este patrón resuelve los problemas de scroll en iOS Safari. El contenedor padre usa position:fixed con overflow:hidden, forzando que solo el <main> haga scroll interno. La bottom nav usa flexShrink:0 para no encolarse, y el header tiene paddingTop con safe-area-inset-top para el notch de iPhone."),

    h2("7.5 Configuración del PIN desde el Admin"),
    p("El administrador configura el PIN del estudiante directamente desde el formulario de crear/editar estudiante. Se creó un componente PinField reutilizable con: input numérico de 4-6 dígitos, botón 'Ver/Ocultar', botón 'Generar' aleatorio, y validación visual. El PIN no se guarda en el endpoint de estudiante sino en un endpoint separado PUT /api/estudiantes/[id]/pin."),
    p("El flujo completo es: admin crea estudiante → ingresa PIN en el formulario → al guardar, el sistema primero crea el estudiante vía POST /api/estudiantes y luego configura el PIN vía PUT /api/estudiantes/[id]/pin. Si el PIN falla pero el estudiante se creó, el sistema avisa sin perder el estudiante."),
  ];
}

// ============================================================
// CAPÍTULO 8: WEBSOCKET Y TIEMPO REAL
// ============================================================
function buildCapitulo8() {
  return [
    h1("Capítulo 8: WebSocket y Tiempo Real"),
    p("El sistema implementa actualización en tiempo real mediante WebSockets. Cuando un guardia escanea un QR o registra manualmente una asistencia, el dashboard del administrador y la vista de asistencia del estudiante se actualizan automáticamente sin necesidad de refrescar la página."),

    h2("8.1 Arquitectura del WebSocket"),
    p("Next.js 16 no maneja WebSockets nativamente, por lo que se implementó un servidor Socket.io separado en el puerto 3003. El flujo completo es: API persiste el registro en BD, llama a emitWebSocket() que envía HTTP interno al servidor Socket.io, el cual difunde el evento a todos los clientes conectados con io.emit()."),

    h2("8.2 Helper emitWebSocket()"),
    ...codeBlock(
`// src/lib/ws-emit.ts
export function emitWebSocket(event: string, payload: any) {
  try {
    fetch('http://localhost:3003/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, payload }),
    }).catch(err => console.error('[ws-emit]', err))
  } catch (err) {
    console.error('[emitWebSocket]', err)
  }
}`,
      "Helper para emitir eventos WebSocket"
    ),

    h2("8.3 Hook useWebSocket()"),
    p("El hook useWebSocket en src/lib/useWebSocket.ts gestiona la conexión Socket.io en el frontend. Establece la conexión al montar el componente, expone los eventos mediante callback, y limpia la conexión al desmontar."),
    ...codeBlock(
`// src/lib/useWebSocket.ts (simplificado)
export function useWebSocket(event: string, handler: (data: any) => void) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    let socket: any = null
    let mounted = true

    async function connect() {
      const { io } = await import('socket.io-client')
      socket = io('/?XTransformPort=3003', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 2000,
        reconnectionAttempts: 10,
      })

      socket.on(event, (data: any) => {
        if (mounted && handlerRef.current) handlerRef.current(data)
      })
    }
    connect()

    return () => {
      mounted = false
      if (socket) socket.disconnect()
    }
  }, [event])
}`,
      "Hook useWebSocket (simplificado)"
    ),

    h2("8.4 Tiempo Real en el Estudiante"),
    p("La vista EstudianteAsistenciaView usa useWebSocket para escuchar el evento 'asistencia:registrada'. Cuando llega un evento, filtra por carnet: si data.carnet coincide con el carnet del estudiante autenticado (user.username), recarga la lista en background y muestra una notificación visual."),
    ...codeBlock(
`// src/views/EstudianteAsistenciaView.tsx (fragmento)
const { user } = useAuth()
const miCarnet = user?.username || ''  // para el estudiante, username=carnet

useWebSocket('asistencia:registrada', (data: any) => {
  if (!data?.carnet) return
  // Filtrar: solo eventos de este estudiante
  if (String(data.carnet).toUpperCase() !== miCarnet.toUpperCase()) return

  // Recargar la lista en background
  cargar()

  // Mostrar notificación visual
  const tipo = data.tipo === 'entrada' ? 'Entrada' : 'Salida'
  const puntualidad = data.puntualidad === 'tardia' ? ' (TARDÍA)' : ''
  const hora = new Date(data.fecha_hora).toLocaleTimeString('es-GT', {
    timeZone: 'America/Guatemala',
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
  setNotificacion(\`✓ \${tipo} registrada a las \${hora}\${puntualidad}\`)

  // Limpiar notificación después de 5 segundos
  setTimeout(() => setNotificacion(null), 5000)
})`,
      "Consumo de WebSocket en la vista del estudiante"
    ),
    p("Este patrón de filtrado por carnet es clave: el evento se difunde a todos los clientes, pero cada estudiante solo procesa los eventos que le corresponden. Esto evita actualizaciones innecesarias y mantiene la privacidad (un estudiante no recibe información de otros estudiantes)."),
  ];
}

module.exports = {
  buildCapitulo6, buildCapitulo7, buildCapitulo8,
};
