/**
 * capture-screens.js — Captura screenshots de las pantallas del admin.
 * Inyecta el JWT en localStorage y navega via clics en la sidebar.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // 1. Login via API
  console.log('1. Login via API...');
  const ctx0 = await browser.newContext();
  const p0 = await ctx0.newPage();
  const res = await p0.request.post(`${BASE}/api/auth`, {
    data: { username: 'admin', password: 'Captura2026!' },
  });
  if (!res.ok()) throw new Error('Login falló');
  const { token } = await res.json();
  console.log('   ✅ Token JWT obtenido');
  await ctx0.close();

  // 2. Contexto con token inyectado
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await context.addInitScript((t) => {
    localStorage.setItem('token', t);
  }, token);

  const page = await context.newPage();

  // 3. Capturar pantalla de login (en contexto separado sin token)
  console.log('2. Capturando login...');
  const loginCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const loginPage = await loginCtx.newPage();
  await loginPage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await loginPage.waitForTimeout(2000);
  await loginPage.screenshot({ path: `${OUT}/01_login.png` });
  console.log('   ✅ 01_login.png');

  // Llenar el formulario de login
  try {
    const inputs = await loginPage.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('admin');
      await inputs[1].fill('Captura2026!');
      await loginPage.waitForTimeout(800);
      await loginPage.screenshot({ path: `${OUT}/02_login_filled.png` });
      console.log('   ✅ 02_login_filled.png');
    }
  } catch (e) {
    console.log('   (no se pudo llenar formulario de login)', e.message);
  }
  await loginCtx.close();

  // 4. Cargar dashboard con token
  console.log('3. Cargando dashboard...');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Capturar cada vista usando los labels de la sidebar
  const views = [
    { name: '03_dashboard', label: 'Dashboard' },
    { name: '04_estudiantes', label: 'Estudiantes' },
    { name: '05_generar_qr', label: 'Generar QR' },
    { name: '06_reportes', label: 'Reportes' },
    { name: '07_guardias', label: 'Guardias' },
    { name: '08_horario', label: 'Horario' },
  ];

  for (const v of views) {
    console.log(`4. Capturando ${v.name} (${v.label})...`);
    try {
      // Buscar el elemento de la sidebar que contenga el texto exacto
      const link = page.locator(`.sidebar-link:has-text("${v.label}")`).first();
      await link.waitFor({ state: 'visible', timeout: 5000 });
      await link.click();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${OUT}/${v.name}.png` });
      console.log(`   ✅ ${v.name}.png`);
    } catch (e) {
      console.log(`   ⚠ Error: ${e.message}`);
      // Captura de todas formas
      await page.screenshot({ path: `${OUT}/${v.name}.png` });
    }
  }

  // 5. Volver a estudiantes y capturar formulario de nuevo estudiante si existe
  console.log('5. Capturando formulario de nuevo estudiante...');
  try {
    const link = page.locator(`.sidebar-link:has-text("Estudiantes")`).first();
    await link.click();
    await page.waitForTimeout(2000);

    // Buscar botón de "Nuevo" o "Crear"
    const nuevoBtn = page.locator('button:has-text("Nuevo"), button:has-text("Crear"), button:has-text("Agregar")').first();
    if (await nuevoBtn.isVisible({ timeout: 2000 })) {
      await nuevoBtn.click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/09_estudiante_nuevo_form.png` });
      console.log('   ✅ 09_estudiante_nuevo_form.png');
    }
  } catch (e) {
    console.log('   (no se pudo capturar formulario nuevo estudiante)', e.message);
  }

  await browser.close();
  console.log('\n✅ Capturas completadas en:', OUT);
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
