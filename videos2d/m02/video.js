// Meistgesucht – Teil 2: Schweiz (Walter Stürm, der „Ausbrecherkönig“)
import * as N from '../../engine2d/noir.js';
const { W, H, ctx, YEL, RED, clamp, lerp, easeOut, ease, back, CITY } = N;

const words = await (await fetch('/videos2d/m02/words.json')).json();
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = N.makeChunks(words, { 'neunzehnhundertzweiundvierzig': '1942', 'neunzehnhunderteinundachtzig': '1981', 'neunzehnhundertsiebenundachtzig': '1987', 'neunzehnhundertachtundneunzig': '1998', 'neunzehnhundertneunundneunzig': '1999', 'zweitausendeinundzwanzig': '2021', 'hundertzehn': '110', 'acht': '8', 'zwei': '2' }, 3);
const KEYS = ['schweiz', '8', 'haft', 'zürich', 'walter', 'stürm', '1942', 'goldach', 'industriellenfamilie', 'autospengler', 'stiehlt', 'einbrüche', 'gefälschte', 'bande', 'banküberfall', 'italien', 'frankreich', 'gomera', 'kein', 'lange', '1981', 'regensdorf', 'zettel', 'ostereiersuchen', 'ausbrecherkönig', 'verbrecher', 'gentleman-ganove', 'flucht', '1987', '110', 'isolationshaft', '1998', 'frei', 'untersuchungshaft', '1999', 'frauenfeld', '2021', 'verfilmt', 'nächstes', 'likes'];
const DURATION = words[words.length - 1].e + 1.6;
const ME = { shirt: '#6a5038', pants: '#2a2a30', hair: '#4a3020' };
const stache = (x, y, s) => { const k = s * 1.18; ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.ellipse(x, y - 193 * k, 13 * k, 4.5 * k, 0, 0, 7); ctx.fill(); };
const stuerm = (x, y, s, o = {}) => { N.person(x, y, s, { ...ME, ...o }); if (!o.sil) stache(x, y, s); };
function car(x, y, s, col = '#b8322a', T = 0, moving = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; N.roundRect(-150, -70, 300, 60, 16); ctx.fill(); ctx.beginPath(); ctx.moveTo(-90, -70); ctx.lineTo(-55, -120); ctx.lineTo(60, -120); ctx.lineTo(100, -70); ctx.fill();
  ctx.fillStyle = '#9ac4e0'; ctx.beginPath(); ctx.moveTo(-75, -74); ctx.lineTo(-50, -110); ctx.lineTo(0, -110); ctx.lineTo(0, -74); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -74); ctx.lineTo(10, -110); ctx.lineTo(55, -110); ctx.lineTo(85, -74); ctx.fill();
  ctx.fillStyle = '#ffe9a0'; ctx.fillRect(138, -58, 12, 14); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(-150, -58, 8, 14);
  for (const wx of [-90, 90]) { ctx.save(); ctx.translate(wx, -10); ctx.rotate(T * 12 * moving); ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#aaa'; ctx.fillRect(-14, -3, 28, 6); ctx.restore(); }
  ctx.restore();
}
function cellBg(dark = 0) { N.bg('#4a4c52', '#26272b'); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; for (let y = 60; y < 1000; y += 70) for (let x = (y / 70) % 2 ? 0 : 60; x < W; x += 120) ctx.strokeRect(x, y, 120, 70); N.ground(1000, '#1c1c20'); if (dark) { ctx.fillStyle = `rgba(0,0,8,${dark})`; ctx.fillRect(0, 0, W, H); } }
function prison(y, T) { // Strafanstalt: Mauer + Wachturm + Zellentrakt
  ctx.fillStyle = '#5a5850'; ctx.fillRect(60, y - 380, 420, 300); ctx.fillStyle = '#ffd98a'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if ((r * 7 + c * 3) % 5) ctx.fillRect(90 + c * 64, y - 350 + r * 66, 22, 30);
  ctx.fillStyle = '#2a2a2a'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) for (let b = 0; b < 3; b++) ctx.fillRect(94 + c * 64 + b * 7, y - 350 + r * 66, 2, 30);
  ctx.fillStyle = '#6e6a60'; ctx.fillRect(0, y - 150, W, 150); ctx.fillStyle = '#4a4840'; for (let x = 0; x < W; x += 40) ctx.fillRect(x, y - 160, 30, 12);
  ctx.fillStyle = '#4e4c46'; ctx.fillRect(540, y - 470, 70, 320); ctx.fillStyle = '#3a3834'; ctx.fillRect(520, y - 510, 110, 50); ctx.beginPath(); ctx.moveTo(510, y - 510); ctx.lineTo(575, y - 560); ctx.lineTo(640, y - 510); ctx.fill();
  ctx.save(); ctx.translate(575, y - 485); ctx.rotate(Math.sin(T * 0.9) * 0.5 + 0.6); const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, 'rgba(255,240,180,0.35)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(160, 600); ctx.lineTo(-160, 600); ctx.fill(); ctx.restore();
}
function egg(x, y, r, col, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.1); for (let i = 0; i <= 6; i++) ctx.lineTo(-r * 0.7 + i * r * 0.233, -r * 0.1 + (i % 2 ? -r * 0.18 : 0)); ctx.stroke(); ctx.restore(); }

