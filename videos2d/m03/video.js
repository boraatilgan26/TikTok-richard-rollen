// Meistgesucht – Teil 3: Italien (Matteo Messina Denaro)
import * as N from '../../engine2d/noir.js';
const { W, H, ctx, YEL, RED, clamp, lerp, easeOut, ease, back, CITY } = N;

const words = await (await fetch('/videos2d/m03/words.json')).json();
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = N.makeChunks(words, { 'neunzehnhundertzweiundsechzig': '1962', 'neunzehnhundertzweiundneunzig': '1992', 'zweitausenddreiundzwanzig.': '2023.', 'zweitausenddreiundzwanzig': '2023', 'sechzehnten': '16.', 'dreißig': '30', 'drei': '3', 'neun': '9' }, 3);
const KEYS = ['italien', '30', 'niemand', 'heimatort', 'matteo', 'messina', 'denaro', '1962', 'castelvetrano', 'sizilien', 'boss', 'cosa', 'nostra', '1992', 'falcone', 'borsellino', 'bombenanschlägen', 'verurteilt', 'florenz', 'rom', 'mailand', 'spurlos', 'friedhof', 'jahrzehnte', 'lebenslanger', 'fotos', 'heute', '16.', 'januar', '2023', 'palermo', 'krebskranker', 'andrea', 'bonafede', 'carabinieri', 'gefasst', 'campobello', 'mazara', 'krebs', 'nächstes', 'likes', 'meistgesuchter'];
const DURATION = words[words.length - 1].e + 1.6;
const MD = { suit: true, tie: '#3a3a3a', hair: '#2a2420', glasses: true };
const SKY = ['#3a6aa8', '#f0c890'];

function town(T) { // sizilianische Kleinstadt
  N.bg('#6aa8e0', '#f6dcaa'); ctx.fillStyle = '#e8c890'; ctx.beginPath(); ctx.arc(560, 260, 60, 0, 7); ctx.fill(); N.glow(560, 260, 200, 'rgba(255,230,160,0.5)');
  const cols = ['#e8d4b0', '#d8b888', '#f0e0c0', '#c8a070', '#e0c8a0']; for (let i = 0; i < 8; i++) { const x = i * 95 - 20, h = 260 + (i * 53) % 140; ctx.fillStyle = cols[i % 5]; ctx.fillRect(x, 960 - h, 100, h); ctx.fillStyle = '#7a4a30'; ctx.fillRect(x - 4, 960 - h - 12, 108, 14); ctx.fillStyle = '#4a6a5a'; for (let r = 0; r < 2; r++) ctx.fillRect(x + 20 + r * 40, 960 - h + 50, 22, 40); }
  ctx.fillStyle = '#f0e2c4'; ctx.fillRect(280, 520, 160, 440); ctx.beginPath(); ctx.arc(360, 520, 80, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c8a070'; ctx.fillRect(340, 380, 40, 70); ctx.fillStyle = '#7a4a30'; ctx.beginPath(); ctx.moveTo(334, 380); ctx.lineTo(360, 340); ctx.lineTo(386, 380); ctx.fill();
  N.ground(960, '#b8a080'); }
function blast(x, y, k, s = 1) { if (k <= 0 || k >= 1) return; const r = easeOut(k) * 220 * s; N.glow(x, y, r * 2.2, `rgba(255,170,60,${0.6 * (1 - k)})`); ctx.fillStyle = `rgba(255,230,140,${1 - k})`; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = r * (i % 2 ? 0.55 : 1); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
function siren(T, x, y) { const on = Math.floor(T * 7) % 2; ctx.fillStyle = on ? '#3a7aff' : '#ff3a3a'; ctx.beginPath(); ctx.arc(x, y, 16, Math.PI, 0); ctx.fill(); N.glow(x, y, 220, on ? 'rgba(60,120,255,0.35)' : 'rgba(255,60,60,0.3)'); }
function policeCar(x, y, T) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#1a2a50'; N.roundRect(-150, -70, 300, 60, 16); ctx.fill(); ctx.beginPath(); ctx.moveTo(-90, -70); ctx.lineTo(-55, -120); ctx.lineTo(60, -120); ctx.lineTo(100, -70); ctx.fill(); ctx.fillStyle = '#c8202a'; ctx.fillRect(-150, -46, 300, 8); ctx.fillStyle = '#9ac4e0'; ctx.fillRect(-60, -110, 50, 34); ctx.fillRect(5, -110, 50, 34);
  ctx.fillStyle = '#fff'; ctx.font = '18px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CARABINIERI', 0, -24); for (const wx of [-90, 90]) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(wx, -10, 28, 0, 7); ctx.fill(); } ctx.restore(); siren(T, x, y - 126); }

