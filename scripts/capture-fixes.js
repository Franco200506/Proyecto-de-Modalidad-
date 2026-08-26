const { chromium } = require('playwright');
const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // === TEST 1: Vista del estudiante en desktop ===
  console.log('=== Test 1: Estudiante en desktop ===');
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const resE = await p0.request.post(`${BASE}/api/auth-estudiante`, { data: { carnet: 'EST-2026-0001', pin: '1234' } });
  const { token: estToken } = await resE.json();
  await ctx0.close();

  const deskCtx = await browser.newContext({ viewport: { width: 1360, height: 768 } });
  await deskCtx.addInitScript((t) => { localStorage.setItem('token', t); }, estToken);
  const desk = await deskCtx.newPage();
  await desk.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await desk.waitForTimeout(4000);

  // Captura carnet
  await desk.screenshot({ path: `${OUT}/fix_estudiante_desktop_carnet.png` });
  console.log('  ✅ fix_estudiante_desktop_carnet.png');

  // Ir a asistencia para ver botones de descarga
  try {
    const btn = desk.locator('button:has-text("Asistencia")').last();
    if (await btn.isVisible({ timeout: 2000 })) {
      await btn.click();
      await desk.waitForTimeout(2000);
      await desk.screenshot({ path: `${OUT}/fix_estudiante_desktop_asistencia.png` });
      console.log('  ✅ fix_estudiante_desktop_asistencia.png');
    }
  } catch (e) { console.log('  ⚠', e.message); }
  await deskCtx.close();

  // === TEST 2: Modal de credencial del admin en móvil ===
  console.log('\n=== Test 2: Modal credencial admin en móvil ===');
  const ctx1 = await browser.newContext();
  const p1 = await ctx1.newPage();
  const resA = await p1.request.post(`${BASE}/api/auth`, { data: { username: 'admin', password: 'adminpassword' } });
  const { token: adminToken } = await resA.json();
  await ctx1.close();

  const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await mobileCtx.addInitScript((t) => { localStorage.setItem('token', t); }, adminToken);
  const mobile = await mobileCtx.newPage();
  await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(3000);

  // Ir a estudiantes
  try {
    const link = mobile.locator('.sidebar-link:has-text("Estudiantes")').first();
    if (await link.isVisible({ timeout: 2000 })) {
      await link.click();
      await mobile.waitForTimeout(2500);

      // Buscar botón de QR (ícono QrCode) en la lista
      const qrBtn = mobile.locator('button:has(svg), [class*="qr"], button:has-text("QR")').first();
      // Buscar cualquier botón que tenga ícono QrCode
      const buttons = await mobile.locator('button').all();
      for (const btn of buttons) {
        const text = await btn.textContent().catch(() => '');
        if (text && text.toLowerCase().includes('qr')) {
          await btn.click();
          await mobile.waitForTimeout(2500);
          await mobile.screenshot({ path: `${OUT}/fix_admin_mobile_qr_modal.png` });
          console.log('  ✅ fix_admin_mobile_qr_modal.png');
          break;
        }
      }
    }
  } catch (e) { console.log('  ⚠', e.message); }
  await mobileCtx.close();

  await browser.close();
  console.log('\n✅ Capturas completadas');
}
main().catch(e => { console.error(e); process.exit(1); });
