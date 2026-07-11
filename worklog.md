---
Task ID: fix-puntualidad-tz
Agent: Super Z (main)
Task: Arreglar que los registros manuales (QR y rápido) marquen correctamente TARDÍA/PUNTUAL. El usuario reportó que dos entradas manuales a las 7:15 PM aparecían como "puntual" cuando deberían ser "tardia" con horario 19:00 + 15 min tolerancia.

Work Log:
- Inspeccioné la BD: HorarioConfig está en hora_entrada=19:00, tolerancia=15 (límite 19:15)
- Últimos 2 registros del usuario (#958, #959) a las 21:39 → estaban marcados como "puntual" (incorrecto)
- Identifiqué BUG DE ZONA HORARIA: el servidor Node.js corre en UTC. La función `evaluarPuntualidad` usaba `setHours(19, 0)` que en UTC se traduce a 19:00 UTC = 13:00 Guatemala. Entonces el límite se calculaba a las 13:15 en lugar de 19:15.
- Test del bug: a las 21:42 Guatemala (03:42 UTC), `evaluarPuntualidad(ahora)` devolvía "puntual" porque 03:42 < 19:15 (UTC mal interpretado).
- Fix 1: Reescribí `evaluarPuntualidad` en `/src/app/api/horario/route.ts` usando `Intl.DateTimeFormat` con `timeZone: 'America/Guatemala'` para obtener los componentes de fecha/hora locales, y construí el límite UTC explícitamente sumando +6 (offset de Guatemala). Ahora la función es robusta a cualquier TZ del proceso.
- Fix 2: Añadí `process.env.TZ = "America/Guatemala"` en `next.config.ts` para que todo el proceso Node use hora de Guatemala en operaciones de fecha.
- Fix 3: Añadí `TZ=America/Guatemala` en `.env` para persistencia.
- Reparé 120 registros históricos con puntualidad mal calculada usando `/scripts/fix-puntualidad.ts`.
- Verificación del fix: el test del script ahora devuelve "tardia" a las 21:43 (antes "puntual"). El límite se calcula correctamente a las 19:15.
- Verificación end-to-end: creé un nuevo registro via HTTP POST a `/api/asistencias/registrar` con token JWT válido → el endpoint devolvió `puntualidad: "tardia"` correctamente.

Stage Summary:
- Bug raíz: zona horaria del proceso (UTC) vs hora configurada (Guatemala, UTC-6).
- Fix aplicado: función `evaluarPuntualidad` ahora usa `Intl.DateTimeFormat` con `timeZone: 'America/Guatemala'` para interpretar la hora configurada correctamente, sin depender del TZ del proceso.
- 120 registros históricos reparados.
- Nuevos registros manuales (QR y rápido) ahora marcan correctamente TARDÍA/PUNTUAL.
- Archivos modificados:
  - `/src/app/api/horario/route.ts` (función `evaluarPuntualidad` reescrita)
  - `/next.config.ts` (añadido `process.env.TZ = "America/Guatemala"`)
  - `/.env` (añadido `TZ=America/Guatemala`)
- Scripts creados:
  - `/scripts/check-db.ts` (diagnóstico)
  - `/scripts/fix-puntualidad.ts` (reparación masiva)
  - `/scripts/test-endpoint.ts` (test end-to-end HTTP)

---
Task ID: docx-documentacion
Agent: Super Z (main)
Task: Generar documento Word exhaustivo con todo el trabajo realizado, incluyendo 4 diagramas de flujo.

Work Log:
- Cargado el skill docx y leídas las referencias: routes/create.md, references/common-rules.md, references/design-system.md (R5 academic cover), references/toc.md, references/docx-js-core.md
- Pregunté al usuario 6 preguntas de clarificación (audiencia, extensión, diagramas, estilo, contenido, estructura)
- Respuestas: Personal, Exhaustivo, 4 diagramas (QR, Arquitectura, ER, Roles), Académico, 5 secciones de contenido, Portada+TOC completo
- Generé 4 diagramas PNG con graphviz Python: arquitectura, ER, flujo QR, roles (saved to /home/z/my-project/download/imgs/)
- Definí outline de 15 secciones con la herramienta Outline
- Escribí 4 módulos modulares: docx-helpers.js, docx-content-1.js, docx-content-2.js, docx-content-3.js, docx-content-4.js
- Implementé portada R5 académica con paleta ACADEMIC (B/N puro), tabla de metadatos con underlines
- Implementé TOC con 3 secciones: portada (sin número), front matter (numeración romana), cuerpo (numeración arábiga desde 1)
- 12 capítulos completos: Resumen ejecutivo + 11 capítulos técnicos (introducción, stack, arquitectura, modelo de datos, endpoints, flujo QR, roles, puntualidad, bug TZ, snippets, pruebas, conclusiones)
- 8 tablas three-line académicas, 4 imágenes embebidas con aspect ratio preservado
- Tuve que instalar image-size@2.0.2 y corregir API (imageSize en vez de sizeOf)
- Ejecuté postcheck.py: 0 errores, 2 warnings cosméticos
- Ejecuté add_toc_placeholders.py --auto: 102 headings indexados, 100 bookmarks añadidos

Stage Summary:
- Documento generado: /home/z/my-project/download/Documentacion_Sistema_Asistencia_QR.docx (510 KB)
- 4 diagramas PNG también guardados en /home/z/my-project/download/imgs/
- 12 capítulos, ~35-45 páginas estimadas, 593 elementos en el cuerpo
- Cubre: stack tecnológico, modelo de datos, endpoints, flujos, bug de TZ y fix, snippets de código, pruebas, lecciones aprendidas
- Estilo académico: Times New Roman, B/N puro, three-line tables, portada con tabla de metadatos
