// Meistgesucht – Teil 1: Deutschland (Jan Marsalek)
import * as N from '../../engine2d/noir.js';
const { W, H, ctx, YEL, RED, clamp, lerp, easeOut, ease, back, CITY } = N;

const words = await (await fetch('/videos2d/m01/words.json')).json();
const w = i => words[Math.min(i, words.length - 1)].s;
const chunks = N.makeChunks(words, { 'neunzehnhundertachtzig': '1980', 'zweitausendzwanzig': '2020', 'zweitausendfünfundzwanzig': '2025', 'zwanzig': '20', 'zehn': '10', 'zwei': '2', 'eins': '1' }, 3);
const KEYS = ['deutschland', 'wien', '1980', 'marsalek', 'wirecard', 'dax', 'milliarden', 'asien', '2020', 'philippinen', 'manila', 'gefälscht', 'minsk', 'haftbefehl', 'europas', 'dunkler', 'moskau', 'geheimdienst', 'pässen', 'priester', 'london', 'spionage', '2025', 'verschwunden', 'weg', 'nächstes', 'likes', 'gefeuert', 'nicht', 'privatjet', 'vorstand', '2', 'verurteilt', 'spur'];
const DURATION = words[words.length - 1].e + 1.6;
const ME = { shirt: '#4a6aa8', hair: '#2e2620' };

const S = []; const sh = (i, o) => S.push({ t0: w(i), ...o });
// 0 Hook: Flaggen + Silhouetten
S.push({ t0: 0, cap: false, draw(lt, T) {
  const codes = ['us', 'gb', 'br', 'fr', 'jp', 'fi', 'it'], i = Math.floor(lt / 0.34) % codes.length;
  N.bg('#0b0b0e', '#060607'); N.wavyFlag(codes[i], T, 190, 420); N.ground(820, '#0a0908');
  ctx.strokeStyle = 'rgba(255,190,60,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 820); ctx.lineTo(W, 820); ctx.stroke();
  N.silhouette(W / 2, 820, 1.7, i, T); N.seriesTitle(); } });
// 5 Globus dreht nach Europa
sh(5, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); const k = ease(lt / 0.95); N.globe(W / 2, H * 0.56, lerp(230, 300, k), lerp(-90, 10, k), lerp(15, 45, k), { cross: [10.4, 51.1] }); N.seriesTitle(); } });
// 7 TEIL 1 – DEUTSCHLAND
sh(7, { cap: false, zoom: 0.06, draw(lt, T) { const p = N.mapView([10.4, 51.0], lerp(2600, 2900, lt / 1), {}); N.countryFlag(p, '276', 'de', clamp(lt / 0.35)); N.popTxt('TEIL 1', W / 2, 150, 58, YEL, clamp(lt / 0.25)); N.popTxt('DEUTSCHLAND', W / 2, 235, 112, RED, clamp((lt - 0.1) / 0.3)); } });
// 8 Zwei Milliarden – WEG
sh(8, { draw(lt, T) { N.bg('#0e1020', '#060608'); N.glow(W / 2, H * 0.6, 420, 'rgba(255,190,80,0.12)');
  for (let i = 0; i < 12; i++) { const x = (i * 137) % W, y = ((i * 211 + lt * 260) % (H + 200)) - 100; N.coin(x, y, 34, T * 3 + i); }
  N.popTxt('2.000.000.000 €', W / 2, 130, 66, YEL, clamp(lt / 0.3)); if (T > w(12)) N.stamp('WEG.', W / 2, 230, clamp((T - w(12)) / 0.25), { size: 74, rot: -0.06 }); }, capY: H * 0.62 });
