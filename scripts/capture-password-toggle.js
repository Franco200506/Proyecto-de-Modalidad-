/**
 * capture-password-toggle.js — Captura del botón mostrar/ocultar contraseña.
 */
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const OUT = '/home/z/my-project/download/imgs/screenshots';

async function main() {
  const browser = await chromium.launch({ headless: true });

  // Captura en vista móvil
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await mobileCtx.newPage();

  console.log('1. Login móvil (oculto)...');
  await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await mobile.waitForTimeout(1500);

  // Llenar credenciales admin
  try {
    const inputs = await mobile.locator('input').all();
    if (inputs.length >= 2) {
      await inputs[0].fill('admin');
      await inputs[1].fill('adminpassword');
      await mobile.waitForTimeout(500);
      await mobile.screenshot({ path: `${OUT}/toggle_01_personal_oculto.png`, fullPage: false });
      console.log('   ✅ toggle_01_personal_oculto.png');

      // Clic en el botón de mostrar contraseña
      const eyeBtn = mobile.locator('button[aria-label="Mostrar contraseña"]').first();
      if (await eyeBtn.isVisible({ timeout: 2000 })) {
        await eyeBtn.click();
        await mobile.waitForTimeout(500);
        await mobile.screenshot({ path: `${OUT}/toggle_02_personal_visible.png`, fullPage: false });
        console.log('   ✅ toggle_02_personal_visible.png');
      }
    }
  } catch (e) { console.log('   ⚠', e.message); }

  // Cambiar a tab estudiante
  console.log('3. Estudiante (oculto)...');
  try {
    const tabEstudiante = mobile.locator('button:has-text("Estudiante")').first();
    if (await tabEstudiante.isVisible({ timeout: 2000 })) {
      await tabEstudiante.click();
      await mobile.waitForTimeout(500);

      const inputs = await mobile.locator('input').all();
      if (inputs.length >= 2) {
        await inputs[0].fill('EST-2026-0001');
        await inputs[1].fill('5678');
        await mobile.waitForTimeout(500);
        await mobile.screenshot({ path: `${OUT}/toggle_03_estudiante_oculto.png`, fullPage: false });
        console.log('   ✅ toggle_03_estudiante_oculto.png');

        const eyeBtn = mobile.locator('button[aria-label="Mostrar contraseña"]').first();
        if (await eyeBtn.isVisible({ timeout: 2000 })) {
          await eyeBtn.click();
          await mobile.waitForTimeout(500);
          await mobile.screenshot({ path: `${OUT}/toggle_04_estudiante_visible.png`, fullPage: false });
          console.log('   ✅ toggle_04_estudiante_visible.png');
        }
      }
    }
  } catch (e) { console.log('   ⚠', e.message); }

  await browser.close();
  console.log('\n✅ Capturas completadas');
}

main().catch(err => { console.error('❌', err); process.exit(1); });
