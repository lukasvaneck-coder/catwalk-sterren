/* Spelregels van de skipiste: glijden, bochten, poortjes, tijd en sterren. Werkt ook zonder browser.
   Afstanden zijn in meters. z loopt de berg af, x is naar rechts (gezien vanaf de skiër). */
const SkiRules = (() => {
  const { sin, cos, abs, max, min, sign, exp, PI } = Math, clamp = (n, a, b) => max(a, min(b, n));
  const HALF = 15, EDGE = 7, GATE = 2.8, PENALTY = 3, COUNTDOWN = 3;
  const RUNS = {
    vrij: { id: 'vrij', icon: '🏔️', name: 'Vrij skiën', length: 820, desc: 'Lekker naar beneden, op jouw manier: rechtdoor en keihard, of met mooie bochtjes. Je kunt niet vallen en er is geen haast.' },
    slalom: { id: 'slalom', icon: '🚩', name: 'Slalom op tijd', length: 600, times: [42, 55, 75], desc: 'Ski tussen alle poortjes door naar de finish. De klok loopt! Een gemist poortje kost 3 seconden.' },
  };
  // De piste slingert een klein beetje; de helling golft zacht op en neer.
  const centre = z => { const t = clamp((z - 60) / 160, 0, 1); return t * (7 * sin(z * .0125) + 3.5 * sin(z * .029 + 1)); };
  const slopeAt = z => .225 + .035 * sin(z * .021) + .02 * sin(z * .047 + 2);
  const drop = z => -(.225 * z - .035 / .021 * (cos(z * .021) - 1) - .02 / .047 * (cos(z * .047 + 2) - cos(2)));
  const flat = (z, end) => { const k = clamp((z - end) / 46, 0, 1); return k * k * (3 - 2 * k); };
  // Na de finish loopt de berg uit in een vlak stuk om te stoppen.
  function ground(z, end) {
    if (z <= end) return drop(max(z, -30));
    const s = slopeAt(end), k = min(z - end, 46) / 46; return drop(end) - s * 46 * (k - k ** 3 + k ** 4 / 2);
  }
  const angleAt = (z, end) => z <= end ? slopeAt(z) : slopeAt(end) * (1 - flat(z, end));
  // De poortjes staan om en om links en rechts, steeds iets verder uit elkaar.
  function gatesFor(run) {
    if (run.id !== 'slalom') return [];
    return Array.from({ length: 17 }, (_, i) => { const z = 62 + i * 30 + (i % 3) * 1.5, wide = [4.6, 5.6, 6.6, 5.2][i % 4]; return { z, x: centre(z) + (i % 2 ? 1 : -1) * wide, blue: i % 2 === 1, state: 0 }; });
  }
  function create(id = 'vrij') {
    const run = RUNS[id] || RUNS.vrij;
    return { run, x: 0, z: 0, v: 0, heading: 0, steer: 0, turnRate: 0, tuck: 0, brake: 0, countdown: COUNTDOWN, time: 0, penalty: 0, missed: 0, passed: 0, next: 0, gates: gatesFor(run), top: 0, turns: 0, side: 0, sway: 0, finished: false, done: false, after: 0, events: [], deep: false };
  }
  /* input.x: sturen van -1 (links) tot 1 (rechts); input.tuck: hurken; input.brake: remmen. */
  function step(s, dt, input = {}) {
    dt = clamp(Number.isFinite(dt) ? dt : 0, 0, .05); if (s.done || !dt) return s;
    if (s.countdown > 0) { s.countdown = max(0, s.countdown - dt); if (!s.countdown) { s.v = 4.5; s.events.push({ kind: 'start' }); } return s; }
    const wantX = s.finished ? 0 : clamp(Number(input.x) || 0, -1, 1), ease = k => 1 - exp(-k * dt), end = s.run.length;
    s.steer += (wantX - s.steer) * ease(9);
    s.tuck += ((input.tuck && !s.finished && abs(wantX) < .6 ? 1 : 0) - s.tuck) * ease(5); s.brake += ((input.brake || s.finished ? 1 : 0) - s.brake) * ease(6);
    // Je ski's draaien naar de kant die je kiest; laat je los, dan glijd je vanzelf weer recht naar beneden.
    let want = s.steer * 1.12; const off = s.x - centre(s.z), over = abs(off) - HALF; s.deep = over > 0;
    if (over > EDGE * .45) want = -sign(off) * .55;
    const before = s.heading; s.heading += clamp((want - s.heading) * 4.2, -2.3, 2.3) * dt; s.turnRate = (s.heading - before) / dt;
    const g = 13.6 * angleAt(s.z, end), pull = g * cos(s.heading) * (1 + .12 * s.tuck), drag = (.0086 - .0026 * s.tuck) * s.v * s.v;
    let a = pull - drag - .05 * abs(s.turnRate) * s.v - .3 - (s.deep ? .55 * max(0, s.v - 5) : 0);
    if (s.brake > .02) a -= s.brake * (s.finished ? 5 + s.v * .35 : 2.4 + .75 * max(0, s.v - 3));
    s.v = clamp(s.v + a * dt, s.finished ? 0 : 2.6, 30); s.top = max(s.top, s.v);
    const z0 = s.z, x0 = s.x; s.z += s.v * cos(s.heading) * dt; s.x += s.v * sin(s.heading) * dt;
    const mid = centre(s.z); s.x = clamp(s.x, mid - HALF - EDGE, mid + HALF + EDGE);
    if (!s.finished) {
      s.time += dt;
      // Een bochtje telt als je duidelijk naar de ene en daarna naar de andere kant stuurt.
      if (abs(s.heading) > .38 && sign(s.heading) !== s.side && !s.deep) { s.side = sign(s.heading); s.turns++; if (s.turns > 1) s.events.push({ kind: 'turn' }); }
      for (; s.next < s.gates.length && s.z >= s.gates[s.next].z; s.next++) {
        const gate = s.gates[s.next], t = (gate.z - z0) / max(1e-6, s.z - z0), at = x0 + (s.x - x0) * t;
        if (abs(at - gate.x) <= GATE + .15) { gate.state = 1; s.passed++; s.events.push({ kind: 'gate', gate: s.next }); } else { gate.state = -1; s.missed++; s.penalty += PENALTY; s.events.push({ kind: 'miss', gate: s.next }); }
      }
      if (s.z >= end) { s.time -= (s.z - end) / max(1, s.v * cos(s.heading)); s.finished = true; s.events.push({ kind: 'finish' }); }
    } else { s.after += dt; if (s.after > 2.6 || s.after > 1.2 && s.v < .4) s.done = true; }
    return s;
  }
  const total = s => s.time + s.penalty, kmh = v => Math.round(v * 3.6);
  /* Slalom: hoe sneller, hoe meer sterren. Vrij: hard naar beneden óf veel bochtjes, allebei is goed. */
  function stars(s) {
    if (!s.finished) return 0;
    if (s.run.times) return 3 - s.run.times.filter(t => total(s) > t).length;
    return 1 + (s.turns >= 6 || kmh(s.top) >= 62 ? 1 : 0) + (s.turns >= 12 || kmh(s.top) >= 80 ? 1 : 0);
  }
  const starsFor = (time, run) => run.times ? 3 - run.times.filter(t => time > t).length : 0;
  return { RUNS, HALF, EDGE, GATE, PENALTY, COUNTDOWN, centre, ground, angleAt, create, step, stars, starsFor, total, kmh };
})();
if (typeof module !== 'undefined') module.exports = SkiRules;