// 13 Verschwunden: leere Bühne, Nebel
sh(13, { draw(lt, T) { N.bg('#3a3f48', '#14161a'); N.beams(T, 'rgba(255,255,255,0.08)'); N.glow(W / 2, H * 0.55, 500, 'rgba(255,255,255,0.10)'); ctx.globalAlpha = clamp(1 - lt / 1.0); N.person(W / 2, 900, 1.3, { ...ME, sil: true }); ctx.globalAlpha = 1; } });
// 15 Wien 1980
sh(15, { draw(lt, T) { N.bg('#3a2a5a', '#f08a4a'); N.beams(T, 'rgba(255,230,200,0.06)'); N.skyline(940, { seed: 3, col: '#8a5a50', spire: true }); N.ground(940, '#2a2026');
  N.person(W * 0.38, 1010, 0.95, { shirt: '#4a6aa8', hair: '#2e2620', walk: T > w(17) ? 0 : 0.5, T }); N.locLabel('WIEN · 1980', 'ÖSTERREICH', lt);
  if (T > w(19)) { const k = clamp((T - w(19)) / 0.3); N.popTxt('JAN MARSALEK', W * 0.62, 690, 46, '#fff', k); } } });
// 22 Schule abgebrochen
sh(22, { draw(lt, T) { N.bg('#6aa0d0', '#cfe0ea'); ctx.fillStyle = '#c9b48a'; ctx.fillRect(90, 520, 540, 420); ctx.fillStyle = '#9a3a2a'; ctx.beginPath(); ctx.moveTo(60, 520); ctx.lineTo(360, 400); ctx.lineTo(660, 520); ctx.fill();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = '#5a7a9a'; ctx.fillRect(130 + c * 125, 570 + r * 110, 70, 70); } ctx.fillStyle = '#5a3a2a'; ctx.fillRect(320, 830, 80, 110); N.txt('SCHULE', 360, 480, 34, '#fff', { stroke: 0.12 }); N.ground(940, '#6a6a5a');
  N.person(lerp(330, 620, clamp(lt / 1.3)), 1010, 0.95, { ...ME, walk: 1, T }); N.stamp('OHNE ABSCHLUSS', W / 2, 330, clamp((lt - 0.5) / 0.3), { size: 46 }); } });
// 27 Kleine Firma: Wirecard (2000)
sh(27, { draw(lt, T) { N.bg('#1c2433', '#2a3448'); N.ground(980, '#20242c'); ctx.fillStyle = '#c8c0b0'; ctx.fillRect(180, 640, 360, 340); ctx.fillStyle = '#3a4a6a'; ctx.fillRect(220, 700, 120, 110); ctx.fillRect(380, 700, 120, 110); ctx.fillStyle = '#5a4030'; ctx.fillRect(320, 860, 80, 120);
  if (T > w(36)) { const k = clamp((T - w(36)) / 0.3); ctx.save(); ctx.translate(360, 600); ctx.scale(back(k), back(k)); ctx.fillStyle = '#1a3a7a'; ctx.fillRect(-150, -36, 300, 72); N.txt('WIRECARD', 0, 2, 50, '#fff', { stroke: 0 }); ctx.restore(); }
  N.person(600, 1050, 0.9, { ...ME, T }); N.locLabel('ASCHHEIM · 2000', 'BEI MÜNCHEN', lt); }, capY: H * 0.33 });
// 37 Vorstand (2010)
sh(37, { zoom: 0.05, draw(lt, T) { N.bg('#4a7ab8', '#a8c8e0'); const hh = lerp(380, 720, easeOut(lt / 1.2)); N.tower(300, 1000, 260, hh, 'WIRECARD', T); N.ground(1000, '#3a3a44');
  N.person(160, 1060, 0.95, { suit: true, tie: '#7a1a1a', hair: '#2e2620', T }); N.locLabel('ASCHHEIM · 2010', 'VORSTAND (COO)', lt); }, capY: H * 0.88 });