const S = []; const sh = (i, o) => S.push({ t0: w(i), ...o });
// 0 Hook
S.push({ t0: 0, cap: false, draw(lt, T) {
  const codes = ['us', 'fr', 'jp', 'br', 'gb', 'de', 'fi'], i = Math.floor(lt / 0.34) % codes.length;
  N.bg('#0b0b0e', '#060607'); N.wavyFlag(codes[i], T, 190, 420); N.ground(820, '#0a0908');
  ctx.strokeStyle = 'rgba(255,190,60,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 820); ctx.stroke();
  N.silhouette(W / 2, 820, 1.7, i, T); N.seriesTitle(); } });
// 5 Globus → Italien
sh(5, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); const k = ease(lt / 0.8); N.globe(W / 2, H * 0.56, lerp(230, 300, k), lerp(-90, 12.5, k), lerp(15, 42, k), { cross: [12.5, 42] }); N.seriesTitle(); } });
// 7 TEIL 3 – ITALIEN
sh(7, { cap: false, zoom: 0.06, draw(lt, T) { const p = N.mapView([12.6, 41.6], lerp(2500, 2800, lt / 1.1), {}); N.countryFlag(p, '380', 'it', clamp(lt / 0.3)); N.popTxt('TEIL 3', W / 2, 150, 58, YEL, clamp(lt / 0.25)); N.popTxt('ITALIEN', W / 2, 240, 120, RED, clamp((lt - 0.1) / 0.3)); } });
// 8 30 Jahre niemand gefunden – Jahreszähler
sh(8, { draw(lt, T) { N.bg('#14141a', '#060608'); N.glow(W / 2, 800, 420, 'rgba(255,200,80,0.12)'); const y = Math.round(lerp(1993, 2023, easeOut(clamp(lt / 2.2))));
  N.poster(W / 2, 860, 1.0, '?????', 'GESUCHT VON ITALIEN', -0.03); N.popTxt(String(y), W / 2, 330, 150, YEL, clamp(lt / 0.25)); N.txt('AUF DER FLUCHT', W / 2, 450, 44, '#fff'); }, capY: H * 0.88 });
// 15 Ein paar Kilometer vom Heimatort – Ortsschild
sh(15, { draw(lt, T) { N.bg('#d89a5a', '#f6dcaa'); ctx.fillStyle = '#a8a060'; ctx.beginPath(); ctx.moveTo(0, 820); ctx.quadraticCurveTo(360, 700, 720, 820); ctx.lineTo(720, 980); ctx.lineTo(0, 980); ctx.fill(); N.ground(980, '#8a7a5a'); ctx.fillStyle = '#5a5a5a'; ctx.beginPath(); ctx.moveTo(300, 980); ctx.lineTo(420, 980); ctx.lineTo(720, 1280); ctx.lineTo(0, 1280); ctx.fill();
  ctx.fillStyle = '#666'; ctx.fillRect(176, 640, 12, 340); const k = back(clamp(lt / 0.35)); ctx.save(); ctx.translate(182, 620); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.fillRect(-150, -50, 300, 100); ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.strokeRect(-140, -40, 280, 80); N.txt('CASTELVETRANO', 0, 2, 38, '#111', { stroke: 0, shadow: false }); ctx.restore();
  ctx.fillStyle = '#e8d4b0'; ctx.fillRect(470, 700, 180, 160); ctx.fillStyle = '#7a4a30'; ctx.beginPath(); ctx.moveTo(455, 700); ctx.lineTo(560, 640); ctx.lineTo(665, 700); ctx.fill(); ctx.fillStyle = '#2a2a30'; ctx.fillRect(520, 740, 60, 60); N.person(550, 800, 0.22, { sil: true });
  if (T > w(21)) N.popTxt('NUR WENIGE KM', W / 2, 470, 72, YEL, clamp((T - w(21)) / 0.3)); }, capY: H * 0.2 });
