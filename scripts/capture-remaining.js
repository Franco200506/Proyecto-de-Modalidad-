/**
 * capture-remaining.js — Captura las vistas restantes sin tocar el modal de estudiantes.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Login admin
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const res = await p0.request.post(`${BASE}/api/auth`, {
    data: { username: 'admin', password: 'adminpassword' },
  });
  const { token } = await res.json();
  await ctx0.close();
  console.log('✅ Login admin OK');

  const adminCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await adminCtx.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const admin = await adminCtx.newPage();

  await admin.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await admin.waitForTimeout(2500);
  console.log('Página cargada');

  // Generar QR
  console.log('Generar QR...');
  try {
    await admin.locator('.sidebar-link:has-text("Generar QR")').first().click();
    await admin.waitForTimeout(3000);
    await admin.screenshot({ path: `${OUT}/album_08_generar_qr.png` });
    console.log('   ✅ album_08_generar_qr.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // Buscador QR
  console.log('Buscador QR...');
  try {
    await admin.locator('.sidebar-link:has-text("Buscador"), .sidebar-link:has-text("Buscar")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_09_buscador_qr.png` });
    console.log('   ✅ album_09_buscador_qr.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // Reportes vacío
  console.log('Reportes vacío...');
  try {
    await admin.locator('.sidebar-link:has-text("Reportes")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_10_reportes_vacio.png` });
    console.log('   ✅ album_10_reportes_vacio.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // Usuarios
  console.log('Usuarios/Guardias...');
  try {
    await admin.locator('.sidebar-link:has-text("Guardias"), .sidebar-link:has-text("Usuarios")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_12_usuarios.png` });
    console.log('   ✅ album_12_usuarios.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // Horario
  console.log('Horario...');
  try {
    await admin.locator('.sidebar-link:has-text("Horario")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_13_horario.png` });
    console.log('   ✅ album_13_horario.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // Login guardia
  const ctx1 = await browser.newContext();
  const p1 = await ctx1.newPage();
  const res2 = await p1.request.post(`${BASE}/api/auth`, {
    data: { username: 'jose.cordonero', password: '12345' },
  });
  const { token: gToken } = await res2.json();
  await ctx1.close();
  console.log('✅ Login guardia OK');

  const guardiaCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await guardiaCtx.addInitScript((t) => { localStorage.setItem('token', t); }, gToken);
  const guardia = await guardiaCtx.newPage();

  await guardia.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await guardia.waitForTimeout(3000);
  console.log('Guardia cargado');

  // Guardia carnet ingresado y encontrado
  console.log('Guardia carnet ingresado...');
  try {
    const carnetInput = guardia.locator('input[placeholder*="arnet" i], input[placeholder*="Carnet"], input[type="text"]').first();
    if (await carnetInput.isVisible({ timeout: 2000 })) {
      await carnetInput.fill('EST-2026-0001');
      await guardia.waitForTimeout(500);
      await guardia.screenshot({ path: `${OUT}/album_16_guardia_carnet_ingresado.png` });
      console.log('   ✅ album_16_guardia_carnet_ingresado.png');

      const buscarBtn = guardia.locator('button:has-text("Buscar"), button:has-text("Consultar")').first();
      if (await buscarBtn.isVisible({ timeout: 1500 })) {
        await buscarBtn.click();
        await guardia.waitForTimeout(2500);
        await guardia.screenshot({ path: `${OUT}/album_17_guardia_estudiante_encontrado.png` });
        console.log('   ✅ album_17_guardia_estudiante_encontrado.png');
      }
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas restantes completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
