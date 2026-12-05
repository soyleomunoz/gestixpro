#!/usr/bin/env node
/**
 * Graba un video FIJO (sin scroll) de la web en TIEMPO REAL (velocidad natural de sus animaciones).
 * El render headless va a ~12 cuadros/s: se descartan los repetidos y se interpolan (mpdecimate+minterpolate) para que el scroll salga fluido. Con SCROLL=1 baja suave por la página (como la vitrina). Uso: node tools/grabar_vitrina_real.js <slug> <carpeta-del-sitio> [salida] [texto-entrada] [desk|mob] [segundos]
 * Deja img/vitrina/<slug>-<desk|mob>.{mp4,jpg}. Útil cuando el modo cuadro a cuadro (grabar_vitrina.js) acelera las animaciones.
 */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const [slug, siteDir, outArg, gateText, modeArg, secArg] = process.argv.slice(2);
const OUT = path.resolve(outArg || 'img/vitrina'); const m = modeArg || 'desk'; const SEC = process.env.SCROLL ? 7.3 : (parseFloat(secArg) || 8);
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
  await p.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });
  if (gateText) { const g = p.getByText(new RegExp(gateText, 'i')).first(); if (await g.count()) { await g.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1200); } }
  const ini = (Date.now() - t0) / 1000;            // lo anterior (carga + entrada) se recorta
  if (process.env.SCROLL) { // pausa 1.2 s, baja suave 5.5 s (hasta ~2.2 pantallas) y mantiene 0.6 s
    await p.waitForTimeout(1200);
    await p.evaluate(() => new Promise(res => {
      const max = Math.min(document.documentElement.scrollHeight - innerHeight, innerHeight * 2.2), D = 5500, t0 = performance.now();
      const e = t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      (function f(n) { const t = Math.min(1, (n - t0) / D); scrollTo(0, max * e(t)); t < 1 ? requestAnimationFrame(f) : res(); })(t0);
    }));
    await p.waitForTimeout(600);
  } else await p.waitForTimeout(SEC * 1000);
  const vid = p.video(); await ctx.close(); const webm = await vid.path(); await browser.close(); srv.kill();
  // 1) cuadros a 25 fps tal cual salieron; 2) se descartan los repetidos (el render va a ~12 cuadros/s);
  // 3) se interpola entre los distintos respetando su tiempo real, para que el movimiento salga fluido y a la misma velocidad
  const fr = path.join(tmp, 'fr'); fs.mkdirSync(fr);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(ini), '-i', webm, '-t', String(SEC), '-r', '25', '-an', '-q:v', '2', path.join(fr, 'f%04d.jpg')]);
  const lista = path.join(tmp, 'lista.txt');
  execFileSync('python3', ['-I', '-c', `
import sys,os,numpy as np
from PIL import Image
d=sys.argv[1]; names=sorted(os.listdir(d)); prev=None; keep=[]
for i,n in enumerate(names):
    im=np.asarray(Image.open(os.path.join(d,n)).convert('L').resize((160,100)),dtype=float)
    if prev is None or np.abs(im-prev).mean()>0.35: keep.append(i); prev=im
keep.append(len(names)-1)
out=os.path.join(d,'..','sm'); os.makedirs(out,exist_ok=True)
for a,b in zip(keep,keep[1:]):
    A=Image.open(os.path.join(d,names[a])).convert('RGB'); B=Image.open(os.path.join(d,names[b])).convert('RGB')
    for i in range(a,b):
        Image.blend(A,B,(i-a)/(b-a)).save(os.path.join(out,'f%04d.jpg'%i),quality=92)
Image.open(os.path.join(d,names[-1])).save(os.path.join(out,'f%04d.jpg'%(len(names)-1)),quality=92)
`, fr]);
  const mp4 = path.join(OUT, `${slug}-${m}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '25', '-i', path.join(tmp, 'sm', 'f%04d.jpg'), '-an', '-vf', `scale=${c.scale}:-2`, '-t', String(SEC), '-c:v', 'libx264', '-preset', 'slow', '-crf', String(c.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', `select=eq(n\\,30),scale=${c.scale}:-2`, '-frames:v', '1', '-q:v', '7', path.join(OUT, `${slug}-${m}.jpg`)]);
  if (process.env.KEEP) fs.copyFileSync(webm, process.env.KEEP);
  if (!process.env.KEEP) fs.rmSync(tmp, { recursive: true, force: true }); else console.log('tmp', tmp);
  console.log(`ok ${slug}-${m}: ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB`);
})();
