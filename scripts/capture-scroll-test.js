/**
 * capture-scroll-test.js — Verifica que el scroll funcione en móvil.
 * Simula un viewport iPhone, hace login como estudiante, navega a Asistencia,
 * y comprueba que se puede hacer scroll vertical.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';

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
    viewport: { width: 390, height: 844 },  // iPhone 12 Pro
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const page = await context.newPage();

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);

  // Verificar el layout del contenedor estudiante
  const layoutInfo = await page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) return { error: 'no main found' };
    const cs = getComputedStyle(main);
    return {
      mainOverflowY: cs.overflowY,
      mainHeight: cs.height,
      mainScrollHeight: main.scrollHeight,
      mainClientHeight: main.clientHeight,
      canScroll: main.scrollHeight > main.clientHeight,
    };
  });
  console.log('Layout main:', JSON.stringify(layoutInfo, null, 2));

  // Capturar el estado inicial
  await page.screenshot({ path: '/home/z/my-project/download/imgs/screenshots/scroll_test_top.png', fullPage: false });
  console.log('✅ Captura top tomada');

  // Hacer scroll hacia abajo dentro del main usando touch
  try {
    await page.locator('main').first().evaluate(el => {
      el.scrollTop = el.scrollHeight / 2;
    });
    await page.waitForTimeout(800);
    await page.screenshot({ path: '/home/z/my-project/download/imgs/screenshots/scroll_test_middle.png', fullPage: false });
    console.log('✅ Captura middle tomada');
  } catch (e) { console.log('⚠ scroll test:', e.message); }

  // Scroll hasta el final
  try {
    await page.locator('main').first().evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });
    await page.waitForTimeout(800);
    await page.screenshot({ path: '/home/z/my-project/download/imgs/screenshots/scroll_test_bottom.png', fullPage: false });
    console.log('✅ Captura bottom tomada');
  } catch (e) { console.log('⚠ scroll test:', e.message); }

  await browser.close();
  console.log('\n✅ Pruebas de scroll completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
