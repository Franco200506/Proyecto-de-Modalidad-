/**
 * capture-guardia-screens.js — Captura screenshots de las pantallas del guardia.
 * Las vistas del guardia son: Escanear QR (LectorQrView) y Registro Rápido (AsistenciaRapidaView).
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // 1. Login como guardia
  console.log('1. Login como guardia...');
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  // Crear guardia de prueba si no existe
  const bcrypt = require('bcryptjs');
  // Login directo
  const res = await p0.request.post(`${BASE}/api/auth`, {
    data: { username: 'guardia', password: 'Captura2026!' },
  });

  let token;
  if (res.ok()) {
    const data = await res.json();
    token = data.token;
    console.log('   ✅ Login guardia exitoso');
  } else {
    // Si el guardia no tiene esa contraseña, actualizarla via API admin
    console.log('   ⚠ Login guardia falló, actualizando contraseña via admin...');
    const adminRes = await p0.request.post(`${BASE}/api/auth`, {
      data: { username: 'admin', password: 'Captura2026!' },
    });
    const adminData = await adminRes.json();

    // Buscar el guardia y actualizar su contraseña
    // Primero obtener lista de usuarios
    const usersRes = await p0.request.get(`${BASE}/api/usuarios`, {
      headers: { Authorization: `Bearer ${adminData.token}` },
    });
    const users = await usersRes.json();
    const guardia = users.find(u => u.rol === 'guardia');
    if (guardia) {
      // Actualizar contraseña del guardia
      await p0.request.put(`${BASE}/api/usuarios/${guardia.id}`, {
        headers: { Authorization: `Bearer ${adminData.token}`, 'Content-Type': 'application/json' },
        data: { ...guardia, password: 'Captura2026!' },
      });
      console.log(`   ✅ Guardia actualizado (id=${guardia.id})`);
    }

    // Reintentar login
    const res2 = await p0.request.post(`${BASE}/api/auth`, {
      data: { username: 'guardia', password: 'Captura2026!' },
    });
    if (res2.ok()) {
      const data = await res2.json();
      token = data.token;
      console.log('   ✅ Login guardia exitoso (segundo intento)');
    } else {
      throw new Error('No se pudo hacer login como guardia');
    }
  }
  await ctx0.close();

  // 2. Contexto con token del guardia
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await context.addInitScript((t) => {
    localStorage.setItem('token', t);
  }, token);

  const page = await context.newPage();

  // 3. Cargar la página principal
  console.log('2. Cargando página principal del guardia...');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // 4. Capturar vista del Lector QR (debería ser la vista por defecto del guardia)
  console.log('3. Capturando Escanear QR...');
  try {
    const link = page.locator(`.sidebar-link:has-text("Escanear QR")`).first();
    if (await link.isVisible({ timeout: 3000 })) {
      await link.click();
      await page.waitForTimeout(2500);
    }
    await page.screenshot({ path: `${OUT}/guardia_01_lector_qr.png` });
    console.log('   ✅ guardia_01_lector_qr.png');
  } catch (e) {
    console.log('   ⚠', e.message);
    await page.screenshot({ path: `${OUT}/guardia_01_lector_qr.png` });
  }

  // 5. Capturar Registro Rápido
  console.log('4. Capturando Registro Rápido...');
  try {
    const link = page.locator(`.sidebar-link:has-text("Registro Rápido")`).first();
    await link.waitFor({ state: 'visible', timeout: 5000 });
    await link.click();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${OUT}/guardia_02_registro_rapido.png` });
    console.log('   ✅ guardia_02_registro_rapido.png');
  } catch (e) {
    console.log('   ⚠', e.message);
    await page.screenshot({ path: `${OUT}/guardia_02_registro_rapido.png` });
  }

  // 6. En registro rápido, simular búsqueda de un estudiante para capturar el panel de confirmación
  console.log('5. Simulando búsqueda de estudiante en Registro Rápido...');
  try {
    // Buscar un carnet válido en la BD via API
    const estRes = await page.request.get(`${BASE}/api/estudiantes?limit=1`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    let carnet = 'EST-2026-0001'; // fallback
    if (estRes.ok()) {
      const estData = await estRes.json();
      if (Array.isArray(estData) && estData.length > 0) {
        carnet = estData[0].carnet;
      } else if (estData.data && estData.data.length > 0) {
        carnet = estData.data[0].carnet;
      }
    }
    console.log(`   Buscando carnet: ${carnet}`);

    // Localizar el input del carnet y escribir
    const carnetInput = page.locator('input[placeholder*="arnet" i], input[placeholder*="Carnet"], input[type="text"]').first();
    await carnetInput.waitFor({ state: 'visible', timeout: 3000 });
    await carnetInput.fill(carnet);
    await page.waitForTimeout(500);

    // Capturar con el carnet escrito
    await page.screenshot({ path: `${OUT}/guardia_03_carnet_ingresado.png` });
    console.log('   ✅ guardia_03_carnet_ingresado.png');

    // Hacer clic en Buscar
    const buscarBtn = page.locator('button:has-text("Buscar"), button:has-text("Consultar")').first();
    if (await buscarBtn.isVisible({ timeout: 2000 })) {
      await buscarBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `${OUT}/guardia_04_estudiante_encontrado.png` });
      console.log('   ✅ guardia_04_estudiante_encontrado.png');
    }
  } catch (e) {
    console.log('   (no se pudo simular búsqueda)', e.message);
  }

  // 7. Volver al Lector QR para capturar la vista con el panel de confirmación
  console.log('6. Volviendo a Lector QR...');
  try {
    const link = page.locator(`.sidebar-link:has-text("Escanear QR")`).first();
    await link.click();
    await page.waitForTimeout(2000);
    // Capturar detalle del panel (puede haber historial)
    await page.screenshot({ path: `${OUT}/guardia_05_lector_qr_historial.png` });
    console.log('   ✅ guardia_05_lector_qr_historial.png');
  } catch (e) {
    console.log('   ⚠', e.message);
  }

  await browser.close();
  console.log('\n✅ Capturas del guardia completadas en:', OUT);
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