// 44 DAX, Milliarden wert
sh(44, { draw(lt, T) { N.bg('#0e1424', '#0a0d16'); ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1; for (let y = 500; y < 1150; y += 60) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke(); }
  const k = easeOut(lt / 2); ctx.strokeStyle = '#3ad06a'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); const r = N.rng(4); let px, py; for (let i = 0; i <= 40 * k; i++) { px = 60 + i * 15; py = 1100 - Math.pow(i / 40, 2) * 560 - r() * 40; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); if (px) { ctx.fillStyle = '#7af09a'; ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.fill(); }
  if (T > w(48)) N.stamp('DAX', 170, 420, clamp((T - w(48)) / 0.25), { col: '#3ad06a', size: 54, rot: -0.1 }); if (T > w(52)) N.popTxt('MILLIARDEN WERT', W / 2, 260, 66, YEL, clamp((T - w(52)) / 0.3)); }, capY: H * 0.33 });
// 54 Asien
sh(54, { draw(lt, T) { const p = N.mapView([60, 30], lerp(420, 470, lt / 2)); N.flight(p, CITY.muenchen, CITY.singapur, easeOut(lt / 1.6)); N.cityDot(p, CITY.muenchen, 'MÜNCHEN'); N.cityDot(p, CITY.singapur, 'SINGAPUR'); N.cityDot(p, CITY.manila, 'MANILA'); N.popTxt('ASIEN', W / 2, 200, 96, YEL, clamp((lt - 0.8) / 0.3)); } });
// 59 Juni 2020 – Prüfer
sh(59, { draw(lt, T) { N.bg('#2a2420', '#14110f'); N.paper(250, 640, 300, 400, -0.12, 'BILANZ 2019', { redLines: 3 }); N.paper(470, 700, 300, 400, 0.1, 'TREUHANDKONTEN', { sub: '1,9 MRD. €', redLines: 2 });
  N.magnifier(lerp(500, 330, ease(lt / 2.5)), lerp(760, 640, ease(lt / 2.5)), 70); N.locLabel('JUNI 2020', 'DIE PRÜFER KOMMEN', lt); }, capY: H * 0.28 });
// 67 Philippinen-Konten
sh(67, { draw(lt, T) { const p = N.mapView([122, 12], lerp(2300, 2500, lt / 2.5), { hl: [['608', 'rgba(255,212,59,0.55)']] }); N.cityDot(p, CITY.manila, 'MANILA');
  if (lt > 0.4) { const [x, y] = p(CITY.manila); ctx.save(); ctx.translate(x - 40, y - 260); ctx.scale(back((lt - 0.4) / 0.3), back((lt - 0.4) / 0.3)); ctx.fillStyle = 'rgba(14,14,20,0.9)'; ctx.fillRect(-170, -60, 340, 120); ctx.strokeStyle = YEL; ctx.lineWidth = 3; ctx.strokeRect(-170, -60, 340, 120); N.txt('1,9 MRD. €', 0, -14, 52, YEL, { stroke: 0 }); ctx.font = '18px JBMono'; ctx.fillStyle = '#ccc'; ctx.textAlign = 'center'; ctx.fillText('ANGEBLICH AUF KONTEN', 0, 34); ctx.restore(); } }, capY: H * 0.72 });
// 75 Geld gibt es nicht – leerer Tresor
sh(75, { draw(lt, T) { N.bg('#16161c', '#0a0a0e'); const cx = W / 2, cy = H * 0.6; ctx.fillStyle = '#2a2c34'; ctx.beginPath(); ctx.arc(cx, cy, 250, 0, 7); ctx.fill(); ctx.fillStyle = '#121318'; ctx.beginPath(); ctx.arc(cx, cy, 205, 0, 7); ctx.fill();
  const open = easeOut(lt / 0.8); ctx.save(); ctx.translate(cx + 250, cy); ctx.scale(1 - open * 0.75, 1); ctx.fillStyle = '#7a7e88'; ctx.beginPath(); ctx.arc(-250, 0, 250, 0, 7); ctx.fill(); ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-250, 0, 120, 0, 7); ctx.stroke(); ctx.restore();
  N.stamp('GIBT ES NICHT', cx, cy, clamp((T - w(78)) / 0.25), { size: 52, rot: -0.12 }); }, capY: H * 0.28 });
