/* De skipiste: skihuis met outfit, afdalen, klok, poortjes, sterren en records. Voortgang loopt via game.js. */
const Ski = (() => {
  const R = SkiRules, G = SkiGear, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const seconds = n => n.toFixed(1).replace('.', ',') + ' s', starText = n => '⭐'.repeat(n);
  let P, callbacks = {}, run = 'vrij', tab = 'coat', active = false, state = null, paused = false, frame = 0, last = 0, controls = null, result = null, popTimer = 0;
  const keys = new Set(), held = new Set(), stick = { x: 0, y: 0 };

  function show(p, cb, options = {}) {
    hide(); P = p; callbacks = cb; active = true;
    if (R.RUNS[options.run]) run = options.run;
    if (G.SLOTS.some(s => s.slot === options.tab)) tab = options.tab;
    G.normalize(P);
    window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', autoPause); document.addEventListener('visibilitychange', visibility);
    lobby();
  }
  function stop() {
    cancelAnimationFrame(frame); frame = 0; clearTimeout(popTimer); controls?.abort(); controls = null; keys.clear(); held.clear(); stick.x = stick.y = 0;
    state = null; result = null; Ski3D.dispose(); document.body.classList.remove('in-ski');
  }
  function hide() {
    stop(); active = false;
    window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', autoPause); document.removeEventListener('visibilitychange', visibility);
  }

  /* ---------- het skihuis ---------- */
  function recordText(id) {
    const r = P.ski.records[id]; if (!r) return 'Nog geen record';
    return id === 'slalom' ? `${starText(r.stars)} Record ${seconds(r.best)}` : `${starText(r.stars)} Topsnelheid ${Math.round(r.top)} km/u`;
  }
  const goals = id => id === 'slalom'
    ? R.RUNS.slalom.times.map((t, i) => `<span>${starText(3 - i)} binnen ${t} s</span>`).join('')
    : '<span>⭐ over de finish</span><span>⭐⭐ 6 bochtjes of 62 km/u</span><span>⭐⭐⭐ 12 bochtjes of 80 km/u</span>';
  function lobby(note = '') {
    stop(); window.scrollTo(0, 0);
    $('#ski').innerHTML = `<div class="ski-lobby"><header class="ski-heading"><div><p class="eyebrow">CATWALK STERREN · SKIHUIS</p><h1>⛷️ De skipiste</h1></div><button class="btn ghost" id="ski-exit" type="button">← Dorp</button></header>
      ${note ? `<p class="ski-note" role="alert">${esc(note)}</p>` : ''}
      <section class="card ski-model"><div id="ski-doll"></div></section>
      <section class="card ski-plan"><h2>Hoe wil je naar beneden?</h2><div class="ski-runs">${Object.values(R.RUNS).map(r => `<button class="ski-run" type="button" data-run="${r.id}"><span aria-hidden="true">${r.icon}</span><b>${r.name}</b><small>${recordText(r.id)}</small></button>`).join('')}</div>
        <p id="ski-desc"></p><div class="ski-goals" id="ski-goals"></div><button class="btn big" id="ski-start" type="button">⛷️ Naar beneden!</button></section>
      <section class="card ski-closet"><h2>Je skikleding</h2><div class="ski-tabs" role="group" aria-label="Soort kleding">${G.SLOTS.map(s => `<button type="button" data-ski-tab="${s.slot}"><span aria-hidden="true">${s.icon}</span>${s.name}</button>`).join('')}</div><div class="ski-items" id="ski-items"></div></section></div>`;
    $('#ski-exit').onclick = () => { hide(); callbacks.exit(); };
    document.querySelectorAll('[data-run]').forEach(b => b.onclick = () => { run = b.dataset.run; Sound.play('klik'); renderRun(); });
    document.querySelectorAll('[data-ski-tab]').forEach(b => b.onclick = () => { tab = b.dataset.skiTab; Sound.play('klik'); renderCloset(); });
    $('#ski-start').onclick = start; renderRun(); renderCloset(); doll();
  }
  const doll = () => FashionPreview.mount($('#ski-doll'), { look: P.look, outfit: G.complete(P) });
  function renderRun() {
    document.querySelectorAll('[data-run]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.run === run)));
    $('#ski-desc').textContent = R.RUNS[run].desc; $('#ski-goals').innerHTML = goals(run);
  }
  function renderCloset() {
    const s = G.SLOTS.find(x => x.slot === tab), worn = P.ski.outfit[tab], box = $('#ski-items');
    document.querySelectorAll('[data-ski-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skiTab === tab)));
    // Een broek hoort er altijd bij, behalve als je een skipak draagt.
    const none = !s.need && tab !== 'bottom', card = (id, inner, name, on) => `<button type="button" class="ski-item" data-ski-item="${esc(id)}" aria-pressed="${on}">${inner}<span>${esc(name)}</span></button>`;
    box.innerHTML = `<button type="button" class="ski-item ski-make" id="ski-make"><i aria-hidden="true">✂️</i><span>Zelf maken</span></button>${none ? card('', '<i aria-hidden="true">🚫</i>', 'Geen', !worn) : ''}${G.items(P, tab).map(it => card(it.id, Avatar.thumb(it, P.look), it.name, worn === it.id)).join('')}`;
    box.scrollTop = box.scrollLeft = 0;
    $('#ski-make').onclick = () => { const back = { run, tab }; callbacks.design(s.make, back); };
    box.querySelectorAll('[data-ski-item]').forEach(b => b.onclick = () => {
      P.ski.outfit = G.wear(P, P.ski.outfit, tab, b.dataset.skiItem || null); callbacks.save(); Sound.play('pop'); const at = [box.scrollTop, box.scrollLeft];
      renderCloset(); [box.scrollTop, box.scrollLeft] = at; [...box.querySelectorAll('[data-ski-item]')].find(x => x.dataset.skiItem === b.dataset.skiItem)?.focus({ preventScroll: true }); doll();
    });
  }

  /* ---------- naar beneden ---------- */
  function start() {
    if (!Avatar.isReady()) { const b = $('#ski-start'); if (b) b.textContent = 'Je poppetje laadt nog… tik zo nog eens'; return; }
    stop(); FashionPreview.pause(); state = R.create(run); paused = false; document.body.classList.add('in-ski'); window.scrollTo(0, 0);
    const slalom = run === 'slalom';
    $('#ski').innerHTML = `<div class="ski-field"><canvas id="ski-canvas" tabindex="0" aria-label="De skipiste. Stuur met links en rechts."></canvas>
      <div class="ski-top"><button class="btn ghost sm" id="ski-back" type="button">← Skihuis</button><button class="btn ghost sm" id="ski-pause" type="button">⏸ Pauze</button></div>
      <div class="ski-live"><strong id="ski-clock">0,0 s</strong><span id="ski-stars"></span><span id="ski-speed">0 km/u</span><span id="ski-count"></span></div>
      <div class="ski-way" aria-hidden="true"><i id="ski-dot"></i></div>
      <div id="ski-countdown" aria-live="assertive"></div><div id="ski-pop" role="status"></div>
      <div class="ski-controls"><div id="ski-stick" class="touch-stick" role="group" aria-label="Stuurknop: sleep naar links of rechts"><span></span></div><p class="ski-keys">← → sturen · ↑ of spatie hurken · ↓ remmen · P pauze</p><div class="ski-buttons"><button class="btn mint" type="button" data-hold="brake">✋ Remmen</button><button class="btn" type="button" data-hold="tuck">⚡ Hurken</button></div></div>
      <div id="ski-pause-panel" hidden><h2>Even pauze</h2><p>${slalom ? 'De klok staat stil.' : 'Kijk eens naar de mooie bergen!'}</p><div class="ski-goals">${goals(run)}</div><button class="btn big" id="ski-resume" type="button">Verder skiën</button></div>
      <div id="ski-result"></div></div>`;
    controls = new AbortController(); const { signal } = controls;
    $('#ski-back').onclick = () => lobby(); $('#ski-pause').onclick = () => setPaused(!paused); $('#ski-resume').onclick = () => { setPaused(false); $('#ski-canvas')?.focus({ preventScroll: true }); };
    TouchControls.stick($('#ski-stick'), new Set(), signal, () => !paused, (x, y) => { stick.x = x; stick.y = y; });
    document.querySelectorAll('[data-hold]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (!paused) held.add(b.dataset.hold); }, { signal });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, () => held.delete(b.dataset.hold), { signal });
      b.addEventListener('contextmenu', e => e.preventDefault(), { signal });
    });
    const { hand, ...outfit } = G.complete(P);
    if (!Ski3D.mount($('#ski-canvas'), state, { look: P.look, outfit }, ITEM_BY_ID[hand], () => setPaused(true))) { lobby('De skipiste kon niet starten. Probeer het nog een keer.'); return; }
    $('#ski-canvas').focus({ preventScroll: true }); last = performance.now(); hud(); frame = requestAnimationFrame(tick);
  }
  function setPaused(value) {
    if (!state || state.finished) return;
    if (!value && Ski3D.debug().lost) { $('#ski-pause-panel p').textContent = 'Het beeld herstelt nog. Probeer het zo weer.'; return; }
    paused = value; keys.clear(); held.clear(); $('#ski-pause-panel').hidden = !paused; $('#ski-pause').textContent = paused ? '▶ Verder' : '⏸ Pauze'; last = performance.now();
    if (paused) $('#ski-resume').focus({ preventScroll: true });
  }
  const autoPause = () => { if (state && !state.finished && !paused) setPaused(true); }, visibility = () => { if (document.hidden) autoPause(); };
  const MOVES = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'tuck', w: 'tuck', ' ': 'tuck', ArrowDown: 'brake', s: 'brake' }, keyOf = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  function keyDown(e) {
    if (!active || !state || state.finished || e.ctrlKey || e.metaKey || e.altKey) return; const key = keyOf(e);
    if (key === ' ' && e.target.closest?.('button')) return;
    if (MOVES[key] || key === 'Escape' || key === 'p') e.preventDefault();
    if ((key === 'Escape' || key === 'p') && !e.repeat) { setPaused(!paused); return; }
    if (!paused && MOVES[key]) keys.add(MOVES[key]);
  }
  const keyUp = e => keys.delete(MOVES[keyOf(e)]);
  function input() {
    const x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) || (Math.abs(stick.x) > .1 ? stick.x : 0), straight = Math.abs(stick.x) < .45;
    return { x, tuck: keys.has('tuck') || held.has('tuck') || straight && stick.y < -.75, brake: keys.has('brake') || held.has('brake') || straight && stick.y > .75 };
  }
  function tick(now) {
    if (!active || !state) return; let dt = Math.min((now - last) / 1000, .25); last = now;
    if (!paused) for (const go = input(); dt > 0 && !state.done; dt -= 1 / 60) R.step(state, Math.min(dt, 1 / 60), go);
    for (const e of state.events.splice(0)) event(e);
    Ski3D.draw(state, now, paused); hud();
    if (state.done && result && !result.shown) finishCard();
    frame = requestAnimationFrame(tick);
  }
  const CHEERS = ['Mooie bocht!', 'Lekker!', 'Zwieeer!', 'Netjes!', 'Prachtig!'];
  function event({ kind }) {
    if (kind === 'start') { pop('Ga! 🎿'); Sound.play('ding'); }
    else if (kind === 'gate') { Sound.play('pop'); if (state.passed % 5 === 0) pop(`${state.passed} poortjes! 🎉`); }
    else if (kind === 'miss') { Sound.play('fout'); pop(`Poortje gemist: +${R.PENALTY} s`, 'bad'); }
    else if (kind === 'turn' && run === 'vrij') { Sound.play('klik'); if (state.turns % 3 === 0) pop(CHEERS[(state.turns / 3 - 1) % CHEERS.length]); }
    else if (kind === 'finish') { Sound.play('tada'); score(); pop('Finish! 🏁'); held.clear(); keys.clear(); $('.ski-controls').hidden = true; $('#ski-pause').hidden = true; }
  }
  function pop(text, cls = '') { const el = $('#ski-pop'); if (!el) return; el.textContent = text; el.className = ''; void el.offsetWidth; el.className = 'on ' + cls; clearTimeout(popTimer); popTimer = setTimeout(() => { el.className = ''; el.textContent = ''; }, 1300); }
  const put = (id, text) => { const el = $(id); if (el && el.textContent !== text) el.textContent = text; };
  function hud() {
    const s = state, left = s.countdown > 0 ? String(Math.ceil(s.countdown)) : ''; put('#ski-countdown', left); $('#ski-countdown').hidden = !left;
    put('#ski-clock', seconds(R.total(s))); put('#ski-speed', `${R.kmh(s.v)} km/u`);
    put('#ski-stars', s.run.times ? starText(R.starsFor(R.total(s), s.run)) || 'Ski lekker door!' : '');
    put('#ski-count', s.run.times ? `🚩 ${s.passed}/${s.gates.length}${s.missed ? ` · ${s.missed} gemist` : ''}` : `〰️ ${s.turns} ${s.turns === 1 ? 'bochtje' : 'bochtjes'}`);
    $('#ski-dot').style.setProperty('--way', Math.min(1, s.z / s.run.length).toFixed(3));
  }
  /* De uitslag telt meteen bij de finish, ook als je daarna snel weggaat. */
  function score() {
    const s = state, stars = R.stars(s), old = P.ski.records[run], total = R.total(s), top = R.kmh(s.top);
    const record = run === 'slalom' ? !old || total < old.best : !old || top > Math.round(old.top);
    P.ski.records[run] = run === 'slalom'
      ? { best: record ? total : old.best, missed: record ? s.missed : old.missed, stars: Math.max(old?.stars || 0, stars) }
      : { top: Math.max(old?.top || 0, top), turns: Math.max(old?.turns || 0, s.turns), stars: Math.max(old?.stars || 0, stars) };
    result = { stars, record, old, total, top, reward: stars ? callbacks.reward(stars, run) : null, shown: false }; callbacks.save();
  }
  function finishCard() {
    const s = state, r = result; r.shown = true;
    const title = r.stars ? ['', 'Goed gedaan!', 'Heel goed geskied!', run === 'slalom' ? 'Superslalom!' : 'Wat een afdaling!'][r.stars] : 'Je bent beneden!';
    const lines = run === 'slalom'
      ? [`<b class="ski-time">${seconds(r.total)}</b>`, s.missed ? `${seconds(s.time)} geskied + ${s.penalty} s voor ${s.missed} gemiste ${s.missed === 1 ? 'poort' : 'poortjes'}` : 'Alle poortjes goed! 🚩']
      : [`<b class="ski-time">${r.top} km/u</b>`, `Je topsnelheid · ${s.turns} ${s.turns === 1 ? 'bochtje' : 'bochtjes'} · ${seconds(s.time)}`];
    const more = !r.stars ? `Binnen ${s.run.times[2]} seconden krijg je je eerste ster.` : r.stars === 3 ? '' : run === 'slalom' ? `Nog een ster? Kom binnen ${s.run.times[2 - r.stars]} seconden beneden.` : 'Nog een ster? Maak meer bochtjes, of hurk en ga keihard!';
    $('#ski-result').innerHTML = `<div class="card ski-finish" role="dialog" aria-label="Uitslag"><h2>${r.stars ? `<span>${starText(r.stars)}</span> ` : ''}${title}</h2>${lines.map(l => `<p>${l}</p>`).join('')}
      ${r.record ? `<p class="ski-record">🎉 Nieuw record!${r.old && run === 'slalom' ? ` ${seconds(r.old.best - r.total)} sneller dan eerst` : ''}</p>` : run === 'slalom' ? `<p class="ski-small">Je record is ${seconds(r.old.best)}</p>` : `<p class="ski-small">Je record is ${Math.round(r.old.top)} km/u</p>`}
      ${r.reward ? `<p class="ski-small">+${r.reward.xp} XP · +${r.reward.coins} munten · +${r.stars} ${r.stars === 1 ? 'ster' : 'sterren'}</p>${r.reward.extra || ''}` : ''}${more ? `<p class="ski-small">${more}</p>` : ''}
      <div class="ski-again"><button class="btn big" id="ski-retry" type="button">🚡 Nog een keer</button><button class="btn ghost" id="ski-home" type="button">Skihuis</button></div></div>`;
    $('#ski-pop').textContent = ''; $('.ski-live').hidden = $('.ski-way').hidden = true; Sound.play(r.record ? 'levelup' : 'applaus');
    $('#ski-retry').onclick = start; $('#ski-home').onclick = () => lobby(); $('#ski-retry').focus({ preventScroll: true });
  }
  return { show, hide, debug: () => ({ active, run, tab, paused, input: input(), state: state ? JSON.parse(JSON.stringify(state)) : null, view: Ski3D.debug() }), _state: () => state };
})();
