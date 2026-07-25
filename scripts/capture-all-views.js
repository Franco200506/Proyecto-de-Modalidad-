/**
 * capture-all-views.js — Captura TODAS las vistas del sistema en todos sus estados.
 * Genera capturas exhaustivas para el álbum de documentación.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function loginAs(browser, username, password) {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  const res = await p.request.post(`${BASE}/api/auth`, {
    data: { username, password },
  });
  if (!res.ok()) throw new Error(`Login falló para ${username}`);
  const { token } = await res.json();
  await ctx.close();
  return token;
}

async function main() {
  const browser = await chromium.launch({ headless: true });

  console.log('=== Login como admin y guardia ===');
  const adminToken = await loginAs(browser, 'admin', 'adminpassword');
  const guardiaToken = await loginAs(browser, 'jose.cordonero', '12345');
  console.log('   ✅ Tokens obtenidos');

  // Crear contexto para admin
  const adminCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await adminCtx.addInitScript((t) => { localStorage.setItem('token', t); }, adminToken);
  const admin = await adminCtx.newPage();

  // Crear contexto para guardia
  const guardiaCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  await guardiaCtx.addInitScript((t) => { localStorage.setItem('token', t); }, guardiaToken);
  const guardia = await guardiaCtx.newPage();

  // Crear contexto sin login (para captura de login limpio)
  const anonCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const anon = await anonCtx.newPage();

  // ============================================================
  // 1. LOGIN VACÍO (limpio)
  // ============================================================
  console.log('1. Login vacío...');
  await anon.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await anon.waitForTimeout(1500);
  await anon.screenshot({ path: `${OUT}/album_01_login_vacio.png` });
  console.log('   ✅ album_01_login_vacio.png');

  // Login lleno con admin
  console.log('2. Login lleno admin...');
  try {
    const inputs = await anon.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('admin');
      await inputs[1].fill('adminpassword');
      await anon.waitForTimeout(500);
      await anon.screenshot({ path: `${OUT}/album_02_login_admin_lleno.png` });
      console.log('   ✅ album_02_login_admin_lleno.png');
      // Limpiar
      await inputs[0].fill('');
      await inputs[1].fill('');
      await anon.waitForTimeout(300);
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // Login lleno con guardia
  console.log('3. Login lleno guardia...');
  try {
    const inputs = await anon.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('jose.cordonero');
      await inputs[1].fill('12345');
      await anon.waitForTimeout(500);
      await anon.screenshot({ path: `${OUT}/album_03_login_guardia_lleno.png` });
      console.log('   ✅ album_03_login_guardia_lleno.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // ============================================================
  // VISTAS DEL ADMIN
  // ============================================================
  console.log('4. Dashboard admin...');
  await admin.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await admin.waitForTimeout(3000);
  await admin.screenshot({ path: `${OUT}/album_04_dashboard.png` });
  console.log('   ✅ album_04_dashboard.png');

  console.log('5. Estudiantes (lista)...');
  try {
    await admin.locator('.sidebar-link:has-text("Estudiantes")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_05_estudiantes_lista.png` });
    console.log('   ✅ album_05_estudiantes_lista.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('6. Estudiantes - formulario nuevo...');
  try {
    const nuevoBtn = admin.locator('button:has-text("Nuevo"), button:has-text("Crear"), button:has-text("Agregar")').first();
    if (await nuevoBtn.isVisible({ timeout: 2000 })) {
      await nuevoBtn.click();
      await admin.waitForTimeout(1500);
      await admin.screenshot({ path: `${OUT}/album_06_estudiantes_nuevo_vacio.png` });
      console.log('   ✅ album_06_estudiantes_nuevo_vacio.png');
    }
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('7. Estudiantes - formulario lleno...');
  try {
    // Llenar campos del modal
    const modalInputs = admin.locator('.modal-backdrop input, [role="dialog"] input, .fixed input').filter({ hasText: '' });
    const textInputs = admin.locator('input[type="text"], input:not([type="email"]):not([type="checkbox"]):not([type="radio"]):not([type="file"])').all();
    const emailInputs = admin.locator('input[type="email"]').all();
    
    // Llenar primer input (carnet)
    if (textInputs.length > 0) {
      await textInputs[0].fill('EST-2026-TEST');
      await admin.waitForTimeout(150);
    }
    // Llenar segundo input (nombre)
    if (textInputs.length > 1) {
      await textInputs[1].fill('Carlos Manuel');
      await admin.waitForTimeout(150);
    }
    // Llenar tercero (apellido)
    if (textInputs.length > 2) {
      await textInputs[2].fill('Mendoza López');
      await admin.waitForTimeout(150);
    }
    // Llenar cuarto (carrera o correo)
    if (emailInputs.length > 0) {
      await emailInputs[0].fill('carlos.mendoza@unahur.edu');
      await admin.waitForTimeout(150);
    }
    
    await admin.waitForTimeout(500);
    await admin.screenshot({ path: `${OUT}/album_07_estudiantes_nuevo_lleno.png` });
    console.log('   ✅ album_07_estudiantes_nuevo_lleno.png');
    
    // Cerrar modal
    const cancelBtn = admin.locator('button:has-text("Cancelar"), button:has-text("Cerrar"), [aria-label="Cerrar"], button[type="button"]').first();
    if (await cancelBtn.isVisible({ timeout: 1000 })) {
      await cancelBtn.click().catch(() => {});
      await admin.waitForTimeout(800);
    }
    // Si el modal sigue abierto, presionar Escape
    await admin.keyboard.press('Escape').catch(() => {});
    await admin.waitForTimeout(500);
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('8. Generar QR...');
  try {
    await admin.locator('.sidebar-link:has-text("Generar QR")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_08_generar_qr.png` });
    console.log('   ✅ album_08_generar_qr.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('9. Buscador QR...');
  try {
    await admin.locator('.sidebar-link:has-text("Buscador"), .sidebar-link:has-text("Buscar")').first().click();
    await admin.waitForTimeout(2000);
    await admin.screenshot({ path: `${OUT}/album_09_buscador_qr.png` });
    console.log('   ✅ album_09_buscador_qr.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('10. Reportes...');
  try {
    await admin.locator('.sidebar-link:has-text("Reportes")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_10_reportes_vacio.png` });
    console.log('   ✅ album_10_reportes_vacio.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('11. Reportes con datos...');
  try {
    // Buscar campos de fecha y llenarlos
    const dateInputs = admin.locator('input[type="date"]').all();
    if (dateInputs.length >= 2) {
      await dateInputs[0].fill('2026-07-04');
      await dateInputs[1].fill('2026-07-15');
      await admin.waitForTimeout(300);
    }
    // Buscar botón de generar/filtrar
    const genBtn = admin.locator('button:has-text("Generar"), button:has-text("Buscar"), button:has-text("Filtrar"), button:has-text("Consultar")').first();
    if (await genBtn.isVisible({ timeout: 1500 })) {
      await genBtn.click();
      await admin.waitForTimeout(3000);
    }
    await admin.screenshot({ path: `${OUT}/album_11_reportes_con_datos.png` });
    console.log('   ✅ album_11_reportes_con_datos.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('12. Usuarios/Guardias...');
  try {
    await admin.locator('.sidebar-link:has-text("Guardias"), .sidebar-link:has-text("Usuarios")').first().click();
    await admin.waitForTimeout(2500);
    await admin.screenshot({ path: `${OUT}/album_12_usuarios.png` });
    console.log('   ✅ album_12_usuarios.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('13. Horario...');
  try {
    await admin.locator('.sidebar-link:has-text("Horario")').first().click();
    await admin.waitForTimeout(2000);
    await admin.screenshot({ path: `${OUT}/album_13_horario.png` });
    console.log('   ✅ album_13_horario.png');
  } catch (e) { console.log('   ⚠', e.message); }

  // ============================================================
  // VISTAS DEL GUARDIA
  // ============================================================
  console.log('14. Guardia - Lector QR...');
  await guardia.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await guardia.waitForTimeout(3000);
  await guardia.screenshot({ path: `${OUT}/album_14_guardia_lector_qr.png` });
  console.log('   ✅ album_14_guardia_lector_qr.png');

  console.log('15. Guardia - Registro Rápido...');
  try {
    await guardia.locator('.sidebar-link:has-text("Registro Rápido")').first().click();
    await guardia.waitForTimeout(2500);
    await guardia.screenshot({ path: `${OUT}/album_15_guardia_registro_rapido.png` });
    console.log('   ✅ album_15_guardia_registro_rapido.png');
  } catch (e) { console.log('   ⚠', e.message); }

  console.log('16. Guardia - Registro Rápido con carnet...');
  try {
    const carnetInput = guardia.locator('input[placeholder*="arnet" i], input[placeholder*="Carnet"], input[type="text"]').first();
    if (await carnetInput.isVisible({ timeout: 2000 })) {
      await carnetInput.fill('EST-2026-0001');
      await guardia.waitForTimeout(500);
      await guardia.screenshot({ path: `${OUT}/album_16_guardia_carnet_ingresado.png` });
      console.log('   ✅ album_16_guardia_carnet_ingresado.png');

      // Click en buscar
      const buscarBtn = guardia.locator('button:has-text("Buscar"), button:has-text("Consultar")').first();
      if (await buscarBtn.isVisible({ timeout: 1500 })) {
        await buscarBtn.click();
        await guardia.waitForTimeout(2500);
        await guardia.screenshot({ path: `${OUT}/album_17_guardia_estudiante_encontrado.png` });
        console.log('   ✅ album_17_guardia_estudiante_encontrado.png');
      }
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Todas las capturas tomadas en:', OUT);
}

main().catch(err => { console.error('❌', err); process.exit(1); });