// 26 Name – Plakat
sh(26, { zoom: 0.05, draw(lt, T) { N.bg('#2a2420', '#14110f'); N.glow(W / 2, 800, 420, 'rgba(255,200,80,0.12)'); N.poster(W / 2, 800, 1.1 * back(clamp(lt / 0.35)), 'MESSINA DENARO', 'GESUCHT VON ITALIEN', -0.03); }, capY: H * 0.25 });
// 29 Castelvetrano 1962
sh(29, { draw(lt, T) { town(T); N.person(lerp(150, 260, clamp(lt / 2)), 1040, 0.6, { shirt: '#fff', pants: '#3a3a5a', hair: '#2a2420', walk: 1, T }); N.locLabel('CASTELVETRANO · 1962', 'SIZILIEN', lt); }, capY: H * 0.36 });
// 35 Vater – Boss der Cosa Nostra
sh(35, { draw(lt, T) { N.bg('#2a1c16', '#0e0806'); const g = ctx.createRadialGradient(W / 2, 520, 10, W / 2, 520, 420); g.addColorStop(0, 'rgba(255,200,120,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3a2416'; ctx.fillRect(120, 940, 480, 24); ctx.fillRect(140, 964, 16, 160); ctx.fillRect(564, 964, 16, 160); N.person(W / 2, 960, 1.05, { suit: true, tie: '#7a1a1a', hair: '#9a9a9a', T });
  for (let i = 0; i < 4; i++) { const t = (T * 0.3 + i * 0.25) % 1; ctx.fillStyle = `rgba(200,200,200,${0.18 * (1 - t)})`; ctx.beginPath(); ctx.arc(W / 2 + 60 + Math.sin(t * 6) * 20, 700 - t * 300, 20 + t * 40, 0, 7); ctx.fill(); }
  if (T > w(41)) N.popTxt('COSA NOSTRA', W / 2, 300, 92, RED, clamp((T - w(41)) / 0.3)); }, capY: H * 0.42 });
// 43 Der Sohn steigt auf – Treppe
sh(43, { draw(lt, T) { N.bg('#1a1820', '#0a090c'); ctx.fillStyle = '#3a3440'; for (let i = 0; i < 6; i++) ctx.fillRect(60 + i * 100, 1100 - i * 90, 120, 90 * (i + 1)); const k = clamp(lt / 1.4), i = Math.min(5, Math.floor(k * 6));
  N.person(120 + i * 100, 1100 - i * 90, 0.7, { ...MD, glasses: false, walk: k < 1 ? 1 : 0, T }); N.popTxt('AUFSTIEG', W / 2, 330, 84, YEL, clamp(lt / 0.3)); }, capY: H * 0.43 });
// 48 1992 – Anschläge
sh(48, { draw(lt, T) { N.bg('#a8c0d0', '#e8d8c0'); ctx.fillStyle = '#7a7a70'; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 760); ctx.lineTo(W, 980); ctx.lineTo(0, 980); ctx.fill(); N.ground(980, '#4a4a4a'); ctx.fillStyle = '#e8e0a0'; for (let x = 0; x < W; x += 90) ctx.fillRect(x, 1070, 50, 6);
  const k = (T - w(49)) / 1.0; blast(W / 2, 980, k, 1.4); if (k > 0.3) { for (let j = 0; j < 6; j++) { const t = (T * 0.3 + j / 6) % 1; ctx.fillStyle = `rgba(40,40,40,${0.5 * (1 - t)})`; ctx.beginPath(); ctx.arc(W / 2 + (j - 3) * 40, 940 - t * 500, 50 + t * 80, 0, 7); ctx.fill(); } }
  [[w(52), 'GIOVANNI FALCONE', 200], [w(55), 'PAOLO BORSELLINO', 520]].forEach(([t, n, x]) => { if (T > t) { const b = back(clamp((T - t) / 0.3)); ctx.save(); ctx.translate(x, 420); ctx.scale(b, b); ctx.fillStyle = '#efe6d2'; ctx.fillRect(-130, -150, 260, 300); N.face(0, -40, 1.6, { hair: '#5a5a5a' }); N.txt(n, 0, 110, 26, '#222', { stroke: 0, shadow: false }); ctx.restore(); } });
  N.locLabel('1992', 'SIZILIEN', lt); }, capY: H * 0.7 });
