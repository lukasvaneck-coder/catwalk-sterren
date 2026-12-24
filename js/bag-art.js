/* Zelfgemaakte tassen: één tekening voor alles.
   De maten staan in 'taseenheden': ongeveer 100 breed, midden op (0,0), y naar beneden.
   BagArt.draw  -> de hele tas als illustratie (atelier, kast, foto's)
   BagArt.skin  -> dezelfde voorkant als stof voor het 3D-model (js/bag-model.js) */
const BagArt = (() => {
  const TAU = Math.PI * 2, { sin, cos, min, max, abs } = Math;
  // hang: waar het hengsel vastzit; zone: midden en maat van de voorvakken; flap: onderkant van de klep.
  const SHAPES = {
    shopper: { path: 'M-37,-36 L37,-36 L43,38 Q44,46 36,46 L-36,46 Q-44,46 -43,38 Z', hang: [20, -36], zone: [0, 18, 62, 40], flap: -4, depth: 26 },
    messenger: { path: 'M-40,-30 L40,-30 Q48,-30 48,-22 L48,26 Q48,36 38,36 L-38,36 Q-48,36 -48,26 L-48,-22 Q-48,-30 -40,-30 Z', hang: [38, -28], zone: [0, 14, 70, 32], flap: 2, depth: 24 },
    halfmoon: { path: 'M-47,-20 Q-44,-28 -36,-25 Q0,-14 36,-25 Q44,-28 47,-20 C52,18 28,42 0,42 C-28,42 -52,18 -47,-20 Z', hang: [38, -24], zone: [0, 14, 52, 32], flap: 0, depth: 22 },
    bucket: { path: 'M-30,-36 Q0,-30 30,-36 Q33,-36 33,-32 L42,30 Q43,46 26,46 L-26,46 Q-43,46 -42,30 L-33,-32 Q-33,-36 -30,-36 Z', hang: [26, -34], zone: [0, 18, 56, 38], flap: -6, depth: 34 },
    round: { path: 'M0,-42 C24,-42 42,-24 42,0 C42,24 24,42 0,42 C-24,42 -42,24 -42,0 C-42,-24 -24,-42 0,-42 Z', hang: [24, -34], zone: [0, 13, 54, 34], flap: -2, depth: 20 },
    case: { path: 'M-39,-28 L39,-28 Q47,-28 47,-20 L47,32 Q47,40 39,40 L-39,40 Q-47,40 -47,32 L-47,-20 Q-47,-28 -39,-28 Z', hang: [18, -28], zone: [0, 16, 62, 32], flap: 0, depth: 28 },
    rucksack: { path: 'M-34,-12 C-34,-52 34,-52 34,-12 L38,34 Q39,46 28,46 L-28,46 Q-39,46 -38,34 Z', hang: [12, -40], zone: [0, 21, 56, 36], flap: -2, depth: 32 },
    heartshape: { path: 'M0,45 C-16,32 -50,12 -48,-14 C-46,-42 -12,-46 0,-23 C12,-46 46,-42 48,-14 C50,12 16,32 0,45 Z', hang: [28, -35], zone: [0, 6, 46, 30], flap: -4, depth: 22 },
    starshape: { path: 'M-7,-42 Q0,-54 7,-42 L15,-22 L40,-19 Q52,-16 44,-6 L25,10 L31,35 Q32,48 20,43 L0,31 L-20,43 Q-32,48 -31,35 L-25,10 L-44,-6 Q-52,-16 -40,-19 L-15,-22 Z', hang: [36, -20], zone: [0, 9, 38, 26], flap: -5, depth: 20 },
    kitty: { path: 'M-34,-46 Q-30,-50 -25,-45 L-13,-32 Q0,-35 13,-32 L25,-45 Q30,-50 34,-46 Q41,-28 43,-6 C48,26 28,44 0,44 C-28,44 -48,26 -43,-6 Q-41,-28 -34,-46 Z', hang: [36, -30], zone: [0, 28, 44, 20], flap: -25, depth: 22, face: true },
    cloudy: { path: 'M-28,36 C-50,36 -54,8 -36,2 C-42,-24 -16,-34 -6,-22 C4,-46 38,-38 34,-10 C56,-6 54,36 30,36 Z', hang: [26, -29], zone: [0, 15, 54, 30], flap: -2, depth: 24 },
    flowershape: { path: 'M-14,-29 C-20,-52 20,-52 14,-29 C34,-44 54,-12 31,-2 C54,12 32,44 14,28 C14,50 -14,50 -14,28 C-32,44 -54,12 -31,-2 C-54,-12 -34,-44 -14,-29 Z', hang: [27, -32], zone: [0, 2, 44, 32], flap: -6, depth: 20 },
  };
  const SIZE = { s: .78, m: 1, l: 1.2, xl: 1.38 };
  const CARRY = { short: 'hand', ring: 'hand', beads: 'hand', scarf: 'hand', strap: 'cross', chain: 'cross', back: 'back' };
  // Hoe hoog het hengsel boven de tas uitsteekt als je hem in je hand houdt.
  const RISE = { short: 24, ring: 27, beads: 24, scarf: 23 };
  const spec = it => SHAPES[it.shape] || SHAPES.shopper;
  const carry = it => CARRY[it.bag.handle] || 'hand';
  const size = it => SIZE[it.bag.size] || 1;
  const light = (c, t) => Avatar.light(c, t), dark = (c, t) => Avatar.dark(c, t);

  /* ---------- vormen ---------- */
  const cache = new Map();
  const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };
  const commands = path => memo('p' + path, () => [...path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)].map(m => [m[1], ...(m[2].match(/-?[\d.]+/g) || []).map(Number)]));
  // Vast aantal randpunten, gelijk verdeeld: voor klep, pareltjes, ruches en franjes.
  const outline = shape => memo('o' + shape, () => {
    const raw = []; let x = 0, y = 0;
    for (const [k, ...n] of commands(SHAPES[shape].path)) {
      if (k === 'M') { [x, y] = n; raw.push([x, y]); continue; }
      const to = k === 'Z' ? raw[0] : n.slice(-2), steps = k === 'Q' || k === 'C' ? 16 : 10;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, u = 1 - t;
        raw.push([0, 1].map(j => { const a = [x, y][j]; return k === 'Q' ? u * u * a + 2 * u * t * n[j] + t * t * n[j + 2] : k === 'C' ? u ** 3 * a + 3 * u * u * t * n[j] + 3 * u * t * t * n[j + 2] + t ** 3 * n[j + 4] : a + (to[j] - a) * t; }));
      }
      [x, y] = to;
    }
    const lengths = [0]; for (let i = 1; i < raw.length; i++) lengths.push(lengths[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const total = lengths[lengths.length - 1], pts = []; let j = 0;
    for (let i = 0; i < 120; i++) {
      const d = total * i / 120; while (j < raw.length - 2 && lengths[j + 1] < d) j++;
      const t = (d - lengths[j]) / (lengths[j + 1] - lengths[j] || 1); pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * t, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * t]);
    }
    return pts;
  });
  const bounds = shape => memo('b' + shape, () => { const p = outline(shape), xs = p.map(q => q[0]), ys = p.map(q => q[1]); return [min(...xs), min(...ys), max(...xs), max(...ys)]; });
  const around = (shape, n) => { const p = outline(shape); return Array.from({ length: n }, (_, i) => p[Math.floor(i * p.length / n)]); };
  // Hoogste en laagste rand boven een x-positie.
  const edgeY = (shape, x, top) => { const ys = outline(shape).filter(p => abs(p[0] - x) < 3).map(p => p[1]); return ys.length ? (top ? min(...ys) : max(...ys)) : top ? 0 : 40; };
  const bottoms = shape => memo('f' + shape, () => { const [x0, , x1] = bounds(shape), out = []; for (let x = x0 + 5; x <= x1 - 4; x += 4.6) out.push([x, edgeY(shape, x)]); return out; });
  // De klep is het bovenste deel van de tas met een ronde onderkant.
  const flapEdge = (shape, x) => { const s = SHAPES[shape], w = bounds(shape)[2]; return s.flap + 11 * (1 - (x / w) ** 2); };
  const flapShape = shape => memo('k' + shape, () => {
    const pts = outline(shape), out = []; let left = null;
    const inside = p => p[1] <= flapEdge(shape, p[0]);
    const cut = (a, b) => { let lo = 0, hi = 1; const first = inside(a); for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; inside([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) === first ? lo = t : hi = t; } return [a[0] + (b[0] - a[0]) * lo, a[1] + (b[1] - a[1]) * lo]; };
    const start = pts.findIndex((p, i) => inside(p) && !inside(pts[(i + pts.length - 1) % pts.length])), ring = [...pts.slice(max(0, start)), ...pts.slice(0, max(0, start))];
    ring.forEach((p, i) => {
      const next = ring[(i + 1) % ring.length]; if (inside(p)) out.push(p);
      if (inside(p) && !inside(next)) { left = cut(p, next); out.push(left); }
      if (!inside(p) && inside(next)) { const to = cut(p, next); for (let k = 1; k < 14 && left; k++) { const x = left[0] + (to[0] - left[0]) * k / 14; out.push([x, flapEdge(shape, x)]); } out.push(to); }
    });
    return out;
  });
  const hasFlap = it => ['flap', 'heartflap'].includes(it.bag.close);
  // Elk vak: [soort, midden x, midden y, breedte, hoogte]
  function pockets(it) {
    const [x, y, w, h] = spec(it).zone;
    return ({
      one: [['rect', x, y, w * .82, h * .9]],
      two: [-1, 1].map(s => ['rect', x + s * w * .25, y, w * .44, h * .82]),
      three: [['rect', x, y - h * .27, w * .9, h * .38], ...[-1, 1].map(s => ['rect', x + s * w * .235, y + h * .24, w * .43, h * .5])],
      heart: [['heart', x, y, min(w * .6, h * .98), min(w * .6, h * .98)]],
      zip: [['zip', x, y, w * .84, h * .82]],
    })[it.bag.pocket] || [];
  }
  const sides = it => it.bag.pocket === 'sides' ? [-1, 1].map(s => { const y = spec(it).zone[1], x = max(...outline(it.shape).filter(p => abs(p[1] - y) < 4).map(p => p[0])); return [s * (x + 1), y + 3]; }) : [];
  const pocketPath = ([kind, x, y, w, h]) => {
    if (kind === 'heart') { const s = w / 2; return `M${x},${y + s} C${x - s * 1.9},${y - s * .15} ${x - s * .85},${y - s * 1.5} ${x},${y - s * .45} C${x + s * .85},${y - s * 1.5} ${x + s * 1.9},${y - s * .15} ${x},${y + s} Z`.replace(/e-\d+/g, ''); }
    const a = w / 2, b = h / 2, r = min(a, b) * .42;
    return `M${x - a},${y - b} L${x + a},${y - b} L${x + a},${y + b - r} Q${x + a},${y + b} ${x + a - r},${y + b} L${x - a + r},${y + b} Q${x - a},${y + b} ${x - a},${y + b - r} Z`;
  };

  /* ---------- kleine tekenhulpjes ---------- */
  function trace(g, path) { g.beginPath(); for (const [k, ...n] of commands(path)) k === 'Z' ? g.closePath() : g[{ M: 'moveTo', L: 'lineTo', Q: 'quadraticCurveTo', C: 'bezierCurveTo' }[k]](...n); }
  function poly(g, pts, close = true) { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); if (close) g.closePath(); }
  function ball(g, x, y, r, c, ry = r, rot = 0) { Avatar.blob(g, x, y, r, ry, c, rot); }
  function dot(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function heart(g, x, y, s, c) { trace(g, pocketPath(['heart', x, y, s * 2, s * 2])); g.fillStyle = c; g.fill(); }
  function star(g, x, y, r, c, inner = .5) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, q = i % 2 ? r * inner : r; g[i ? 'lineTo' : 'moveTo'](x + sin(a) * q, y - cos(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); g.lineJoin = 'round'; g.lineWidth = r * .22; g.strokeStyle = c; g.stroke(); }
  function rope(g, pts, c, w) {
    const line = () => { g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else if (pts.length === 4) g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); };
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = dark(c, .28); g.lineWidth = w; line(); g.strokeStyle = c; g.lineWidth = w * .74; line(); g.strokeStyle = light(c, .45); g.lineWidth = w * .2; line();
  }
  const along = (pts, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1 || 1), u = 1 - t; return [0, 1].map(j => u ** 3 * pts[0][j] + 3 * u * u * t * pts[1][j] + 3 * u * t * t * pts[2][j] + t ** 3 * pts[3][j]); });
  function chain(g, pts, c, w = 3.4) { pts.forEach(([x, y], i) => { const [a, b] = pts[min(i + 1, pts.length - 1)], [q, r] = pts[max(0, i - 1)]; g.save(); g.translate(x, y); g.rotate(Math.atan2(b - r, a - q)); g.strokeStyle = i % 2 ? dark(c, .22) : c; g.lineWidth = w * .42; g.beginPath(); g.ellipse(0, 0, w, i % 2 ? w * .3 : w * .62, 0, 0, TAU); g.stroke(); g.restore(); }); }
  function bow(g, x, y, s, c) {
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * s * .75, y + s * 1.05); g.lineTo(x + k * s * .3, y + s * .95); g.closePath(); g.fillStyle = dark(c, .16); g.fill(); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + k * s * .5, y - s * .9, x + k * s * 1.35, y - s * .8, x + k * s * 1.25, y); g.bezierCurveTo(x + k * s * 1.3, y + s * .7, x + k * s * .5, y + s * .6, x, y); g.closePath(); const q = g.createLinearGradient(0, y - s * .8, 0, y + s * .7); q.addColorStop(0, light(c, .3)); q.addColorStop(1, dark(c, .14)); g.fillStyle = q; g.fill(); }
    ball(g, x, y, s * .28, c, s * .33);
  }

  /* ---------- de stof ---------- */
  const cloth = it => ({ c: it.c, pattern: it.pattern === 'plain' ? null : it.pattern });
  function fabric(g, it) { g.save(); g.translate(-60, -60); Avatar.paintDesign(g, cloth(it), 120, 120, -60, -60); g.restore(); texture(g, it, it.c[0]); }
  // Ook een vak of klep krijgt de gekozen stofsoort.
  function texture(g, it, c) {
    const kind = it.bag.finish; g.save();
    if (kind === 'denim') { g.globalAlpha = .2; g.lineWidth = .7; g.strokeStyle = '#ffffff'; for (let i = -130; i < 130; i += 2.6) { g.beginPath(); g.moveTo(i, -60); g.lineTo(i + 70, 60); g.stroke(); } g.strokeStyle = '#18233f'; for (let i = -128.7; i < 130; i += 2.6) { g.beginPath(); g.moveTo(i, -60); g.lineTo(i + 70, 60); g.stroke(); } }
    if (kind === 'straw') { g.lineWidth = 1.1; for (let y = -60, r = 0; y < 60; y += 5, r++) for (let x = -60 + r % 2 * 5; x < 60; x += 10) { g.globalAlpha = .3; g.fillStyle = '#5a3414'; g.fillRect(x, y, 5, 5); g.globalAlpha = .34; g.fillStyle = '#fff6da'; g.fillRect(x + 5.4, y + .7, 4.2, 1.5); g.globalAlpha = .16; g.fillStyle = '#5a3414'; g.fillRect(x, y + 4.2, 10, .8); } }
    if (kind === 'fluffy') { let s = 5; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = r() * 120 - 60, y = r() * 120 - 60, a = 1.2 + r() * .8; g.globalAlpha = .34; g.strokeStyle = i % 2 ? '#ffffff' : dark(c, .3); g.lineWidth = .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * 2, y + 2, x + cos(a) * 5, y + sin(a) * 5); g.stroke(); } }
    if (kind === 'metal') { const q = g.createLinearGradient(-50, -50, 50, 50); [[0, 0], [.2, .55], [.32, .05], [.5, 0], [.62, .5], [.74, .05], [1, .15]].forEach(([t, a]) => q.addColorStop(t, `rgba(255,255,255,${a})`)); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); }
    g.restore();
  }
  // Alles binnen de rand van de tas. flat: zonder geschilderd licht, want in 3D schijnt de lamp zelf.
  function face(g, it, flat) {
    const b = it.bag, s = spec(it), box = bounds(it.shape), hc = b.handleColor, pc = b.pocketColor;
    fabric(g, it);
    if (!flat) { const q = g.createLinearGradient(box[0], box[1], box[2] * .7, box[3]); q.addColorStop(0, 'rgba(255,255,255,.32)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(50,20,60,.26)'); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); }
    if (it.shape === 'case') for (const x of [-1, 1]) for (const y of [-28, 40]) { g.fillStyle = hc; g.beginPath(); g.arc(x * 47, y, 13, 0, TAU); g.fill(); g.strokeStyle = dark(hc, .25); g.lineWidth = 1; g.stroke(); }
    for (const p of pockets(it)) {
      const path = pocketPath(p), [kind, x, y, w, h] = p;
      if (!flat) { g.save(); g.translate(0, 1.6); trace(g, path); g.fillStyle = 'rgba(50,20,60,.28)'; g.fill(); g.restore(); }
      g.save(); trace(g, path); g.fillStyle = pc; g.fill(); g.clip(); texture(g, it, pc); if (!flat) { const q = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); q.addColorStop(0, 'rgba(255,255,255,.28)'); q.addColorStop(1, 'rgba(50,20,60,.16)'); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); } g.restore();
      trace(g, path); g.strokeStyle = dark(pc, .22); g.lineWidth = 1; g.stroke();
      g.save(); g.translate(x, y); g.scale(1 - 5 / w, 1 - 5 / h); g.translate(-x, -y); trace(g, path); g.setLineDash([2.6, 2]); g.strokeStyle = b.finish === 'denim' ? '#ffb45c' : light(pc, .65); g.lineWidth = .9; g.stroke(); g.restore();
      if (kind === 'rect') { g.fillStyle = hc; g.fillRect(x - w / 2, y - h / 2, w, 3.2); dot(g, x, y - h / 2 + 6.6, 1.9, hc); }
      if (kind === 'zip') zipper(g, x - w * .4, x + w * .4, y - h * .22, hc);
    }
    if (b.close === 'zip') { const y = max(box[1] + 9, edgeY(it.shape, 0, true) + 7), row = outline(it.shape).filter(p => abs(p[1] - y) < 3).map(p => abs(p[0])), w = max(14, min(...row) - 6); zipper(g, -w, w, y, hc); }
    if (hasFlap(it)) {
      const pts = flapShape(it.shape), low = flapEdge(it.shape, 0);
      if (!flat) { g.save(); g.translate(0, 2.2); poly(g, pts); g.fillStyle = 'rgba(50,20,60,.3)'; g.fill(); g.restore(); }
      g.save(); poly(g, pts); g.fillStyle = pc; g.fill(); g.clip(); texture(g, it, pc); if (!flat) { const q = g.createLinearGradient(0, box[1], 0, low); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(50,20,60,.12)'); g.fillStyle = q; g.fillRect(-60, -60, 120, 120); } g.restore();
      const rim = pts.filter(p => abs(p[1] - flapEdge(it.shape, p[0])) < .4).sort((a, c) => a[0] - c[0]); poly(g, rim, false); g.strokeStyle = hc; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    }
    if (s.face) catFace(g, it);
    if (b.edge === 'stitch' || b.edge === 'piping') {
      const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, k = b.edge === 'stitch' ? .91 : .985;
      g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); trace(g, s.path); if (b.edge === 'stitch') g.setLineDash([4, 3]); g.lineCap = 'round'; g.strokeStyle = hc; g.lineWidth = b.edge === 'stitch' ? 1.7 : 4; g.stroke(); g.restore();
    }
    if (b.letter) { const [x, y] = s.zone; g.save(); g.font = '900 25px "Baloo 2","Arial Rounded MT Bold",Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.strokeText(b.letter, x, y + 1.5); g.fillStyle = dark(hc, .3); g.fillText(b.letter, x, y + 1.5); g.restore(); }
    for (const q of it.stickers || []) {
      const st = ClothingDesigns.STICKERS.find(k => k.id === q.kind); if (!st) continue;
      const x = box[0] + 8 + (box[2] - box[0] - 16) * q.x / 100, y = box[1] + 8 + (box[3] - box[1] - 16) * q.y / 100;
      // Groot tekenen en verkleinen houdt de sticker scherp op het 3D-model.
      g.save(); g.translate(x, y); g.scale(1 / 3, 1 / 3); Avatar.emoji(g, st.emoji, 0, 0, q.size * 3, { rot: q.rotation * Math.PI / 180, shadow: false }); g.restore();
    }
    if (!flat && ['shiny', 'metal'].includes(b.finish)) { g.save(); g.globalAlpha = .5; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(box[0] + 13, box[1] + (box[3] - box[1]) * .55); g.quadraticCurveTo(box[0] + 12, box[1] + (box[3] - box[1]) * .3, box[0] + 24, box[1] + 15); g.stroke(); dot(g, box[0] + 15, box[1] + (box[3] - box[1]) * .67, 2.2, '#ffffff'); g.restore(); }
  }
  function zipper(g, x0, x1, y, c) { g.fillStyle = dark(c, .45); g.beginPath(); g.roundRect(x0, y - 2.2, x1 - x0, 4.4, 2); g.fill(); g.fillStyle = light(c, .25); for (let x = x0 + 1.4, i = 0; x < x1 - 1.4; x += 2, i++) g.fillRect(x, y - (i % 2 ? 1.5 : 0), 1.2, 1.5); g.fillStyle = c; g.beginPath(); g.roundRect(x1 - 5, y - 2.8, 4.6, 5.6, 1.6); g.fill(); g.beginPath(); g.roundRect(x1 - 4, y + 2, 2.6, 7.5, 1.3); g.fill(); }
  function catFace(g, it) {
    const ink = '#3c2b3f'; for (const s of [-1, 1]) { g.fillStyle = '#ffb3c9'; g.beginPath(); g.moveTo(s * 31, -41); g.lineTo(s * 21, -33); g.lineTo(s * 36, -25); g.closePath(); g.fill(); g.fillStyle = ink; g.beginPath(); g.ellipse(s * 17, -6, 4.4, 5.6, 0, 0, TAU); g.fill(); dot(g, s * 17 - 1.5, -8.4, 1.6, '#ffffff'); g.fillStyle = 'rgba(255,125,160,.5)'; g.beginPath(); g.ellipse(s * 28, 3.5, 5, 3.2, 0, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.1; g.lineCap = 'round'; for (const k of [0, 1]) { g.beginPath(); g.moveTo(s * 32, -1 + k * 5); g.lineTo(s * 45, -4 + k * 8); g.stroke(); } g.lineWidth = 1.5; g.beginPath(); g.arc(s * 3.6, 3.6, 3.6, 0, Math.PI); g.stroke(); }
    g.fillStyle = '#ff7fa3'; g.beginPath(); g.ellipse(0, 1.4, 3.4, 2.5, 0, 0, TAU); g.fill();
  }

  /* ---------- losse onderdelen buiten de rand ---------- */
  function peek(g, it) {
    const kind = it.bag.peek; if (kind === 'none') return; const y = edgeY(it.shape, 0, true) - 3;
    if (kind === 'bunny' || kind === 'cat') {
      const fur = kind === 'bunny' ? '#fff3ea' : '#f2a65a', ink = '#3c2b3f';
      for (const s of [-1, 1]) if (kind === 'bunny') { ball(g, s * 6, y - 24, 4.2, fur, 13, s * .16); g.fillStyle = '#ffb7c9'; g.beginPath(); g.ellipse(s * 6, y - 24, 2, 9, s * .16, 0, TAU); g.fill(); } else { g.beginPath(); g.moveTo(s * 13, y - 21); g.lineTo(s * 3, y - 15); g.lineTo(s * 13, y - 8); g.closePath(); g.fillStyle = dark(fur, .08); g.fill(); }
      ball(g, 0, y - 5, 14, fur, 12.5); for (const s of [-1, 1]) { dot(g, s * 5.4, y - 7, 1.9, ink); dot(g, s * 5.4 - .6, y - 7.7, .7, '#fff'); g.fillStyle = 'rgba(255,125,160,.5)'; g.beginPath(); g.ellipse(s * 9, y - 3, 2.4, 1.6, 0, 0, TAU); g.fill(); } g.fillStyle = '#ff7fa3'; g.beginPath(); g.ellipse(0, y - 4, 1.7, 1.3, 0, 0, TAU); g.fill();
      for (const s of [-1, 1]) ball(g, s * 11, y + 2, 4, fur, 3.4);
    }
    if (kind === 'flowers') [[-13, -12, '#ff8fb3'], [12, -13, '#ffd25c'], [0, -21, '#b79bea'], [-4, -7, '#ffffff'], [19, -4, '#ff9f7a'], [-21, -3, '#8fd0f0']].forEach(([x, k, c]) => { g.strokeStyle = '#5fae67'; g.lineWidth = 2; g.beginPath(); g.moveTo(x * .5, y + 6); g.lineTo(x, y + k); g.stroke(); for (let i = 0; i < 5; i++) ball(g, x + sin(i * TAU / 5) * 4.2, y + k - cos(i * TAU / 5) * 4.2, 3.2, c); dot(g, x, y + k, 2.4, c === '#ffd25c' ? '#e2803a' : '#ffd25c'); });
    if (kind === 'lolly') { g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(3, y + 6); g.lineTo(8, y - 14); g.stroke(); ball(g, 9, y - 20, 12, '#ff7fae'); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * .36, r = 10.5 * i / 40; g[i ? 'lineTo' : 'moveTo'](9 + r * cos(a), y - 20 + r * sin(a)); } g.stroke(); }
  }
  function charm(g, it) {
    const kind = it.bag.charm, c = it.bag.handleColor; if (kind === 'none') return; const [x0, y0] = charmAt(it), x = x0 + 3, y = y0 + 20;
    g.strokeStyle = dark(c, .2); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x + 2, y0 + 6, x, y - 6); g.stroke(); dot(g, x0, y0, 2.2, c);
    if (kind === 'pompom') { const p = it.bag.pocketColor; for (let i = 0; i < 14; i++) ball(g, x + sin(i * TAU / 14) * 7, y + 3 + cos(i * TAU / 14) * 7, 3.4, p); ball(g, x, y + 3, 8, light(p, .12)); }
    if (kind === 'heart') { heart(g, x, y + 3, 8.6, '#ffffff'); heart(g, x, y + 3, 7, '#f0567f'); dot(g, x - 2.8, y, 1.3, '#ffd3df'); }
    if (kind === 'star') { star(g, x, y + 3, 9.4, '#ffffff'); star(g, x, y + 3, 7.4, '#ffc93d'); }
    if (kind === 'tassel') { const p = it.bag.pocketColor; g.lineCap = 'round'; for (let i = -3; i <= 3; i++) { g.strokeStyle = i % 2 ? dark(p, .16) : p; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + i * .7, y - 3); g.lineTo(x + i * 1.9, y + 15); g.stroke(); } ball(g, x, y - 4, 4, c); g.fillStyle = c; g.fillRect(x - 3, y, 6, 2.2); }
    if (kind === 'bunny') { for (const s of [-1, 1]) ball(g, x + s * 3.4, y - 5, 2.3, '#fff6ef', 7, s * .14); ball(g, x, y + 4, 7.6, '#fff6ef', 7); for (const s of [-1, 1]) dot(g, x + s * 2.8, y + 3, 1.1, '#3c2b3f'); dot(g, x, y + 5.4, 1, '#ff7fa3'); }
    if (kind === 'cherry') { g.strokeStyle = '#5f9a52'; g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x + s * 4, y - 1, x + s * 5, y + 4); g.stroke(); ball(g, x + s * 5, y + 7 + s, 5, '#df2f45'); dot(g, x + s * 5 - 1.6, y + 5.4 + s, 1.1, '#ffd3d3'); } }
  }
  const charmAt = it => { const [hx, hy] = spec(it).hang; return [hx + 5, max(hy + 4, edgeY(it.shape, hx + 5, true) + 4)]; };
  function edging(g, it) {
    const c = it.bag.handleColor;
    if (it.bag.edge === 'ruffle') around(it.shape, 40).forEach(([x, y], i) => ball(g, x, y, 5.6, i % 2 ? c : light(c, .22)));
    if (it.bag.edge === 'fringe') { g.lineCap = 'round'; bottoms(it.shape).forEach(([x, y], i) => { g.strokeStyle = i % 2 ? dark(c, .14) : c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + (i % 2 ? 1 : -1), y + 6, x + (i % 3 - 1), y + 13); g.stroke(); }); }
  }
  // Het hengsel van een losse tas; op het poppetje loopt een lange band over de schouder.
  function handle(g, it) {
    const [x, y] = spec(it).hang, c = it.bag.handleColor, kind = it.bag.handle, up = y - RISE[kind];
    if (kind === 'short') { rope(g, [[-x + 4, y + 2], [-x + 5, up - 2], [x - 1, up - 2], [x + 1, y + 2]], dark(c, .2), 5); rope(g, [[-x, y + 5], [-x + 1, up - 7], [x - 1, up - 7], [x, y + 5]], c, 5.6); }
    if (kind === 'ring') { const r = min(16, x + 2); g.beginPath(); g.arc(0, up + r, r, 0, TAU); g.strokeStyle = dark(c, .3); g.lineWidth = 6; g.stroke(); g.strokeStyle = c; g.lineWidth = 4.6; g.stroke(); g.beginPath(); g.arc(0, up + r, r + .8, 3.4, 4.8); g.strokeStyle = light(c, .6); g.lineWidth = 1.4; g.stroke(); const t = edgeY(it.shape, 0, true); if (t > up + 2 * r) rope(g, [[0, up + 2 * r - 3], [0, t + 4]], c, 6); }
    if (kind === 'beads') along([[-x, y + 1], [-x, up - 8], [x, up - 8], [x, y + 1]], 15).forEach(([a, b], i) => ball(g, a, b, i % 2 ? 4 : 4.8, [c, it.bag.pocketColor, light(c, .5)][i % 3]));
    if (kind === 'scarf') { const p = it.bag.pocketColor, path = [[-x, y + 4], [-x, up - 8], [x, up - 8], [x, y + 4]]; rope(g, path, p, 8.5); along(path, 15).forEach(([a, b], i) => { if (i % 2) { g.save(); g.translate(a, b); g.rotate((i - 7) * .2 + .5); g.fillStyle = c; g.fillRect(-1.6, -3.9, 3.2, 7.8); g.restore(); } }); bow(g, -x - 1, y + 1, 9, c); }
  }
  function strap(g, it, pts) { const c = it.bag.handleColor; if (it.bag.handle === 'chain') { const n = max(8, Math.round((Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) + Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]) + Math.hypot(pts[3][0] - pts[2][0], pts[3][1] - pts[2][1])) / 5.2)); chain(g, along(pts, n), c); } else rope(g, pts, c, 5.4); }

  /* ---------- de hele tas ---------- */
  // worn: het hengsel wordt door het poppetje geregeld.
  function draw(g, it, { worn = false } = {}) {
    const b = it.bag, s = spec(it), [hx, hy] = s.hang, way = carry(it); g.save();
    if (way === 'hand') { if (b.handle !== 'short') handle(g, it); else { g.save(); handle(g, it); g.restore(); } }
    else if (!worn && way === 'cross') strap(g, it, [[-hx, hy + 5], [-hx - 6, hy - 46], [hx + 6, hy - 46], [hx, hy + 5]]);
    else if (way === 'back') { rope(g, [[-9, -30 + min(0, hy + 30)], [-8, hy - 15], [8, hy - 15], [9, -30 + min(0, hy + 30)]], b.handleColor, 5); if (!worn) for (const k of [-1, 1]) { const w = bounds(it.shape)[2]; rope(g, [[k * hx, hy + 6], [k * (w + 16), hy + 6], [k * (w + 14), 26], [k * (w - 9), 32]], b.handleColor, 6); } }
    peek(g, it); edging(g, it);
    for (const [x, y] of sides(it)) { ball(g, x, y, 9, b.pocketColor, 15); g.fillStyle = b.handleColor; g.beginPath(); g.ellipse(x, y - 11, 6.4, 2.6, 0, 0, TAU); g.fill(); }
    trace(g, s.path); g.fillStyle = dark(it.pattern === 'rainbow' ? '#a68bd5' : it.c[0], .3); g.save(); g.translate(0, 1.6); g.fill(); g.restore();
    g.save(); trace(g, s.path); g.clip(); face(g, it, false); g.restore();
    trace(g, s.path); g.strokeStyle = 'rgba(60,25,60,.24)'; g.lineWidth = 1.1; g.stroke();
    if (b.finish === 'fluffy') { g.strokeStyle = it.pattern === 'rainbow' ? '#ffffff' : light(it.c[0], .18); g.lineCap = 'round'; g.lineWidth = 2; around(it.shape, 60).forEach(([x, y], i) => { const d = Math.hypot(x, y) || 1; g.beginPath(); g.moveTo(x * .96, y * .96); g.lineTo(x + x / d * (3.4 + i % 3) + (i % 2 ? 1 : -1), y + y / d * (3.4 + i % 3)); g.stroke(); }); }
    if (b.edge === 'pearls') around(it.shape, 40).forEach(([x, y]) => ball(g, x * .965, y * .965, 2.7, light(b.handleColor, .55)));
    const [cx, cy] = claspAt(it);
    if (b.close === 'button') { ball(g, cx, cy, 5, b.handleColor); dot(g, cx - 1.4, cy, .9, dark(b.handleColor, .5)); dot(g, cx + 1.4, cy, .9, dark(b.handleColor, .5)); }
    if (b.close === 'flap') { ball(g, cx, cy, 5.6, b.handleColor, 4.6); dot(g, cx, cy, 1.6, dark(b.handleColor, .45)); }
    if (b.close === 'heartflap') { heart(g, cx, cy, 8, dark(b.handleColor, .25)); heart(g, cx, cy, 6.8, b.handleColor); dot(g, cx, cy, 1.5, dark(b.handleColor, .5)); }
    if (b.close === 'bow') bow(g, cx, cy, 13, b.handleColor);
    charm(g, it); g.restore();
  }
  const claspAt = it => hasFlap(it) ? [0, flapEdge(it.shape, 0) - 1] : [0, edgeY(it.shape, 0, true) + (it.bag.close === 'bow' ? 7 : 9)];
  // Kader van de tekening in taseenheden, met hengsel, hanger en verrassing.
  function box(it, worn = false) {
    const b = it.bag, [x0, y0, x1, y1] = bounds(it.shape), hy = spec(it).hang[1], way = carry(it), wide = b.edge === 'ruffle' || b.edge === 'fringe' || b.finish === 'fluffy' ? 6 : 1;
    const top = min(y0 - wide, way === 'hand' ? hy - RISE[b.handle] - 4 : way === 'back' ? hy - 15 : worn ? y0 : hy - 38, b.peek === 'none' ? y0 : edgeY(it.shape, 0, true) - ({ bunny: 42, cat: 26, flowers: 32, lolly: 36 }[b.peek]));
    const out = way === 'back' && !worn ? 14 : b.pocket === 'sides' ? 10 : wide;
    return [x0 - out, top, max(x1 + out, b.charm === 'none' ? 0 : charmAt(it)[0] + 15), max(y1 + (b.edge === 'fringe' ? 15 : wide), b.charm === 'none' ? 0 : charmAt(it)[1] + 38)];
  }
  // Losse tas, passend in een vierkant canvas: grote voorbeeld- en keuzeplaatjes.
  function icon(canvas, it, pad = .05) {
    const g = canvas.getContext('2d'), [x0, y0, x1, y1] = box(it), k = min(canvas.width / (x1 - x0), canvas.height / (y1 - y0)) * (1 - pad * 2);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    g.translate(canvas.width / 2 - (x0 + x1) / 2 * k, canvas.height / 2 - (y0 + y1) / 2 * k); g.scale(k, k); draw(g, it); g.setTransform(1, 0, 0, 1, 0, 0); canvas.dataset.ok = '1';
  }

  /* ---------- op het 2D-poppetje (400 breed) ---------- */
  const UNIT = .64;
  function place(it) {
    const k = UNIT * size(it), way = carry(it), s = spec(it), low = box(it, true)[3];
    if (way === 'hand') return [122, min(247 - (s.hang[1] - RISE[it.bag.handle]) * k, 396 - low * k), k];
    if (way === 'cross') return [250, min(256 - s.hang[1] * k, 396 - low * k), k];
    return [266, 226, k * 1.12];
  }
  // laag 'back' ligt achter het lijf, 'front' ervoor.
  function wear(g, it, layer) {
    const [x, y, k] = place(it), way = carry(it), [hx, hy] = spec(it).hang, r = box(it, true), at = (px, py) => [x + px * k, y + py * k]; let area = null;
    const bag = () => { g.save(); g.translate(x, y); g.scale(k, k); draw(g, it, { worn: true }); g.restore(); area = [...at(r[0], r[1]), ...at(r[2], r[3])]; };
    g.save();
    if (way === 'hand' && layer === 'front') bag();
    if (way === 'cross') {
      if (layer === 'back') strap(g, it, [at(hx, hy + 4), [x + hx * k + 2, y + hy * k - 34], [238, 200], [222, 180]]);
      else { strap(g, it, [[175, 176], [184, 212], [x - hx * k - 16, y + hy * k - 24], at(-hx, hy + 4)]); bag(); area = [165, min(172, area[1]), area[2], area[3]]; }
    }
    if (way === 'back') {
      if (layer === 'back') { g.translate(x, y); g.rotate(.1); g.translate(-x, -y); bag(); }
      else { for (const s of [-1, 1]) rope(g, [[200 + s * 25, 175], [200 + s * 33, 190], [200 + s * 29, 218], [200 + s * 36, 236]], it.bag.handleColor, 7); area = [150, 172, 250, 240]; }
    }
    g.restore(); return area;
  }

  /* ---------- stof voor het 3D-model: links de voorkant, rechts de effen achterkant ---------- */
  function skin(it) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), k = 512 / 120;
    for (const [i, paint] of [[0, () => face(g, it, true)], [1, () => fabric(g, it)]]) { g.save(); g.beginPath(); g.rect(i * 512, 0, 512, 512); g.clip(); g.translate(i * 512 + 256, 256); g.scale(k, k); paint(); g.restore(); }
    return c;
  }
  return { SHAPES, RISE, commands, outline, around, bounds, bottoms, flapShape, pockets, pocketPath, sides, claspAt, charmAt, edgeY, hasFlap, spec, carry, size, draw, box, icon, wear, skin };
})();
