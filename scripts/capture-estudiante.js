/**
 * capture-estudiante.js — Capturas del flujo del estudiante (login, carnet, asistencia).
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Usar viewport móvil para capturar como se vería en un teléfono
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },  // iPhone 12 Pro
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();

  // 1. Login vacío (mobile)
  console.log('1. Login vacío (mobile)...');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/estudiante_01_login_vacio.png`, fullPage: false });
  console.log('   ✅ estudiante_01_login_vacio.png');

  // 2. Cambiar a tab estudiante
  console.log('2. Login tab estudiante...');
  try {
    const tabBtn = page.locator('button:has-text("Estudiante")').first();
    if (await tabBtn.isVisible({ timeout: 2000 })) {
      await tabBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/estudiante_02_login_tab_estudiante.png`, fullPage: false });
      console.log('   ✅ estudiante_02_login_tab_estudiante.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // 3. Login estudiante lleno
  console.log('3. Login estudiante lleno...');
  try {
    const inputs = await page.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('EST-2026-0001');
      await inputs[1].fill('1234');
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/estudiante_03_login_lleno.png`, fullPage: false });
      console.log('   ✅ estudiante_03_login_lleno.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // 4. Hacer login y capturar el carnet
  console.log('4. Carnet digital del estudiante...');
  try {
    const btn = page.locator('button:has-text("Ver mi Carnet"), button[type="submit"]').last();
    if (await btn.isVisible({ timeout: 2000 })) {
      await btn.click();
      await page.waitForTimeout(3500);  // esperar a que cargue el carnet y QR
      await page.screenshot({ path: `${OUT}/estudiante_04_carnet_digital.png`, fullPage: false });
      console.log('   ✅ estudiante_04_carnet_digital.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // 5. Ir a "Mi Asistencia" via bottom nav
  console.log('5. Mi Asistencia...');
  try {
    const asistenciaBtn = page.locator('button:has-text("Asistencia")').last();
    if (await asistenciaBtn.isVisible({ timeout: 2000 })) {
      await asistenciaBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `${OUT}/estudiante_05_mi_asistencia.png`, fullPage: false });
      console.log('   ✅ estudiante_05_mi_asistencia.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas del estudiante completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
