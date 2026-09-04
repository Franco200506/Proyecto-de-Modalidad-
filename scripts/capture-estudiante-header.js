/**
 * capture-estudiante-header.js — Captura el header con el botón de cerrar sesión.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Login como estudiante
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const res = await p0.request.post(`${BASE}/api/auth-estudiante`, {
    data: { carnet: 'EST-2026-0001', pin: '5678' },
  });
  const { token } = await res.json();
  await ctx0.close();
  console.log('✅ Login estudiante OK');

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },  // iPhone 12 Pro
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const page = await context.newPage();

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);  // esperar a que cargue el carnet y QR
  console.log('Página cargada');

  // Captura del carnet con header visible
  await page.screenshot({ path: `${OUT}/estudiante_carnet_con_header.png`, fullPage: false });
  console.log('   ✅ estudiante_carnet_con_header.png');

  // Ir a "Mi Asistencia" para mostrar el header también ahí
  try {
    const asistenciaBtn = page.locator('button:has-text("Asistencia")').last();
    if (await asistenciaBtn.isVisible({ timeout: 2000 })) {
      await asistenciaBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `${OUT}/estudiante_asistencia_con_header.png`, fullPage: false });
      console.log('   ✅ estudiante_asistencia_con_header.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