// 59 Dafür verurteilt
sh(59, { draw(lt, T) { N.bg('#3a2a20', '#1a120e'); for (let x = 0; x < W; x += 90) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, 0, 40, H); } ctx.fillStyle = '#5a3a24'; ctx.fillRect(120, 860, 480, 260); ctx.fillStyle = '#4a2e1c'; ctx.fillRect(100, 840, 520, 30);
  const k = Math.max(0, Math.sin(clamp((T - w(64)) / 0.4) * Math.PI)); ctx.save(); ctx.translate(470, 800); ctx.rotate(-0.9 + k * 0.9); ctx.fillStyle = '#7a4a28'; ctx.fillRect(-10, -10, 160, 20); ctx.fillRect(130, -36, 60, 72); ctx.restore();
  if (T > w(64)) N.stamp('VERURTEILT', W / 2, 560, clamp((T - w(64)) / 0.25), { size: 64 }); }, capY: H * 0.3 });
// 65 1993 – Bomben in Florenz, Rom, Mailand
sh(65, { draw(lt, T) { const p = N.mapView([11.5, 43.2], lerp(3600, 3900, lt / 4), { hl: [['380', 'rgba(255,255,255,0.1)']] }); [[w(71), CITY.florenz, 'FLORENZ'], [w(72), CITY.rom, 'ROM'], [w(74), CITY.mailand, 'MAILAND']].forEach(([t, ll, n]) => { if (T > t) { const [x, y] = p(ll); blast(x, y, (T - t) / 0.8, 0.5); N.cityDot(p, ll, n, YEL); } });
  N.locLabel('1993', 'ANSCHLAGSSERIE', lt); }, capY: H * 0.8 });
// 75 Verschwindet spurlos
sh(75, { draw(lt, T) { N.bg('#3a3f48', '#14161a'); N.beams(T, 'rgba(255,255,255,0.08)'); N.glow(W / 2, H * 0.55, 500, 'rgba(255,255,255,0.10)'); N.ground(1000, '#101114'); ctx.globalAlpha = clamp(1 - (T - w(78)) / 1.0); N.person(W / 2, 1060, 1.1, { ...MD, sil: true, T }); ctx.globalAlpha = 1;
  if (T > w(79)) N.stamp('SPURLOS', W / 2, 400, clamp((T - w(79)) / 0.25), { size: 70 }); }, capY: H * 0.3 });
// 80 Friedhof (angeblich)
sh(80, { draw(lt, T) { N.bg('#0a1020', '#1a1a2a'); N.stars(T, 0.6); N.moon(540, 260, 52); N.ground(900, '#0e0e14'); ctx.fillStyle = '#2a2a34';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 50 + c * 125 + (r % 2) * 50, y = 900 + r * 100, s = 0.6 + r * 0.15; ctx.fillStyle = r % 2 ? '#3a3a46' : '#30303a'; ctx.fillRect(x - 8 * s, y - 90 * s, 16 * s, 90 * s); ctx.fillRect(x - 32 * s, y - 70 * s, 64 * s, 14 * s); }
  ctx.fillStyle = 'rgba(200,210,230,0.12)'; ctx.fillRect(0, 960 + Math.sin(T) * 10, W, 60); N.stamp('ANGEBLICH', W / 2, 640, clamp((lt - 0.3) / 0.25), { size: 56, rot: -0.1 }); }, capY: H * 0.36 });
// 93 Italien jagt ihn drei Jahrzehnte
sh(93, { draw(lt, T) { const p = N.mapView([13.5, 38.9], lerp(5200, 5600, lt / 3), {}); const [cx, cy] = p([13.2 + Math.sin(T * 1.3) * 1.2, 38 + Math.cos(T * 0.9) * 0.5]); N.crosshair(cx, cy, 40); ctx.strokeStyle = 'rgba(255,212,59,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
  if (T > w(96)) N.popTxt('30 JAHRE', W / 2, 300, 110, YEL, clamp((T - w(96)) / 0.3)); }, capY: H * 0.8 });
