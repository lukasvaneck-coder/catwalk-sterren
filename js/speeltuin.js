/* Binnenspeeltuin: lobby, spelscherm en bediening voor de Springbaan en de Trampoline.
   Regels in speeltuin-rules.js; beloning en opslaan gaan via game.js (callbacks).
   Het Klimrek-doolhof en Ballenbak-mikken staan in speeltuin-extra.js en gebruiken hier de lobby, pauze
   en beloning. Alle speelvelden en poppetjes tekent speeltuin-3d.js.
   De plaatjes in de lobby komen uit Blender (tools/blender/speeltuin-*.py) en staan in assets/speeltuin/. */
const Speeltuin = (() => {
  const R = SpeeltuinRules, $ = s => document.querySelector(s);
  const X = typeof SpeeltuinExtra !== 'undefined' ? SpeeltuinExtra : { games: [], adapters: {} };
  const allGames = () => [...R.games, ...X.games];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let profile, cb = {}, game = 'springbaan', options = {}, state = null, frame = 0, last = 0, paused = false, active = false;
  let listeners = null, observer = null, seen = 0;
  const keys = new Set();
  const extra = () => X.adapters[game];

  function show(p, callbacks, selectedGame) {
    hide(); profile = p; cb = callbacks || {}; active = true;
    profile.speeltuin = profile.speeltuin || { records: {} };
    profile.speeltuin.records = profile.speeltuin.records || {};
    window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', autoPause); document.addEventListener('visibilitychange', visibility);
    lobby();if(selectedGame)document.querySelector(`[data-play="${selectedGame}"]`)?.closest('.st-game')?.scrollIntoView({block:'start'});
  }
  function hide() {
    document.body.classList.remove('in-speeltuin'); observer?.disconnect(); listeners?.abort();Speeltuin3D.dispose();
    active = false; cancelAnimationFrame(frame); frame = 0; keys.clear(); state = null;
    window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp);
    window.removeEventListener('blur', autoPause); document.removeEventListener('visibilitychange', visibility);
  }

  /* ---------------------------------------------------------------- lobby */
  function recordText(g) {
    const rec = profile.speeltuin.records[g.id];
    if (!rec) return 'Nog niet gespeeld';
    return `${'⭐'.repeat(rec.stars) || 'Nog geen ster'} · record ${rec.best} ${g.unit || (rec.best === 1 ? 'ster' : 'sterren') + ' gevangen'}`;
  }
  function lobby() {
    document.body.classList.remove('in-speeltuin'); observer?.disconnect(); listeners?.abort();Speeltuin3D.dispose();
    cancelAnimationFrame(frame); state = null; keys.clear();
    window.scrollTo(0, 0);
    $('#speeltuin').innerHTML = `
      <div class="pk-heading"><div><p class="eyebrow">CATWALK STERREN · BINNENSPEELTUIN</p><h1>🛝 Springen, stuiteren, sterren vangen!</h1><p>Kies een spelletje. De sterren die je verdient tellen mee voor je level.</p></div><button class="btn ghost" id="st-exit" type="button">← Speelhal</button></div>
      <div id="st-lobby-doll" aria-label="Jouw 3D-poppetje"></div>
      <div class="st-games">${allGames().map(g => `
        <section class="card st-game">
          <img src="assets/speeltuin/${g.sprite}.png" alt="" width="128" height="${g.sprite === 'trampoline' ? 64 : 128}">
          <div>
            <h2>${g.icon} ${g.name}</h2>
            <p>${g.desc}</p>
            <div class="pk-times">${g.rules.map(r => `<span>${r}</span>`).join('')}</div>
            <p class="pk-note">${recordText(g)}</p>
            <p class="pk-note">${g.help || (g.id === 'springbaan' ? 'Tik op het speelveld of op Spring. Tik in de lucht nog een keer voor een dubbele sprong.' : 'Sleep de stuurknop naar links of rechts. Tik op Spring precies als je de mat raakt om hoger te komen. Tik op Pauze voor een rustmoment.')}</p>
            ${g.parents ? `<div class="st-choice" role="group" aria-label="Op wie mik je?">${g.parents.map(([id, label]) => `<button class="btn ghost sm" type="button" data-parent="${id}" aria-pressed="${(profile.speeltuin.parent || 'papa') === id}">${label}</button>`).join('')}</div>` : ''}
            ${g.modes ? `<div class="st-modes">${g.modes.map(([mode, label, sub]) => `<button class="btn big" data-play="${g.id}" data-mode="${mode}" type="button">${label}<small>${sub}</small></button>`).join('')}</div>`
              : `<button class="btn big" data-play="${g.id}" type="button">▶ Spelen</button>`}
          </div>
        </section>`).join('')}</div>`;
    FashionPreview.mount($('#st-lobby-doll'),profile);
    $('#st-exit').onclick = () => { hide(); cb.exit?.(); };
    document.querySelectorAll('[data-parent]').forEach(b => b.onclick = () => {
      profile.speeltuin.parent = b.dataset.parent; cb.save?.();
      document.querySelectorAll('[data-parent]').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    document.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
      game = b.dataset.play; options = { mode: b.dataset.mode, parent: profile.speeltuin.parent || 'papa' }; start();
    });
  }

  /* ---------------------------------------------------------------- spelen */
  function start() {
    if (!Avatar.isReady()) { const b = $(`[data-play="${game}"]`); if (b) b.textContent = 'Het poppetje laadt nog… probeer zo opnieuw'; return; }
    const A = extra(), seed = (Date.now() % 100000) + 1;
    state = A ? A.create(seed, options, profile) : R.create(game, seed); paused = false; keys.clear(); seen = 0;
    FashionPreview.pause();
    const g = allGames().find(x => x.id === game), tramp = game === 'trampoline';
    document.body.classList.add('in-speeltuin');
    $('#speeltuin').innerHTML = `
      <div class="pk-race-head"><button class="btn ghost sm" id="st-back" type="button">← Spelletjes</button><b>${g.icon} ${g.name}</b><button class="btn ghost sm" id="st-pause" type="button">⏸ Pauze</button></div>
      <div class="pk-live"><strong id="st-main" aria-label="${tramp ? 'Tijd' : 'Hartjes'}"></strong><span id="st-stars"></span><span id="st-progress"></span></div>
      <div class="pk-canvas-wrap"><canvas id="st-canvas" class="${A ? A.canvasClass : tramp ? 'tramp' : 'run'}" width="960" height="540" tabindex="0" aria-label="${A ? A.label : tramp ? 'Trampoline. Sleep de stuurknop en tik op Spring als je de mat raakt.' : 'Springbaan. Druk op Spring of tik op het speelveld om over de hindernissen te springen.'}"></canvas>
        <div id="st-countdown" aria-live="polite"></div><div id="st-panel" class="card st-panel" role="dialog" aria-live="polite" hidden></div>
        <div id="st-pause-panel" hidden><h2>Even pauze</h2><p>Het spel staat stil.</p><button class="btn" id="st-resume" type="button">Verder spelen</button></div></div>
      <p id="st-message" class="pk-message" role="status"></p>
      <div class="pk-controls st-controls">
        ${A ? A.controls(state) : `${tramp ? '<div class="pk-arrows"><button data-move="left" aria-label="Links" type="button">←</button><button data-move="right" aria-label="Rechts" type="button">→</button></div>' : ''}
        <button class="btn mint" id="st-jump" type="button">Spring ⤴</button>`}
      </div>
      <div id="st-result" role="status"></div>`;
    $('#st-back').onclick = lobby; $('#st-pause').onclick = () => setPaused(!paused); $('#st-resume').onclick = () => setPaused(false);
    // Eerst het 3D-beeld: dat neemt de plek van #st-canvas in, en daar horen de luisteraars op.
    if(!Speeltuin3D.mount($('#st-canvas'),state,profile,()=>setPaused(true))){lobby();const message=document.createElement('p');message.setAttribute('role','alert');message.textContent='Het 3D-speelveld kon niet starten. Probeer het spel opnieuw.';$('#speeltuin').prepend(message);return;}
    listeners = new AbortController(); const signal = listeners.signal;
    const press = e => { e?.preventDefault(); if (paused) return; if(game==='ballenbak')Speeltuin3D.press(state);else if (A) A.press(state); else if (R.press(state) && game === 'springbaan') Sound.play('klik'); };
    // pointerdown (niet click): een tweede vinger werkt terwijl de andere een pijl vasthoudt
    $('#st-jump').addEventListener('pointerdown', press, { signal });
    $('#st-jump').addEventListener('click', e => { if (e.detail === 0) press(e); }, { signal });   // toetsenbord op de knop
    if (A) Speeltuin3D.bind($('#st-canvas'),signal,()=>state,()=>paused);
    else if (!tramp) $('#st-canvas').addEventListener('pointerdown', press, { signal });
    document.querySelectorAll('.st-controls [data-move]').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys.add(b.dataset.move); if (!paused) A?.nudge?.(state, b.dataset.move); }, { signal });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, () => keys.delete(b.dataset.move), { signal });
    });
    if(game==='trampoline'||game==='klimrek'){
      const pad=$('.st-controls .pk-arrows');if(pad){pad.outerHTML='<div id="st-stick" class="touch-stick" role="group" aria-label="Stuurknop: sleep om te bewegen"><span></span></div>';TouchControls.stick($('#st-stick'),keys,signal,()=>!paused);}
    }
    observer?.disconnect();
    observer = new ResizeObserver(() => { if (state && $('#st-canvas')) { resize(); draw(); } });
    observer.observe($('#st-canvas'));
    resize(); window.scrollTo(0, 0); $('#st-canvas').focus({ preventScroll: true });
    last = performance.now(); frame = requestAnimationFrame(tick);
  }
  function setPaused(value) {
    if (!state || state.finished) return;
    if(!value&&Speeltuin3D.debug().lost)return;
    paused = value; keys.clear(); $('#st-pause-panel').hidden = !paused; $('#st-pause').textContent = paused ? '▶ Verder' : '⏸ Pauze';
    last = performance.now();
  }
  const autoPause = () => { if (state && !state.finished) setPaused(true); };
  const visibility = () => { if (document.hidden) autoPause(); };
  const moveKeys = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
  function keyDown(e) {
    if (!active || !state || state.finished) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key, A = extra(), map = A?.moveKeys || moveKeys;
    const button = e.target.closest?.('button');
    if (button && ['Enter', ' '].includes(key)) return;                 // knoppen doen het zelf
    if (map[key] || [' ', 'ArrowUp', 'w', 'Escape', 'p'].includes(key)) e.preventDefault();
    if ((key === 'Escape' || key === 'p') && !e.repeat) { setPaused(!paused); return; }
    if (paused) return;
    if (map[key]) keys.add(map[key]);
    if (A) { if (A.keyDown?.(state, key, e.repeat)) e.preventDefault(); return; }
    if ([' ', 'ArrowUp', 'w'].includes(key) && !e.repeat && R.press(state) && game === 'springbaan') Sound.play('klik');
  }
  function keyUp(e) { keys.delete((extra()?.moveKeys || moveKeys)[e.key.length === 1 ? e.key.toLowerCase() : e.key]); }

  function tick(now) {
    if (!active || !state) return;
    let dt = Math.min((now - last) / 1000, .25); last = now;
    const A = extra();
    if (!paused && A) {
      const input = A.input(keys);
      while (dt > 0 && !state.finished) { const part = Math.min(dt, 1 / 120); A.step(state, part, input); dt -= part; }
      state.events.splice(0).forEach(e => { const sound = A.sound(e); if (sound) Sound.play(sound); });
    } else if (!paused) {
      const before = { hits: state.hits, level: state.level, superBounces: state.superBounces };
      const input = { left: keys.has('left'), right: keys.has('right') };
      while (dt > 0 && !state.finished) { const part = Math.min(dt, 1 / 120); R.step(state, part, input); dt -= part; }
      if (state.hits > (before.hits || 0)) Sound.play('fout');
      if (state.superBounces > (before.superBounces || 0)) Sound.play('pop');
      if (state.collected > seen) { seen = state.collected; Sound.play('ster'); }
    }
    draw(); hud(); A?.ui(state, kit);
    if (state.finished) { finish(); return; }
    frame = requestAnimationFrame(tick);
  }
  function hud() {
    const s = state, tramp = game === 'trampoline', A = extra();
    if (A) {
      const h = A.hud(s);
      $('#st-main').textContent = h.main; $('#st-main').setAttribute('aria-label', h.mainLabel);
      $('#st-stars').textContent = h.stars; $('#st-progress').textContent = h.progress;
      if ($('#st-message').textContent !== h.message) $('#st-message').textContent = h.message;
      $('#st-jump').hidden = !h.jump; $('#st-jump').disabled = paused || s.countdown > 0 || !!h.jumpDisabled;
      if ($('#st-stick')) $('#st-stick').hidden = !h.pad;
      return;
    }
    $('#st-main').textContent = tramp ? `${Math.max(0, Math.ceil(R.TRAMP.duration - s.time))} s` : '❤️'.repeat(s.hearts) + '🤍'.repeat(3 - s.hearts);
    $('#st-stars').textContent = tramp ? `⭐ ${s.collected}` : `⭐ ${s.collected}/${s.total}`;
    $('#st-progress').textContent = tramp ? `Niveau ${s.level}/5` : `${Math.min(100, Math.round(s.player.x / s.length * 100))}%`;
    const text = s.countdown > 0 ? `Start over ${Math.ceil(s.countdown)}…`
      : s.noticeTime > 0 ? s.notice
      : tramp ? (timingNow() ? 'Nu! Druk op Spring!' : 'Sleep de stuurknop. Tik op Spring als je de mat raakt.')
      : s.player.h > 0 ? 'Hop! In de lucht nog een keer = dubbele sprong' : 'Spring over de blokken, pionnen en ballen!';
    if ($('#st-message').textContent !== text) $('#st-message').textContent = text;
    $('#st-jump').disabled = paused || s.countdown > 0;
    $('#st-jump').classList.toggle('now', tramp && timingNow());
  }
  const timingNow = () => state && state.game === 'trampoline' && state.countdown <= 0 && (state.dip > 0 || (state.player.vy < 0 && R.timeToLanding(state.player) <= R.TRAMP.window));

  function finish() {
    document.body.classList.remove('in-speeltuin');
    keys.clear(); listeners?.abort(); $('#st-pause').disabled = true; $('#st-jump').disabled = true;
    const A = extra(), done = A?.result(state), stars = done ? done.stars : R.starsFor(state), id = game;
    if ($('#st-panel')) $('#st-panel').hidden = true;
    // een record telt alleen als de ronde af is (springbaan: finish gehaald)
    const counts = done ? done.counts : id === 'trampoline' || state.success, best = done ? done.best : state.collected;
    const rec = profile.speeltuin.records[id], record = counts && best > (rec?.best || 0);
    if (counts) profile.speeltuin.records[id] = { stars: Math.max(rec?.stars || 0, stars), best: Math.max(rec?.best || 0, best) };
    const reward = stars ? cb.reward?.(stars, id) : null;
    cb.save?.();
    Sound.play(stars ? 'tada' : 'fout');
    const detail = done ? done.detail : id === 'springbaan'
      ? `${state.collected} van de ${state.total} sterren · ${state.hits === 0 ? 'niets geraakt' : state.hits + ' keer geraakt'}`
      : `${state.collected} sterren gevangen · hoogste niveau ${state.best}`;
    let title = stars ? ['', 'Goed gedaan!', 'Heel goed!', 'Super gesprongen!'][stars]
      : id === 'springbaan' ? (state.success ? 'Gehaald!' : 'Oei, je hartjes zijn op') : 'Nog een keer proberen?';
    if (done && stars) title = ['', 'Goed gedaan!', 'Heel goed!', id === 'ballenbak' ? 'Wat een mikker!' : 'Super geklommen!'][stars];
    const tip = done ? done.tip : id === 'springbaan' ? 'Tip: spring als de hindernis bijna bij je is. Bij een hoge toren spring je in de lucht nog een keer.'
      : 'Tip: wacht tot je voeten de mat raken en druk dan pas. De knop licht op als het moment er is.';
    $('#st-result').innerHTML = `<div class="card pk-finish"><h2>${stars ? '⭐'.repeat(stars) : '🛝'}</h2><h3>${title}</h3><p>${detail}</p>${record ? '<b>🎉 Nieuw record!</b>' : ''}
      ${reward ? `<p>+${reward.xp} XP · +${reward.coins} munten · +${stars} ${stars === 1 ? 'ster' : 'sterren'}</p>${reward.extra || ''}` : `<p>${tip}</p>`}
      <div class="row wrap"><button class="btn" id="st-retry" type="button">Nog een keer</button><button class="btn ghost" id="st-lobby" type="button">Andere spelletjes</button></div></div>`;
    $('#st-retry').onclick = start; $('#st-lobby').onclick = lobby;
    $('#st-result').scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }

  /* ---------------------------------------------------------------- tekenen */
  function resize(){Speeltuin3D.resize();}
  function draw(){
    if(!state||!$('#st-canvas'))return;Speeltuin3D.draw(state);
    const count=$('#st-countdown');count.hidden=state.countdown<=0;count.textContent=state.countdown>0?Math.ceil(state.countdown):'';
  }
  // het vraagpaneel van de spellen uit speeltuin-extra.js
  const kit = {
    panel: () => $('#st-panel'), refresh: () => { last = performance.now(); },
  };

  // _state is een testhaakje (zoals World._tick): een browsertest kan zo de baan 'zien' en goed spelen
  return { show, hide, _state: () => state };
})();
