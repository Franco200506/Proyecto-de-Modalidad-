// Script para crear un estudiante de prueba y generar su credencial QR imprimible.
// Ejecutar con: node scripts/crear-credencial-prueba.js
const fs = require('fs')
const path = require('path')

const API_BASE = 'http://localhost:3000/api'

// Datos del estudiante de prueba
const ESTUDIANTE_TEST = {
  carnet: 'TEST-2026-0001',
  nombre: 'Carlos',
  apellido: 'Mendoza',
  carrera: 'Ingeniería de Sistemas',
  universidad: 'Universidad de Control',
  correo: 'carlos.test@universidad.edu',
  telefono: '5555-1234',
  estado: 'activo',
  color_tarjeta: 'azul',
  foto: null, // sin foto, usará iniciales
}

async function main() {
  console.log('🔐 Iniciando sesión como admin...')
  const loginRes = await fetch(`${API_BASE}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'adminpassword' }),
  })
  if (!loginRes.ok) {
    console.error('❌ Error en login:', await loginRes.text())
    process.exit(1)
  }
  const { token } = await loginRes.json()
  console.log('✅ Token obtenido')

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  }

  // 1. Crear estudiante de prueba (o usar existente)
  console.log('\n🎓 Creando estudiante de prueba...')
  let estudiante
  const createRes = await fetch(`${API_BASE}/estudiantes`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(ESTUDIANTE_TEST),
  })
  if (createRes.status === 400) {
    console.log('  → El estudiante ya existe, obteniendo datos...')
    const getRes = await fetch(`${API_BASE}/estudiantes?carnet=${ESTUDIANTE_TEST.carnet}`, {
      headers: authHeaders,
    })
    estudiante = await getRes.json()
  } else if (createRes.ok) {
    estudiante = await createRes.json()
    console.log('  ✅ Estudiante creado:', estudiante.carnet)
  } else {
    console.error('❌ Error creando estudiante:', await createRes.text())
    process.exit(1)
  }
  console.log('  → Nombre:', `${estudiante.nombre} ${estudiante.apellido}`)
  console.log('  → Carrera:', estudiante.carrera)
  console.log('  → Universidad:', estudiante.universidad)

  // 2. Generar QR
  console.log('\n📱 Generando código QR...')
  const qrRes = await fetch(`${API_BASE}/qr/generar`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ carnet: estudiante.carnet }),
  })
  if (!qrRes.ok) {
    console.error('❌ Error generando QR:', await qrRes.text())
    process.exit(1)
  }
  const { qrDataUrl } = await qrRes.json()
  console.log('  ✅ QR generado')

  // 3. Guardar PNG del QR
  const downloadDir = '/home/z/my-project/download'
  if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true })

  const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '')
  const qrPngPath = path.join(downloadDir, `QR_${estudiante.carnet}.png`)
  fs.writeFileSync(qrPngPath, Buffer.from(base64Data, 'base64'))
  console.log(`  ✅ PNG guardado: ${qrPngPath}`)

  // 4. Generar HTML imprimible de la credencial
  const html = generarHTMLCredencial(estudiante, qrDataUrl)
  const htmlPath = path.join(downloadDir, `Credencial_${estudiante.carnet}.html`)
  fs.writeFileSync(htmlPath, html)
  console.log(`  ✅ HTML imprimible: ${htmlPath}`)

  // 5. Resumen final
  console.log('\n' + '='.repeat(60))
  console.log('📋 CREDENCIAL DE PRUEBA LISTA')
  console.log('='.repeat(60))
  console.log(`Estudiante: ${estudiante.nombre} ${estudiante.apellido}`)
  console.log(`Carnet: ${estudiante.carnet}`)
  console.log(`Universidad: ${estudiante.universidad}`)
  console.log(`Carrera: ${estudiante.carrera}`)
  console.log(`Estado: ${estudiante.estado}`)
  console.log('='.repeat(60))
  console.log('\n📥 Archivos generados en /home/z/my-project/download/:')
  console.log(`   1. ${path.basename(qrPngPath)} — imagen QR lista para escanear`)
  console.log(`   2. ${path.basename(htmlPath)} — credencial completa imprimible`)
  console.log('\n💡 Cómo usar:')
  console.log('   1. Abre el archivo HTML en el navegador')
  console.log('   2. Imprime la credencial (Ctrl+P)')
  console.log('   3. Inicia sesión como guardia (guardia / guardiapassword)')
  console.log('   4. Escanea el QR con el lector del portón principal')
  console.log('   5. Verifica que se registre la entrada en el historial')
}

function generarHTMLCredencial(estudiante, qrDataUrl) {
  const palette = {
    from: '#009DD5', to: '#007BA8', chip: '#FFD700',
  }
  const estadoColor = '#5AB24B'
  const estadoLabel = 'ACTIVO'
  const iniciales = `${estudiante.nombre.charAt(0)}${estudiante.apellido.charAt(0)}`.toUpperCase()

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Credencial ${estudiante.carnet}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      padding: 40px; background: #F5F7FA;
      display: flex; flex-direction: column; justify-content: center; align-items: center;
      min-height: 100vh; font-family: 'Inter', sans-serif; gap: 32px;
    }
    h1 { color: #4A4949; font-size: 18px; font-weight: 600; }
    .instructions {
      background: white; border: 1px solid #E0E2E5; border-radius: 12px;
      padding: 20px 24px; max-width: 540px; font-size: 14px; color: #706F6F; line-height: 1.6;
    }
    .instructions strong { color: #009DD5; }
    .instructions ol { margin: 8px 0 0 20px; }
    .instructions li { margin-bottom: 4px; }

    .card {
      width: 540px; height: 340px; border-radius: 16px;
      background: linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%);
      box-shadow: 0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05);
      position: relative; overflow: hidden; display: flex; color: white;
    }
    .card::before {
      content: ''; position: absolute;
      top: -50%; right: -20%; width: 60%; height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%);
      transform: rotate(-15deg);
    }
    .left { width: 324px; padding: 24px 20px 0 24px; display: flex; flex-direction: column; position: relative; z-index: 1; }
    .header { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .logo {
      width: 30px; height: 30px; border-radius: 50%;
      background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      font-size: 14px;
    }
    .uni-name { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; }
    .uni-sub { font-size: 8px; color: rgba(255,255,255,0.6); letter-spacing: 0.05em; }
    .photo-row { display: flex; gap: 12px; margin-bottom: 14px; align-items: flex-start; }
    .photo {
      width: 72px; height: 72px; border-radius: 8px; overflow: hidden; flex-shrink: 0;
      background: rgba(255,255,255,0.15);
      border: 2px solid rgba(255,255,255,0.3);
      display: flex; align-items: center; justify-content: center;
    }
    .photo span { font-size: 26px; font-weight: 700; color: white; letter-spacing: 0.05em; }
    .info { flex: 1; min-width: 0; }
    .label { font-size: 9px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 2px; }
    .name { font-size: 19px; font-weight: 700; line-height: 1.15; margin-bottom: 4px; word-break: break-word; }
    .carrera { font-size: 11px; font-weight: 500; color: rgba(255,255,255,0.8); line-height: 1.3; }
    .chip {
      width: 40px; height: 30px; border-radius: 5px;
      background: linear-gradient(135deg, ${palette.chip} 0%, #b8860b 50%, ${palette.chip} 100%);
      margin-bottom: 12px; position: relative;
      box-shadow: inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.3);
    }
    .chip::before, .chip::after { content: ''; position: absolute; background: rgba(0,0,0,0.2); }
    .chip::before { top: 50%; left: 0; right: 0; height: 1px; }
    .chip::after { top: 0; bottom: 0; left: 50%; width: 1px; }
    .carnet { font-size: 15px; font-weight: 500; font-family: 'Courier New', monospace; color: #4DBBE5; letter-spacing: 0.15em; margin-bottom: 4px; }
    .spacer { flex: 1; }
    .stripe { height: 24px; margin: 0 -24px; background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%); position: relative; }
    .stripe::after { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: rgba(255,255,255,0.04); }
    .right { width: 216px; padding: 24px 20px 20px 12px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; position: relative; z-index: 1; }
    .hint { font-size: 8px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.12em; text-transform: uppercase; text-align: center; line-height: 1.4; }
    .qr-box { background: white; padding: 10px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    .qr-box img { width: 130px; height: 130px; display: block; }
    .estado {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 12px;
      background: ${estadoColor}22; border: 1px solid ${estadoColor}55;
      color: ${estadoColor}; font-size: 10px; font-weight: 700;
      letter-spacing: 0.1em; text-transform: uppercase;
    }
    .estado .dot { width: 6px; height: 6px; border-radius: 50%; background: ${estadoColor}; }
    @media print {
      body { background: white; padding: 0; gap: 0; }
      h1, .instructions { display: none; }
    }
  </style>
</head>
<body>
  <h1>Credencial de Prueba — Lista para Imprimir y Escanear</h1>

  <div class="instructions">
    <strong>Instrucciones para probar el lector QR del guardia:</strong>
    <ol>
      <li>Imprime esta credencial (Ctrl+P → Guardar como PDF o imprimir)</li>
      <li>Inicia sesión en el sistema como <strong>guardia</strong> (guardia / guardiapassword)</li>
      <li>Ve a "Escanear QR" en el sidebar (Portón Principal)</li>
      <li>Permite el acceso a la cámara</li>
      <li>Apunta la cámara al código QR de esta credencial</li>
      <li>Verifica que se registre la entrada y aparezca en el historial</li>
    </ol>
  </div>

  <div class="card">
    <div class="left">
      <div class="header">
        <div class="logo">U</div>
        <div>
          <div class="uni-name">${estudiante.universidad.toUpperCase()}</div>
          <div class="uni-sub">CREDENCIAL ESTUDIANTIL</div>
        </div>
      </div>
      <div class="photo-row">
        <div class="photo"><span>${iniciales}</span></div>
        <div class="info">
          <div class="label">ESTUDIANTE</div>
          <div class="name">${estudiante.nombre} ${estudiante.apellido}</div>
          <div class="carrera">${estudiante.carrera}</div>
        </div>
      </div>
      <div class="chip"></div>
      <div class="carnet">${estudiante.carnet}</div>
      <div class="spacer"></div>
      <div class="stripe"></div>
    </div>
    <div class="right">
      <div class="hint">ESCANEAR PARA<br>REGISTRAR ASISTENCIA</div>
      <div class="qr-box"><img src="${qrDataUrl}" alt="QR" /></div>
      <div class="estado"><span class="dot"></span>${estadoLabel}</div>
    </div>
  </div>

  <script>
    // Auto-imprimir al cargar (opcional, descomenta si quieres)
    // window.onload = () => setTimeout(() => window.print(), 500);
  </script>
</body>
</html>`
}

main().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