const S = []; const sh = (i, o) => S.push({ t0: w(i), ...o });
// 0 Hook: Flaggen + Silhouetten
S.push({ t0: 0, cap: false, draw(lt, T) {
  const codes = ['us', 'fr', 'jp', 'br', 'gb', 'it', 'fi'], i = Math.floor(lt / 0.34) % codes.length;
  N.bg('#0b0b0e', '#060607'); N.wavyFlag(codes[i], T, 190, 420); N.ground(820, '#0a0908');
  ctx.strokeStyle = 'rgba(255,190,60,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 820); ctx.stroke();
  N.silhouette(W / 2, 820, 1.7, i, T); N.seriesTitle(); } });
// 5 Globus dreht in die Schweiz
sh(5, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); const k = ease(lt / 0.8); N.globe(W / 2, H * 0.56, lerp(230, 300, k), lerp(-90, 8.2, k), lerp(15, 46.8, k), { cross: [8.2, 46.8] }); N.seriesTitle(); } });
// 7 TEIL 2 – SCHWEIZ
sh(7, { cap: false, zoom: 0.06, draw(lt, T) { const p = N.mapView([8.2, 46.75], lerp(8200, 9000, lt / 1), {}); N.countryFlag(p, '756', 'ch', clamp(lt / 0.3)); N.popTxt('TEIL 2', W / 2, 150, 58, YEL, clamp(lt / 0.25)); N.popTxt('SCHWEIZ', W / 2, 240, 120, RED, clamp((lt - 0.1) / 0.3)); } });
// 8 Acht Mal aus der Haft verschwunden – Strichliste
sh(8, { draw(lt, T) { cellBg(); N.windowFrame(260, 180, 200, 160, ['#203050', '#304060']); N.bars(268, 180, 184, 160);
  const n = Math.min(8, Math.floor(clamp((T - w(8)) / 1.6) * 8.99)); ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, x0 = 170 + g * 230; ctx.beginPath(); if (j < 4) { ctx.moveTo(x0 + j * 36, 640); ctx.lineTo(x0 + j * 36 + 6, 800); } else { ctx.moveTo(x0 - 20, 760); ctx.lineTo(x0 + 140, 670); } ctx.stroke(); }
  ctx.fillStyle = '#5a4030'; ctx.fillRect(80, 900, 360, 40); ctx.fillStyle = '#d8d0c0'; ctx.fillRect(80, 880, 360, 24);
  N.popTxt('8×', 560, 760, 150, YEL, clamp((T - w(8)) / 0.3)); if (T > w(15)) N.stamp('AUSGEBROCHEN', W / 2, 1070, clamp((T - w(15)) / 0.25), { size: 54, rot: -0.08 }); }, capY: H * 0.36 });
// 16 Halb Zürich drückt die Daumen
sh(16, { draw(lt, T) { N.bg('#1a1430', '#4a2a40'); N.stars(T, 0.4);
  N.skyline(820, { seed: 7, col: '#3a2a3a', dark: true });
  ctx.fillStyle = '#5a4a62'; ctx.fillRect(250, 420, 80, 380); ctx.fillRect(390, 420, 80, 380); ctx.fillRect(230, 600, 260, 200); for (const x of [250, 390]) { ctx.beginPath(); ctx.moveTo(x - 6, 420); ctx.lineTo(x + 40, 330); ctx.lineTo(x + 86, 420); ctx.fill(); }
  ctx.fillStyle = '#ffd98a'; for (const x of [275, 415]) { ctx.fillRect(x, 470, 30, 50); ctx.fillRect(x, 560, 30, 30); }
  N.ground(820, '#16121a');
  for (let i = 0; i < 9; i++) { const x = 30 + i * 85 + (i % 2) * 10, up = Math.sin(T * 6 + i) * 0.15; N.person(x, 1180 + (i % 2) * 40, 0.85, { sil: true, armUp: 2.6 + up, T }); }
  N.locLabel('ZÜRICH', 'DIE SZENE FEIERT IHN', lt); }, capY: H * 0.33 });
