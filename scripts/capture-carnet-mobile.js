const { chromium } = require('playwright');
const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const res = await p0.request.post(`${BASE}/api/auth-estudiante`, { data: { carnet: 'EST-2026-0001', pin: '1234' } });
  const { token } = await res.json();
  await ctx0.close();

  const context = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const page = await context.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}/carnet_mobile_fixed.png`, fullPage: false });
  console.log('✅ Captura tomada');
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });
