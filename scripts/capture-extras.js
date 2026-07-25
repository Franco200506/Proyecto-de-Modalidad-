/**
 * capture-extras.js — Capturas adicionales: reportes con datos, 
 * estudiante form lleno, historial estudiante, login guardia lleno.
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

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await context.addInitScript((t) => { localStorage.setItem('token', t); }, token);
  const page = await context.newPage();

  // 1. Login guardia lleno (con credenciales)
  console.log('1. Capturando login guardia lleno...');
  const loginCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const loginPage = await loginCtx.newPage();
  await loginPage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await loginPage.waitForTimeout(1500);
  try {
    const inputs = await loginPage.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('jose.cordonero');
      await inputs[1].fill('12345');
      await loginPage.waitForTimeout(500);
      await loginPage.screenshot({ path: `${OUT}/extra_login_guardia_filled.png` });
      console.log('   ✅ extra_login_guardia_filled.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }
  await loginCtx.close();

  // 2. Reportes con datos (generar reporte del día)
  console.log('2. Capturando reportes con datos...');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  try {
    const link = page.locator('.sidebar-link:has-text("Reportes")').first();
    await link.click();
    await page.waitForTimeout(2000);
    // Intentar generar un reporte
    const today = new Date().toISOString().slice(0, 10);
    const startDateInput = page.locator('input[type="date"]').first();
    const endDateInput = page.locator('input[type="date"]').nth(1);
    if (await startDateInput.isVisible({ timeout: 2000 })) {
      await startDateInput.fill('2026-07-04');
      await endDateInput.fill(today);
      const genBtn = page.locator('button:has-text("Generar"), button:has-text("Buscar"), button:has-text("Filtrar")').first();
      if (await genBtn.isVisible({ timeout: 1500 })) {
        await genBtn.click();
        await page.waitForTimeout(2500);
      }
    }
    await page.screenshot({ path: `${OUT}/extra_reportes_con_datos.png` });
    console.log('   ✅ extra_reportes_con_datos.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // 3. Formulario de nuevo estudiante lleno
  console.log('3. Capturando formulario estudiante lleno...');
  try {
    const link = page.locator('.sidebar-link:has-text("Estudiantes")').first();
    await link.click();
    await page.waitForTimeout(2000);
    const nuevoBtn = page.locator('button:has-text("Nuevo"), button:has-text("Crear"), button:has-text("Agregar")').first();
    if (await nuevoBtn.isVisible({ timeout: 2000 })) {
      await nuevoBtn.click();
      await page.waitForTimeout(1200);
      // Intentar llenar el formulario
      const inputs = await page.locator('input[type="text"], input:not([type])').all();
      const fills = ['EST-2026-9999', 'Carlos', 'Mendoza', 'carlos.test@unahur.edu'];
      for (let i = 0; i < Math.min(inputs.length, 4); i++) {
        try {
          await inputs[i].fill(fills[i]);
          await page.waitForTimeout(150);
        } catch (e) {}
      }
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/extra_estudiante_form_lleno.png` });
      console.log('   ✅ extra_estudiante_form_lleno.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // 4. Dashboard con énfasis en badges (ya existe 03_dashboard.png, pero tomemos otra con enfoque)
  console.log('4. Capturando dashboard con zoom...');
  try {
    const link = page.locator('.sidebar-link:has-text("Dashboard")').first();
    await link.click();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/extra_dashboard_full.png` });
    console.log('   ✅ extra_dashboard_full.png');
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas adicionales completadas en:', OUT);
}

main().catch(err => { console.error('❌', err); process.exit(1); });