// 25 Walter Stürm – Plakat
sh(25, { zoom: 0.05, draw(lt, T) { N.bg('#2a2420', '#14110f'); N.glow(W / 2, 800, 420, 'rgba(255,200,80,0.12)'); N.poster(W / 2, 800, 1.1 * back(clamp(lt / 0.35)), 'WALTER STÜRM', 'GESUCHT IN DER SCHWEIZ', -0.03); }, capY: H * 0.25 });
// 27 Goldach 1942
sh(27, { draw(lt, T) { const p = N.mapView([9.0, 47.1], lerp(9500, 10500, lt / 3), { hl: [['756', 'rgba(218,41,28,0.35)']] }); N.cityDot(p, CITY.goldach, 'GOLDACH', YEL); { const [gx, gy] = p(CITY.goldach); N.crosshair(gx, gy, 26 + Math.sin(T * 6) * 3); } N.cityDot(p, CITY.zuerich, 'ZÜRICH');
  const [x, y] = p([9.4, 47.62]); N.txt('BODENSEE', x, y, 30, '#cfe6ff', { stroke: 0.12 }); N.locLabel('GOLDACH · 1942', 'KANTON ST. GALLEN', lt); }, capY: H * 0.72 });
// 33 Industriellenfamilie – Fabrik
sh(33, { draw(lt, T) { N.bg('#c8b090', '#e8d8b8'); for (let i = 0; i < 3; i++) { const x = 160 + i * 150; ctx.fillStyle = '#7a4a3a'; ctx.fillRect(x, 420, 40, 300); for (let k = 0; k < 4; k++) { const t = (T * 0.4 + k * 0.25 + i * 0.1) % 1; ctx.fillStyle = `rgba(90,90,90,${0.45 * (1 - t)})`; ctx.beginPath(); ctx.arc(x + 20 + t * 60, 400 - t * 260, 24 + t * 50, 0, 7); ctx.fill(); } }
  ctx.fillStyle = '#9a5a44'; ctx.fillRect(80, 640, 560, 340); ctx.fillStyle = '#7a3a2a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(80 + i * 140, 640); ctx.lineTo(220 + i * 140, 560); ctx.lineTo(220 + i * 140, 640); ctx.fill(); }
  ctx.fillStyle = '#ffe2a0'; for (let c = 0; c < 6; c++) ctx.fillRect(110 + c * 88, 700, 50, 70); N.ground(980, '#5a5048');
  N.person(W / 2, 1100, 0.7, { shirt: '#ffffff', pants: '#1a2a4a', hair: '#4a3020', T }); N.popTxt('REICHE FAMILIE', W / 2, 420, 70, YEL, clamp((lt - 0.3) / 0.3)); }, capY: H * 0.18 });
// 36 Autospengler – Werkstatt
sh(36, { draw(lt, T) { N.bg('#2e3238', '#1a1c20'); ctx.fillStyle = '#3a3e46'; ctx.fillRect(40, 420, 640, 30); ctx.fillStyle = '#ffeeb0'; ctx.fillRect(200, 450, 320, 8); N.glow(W / 2, 520, 360, 'rgba(255,240,180,0.12)');
  ctx.fillStyle = '#555'; for (let i = 0; i < 6; i++) ctx.fillRect(80 + i * 40, 520, 8, 60 + (i % 3) * 20); N.ground(1000, '#24262a');
  car(330, 1000, 1.25, '#3a6aa8', T, 0); stuerm(590, 1060, 0.85, { shirt: '#2a4a7a', T, armUp: 0.6 + Math.sin(T * 8) * 0.3 });
  N.locLabel('LEHRE', 'AUTOSPENGLER', lt); }, capY: H * 0.33 });
// 44 Stiehlt sie – Auto fährt weg
sh(44, { draw(lt, T) { N.bg('#0e1428', '#2a2a48'); N.stars(T, 0.6); N.moon(560, 280, 46); N.skyline(960, { seed: 5, col: '#20203a', dark: true }); N.ground(960, '#121218'); ctx.fillStyle = '#e8e0a0'; for (let x = 0; x < W; x += 90) ctx.fillRect((x - lt * 300) % W + (x - lt * 300 < 0 ? W : 0), 1040, 50, 6);
  const k = easeOut(clamp(lt / 1.3)); car(lerp(-180, 900, k * 0.9), 1010, 1.1, '#b8322a', T, 1); N.stamp('GESTOHLEN', W / 2, 640, clamp((lt - 0.2) / 0.25), { size: 64, rot: -0.1 }); }, capY: H * 0.36 });
