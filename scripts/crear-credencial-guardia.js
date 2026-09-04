// Script para generar la credencial del guardia de seguridad.
// Genera: PNG del QR + HTML imprimible de la credencial.
// Ejecutar con: node scripts/crear-credencial-guardia.js
const fs = require('fs')
const path = require('path')
const QRCode = require('qrcode')

// Datos del guardia
const GUARDIA = {
  username: 'jose.cordonero',
  nombre: 'José Manolo',
  apellido: 'Cordonero Flores',
  rol: 'guardia',
  cargo: 'Guardia de Seguridad',
  asignacion: 'Portón Principal',
  universidad: 'Universidad de Control',
  identificacion: 'GRD-2026-001',
  estado: 'Activo',
}

async function main() {
  console.log('🛡️  Generando credencial del guardia de seguridad...')
  console.log(`   Nombre: ${GUARDIA.nombre} ${GUARDIA.apellido}`)
  console.log(`   Usuario: ${GUARDIA.username}`)

  const downloadDir = '/home/z/my-project/download'
  if (!fs.existsSync(downloadDir)) fs.mkdirSync(downloadDir, { recursive: true })

  // 1. Generar QR con datos del guardia
  console.log('\n📱 Generando código QR del guardia...')
  const qrData = JSON.stringify({
    tipo: 'guardia',
    username: GUARDIA.username,
    identificacion: GUARDIA.identificacion,
  })

  const qrDataUrl = await QRCode.toDataURL(qrData, {
    width: 400,
    margin: 2,
    color: {
      dark: '#007BA8',  // Azul oscuro corporativo
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  })
  console.log('   ✅ QR generado')

  // 2. Guardar PNG del QR
  const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '')
  const qrPngPath = path.join(downloadDir, `QR_Guardia_${GUARDIA.identificacion}.png`)
  fs.writeFileSync(qrPngPath, Buffer.from(base64Data, 'base64'))
  console.log(`   ✅ PNG guardado: ${qrPngPath}`)

  // 3. Generar HTML imprimible de la credencial
  const html = generarHTMLCredencial(GUARDIA, qrDataUrl)
  const htmlPath = path.join(downloadDir, `Credencial_Guardia_${GUARDIA.identificacion}.html`)
  fs.writeFileSync(htmlPath, html)
  console.log(`   ✅ HTML imprimible: ${htmlPath}`)

  // 4. Resumen
  console.log('\n' + '='.repeat(60))
  console.log('🛡️  CREDENCIAL DEL GUARDIA LISTA')
  console.log('='.repeat(60))
  console.log(`   Nombre:          ${GUARDIA.nombre} ${GUARDIA.apellido}`)
  console.log(`   Usuario:         ${GUARDIA.username}`)
  console.log(`   Contraseña:      12345`)
  console.log(`   Cargo:           ${GUARDIA.cargo}`)
  console.log(`   Asignación:      ${GUARDIA.asignacion}`)
  console.log(`   Identificación:  ${GUARDIA.identificacion}`)
  console.log(`   Estado:          ${GUARDIA.estado}`)
  console.log('='.repeat(60))
  console.log('\n📥 Archivos generados en /home/z/my-project/download/:')
  console.log(`   1. ${path.basename(qrPngPath)} — código QR del guardia`)
  console.log(`   2. ${path.basename(htmlPath)} — credencial completa imprimible`)
  console.log('\n💡 Cómo usar:')
  console.log('   1. Abre el archivo HTML en el navegador')
  console.log('   2. Imprime la credencial (Ctrl+P)')
  console.log('   3. Inicia sesión con:')
  console.log('      - Usuario:    jose.cordonero')
  console.log('      - Contraseña: 12345')
}

