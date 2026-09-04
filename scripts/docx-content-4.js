/**
 * docx-content-4.js — Capítulos 9, 10, 11, 12 (Bug TZ, Snippets, Pruebas, Conclusiones)
 */
const H = require("./docx-helpers");
const {
  h1, h2, h3, p, pNoIndent, caption, bullet,
  codeBlock, threeLineTable, tableTitle, imageParagraph,
} = H;

// ============================================================
// CAPÍTULO 9: BUG DE ZONA HORARIA Y SOLUCIÓN
// ============================================================
function buildCapitulo9() {
  return [
    h1("Capítulo 9: Bug de Zona Horaria y su Solución"),
    p("Durante las pruebas finales del sistema se detectó un bug crítico en la función evaluarPuntualidad() que causaba que los registros manuales de entrada se marcaran incorrectamente como PUNTUAL cuando debían ser TARDÍA. Este capítulo documenta el diagnóstico detallado del problema, la solución aplicada y la verificación end-to-end. Es un caso de estudio relevante sobre el manejo de zonas horarias en aplicaciones Node.js."),

    h2("9.1 Síntoma Reportado"),
    p("El usuario reportó que tras configurar el horario en 7:00 PM con 15 minutos de tolerancia (es decir, el límite para llegar puntual era 7:15 PM), dos registros de entrada manuales realizados a las 7:15 PM y posteriores aparecían incorrectamente con el badge PUNTUAL. Sin embargo, otros registros más antiguos creados por scripts de prueba sí aparecían como TARDÍA. Esto sugería que la función de evaluación funcionaba en algunos casos pero no en otros."),

    h2("9.2 Diagnóstico Inicial"),
    p("Se ejecutó un script de diagnóstico (scripts/check-db.ts) que reveló los siguientes hechos:"),
    bullet("La configuración HorarioConfig estaba en hora_entrada='19:00', tolerancia_min=15. El límite correcto sería 19:15 hora Guatemala."),
    bullet("Los dos registros del usuario (#958 y #959) tenían fecha_hora a las 21:39 hora Guatemala (9:39 PM), claramente después del límite de 19:15."),
    bullet("Sin embargo, ambos estaban marcados con puntualidad='puntual' en la base de datos."),
    bullet("Al ejecutar evaluarPuntualidad(new Date()) manualmente a las 21:42 hora Guatemala, la función devolvía 'puntual' — cuando claramente debería devolver 'tardia'."),
    bullet("El \"límite calculado\" que mostraba el script era 13:15 (1:15 PM) en lugar de 19:15 (7:15 PM)."),

    h2("9.3 Causa Raíz"),
    p("La causa raíz era una incorrecta interpretación de la zona horaria. El servidor Node.js estaba corriendo en zona horaria UTC (común en contenedores cloud y servidores Linux sin configurar). La función original de evaluarPuntualidad usaba el método setHours(19, 0, 0, 0) sobre un objeto Date, que opera en la zona horaria local del proceso. Como el proceso estaba en UTC, setHours(19, 0) creaba una fecha equivalente a las 19:00 UTC, que en hora Guatemala (UTC-6) son las 13:00 (1:00 PM)."),
    p("En consecuencia, el sistema comparaba la hora real del registro (por ejemplo, 21:39 Guatemala = 03:39 UTC del día siguiente) contra un límite de 19:00 UTC = 13:00 Guatemala. Como 03:39 UTC es anterior a 19:00 UTC, la función concluía \"puntual\" erróneamente. El cálculo se hacía en UTC pero la intención era comparar contra la hora local de Guatemala."),

    h2("9.4 Por qué los Registros del Script Sí Funcionaban"),
    p("Los registros creados por el script de prueba (que sí aparecían como TARDÍA) habían sido insertados directamente en la base de datos con puntualidad='tardia' hardcoded, sin pasar por evaluarPuntualidad(). Por eso mostraban el valor correcto. Pero cualquier registro que pasara por la función —es decir, los creados manualmente o por el flujo de QR— recibía el cálculo erróneo. Esta discrepancia fue la pista clave que permitió identificar el bug."),

    h2("9.5 Solución Aplicada"),
    p("Se aplicó una solución de tres niveles para garantizar robustez frente a cualquier configuración de zona horaria del servidor:"),

    h3("9.5.1 Nivel 1: Reescritura de evaluarPuntualidad()"),
    p("La función fue reescrita para no depender de la zona horaria del proceso. En lugar de usar setHours() (que opera en hora local del proceso), se utiliza Intl.DateTimeFormat con timeZone: 'America/Guatemala' para obtener los componentes de fecha (año, mes, día, hora, minuto) interpretados en Guatemala. Luego se construye un timestamp UTC explícito sumando 6 horas (offset de Guatemala, sin horario de verano desde 2006) para representar la hora oficial de entrada. Finalmente se comparan timestamps UTC puros."),
    p("Esta implementación es robusta: funciona correctamente sin importar si el proceso Node corre en UTC, America/Guatemala, o cualquier otra zona horaria. La zona horaria de Guatemala está \"hardcoded\" en la función porque es la zona horaria de la universidad."),

    h3("9.5.2 Nivel 2: process.env.TZ en next.config.ts"),
    p("Como segunda capa de defensa, se añadió la línea process.env.TZ = 'America/Guatemala' al inicio del archivo next.config.ts. Esto fuerza que el proceso Node.js utilice la zona horaria de Guatemala para todas las operaciones de fecha (incluyendo new Date(), toLocaleString(), etc.), no solo para evaluarPuntualidad. Esto garantiza consistencia en todo el sistema, incluyendo logs, timestamps en base de datos, y cualquier cálculo de fechas futuro."),

    h3("9.5.3 Nivel 3: TZ en .env"),
    p("Adicionalmente, se añadió TZ=America/Guatemala al archivo .env para que la variable de entorno esté disponible desde el momento en que el proceso arranca, antes incluso de que se cargue next.config.ts. Esto cubre el caso de scripts que se ejecutan fuera del contexto de Next.js (como los scripts de diagnóstico y reparación)."),

    h2("9.6 Reparación de Registros Históricos"),
    p("Como consecuencia del bug, 120 registros históricos en la base de datos tenían el valor de puntualidad incorrecto. Se desarrolló el script scripts/fix-puntualidad.ts que recorre todos los registros de tipo 'entrada' y 'estado exitoso', recalcula su puntualidad con la función corregida, y actualiza los que no coinciden. El script revisó 529 registros en total, de los cuales 120 fueron corregidos y 409 ya estaban correctos. Los dos registros del usuario (#958 y #959) quedaron correctamente marcados como 'tardia' tras la reparación."),

    h2("9.7 Verificación End-to-End"),
    p("Para verificar que el fix funcionara en el flujo real, se desarrolló el script scripts/test-endpoint.ts que simula una llamada HTTP completa al endpoint POST /api/asistencias/registrar: genera un token JWT válido, envía la petición al servidor en ejecución, y verifica que la respuesta incluya el campo puntualidad con el valor esperado."),
    p("El test se ejecutó a las 21:43 hora Guatemala con horario configurado a las 19:00. El resultado fue: HTTP 201 Created con puntualidad='tardia', coincidiendo con el valor esperado calculado por la función corregida. Adicionalmente se probaron casos borde: en el límite exacto (19:15) devuelve 'puntual', 1 minuto después (19:16) devuelve 'tardia', 1 minuto antes (19:14) devuelve 'puntual'. Todos los casos pasaron correctamente."),

    h2("9.8 Lección Aprendida"),
    p("Este bug ilustra un error común en aplicaciones Node.js desplegadas en servidores cloud: asumir que la zona horaria del proceso coincide con la zona horaria de los usuarios. La regla de oro es: nunca depender de la zona horaria del proceso para cálculos que tengan significado geográfico. Siempre usar Intl.DateTimeFormat con timeZone explícito, o calcular timestamps UTC directamente. Es preferible \"hardcodear\" la zona horaria del negocio en el código a confiar en variables de entorno que pueden estar mal configuradas."),
  ];
}

