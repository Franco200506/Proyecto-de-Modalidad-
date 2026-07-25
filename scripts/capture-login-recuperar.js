/**
 * capture-login-recuperar.js — Captura la nueva pantalla de login
 * y el flujo completo de recuperación de contraseña.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // 1. Login sin credenciales, con el nuevo link "¿Olvidaste tu contraseña?"
  console.log('1. Capturando nuevo login...');
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}/new_login.png` });
  console.log('   ✅ new_login.png');

  // 2. Hacer clic en "¿Olvidaste tu contraseña?" para abrir el modal
  console.log('2. Abriendo modal de recuperar contraseña...');
  try {
    const link = page.locator('button:has-text("Olvidaste tu contraseña"), button:has-text("olvidaste"), button:has-text("recuperar" )').first();
    await link.waitFor({ state: 'visible', timeout: 5000 });
    await link.click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/new_recuperar_paso1.png` });
    console.log('   ✅ new_recuperar_paso1.png (instrucciones)');
  } catch (e) {
    console.log('   ⚠', e.message);
  }

  // 3. Llenar el username y continuar al paso 2
  console.log('3. Llenando username y continuando al paso 2...');
  try {
    const usernameInput = page.locator('input[placeholder*="usuario" i]').last();
    await usernameInput.fill('guardia');
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/new_recuperar_paso1_filled.png` });
    console.log('   ✅ new_recuperar_paso1_filled.png');

    // Hacer clic en Continuar
    const continuarBtn = page.locator('button:has-text("Continuar")').first();
    await continuarBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/new_recuperar_paso2.png` });
    console.log('   ✅ new_recuperar_paso2.png (formulario de verificación)');
  } catch (e) {
    console.log('   ⚠', e.message);
  }

  // 4. Llenar el formulario de verificación y enviar
  console.log('4. Llenando formulario de verificación...');
  try {
    const nombreInput = page.locator('input[placeholder*="Juan"]').first();
    await nombreInput.fill('Guardia de Seguridad del Portón');
    await page.waitForTimeout(300);

    const motivoTextarea = page.locator('textarea').first();
    await motivoTextarea.fill('Olvidé mi contraseña y necesito acceso para mi turno de hoy.');
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/new_recuperar_paso2_filled.png` });
    console.log('   ✅ new_recuperar_paso2_filled.png');

    // Enviar
    const enviarBtn = page.locator('button:has-text("Enviar solicitud")').first();
    await enviarBtn.click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${OUT}/new_recuperar_paso3_confirmacion.png` });
    console.log('   ✅ new_recuperar_paso3_confirmacion.png');
  } catch (e) {
    console.log('   ⚠', e.message);
  }

  // 5. Capturar la vista de Solicitudes del admin
  console.log('5. Capturando vista de Solicitudes del admin...');
  const ctx2 = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const adminToken = await (await ctx2.newPage()).request.post(`${BASE}/api/auth`, {
    data: { username: 'admin', password: 'Captura2026!' },
  }).then(r => r.json()).then(d => d.token);
  await ctx2.close();

  const ctx3 = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await ctx3.addInitScript((t) => { localStorage.setItem('token', t); }, adminToken);
  const adminPage = await ctx3.newPage();
  await adminPage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await adminPage.waitForTimeout(2500);

  // Ir a la vista de Solicitudes
  try {
    const link = adminPage.locator('.sidebar-link:has-text("Solicitudes")').first();
    await link.click();
    await adminPage.waitForTimeout(2500);
    await adminPage.screenshot({ path: `${OUT}/new_admin_solicitudes.png` });
    console.log('   ✅ new_admin_solicitudes.png');
  } catch (e) {
    console.log('   ⚠', e.message);
  }

  await browser.close();
  console.log('\n✅ Nuevas capturas completadas en:', OUT);
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