function generarHTMLCredencial(guardia, qrDataUrl) {
  // Paleta corporativa
  const AZUL = '#009DD5'
  const AZUL_OSCURO = '#007BA8'
  const VERDE = '#5AB24B'
  const GRIS = '#706F6F'
  const GRIS_OSCURO = '#4A4949'

  // Iniciales para el avatar
  const iniciales = `${guardia.nombre.charAt(0)}${guardia.apellido.charAt(0)}`.toUpperCase()

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Credencial Guardia - ${guardia.nombre} ${guardia.apellido}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      padding: 40px; background: #F5F7FA;
      display: flex; flex-direction: column; justify-content: center; align-items: center;
      min-height: 100vh; font-family: 'Inter', sans-serif; gap: 32px;
    }
    h1 { color: ${GRIS_OSCURO}; font-size: 18px; font-weight: 600; }
    .instructions {
      background: white; border: 1px solid #E0E2E5; border-radius: 12px;
      padding: 20px 24px; max-width: 540px; font-size: 14px; color: ${GRIS}; line-height: 1.6;
    }
    .instructions strong { color: ${AZUL}; }
    .instructions ol { margin: 8px 0 0 20px; }
    .instructions li { margin-bottom: 4px; }

    /* Credencial horizontal estilo tarjeta bancaria */
    .card {
      width: 540px; height: 340px; border-radius: 16px;
      background: linear-gradient(135deg, ${AZUL_OSCURO} 0%, #003D5C 100%);
      box-shadow: 0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05);
      position: relative; overflow: hidden; display: flex; color: white;
    }
    .card::before {
      content: ''; position: absolute;
      top: -50%; right: -20%; width: 60%; height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%);
      transform: rotate(-15deg);
    }
    /* Banda verde lateral decorativa (identifica al personal de seguridad) */
    .card::after {
      content: ''; position: absolute;
      left: 0; top: 0; bottom: 0; width: 6px;
      background: ${VERDE};
    }

    .left { width: 324px; padding: 24px 20px 0 30px; display: flex; flex-direction: column; position: relative; z-index: 1; }
    .header { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .logo {
      width: 32px; height: 32px; border-radius: 50%;
      background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      font-size: 16px; font-weight: 700;
    }
    .uni-name { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; }
    .uni-sub { font-size: 8px; color: rgba(255,255,255,0.6); letter-spacing: 0.05em; }

    /* Banda de identificación de seguridad */
    .security-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 8px; border-radius: 4px;
      background: ${VERDE}; color: white;
      font-size: 8px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
      margin-bottom: 12px; width: fit-content;
    }
    .security-badge::before { content: '🛡️'; font-size: 10px; }

    .photo-row { display: flex; gap: 12px; margin-bottom: 14px; align-items: flex-start; }
    .photo {
      width: 72px; height: 72px; border-radius: 8px; overflow: hidden; flex-shrink: 0;
      background: rgba(255,255,255,0.15);
      border: 2px solid ${VERDE};
      display: flex; align-items: center; justify-content: center;
    }
    .photo span { font-size: 26px; font-weight: 700; color: white; letter-spacing: 0.05em; }
    .info { flex: 1; min-width: 0; }
    .label { font-size: 9px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 2px; }
    .name { font-size: 19px; font-weight: 700; line-height: 1.15; margin-bottom: 4px; word-break: break-word; }
    .cargo { font-size: 11px; font-weight: 500; color: ${VERDE}; line-height: 1.3; margin-bottom: 2px; }
    .asignacion { font-size: 10px; font-weight: 400; color: rgba(255,255,255,0.7); line-height: 1.3; }

    .chip {
      width: 40px; height: 30px; border-radius: 5px;
      background: linear-gradient(135deg, #FFD700 0%, #b8860b 50%, #FFD700 100%);
      margin-bottom: 12px; position: relative;
      box-shadow: inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.3);
    }
    .chip::before, .chip::after { content: ''; position: absolute; background: rgba(0,0,0,0.2); }
    .chip::before { top: 50%; left: 0; right: 0; height: 1px; }
    .chip::after { top: 0; bottom: 0; left: 50%; width: 1px; }

    .id-number { font-size: 15px; font-weight: 500; font-family: 'Courier New', monospace; color: #4DBBE5; letter-spacing: 0.15em; margin-bottom: 4px; }

    .spacer { flex: 1; }
    .stripe { height: 24px; margin: 0 -30px 0 -30px; background: linear-gradient(180deg, #1a1a1a 0%, #0a0a0a 50%, #1a1a1a 100%); position: relative; }
    .stripe::after { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: rgba(255,255,255,0.04); }

    .right { width: 216px; padding: 24px 20px 20px 12px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; position: relative; z-index: 1; }
    .hint { font-size: 8px; font-weight: 600; color: rgba(255,255,255,0.5); letter-spacing: 0.12em; text-transform: uppercase; text-align: center; line-height: 1.4; }
    .qr-box { background: white; padding: 10px; border-radius: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    .qr-box img { width: 130px; height: 130px; display: block; }
    .estado {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 12px;
      background: ${VERDE}22; border: 1px solid ${VERDE}55;
      color: #8FCB82; font-size: 10px; font-weight: 700;
      letter-spacing: 0.1em; text-transform: uppercase;
    }
    .estado .dot { width: 6px; height: 6px; border-radius: 50%; background: ${VERDE}; }

    /* Reverso de la credencial (información adicional) */
    .card-back {
      width: 540px; height: 340px; border-radius: 16px;
      background: white; border: 1px solid #E0E2E5;
      box-shadow: 0 20px 60px rgba(0,0,0,0.08);
      padding: 30px; display: flex; flex-direction: column; gap: 16px;
    }
    .card-back h3 { color: ${GRIS_OSCURO}; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
    .info-item { display: flex; flex-direction: column; gap: 2px; }
    .info-label { font-size: 9px; color: ${GRIS}; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
    .info-value { font-size: 14px; color: ${GRIS_OSCURO}; font-weight: 500; }
    .credentials-box {
      background: #F5F7FA; border-left: 3px solid ${AZUL};
      padding: 12px 16px; border-radius: 4px;
    }
    .credentials-box .info-label { color: ${AZUL_OSCURO}; }
    .credentials-box .info-value { font-family: 'Courier New', monospace; font-size: 16px; }
    .footer-note { font-size: 9px; color: ${GRIS}; text-align: center; margin-top: auto; line-height: 1.5; }

    @media print {
      body { background: white; padding: 0; gap: 0; }
      h1, .instructions { display: none; }
      .card, .card-back { box-shadow: none; }
    }
  </style>
</head>
<body>
  <h1>Credencial del Guardia de Seguridad — Lista para Imprimir</h1>

  <div class="instructions">
    <strong>Instrucciones:</strong>
    <ol>
      <li>Imprime esta credencial (Ctrl+P → Guardar como PDF o imprimir)</li>
      <li>Recorta la credencial por los bordes de la tarjeta</li>
      <li>Plastifica para mayor durabilidad (tamaño tarjeta bancaria)</li>
      <li>Entrega al guardia para su identificación y acceso al sistema</li>
    </ol>
  </div>

  <!-- FRENTE DE LA CREDENCIAL -->
  <div class="card">
    <div class="left">
      <div class="header">
        <div class="logo">U</div>
        <div>
          <div class="uni-name">${guardia.universidad.toUpperCase()}</div>
          <div class="uni-sub">CREDENCIAL DE PERSONAL</div>
        </div>
      </div>

      <div class="security-badge">SEGURIDAD</div>

      <div class="photo-row">
        <div class="photo"><span>${iniciales}</span></div>
        <div class="info">
          <div class="label">GUARDIA</div>
          <div class="name">${guardia.nombre} ${guardia.apellido}</div>
          <div class="cargo">${guardia.cargo}</div>
          <div class="asignacion">Asignación: ${guardia.asignacion}</div>
        </div>
      </div>

      <div class="chip"></div>
      <div class="id-number">${guardia.identificacion}</div>

      <div class="spacer"></div>
      <div class="stripe"></div>
    </div>
    <div class="right">
      <div class="hint">CÓDIGO DE<br>IDENTIFICACIÓN</div>
      <div class="qr-box"><img src="${qrDataUrl}" alt="QR Guardia" /></div>
      <div class="estado"><span class="dot"></span>${guardia.estado.toUpperCase()}</div>
    </div>
  </div>

  <!-- REVERSO DE LA CREDENCIAL (con credenciales de acceso) -->
  <div class="card-back">
    <h3>Información de Acceso al Sistema</h3>

    <div class="info-grid">
      <div class="info-item">
        <div class="info-label">Nombre Completo</div>
        <div class="info-value">${guardia.nombre} ${guardia.apellido}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Identificación</div>
        <div class="info-value" style="font-family: 'Courier New', monospace;">${guardia.identificacion}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Cargo</div>
        <div class="info-value">${guardia.cargo}</div>
      </div>
      <div class="info-item">
        <div class="info-label">Asignación</div>
        <div class="info-value">${guardia.asignacion}</div>
      </div>
    </div>

    <div class="credentials-box">
      <div class="info-grid" style="grid-template-columns: 1fr 1fr;">
        <div class="info-item">
          <div class="info-label">Usuario del Sistema</div>
          <div class="info-value">${guardia.username}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Contraseña</div>
          <div class="info-value">12345</div>
        </div>
      </div>
    </div>

    <div class="footer-note">
      Esta credencial es personal e intransferible. En caso de pérdida, reportar inmediatamente
      a la administración. El uso indebido será responsabilidad del titular.<br>
      Universidad de Control — Departamento de Seguridad — 2026
    </div>
  </div>

</body>
</html>`
}

main().catch((err) => {
  console.error('❌ Error:', err)
  process.exit(1)
})