// ============================================================
// CAPÍTULO 10: SNIPPETS DE CÓDIGO CLAVE
// ============================================================
function buildCapitulo10() {
  return [
    h1("Capítulo 10: Snippets de Código Clave"),
    p("Este capítulo presenta los fragmentos de código más importantes del sistema, comentados para facilitar su comprensión. Cada snippet corresponde a una pieza crítica del funcionamiento general y conviene familiarizarse con ellos para mantener o extender el sistema."),

    h2("10.1 Función evaluarPuntualidad() (versión corregida)"),
    p("Esta es la función central del sistema de puntualidad, después de aplicar el fix de zona horaria descrito en el Capítulo 9."),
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
    const gMonth = parseInt(get('month')) - 1  // JS months: 0-11
    const gDay = parseInt(get('day'))
    const gHour = parseInt(get('hour')) % 24
    const gMinute = parseInt(get('minute'))

    // Guatemala es UTC-6 (sin horario de verano desde 2006).
    // Para construir una fecha UTC que represente "hoy a las horaEntrada:minEntrada"
    // en hora Guatemala, sumamos 6 horas.
    const entradaOficialUTC = Date.UTC(
      gYear, gMonth, gDay, horaEntrada + 6, minEntrada, 0, 0
    )
    const limiteTardiaUTC = entradaOficialUTC + config.tolerancia_min * 60 * 1000
    const registroUTC = fechaHora.getTime()

    if (registroUTC > limiteTardiaUTC) {
      return 'tardia'
    }
    return 'puntual'
  } catch (err) {
    console.error('[evaluarPuntualidad]', err)
    return 'puntual'  // fail-safe: ante error, asumir puntual
  }
}`,
      "Archivo: src/app/api/horario/route.ts"
    ),

    h2("10.2 Endpoint POST /api/asistencias/registrar"),
    p("El handler principal del registro de asistencia. Muestra el flujo completo: autenticación, búsqueda, validación, auto-detección de tipo, evaluación de puntualidad, persistencia, y emisión WebSocket."),
    ...codeBlock(
`// src/app/api/asistencias/registrar/route.ts
export async function POST(req: NextRequest) {
  const auth = requireAuth(req)
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const { carnet, tipo, metodo = 'qr' } = body

    if (!carnet) {
      return NextResponse.json({ error: 'carnet es requerido' }, { status: 400 })
    }

    // 1. Buscar estudiante por carnet
    const estudiante = await db.estudiante.findUnique({ where: { carnet } })
    if (!estudiante) {
      return NextResponse.json(
        { error: \`Estudiante con carnet \${carnet} no encontrado\` },
        { status: 404 }
      )
    }

    // 2. Verificar estado activo
    if (estudiante.estado !== 'activo') {
      return NextResponse.json(
        { error: \`Acceso denegado. Estudiante \${estudiante.estado}\` },
        { status: 403 }
      )
    }

    // 3. Buscar registro de hoy para auto-detectar tipo
    const now = new Date()
    const startOfToday = new Date(now)
    startOfToday.setHours(0, 0, 0, 0)
    const endOfToday = new Date(now)
    endOfToday.setHours(23, 59, 59, 999)

    const registroHoy = await db.asistencia.findFirst({
      where: {
        carnet,
        fecha_hora: { gte: startOfToday, lte: endOfToday },
        estado: 'exitoso',
      },
      orderBy: { fecha_hora: 'desc' },
    })

    let tipoFinal = tipo
    if (!tipoFinal) {
      tipoFinal = registroHoy && registroHoy.tipo === 'entrada' ? 'salida' : 'entrada'
    }

    // 4. Evaluar puntualidad solo para entradas
    let puntualidad = 'puntual'
    if (tipoFinal === 'entrada') {
      puntualidad = await evaluarPuntualidad(new Date())
    }

    // 5. Persistir
    const created = await db.asistencia.create({
      data: {
        id_estudiante: estudiante.id!,
        carnet,
        tipo: tipoFinal,
        metodo,
        estado: 'exitoso',
        puntualidad,
      },
      include: {
        estudiante: { select: { nombre: true, apellido: true, carrera: true } },
      },
    })

    // 6. Emitir WebSocket para actualización en tiempo real
    emitWebSocket('asistencia:registrada', {
      id: created.id,
      carnet: created.carnet,
      tipo: created.tipo,
      metodo: created.metodo,
      puntualidad: created.puntualidad,
      fecha_hora: created.fecha_hora.toISOString(),
      nombre: created.estudiante?.nombre || '',
      apellido: created.estudiante?.apellido || '',
      carrera: created.estudiante?.carrera || 'N/A',
    })

    return NextResponse.json(responseData, { status: 201 })
  } catch (err: any) {
    console.error('[POST /api/asistencias/registrar]', err)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}`,
      "Archivo: src/app/api/asistencias/registrar/route.ts"
    ),

    h2("10.3 Helper emitWebSocket()"),
    p("Esta función encapsula la comunicación entre el proceso Next.js y el servidor Socket.io separado. Realiza un HTTP request interno para enviar el evento, evitando acoplar directamente el código de la API con Socket.io."),
    ...codeBlock(
`// src/lib/ws-emit.ts
export function emitWebSocket(event: string, payload: any) {
  try {
    // El servidor Socket.io escucha en puerto 3003 y expone
    // un endpoint /emit que recibe eventos para difundir
    fetch('http://localhost:3003/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, payload }),
    }).catch(err => console.error('[ws-emit]', err))
  } catch (err) {
    console.error('[emitWebSocket]', err)
  }
}`,
      "Archivo: src/lib/ws-emit.ts"
    ),

    h2("10.4 Hook useWebSocket()"),
    p("Hook de React que el frontend utiliza para suscribirse a eventos WebSocket. Establece la conexión al montar el componente, expone los eventos recibidos mediante un callback, y limpia la conexión al desmontar."),
    ...codeBlock(
`// src/lib/useWebSocket.ts
import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

export function useWebSocket(event: string, handler: (payload: any) => void) {
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    const socket = io('http://localhost:3003', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
    })
    socketRef.current = socket

    socket.on(event, handler)
    socket.on('connect', () => console.log('[WS] Conectado'))
    socket.on('disconnect', () => console.log('[WS] Desconectado'))

    return () => {
      socket.off(event, handler)
      socket.disconnect()
    }
  }, [event, handler])
}`,
      "Archivo: src/lib/useWebSocket.ts"
    ),

    h2("10.5 Middleware de Autenticación"),
    p("Las funciones requireAuth y requireRole son la base de la seguridad del sistema. Se invocan al inicio de cada handler de API Route para verificar que el token JWT sea válido y que el usuario tenga el rol requerido."),
    ...codeBlock(
`// src/lib/auth.ts
export function requireAuth(req: Request): JwtPayload | { error: Response } {
  const token = getTokenFromHeaders(req)
  if (!token) {
    return {
      error: new Response(JSON.stringify({ error: 'Token requerido' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  const decoded = verifyToken(token)
  if (!decoded) {
    return {
      error: new Response(JSON.stringify({ error: 'Token inválido' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      }),
    }
  }
  return decoded
}

export function requireRole(req: Request, role: 'admin' | 'guardia') {
  const auth = requireAuth(req)
  if ('error' in auth) return auth
  // Admin bypasses all role checks
  if (auth.rol === 'admin') return auth
  if (auth.rol !== role) {
    return {
      error: new Response(
        JSON.stringify({ error: 'Acceso denegado. Rol insuficiente.' }),
        { status: 403, headers: { 'content-type': 'application/json' } }
      ),
    }
  }
  return auth
}`,
      "Archivo: src/lib/auth.ts"
    ),
  ];
}

// ============================================================
// CAPÍTULO 11: PRUEBAS Y VERIFICACIÓN
// ============================================================
function buildCapitulo11() {
  return [
    h1("Capítulo 11: Pruebas y Verificación"),
    p("Este capítulo documenta los scripts de prueba desarrollados, los casos de prueba ejecutados y los resultados obtenidos. Las pruebas se centraron en verificar que el sistema de puntualidad funciona correctamente después del fix de zona horaria, tanto para nuevos registros como para la reparación de registros históricos."),

    h2("11.1 Scripts de Diagnóstico y Reparación"),
    p("Se desarrollaron tres scripts TypeScript ubicados en /home/z/my-project/scripts/ que se ejecutan con tsx para no requerir compilación previa:"),

    h3("11.1.1 check-db.ts — Diagnóstico"),
    p("Este script se conecta a la base de datos y muestra: la configuración activa de HorarioConfig, los últimos 15 registros de asistencia con su hora local y puntualidad, y ejecuta evaluarPuntualidad() con la hora actual. Adicionalmente prueba casos borde: en el límite exacto, 1 minuto antes, y 1 minuto después. Fue fundamental para identificar el bug de zona horaria."),

    h3("11.1.2 fix-puntualidad.ts — Reparación Masiva"),
    p("Este script recorre todos los registros de tipo 'entrada' y 'estado exitoso' en la base de datos, recalcula su puntualidad con la función corregida, y actualiza los que no coinciden. Reporta el total revisado, los corregidos y los que ya estaban correctos. Tras la ejecución: 529 revisados, 120 corregidos, 409 ya OK."),

    h3("11.1.3 test-endpoint.ts — Prueba End-to-End"),
    p("Este script simula una llamada HTTP real al endpoint POST /api/asistencias/registrar: genera un token JWT válido desde la base de datos, envía la petición al servidor Next.js en ejecución, y verifica que la respuesta incluya el campo puntualidad con el valor esperado. Compara el valor devuelto contra el valor calculado independientemente por evaluarPuntualidad() para confirmar consistencia."),

    h2("11.2 Casos de Prueba del Sistema de Puntualidad"),
    p("Se ejecutaron casos de prueba específicos para verificar el comportamiento de evaluarPuntualidad() en distintos escenarios. La configuración de prueba fue: hora_entrada='19:00', tolerancia_min=15 (límite 19:15 hora Guatemala)."),
    tableTitle("Tabla 8. Casos de prueba de evaluarPuntualidad()"),
    threeLineTable(
      ["#", "Hora del registro (Guatemala)", "Esperado", "Obtenido", "Estado"],
      [
        ["1", "21:43 (hora actual al test)", "tardia", "tardia", "PASS"],
        ["2", "19:15 (en el límite exacto)", "puntual", "puntual", "PASS"],
        ["3", "19:16 (1 min después del límite)", "tardia", "tardia", "PASS"],
        ["4", "19:14 (1 min antes del límite)", "puntual", "puntual", "PASS"],
        ["5", "06:00 (madrugada, muy antes)", "puntual", "puntual", "PASS"],
        ["6", "23:59 (casi medianoche)", "tardia", "tardia", "PASS"],
        ["7", "19:00 (exactamente hora entrada)", "puntual", "puntual", "PASS"],
      ],
      [6, 36, 18, 18, 22]
    ),

    h2("11.3 Prueba End-to-End del Endpoint"),
    p("La prueba más importante fue simular una llamada real al endpoint POST /api/asistencias/registrar con un token JWT generado para el usuario admin. La petición fue enviada al servidor Next.js en ejecución (puerto 3000) a las 21:44 hora Guatemala con horario configurado a las 19:00. El resultado fue:"),
    ...codeBlock(
`HTTP Status: 201
Response: {
  "id": 960,
  "id_estudiante": 7,
  "carnet": "EST-2026-0001",
  "fecha_hora": "2026-07-05T03:44:40.081Z",
  "tipo": "entrada",
  "metodo": "manual",
  "estado": "exitoso",
  "puntualidad": "tardia",
  "estudiante": {
    "nombre": "Carlos",
    "apellido": "Mendoza",
    "carrera": "Ingeniería de Sistemas"
  }
}

=== Verificación ===
Registro #960 a las 4/7/2026, 9:44:40 p. m.
puntualidad = tardia
Esperado: tardia
✅ FIX FUNCIONANDO CORRECTAMENTE`,
      "Salida del script test-endpoint.ts:"
    ),

    h2("11.4 Verificación de Registros Históricos Reparados"),
    p("Después de ejecutar fix-puntualidad.ts, se verificó específicamente que los dos registros del usuario (#958 y #959) ahora tuvieran el valor correcto. La consulta a la base de datos mostró:"),
    ...codeBlock(
`#959 carnet=2201232626 hora_local=4/7/2026, 9:39:55 p. m. tipo=entrada metodo=manual puntualidad=tardia
#958 carnet=2201232626 hora_local=4/7/2026, 9:39:27 p. m. tipo=entrada metodo=manual puntualidad=tardia`,
      "Registros del usuario después de la reparación:"
    ),
    p("Ambos registros ahora aparecen correctamente como 'tardia', resolviendo el problema reportado por el usuario."),

    h2("11.5 Cobertura de Pruebas"),
    p("Las pruebas realizadas cubren los siguientes aspectos del sistema: (i) correcto cálculo de puntualidad en distintos horarios, (ii) casos borde (límite exacto, minuto antes, minuto después), (iii) integración completa del endpoint POST /api/asistencias/registrar, (iv) consistencia entre la función evaluarPuntualidad() y el valor devuelto por el endpoint, y (v) reparación correcta de registros históricos. No se han implementado pruebas automatizadas con frameworks como Jest o Vitest, lo cual se identifica como trabajo futuro en el Capítulo 12."),
  ];
}

// ============================================================
// CAPÍTULO 12: LECCIONES APRENDIDAS Y CONCLUSIONES
// ============================================================
function buildCapitulo12() {
  return [
    h1("Capítulo 12: Lecciones Aprendidas y Conclusiones"),
    p("Este capítulo final sintetiza las lecciones técnicas aprendidas durante el desarrollo del sistema, las conclusiones sobre el trabajo realizado y las recomendaciones para futuras evoluciones del proyecto."),

    h2("12.1 Lecciones Técnicas"),

    h3("12.1.1 Manejo Explícito de Zonas Horarias"),
    p("El bug de zona horaria descrito en el Capítulo 9 fue la lección más importante del proyecto. Node.js, al correr en servidores cloud, frecuentemente opera en UTC por defecto. Cualquier cálculo de fechas que tenga significado geográfico (horarios, puntualidad, plazos) debe manejar la zona horaria explícitamente mediante Intl.DateTimeFormat con timeZone especificado, o calculando timestamps UTC puros. Nunca depender de la zona horaria del proceso. La regla práctica es: si el código hace new Date() y luego setHours(), probablemente haya un bug latente de zona horaria."),

    h3("12.1.2 Prisma ORM + SQLite: Una Combinación Subestimada"),
    p("SQLite es frecuentemente descartado para aplicaciones \"serias\" por considerarse una base de datos de juguete. La realidad es que para volumenes de datos hasta cientos de miles de registros, SQLite con WAL (Write-Ahead Logging) activado tiene un rendimiento comparable a PostgreSQL, con la enorme ventaja operativa de ser un único archivo. Prisma, además, permite migrar a PostgreSQL cambiando una sola línea en schema.prisma si en el futuro se requiere escalar. La combinación Prisma + SQLite es ideal para MVPs, prototipos y aplicaciones institucionales de tamaño medio."),

    h3("12.1.3 WebSocket Separado del Proceso Principal"),
    p("Next.js 16 no maneja WebSockets nativamente, lo que obligó a implementar un servidor Socket.io separado en el puerto 3003. Aunque inicialmente parecía una complejidad innecesaria, resultó ser una arquitectura sólida: el proceso Next.js maneja HTTP/REST, el proceso Socket.io maneja tiempo real, y se comunican mediante HTTP interno. Esto permite escalarlos independientemente en el futuro (por ejemplo, múltiples instancias de Next.js detrás de un balanceador, compartiendo un solo servidor Socket.io)."),

    h3("12.1.4 JWT para Autenticación Stateless"),
    p("El uso de JWT para autenticación permitió que el sistema no mantenga estado de sesión en el servidor, simplificando el despliegue. Cada petición incluye el token en el header Authorization, y el servidor lo verifica con una clave compartida. La desventaja es que invalidar un token antes de su expiración (24 horas) requiere una lista negra, lo cual no se implementó en esta versión. Para casos de uso donde se requiere logout inmediato, se recomendaría complementar JWT con una lista negra en Redis."),

    h3("12.1.5 html5-qrcode: Escaneo sin Aplicaciones Nativas"),
    p("La librería html5-qrcode permite escanear códigos QR usando la cámara del navegador, sin necesidad de que los usuarios instalen una aplicación. Esto es crítico para adopción: cualquier guardia con un teléfono Android o iPhone puede usar el sistema abriendo una URL. La librería maneja automáticamente la selección de cámara (frontal/trasera), el enfoque, y el fallback a long-polling si la cámara no está disponible."),

    h2("12.2 Estado Actual del Sistema"),
    p("El sistema está funcionalmente completo y operativo. Todas las funcionalidades planificadas están implementadas y probadas: escaneo QR, registro manual, dashboard en tiempo real, configuración de horario, sistema de puntualidad, exportación a Excel y Word, generación de credenciales, y gestión de usuarios. El bug crítico de zona horaria fue identificado y resuelto, y los registros históricos fueron reparados. La base de datos actual contiene 47 estudiantes de prueba con 959 registros de asistencia que sirven como datos de prueba para validar reportes y funcionalidades."),

    h2("12.3 Recomendaciones para Producción"),

    h3("12.3.1 Migración a PostgreSQL"),
    p("Aunque SQLite es suficiente para el volumen actual, si el sistema se expande a toda la universidad (miles de estudiantes, decenas de miles de registros por mes), se recomienda migrar a PostgreSQL. Con Prisma, la migración es straightforward: cambiar el datasource en schema.prisma, ejecutar prisma migrate, y actualizar la variable DATABASE_URL. Los beneficios incluyen mejor concurrencia, replicación, y backups en caliente."),

    h3("12.3.2 Pruebas Automatizadas"),
    p("El sistema carece de pruebas automatizadas con frameworks como Jest, Vitest o Playwright. Se recomienda implementar: (i) pruebas unitarias para evaluarPuntualidad() y otras funciones puras, (ii) pruebas de integración para los endpoints de API, (iii) pruebas end-to-end para los flujos críticos (login, escaneo QR, registro manual). Esto es especialmente importante para prevenir regresiones como el bug de zona horaria, que podría haberse detectado con pruebas que cubrieran distintos horarios."),

    h3("12.3.3 CI/CD"),
    p("Para despliegues repetibles y seguros, se recomienda implementar un pipeline de CI/CD (por ejemplo con GitHub Actions) que: (i) ejecute linters y type-check en cada commit, (ii) corra la suite de pruebas, (iii) construya el bundle standalone de Next.js, (iv) despliegue al servidor de producción. Esto elimina el despliegue manual por SSH, que es propenso a errores."),

    h3("12.3.4 Backups Automáticos"),
    p("Aunque SQLite facilita los backups (copiar un archivo), actualmente no hay un mecanismo automático. Se recomienda un cron job que diariamente copie el archivo custom.db a un almacenamiento externo (S3, Google Drive, etc.) y mantenga un historial de al menos 30 días. Para PostgreSQL, se recomendaría pg_dump automatizado."),

    h3("12.3.5 Monitorización"),
    p("Implementar monitorización del servidor (CPU, memoria, disco, latencia de endpoints) con herramientas como PM2, New Relic o Datadog. Adicionalmente, registrar errores en un servicio centralizado (Sentry) para detectar proactivamente problemas en producción."),

    h2("12.4 Conclusiones Finales"),
    p("El proyecto demostró que es posible construir un sistema de control de asistencia completo y funcional utilizando un stack tecnológico moderno basado en Next.js, sin necesidad de infraestructura compleja. La combinación de frontend y backend en un solo proceso, junto con SQLite como base de datos embebida, hace que el sistema sea excepcionalmente fácil de desplegar y mantener en servidores modestos."),
    p("El bug de zona horaria, aunque frustrante al momento de detectarlo, fue una valiosa lección sobre la importancia de probar con datos reales (no solo scripts de prueba) y de manejar explícitamente aspectos que suelen darse por sentados, como la zona horaria del servidor. La solución aplicada —usar Intl.DateTimeFormat con timeZone explícito— es una práctica que debería adoptarse como estándar en cualquier proyecto que maneje fechas con significado geográfico."),
    p("El sistema queda como una base sólida para evoluciones futuras. Las recomendaciones de producción (migración a PostgreSQL, pruebas automatizadas, CI/CD, backups, monitorización) son pasos naturales para llevarlo de un entorno de desarrollo a uno de producción institucional. La arquitectura modular basada en capas facilita estas evoluciones sin requerir reescrituras significativas."),
  ];
}

module.exports = {
  buildCapitulo9, buildCapitulo10, buildCapitulo11, buildCapitulo12,
};