// 81 Gefeuert
sh(81, { draw(lt, T) { N.bg('#3a2c24', '#1e1814'); N.windowFrame(420, 430, 230, 260); ctx.fillStyle = '#5a3a28'; ctx.fillRect(380, 800, 300, 26); ctx.fillRect(400, 826, 18, 160); ctx.fillRect(640, 826, 18, 160); N.ground(990, '#2a201a');
  N.person(lerp(330, 120, clamp(lt / 1.4)), 1050, 0.95, { suit: true, tie: '#7a1a1a', hair: '#2e2620', walk: 1, T, box: true }); N.stamp('GEFEUERT', 230, 420, clamp((T - w(83)) / 0.25), { size: 58, rot: -0.1 }); }, capY: H * 0.28 });
// 84 Manila – Abflugtafel
sh(84, { draw(lt, T) { N.bg('#1a1c22', '#0d0e12'); N.board(W / 2, 640, [['08:40', 'FRANKFURT', 'PÜNKTLICH'], ['09:15', 'MANILA', 'BOARDING'], ['09:50', 'DUBAI', 'PÜNKTLICH'], ['10:30', 'ISTANBUL', 'VERSPÄTET'], ['11:05', 'LONDON', 'PÜNKTLICH']], 1, lt);
  if (T > w(92)) { const k = back((T - w(92)) / 0.3); ctx.save(); ctx.translate(W / 2, 400); ctx.scale(k, k); ctx.fillStyle = '#fff'; N.roundRect(-210, -40, 420, 80, 18); ctx.fill(); ctx.beginPath(); ctx.moveTo(-20, 38); ctx.lineTo(10, 70); ctx.lineTo(20, 38); ctx.fill(); N.txt('„ICH KLÄRE DAS AUF.“', 0, 0, 36, '#111', { stroke: 0, shadow: false }); ctx.restore(); }
  N.person(W / 2, 1120, 0.9, { suit: true, tie: '#7a1a1a', hair: '#2e2620', T }); }, capY: H * 0.25 });
// 95 Einreise gefälscht
sh(95, { draw(lt, T) { N.bg('#2a2420', '#14110f'); N.paper(W / 2, 680, 400, 520, -0.04, 'EINREISE', { sub: 'PHILIPPINEN · JUNI 2020', lines: 11 }); N.stamp('GEFÄLSCHT', W / 2, 720, clamp((T - w(98)) / 0.22), { size: 70, rot: -0.15 }); }, capY: H * 0.25 });
// 99 Privatjet
sh(99, { draw(lt, T) { N.bg('#0a1028', '#2a2a48'); N.stars(T, 0.8); N.moon(560, 300, 50); N.ground(1000, '#14141c'); ctx.fillStyle = '#2a2a34'; ctx.fillRect(0, 1000, W, 60); ctx.fillStyle = '#e8e0a0'; for (let x = 0; x < W; x += 80) ctx.fillRect(x + 10, 1026, 40, 6);
  const k = clamp((lt - 0.3) / 1.8); const x = lerp(-80, 820, k), y = 990 - Math.pow(Math.max(0, k - 0.3), 1.6) * 600; N.jet(x, y, -Math.max(0, k - 0.3) * 0.5, 3.2, '#f0f0f0'); N.locLabel('BAD VÖSLAU', 'FLUGPLATZ BEI WIEN', lt); }, capY: H * 0.33 });
