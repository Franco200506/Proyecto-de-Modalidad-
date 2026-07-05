import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'

const PORT = 3003
const httpServer = createServer()
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

io.on('connection', (socket) => {
  console.log(`[WS] Cliente conectado: ${socket.id}`)

  socket.on('disconnect', () => {
    console.log(`[WS] Cliente desconectado: ${socket.id}`)
  })
})

// Endpoint HTTP para emitir eventos desde la API de Next.js
// POST http://localhost:3003/emit con { event, data }
httpServer.on('request', (req, res) => {
  if (req.method === 'POST' && req.url === '/emit') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', () => {
      try {
        const { event, data } = JSON.parse(body)
        io.emit(event, data)
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ ok: true }))
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: e.message }))
      }
    })
  } else {
    res.writeHead(404)
    res.end()
  }
})

httpServer.listen(PORT, () => {
  console.log(`[WS] Socket.io server running on port ${PORT}`)
})
