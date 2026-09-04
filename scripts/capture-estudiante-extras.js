/**
 * capture-estudiante-extras.js — Capturas adicionales del flujo estudiante.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Login estudiante
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const res = await p0.request.post(`${BASE}/api/auth-estudiante`, {
    data: { carnet: 'EST-2026-0001', pin: '5678' },
  });
  const { token } = await res.json();
  await ctx0.close();
  console.log('✅ Login estudiante OK');

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const page = await context.newPage();

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);

  // 1. Captura del carnet con el nuevo header visible
  console.log('1. Carnet con header...');
  await page.screenshot({ path: `${OUT}/manual_est_01_carnet_full.png`, fullPage: false });
  console.log('   ✅ manual_est_01_carnet_full.png');

  // 2. Scroll a la parte media del carnet para mostrar QR grande
  console.log('2. Carnet con QR visible...');
  try {
    await page.locator('main').first().evaluate(el => {
      el.scrollTop = 200;
    });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/manual_est_02_carnet_qr.png`, fullPage: false });
    console.log('   ✅ manual_est_02_carnet_qr.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // 3. Ir a Mi Asistencia y capturar con KPIs
  console.log('3. Mi Asistencia con KPIs...');
  try {
    const asistenciaBtn = page.locator('button:has-text("Asistencia")').last();
    if (await asistenciaBtn.isVisible({ timeout: 2000 })) {
      await asistenciaBtn.click();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}/manual_est_03_asistencia_kpis.png`, fullPage: false });
      console.log('   ✅ manual_est_03_asistencia_kpis.png');

      // Scroll a la lista de registros
      await page.locator('main').first().evaluate(el => {
        el.scrollTop = 300;
      });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}/manual_est_04_asistencia_lista.png`, fullPage: false });
      console.log('   ✅ manual_est_04_asistencia_lista.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // 4. Volver al Carnet
  console.log('5. Volver al Carnet...');
  try {
    const carnetBtn = page.locator('button:has-text("Carnet")').last();
    if (await carnetBtn.isVisible({ timeout: 2000 })) {
      await carnetBtn.click();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}/manual_est_05_carnet_vuelta.png`, fullPage: false });
      console.log('   ✅ manual_est_05_carnet_vuelta.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas adicionales del estudiante completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