// 106 Karte Wien → Minsk
sh(106, { draw(lt, T) { const p = N.mapView([22, 51], 1500, { hl: [['040', 'rgba(255,255,255,0.18)'], ['112', 'rgba(232,53,43,0.45)']] }); N.flight(p, CITY.badvoeslau, CITY.minsk, easeOut((T - w(108)) / 1.6)); N.cityDot(p, CITY.badvoeslau, 'BAD VÖSLAU'); if (T > w(111)) N.cityDot(p, CITY.minsk, 'MINSK', YEL); }, capY: H * 0.24 });
// 113 Spur verliert sich
sh(113, { draw(lt, T) { N.bg('#141a28', '#06070a'); N.stars(T, 0.5); ctx.fillStyle = '#0a0c10'; for (let i = 0; i < 14; i++) { const x = i * 56 - 20; ctx.beginPath(); ctx.moveTo(x, 980); ctx.lineTo(x + 30, 760 - (i % 3) * 40); ctx.lineTo(x + 60, 980); ctx.fill(); } N.ground(970, '#08090c');
  ctx.globalAlpha = clamp(1 - lt / 1.2); N.person(lerp(W / 2, W / 2 + 80, lt / 1.2), 1030, 0.8, { suit: true, hair: '#2e2620', walk: 1, T }); ctx.globalAlpha = 1; if (lt > 0.8) N.popTxt('?', W / 2, 640, 180, YEL, clamp((lt - 0.8) / 0.3)); } });
// 118 Haftbefehl
sh(118, { draw(lt, T) { N.bg('#2a2420', '#14110f'); N.paper(W / 2, 720, 420, 560, 0.03, 'HAFTBEFEHL', { sub: 'AMTSGERICHT MÜNCHEN', lines: 13 }); N.stamp('GESUCHT', W / 2 + 70, 900, clamp((T - w(120)) / 0.25), { size: 56, rot: -0.2 }); }, capY: H * 0.24 });
// 121 Europas Meistgesuchte
sh(121, { draw(lt, T) { N.bg('#2a2420', '#14110f'); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 1 && c === 1) continue; N.poster(140 + c * 220, 560 + r * 330, 0.62, 'UNBEKANNT', '', (c - 1) * 0.05, 0.75); }
  N.poster(W / 2, 890, 0.95 * back(clamp(lt / 0.4)), 'JAN MARSALEK'); ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, 890, 150, 190, 0, 0, 7 * clamp((lt - 0.5) / 0.6)); ctx.stroke(); N.popTxt('MEISTGESUCHT', W / 2, 270, 84, RED, clamp(lt / 0.3)); }, capY: H * 0.33 });
// 130 Noch dunkler
sh(130, { draw(lt, T) { N.bg('#4a3036', '#1a1014'); N.windowFrame(430, 360, 200, 240, ['#2a2a3a', '#4a3a40']); ctx.fillStyle = `rgba(0,0,0,${clamp(lt / 1.6) * 0.7})`; ctx.fillRect(0, 0, W, H); N.person(260, 1040, 1, { suit: true, hair: '#2e2620', sil: false, T }); ctx.fillStyle = `rgba(20,0,10,${clamp(lt / 1.6) * 0.5})`; ctx.fillRect(0, 0, W, H); }, capY: H * 0.33 });
// 136 Moskau
sh(136, { zoom: 0.05, draw(lt, T) { const p = N.mapView([34, 55], lerp(1300, 1600, lt / 2.4), { hl: [['643', 'rgba(232,53,43,0.18)']] }); const [x, y] = p(CITY.moskau); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y - 40, 26, Math.PI, 0); ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 40, 10, 0, 7); ctx.fill(); N.cityDot(p, CITY.moskau, 'MOSKAU', YEL); N.locLabel('MOSKAU · HEUTE', 'LAUT RECHERCHEN', lt); }, capY: H * 0.7 });
// 143 Geheimdienst
sh(143, { draw(lt, T) { N.bg('#0e0e12', '#060608'); const sw = Math.sin(T * 1.6) * 0.06; ctx.save(); ctx.translate(W / 2, 420); ctx.rotate(sw); ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -420); ctx.lineTo(0, 0); ctx.stroke(); ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.moveTo(-50, 30); ctx.lineTo(50, 30); ctx.lineTo(25, 0); ctx.lineTo(-25, 0); ctx.fill();
  const g = ctx.createLinearGradient(0, 30, 0, 700); g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-50, 30); ctx.lineTo(50, 30); ctx.lineTo(280, 700); ctx.lineTo(-280, 700); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(140, 900, 440, 24); ctx.fillRect(160, 924, 16, 200); ctx.fillRect(544, 924, 16, 200); ctx.fillStyle = '#c8a870'; ctx.fillRect(180, 870, 120, 30); ctx.fillRect(420, 870, 120, 30); N.txt('GEHEIM', 240, 885, 20, RED, { stroke: 0 }); N.txt('GEHEIM', 480, 885, 20, RED, { stroke: 0 });
  N.person(560, 1080, 0.95, { suit: true, hair: '#2e2620', T }); }, capY: H * 0.3 });