// 47 Einbrüche
sh(47, { draw(lt, T) { N.bg('#0a0e1c', '#141a2c'); N.stars(T, 0.5); ctx.fillStyle = '#3a3440'; ctx.fillRect(140, 380, 440, 620); N.windowFrame(240, 520, 240, 260, ['#ffd98a', '#e8a050']);
  const open = clamp(lt / 0.5); ctx.fillStyle = '#2a2430'; ctx.fillRect(240, 520, 240 * (1 - open * 0.6), 260); N.ground(1000, '#0e0e14');
  N.person(lerp(560, 420, clamp(lt / 0.6)), 1080, 0.9, { sil: true, T, walk: 1 - clamp(lt / 0.6) }); N.popTxt('EINBRÜCHE', W / 2, 270, 80, YEL, clamp(lt / 0.25)); }, capY: H * 0.88 });
// 50 Gefälschte Dokumente
sh(50, { draw(lt, T) { N.bg('#2a2420', '#14110f'); N.passport(230, 700, -0.15, 1.4, clamp(lt / 0.25)); N.paper(470, 720, 300, 400, 0.1, 'AUSWEIS', { sub: 'NAME: ???', lines: 8 }); N.stamp('GEFÄLSCHT', W / 2, 760, clamp((lt - 0.25) / 0.22), { size: 66, rot: -0.15 }); }, capY: H * 0.3 });
// 52 Raubzüge mit der Bande
sh(52, { draw(lt, T) { N.bg('#1a1418', '#0a0809'); N.glow(W / 2, 760, 400, 'rgba(232,53,43,0.15)'); N.ground(1000, '#0c0a0a');
  [[-1, 0.15], [0, 0], [1, 0.3]].forEach(([d, dl]) => { const k = back(clamp((lt - dl) / 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(W / 2 + d * 190, 1060); ctx.scale(k, k); N.person(0, 0, d ? 0.9 : 1.05, { suit: true, hair: '#1a1a1a', T }); ctx.fillStyle = '#111'; ctx.fillRect(-32, -258 * (d ? 0.9 : 1.05), 64, 20); ctx.fillStyle = '#0a0a0a'; ctx.fillRect(-30 * (d ? 0.9 : 1.05) * 1.18, -258 * (d ? 0.9 : 1.05), 60 * (d ? 0.9 : 1.05) * 1.18, 16); ctx.restore(); });
  N.popTxt('DIE BANDE', W / 2, 300, 84, RED, clamp(lt / 0.25)); }, capY: H * 0.4 });
// 56 Banküberfall
sh(56, { zoom: 0.05, draw(lt, T) { N.bg('#d8d0c0', '#a8a090'); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(110, 520, 500, 460); ctx.fillStyle = '#c8c0b0'; ctx.beginPath(); ctx.moveTo(80, 520); ctx.lineTo(360, 400); ctx.lineTo(640, 520); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#f4efe4'; ctx.fillRect(140 + i * 100, 560, 40, 420); }
  N.txt('BANK', 360, 480, 44, '#3a3a3a', { stroke: 0, shadow: false }); N.ground(980, '#7a7468'); const on = Math.floor(T * 6) % 2; ctx.fillStyle = on ? '#ff3a2a' : '#5a1a14'; ctx.beginPath(); ctx.arc(360, 380, 26, Math.PI, 0); ctx.fill(); if (on) N.glow(360, 380, 260, 'rgba(255,40,30,0.35)');
  N.person(lerp(560, 760, clamp((lt - 0.4) / 1)), 1060, 0.9, { suit: true, hair: '#1a1a1a', walk: 1, T, box: true }); }, capY: H * 0.25 });
// 59 Gefängnisse in vier Ländern
sh(59, { draw(lt, T) { const hl = []; if (T > w(63)) hl.push(['756', 'rgba(218,41,28,0.7)']); if (T > w(65)) hl.push(['380', 'rgba(0,146,70,0.55)']); if (T > w(67)) hl.push(['250', 'rgba(0,85,164,0.55)']); if (T > w(71)) hl.push(['724', 'rgba(241,191,0,0.35)']);
  const p = N.mapView([-1, 39], lerp(880, 940, lt / 4), { hl }); const fl = [[w(63), 'ch', [8.2, 46.8], 'SCHWEIZ', 50, -50], [w(65), 'it', [12.6, 42.8], 'ITALIEN', 20, 150], [w(67), 'fr', [2.5, 46.6], 'FRANKREICH', -90, -10], [w(71), 'es', CITY.lagomera, 'LA GOMERA', 0, 0]];
  for (const [t, c, ll, n, dx, dy] of fl) if (T > t) { const k = back(clamp((T - t) / 0.3)), [x, y] = p(ll); ctx.save(); ctx.translate(x + dx, y + dy); ctx.scale(k, k); ctx.fillStyle = '#111'; ctx.fillRect(-46, -84, 92, 64); N.flag(c, -42, -80, 84, 56); ctx.fillStyle = 'rgba(30,30,30,0.85)'; for (let b = 0; b < 5; b++) ctx.fillRect(-38 + b * 18, -80, 4, 56); ctx.restore(); N.cityDot(p, ll, '', YEL); N.txt(n, x + dx, y + dy + 6 * k, 26 * k, '#fff', { stroke: 0.14 }); } }, capY: H * 0.22 });
// 75 Kein Gefängnis hält ihn – Gitter offen
sh(75, { draw(lt, T) { cellBg(0.35); const gap = easeOut(clamp(lt / 0.8)) * 70; ctx.fillStyle = '#3a3e46'; for (let i = 0; i <= 10; i++) { const x = 70 + i * 58, d = i === 5 ? -gap : i === 6 ? gap : 0; ctx.save(); ctx.translate(x + d * 0.5, 0); ctx.fillRect(-7, 380, 14, 620); ctx.restore(); } ctx.fillRect(50, 370, 620, 20); ctx.fillRect(50, 990, 620, 20);
  stuerm(lerp(380, 380, 0), lerp(1150, 1200, clamp(lt / 1.2)), lerp(0.7, 1.05, clamp(lt / 1.2)), { T, walk: 1 }); }, capY: H * 0.24 });
// 81 Ostern 1981 – Regensdorf
sh(81, { draw(lt, T) { N.bg('#080c1a', '#1a2038'); N.stars(T, 0.7); N.moon(140, 230, 40); prison(1000, T); N.ground(1000, '#0c0e14');
  ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 8; const rl = clamp((lt - 0.4) / 0.6); ctx.beginPath(); ctx.moveTo(300, 850); ctx.lineTo(310, 850 + rl * 150); ctx.stroke(); for (let i = 0; i < 4 * rl; i++) { ctx.fillStyle = '#e8e2d0'; ctx.fillRect(296, 870 + i * 36, 20, 8); }
  if (lt > 1) N.person(lerp(310, 120, clamp((lt - 1) / 1.5)), 1080, 0.7, { sil: true, walk: 1, T });
  N.locLabel('REGENSDORF · OSTERN 1981', 'STRAFANSTALT', lt); }, capY: H * 0.24 });
// 89 Der Zettel
sh(89, { zoom: 0.06, draw(lt, T) { cellBg(); ctx.fillStyle = '#5a4030'; ctx.fillRect(60, 900, 600, 60); ctx.fillStyle = '#c8c0b0'; ctx.fillRect(60, 860, 600, 50); ctx.fillStyle = '#ece4d4'; ctx.fillRect(80, 830, 160, 40);
  const k = back(clamp((T - w(95)) / 0.35)); ctx.save(); ctx.translate(W / 2, 700); ctx.rotate(-0.05); ctx.scale(k, k); ctx.fillStyle = '#f6f0dc'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 20; ctx.fillRect(-250, -150, 500, 300); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(80,120,200,0.3)'; ctx.lineWidth = 2; for (let y = -100; y < 150; y += 46) { ctx.beginPath(); ctx.moveTo(-230, y); ctx.lineTo(230, y); ctx.stroke(); }
  ctx.fillStyle = '#1a2a6a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const show = T > w(96) ? 1 : 0; if (show) { ctx.font = 'italic 40px JBMono'; ctx.fillText('Bin beim', 0, -70); ctx.fillText('Ostereiersuchen.', 0, -16); } if (T > w(99)) { ctx.font = 'italic 44px JBMono'; ctx.fillText('– Stürm', 80, 80); } ctx.restore();
  if (T > w(98)) { const e = clamp((T - w(98)) / 0.4); egg(140, 1080 + (1 - e) * 60, 50, '#e8352b', -0.3); egg(260, 1100 + (1 - e) * 80, 44, '#ffd43b', 0.2); egg(470, 1090 + (1 - e) * 70, 48, '#3a8ad8', 0.3); egg(590, 1110 + (1 - e) * 90, 40, '#3ad06a', -0.2); } }, capY: H * 0.3 });
// 100 Ausbrecherkönig – Zeitung
sh(100, { draw(lt, T) { N.bg('#1e1a16', '#0e0c0a'); const k = easeOut(clamp(lt / 0.5)); ctx.save(); ctx.translate(W / 2, 760); ctx.rotate((1 - k) * 6 - 0.05); ctx.scale(k, k);
  ctx.fillStyle = '#efe8d8'; ctx.fillRect(-280, -360, 560, 720); ctx.fillStyle = '#222'; ctx.font = '30px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DIE ZEITUNG · 1981', 0, -320); ctx.fillRect(-250, -296, 500, 4);
  ctx.font = '70px Anton'; ctx.fillText('DER', 0, -230); ctx.fillStyle = RED; ctx.font = '62px Anton'; ctx.fillText('AUSBRECHERKÖNIG', 0, -150); ctx.fillStyle = '#bbb'; ctx.fillRect(-250, -90, 240, 300); ctx.restore();
  if (k > 0.99) { stuerm(W / 2 - 135, 1010, 0.62, { T }); ctx.fillStyle = YEL; const cx = W / 2 - 135, cy = 1010 - 280 * 0.62 * 1.18 - 10, b = back(clamp((T - w(105)) / 0.3)); ctx.save(); ctx.translate(cx, cy); ctx.scale(b, b); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, -34); ctx.lineTo(-17, -14); ctx.lineTo(0, -44); ctx.lineTo(17, -14); ctx.lineTo(34, -34); ctx.lineTo(34, 0); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#888'; for (let i = 0; i < 9; i++) ctx.fillRect(W / 2 + 20, 690 + i * 32, 230 - (i % 3) * 30, 10); } }, capY: H * 0.17 });
// 106 Kein Verbrecher – Gentleman-Ganove
sh(106, { draw(lt, T) { N.bg('#3a2a40', '#1a1420'); N.beams(T, 'rgba(255,230,200,0.08)'); N.ground(1000, '#18121c');
  stuerm(W / 2, 1100, 1.05, { suit: true, tie: '#7a1a1a', hair: '#4a3020', T }); ctx.fillStyle = '#121212'; const hy = 1100 - 246 * 1.05 * 1.18; ctx.fillRect(W / 2 - 46, hy, 92, 10); ctx.fillRect(W / 2 - 30, hy - 40, 60, 42);
  if (T > w(110)) { N.txt('VERBRECHER', W / 2, 330, 64, '#ddd'); if (T > w(112)) { const k = clamp((T - w(112)) / 0.2); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(W / 2 - 190, 330); ctx.lineTo(W / 2 - 190 + 380 * k, 330); ctx.stroke(); } }
  if (T > w(114)) N.popTxt('GENTLEMAN-GANOVE', W / 2, 440, 66, YEL, clamp((T - w(114)) / 0.3)); }, capY: H * 0.58 });
// 115 Acht Jahre auf der Flucht
sh(115, { draw(lt, T) { N.bg('#141a28', '#06070a'); N.stars(T, 0.5); ctx.fillStyle = '#0a0c10'; for (let i = 0; i < 14; i++) { const x = ((i * 56 - lt * 120) % 784 + 784) % 784 - 40; ctx.beginPath(); ctx.moveTo(x, 980); ctx.lineTo(x + 30, 760 - (i % 3) * 40); ctx.lineTo(x + 60, 980); ctx.fill(); } N.ground(970, '#08090c');
  stuerm(W / 2, 1060, 0.85, { sil: true, walk: 1.4, T: T * 1.5 }); const n = Math.min(8, Math.floor(clamp((T - w(118)) / 0.9) * 8.99)); N.popTxt(`${Math.max(n, 1)} JAHRE`, W / 2, 330, 110, YEL, clamp((T - w(118)) / 0.25)); N.txt('AUF DER FLUCHT', W / 2, 440, 44, '#fff'); }, capY: H * 0.6 });
// 124 1987 Hungerstreik 110 Tage
sh(124, { draw(lt, T) { cellBg(0.25); ctx.fillStyle = '#5a4030'; ctx.fillRect(140, 880, 440, 26); ctx.fillRect(160, 906, 16, 120); ctx.fillRect(544, 906, 16, 120); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.ellipse(W / 2, 870, 110, 26, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#bbb'; ctx.beginPath(); ctx.ellipse(W / 2, 868, 70, 15, 0, 0, 7); ctx.fill();
  const n = Math.round(clamp((T - w(127)) / 1.4) * 110); if (T > w(127)) { N.popTxt(String(n), W / 2, 360, 180, YEL, clamp((T - w(127)) / 0.25)); N.txt('TAGE OHNE ESSEN', W / 2, 500, 46, '#fff'); }
  N.locLabel('1987', 'HUNGERSTREIK', lt); if (T > w(132)) N.stamp('ISOLATIONSHAFT', W / 2, 1080, clamp((T - w(132)) / 0.25), { size: 48 }); }, capY: H * 0.62 });
// 133 1998 frei
sh(133, { draw(lt, T) { N.bg('#8ac0e8', '#e8f0e0'); N.glow(W / 2, 560, 500, 'rgba(255,255,220,0.5)'); ctx.fillStyle = '#7a766c'; ctx.fillRect(0, 440, W, 560); const open = easeOut(clamp((T - w(134)) / 1)); ctx.fillStyle = '#f4f0d8'; ctx.fillRect(220, 560, 280, 440);
  ctx.fillStyle = '#3a3e46'; ctx.fillRect(220 - open * 140, 560, 140, 440); ctx.fillRect(360 + open * 140, 560, 140, 440); N.ground(1000, '#9a9488');
  stuerm(W / 2, lerp(1000, 1140, clamp((T - w(134)) / 1.6)), lerp(0.6, 0.95, clamp((T - w(134)) / 1.6)), { T, walk: 1 }); N.locLabel('1998', 'BEDINGT ENTLASSEN', lt); if (T > w(137)) N.stamp('FREI', W / 2, 330, clamp((T - w(137)) / 0.25), { size: 96, col: '#2a9a4a', rot: -0.06 }); }, capY: H * 0.88 });
// 138 Ein Jahr später – wieder U-Haft
sh(138, { draw(lt, T) { cellBg(0.2); stuerm(W / 2, 1060, 1.0, { T }); const d = easeOut(clamp((T - w(142)) / 0.5)); ctx.fillStyle = '#3a3e46'; for (let i = 0; i <= 10; i++) ctx.fillRect(70 + i * 58 - 7, lerp(-700, 380, d), 14, 620); ctx.fillRect(50, lerp(-710, 370, d), 620, 20);
  N.locLabel('1999', 'UNTERSUCHUNGSHAFT', lt); if (T > w(148)) { ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(back(clamp((T - w(148)) / 0.3)), back(clamp((T - w(148)) / 0.3))); ctx.fillStyle = 'rgba(14,14,20,0.92)'; ctx.fillRect(-250, -50, 500, 100); ctx.strokeStyle = YEL; ctx.lineWidth = 3; ctx.strokeRect(-250, -50, 500, 100); N.txt('VERDACHT: BANKÜBERFALL', 0, 2, 38, YEL, { stroke: 0 }); ctx.restore(); } }, capY: H * 0.28 });
// 152 September 1999 – Frauenfeld
sh(152, { zoom: 0.03, draw(lt, T) { N.bg('#14141a', '#060608'); const fl = 0.9 + Math.sin(T * 13) * 0.05 + Math.sin(T * 7) * 0.05; N.glow(W / 2, 820, 360 * fl, 'rgba(255,190,90,0.22)');
  ctx.fillStyle = '#ece4d0'; ctx.fillRect(W / 2 - 30, 850, 60, 170); ctx.fillStyle = '#ffcc66'; ctx.beginPath(); ctx.ellipse(W / 2, 820, 12 * fl, 30 * fl, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(W / 2, 828, 5, 13, 0, 0, 7); ctx.fill(); N.ground(1020, '#0a0a0c');
  ctx.globalAlpha = clamp(lt / 0.6); N.txt('WALTER STÜRM', W / 2, 380, 70, '#eee'); N.txt('1942 – 1999', W / 2, 470, 50, '#aaa'); ctx.globalAlpha = 1; N.locLabel('FRAUENFELD · SEPT. 1999', 'STIRBT IN HAFT', lt); }, capY: H * 0.62 });
// 163 2021 verfilmt – Kino
sh(163, { draw(lt, T) { N.bg('#100a0e', '#060406'); const k = easeOut(clamp(lt / 0.5)); ctx.fillStyle = '#f4f0e8'; ctx.fillRect(110, 360, 500, 300 * k); N.glow(W / 2, 510, 420, 'rgba(255,255,240,0.12)');
  if (k > 0.98) { ctx.fillStyle = '#1a1a22'; ctx.fillRect(120, 370, 480, 280); N.txt('STÜRM', W / 2, 480, 96, '#fff'); N.txt('BIS WIR TOT SIND ODER FREI', W / 2, 570, 28, YEL, { stroke: 0.1 }); }
  ctx.fillStyle = '#5a1a20'; for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { ctx.beginPath(); ctx.arc(70 + c * 97 + (r % 2) * 40, 900 + r * 120, 44, Math.PI, 0); ctx.fill(); ctx.fillRect(26 + c * 97 + (r % 2) * 40, 900 + r * 120, 88, 70); }
  N.popTxt('2021', W / 2, 250, 100, YEL, clamp(lt / 0.3)); }, capY: H * 0.6 });
// 168 Welches Land kommt als Nächstes?
sh(168, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); N.globe(W / 2, H * 0.98, 520, 8 + lt * 12, 30, {}); N.popTxt('WELCHES LAND', W / 2, 300, 64, '#fff', clamp(lt / 0.3)); N.popTxt('KOMMT ALS NÄCHSTES?', W / 2, 390, 70, YEL, clamp((lt - 0.1) / 0.3));
  if (T > w(173)) { N.popTxt('KOMMENTAR MIT DEN', W / 2, 520, 40, '#fff', clamp((T - w(173)) / 0.3)); N.popTxt('MEISTEN LIKES ENTSCHEIDET', W / 2, 575, 40, '#fff', clamp((T - w(177)) / 0.3)); }
  const b = Math.sin(T * 5) * 8; ctx.strokeStyle = YEL; ctx.lineWidth = 6; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 26, 660 + i * 24 + b); ctx.lineTo(W / 2, 684 + i * 24 + b); ctx.lineTo(W / 2 + 26, 660 + i * 24 + b); ctx.stroke(); } } });
S.forEach((s, i) => s.t1 = i + 1 < S.length ? S[i + 1].t0 : DURATION);

const SFX = []; S.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.08), type: 'whoosh' }));
SFX.push({ t: w(8), type: 'bass' }, { t: w(15), type: 'hit' }, { t: w(25), type: 'pop' }, { t: w(44) + 0.2, type: 'hit' }, { t: w(50) + 0.25, type: 'hit' }, { t: w(56), type: 'rise' }, { t: w(63), type: 'pop' }, { t: w(65), type: 'pop' }, { t: w(67), type: 'pop' }, { t: w(71), type: 'pop' },
  { t: w(95), type: 'pop' }, { t: w(98), type: 'magic' }, { t: w(105), type: 'ding' }, { t: w(112), type: 'swipe' }, { t: w(114), type: 'pop' }, { t: w(127), type: 'rise' }, { t: w(132), type: 'hit' }, { t: w(137), type: 'ding' }, { t: w(142), type: 'knock' }, { t: w(152), type: 'bass' }, { t: w(168), type: 'ding' });
