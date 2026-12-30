/* Binnenspeeltuin: Klimrek-doolhof en Ballenbak-mikken. Teksten, toetsen en uitslag; de regels staan in
   klimrek-rules.js en ballenbak-rules.js. speeltuin.js regelt lobby, pauze, beloning en opslaan,
   en speeltuin-3d.js tekent het speelveld en de poppetjes en handelt tikken en vegen af. */
const SpeeltuinExtra = (() => {
  const K = KlimrekRules, B = BallenbakRules;
  const HINTS = { BAL: '⚽', ZON: '☀️', VIS: '🐟', KAT: '🐱', BOS: '🌳', TAS: '👜', KIP: '🐔', POP: '🪆',
    STER: '⭐', BOOT: '⛵', HUIS: '🏠', TENT: '⛺', SPEL: '🎲', BLOK: '🧱', KAAS: '🧀', ROOS: '🌹' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const games = [
    { id: 'klimrek', icon: '🧗', sprite: 'klimrek', name: 'Klimrek-doolhof',
      desc: 'Klim door het doolhof naar de golvende glijbaan rechtsboven. Pak onderweg de letters: dat is de code voor de extra lange glijbaan! Het klimrek verandert soms. Op de glijbaan spring je over de jongetjes die naar boven klimmen.',
      rules: ['⭐ Beneden gekomen', '⭐ Code goed = extra lange glijbaan', '⭐ Hoogstens één jongetje geraakt'],
      help: 'Veeg of tik naar een vakje om te klimmen. Tik op de glijbaan of op Spring om te springen. Tik op Pauze voor een rustmoment.',
      modes: [['klein', '▶ Makkelijk', 'Letters in elke volgorde'], ['groot', '▶ Woordpuzzel', 'Leg zelf het woord']] },
    { id: 'ballenbak', icon: '🎯', sprite: 'doelbak', name: 'Ballenbak-mikken',
      desc: 'Tik op een doel of veeg de bal omhoog. In de bak is 1 punt, op het hoofd van papa of mama 2 punten! Je hebt 45 seconden. Drie keer achter elkaar mis? Dan komt er een ballenregen en ben je 3 seconden kwijt.',
      rules: ['⭐⭐⭐ 30 punten', '⭐⭐ 16 punten', '⭐ 6 punten'], unit: 'punten',
      help: 'Tik op de bak of op papa of mama om te mikken. Je kunt ook omhoog vegen: een snelle veeg gaat verder. Tik op Pauze voor een rustmoment.',
      parents: [['papa', '👨 Papa'], ['mama', '👩 Mama']] },
  ];

  /* ================================================================ Klimrek-doolhof */
  let panelPhase = '', answer = [];
  const dirKeys = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' };
  const klimrek = {
    moveKeys: dirKeys, canvasClass: 'run',
    label: 'Klimrek-doolhof. Veeg of tik naar een vakje. Tik op de glijbaan om te springen.',
    create(seed, opts) { panelPhase = ''; answer = []; return K.create(seed, opts.mode); },
    controls: () => `<div class="pk-arrows st-pad"><button data-move="up" aria-label="Omhoog" type="button">↑</button><button data-move="left" aria-label="Links" type="button">←</button><button data-move="down" aria-label="Omlaag" type="button">↓</button><button data-move="right" aria-label="Rechts" type="button">→</button></div>
      <button class="btn mint" id="st-jump" type="button" hidden>Spring ⤴</button>`,
    press: s => K.press(s),
    nudge: (s, dir) => K.queue(s, dir),
    step: (s, dt, input) => K.step(s, dt, input),
    input(keys) { const dir = [...keys].reverse().find(k => K.DIRS[k]); return { dir }; },
    keyDown(s, key, repeat) {
      if ([' ', 'Enter'].includes(key) && !repeat && s.phase === 'slide') { K.press(s); return true; }
      if (dirKeys[key] && !repeat) K.queue(s, dirKeys[key]);            // ook een heel korte tik telt als stap
      return !!dirKeys[key];
    },
    sound: e => ({ letter: 'ster', ster: 'ster', code: 'tada', fout: 'fout', boem: 'fout', hop: 'klik', shift: 'pop', bonk: 'klik' }[e]),
    hud(s) {
      const got = s.letters.filter(l => l.got).length, slide = s.phase === 'slide' || s.phase === 'done';
      const sl = s.slide;
      return { pad: !slide,
        main: slide ? `💥 ${sl.hits}` : `🔤 ${got}/${s.letters.length}`, mainLabel: slide ? 'Jongetjes geraakt' : 'Letters',
        stars: slide ? `⭐ ${sl.collected}/${sl.total}` : (s.mode === 'klein' ? 'Makkelijk' : 'Woordpuzzel'),
        progress: slide ? `${Math.min(100, Math.round(sl.x / sl.length * 100))}%` : (s.long ? 'Extra lang!' : 'Doolhof'),
        message: s.countdown > 0 ? `Start over ${Math.ceil(s.countdown)}…` : s.noticeTime > 0 ? s.notice
          : K.warning(s) ? 'Let op! Het klimrek gaat veranderen…'
          : slide ? 'Tik om over de jongetjes te springen!'
          : K.allLetters(s) ? 'Alle letters! Klim naar de glijbaan rechtsboven ↗' : 'Zoek de letters en klim naar de glijbaan rechtsboven ↗',
        jump: slide,
      };
    },
    ui(s, kit) {
      const panel = kit.panel(), phase = s.phase === 'gate' || s.phase === 'code' ? s.phase + s.tries : '';
      if (phase === panelPhase) return;
      panelPhase = phase; panel.hidden = !phase;
      if (!phase) { panel.innerHTML = ''; return; }
      if (s.phase === 'gate') {
        const got = s.letters.filter(l => l.got).length;
        panel.innerHTML = `<h2>🛝 De glijbaan!</h2><p>Je hebt ${got} van de ${s.letters.length} letters. Met alle letters gaat de <b>extra lange glijbaan</b> open.</p>
          <div class="row wrap"><button class="btn ghost" id="st-gate-search" type="button">🔍 Letters zoeken</button><button class="btn" id="st-gate-slide" type="button">🛝 Toch glijden</button></div>`;
        panel.querySelector('#st-gate-search').onclick = () => { K.leaveGate(s, false); kit.refresh(); };
        panel.querySelector('#st-gate-slide').onclick = () => { K.leaveGate(s, true); kit.refresh(); };
        panel.querySelector('#st-gate-slide').focus();
        return;
      }
      answer = [];
      const tiles = s.order.map((ch, i) => ({ ch, i })).sort((a, b) => ((a.i * 7 + 3) % 5) - ((b.i * 7 + 3) % 5));
      const draw = () => {
        panel.innerHTML = `<h2>🔐 Leg het woord! <span aria-hidden="true">${HINTS[s.word] || ''}</span></h2>
          <p>Tik de letters in de goede volgorde. ${s.tries ? `Nog ${K.TRIES - s.tries} ${K.TRIES - s.tries === 1 ? 'poging' : 'pogingen'}.` : 'Je hebt drie pogingen.'}</p>
          <div class="st-word" aria-label="Jouw woord">${s.word.split('').map((_, i) => `<span>${answer[i] ? esc(answer[i].ch) : ''}</span>`).join('')}</div>
          <div class="st-tiles">${tiles.map(t => `<button type="button" class="st-tile" data-tile="${t.i}" ${answer.includes(t) ? 'disabled' : ''}>${esc(t.ch)}</button>`).join('')}</div>
          <button class="btn ghost sm" id="st-word-clear" type="button">↺ Opnieuw leggen</button>`;
        panel.querySelectorAll('[data-tile]').forEach(b => b.onclick = () => {
          answer.push(tiles.find(t => t.i === +b.dataset.tile));
          if (answer.length < s.word.length) { draw(); panel.querySelector('.st-tile:not([disabled])')?.focus(); return; }
          const ok = K.answer(s, answer.map(t => t.ch).join(''));
          answer = []; kit.refresh();
          if (ok === false && s.phase === 'code') { panelPhase = ''; klimrek.ui(s, kit); panel.querySelector('.st-word')?.classList.add('wrong'); }
        });
        panel.querySelector('#st-word-clear').onclick = () => { answer = []; draw(); };
      };
      draw(); panel.querySelector('.st-tile')?.focus();
    },
    result(s) {
      const got = s.letters.filter(l => l.got).length, sl = s.slide;
      return { stars: K.starsFor(s), best: sl.collected, counts: true,
        detail: `${got} van de ${s.letters.length} letters · ${s.long ? 'extra lange glijbaan' : 'gewone glijbaan'} · ${sl.hits === 0 ? 'geen jongetje geraakt' : sl.hits + ' ' + (sl.hits === 1 ? 'jongetje' : 'jongetjes') + ' geraakt'} · ${sl.collected} sterren`,
        tip: s.long ? 'Tip: spring net voordat een jongetje bij je is. Dan vlieg je er mooi overheen.' : 'Tip: pak alle letters voordat je naar de glijbaan gaat. Dan mag je op de extra lange glijbaan!' };
    },
  };

  /* ================================================================ Ballenbak-mikken */
  let aim = { x: 0, d: B.BB.bak.d };                                   // pijltjes op het toetsenbord
  const ballenbak = {
    canvasClass: 'tramp', moveKeys: dirKeys,
    label: 'Ballenbak-mikken. Veeg de bal omhoog om te gooien.',
    create(seed, opts) { aim = { x: 0, d: B.BB.bak.d }; return B.create(seed, opts.parent); },
    controls: () => `<button class="btn mint" id="st-jump" type="button">Gooi 🎯</button>`,
    press(s) { return B.throwBall(s, aim.x, aim.d); },
    input(keys) { return { left: keys.has('left'), right: keys.has('right'), up: keys.has('up'), down: keys.has('down') }; },
    step(s, dt, input) {
      aim.x = Math.max(-1.2, Math.min(1.2, aim.x + ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 1.1 * dt));
      aim.d = Math.max(.1, Math.min(1.25, aim.d + ((input.up ? 1 : 0) - (input.down ? 1 : 0)) * .8 * dt));
      B.step(s, dt);
    },
    keyDown(s, key, repeat) {
      if ([' ', 'Enter'].includes(key)) { if (!repeat) ballenbak.press(s); return true; }
      return !!dirKeys[key];
    },
    sound: e => ({ gooi: 'klik', bak: 'ster', hoofd: 'pop', mis: 'fout', regen: 'fout' }[e]),
    hud(s) {
      return { main: `${Math.max(0, Math.ceil(B.BB.duration - s.time))} s`, mainLabel: 'Tijd', stars: `🎯 ${s.score} ${s.score === 1 ? 'punt' : 'punten'}`,
        progress: `Raak ${s.hits}/${s.throws}`,
        message: s.countdown > 0 ? `Start over ${Math.ceil(s.countdown)}…` : s.rain > 0 ? `Ballenregen! Nog ${Math.ceil(s.rain)} s wachten…`
          : s.noticeTime > 0 ? s.notice : `Tik of veeg naar de bak (1 punt) of ${s.parent === 'mama' ? 'mama' : 'papa'}s hoofd (2 punten)!`,
        jump: true, jumpDisabled: !B.canThrow(s) };
    },
    ui() {},
    result(s) {
      return { stars: B.starsFor(s), best: s.score, counts: true,
        detail: `${s.score} ${s.score === 1 ? 'punt' : 'punten'} · ${s.hits} van de ${s.throws} raak · ${s.heads}× op het hoofd${s.rains ? ` · ${s.rains}× ballenregen` : ''}`,
        tip: 'Tip: veeg rustig in de richting van de bak. Een snelle veeg gaat verder, dus voor het hoofd veeg je iets harder.' };
    },
  };

  return { games, adapters: { klimrek, ballenbak } };
})();
