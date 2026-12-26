#!/usr/bin/env node
/**
 * Graba los videos de la vitrina del hero (escritorio + móvil) de una web.
 *
 * Uso:
 *   node tools/grabar_vitrina.js <slug> <carpeta-del-sitio> [carpeta-salida] [texto-del-boton-de-entrada] [ancho-escritorio]
 *
 * Ejemplos:
 *   node tools/grabar_vitrina.js makeupcolorive ../makeupcolorive
 *   node tools/grabar_vitrina.js rubensantos ../rubensantosclass img/vitrina "entrar en silencio"
 *   node tools/grabar_vitrina.js kenpochile ../kenpochile img/vitrina "" 1600   (ancho mayor si algo queda cortado a los lados)
 *
 * Variables opcionales: NOSCROLL=desk|mob (video fijo, sin scroll) · EXTRA_CSS='...' (CSS extra solo para grabar) · INIT_JS='...' (JS que corre antes de cargar la web, ej. localStorage.setItem("mark-tema","dark")) · SLOW=0.7 (animaciones de la web más lentas) · CRF=22 (más calidad, para detalles finos como partículas) · SOLO=desk|mob (regrabar solo una versión) · WARM=ms (esperar antes de grabar, ej. WARM=14000 en KenpoChile para que las burbujas ya estén a la vista).
 *
 * Requisitos: Node, `playwright` (con Chromium), `ffmpeg` y `python3`.
 * Levanta el sitio en local (sin red externa), captura el scroll CUADRO A CUADRO
 * (así es siempre fluido, aunque la web sea pesada) y deja en la carpeta de salida:
 *   <slug>-desk.mp4  <slug>-desk.jpg   (escritorio 1280x800, o el ancho indicado, -> 960 px)
 *   <slug>-mob.mp4   <slug>-mob.jpg    (móvil 390x844 -> 270 px)
 */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [slug, siteDir, outArg, gateText, deskW] = process.argv.slice(2);
if (!slug || !siteDir) { console.error('Uso: node tools/grabar_vitrina.js <slug> <carpeta-del-sitio> [salida] [texto-entrada]'); process.exit(1); }
const OUT = path.resolve(outArg || 'img/vitrina');
fs.mkdirSync(OUT, { recursive: true });
const PORT = 8900 + Math.floor(Math.random() * 90);
const SLOW = parseFloat(process.env.SLOW) || 1; // <1 = animaciones de la web más lentas (0.7 = 70 % de la velocidad real)
const NOSCROLL = process.env.NOSCROLL || ''; // desk|mob: ese video queda fijo (sin scroll), solo animaciones de la web
const CRFD = parseInt(process.env.CRF, 10) || 0;
const REST = 24, MOVE = 110, HOLD = 12, FPS = 20;
const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '-d', path.resolve(siteDir)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 900));
  // sin hilos aparte para animaciones/compositor: así el reloj virtual manda sobre TODAS las animaciones
  const browser = await chromium.launch({ args: ['--disable-threaded-animation'] });
  const DW = parseInt(deskW, 10) || 1280;
  const modes = { desk: { w: DW, h: Math.round(DW * 0.625), mobile: false, scale: 960, crf: 32 }, mob: { w: 390, h: 844, mobile: true, scale: 270, crf: 30 } };
  for (const [m, c] of Object.entries(modes)) {
    if (process.env.SOLO && process.env.SOLO !== m) continue;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitrina-'));
    const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, isMobile: c.mobile, hasTouch: c.mobile, deviceScaleFactor: 1 });
    if (process.env.INIT_JS) await ctx.addInitScript('try{' + process.env.INIT_JS + '}catch(e){}'); // JS antes de cargar la web (ej. fijar el tema oscuro en localStorage)
    const p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); // sin red externa
    await p.goto(`http://localhost:${PORT}/`, { waitUntil: 'load', timeout: 30000 }).catch(e => console.log(e.message));
    await p.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });
    if (process.env.EXTRA_CSS) await p.addStyleTag({ content: process.env.EXTRA_CSS }); // ej. realzar detalles finos
    await p.waitForTimeout(2200);
    if (gateText) { // pantallas de entrada tipo "Entrar en silencio"
      const g = p.getByText(new RegExp(gateText, 'i')).first();
      if (await g.count()) { await g.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1200); }
    }
    const max = await p.evaluate(() => Math.min(document.documentElement.scrollHeight - innerHeight, innerHeight * 2.2));
    // Tiempo virtual: cada cuadro avanza EXACTAMENTE 1/FPS s de la página (animaciones a velocidad real,
    // aunque la web sea pesada o el equipo lento). Sin esto, las animaciones salen aceleradas.
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
    const avanzar = ms => new Promise(async res => {
      cdp.once('Emulation.virtualTimeBudgetExpired', res);
      await cdp.send('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: ms });
    });
    // WARM=ms: deja correr la web (en tiempo virtual) antes de grabar, p. ej. para que las burbujas/partículas ya estén a la vista
    for (let w = 0; w < (parseInt(process.env.WARM, 10) || 0); w += 500) await avanzar(500);
    for (let k = 0; k < REST + MOVE + HOLD; k++) {
      const t = Math.min(1, Math.max(0, (k - REST) / MOVE));
      // el evaluate se queda esperando con el tiempo pausado: se lanza y se avanza el reloj a la vez
      const sc = p.evaluate(y => scrollTo(0, y), (NOSCROLL === m ? 0 : max) * ease(t));
      await avanzar(1000 / FPS * SLOW);
      await sc;
      await p.screenshot({ path: path.join(tmp, `f${String(k).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 85 });
    }
    await ctx.close();
    const mp4 = path.join(OUT, `${slug}-${m}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-an',
      '-vf', `scale=${c.scale}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRFD || c.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', `select=eq(n\\,30),scale=${c.scale}:-2`, '-frames:v', '1', '-q:v', '7', path.join(OUT, `${slug}-${m}.jpg`)]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`ok ${slug}-${m}: ${(fs.statSync(mp4).size / 1024).toFixed(0)} KB`);
  }
  await browser.close(); srv.kill();
})();
