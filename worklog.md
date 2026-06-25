---
Task ID: plan-mejora-completo
Agent: Super Z (main agent)
Task: Implementar el plan de mejora del Sistema de Asistencia QR con 4 fases: limpieza de emojis, rediseño de dashboard, rediseño de carnet estilo tarjeta bancaria, y nueva vista BuscadorQrView (generador QR por carnet).

Work Log:
- Fase 1 (Limpieza de emojis): Reemplazados los 20 emojis en las 7 vistas y 2 componentes de layout por iconos Lucide SVG. Inventario completo: 📊→LayoutDashboard, 📅→CalendarDays, 🎓→GraduationCap, 🕒→Clock, 📈→Percent, 👥→Users, ➕→Plus, 🔍→Search, 🖼→Image, 💾→Download, 🖨→Printer, 📁→FolderClock, 📊→BarChart3, 📷→ScanLine, 🎴→QrCode, ⚡→Zap, 🛡→ShieldCheck, 🚪→LogOut, ✓→CheckCircle, ✕→XCircle.
- Fase 2 (Rediseño Dashboard): Aumentado padding de tarjetas KPI de 1.25rem a 1.75rem, número principal a 2.5rem, iconos en contenedor 48x48 con border-radius 12px, añadida línea de acento inferior. Rejilla de gráficos cambiada de 2:1 a 1:1, altura de canvas aumentada a 320px. Encabezados con etiquetas uppercase tracking-wider. Tabla de últimos registros con padding aumentado y fecha-hora en monoespaciada alineada a la derecha.
- Fase 3 (Carnet estilo tarjeta bancaria): Creado componente reutilizable CredentialCardV2 en src/components/feature/CredentialCardV2.tsx. Dimensiones 540x340px (proporción ISO 1.586:1). Zona izquierda 324px con logo universidad + chip dorado decorativo + datos del estudiante + banda magnética visual. Zona derecha 216px con QR centrado (144x144px) + etiqueta "ESCANEAR PARA REGISTRAR ASISTENCIA" + badge de estado. Gradiente de fondo codificado por estado: azul para activo, ámbar para suspendido, gris para inactivo. Función imprimirCredencialV2() exportada para impresión con el mismo diseño.
- Fase 3b (EstudiantesView): Eliminado el componente CredentialCard embebido. Actualizado el modal QR para usar CredentialCardV2 con ancho de modal aumentado a 600px. Eliminados todos los emojis de encabezados, botones y modales. Añadidos iconos Lucide en títulos de modal (Pencil para editar, Plus para crear).
- Fase 3c (GeneradorQrView): Reescrito para usar CredentialCardV2. Añadido panel lateral con datos del estudiante y payload JSON del QR. Diseño responsivo con media query para móvil.
- Fase 4 (BuscadorQrView): Creada nueva vista en src/views/BuscadorQrView.tsx. Input con autocompletado a mayúsculas, validación de formato EST-YYYY-NNNN antes de la petición, consulta paralela de datos del estudiante + QR (Promise.all). Manejo de errores completo: carnet vacío, formato inválido, no encontrado (404), sin permisos (401/403), sin conexión, error del servidor. Botones de acción: Descargar QR (PNG), Imprimir Carnet, Buscar Otro.
- Fase 4b (Integración): Añadido 'admin-buscador-qr' al tipo ViewKey en nav.ts. Añadida entrada "Generar QR" con icono QrCode en el Sidebar, ubicada entre "Estudiantes" y "Reportes". Añadido caso al switch en page.tsx. Actualizada la lista adminViews del guard de roles.
- Verificación: Pasado bun run lint con cero errores. Servidor dev corriendo sin errores de runtime. Verificación con Agent Browser confirma: login como admin funciona, dashboard rediseñado carga con KPIs y gráficos, nueva vista "Generar QR" aparece en el sidebar, generador de QR por carnet funciona con carnet válido (muestra credencial + 3 botones), maneja errores correctamente con carnet inexistente (botón "Intentar de nuevo"), modal QR en Estudiantes muestra el nuevo CredentialCardV2, login como guardia oculta la opción "Generar QR", Lector QR y Registro Rápido cargan sin emojis.

