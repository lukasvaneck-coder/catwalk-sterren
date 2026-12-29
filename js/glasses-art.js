/* Zelfgemaakte (zonne)brillen: de vormen, het glas en de 2D-tekening.
   Alles is gemeten in brillenglazen: 1 = de straal van een gewoon rond glas, x naar buiten en y omhoog.
   GlassesArt.spec  -> lijnen van glas en montuur, ook voor het 3D-model in js/dressing-glasses.js
   GlassesArt.glass / fabric -> het glas en de print op het montuur als plaatje, plat over de hele bril
   GlassesArt.wear  -> de illustratie op het poppetje, geeft het kader [x0, y0, x1, y1] terug
   GlassesArt.icon  -> los in een vakje: kledingkast en atelier */
const GlassesArt = (() => {
  const { sin, cos, abs, min, max, sqrt, hypot, sign, exp, PI } = Math, TAU = PI * 2, sides = [-1, 1], N = 120, EYE = 1.308;
  const light = (c, t) => Avatar.light(c, t), dark = (c, t) => Avatar.dark(c, t), clamp = x => min(1, max(0, x));
  const ink = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))},${a})`;

  /* ---------- vormen: 120 punten met de klok mee, vanaf bovenaan ---------- */
  const around = f => Array.from({ length: N }, (_, i) => f(i / N * TAU));
  const pillow = (w, h, p) => around(a => [w * sign(sin(a)) * abs(sin(a)) ** p, h * sign(cos(a)) * abs(cos(a)) ** p]);
  // Hoeken met rechte zijden, een klein beetje afgerond.
  function corners(list, soft = 2) {
    const step = N / list.length; let p = Array.from({ length: N }, (_, i) => { const k = Math.floor(i / step), t = i / step - k, a = list[k], b = list[(k + 1) % list.length]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; });
    for (let n = 0; n < soft; n++) p = p.map((q, i) => { const a = p[(i + N - 1) % N], b = p[(i + 1) % N]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
    return p;
  }
  // De buitenrand van een groepje cirkels [x, y, straal], bekeken vanuit het midden.
  const bubbles = (list, low = -9) => around(a => { const dx = sin(a), dy = cos(a); let r = .3; for (const [x, y, q] of list) { const b = dx * x + dy * y, d = q * q - (x * x + y * y - b * b); if (d > 0) r = max(r, b + sqrt(d)); } return [dx * r, max(low, dy * r)]; });
  const SHAPES = {
    circle: around(a => [sin(a), cos(a)]),
    square: pillow(1.1, .86, .5),
    oval: pillow(1.14, .76, .9),
    cateye: pillow(1.12, .8, .72).map(([x, y]) => { const o = clamp(x / 1.12), up = clamp((y + .5) / 1.1); return [x + .3 * o * up, y + .5 * o * o * up]; }),
    pilot: pillow(1.12, .8, .72).map(([x, y]) => { const d = clamp(-y / .8); return [x * (1 - .1 * d * d) + .12 * d, y < 0 ? y * 1.32 : y * .86]; }),
    hexa: corners([[-.6, .98], [.6, .98], [1.16, 0], [.6, -.98], [-.6, -.98], [-1.16, 0]]),
    heart: around(a => [1.2 * sin(a) ** 3, .074 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) + .1]),
    star: corners(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .84 : 1.36, a = i * PI / 5; return [r * sin(a), r * cos(a)]; }), 3),
    flower: bubbles(Array.from({ length: 5 }, (_, i) => [.6 * sin(i * TAU / 5), .6 * cos(i * TAU / 5), .55])),
    cloud: bubbles([[0, 0, .72], [.05, .42, .62], [-.62, .02, .52], [.72, .06, .56]], -.62),
    butterfly: bubbles([[0, 0, .72], [.45, .45, .74], [.8, .8, .42], [.32, -.5, .58]]),
  };
  const SIZE = { s: .84, m: 1, l: 1.22, xl: 1.5 }, RIM = { thin: .1, normal: .21, thick: .36, half: .25 };

  /* Alle lijnen van één bril. `eye` is hoe ver een oog van het midden van het gezicht zit. */
  function spec(it, eye = EYE) {
    const b = it.bril, size = SIZE[b.size], rim = RIM[b.rim], single = it.shape === 'shield', lenses = [];
    // Bij 'alleen bovenop' loopt het montuur naar onderen uit in een dun draadje.
    const thick = y => b.rim !== 'half' ? rim : .05 + (rim - .05) * clamp((y / size + .3) / .5);
    const edge = pts => pts.map(([x, y], i) => {
      const a = pts[(i + N - 2) % N], c = pts[(i + 2) % N], l = hypot(x, y) || 1, t = hypot(c[0] - a[0], c[1] - a[1]) || 1, lean = abs((x * (c[1] - a[1]) - y * (c[0] - a[0])) / (l * t)), w = thick(y) / max(.6, lean);
      return [x * (1 + w / l), y * (1 + w / l)];
    });
    if (single) {
      const w = eye + .98 * size, pts = pillow(w, .78 * size, .5).map(([x, y]) => [x, y < 0 ? y * (1 - .12 * (x / w) ** 2) + .52 * size * exp(-((x / .42) ** 2)) * clamp(-y / (.7 * size)) : y + .06 * (1 - (x / w) ** 2)]);
      lenses.push({ side: 1, cx: 0, inner: pts, outer: edge(pts) });
    } else {
      const pts = SHAPES[it.shape].map(([x, y]) => [x * size, y * size]), out = edge(pts), cx = max(eye, .11 - min(...out.map(p => p[0])));
      for (const side of sides) { const put = list => list.map(([x, y]) => [side * (cx + x), y]); lenses.push({ side, cx: side * cx, inner: put(pts), outer: put(out) }); }
    }
    const all = lenses.flatMap(l => l.outer), W = max(...all.map(p => abs(p[0]))) + .04, H = max(...all.map(p => abs(p[1]))) + .04;
    const best = f => all.filter(p => p[0] > .01).reduce((a, p) => !a || f(p) > f(a) ? p : a, null);
    const right = lenses[lenses.length - 1], mid = single ? eye : right.cx, inside = single ? 0 : min(...right.outer.filter(p => p[1] > -.3 * size && p[1] < .4 * size).map(p => p[0]));
    return { lenses, W, H, size, rim, single, mid, inside,
      hinge: best(p => p[0] + (abs(p[1] - .15) < .55 * size ? .25 * p[1] : -9)), corner: best(p => .72 * p[0] + .7 * p[1]), top: best(p => p[1] - .9 * abs(p[0] - mid - .12 * size)),
      // Punten op de bovenrand, voor steentjes en wimpers.
      brow: (n, from, to) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / max(1, n - 1), l = single ? null : right; if (!l) { const x = eye * .3 + (eye * 1.25) * (i / max(1, n - 1)), k = best(p => -abs(p[0] - x) + (p[1] > 0 ? 0 : -9)); return { p: k, o: k, n: [.25 * (i / n), 1] }; } const j = ((Math.round(a / TAU * N) % N) + N) % N, p = l.inner[j], o = l.outer[j], d = hypot(o[0] - l.cx, o[1]) || 1; return { p, o, n: [(o[0] - l.cx) / d, o[1] / d] }; }) };
  }

  /* ---------- glas en print, plat over de hele bril ---------- */
  function sheet(sp, q) { const c = document.createElement('canvas'); c.width = Math.ceil(sp.W * 2 * q); c.height = Math.ceil(sp.H * 2 * q); return c; }
  const RAINBOW = ['#ef6f9b', '#f5a34f', '#f2d14c', '#6cc58c', '#5ba7e0', '#9a78d8'];
  function motif(g, it, pattern, w, h, scale, clear) { g.save(); g.scale(scale, scale); Avatar.paintDesign(g, { c: it.c, pattern: pattern === 'plain' ? null : pattern, clear }, w / scale, h / scale, 0, 0); g.restore(); }
  function glass(it, sp, q = 110) {
    const c = sheet(sp, q), g = c.getContext('2d'), w = c.width, h = c.height, b = it.bril, L = b.lensColor, X = x => (x + sp.W) * q, Y = y => (sp.H - y) * q;
    const top = Y(max(...sp.lenses[0].inner.map(p => p[1]))), low = Y(min(...sp.lenses[0].inner.map(p => p[1])));
    const down = stops => { const s = g.createLinearGradient(0, top, 0, low); stops.forEach(([t, v]) => s.addColorStop(t, v)); return s; };
    const fill = v => { g.fillStyle = v; g.fillRect(0, 0, w, h); };
    if (b.lens === 'clear') { fill('rgba(255,255,255,.1)'); fill(ink(L, .14)); }
    if (b.lens === 'tint') fill(ink(L, .48));
    if (b.lens === 'sun') fill(down([[0, ink(dark(L, .5), .93)], [1, ink(dark(L, .32), .8)]]));
    if (b.lens === 'fade') fill(down([[0, ink(dark(L, .3), .95)], [.45, ink(L, .62)], [1, ink(L, .14)]]));
    if (b.lens === 'rainbow') fill(down(RAINBOW.map((v, i) => [i / 5, ink(v, .66)])));
    if (b.lens === 'mirror') for (const l of sp.lenses) {
      const xs = l.inner.map(p => X(p[0])), x0 = min(...xs) - 2, x1 = max(...xs) + 2, s = g.createLinearGradient(x0, top, sp.single ? (x0 + x1) / 2 : x1, low);
      [[0, light(L, .45)], [.3, L], [.48, dark(L, .32)], [.52, light(L, .6)], [.68, light(L, .12)], [1, dark(L, .38)]].forEach(([t, v]) => s.addColorStop(t, ink(v, .97))); g.fillStyle = s; g.fillRect(x0, 0, x1 - x0, h);
    }
    if (b.print !== 'none') { g.save(); g.globalAlpha = b.lens === 'clear' ? .8 : .92; const p = sheet(sp, q); motif(p.getContext('2d'), it, b.print, w, h, q * .46 / 20, true); g.drawImage(p, 0, 0); g.restore(); }
    // Een schuine glans, links op elk glas.
    g.save(); g.globalAlpha = b.lens === 'clear' ? .5 : .4; g.fillStyle = '#ffffff';
    for (const x of sp.single ? [-sp.mid, sp.mid * .5] : sp.lenses.map(l => l.cx)) for (const [a, d] of [[-.52, .2], [-.2, .08]]) { const s = sp.size; g.beginPath(); g.moveTo(X(x + (a + .25) * s), Y(.56 * s)); g.lineTo(X(x + (a + .25 + d) * s), Y(.56 * s)); g.lineTo(X(x + (a - .2 + d) * s), Y(-.2 * s)); g.lineTo(X(x + (a - .2) * s), Y(-.2 * s)); g.fill(); }
    g.restore(); return c;
  }
  function fabric(it, sp, q = 110) { const c = sheet(sp, q); motif(c.getContext('2d'), it, it.pattern, c.width, c.height, q * .3 / 20, false); return c; }

  /* ---------- 2D-tekening ---------- */
  function draw(g, it, { x: X0, y: Y0, u, eye }) {
    const sp = spec(it, eye), b = it.bril, trim = b.trim, frame = it.pattern === 'rainbow' ? RAINBOW[4] : it.c[0], edgeInk = dark(frame, .38), P = ([x, y]) => [X0 + x * u, Y0 - y * u], q = min(240, max(60, u * 2)), box = [1e9, 1e9, -1e9, -1e9];
    const grow = (x, y, r = 0) => { box[0] = min(box[0], x - r); box[1] = min(box[1], y - r); box[2] = max(box[2], x + r); box[3] = max(box[3], y + r); };
    const trace = (p, list) => { list.forEach((v, i) => p[i ? 'lineTo' : 'moveTo'](...P(v))); p.closePath(); return p; }, path = (...lists) => lists.reduce(trace, new Path2D());
    const paste = c => g.drawImage(c, X0 - sp.W * u, Y0 - sp.H * u, sp.W * 2 * u, sp.H * 2 * u);
    g.save(); g.lineJoin = g.lineCap = 'round';
    const bar = (pts, w) => { for (const [c, k] of [[edgeInk, w + .05], [frame, w]]) { g.strokeStyle = c; g.lineWidth = k * u; g.beginPath(); g.moveTo(...P(pts[0])); g.quadraticCurveTo(...P(pts[1]), ...P(pts[2])); g.stroke(); } };
    // Oren zitten achter het montuur.
    const at = side => ({ corner: P([side * sp.corner[0], sp.corner[1]]), top: P([side * sp.top[0], sp.top[1]]) }), z = sp.size ** .5 * u;
    const skin = (p, c) => { g.fillStyle = c; g.fill(p); g.strokeStyle = dark(c, .3); g.lineWidth = .04 * u; g.stroke(p); };
    for (const side of sides) if (b.deco === 'cat' || b.deco === 'bunny') {
      const [x, y] = at(side).top; g.save(); g.translate(x, y + .14 * u); g.rotate(side * (b.deco === 'cat' ? .18 : .12)); g.scale(z, z);
      const ear = k => new Path2D(b.deco === 'cat' ? `M${-.4 * k},0 Q${-.2 * k},${-.5 * k} 0,${-.82 * k} Q${.2 * k},${-.5 * k} ${.4 * k},0 Z` : `M${-.14 * k},0 C${-.42 * k},${-.7 * k} ${-.22 * k},${-1.35 * k} 0,${-1.35 * k} C${.22 * k},${-1.35 * k} ${.42 * k},${-.7 * k} ${.14 * k},0 Z`);
      g.fillStyle = frame; g.fill(ear(1)); g.strokeStyle = edgeInk; g.lineWidth = .04; g.stroke(ear(1)); g.translate(0, -.06); g.fillStyle = trim; g.fill(ear(.62)); g.restore(); grow(x, y - (b.deco === 'cat' ? .7 : 1.3) * z, .2 * z);
    }
    if (b.deco === 'lashes') for (const side of sides) for (const { o, n } of sp.brow(4, .25, 1.25)) { const [x, y] = P([side * o[0], o[1]]), l = .34 * z; g.strokeStyle = trim; g.lineWidth = .085 * z; g.beginPath(); g.moveTo(x, y + .04 * u); g.quadraticCurveTo(x + side * n[0] * l * .4, y - n[1] * l * .75, x + side * (n[0] * l + .08 * z), y - n[1] * l); g.stroke(); grow(x + side * n[0] * l, y - n[1] * l, .1 * z); }
    // Eén plaatje per glas en montuur, precies uitgeknipt.
    const lens = glass(it, sp, q); g.save(); g.clip(path(...sp.lenses.map(l => l.inner))); paste(lens); g.restore();
    if (!sp.single) { const i = sp.inside + .04, w = max(.1, min(.22, sp.rim * .8)); bar([[-i, .16], [0, .34], [i, .16]], w); if (it.shape === 'pilot') { const t = sp.mid - .45 * sp.size, y = .72 * sp.size + .04; bar([[-t, y], [0, y], [t, y]], w * .8); } }
    const rim = path(...sp.lenses.flatMap(l => [l.outer, l.inner]));
    g.save(); g.clip(rim, 'evenodd'); if (it.pattern === 'plain') { g.fillStyle = frame; g.fillRect(X0 - sp.W * u, Y0 - sp.H * u, sp.W * 2 * u, sp.H * 2 * u); } else paste(fabric(it, sp, q));
    const s = g.createLinearGradient(0, Y0 - sp.H * u, 0, Y0 + sp.H * u); s.addColorStop(0, 'rgba(255,255,255,.42)'); s.addColorStop(.4, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(45,20,60,.26)'); g.fillStyle = s; g.fillRect(X0 - sp.W * u, Y0 - sp.H * u, sp.W * 2 * u, sp.H * 2 * u); g.restore();
    g.strokeStyle = edgeInk; g.lineWidth = .045 * u; g.stroke(rim);
    if (it.shape === 'butterfly') { for (const side of sides) { g.strokeStyle = edgeInk; g.lineWidth = .07 * u; g.beginPath(); g.moveTo(...P([0, .4])); g.quadraticCurveTo(...P([side * .1, .85]), ...P([side * .34, 1])); g.stroke(); g.fillStyle = trim; g.beginPath(); g.arc(...P([side * .34, 1]), .09 * u, 0, TAU); g.fill(); } g.fillStyle = trim; g.beginPath(); g.ellipse(...P([0, .02]), .13 * u, .5 * u, 0, 0, TAU); g.fill(); g.strokeStyle = edgeInk; g.lineWidth = .045 * u; g.stroke(); grow(...P([0, 1.1])); }
    for (const side of sides) {
      const [x, y] = at(side).corner;
      if (b.deco === 'gems') for (const { p, o } of sp.brow(6, -.7, 1.5)) { const [a, c] = P([side * (p[0] + o[0]) / 2, (p[1] + o[1]) / 2]), r = .095 * z; g.fillStyle = trim; g.beginPath(); g.arc(a, c, r, 0, TAU); g.fill(); g.strokeStyle = dark(trim, .25); g.lineWidth = .025 * z; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a - r * .3, c - r * .35, r * .36, 0, TAU); g.fill(); grow(a, c, r); }
      if (!['heart', 'star', 'flower', 'bow'].includes(b.deco)) continue;
      g.save(); g.translate(x, y); g.rotate(side * .2); g.scale(z, z);
      if (b.deco === 'heart') { g.scale(.3, .3); skinAt('M0,1 C-1.6,-.1 -.95,-1.2 0,-.45 C.95,-1.2 1.6,-.1 0,1 Z'); }
      if (b.deco === 'star') { g.scale(.36, .36); skinAt(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .5 : 1, a = i * PI / 5; return `${i ? 'L' : 'M'}${r * sin(a)},${-r * cos(a)}`; }).join('') + 'Z'); }
      if (b.deco === 'flower') { g.fillStyle = trim; g.strokeStyle = dark(trim, .25); g.lineWidth = .03; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(.19 * sin(i * TAU / 5), -.19 * cos(i * TAU / 5), .14, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = trim === '#f5d568' ? '#ffffff' : '#ffd95e'; g.beginPath(); g.arc(0, 0, .11, 0, TAU); g.fill(); }
      if (b.deco === 'bow') { g.scale(.42, .42); skinAt('M0,0 C-.4,-.8 -1.1,-.75 -1.05,0 C-1.1,.75 -.4,.6 0,0 C.4,-.8 1.1,-.75 1.05,0 C1.1,.75 .4,.6 0,0 Z'); g.beginPath(); g.arc(0, 0, .26, 0, TAU); g.fillStyle = dark(trim, .12); g.fill(); }
      g.restore(); grow(x, y, .42 * z);
    }
    function skinAt(d) { const p = new Path2D(d); g.fillStyle = trim; g.fill(p); g.strokeStyle = dark(trim, .3); g.lineWidth = .1; g.stroke(p); }
    g.restore(); grow(X0 - sp.W * u, Y0 - sp.H * u); grow(X0 + sp.W * u, Y0 + sp.H * u); return box;
  }
  function wear(g, it, geo) { const [a, b] = geo.eyes, u = geo.iris + 8; return draw(g, it, { x: (a[0] + b[0]) / 2, y: geo.eyeY, u, eye: (b[0] - a[0]) / 2 / u }); }
  // Met `scale` staat elke bril even dichtbij, zodat je ziet hoe groot hij is.
  function icon(canvas, it, scale) {
    const c = document.createElement('canvas'), S = 640; c.width = c.height = S; const [x0, y0, x1, y1] = draw(c.getContext('2d'), it, { x: S / 2, y: S / 2, u: 70, eye: EYE });
    const size = scale ? 70 * 6.9 : max(x1 - x0, y1 - y0) * 1.06, g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height); g.imageSmoothingQuality = 'high';
    g.drawImage(c, (x0 + x1) / 2 - size / 2, (y0 + y1) / 2 - size / 2, size, size, 0, 0, canvas.width, canvas.height);
  }
  return { N, EYE, spec, glass, fabric, wear, icon };
})();