for (let i = 0; i < 8; i++) SFX.push({ t: w(8) + 0.1 + i * 0.2, type: 'knock' });
for (let t = 0.34; t < w(5); t += 0.34) SFX.push({ t, type: 'swipe' });
window.SFX_EVENTS = SFX.sort((a, b) => a.t - b.t); window.DURATION = DURATION;

window.renderFrame = (T, q = 0.9) => {
  let idx = 0; for (let i = 0; i < S.length; i++) if (T >= S[i].t0) idx = i;
  const s = S[idx], lt = T - s.t0, dur = s.t1 - s.t0;
  ctx.save(); s.draw(lt, T); ctx.restore();
  const whip = idx > 0 ? clamp(1 - lt / 0.18) : 0;
  N.compose(T, { zoom: 1 + (s.zoom ?? 0.035) * clamp(lt / dur), whip, dir: idx % 2 });
  if (s.cap !== false) { const ch = chunks.find(c => T >= c.s - 0.03 && T < c.end); N.caption(ch, T, s.capY ?? H * 0.36, KEYS); }
  return N.out.toDataURL('image/jpeg', q);
};

// Cover-Hintergrund (für engine3d/cover.mjs)
window.COVER_SCENE = () => {
  N.bg('#26262c', '#0c0c0e'); N.wavyFlag('ch', 0.4, 330, 440); N.glow(W / 2, 900, 420, 'rgba(255,200,80,0.12)');
  N.poster(W / 2, 900, 1.25, 'WALTER STÜRM', 'GESUCHT IN DER SCHWEIZ', -0.04);
  N.stamp('8× AUSGEBROCHEN', W / 2 + 100, 1150, 1, { size: 46, fill: RED, rot: -0.1 });
  N.compose(0, {});
  return N.out.toDataURL('image/jpeg', 0.95);
};
