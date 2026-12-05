#!/usr/bin/env node
/**
 * Graba un video FIJO (sin scroll) de la web en TIEMPO REAL (velocidad natural de sus animaciones).
 * Uso: node tools/grabar_vitrina_real.js <slug> <carpeta-del-sitio> [salida] [texto-entrada] [desk|mob] [segundos]
 * Deja img/vitrina/<slug>-<desk|mob>.{mp4,jpg}. Útil cuando el modo cuadro a cuadro (grabar_vitrina.js) acelera las animaciones.
 */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const [slug, siteDir, outArg, gateText, modeArg, secArg] = process.argv.slice(2);
const OUT = path.resolve(outArg || 'img/vitrina'); const m = modeArg || 'desk'; const SEC = parseFloat(secArg) || 8;
const c = m === 'mob' ? { w: 390, h: 844, mobile: true, scale: 270, crf: 30 } : { w: 1280, h: 800, mobile: false, scale: 960, crf: 30 };
const PORT = 8900 + Math.floor(Math.random() * 90);
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '-d', path.resolve(siteDir)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vreal-'));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, isMobile: c.mobile, hasTouch: c.mobile, deviceScaleFactor: 1, recordVideo: { dir: tmp, size: { width: c.w, height: c.h } } });
  const p = await ctx.newPage(); const t0 = Date.now();
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await p.goto(`http://localhost:${PORT}/`, { waitUntil: 'load', timeout: 30000 }).catch(e => console.log(e.message));
  await p.waitForTimeout(2200);
  if (gateText) { const g = p.getByText(new RegExp(gateText, 'i')).first(); if (await g.count()) { await g.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1200); } }
  const ini = (Date.now() - t0) / 1000;            // lo anterior (carga + entrada) se recorta
  await p.waitForTimeout(SEC * 1000);
  const vid = p.video(); await ctx.close(); const webm = await vid.path(); await browser.close(); srv.kill();
  const mp4 = path.join(OUT, `${slug}-${m}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(ini), '-i', webm, '-t', String(SEC), '-r', '25', '-an', '-vf', `scale=${c.scale}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(c.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', `select=eq(n\\,30),scale=${c.scale}:-2`, '-frames:v', '1', '-q:v', '7', path.join(OUT, `${slug}-${m}.jpg`)]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`ok ${slug}-${m}: ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB`);
})();