// 149 Falsche Pässe
sh(149, { draw(lt, T) { N.bg('#2a2024', '#120e10'); [-1, 0, 1].forEach((d, i) => N.passport(W / 2 + d * 150, 760 + Math.abs(d) * 30, d * 0.18, 1.3, clamp((lt - i * 0.15) / 0.3))); N.stamp('FALSCH', W / 2, 930, clamp((T - w(151)) / 0.25), { size: 54, fill: RED }); }, capY: H * 0.3 });
// 152 Priester
sh(152, { draw(lt, T) { N.bg('#3a3040', '#1a1620'); ctx.fillStyle = '#e8dcc8'; ctx.fillRect(400, 520, 200, 480); ctx.fillStyle = '#d8a94a'; ctx.beginPath(); ctx.moveTo(500, 380); ctx.bezierCurveTo(520, 420, 590, 440, 580, 490); ctx.quadraticCurveTo(570, 525, 500, 525); ctx.quadraticCurveTo(430, 525, 420, 490); ctx.bezierCurveTo(410, 440, 480, 420, 500, 380); ctx.fill(); ctx.fillRect(496, 340, 8, 60); ctx.fillRect(482, 356, 36, 7); ctx.fillStyle = '#3a3040'; ctx.fillRect(470, 620, 60, 90); N.ground(1000, '#221c26');
  N.person(230, 1060, 1.0, { cassock: true, hair: '#2e2620', T }); if (T > w(156)) N.popTxt('?', 360, 700, 150, YEL, clamp((T - w(156)) / 0.3)); }, capY: H * 0.2 });
// 158 London Spionagering
sh(158, { draw(lt, T) { const p = N.mapView([18, 54], 700, { hl: [['826', 'rgba(255,255,255,0.18)'], ['643', 'rgba(232,53,43,0.25)']] }); N.flight(p, CITY.moskau, CITY.london, easeOut((T - w(162)) / 1.8), { col: RED, plane: false, curve: -0.15 }); N.cityDot(p, CITY.moskau, 'MOSKAU'); if (T > w(165)) N.cityDot(p, CITY.london, 'LONDON', YEL);
  if (T > w(163)) { ctx.save(); ctx.translate(W / 2, 1010); ctx.scale(back((T - w(163)) / 0.3), back((T - w(163)) / 0.3)); for (let i = 0; i < 3; i++) N.person(-120 + i * 120, 120, 0.6, { suit: true, hair: '#2a2a2a', glasses: true, T }); ctx.restore(); } }, capY: H * 0.22 });
// 169 2025 verurteilt
sh(169, { draw(lt, T) { N.bg('#3a2a20', '#1a120e'); for (let x = 0; x < W; x += 90) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, 0, 40, H); } ctx.fillStyle = '#5a3a24'; ctx.fillRect(120, 860, 480, 260); ctx.fillStyle = '#4a2e1c'; ctx.fillRect(100, 840, 520, 30);
  const k = Math.max(0, Math.sin(clamp((T - w(173)) / 0.4) * Math.PI)); ctx.save(); ctx.translate(470, 800); ctx.rotate(-0.9 + k * 0.9); ctx.fillStyle = '#7a4a28'; ctx.fillRect(-10, -10, 160, 20); ctx.fillRect(130, -36, 60, 72); ctx.restore();
  N.popTxt('2025', W / 2, 300, 110, YEL, clamp(lt / 0.3)); N.txt('LONDON', W / 2, 390, 36, '#fff'); if (T > w(173)) N.stamp('VERURTEILT', W / 2, 560, clamp((T - w(173)) / 0.25), { size: 64 }); }, capY: H * 0.62 });