Stage Summary:
- Archivos modificados: 7 (DashboardView, EstudiantesView, GeneradorQrView, ReportesView, LectorQrView, AsistenciaRapidaView, Sidebar, Header, nav.ts, page.tsx)
- Archivos creados: 2 (CredentialCardV2.tsx, BuscadorQrView.tsx)
- Emojis eliminados: 20 (cero emojis restantes en src/)
- Nuevas funciones: 1 vista completa (BuscadorQrView) con manejo robusto de errores
- Componente reutilizable: CredentialCardV2 usado en 3 vistas (Estudiantes modal, GeneradorQrView, BuscadorQrView)
- Lint: pasa sin errores
- Dev server: sin errores de runtime
- Verificación Agent Browser: todas las vistas funcionan correctamente
- Capturas guardadas en /home/z/my-project/download/: dashboard-redisenado.png, buscador-qr-generado.png, credential-card-v2.png

---
Task ID: carnet-flexible-creacion-modal
Agent: Super Z (main agent)
Task: Modificar el generador QR para aceptar cualquier formato de carnet (con/sin barra, con/sin letra, como sea) y abrir un modal de creación de estudiante cuando el carnet no exista.

Work Log:
- Backend: Eliminada la validación regex `^EST-\d{4}-\d{4}$` en POST /api/estudiantes. Ahora solo se valida que el carnet no esté vacío y que sea único en la BD.
- Backend: Añadido soporte para búsqueda por query param en GET /api/estudiantes?carnet=XXX. Esto evita problemas con carnets que contienen caracteres especiales como `/` que rompen las rutas dinámicas.
- Frontend - BuscadorQrView: Reescrita completamente la lógica de búsqueda:
  * Eliminada la validación regex del carnet (acepta cualquier formato: números, letras, barras, guiones, etc.)
  * Al recibir 404 (carnet no encontrado), abre automáticamente un modal de creación de estudiante
  * El modal tiene el carnet pre-rellenado (deshabilitado) y campos para nombre, apellido, carrera, correo, teléfono, estado
  * Al guardar, crea el estudiante (POST /api/estudiantes) y genera el QR en un solo flujo
  * Manejo de errores: carnet duplicado, permisos insuficientes, error de red
  * Aviso informativo en el modal: "El carnet XXX no está registrado. Completa los datos para crear el estudiante."
- Frontend - EstudiantesView: Eliminada la validación regex del formulario de creación/edición. Actualizado el hint a "Cualquier formato es válido". Cambiada la búsqueda de unicidad para usar query param.
- Frontend - AsistenciaRapidaView, LectorQrView, GeneradorQrView: Actualizadas las búsquedas por carnet para usar query param en lugar de ruta dinámica, asegurando compatibilidad con carnets que contienen `/`.

Stage Summary:
- Archivos modificados: 7 (estudiantes/route.ts, BuscadorQrView, EstudiantesView, AsistenciaRapidaView, LectorQrView, GeneradorQrView)
- Validación de formato de carnet: eliminada completamente (antes regex EST-YYYY-NNNN, ahora cualquier string no vacío)
- Nuevo flujo: carnet no existe → modal de creación → estudiante creado → QR generado (todo en una vista)
- Búsqueda por query param: más robusta para carnets con caracteres especiales
- Verificación Agent Browser: 
  * carnet "EST-2026-0001" (existente) → muestra credencial directamente
  * carnet "ABC/99-2026" (nuevo, con barra) → abre modal, crea estudiante, genera QR
  * carnet "12345" (nuevo, solo números) → abre modal correctamente
  * Estudiante "Pedro Ramirez" con carnet "ABC/99-2026" aparece en la lista de Estudiantes
- Lint: pasa sin errores
- Dev server: sin errores de runtime