// 99 Lebenslang in Abwesenheit
sh(99, { draw(lt, T) { N.bg('#2a2420', '#14110f'); N.paper(W / 2, 720, 420, 560, 0.03, 'URTEIL', { sub: 'IN ABWESENHEIT', lines: 13 }); N.stamp('LEBENSLANG', W / 2, 860, clamp((T - w(104)) / 0.25), { size: 64, rot: -0.15 }); }, capY: H * 0.24 });
// 107 Nur alte Fotos
sh(107, { draw(lt, T) { N.bg('#1e1a16', '#0e0c0a'); ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-0.06); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(-200, -240, 400, 470); ctx.fillStyle = '#a89070'; ctx.fillRect(-170, -210, 340, 340); N.face(0, -40, 3.2, { hair: '#2a2420' }); ctx.fillStyle = 'rgba(160,120,60,0.35)'; ctx.fillRect(-170, -210, 340, 340); ctx.font = '22px JBMono'; ctx.fillStyle = '#5a4a3a'; ctx.textAlign = 'center'; ctx.fillText('FOTO · 1993', 0, 175); ctx.restore();
  if (T > w(113)) { N.popTxt('?', 560, 560, 200, YEL, clamp((T - w(113)) / 0.3)); N.popTxt('WIE SIEHT ER HEUTE AUS?', W / 2, 330, 50, '#fff', clamp((T - w(115)) / 0.3)); } }, capY: H * 0.88 });
// 119 16. Januar 2023 – Kalender
sh(119, { draw(lt, T) { N.bg('#14141a', '#060608'); const k = back(clamp(lt / 0.35)); ctx.save(); ctx.translate(W / 2, 760); ctx.scale(k, k); ctx.fillStyle = '#fff'; ctx.fillRect(-200, -220, 400, 440); ctx.fillStyle = RED; ctx.fillRect(-200, -220, 400, 110); N.txt('JANUAR', 0, -165, 62, '#fff', { stroke: 0 }); N.txt('16', 0, 30, 220, '#111', { stroke: 0, shadow: false }); N.txt('2023', 0, 175, 50, '#555', { stroke: 0, shadow: false }); ctx.restore(); }, capY: H * 0.24 });
// 124 Privatklinik Palermo
sh(124, { draw(lt, T) { N.bg('#8ac0e8', '#f0e8d8'); ctx.fillStyle = '#f6f4ee'; ctx.fillRect(90, 520, 540, 460); ctx.fillStyle = '#8ab0c8'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) ctx.fillRect(120 + c * 100, 550 + r * 90, 60, 55); ctx.fillStyle = '#5a7a8a'; ctx.fillRect(300, 880, 120, 100);
  ctx.fillStyle = '#d8262e'; ctx.fillRect(345, 420, 30, 90); ctx.fillRect(315, 450, 90, 30); N.txt('CLINICA', 360, 380, 40, '#2a4a6a', { stroke: 0, shadow: false }); N.ground(980, '#b8b0a0');
  for (let i = 0; i < 3; i++) { ctx.fillStyle = '#4a6a3a'; ctx.beginPath(); ctx.arc(40 + i * 320 + (i === 2 ? 0 : 0), 960, 40, 0, 7); ctx.fill(); } N.locLabel('PALERMO', 'PRIVATKLINIK', lt); }, capY: H * 0.2 });
// 128 Krebskranker Patient
sh(128, { draw(lt, T) { N.bg('#dfe6ea', '#c8d0d4'); ctx.fillStyle = '#b8c4ca'; ctx.fillRect(0, 980, W, 300); ctx.fillStyle = '#6a8aa0'; for (let i = 0; i < 4; i++) ctx.fillRect(400 + i * 70, 880, 56, 100); ctx.fillStyle = '#fff'; ctx.fillRect(80, 540, 200, 80); N.txt('ONKOLOGIE', 180, 580, 30, '#2a4a6a', { stroke: 0, shadow: false });
  N.person(lerp(-60, 300, clamp(lt / 1.6)), 1080, 1.0, { ...MD, suit: false, shirt: '#6a5a48', pants: '#2a2a30', walk: lt < 1.6 ? 1 : 0, T }); const hx = lerp(-60, 300, clamp(lt / 1.6)), hy = 1080 - 246 * 1.18; ctx.fillStyle = '#3a2a1e'; ctx.fillRect(hx - 34, hy + 2, 68, 10); ctx.fillRect(hx - 24, hy - 26, 48, 30); }, capY: H * 0.3 });