// 174 Bis heute verschwunden – Pinnwand
sh(174, { draw(lt, T) { N.bg('#1e1a16', '#0e0c0a'); ctx.fillStyle = '#9a7a52'; ctx.fillRect(70, 420, 580, 680); ctx.strokeStyle = '#5a4026'; ctx.lineWidth = 14; ctx.strokeRect(70, 420, 580, 680);
  const pins = [[170, 520, 'WIEN'], [550, 520, 'MINSK'], [170, 1000, 'MOSKAU'], [550, 1000, 'LONDON']]; ctx.strokeStyle = RED; ctx.lineWidth = 3; for (const [x, y] of pins) { ctx.beginPath(); ctx.moveTo(W / 2, 760); ctx.lineTo(x, y); ctx.stroke(); }
  for (const [x, y, n] of pins) { ctx.fillStyle = '#efe6d2'; ctx.fillRect(x - 70, y - 30, 140, 60); ctx.font = '22px JBMono'; ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, x, y + 2); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y - 30, 8, 0, 7); ctx.fill(); }
  N.poster(W / 2, 760, 0.8, 'JAN MARSALEK'); N.popTxt('BIS HEUTE GESUCHT', W / 2, 300, 72, YEL, clamp((T - w(176)) / 0.3)); }, capY: H * 0.9 });
// 180 Welches Land kommt als Nächstes?
sh(180, { cap: false, draw(lt, T) { N.bg('#05070f', '#0a0f1e'); N.stars(T); N.globe(W / 2, H * 0.98, 520, 10 + lt * 12, 30, {}); N.popTxt('WELCHES LAND', W / 2, 300, 64, '#fff', clamp(lt / 0.3)); N.popTxt('KOMMT ALS NÄCHSTES?', W / 2, 390, 70, YEL, clamp((lt - 0.1) / 0.3));
  if (T > w(185)) { N.popTxt('KOMMENTAR MIT DEN', W / 2, 520, 40, '#fff', clamp((T - w(185)) / 0.3)); N.popTxt('MEISTEN LIKES ENTSCHEIDET', W / 2, 575, 40, '#fff', clamp((T - w(186)) / 0.3)); }
  const b = Math.sin(T * 5) * 8; ctx.strokeStyle = YEL; ctx.lineWidth = 6; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 26, 660 + i * 24 + b); ctx.lineTo(W / 2, 684 + i * 24 + b); ctx.lineTo(W / 2 + 26, 660 + i * 24 + b); ctx.stroke(); } } });
S.forEach((s, i) => s.t1 = i + 1 < S.length ? S[i + 1].t0 : DURATION);

const SFX = []; S.slice(1).forEach(s => SFX.push({ t: Math.max(0, s.t0 - 0.08), type: 'whoosh' }));
SFX.push({ t: w(8), type: 'coins' }, { t: w(12), type: 'hit' }, { t: w(22) + 0.5, type: 'hit' }, { t: w(48), type: 'pop' }, { t: w(78), type: 'hit' }, { t: w(83), type: 'hit' }, { t: w(98), type: 'hit' }, { t: w(99) + 0.3, type: 'rise' }, { t: w(120), type: 'hit' }, { t: w(121), type: 'bass' }, { t: w(151), type: 'hit' }, { t: w(173), type: 'knock' }, { t: w(176), type: 'bass' }, { t: w(180), type: 'ding' });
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
  N.bg('#26262c', '#0c0c0e'); N.wavyFlag('de', 0.4, 330, 440); N.glow(W / 2, 900, 420, 'rgba(255,200,80,0.12)');
  N.poster(W / 2, 900, 1.25, 'JAN MARSALEK', 'GESUCHT VON DEUTSCHLAND', -0.04);
  N.stamp('2 MRD. € WEG', W / 2 + 120, 1150, 1, { size: 50, fill: RED, rot: -0.1 });
  N.compose(0, {});
  return N.out.toDataURL('image/jpeg', 0.95);
};
