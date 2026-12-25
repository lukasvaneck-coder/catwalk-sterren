/* Zelfgemaakte mutsen en sjaals: de steken, de patronen en de 2D-tekening.
   KnitArt.stitchColour -> welke kleur elke steek heeft (ook voor het 3D-model in js/dressing-knit.js)
   KnitArt.hat / scarf  -> de illustratie op het poppetje, geeft het kader [x0, y0, x1, y1] terug
   KnitArt.icon         -> los in een vakje: kledingkast en atelier */
const KnitArt = (() => {
  const { sin, cos, abs, min, max, sqrt, PI } = Math, TAU = PI * 2, sides = [-1, 1];
  const light = (c, t) => Avatar.light(c, t), dark = (c, t) => Avatar.dark(c, t);

  /* ---------- gebreide patronen ---------- */
  const MOTIF = {
    hearts: ['.##.##..', '#######.', '#######.', '.#####..', '..###...', '...#....', '........', '........'],
    snow: ['#..#..#.', '.#.#.#..', '..###...', '#######.', '..###...', '.#.#.#..', '#..#..#.', '........'],
    stars: ['...#....', '...#....', '#######.', '.#####..', '..###...', '.##.##..', '.#...#..', '........'],
    flowers: ['..##....', '..##....', '##..##..', '##..##..', '..##....', '..##....', '........', '........'],
    dots: ['........', '.##.....', '.##.....', '........', '........', '.....##.', '.....##.', '........'],
  };
  const RAINBOW = ['#ef6f9b', '#f5a34f', '#f2d14c', '#6cc58c', '#5ba7e0', '#9a78d8'];
  const mixed = (a, b) => '#' + [1, 3, 5].map(i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
  const mod = (x, n) => ((x % n) + n) % n;
  // x telt steken, y telt rijen; elk patroon herhaalt zich.
  function stitchColour(pattern, a, b, x, y) {
    if (pattern === 'stripes') return mod(y, 12) < 6 ? a : b;
    if (pattern === 'pinstripe') return mod(y, 6) < 2 ? b : a;
    if (pattern === 'rainbow') return RAINBOW[mod(Math.floor(y / 4), 6)];
    if (pattern === 'checks') { const n = (mod(x, 8) < 4) + (mod(y, 8) < 4); return n === 2 ? b : n ? mixed(a, b) : a; }
    return MOTIF[pattern]?.[mod(y, 10)]?.[mod(x + (mod(Math.floor(y / 10), 2) ? 5 : 0), 10)] === '#' ? b : a;
  }

  /* ---------- penselen ---------- */
  const rnd = i => { const x = sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const path = d => new Path2D(d);
  const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
  const ball = (g, x, y, r, c, ry = r) => Avatar.blob(g, x, y, r, ry, c);
  /* Een lap breiwerk in een vorm. bow = hoe bol de rijen lopen, fold = waar de ribbels bovenin samenkomen. */
  function knit(g, shape, [x0, y0, x1, y1], c, { pattern = 'plain', stitch = 'plain', size = 4.4, bow = 0, fold = 1, dim = .3, along = false } = {}) {
    const [a, b] = c, cx = (x0 + x1) / 2, half = (x1 - x0) / 2, sag = x => bow * (1 - ((x - cx) / half) ** 2);
    g.save(); g.clip(shape); g.fillStyle = a; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    const cols = Math.ceil(half / size) + 1, rows = Math.ceil((y1 - y0 + abs(bow)) / size) + 1; g.lineCap = 'round';
    for (let r = -1; r < rows; r++) for (let q = -cols; q < cols; q++) {
      const x = cx + q * size, y = y0 - max(0, bow) + r * size + sag(x + size / 2), tone = stitchColour(pattern, a, b, q + 40, r);
      if (tone !== a) { g.fillStyle = tone; g.fillRect(x, y, size + .4, size + .4); }
      g.strokeStyle = dark(tone, .17); g.lineWidth = size * .2;
      g.beginPath(); g.moveTo(x + .3, y); g.lineTo(x + size / 2, y + size * .85); g.lineTo(x + size - .3, y); g.stroke();
    }
    const lane = (x, t) => [cx + (x - cx) * (1 - (1 - fold) * (1 - t) ** 1.4), y0 + (y1 - y0) * t + sag(x) * t];
    if (stitch === 'rib') for (let x = cx - Math.ceil(half / 8) * 8; x <= x1 + 8; x += 8) {
      const way = [0, .25, .5, .75, 1].map(t => lane(x, t)); line(g, 'rgba(30,15,50,.2)', 2.6, way); line(g, 'rgba(255,255,255,.2)', 1.8, way.map(([X, Y]) => [X + 3.6, Y]));
    }
    // In een rol om je nek loopt de vlecht met de sjaal mee.
    if (stitch === 'cable' && along) for (let x = x0, i = 0; x < x1 + 6; x += 7.5, i++) for (const row of [.3, .68]) {
      g.save(); g.translate(x, y0 + (y1 - y0) * row + sag(x) * .7 + (i % 2 ? 1.5 : -1.5)); g.rotate(i % 2 ? .6 : -.6); g.beginPath(); g.ellipse(0, 0, 6.6, 3.5, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); g.strokeStyle = 'rgba(60,30,75,.24)'; g.lineWidth = 1; g.stroke(); g.restore();
    }
    else if (stitch === 'cable') for (let x = cx - Math.ceil(half / 17) * 17; x <= x1 + 17; x += 17) {
      line(g, 'rgba(30,15,50,.22)', 1.6, [0, .3, .6, 1].map(t => lane(x + 8.5, t)));
      for (let y = y0 - 4, i = 0; y < y1 + 6; y += 6.4, i++) {
        const [X, Y] = lane(x, (y - y0) / (y1 - y0)); g.save(); g.translate(X + (i % 2 ? 1.6 : -1.6), Y); g.rotate(i % 2 ? .75 : -.75);
        g.beginPath(); g.ellipse(0, 0, 6.2, 3.3, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.strokeStyle = 'rgba(30,15,50,.3)'; g.lineWidth = 1.1; g.stroke(); g.restore();
      }
    }
    if (stitch === 'bobble') for (let y = y0 + 3, i = 0; y < y1 + 4; y += 9, i++) for (let x = cx - Math.ceil(half / 11) * 11 + (i % 2) * 5.5; x < x1 + 6; x += 11) {
      const Y = y + sag(x), tone = stitchColour(pattern, a, b, Math.round((x - cx) / size) + 40, Math.round((y - y0) / size)); g.fillStyle = 'rgba(30,15,50,.25)'; g.beginPath(); g.arc(x + .6, Y + 1.2, 4, 0, TAU); g.fill(); ball(g, x, Y, 3.6, tone);
    }
    const s = g.createRadialGradient(cx - half * .35, y0 + (y1 - y0) * .3, 2, cx, (y0 + y1) / 2, max(half, (y1 - y0) / 2) * 1.35);
    s.addColorStop(0, 'rgba(255,255,255,.26)'); s.addColorStop(.45, 'rgba(255,255,255,0)'); s.addColorStop(1, `rgba(45,20,60,${dim})`); g.fillStyle = s; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); g.restore();
    g.save(); g.strokeStyle = dark(a, .38); g.globalAlpha = .55; g.lineWidth = 1.1; g.stroke(shape); g.restore();
  }
  // Pluis: korte haartjes rond een punt, van achter naar voren.
  const tuft = (g, x, y, r, c, i) => { const a = rnd(i) * TAU; g.strokeStyle = [dark(c, .13), c, light(c, .3)][i % 3]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * r * .5, y + sin(a) * r * .5, x + cos(a + .4) * r, y + sin(a + .4) * r + 1); g.stroke(); };
  function pompom(g, x, y, r, c) {
    g.lineCap = 'round'; ball(g, x, y, r * .86, c);
    for (let i = 0; i < r * 9; i++) { const q = sqrt(rnd(i + .3)) * r * .86, a = i * 2.4; g.strokeStyle = [dark(c, .16), c, light(c, .32)][i % 3]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + cos(a) * q * .8, y + sin(a) * q * .8); g.lineTo(x + cos(a) * (q + r * .24), y + sin(a) * (q + r * .24)); g.stroke(); }
  }
  function fluff(g, points, r, c) { g.lineCap = 'round'; for (const [x, y] of points) ball(g, x, y, r * .8, c); points.forEach(([x, y], k) => { for (let i = 0; i < 15; i++) { const a = rnd(k * 31 + i) * TAU, q = sqrt(rnd(k * 17 + i * 3)) * r * .8; tuft(g, x + cos(a) * q, y + sin(a) * q, r * .42, c, k * 15 + i); } }); }
  function tassel(g, x, y, long, c, w = 4) { ball(g, x, y, w * .8, c); for (let i = -3; i <= 3; i++) line(g, i % 2 ? dark(c, .16) : c, 1.7, [[x + i * w * .16, y + 2], [x + i * w * .33, y + long]]); line(g, light(c, .35), 1.6, [[x - w * .6, y + 4], [x + w * .6, y + 4]]); }
  function heart(g, x, y, s, c) { const p = path(`M${x},${y + s} C${x - s * 1.7},${y - s * .2} ${x - s * .8},${y - s * 1.3} ${x},${y - s * .35} C${x + s * .8},${y - s * 1.3} ${x + s * 1.7},${y - s * .2} ${x},${y + s} Z`); g.fillStyle = c; g.fill(p); g.strokeStyle = dark(c, .3); g.lineWidth = 1; g.stroke(p); ball(g, x - s * .4, y - s * .35, s * .22, light(c, .5)); }
  function star(g, x, y, r, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .52 : r; g.lineTo(x + q * sin(a), y - q * cos(a)); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = dark(c, .3); g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); }
  function badge(g, kind, x, y, c) {
    if (kind === 'heart') heart(g, x, y, 8, c); if (kind === 'star') star(g, x, y, 10, c);
    if (kind === 'flower') { for (let i = 0; i < 6; i++) ball(g, x + sin(i * TAU / 6) * 6, y - cos(i * TAU / 6) * 6, 4.6, c); ball(g, x, y, 3.8, '#ffd23f'); }
    if (kind === 'button') { ball(g, x, y, 8, c); g.fillStyle = dark(c, .45); for (const a of sides) for (const b of sides) { g.beginPath(); g.arc(x + a * 2.3, y + b * 2.3, 1.2, 0, TAU); g.fill(); } }
  }
  function ears(g, kind, spots, c, inner) {
    sides.forEach((s, i) => { const [x, y] = spots[i]; g.save(); g.translate(x, y); g.rotate(s * (kind === 'bunny' ? .16 : .42));
      const draw = (k, tone) => { const p = path(kind === 'bear' ? `M${-17 * k},4 C${-21 * k},${-27 * k} ${21 * k},${-27 * k} ${17 * k},4 Z` : kind === 'cat' ? `M${-18 * k},4 Q${-7 * k},${-19 * k} 0,${-35 * k} Q${7 * k},${-19 * k} ${18 * k},4 Z` : `M${-9 * k},4 C${-19 * k},${-32 * k} ${-11 * k},${-69 * k} 0,${-69 * k} C${11 * k},${-69 * k} ${19 * k},${-32 * k} ${9 * k},4 Z`), h = (kind === 'bear' ? 21 : kind === 'cat' ? 35 : 69) * k; knit(g, p, [-19 * k, -h, 19 * k, 4], [tone, tone], { size: 3.6, dim: .22 }); };
      draw(1, c); g.translate(0, 1); draw(.58, inner); g.restore(); });
  }

  /* ================= mutsen: (0,0) ligt midden tussen de ogen ================= */
  const dome = (w, top, hem, sq = .62) => `M${-w},${hem} C${-w - 2},${hem + (top - hem) * sq} ${-w * .62},${top} 0,${top} C${w * .62},${top} ${w + 2},${hem + (top - hem) * sq} ${w},${hem} Q0,${hem - 11} ${-w},${hem} Z`;
  // Een omslag volgt de ronding van het hoofd.
  const band = (w, y, h, up = 11) => path(`M${-w},${y} Q0,${y - up} ${w},${y} Q${w + 4},${y + h * .5} ${w - 1},${y + h} Q0,${y + h - up} ${-w + 1},${y + h} Q${-w - 4},${y + h * .5} ${-w},${y} Z`);
  function hat(g, it, geo) {
    g.save(); g.translate((geo.eyes[0][0] + geo.eyes[1][0]) / 2, geo.eyeY); g.lineCap = 'round';
    const k = it.knit, [a, b] = it.c, c = k.trim, two = [a, b], main = { pattern: it.pattern, stitch: k.stitch }, rib = { stitch: 'rib', dim: .2 }; let box = [-82, -112, 82, -28];
    const grow = (...q) => { box = [min(box[0], q[0]), min(box[1], q[1]), max(box[2], q[2]), max(box[3], q[3])]; };
    // Bovenop: oren achter de muts, een pompon of kwastje ervoor.
    const behind = (y, x = 47) => { if (['bear', 'cat', 'bunny'].includes(k.top)) { ears(g, k.top, k.top === 'bunny' ? [[-27, y - 9], [27, y - 9]] : [[-x, y + 5], [x, y + 5]], a, c); grow(-x - 22, y - (k.top === 'bunny' ? 78 : 34), x + 22, y); } };
    const above = (x, y, r = 17) => {
      if (k.top === 'pompom') { pompom(g, x, y - r * .45, r, c); grow(x - r * 1.2, y - r * 1.7, x + r * 1.2, y); }
      if (k.top === 'two') for (const s of sides) { pompom(g, s * 52, -90, 14, c); grow(-72, -108, 72, -80); }
      if (k.top === 'tassel') { line(g, c, 2.4, [[x, y], [x + 16, y + 2], [x + 27, y + 12]]); tassel(g, x + 28, y + 15, 20, c, 6); grow(x, y - 4, x + 40, y + 38); }
    };
    if (it.shape === 'classic') { behind(-94); knit(g, path(dome(75, -112, -48)), [-78, -114, 78, -44], two, { ...main, bow: 12, fold: .25 }); above(0, -110); knit(g, band(78, -54, 23), [-82, -66, 82, -30], [a, a], { ...rib, bow: 11 }); badge(g, k.badge, 38, -47, c); }
    if (it.shape === 'slouch') { const p = path('M-76,-50 C-88,-96 -50,-124 6,-126 C70,-128 112,-100 104,-66 C100,-48 84,-46 76,-50 Q0,-61 -76,-50 Z'); behind(-104, 44); knit(g, p, [-84, -128, 108, -46], two, { ...main, bow: 12, fold: .45 }); for (const q of [[[62, -58], [78, -76], [84, -98]], [[44, -60], [58, -84], [56, -108]], [[-62, -60], [-66, -80], [-54, -100]]]) line(g, 'rgba(45,20,60,.2)', 3, q); above(k.top === 'tassel' ? 70 : 92, k.top === 'tassel' ? -106 : -84, 16); knit(g, band(78, -53, 18), [-82, -64, 82, -34], [a, a], { ...rib, bow: 11 }); badge(g, k.badge, 40, -49, c); grow(-86, -128, 108, -34); }
    if (it.shape === 'fisher') { behind(-90); knit(g, path(dome(73, -106, -60)), [-76, -108, 76, -56], two, { ...main, bow: 12, fold: .25 }); above(0, -104); knit(g, band(77, -68, 22), [-81, -80, 81, -46], [a, a], { ...rib, bow: 11 }); badge(g, k.badge, 38, -61, c); grow(-81, -108, 81, -46); }
    if (it.shape === 'flaps') {
      behind(-96); const p = path('M0,-114 C56,-114 80,-86 80,-46 C82,-14 86,12 78,34 Q70,44 62,34 C54,10 58,-22 46,-48 Q0,-60 -46,-48 C-58,-22 -54,10 -62,34 Q-70,44 -78,34 C-86,12 -82,-14 -80,-46 C-80,-86 -56,-114 0,-114 Z');
      for (const s of sides) { line(g, c, 2.6, [[s * 70, 38], [s * 73, 54], [s * 69, 70]]); if (['pompom', 'two'].includes(k.top)) pompom(g, s * 69, 76, 8.5, c); else tassel(g, s * 69, 72, 17, c, 5); }
      knit(g, p, [-84, -116, 84, 42], two, { ...main, bow: 12, fold: .7 }); g.save(); g.strokeStyle = c; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(path('M-78,34 Q-70,44 -62,34 C-54,10 -58,-22 -46,-48 Q0,-60 46,-48 C58,-22 54,10 62,34 Q70,44 78,34')); g.restore();
      above(0, -112); badge(g, k.badge, 36, -68, c); grow(-86, -116, 86, 92);
    }
    if (it.shape === 'fur') {
      behind(-94); knit(g, path(dome(75, -112, -56)), [-78, -114, 78, -50], two, { ...main, bow: 12, fold: .25 }); above(0, -110);
      for (const s of sides) fluff(g, Array.from({ length: 12 }, (_, i) => [s * (76 - (i % 2) * 10 - (i > 8 ? 4 : 0)), -48 + i * 6.4]), 11, c);
      fluff(g, Array.from({ length: 26 }, (_, i) => { const x = -66 + (i % 13) * 11; return [x, -70 + Math.floor(i / 13) * 13 + (x / 66) ** 2 * 10]; }), 11, c); badge(g, k.badge, 0, -88, b); grow(-92, -114, 92, 34);
    }
    if (it.shape === 'gnome') { const p = path('M-76,-50 C-70,-92 -36,-122 -4,-152 C24,-176 70,-176 92,-150 C104,-134 108,-116 104,-102 C98,-104 94,-112 88,-122 C80,-138 60,-134 58,-116 C60,-90 74,-72 76,-50 Q0,-61 -76,-50 Z'); behind(-88, 58); knit(g, p, [-78, -174, 108, -46], two, { ...main, bow: 12, fold: .6 }); for (const q of [[[-34, -112], [-8, -114], [14, -124]], [[10, -146], [34, -142], [48, -132]]]) line(g, 'rgba(45,20,60,.18)', 3, q); above(104, -98, 14); knit(g, band(78, -54, 20), [-82, -66, 82, -32], [c, c], { ...rib, bow: 11 }); badge(g, k.badge, 38, -48, b); grow(-82, -172, 124, -34); }
    if (it.shape === 'crochet') {
      behind(-92); knit(g, path(dome(74, -110, -54)), [-77, -112, 77, -48], two, { ...main, bow: 12, fold: .3 }); above(0, -108);
      const rim = path('M-74,-60 Q0,-74 74,-60 C92,-52 106,-42 110,-34 Q96,-26 84,-33 Q70,-25 56,-36 Q42,-31 28,-41 Q14,-36 0,-43 Q-14,-36 -28,-41 Q-42,-31 -56,-36 Q-70,-25 -84,-33 Q-96,-26 -110,-34 C-106,-42 -92,-52 -74,-60 Z'); knit(g, rim, [-112, -74, 112, -24], two, { ...main, bow: 14, size: 4.8 });
      line(g, c, 5, Array.from({ length: 21 }, (_, i) => { const x = -75 + i * 7.5; return [x, -70 + (x / 75) ** 2 * 11]; })); for (let i = 0; i < 25; i++) { const x = -108 + i * 9; ball(g, x, -36 + (x / 108) ** 2 * 4 + (i % 3 ? 2 : -1), 3.1, c); } badge(g, k.badge, 40, -68, b); grow(-114, -112, 114, -22);
    }
    if (it.shape === 'hood') {
      behind(-98, 58);
      // Eén kap om het hele hoofd: het gat voor het gezicht blijft open, de rest is breiwerk.
      const hole = FACE(), p = path('M0,-116 C66,-116 98,-66 96,2 C95,40 78,64 54,74 L-54,74 C-78,64 -95,40 -96,2 C-98,-66 -66,-116 0,-116 Z'); g.save(); g.clip(AROUND()); knit(g, p, [-98, -118, 98, 76], two, { ...main, bow: 14, fold: .55 }); g.restore();
      g.save(); g.lineWidth = 17; g.strokeStyle = dark(c, .28); g.stroke(hole); g.lineWidth = 14.5; g.strokeStyle = c; g.stroke(hole); for (let i = 0; i < 72; i++) { const t = i / 72 * TAU, x = 69 * sin(t), y = -6 - 60 * cos(t); line(g, 'rgba(30,15,50,.2)', 1.4, [[x - 6.4 * sin(t), y + 6.4 * cos(t)], [x + 6.4 * sin(t), y - 6.4 * cos(t)]]); } g.restore();
      knit(g, path('M-52,62 Q0,80 52,62 Q60,72 54,88 Q0,106 -54,88 Q-60,72 -52,62 Z'), [-60, 60, 60, 106], [a, a], { ...rib, bow: -10 }); above(0, -114); badge(g, k.badge, 52, -78, b); grow(-98, -118, 98, 100);
    }
    const o = [(geo.eyes[0][0] + geo.eyes[1][0]) / 2, geo.eyeY]; g.restore(); return [box[0] + o[0], box[1] + o[1], box[2] + o[0], box[3] + o[1]];
  }
  const FACE = () => { const p = new Path2D(); p.ellipse(0, -6, 69, 60, 0, 0, TAU); return p; };
  const AROUND = () => { const p = new Path2D(); p.rect(-400, -400, 800, 800); p.ellipse(0, -6, 69, 60, 0, 0, TAU, true); return p; };
  /* Haar onder een muts: wat boven de rand zit is weg, en in een kap verdwijnt alles behalve je pony.
     Geeft null als er niets te knippen valt. */
  function hairClip(it, geo) {
    if (!it?.knit) return null; const x = (geo.eyes[0][0] + geo.eyes[1][0]) / 2, y = geo.eyeY, p = new Path2D();
    if (it.shape === 'hood') { p.ellipse(x, y - 6, 69, 60, 0, 0, TAU); return p; }
    p.moveTo(0, 500); p.lineTo(0, y - 38); p.quadraticCurveTo(x - 100, y - 74, x - 72, y - 58); p.lineTo(x + 72, y - 58); p.quadraticCurveTo(x + 100, y - 74, 400, y - 38); p.lineTo(400, 500); p.closePath(); return p;
  }

  /* ================= sjaals: midden op x = 200, je kin zit op y = 180 ================= */
  const LOW = { short: 246, mid: 278, long: 326 };
  function scarf(g, it) {
    g.save(); g.translate(200, 0); g.lineCap = 'round';
    const k = it.knit, [a, b] = it.c, c = k.trim, two = [a, b], main = { pattern: it.pattern, stitch: k.stitch, size: 4 }, low = LOW[k.len] || LOW.mid; let box = [-52, 172, 52, 214];
    const grow = (...q) => { box = [min(box[0], q[0]), min(box[1], q[1]), max(box[2], q[2]), max(box[3], q[3])]; };
    const roll = (w, y, h, tilt = 0, o = main, tone = two) => knit(g, path(`M${-w},${y + tilt} Q${-w - 5},${y + h * .5 + tilt} ${-w + 4},${y + h * .8 + tilt} Q0,${y + h * 1.35} ${w - 4},${y + h * .8 - tilt} Q${w + 5},${y + h * .5 - tilt} ${w},${y - tilt} Q0,${y + h * .42} ${-w},${y + tilt} Z`), [-w - 5, y - abs(tilt) - 2, w + 5, y + h * 1.25 + abs(tilt)], tone, { ...o, bow: -h * .4, along: true });
    const finish = (x, y, w, slant = 0) => {
      if (k.ends === 'fringe') { for (let i = 0; i <= 8; i++) line(g, i % 2 ? dark(c, .14) : c, 1.9, [[x - w / 2 + 1.5 + i * (w - 3) / 8, y - 2], [x - w / 2 + 1 + i * (w - 2) / 8 + slant, y + 12]]); grow(x - w / 2, y, x + w / 2, y + 14); }
      if (k.ends === 'pompom') for (const s of sides) { pompom(g, x + s * w * .27, y + 5, 7.5, c); grow(x - w * .7, y, x + w * .7, y + 15); }
      if (k.ends === 'tassel') for (const s of [-1, 0, 1]) { tassel(g, x + s * w * .36, y + 2, 13, c, 3.6); grow(x - w * .6, y, x + w * .6, y + 17); }
      if (k.ends === 'heart') heart(g, x, y - 13, 7, c);
    };
    const end = (x, top, bottom, w = 25, lean = 0, tone = two) => { knit(g, path(`M${x - w / 2},${top} L${x + w / 2},${top} L${x + w / 2 + lean + 1},${bottom} Q${x + lean},${bottom + 2} ${x - w / 2 + lean - 1},${bottom} Z`), [x - w / 2 - abs(lean) - 1, top, x + w / 2 + abs(lean) + 1, bottom + 2], tone, main); finish(x + lean, bottom, w); grow(x - w / 2 - abs(lean), top, x + w / 2 + abs(lean), bottom + 2); };
    if (it.shape === 'wrap') { end(-7, 196, low - 20, 25, -8); end(15, 198, low, 25, 5); roll(45, 187, 20, -1); roll(39, 177, 17, 1.5); }
    if (it.shape === 'drape') {
      for (const s of sides) { const x = s * 27, y = s > 0 ? low : low - 9; knit(g, path(`M${s * 20},176 Q${s * 40},180 ${s * 44},196 L${s * 41},${y} Q${x},${y + 2} ${s * 15},${y} L${s * 15},214 Q${s * 13},196 ${s * 20},176 Z`), s > 0 ? [13, 176, 46, y + 2] : [-46, 176, -13, y + 2], two, main); finish(s * 28, y, 26); } grow(-46, 176, 46, low + 2);
    }
    if (it.shape === 'loop') { end(-11, 206, low - 9, 24, -7); end(12, 206, low, 24, 6); roll(45, 180, 23); knit(g, path('M-19,199 Q0,192 19,199 Q24,210 19,220 Q0,228 -19,220 Q-24,210 -19,199 Z'), [-24, 194, 24, 226], two, { ...main, bow: 5 }); }
    if (it.shape === 'snood') { roll(54, 187, 27, -1.5); roll(45, 174, 22, 2); if (k.ends === 'heart') heart(g, 27, 208, 8, c); if (k.ends === 'pompom') { line(g, c, 2.2, [[20, 208], [18, 230]]); line(g, c, 2.2, [[20, 208], [32, 222]]); pompom(g, 18, 236, 8, c); pompom(g, 34, 227, 8, c); grow(8, 216, 44, 246); } grow(-60, 172, 60, 222); }
    if (it.shape === 'shawl') {
      const edge = i => { const t = i / 16, x = -78 + t * 156; return [x, 238 + 46 * (1 - abs(x) / 78) ** .9]; }, p = path('M-34,180 Q0,198 34,180 C56,190 78,210 80,238 Q40,264 0,286 Q-40,264 -80,238 C-78,210 -56,190 -34,180 Z');
      if (k.ends === 'fringe') for (let i = 0; i <= 38; i++) { const [x, y] = edge(i * 16 / 38); line(g, i % 2 ? dark(c, .14) : c, 1.9, [[x, y - 3], [x * 1.01, y + 11]]); }
      knit(g, p, [-82, 180, 82, 288], two, { ...main, bow: -16 }); for (const q of [[[-14, 200], [-24, 226], [-26, 254]], [[16, 200], [28, 224], [32, 250]], [[-40, 196], [-52, 214], [-58, 236]], [[42, 196], [54, 214], [60, 234]]]) line(g, 'rgba(45,20,60,.15)', 3, q);
      line(g, c, 2.6, Array.from({ length: 17 }, (_, i) => edge(i))); for (let i = 1; i < 16; i += 2) { const [x, y] = edge(i); if (k.ends === 'pompom') pompom(g, x, y + 5, 5.5, c); if (k.ends === 'tassel') tassel(g, x, y + 2, 11, c, 3.4); }
      roll(36, 175, 15, 0, { stitch: 'rib' }, [a, a]); if (k.ends === 'heart') heart(g, 0, 208, 8, c); grow(-84, 174, 84, 300);
    }
    if (it.shape === 'silk') {
      const cloth = (d, q) => { const p = path(d); g.save(); g.clip(p); g.translate(q[0], q[1]); g.scale(.6, .6); Avatar.paintDesign(g, { c: two, pattern: it.pattern === 'plain' ? null : it.pattern }, (q[2] - q[0]) / .6, (q[3] - q[1]) / .6, 0, 0); g.restore(); const s = g.createLinearGradient(q[0], q[1], q[2], q[3]); s.addColorStop(0, 'rgba(255,255,255,.35)'); s.addColorStop(.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(45,20,60,.28)'); g.fillStyle = s; g.fill(p); g.strokeStyle = dark(a, .35); g.lineWidth = 1; g.stroke(p); };
      cloth('M-35,180 Q-38,190 -31,195 Q0,212 31,195 Q38,190 35,180 Q0,194 -35,180 Z', [-37, 180, 37, 206]); cloth('M18,200 Q8,222 6,242 L22,236 Q24,218 24,200 Z', [6, 200, 24, 242]); cloth('M21,200 Q34,214 38,234 L52,226 Q44,206 27,198 Z', [21, 198, 52, 234]);
      cloth('M22,198 C8,182 -8,182 -8,196 C-8,212 8,212 22,200 Z', [-8, 184, 22, 211]); cloth('M22,198 C34,180 54,178 54,193 C54,210 36,212 22,200 Z', [22, 181, 54, 211]); ball(g, 22, 199, 6, dark(a, .08), 7); grow(-38, 178, 56, 243);
    }
    if (it.shape === 'collar') {
      const c2 = it.pattern === 'plain' ? dark(a, .08) : it.pattern === 'rainbow' ? null : b, ring = Array.from({ length: 24 }, (_, i) => { const t = (i % 12) / 11 * 2 - 1; return [t * 47, 184 + (1 - t * t) * 13 + (i > 11 ? 11 : 0)]; });
      ring.forEach((p, i) => fluff(g, [p], 11, c2 === null ? RAINBOW[i % 6] : i % 4 === 3 ? c2 : a));
      if (k.ends === 'heart') heart(g, 0, 212, 9, c); else { if (k.ends === 'pompom') for (const s of sides) { line(g, c, 2.2, [[0, 210], [s * 9, 226], [s * 11, 238]]); pompom(g, s * 11, 243, 8, c); grow(-20, 210, 20, 252); } for (const s of sides) { const p = path(`M0,210 C${s * 8},200 ${s * 22},198 ${s * 22},210 C${s * 22},222 ${s * 8},220 0,210 Z`); g.fillStyle = c; g.fill(p); g.strokeStyle = dark(c, .3); g.lineWidth = 1; g.stroke(p); } ball(g, 0, 210, 4.5, c); } grow(-60, 172, 60, 224);
    }
    if (it.shape === 'fox') {
      const y = min(low, 278) - 18; knit(g, path(`M-22,200 L-2,200 C8,222 6,${y - 14} -8,${y} C-24,${y - 12} -30,224 -22,200 Z`), [-30, 200, 8, y], two, main); g.save(); g.clip(path(`M-40,${y - 17} Q-10,${y - 27} 20,${y - 17} L20,${y + 4} L-40,${y + 4} Z`)); fluff(g, [[-12, y - 14], [-5, y - 12], [-8, y - 7]], 7, c); g.restore();
      roll(47, 179, 25); g.save(); g.translate(20, 207); g.rotate(-.08);
      for (const s of sides) { knit(g, path(`M${s * 5},-11 L${s * 19},-27 L${s * 21},-5 Z`), s > 0 ? [5, -27, 21, -5] : [-21, -27, -5, -5], [a, a], { size: 3.4 }); g.fillStyle = b; g.beginPath(); g.moveTo(s * 11, -12); g.lineTo(s * 17.5, -21); g.lineTo(s * 18, -9); g.fill(); }
      knit(g, path('M-23,-5 C-20,-19 20,-19 23,-5 C22,6 8,17 0,18 C-8,17 -22,6 -23,-5 Z'), [-23, -17, 23, 18], [a, a], { size: 3.6 }); for (const s of sides) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 17); g.quadraticCurveTo(s * 13, 13, s * 21, 1); g.quadraticCurveTo(s * 10, -1, 0, 8); g.fill(); line(g, '#2c2430', 1.7, [[s * 6, -2], [s * 9, -4.4], [s * 12, -2]]); } ball(g, 0, 15.5, 3.4, '#2c2430', 2.8); g.restore(); grow(-54, 176, 54, y + 6);
    }
    g.restore(); return [box[0] + 200, box[1], box[2] + 200, box[3]];
  }

  /* ---------- los in een vakje, scherp op elk formaat ---------- */
  const HEAD = { eyes: [[160, 200], [240, 200]], eyeY: 200 };
  const draw = (g, it) => it.cat === 'hat' ? hat(g, it, HEAD) : scarf(g, it);
  function icon(canvas, it) {
    const s = 2, c = document.createElement('canvas'); c.width = c.height = 400 * s; const o = c.getContext('2d'); o.scale(s, s);
    // Los zie je ook het stuk dat anders achter je nek zit.
    if (it.shape === 'drape') { knit(o, path('M156,190 Q160,166 200,164 Q240,166 244,190 L222,190 Q218,178 200,177 Q182,178 178,190 Z'), [156, 164, 244, 190], it.c.map(c => dark(c, .22)), { pattern: it.pattern, stitch: it.knit.stitch, size: 4 }); }
    const [x0, y0, x1, y1] = draw(o, it), size = max(x1 - x0, y1 - y0) * 1.08, g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(c, ((x0 + x1) / 2 - size / 2) * s, ((y0 + y1) / 2 - size / 2) * s, size * s, size * s, 0, 0, canvas.width, canvas.height);
  }
  return { stitchColour, hat, scarf, hairClip, icon };
})();
