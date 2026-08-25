/**
 * html-to-pptx-simple.js — Convierte los 12 slides HTML simples a PPTX.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');

const SLIDES_DIR = '/home/z/my-project/download/pitch-simple-slides';
const OUT = '/home/z/my-project/download/Presentacion_Proyecto_Simple.pptx';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });

  const slideFiles = fs.readdirSync(SLIDES_DIR)
    .filter(f => f.match(/^slide_\d+\.html$/))
    .sort();

  console.log(`Encontrados ${slideFiles.length} slides HTML`);

  const images = [];
  for (const file of slideFiles) {
    const filepath = path.join(SLIDES_DIR, file);
    const imgPath = path.join(SLIDES_DIR, file.replace('.html', '.png'));

    console.log(`  Capturando ${file}...`);
    const page = await context.newPage();
    await page.goto(`file://${filepath}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: imgPath, fullPage: false });
    await page.close();
    images.push(imgPath);
    console.log(`    ✅ ${file.replace('.html', '.png')}`);
  }

  await browser.close();

  console.log('\nCreando PPTX...');
  const pptx = new pptxgen();
  pptx.defineLayout({ name: 'Pitch', width: 13.333, height: 7.5 });
  pptx.layout = 'Pitch';
  pptx.author = 'Sistema de Control de Asistencia QR - UNMRMA';
  pptx.title = 'Presentación del Proyecto (Simple)';

  for (const imgPath of images) {
    const slide = pptx.addSlide();
    slide.background = { color: 'FFFFFF' };
    slide.addImage({
      path: imgPath,
      x: 0, y: 0, w: '100%', h: '100%',
    });
  }

  await pptx.writeFile({ fileName: OUT });
  const stats = fs.statSync(OUT);
  console.log(`\n✅ PPTX generado: ${OUT}`);
  console.log(`   Tamaño: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
}

main().catch(err => { console.error('❌', err); process.exit(1); });
