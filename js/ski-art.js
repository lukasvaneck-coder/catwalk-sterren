/* Skispullen in 2D: skibroek, skipak, skischoenen, helmen en ski's voor de kledingkast en het atelier.
   Avatar geeft zijn kwasten mee en krijgt de tekeningen terug; de 3D-modellen staan in dressing-ski.js. */
const SkiArt = (() => {
  function install(H) {
    const { fab, blob, clayFill, rrect, ellipse, light, dark, TOP, starPath, heartPath, designOf, paintStickers, drawLayer, patterned, isRainbow, FEET } = H;
    const c0 = it => isRainbow(it.c[0]) ? '#c47bff' : it.c[0], c1 = it => it.c[1] || '#ffffff', grip = '#3a3548', steel = '#dfe4ee';
    const mirror = (ctx, draw) => [-1, 1].forEach(s => { ctx.save(); ctx.translate(200, 0); ctx.scale(s, 1); draw(s); ctx.restore(); });
    const line = (ctx, c, w, pts) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => p.length === 4 ? ctx.quadraticCurveTo(...p) : ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.stroke(); };

    /* ---------- broek, bretels en pak ---------- */
    function trousers(ctx, it) {
      ctx.beginPath(); ctx.moveTo(156, 238); ctx.lineTo(244, 238); ctx.quadraticCurveTo(253, 290, 254, 364); ctx.quadraticCurveTo(231, 372, 207, 365); ctx.lineTo(200, 288);
      ctx.lineTo(193, 365); ctx.quadraticCurveTo(169, 372, 146, 364); ctx.quadraticCurveTo(147, 290, 156, 238); ctx.closePath();
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.rect(144, 236, 112, 138); fab(ctx, { ...it, custom: 1 }, 144, 236, 256, 374);
      const g = ctx.createLinearGradient(146, 0, 254, 0); [[0, '#0000004d'], [.2, '#ffffff26'], [.44, '#0000003a'], [.5, '#00000052'], [.56, '#0000002a'], [.76, '#ffffff26'], [1, '#0000004d']].forEach(([p, c]) => g.addColorStop(p, c)); ctx.fillStyle = g; ctx.fillRect(144, 236, 112, 138);
      const two = c1(it);
      mirror(ctx, () => {
        // Zijstreep, kniestuk en een rits onderaan.
        ctx.beginPath(); ctx.moveTo(40, 238); ctx.quadraticCurveTo(47, 290, 48, 370); ctx.lineTo(58, 370); ctx.lineTo(56, 236); ctx.closePath(); clayFill(ctx, two, 40, 238, 58, 370);
        ctx.beginPath(); ctx.moveTo(14, 304); ctx.quadraticCurveTo(28, 296, 42, 304); ctx.lineTo(43, 324); ctx.quadraticCurveTo(28, 333, 13, 324); ctx.closePath(); clayFill(ctx, two, 13, 300, 43, 332);
        line(ctx, dark(two, .2), 1.2, [[16, 314], [28, 309, 41, 314]]); line(ctx, 'rgba(0,0,0,.18)', 2, [[8, 358], [28, 366, 47, 358]]); line(ctx, 'rgba(255,255,255,.35)', 1.4, [[17, 254], [30, 268]]);
      });
      ctx.restore();
    }
    function bib(ctx, it) {
      const two = c1(it);
      mirror(ctx, () => { ctx.beginPath(); ctx.moveTo(17, 206); ctx.quadraticCurveTo(24, 190, 27, 175); ctx.lineTo(35, 178); ctx.quadraticCurveTo(33, 194, 26, 208); ctx.closePath(); clayFill(ctx, two, 17, 175, 35, 208); });
      ctx.beginPath(); ctx.moveTo(173, 203); ctx.quadraticCurveTo(200, 210, 227, 203); ctx.quadraticCurveTo(229, 226, 243, 240); ctx.lineTo(157, 240); ctx.quadraticCurveTo(171, 226, 173, 203); ctx.closePath(); fab(ctx, { ...it, custom: 1 }, 157, 203, 243, 241);
      line(ctx, two, 2.5, [[173, 204], [200, 211, 227, 204]]); line(ctx, two, 2, [[200, 210], [200, 246]]); mirror(ctx, () => { rrect(ctx, 17, 203, 9, 8, 2); clayFill(ctx, steel, 17, 203, 26, 211); });
    }
    // Over het lijf van een skipak: schouderstuk of punten, kraag, rits en riem.
    function suit(ctx, it) {
      const two = c1(it), v = (y, w, c) => { ctx.beginPath(); ctx.moveTo(161, y - 9); ctx.lineTo(200, y + 9); ctx.lineTo(239, y - 9); ctx.lineTo(239, y - 9 + w); ctx.lineTo(200, y + 9 + w); ctx.lineTo(161, y - 9 + w); ctx.closePath(); clayFill(ctx, c, 161, y - 9, 239, y + 18); };
      if (it.shape === 'puffsuit') for (let y = 196; y < 238; y += 12) { line(ctx, 'rgba(0,0,0,.24)', 2, [[161, y], [200, y + 4, 239, y]]); line(ctx, 'rgba(255,255,255,.36)', 2, [[162, y + 3], [200, y + 7, 238, y + 3]]); }
      if (it.shape === 'retrosuit') { v(200, 6, two); v(209, 5, light(two, .45)); v(217, 6, two); }
      if (it.shape === 'skisuit') { ctx.beginPath(); ctx.moveTo(166, 182); ctx.quadraticCurveTo(200, 190, 234, 182); ctx.lineTo(240, 201); ctx.quadraticCurveTo(200, 213, 160, 201); ctx.closePath(); clayFill(ctx, two, 160, 182, 240, 210); }
      rrect(ctx, 178, 172, 44, 12, 6); clayFill(ctx, it.shape === 'puffsuit' ? c0(it) : two, 178, 172, 222, 184);
      line(ctx, light(two, .5), 3, [[200, 180], [200, 262]]); line(ctx, dark(two, .35), 1, [[200, 180], [200, 262]]); blob(ctx, 200, 188, 2.6, 4.4, steel);
      ctx.beginPath(); ctx.moveTo(156, 235); ctx.quadraticCurveTo(200, 243, 244, 235); ctx.lineTo(245, 244); ctx.quadraticCurveTo(200, 252, 155, 244); ctx.closePath(); clayFill(ctx, two, 155, 235, 245, 252); rrect(ctx, 192, 238, 16, 11, 3); clayFill(ctx, steel, 192, 238, 208, 249);
    }

    /* ---------- skischoenen ---------- */
    function boots(ctx, it) {
      const two = c1(it), tall = it.shape === 'raceboot' ? 334 : 342, path = s => { const x = v => 200 + s * v; ctx.moveTo(x(12), tall); ctx.lineTo(x(39), tall); ctx.lineTo(x(41), 362); ctx.quadraticCurveTo(x(56), 370, x(54), 387); ctx.lineTo(x(9), 387); ctx.closePath(); };
      ctx.save(); ctx.beginPath(); path(-1); path(1); ctx.clip(); ctx.beginPath(); ctx.rect(144, tall - 2, 112, 392 - tall); fab(ctx, { ...it, custom: 1 }, 144, tall - 2, 256, 390);
      mirror(ctx, () => { ctx.fillStyle = 'rgba(255,255,255,.35)'; ellipse(ctx, 18, 366, 3, 12, .1); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(8, 381, 50, 8); }); paintStickers(ctx, designOf(it)); ctx.restore();
      mirror(ctx, () => {
        rrect(ctx, 6, 385, 51, 8, 3); clayFill(ctx, two, 6, 385, 57, 393); rrect(ctx, 8, 391, 13, 4, 1); ctx.fillStyle = grip; ctx.fill(); rrect(ctx, 42, 391, 13, 4, 1); ctx.fill();
        for (const [y, a, b] of [[tall + 9, 11, 41], [tall + 19, 11, 42], [372, 13, 52]]) { line(ctx, two, 4, [[a, y], [(a + b) / 2, y + 4, b, y]]); rrect(ctx, b - 9, y - 3, 8, 6, 2); clayFill(ctx, steel, b - 9, y - 3, b - 1, y + 3); }
        if (it.shape === 'furskiboot') for (let i = 0; i < 7; i++) blob(ctx, 11 + i * 5, tall - 1 + (i % 2) * 2, 5.4, 5.2, i % 2 ? '#fffdf6' : light(two, .6));
        else { rrect(ctx, 11, tall - 5, 30, 8, 4); clayFill(ctx, dark(c0(it), .4), 11, tall - 5, 41, tall + 3); }
        if (it.shape === 'raceboot') { starPath(ctx, 29, 364, 6); ctx.fillStyle = two; ctx.fill(); }
      });
    }

    /* ---------- helmen ---------- */
    // De omtrek van de schaal; ook je haar blijft er netjes binnen (clip).
    const fit = g => ({ ...g, cx: (g.eyes[0][0] + g.eyes[1][0]) / 2, top: Math.min(g.top, g.eyeY - 78) });
    function shell(p, g) { const w = 67, top = g.top - 12, low = g.eyeY - 27; p.moveTo(g.cx - w - 6, low + 12); p.bezierCurveTo(g.cx - w - 10, top + 8, g.cx - w * .55, top, g.cx, top); p.bezierCurveTo(g.cx + w * .55, top, g.cx + w + 10, top + 8, g.cx + w + 6, low + 12); p.quadraticCurveTo(g.cx, low - 14, g.cx - w - 6, low + 12); }
    function clip(it, g) { if (!HELMETS.includes(it?.shape)) return null; const p = new Path2D(), low = g.eyeY - 20; shell(p, fit(g)); p.rect(0, low, 400, 400); return p; }
    function helmet(ctx, it, g) {
      g = fit(g);
      const two = c1(it), w = 67, top = g.top - 12, low = g.eyeY - 27, box = [g.cx - w - 13, top - 8, g.cx + w + 13, g.eyeY + 44], ear = s => g.cx + s * (w + 1);
      if (it.shape === 'cathelm') for (const s of [-1, 1]) for (const [k, c] of [[1, c0(it)], [.55, two]]) { ctx.save(); ctx.translate(g.cx + s * w * .62, top + 14); ctx.scale(s, 1); ctx.beginPath(); ctx.moveTo(-20 * k, 6); ctx.quadraticCurveTo(-2 * k, -32 * k, 14 * k, -34 * k); ctx.quadraticCurveTo(24 * k, -12 * k, 21 * k, 14); ctx.closePath(); clayFill(ctx, c, -20, -34, 20, 12); ctx.restore(); box[1] = top - 26; }
      if (it.shape === 'mohawkhelm') { for (let i = -3; i <= 3; i++) { const x = g.cx + i * 8, h = 30 - Math.abs(i) * 5; ctx.beginPath(); ctx.moveTo(x - 8, top + 10); ctx.quadraticCurveTo(x, top - h, x + i * 2.4, top - h); ctx.quadraticCurveTo(x + 5, top - h * .4, x + 8, top + 10); ctx.closePath(); clayFill(ctx, i % 2 ? two : light(two, .3), x - 8, top - h, x + 8, top + 8); } box[1] = top - 34; }
      // Schaal, met een rand die boven je wenkbrauwen blijft.
      ctx.beginPath(); shell(ctx, g); fab(ctx, it, g.cx - w - 8, top, g.cx + w + 8, low + 12); ctx.save(); ctx.beginPath(); shell(ctx, g); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ellipse(ctx, g.cx - w * .45, top + 22, 22, 9, -.5); ctx.fill(); ctx.restore();
      line(ctx, light(two, .1), 5, [[g.cx - w - 6, low + 12], [g.cx, low - 14, g.cx + w + 6, low + 12]]);
      if (it.shape !== 'mohawkhelm') for (const s of [-1, 1]) line(ctx, two, 6, [[g.cx + s * 9, top + 1], [g.cx + s * 13, top + 24, g.cx + s * 13, low - 5]]);
      for (const s of [-1, 1]) for (const x of [.4, .66]) { ctx.save(); ctx.translate(g.cx + s * w * x, top + 25 + x * 10); ctx.rotate(s * .5); ellipse(ctx, 0, 0, 3.6, 8.5); ctx.fillStyle = dark(c0(it), .4); ctx.fill(); ctx.restore(); }
      // Oorkussens en het riempje onder je kin.
      const chin = g.face[3] + 1; line(ctx, grip, 3, [[ear(-1) + 7, g.eyeY + 24], [g.cx - w * .55, chin + 1, g.cx, chin]]); line(ctx, grip, 3, [[ear(1) - 7, g.eyeY + 24], [g.cx + w * .55, chin + 1, g.cx, chin]]); rrect(ctx, g.cx - 7, chin - 4, 14, 8, 3); clayFill(ctx, two, g.cx - 7, chin - 4, g.cx + 7, chin + 4);
      for (const s of [-1, 1]) { blob(ctx, ear(s) - s * 2, g.eyeY + 8, 12, 24, dark(two, .06)); blob(ctx, ear(s) + s * 3, g.eyeY + 6, 8, 18, c0(it)); }
      if (it.shape === 'visorhelm') { const y0 = low + 2, y1 = g.eyeY + 24, x = w + 1; ctx.beginPath(); ctx.moveTo(g.cx - x, y0 + 2); ctx.quadraticCurveTo(g.cx, y0 - 18, g.cx + x, y0 + 2); ctx.quadraticCurveTo(g.cx + x + 2, y1 - 8, g.cx + x * .8, y1); ctx.quadraticCurveTo(g.cx, y1 + 10, g.cx - x * .8, y1); ctx.quadraticCurveTo(g.cx - x - 2, y1 - 8, g.cx - x, y0 + 2); ctx.closePath(); const q = ctx.createLinearGradient(g.cx - x, y0, g.cx + x, y1); [[0, 'rgba(255,170,90,.55)'], [.4, 'rgba(255,220,150,.32)'], [.7, 'rgba(160,210,255,.36)'], [1, 'rgba(180,120,255,.5)']].forEach(([p, c]) => q.addColorStop(p, c)); ctx.fillStyle = q; ctx.fill(); ctx.strokeStyle = two; ctx.lineWidth = 4; ctx.stroke(); line(ctx, 'rgba(255,255,255,.75)', 5, [[g.cx - x * .72, y0 + 8], [g.cx - x * .8, y0 + 22]]); }
      box[3] = chin + 6; return box;
    }

    /* ---------- ski's, rechtop naast je ---------- */
    function skis(ctx, it) {
      const s = it.shape, two = c1(it), w = s === 'racer' ? 8 : s === 'twintip' ? 11 : 10, top = s === 'racer' ? 74 : 92, low = FEET + 1, lay = (x, y0, y1) => {
        const twin = s === 'twintip', path = () => { ctx.beginPath(); ctx.moveTo(x - w, y0 + 24); ctx.quadraticCurveTo(x - w, y0, x, y0 - (s === 'racer' ? 8 : 0)); ctx.quadraticCurveTo(x + w, y0, x + w, y0 + 24); ctx.quadraticCurveTo(x + w * .55, (y0 + y1) / 2, x + w, y1 - 20); if (twin) ctx.quadraticCurveTo(x + w, y1, x, y1); else { ctx.lineTo(x + w - 1, y1 - 2); ctx.lineTo(x - w + 1, y1 - 2); } if (twin) ctx.quadraticCurveTo(x - w, y1, x - w, y1 - 20); else ctx.lineTo(x - w, y1 - 20); ctx.quadraticCurveTo(x - w * .55, (y0 + y1) / 2, x - w, y0 + 24); ctx.closePath(); };
        path(); fab(ctx, { ...it, custom: 1 }, x - w, y0 - 8, x + w, y1); ctx.save(); path(); ctx.clip(); ctx.fillStyle = two; ctx.fillRect(x - w, y0 - 10, w * 2, 32); if (twin) ctx.fillRect(x - w, y1 - 26, w * 2, 30); if (s === 'racer') for (const y of [y0 + 32, y0 + 40]) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - 6); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + 4); ctx.lineTo(x, y - 2); ctx.lineTo(x - w, y + 4); ctx.fill(); } ctx.restore();
        path(); ctx.strokeStyle = steel; ctx.lineWidth = 1.6; ctx.stroke(); if (s === 'heartski') { heartPath(ctx, x, y0 + 9, 9); clayFill(ctx, c0(it), x - 8, y0, x + 8, y0 + 18); }
        rrect(ctx, x - 7, 226, 14, 16, 4); clayFill(ctx, grip, x - 7, 226, x + 7, 242); rrect(ctx, x - 7, 262, 14, 20, 4); clayFill(ctx, two, x - 7, 262, x + 7, 282);
      };
      // Eerst de stokken, dan het paar ski's.
      for (const x of [336, 346]) { line(ctx, c0(it), 3.4, [[x, 206], [x + 3, low]]); line(ctx, grip, 7, [[x, 196], [x, 212]]); ellipse(ctx, x + 3, low - 14, 8, 3); ctx.fillStyle = two; ctx.fill(); }
      lay(318, top + 4, low - 2); lay(302, top, low); for (const y of [206, 322]) { rrect(ctx, 292, y, 37, 7, 3); clayFill(ctx, two, 292, y, 329, y + 7); }
      return [288, top - 10, 358, low + 4];
    }

    /* ---------- extra's op een ski-jas ---------- */
    function coat(ctx, it, def, hem) {
      const two = c1(it), body = c0(it);
      if (def.yoke) { ctx.beginPath(); ctx.moveTo(200, 180); ctx.lineTo(176, 178); ctx.quadraticCurveTo(152, 181, 143, 199); ctx.quadraticCurveTo(172, 204, 200, 214); ctx.quadraticCurveTo(228, 204, 257, 199); ctx.quadraticCurveTo(248, 181, 224, 178); ctx.closePath(); clayFill(ctx, two, 143, 178, 257, 214); line(ctx, light(two, .5), 1.6, [[144, 202], [172, 207, 200, 217]]); line(ctx, light(two, .5), 1.6, [[256, 202], [228, 207, 200, 217]]); }
      if (def.chevron) for (const [y, w, c] of [[204, 7, two], [214, 5, light(two, .45)]]) { ctx.beginPath(); ctx.moveTo(156, y - 5); ctx.lineTo(200, y + 10); ctx.lineTo(244, y - 5); ctx.lineTo(244, y - 5 + w); ctx.lineTo(200, y + 10 + w); ctx.lineTo(156, y - 5 + w); ctx.closePath(); clayFill(ctx, c, 156, y - 5, 244, y + 17); }
      if (def.halfzip) { line(ctx, light(two, .3), 3.2, [[200, 184], [200, 216]]); blob(ctx, 200, 216, 2.6, 4.4, steel); }
      if (def.pouch) { ctx.beginPath(); ctx.moveTo(176, 248); ctx.lineTo(224, 248); ctx.lineTo(236, 278); ctx.lineTo(164, 278); ctx.closePath(); clayFill(ctx, dark(body, .07), 164, 248, 236, 278); line(ctx, two, 2.6, [[176, 249], [165, 276]]); line(ctx, two, 2.6, [[224, 249], [235, 276]]); }
      if (def.sleeveband || def.yoke) mirror(ctx, () => { line(ctx, two, 5, [[59, 222], [75, 230]]); line(ctx, light(two, .45), 3, [[62, 230], [76, 237]]); });
      ctx.save(); ctx.translate(262, 238); ctx.rotate(.22); rrect(ctx, -6, 0, 12, 16, 2); clayFill(ctx, '#fffdf6', -6, 0, 6, 16); ctx.fillStyle = '#6eb6db'; ctx.fillRect(-4, 2, 8, 4); ctx.restore();
    }
    const HELMETS = ['skihelm', 'visorhelm', 'cathelm', 'mohawkhelm'], SKIS = ['carver', 'twintip', 'racer', 'heartski'];
    const pants = (it, k = 'Bski') => ({ k, d: designOf(it), it, custom: 'ski', part: 'trousers' }), part = (it, name) => ({ k: 'Tski', d: designOf(it), it, custom: 'ski', part: name });
    const draw = { trousers, bib, suit, boots };
    return {
      clip, HATS: Object.fromEntries(HELMETS.map(s => [s, helmet])), HAND: Object.fromEntries(SKIS.map(s => [s, skis])), coat,
      bottom: it => it.shape === 'skibib' ? [pants(it), part(it, 'bib')] : [pants(it)],
      suit: it => [pants(it), { k: 'T2', d: designOf(it) }, part(it, 'suit')],
      shoes: it => [{ k: 'Sski', d: designOf(it), it, custom: 'ski', part: 'boots' }],
      draw(ctx, step, skin) { if (step.part === 'trousers' && !step.fab) drawLayer(ctx, 'B0_skin', skin); draw[step.part](ctx, step.it); if (step.part === 'trousers') paintStickers(ctx, step.d); },
      box: step => ({ trousers: [144, 236, 256, 372], bib: [157, 172, 243, 250], suit: [122, 168, 278, 262], boots: [142, step.it.shape === 'raceboot' ? 326 : 332, 258, 396] })[step.part],
      BOTTOMS: ['skipants', 'skibib'], SUITS: ['skisuit', 'puffsuit', 'retrosuit'], BOOTS: ['skiboot', 'raceboot', 'furskiboot'],
    };
  }
  return { install };
})();
