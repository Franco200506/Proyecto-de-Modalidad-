/**
 * Helper para emitir eventos WebSocket desde la API de Next.js.
 * Se conecta al mini-servicio Socket.io en el puerto 3003.
 */

export async function emitWebSocket(event: string, data: any): Promise<void> {
  try {
    await fetch('http://localhost:3003/emit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, data }),
    })
  } catch (err) {
    // Si el WS server no está corriendo, no fallar la petición
    console.warn('[WS] No se pudo emitir evento:', event, err)
  }
}
