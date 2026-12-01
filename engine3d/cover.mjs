// Cover (TikTok-Titelbild) für ein 3D-Erklärvideo:
// node engine3d/cover.mjs videos3d/eXX --t 21.0 --title "WARUM LIEGT|SCHOTTER|UNTER DEN SCHIENEN?" --hl 1 [--y 0.16]
// --font anton (Meistgesucht-Serie), --t: Zeitpunkt des Hintergrund-Frames (ohne Untertitel), --title: Zeilen mit |, --hl: Index der gelben Zeile
// Ausgabe: <dir>/cover.jpg (1080×1920)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2); const dir = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); }).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
page.on('pageerror', e => console.error('[pageerror]', e.message));
await page.goto(`http://localhost:${server.address().port}/engine3d/render3d.html?video=${dir}`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
const url = await page.evaluate(({ t, title, hl, y, font }) => {
  window.NO_SUBS = true; if (window.COVER_SCENE) window.COVER_SCENE(); else window.renderFrame(t, 0.95);
  const c = document.getElementById('out'), g = c.getContext('2d'), W = c.width, H = c.height;
  // Abdunkeln oben für Lesbarkeit
  const gr = g.createLinearGradient(0, 0, 0, H * 0.55); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.55);
  const lines = title.split('|'); const F = font === 'anton' ? 'Anton' : 'Montserrat, "Liberation Sans", sans-serif'; const WT = font === 'anton' ? '' : '900 ';
  let yy = H * y; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach((ln, i) => {
    let size = (i === hl ? 96 : 62) * (font === 'anton' ? 1.25 : 1); g.font = `${WT}${size}px ${F}`;
    while (g.measureText(ln).width > W - 70 && size > 30) { size -= 2; g.font = `${WT}${size}px ${F}`; }
    yy += size * 0.62;
    g.save(); g.translate(W / 2, yy); if (i === hl) g.rotate(-0.03);
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.lineWidth = size * 0.22; g.strokeStyle = '#000'; g.strokeText(ln, 0, 0); g.shadowColor = 'transparent';
    g.fillStyle = i === hl ? '#ffd93d' : '#ffffff'; g.fillText(ln, 0, 0); g.restore();
    yy += size * 0.62 + 6;
  });
  return c.toDataURL('image/png');
}, { font: opt('font', 'montserrat'), t: Number(opt('t', 2)), title: opt('title', 'TITEL'), hl: Number(opt('hl', 1)), y: Number(opt('y', 0.12)) });
const tmp = path.join(ROOT, dir, 'cover_720.png'); fs.writeFileSync(tmp, Buffer.from(url.split(',')[1], 'base64'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-vf', 'scale=1080:1920:flags=lanczos', '-q:v', '2', path.join(ROOT, dir, 'cover.jpg')]);
fs.unlinkSync(tmp); console.log('cover', path.join(dir, 'cover.jpg'));
await browser.close(); server.close();