// 134 Ausweis Andrea Bonafede
sh(134, { zoom: 0.06, draw(lt, T) { N.bg('#2a2420', '#14110f'); const k = back(clamp(lt / 0.35)); ctx.save(); ctx.translate(W / 2, 720); ctx.rotate(-0.04); ctx.scale(k, k); ctx.fillStyle = '#e8ecf0'; N.roundRect(-270, -170, 540, 340, 22); ctx.fill(); ctx.fillStyle = '#2a5aa0'; ctx.fillRect(-270, -170, 540, 60);
  N.txt("CARTA D'IDENTITÀ", 0, -140, 30, '#fff', { stroke: 0 }); ctx.fillStyle = '#c9c2b0'; ctx.fillRect(-240, -90, 170, 210); ctx.save(); ctx.beginPath(); ctx.rect(-240, -90, 170, 210); ctx.clip(); N.face(-155, -10, 1.9, { hair: '#5a5a5a' }); ctx.restore();
  ctx.font = '20px JBMono'; ctx.fillStyle = '#555'; ctx.textAlign = 'left'; ctx.fillText('COGNOME / NAME', -40, -60); ctx.fillStyle = '#111'; if (T > w(140)) { ctx.font = '40px Anton'; ctx.fillText('BONAFEDE', -40, -10); ctx.font = '20px JBMono'; ctx.fillStyle = '#555'; ctx.fillText('NOME', -40, 40); ctx.font = '40px Anton'; ctx.fillStyle = '#111'; ctx.fillText('ANDREA', -40, 88); } ctx.restore();
  if (T > w(141) + 0.4) N.stamp('FALSCHE IDENTITÄT', W / 2, 960, clamp((T - w(141) - 0.4) / 0.25), { size: 50, rot: -0.1 }); }, capY: H * 0.28 });
// 142 Draußen warten die Carabinieri
sh(142, { draw(lt, T) { N.bg('#6a8aa8', '#c8ccd0'); ctx.fillStyle = '#f6f4ee'; ctx.fillRect(0, 380, W, 600); ctx.fillStyle = '#8ab0c8'; for (let c = 0; c < 6; c++) ctx.fillRect(30 + c * 120, 440, 70, 70); N.ground(980, '#5a5a5a');
  policeCar(200, 1180, T); policeCar(560, 1230, T + 0.2); for (let i = 0; i < 4; i++) { const k = back(clamp((lt - i * 0.15) / 0.3)); if (k <= 0) continue; const x = 120 + i * 160; ctx.save(); ctx.translate(x, 1060); ctx.scale(k, k); N.person(0, 0, 0.75, { suit: true, tie: '#c8202a', hair: '#1a1a1a', T }); ctx.fillStyle = '#111'; ctx.fillRect(-30, -232, 60, 12); ctx.fillRect(-22, -252, 44, 22); ctx.fillStyle = '#c8202a'; ctx.fillRect(-22, -236, 44, 4); ctx.restore(); } }, capY: H * 0.25 });
// 147 Nach 30 Jahren gefasst
sh(147, { zoom: 0.05, draw(lt, T) { N.bg('#2a2420', '#14110f'); N.glow(W / 2, 800, 420, 'rgba(255,200,80,0.12)'); N.poster(W / 2, 820, 1.15, 'MESSINA DENARO', 'GESUCHT VON ITALIEN', -0.03); if (T > w(154)) N.stamp('GEFASST', W / 2, 900, clamp((T - w(154)) / 0.22), { size: 90, rot: -0.15 }); N.popTxt('NACH 30 JAHREN', W / 2, 330, 72, YEL, clamp(lt / 0.3)); }, capY: H * 0.88 });
// 155 Versteck Campobello di Mazara
sh(155, { draw(lt, T) { const p = N.mapView([12.8, 37.7], lerp(80000, 90000, lt / 3), { hl: [] }); N.cityDot(p, CITY.castelvetrano, 'CASTELVETRANO', '#fff'); const k = clamp((lt - 0.4) / 0.4); if (k > 0) { const [x, y] = p(CITY.campobello); ctx.save(); ctx.translate(x, y); ctx.scale(back(k), back(k)); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(0, -40, 26, Math.PI, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -40, 10, 0, 7); ctx.fill(); ctx.restore(); N.cityDot(p, CITY.campobello, 'CAMPOBELLO DI MAZARA', YEL); }
  N.locLabel('DAS VERSTECK', 'CAMPOBELLO DI MAZARA', lt); if (T > w(160)) N.popTxt('NUR WENIGE KM', W / 2, 330, 72, YEL, clamp((T - w(160)) / 0.3)); }, capY: H * 0.8 });
