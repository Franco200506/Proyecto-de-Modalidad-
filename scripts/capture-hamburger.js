/**
 * capture-hamburger.js — Capturas del botón de hamburguesa y sidebar colapsable.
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

  // ============================================================
  // Vista desktop
  // ============================================================
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await desktopCtx.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const desktop = await desktopCtx.newPage();

  await desktop.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await desktop.waitForTimeout(3000);

  // 1. Desktop con sidebar expandido (default)
  console.log('1. Desktop sidebar expandido...');
  await desktop.screenshot({ path: `${OUT}/hamburger_01_desktop_expanded.png`, fullPage: false });
  console.log('   ✅ hamburger_01_desktop_expanded.png');

  // 2. Desktop con sidebar colapsado (clic en hamburguesa)
  console.log('2. Desktop sidebar colapsado...');
  try {
    const hamburgerBtn = desktop.locator('button[aria-label="Cerrar menú"]').first();
    if (await hamburgerBtn.isVisible({ timeout: 2000 })) {
      await hamburgerBtn.click();
      await desktop.waitForTimeout(1000);
      await desktop.screenshot({ path: `${OUT}/hamburger_02_desktop_collapsed.png`, fullPage: false });
      console.log('   ✅ hamburger_02_desktop_collapsed.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await desktopCtx.close();

  // ============================================================
  // Vista móvil (admin)
  // ============================================================
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await mobileCtx.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const mobile = await mobileCtx.newPage();

  await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(3000);

  // 3. Móvil con sidebar oculto (default)
  console.log('3. Móvil sidebar oculto...');
  await mobile.screenshot({ path: `${OUT}/hamburger_03_mobile_hidden.png`, fullPage: false });
  console.log('   ✅ hamburger_03_mobile_hidden.png');

  // 4. Móvil con sidebar abierto (clic en hamburguesa)
  console.log('4. Móvil sidebar abierto...');
  try {
    const hamburgerBtn = mobile.locator('button[aria-label="Abrir menú"]').first();
    if (await hamburgerBtn.isVisible({ timeout: 2000 })) {
      await hamburgerBtn.click();
      await mobile.waitForTimeout(1000);
      await mobile.screenshot({ path: `${OUT}/hamburger_04_mobile_open.png`, fullPage: false });
      console.log('   ✅ hamburger_04_mobile_open.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await mobileCtx.close();
  await browser.close();
  console.log('\n✅ Capturas completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
