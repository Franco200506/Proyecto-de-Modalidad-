'use client'
/**
 * Hook para conectarse al WebSocket server (Socket.io) y escuchar eventos en tiempo real.
 * Se conecta al mini-servicio en el puerto 3003 vía Caddy gateway.
 */
import { useEffect, useRef } from 'react'

export function useWebSocket(event: string, handler: (data: any) => void) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    let socket: any = null
    let mounted = true

    async function connect() {
      try {
        const { io } = await import('socket.io-client')
        // Conexión vía Caddy gateway con XTransformPort
        socket = io('/?XTransformPort=3003', {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionDelay: 2000,
          reconnectionAttempts: 10,
        })

        socket.on('connect', () => {
          console.log('[WS] Conectado:', socket.id)
        })

        socket.on('disconnect', () => {
          console.log('[WS] Desconectado')
        })

        socket.on(event, (data: any) => {
          if (mounted && handlerRef.current) {
            handlerRef.current(data)
          }
        })
      } catch (err) {
        console.warn('[WS] No se pudo conectar al WebSocket:', err)
      }
    }

    connect()

    return () => {
      mounted = false
      if (socket) {
        socket.disconnect()
      }
    }
  }, [event])
}