// 166 Neun Monate später – Kerze
sh(166, { zoom: 0.03, draw(lt, T) { N.bg('#14141a', '#060608'); const fl = 0.9 + Math.sin(T * 13) * 0.05 + Math.sin(T * 7) * 0.05; N.glow(W / 2, 820, 360 * fl, 'rgba(255,190,90,0.22)');
  ctx.fillStyle = '#ece4d0'; ctx.fillRect(W / 2 - 30, 850, 60, 170); ctx.fillStyle = '#ffcc66'; ctx.beginPath(); ctx.ellipse(W / 2, 820, 12 * fl, 30 * fl, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.ellipse(W / 2, 828, 5, 13, 0, 0, 7); ctx.fill(); N.ground(1020, '#0a0a0c');
  ctx.globalAlpha = clamp(lt / 0.6); N.txt('MESSINA DENARO', W / 2, 380, 70, '#eee'); N.txt('1962 – 2023', W / 2, 470, 50, '#aaa'); ctx.globalAlpha = 1; N.locLabel('SEPTEMBER 2023', "L'AQUILA", lt); }, capY: H * 0.62 });
// 173 Welches Land kommt als Nächstes?
sh(173, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); N.globe(W / 2, H * 0.98, 520, 12 + lt * 12, 30, {}); N.popTxt('WELCHES LAND', W / 2, 300, 64, '#fff', clamp(lt / 0.3)); N.popTxt('KOMMT ALS NÄCHSTES?', W / 2, 390, 70, YEL, clamp((lt - 0.1) / 0.3));
  if (T > w(178)) { N.popTxt('KOMMENTAR MIT DEN', W / 2, 520, 40, '#fff', clamp((T - w(178)) / 0.3)); N.popTxt('MEISTEN LIKES ENTSCHEIDET', W / 2, 575, 40, '#fff', clamp((T - w(182)) / 0.3)); }
  const b = Math.sin(T * 5) * 8; ctx.strokeStyle = YEL; ctx.lineWidth = 6; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 26, 660 + i * 24 + b); ctx.lineTo(W / 2, 684 + i * 24 + b); ctx.lineTo(W / 2 + 26, 660 + i * 24 + b); ctx.stroke(); } } });
S.forEach((s, i) => s.t1 = i + 1 < S.length ? S[i + 1].t0 : DURATION);

const SFX = []; S.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.08), type: 'whoosh' }));
SFX.push({ t: w(8), type: 'rise' }, { t: w(21), type: 'pop' }, { t: w(26), type: 'pop' }, { t: w(41), type: 'bass' }, { t: w(49), type: 'hit' }, { t: w(52), type: 'pop' }, { t: w(55), type: 'pop' }, { t: w(64), type: 'knock' }, { t: w(71), type: 'hit' }, { t: w(72), type: 'hit' }, { t: w(74), type: 'hit' }, { t: w(79), type: 'hit' },
  { t: w(80) + 0.3, type: 'hit' }, { t: w(96), type: 'pop' }, { t: w(104), type: 'hit' }, { t: w(113), type: 'pop' }, { t: w(119), type: 'bass' }, { t: w(140), type: 'pop' }, { t: w(141) + 0.4, type: 'hit' }, { t: w(142), type: 'rise' }, { t: w(154), type: 'hit' }, { t: w(155) + 0.4, type: 'pop' }, { t: w(173), type: 'ding' });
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
  N.bg('#26262c', '#0c0c0e'); N.wavyFlag('it', 0.4, 330, 440); N.glow(W / 2, 900, 420, 'rgba(255,200,80,0.12)');
  N.poster(W / 2, 900, 1.25, 'MESSINA DENARO', 'GESUCHT VON ITALIEN', -0.04);
  N.stamp('30 JAHRE AUF DER FLUCHT', W / 2 + 60, 1150, 1, { size: 40, fill: RED, rot: -0.1 });
  N.compose(0, {});
  return N.out.toDataURL('image/jpeg', 0.95);
};
