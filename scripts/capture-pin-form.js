/**
 * capture-pin-form.js — Captura del formulario de estudiantes con el nuevo campo PIN.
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
  const page = await adminCtx.newPage();

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  console.log('Página cargada');

  // Ir a estudiantes
  console.log('Abriendo Estudiantes...');
  await page.locator('.sidebar-link:has-text("Estudiantes")').first().click();
  await page.waitForTimeout(2500);

  // Clic en Nuevo Estudiante
  console.log('Abriendo formulario Nuevo Estudiante...');
  const nuevoBtn = page.locator('button:has-text("Nuevo"), button:has-text("Crear"), button:has-text("Agregar")').first();
  if (await nuevoBtn.isVisible({ timeout: 2000 })) {
    await nuevoBtn.click();
    await page.waitForTimeout(1500);

    // Scroll hasta el final del modal para que se vea el campo de PIN
    await page.locator('.modal-backdrop').first().evaluate(el => {
      el.scrollTop = el.scrollHeight;
    }).catch(() => {});
    await page.waitForTimeout(800);

    await page.screenshot({ path: `${OUT}/pin_form_nuevo_vacio.png`, fullPage: false });
    console.log('   ✅ pin_form_nuevo_vacio.png');

    // Llenar PIN aleatorio con el botón "Generar"
    const generarBtn = page.locator('button:has-text("Generar")').first();
    if (await generarBtn.isVisible({ timeout: 1500 })) {
      await generarBtn.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/pin_form_nuevo_con_pin.png`, fullPage: false });
      console.log('   ✅ pin_form_nuevo_con_pin.png');
    }
  }

  await browser.close();
  console.log('\n✅ Capturas completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
