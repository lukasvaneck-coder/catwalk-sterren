/* Het naaiatelier. Een proefontwerp verandert je outfit pas bij Opslaan & aantrekken. */
const Designer = (() => {
  const D = ClothingDesigns;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let profile, callbacks, draft, editingId, activeSticker = -1, dirty = false, returnFocus, theme='free',activePanel='',bagTab='shape',picks={};
  const colorHint = type => type.knit ? knitHint() : type.bril ? brilHint() : draft.pattern === 'rainbow' ? 'Regenboogstof gebruikt alle regenboogkleuren.'
    : type.hint ? type.hint : type.accent ? 'De tweede kleur zie je in de steentjes en versiering.'
    : draft.shape === 'fitted' ? 'Je patroonkleur zit ook in het riempje en het randje onderaan.'
    : draft.pattern === 'plain' ? 'Kies een patroon om ook je tweede kleur te zien.' : 'Tip: tik op een kleurvakje voor elke kleur die je wilt.';
  const colorName = (type, i) => i > 1 ? extraColors()[i - 2][1] : type.bril ? ['Montuur', 'Print'][i] : i ? (type.accent || type.ski ? 'Versierkleur' : 'Patroonkleur') : 'Hoofdkleur';
  // Een tas heeft vier kleuren: stof, patroon, vakjes en hengsel. Een muts of sjaal heeft er drie, een bril vier.
  const extraColors = () => draft.bag ? D.BAG_COLORS : draft.knit ? D.KNIT_COLORS : draft.bril ? D.GLASSES_COLORS : [];
  // De eigen onderdelen van wat je nu bouwt; mutsen, sjaals en brillen werken daarbij hetzelfde.
  const store = () => draft.bag || draft.knit || draft.bril, kit = () => draft.knit ? 'knit' : draft.bril ? 'bril' : '';
  const colors = () => [...draft.c, ...extraColors().map(([key]) => store()[key])];
  function knitHint() {
    const parts = { fur: 'je bont', gnome: 'je rand', hood: 'je rand', flaps: 'je rand', crochet: 'je randje', collar: 'je strik', fox: 'het puntje van de staart' };
    const where = [parts[draft.shape], ...(draft.knit.top && draft.knit.top !== 'none' ? ['wat er bovenop zit'] : []), ...(draft.knit.ends && draft.knit.ends !== 'none' && draft.shape !== 'collar' ? ['de uiteinden'] : [])].filter(Boolean).slice(0, 2);
    return (draft.pattern === 'rainbow' ? 'Je breit met alle regenboogkleuren.' : draft.pattern === 'plain' ? 'Kies een patroon om ook je patroonkleur te zien.' : 'Je patroon is er steek voor steek in gebreid.')
      + (where.length ? ` De versierkleur zit in ${where.join(' en ')}.` : '');
  }
  function brilHint() {
    const b = draft.bril, print = [draft.pattern !== 'plain' && draft.pattern !== 'rainbow' && 'je montuur', b.print !== 'none' && 'je glas'].filter(Boolean);
    return (b.lens === 'rainbow' ? 'Regenboogglas gebruikt alle regenboogkleuren.' : b.lens === 'clear' ? 'Dit glas is bijna doorzichtig. Kies bij je bril ander glas voor meer kleur.' : 'De glaskleur zie je meteen op je neus.')
      + (print.length ? ` De printkleur zit op ${print.join(' en ')}.` : ' Kies een print om ook je printkleur te zien.');
  }
  const BRIL_WORN = { clear: 'Een gewone bril: je ogen zijn goed te zien.', tint: 'Vrolijk gekleurd glas. Je ogen schijnen erdoorheen.', sun: 'Een echte zonnebril. Lekker geheimzinnig!', fade: 'Boven donker, onder licht.', mirror: 'In spiegelglas zie je de wereld, maar niemand ziet je ogen.', rainbow: 'Alle kleuren van de regenboog voor je ogen.' };
  const BAG_TABS = [['shape', '👜', 'Vorm'], ...D.BAG_PARTS.map(p => [p.id, p.emoji === '👜' ? '🪢' : p.emoji, p.name]), ['letter', '🔤', 'Letter']];
  const WORN = { hand: 'Deze tas draag je in je hand.', cross: 'Deze tas hang je over je schouder.', back: 'Deze tas draag je op je rug. In het dorp zie je hem van achteren.' };
  const KNIT_WORN = { hood: 'Al je haar past lekker in de kap. Alleen je pony komt eruit.', crochet: 'Een luchtig hoedje voor een zonnige dag.', silk: 'Een licht sjaaltje voor de zomer.', shawl: 'Deze doek ligt warm over je schouders.' };
  // Een tas, muts, sjaal of bril bouw je in een eigen paneel met tabbladen.
  const builder = () => draft.bag ? { panel: 'bag', icon: '👜', label: 'Tas', title: 'Bouw je tas', parts: D.BAG_PARTS, tabs: BAG_TABS, store: draft.bag }
    : draft.knit ? { panel: 'knit', ...(draft.cat === 'hat' ? { icon: '🧶', label: 'Muts', title: 'Brei je muts' } : { icon: '🧣', label: 'Sjaal', title: 'Brei je sjaal' }), parts: D.knitParts(draft.cat, draft.shape), store: draft.knit }
    : draft.bril ? { panel: 'bril', icon: '👓', label: 'Bril', title: 'Bouw je bril', parts: D.GLASSES_PARTS, store: draft.bril } : null;
  const tabsOf = b => b.tabs || [['shape', b.icon, 'Vorm'], ...b.parts.map(p => [p.id, p.emoji, p.name])];
  const tabButtons = b => tabsOf(b).map(([id, icon, name]) => `<button type="button" class="design-choice" data-bag-tab="${id}" aria-pressed="${id === bagTab}"><span aria-hidden="true">${icon}</span>${name}</button>`).join('');
  // Alleen wat je zelf koos gaat mee naar een ander soort kleding; de standaardkleuren blijven achter.
  function chosen() {
    const own = { ...draft }, standard = D.normalize({ cat: draft.cat, shape: draft.shape });
    own.c = draft.c.map((c, i) => c === standard.c[i] ? null : c); if (draft.pattern === standard.pattern) delete own.pattern;
    const k = kit(); if (k) own[k] = Object.fromEntries(Object.entries(draft[k]).filter(([key, value]) => value !== standard[k][key]));
    return own;
  }
  const choice = (value, label, selected, attr) => `<button type="button" class="design-choice" ${attr}="${esc(value)}" aria-pressed="${selected}">${label}</button>`;
  function show(p, cb, cat = 'top') {
    profile = p; callbacks = cb; activePanel=''; picks = {}; returnFocus = document.activeElement;
    theme=p.designDraft?.theme==='cooking'?'cooking':'free';
    draft = D.normalize(p.designDraft || { cat }); matchTheme(); editingId = p.designDraft?.editingId || null;
    if (!p.customDesigns.some(i => i.id === editingId)) editingId = null;
    dirty = !!p.designDraft; activeSticker = draft.stickers.length - 1;
    render(); $('#design-back').focus();
  }
  function remember() {
    dirty = true; profile.designDraft = { ...draft, editingId, theme }; callbacks.saveDraft();
    $('#design-status').textContent = 'Probeer alles uit. Sla je ontwerp op als het klaar is.';
  }
  function preview() {
    const it = D.item(draft, 'design_preview', profile.id);
    // Skispullen pas je op je skikleding, zodat je je hele pak bij elkaar ziet.
    const outfit = D.outfitWith(D.typeOf(draft).ski && callbacks.skiOutfit?.(it) || profile.outfit, it);
    // Wat onder je jas zit, moet je kunnen zien terwijl je het ontwerpt. Je houdt de jas gewoon aan.
    if (['top', 'bottom', 'dress', 'waist', 'apron'].includes(it.cat)) delete outfit.coat;
    // Oorbellen zitten verstopt onder een knuffelkap.
    if (it.cat === 'ears' && outfit.hat && D.typeOf(profile.customDesigns.find(d => d.id === outfit.hat))?.knit) delete outfit.hat;
    FashionPreview.mount($('#design-model'),{look:profile.look,outfit},{items:{[it.id]:it},beside:it.bag?besideBag:null,focus:it.cat,close:!!(it.knit||it.bril)});
    if (it.bag) {
      let canvas = $('#design-fabric canvas.bag-big');
      if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'bag-big'; canvas.width = canvas.height = 720; $('#design-fabric').replaceChildren(canvas); }
      BagArt.icon(canvas, it);
    } else $('#design-fabric').innerHTML = Avatar.thumb(it, profile.look);
    $('#design-preview-name').textContent = draft.name;
  }
  // Links het poppetje, rechts de tas van dichtbij: allebei boven of naast het gereedschap.
  function besideBag(box) {
    const w = box.right - box.left, h = box.bottom - box.top, size = Math.max(90, Math.min(w * .6, h * .92, 440)), group = Math.min(w, size + h * .55), start = box.left + (w - group) / 2, el = $('#design-fabric');
    Object.assign(el.style, { left: `${start + group - size}px`, top: `${box.top + (h - size) / 2}px`, width: `${size}px`, height: `${size}px` });
    return { ...box, left: start, right: start + group - size - 6, bag: { left: start + group - size, top: box.top + (h - size) / 2, size } };
  }
  function setShape(shape) {
    const standard = D.normalize({ cat: draft.cat, shape: draft.shape }), next = D.normalize({ cat: draft.cat, shape });
    if (draft.name === standard.name) { draft.name = next.name; $('#design-name').value = draft.name; }
    if (draft.bag && draft.bag.handle === standard.bag.handle) draft.bag.handle = next.bag.handle;
    // Een ander model jas begint in zijn eigen maat, tenzij je zelf al een lengte koos.
    for (const key of ['len', 'front']) if (draft[key] === standard[key]) draft[key] = next[key];
    // Een strakke jurk heeft andere lengtes: pak dan de lengte die er het dichtst bij zit.
    if (draft.len) draft.len = D.normalize({ ...draft, shape }).len;
    // Een andere muts, sjaal of bril begint met zijn eigen onderdelen en kleuren, behalve wat je zelf koos.
    const k = kit();
    if (k) {
      draft.c = draft.c.map((c, i) => c === standard.c[i] ? next.c[i] : c); if (draft.pattern === standard.pattern) draft.pattern = next.pattern;
      const own = { ...chosen()[k], ...picks }; draft[k] = D.normalize({ ...draft, shape, [k]: own })[k];
    }
    draft.shape = shape; pressColors(); $('#design-shape').value = shape; renderCut(); $('#design-color-hint').textContent = colorHint(D.typeOf(draft)); remember(); preview();
  }
  const cutRows = () => { const type = D.typeOf(draft); return [['len', 'Lengte', D.lengthsOf(type, draft.shape)], ['front', 'Hoe draag je hem?', type.fronts]].filter(row => row[2]).map(([key, label, list]) => `<div class="design-field" role="group" aria-label="${label}"><span>${label}</span><div class="design-cut">${list.map(([id, name, hint]) => choice(id, name + (hint ? `<small>${hint}</small>` : ''), draft[key] === id, `data-design-${key}`)).join('')}</div></div>`).join(''); };
  function renderCut() {
    $('#design-cuts').innerHTML = cutRows();
    ['len', 'front'].forEach(key => document.querySelectorAll(`[data-design-${key}]`).forEach(b => b.onclick = () => { draft[key] = b.getAttribute('data-design-' + key); pressCut(); remember(); preview(); Sound.play('klik'); }));
  }
  const pressCut = () => ['len', 'front'].forEach(key => document.querySelectorAll(`[data-design-${key}]`).forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-design-' + key) === draft[key])));
  /* De bouwer voor tassen, mutsen, sjaals en brillen: elk knopje toont je eigen ontwerp mét die keuze. */
  function renderBuild() {
    const make = builder(), row = $('.bag-tabs'), known = tabsOf(make).map(t => t[0]).join();
    if (!known.split(',').includes(bagTab)) bagTab = 'shape';
    if (row.dataset.tabs !== known) {
      row.dataset.tabs = known; row.innerHTML = tabButtons(make);
      row.querySelectorAll('[data-bag-tab]').forEach(b => b.onclick = () => { bagTab = b.dataset.bagTab; renderBuild(); $('#design-workspace').scrollTop = 0; b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    }
    row.querySelectorAll('[data-bag-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bagTab === bagTab));
    const box = $('#bag-options'), part = make.parts.find(p => p.id === bagTab), current = bagTab === 'shape' ? draft.shape : make.store[bagTab];
    const options = bagTab === 'shape' ? D.typeOf(draft).shapes : bagTab === 'letter' ? [['', 'Geen'], ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(o => typeof o === 'string' ? [o, o] : o) : part.options;
    box.classList.toggle('bag-letters', bagTab === 'letter');
    const list = bagTab + options.map(o => o[0]);
    if (box.dataset.tab !== list) {
      box.dataset.tab = list; box.innerHTML = options.map(([id, name]) => `<button type="button" class="design-choice" data-bag-option="${id}">${bagTab === 'letter' ? '' : '<canvas width="150" height="150" aria-hidden="true"></canvas>'}<span>${name}</span></button>`).join('');
      box.querySelectorAll('[data-bag-option]').forEach(b => b.onclick = () => {
        if (bagTab === 'shape') setShape(b.dataset.bagOption); else { builder().store[bagTab] = picks[bagTab] = b.dataset.bagOption; remember(); preview(); $('#design-color-hint').textContent = colorHint(D.typeOf(draft)); }
        Sound.play('klik'); renderBuild();
      });
    }
    box.querySelectorAll('[data-bag-option]').forEach(b => {
      const id = b.dataset.bagOption, canvas = b.querySelector('canvas'); b.setAttribute('aria-pressed', id === current); if (!canvas) return;
      const k = kit();
      if (k) {
        // Een ander model toont hoe het begint, met de kleuren die je zelf koos.
        const it = D.item(bagTab === 'shape' ? (id === draft.shape ? draft : { ...chosen(), [k]: { ...chosen()[k], ...picks }, shape: id }) : { ...draft, [k]: { ...draft[k], [bagTab]: id } }, 'kit_option', profile.id);
        if (draft.knit) KnitArt.icon(canvas, it); else GlassesArt.icon(canvas, it, bagTab === 'size'); return;
      }
      const it = D.item(bagTab === 'shape' ? { ...draft, shape: id } : { ...draft, bag: { ...draft.bag, ...(bagTab === 'handle' ? { peek: 'none' } : {}), [bagTab]: id } }, 'bag_option', profile.id);
      BagArt.icon(canvas, it, bagTab === 'size' ? { s: .24, m: .17, l: .1, xl: .03 }[id] : .05);
    });
    $('#bag-worn').textContent = draft.bag ? WORN[BagArt.carry(draft)] : draft.bril ? BRIL_WORN[draft.bril.lens] : KNIT_WORN[draft.shape] || '';
  }
  function surpriseKit() {
    const any = list => list[Math.floor(Math.random() * list.length)], type = D.typeOf(draft), shape = any(type.shapes)[0], tones = [...D.PALETTE].sort(() => Math.random() - .5), k = kit(), own = {};
    extraColors().forEach(([key], i) => own[key] = tones[i + 2]);
    for (const p of draft.bril ? D.GLASSES_PARTS : D.knitParts(draft.cat, shape)) own[p.id] = !['stitch', 'lens'].includes(p.id) && Math.random() < .3 ? p.options[0][0] : any(p.options)[0];
    picks = {}; setShape(shape); draft = D.normalize({ ...draft, c: tones.slice(0, 2), pattern: any(D.patternsOf(type))[0], [k]: own });
    remember(); Sound.play('pop'); render(); $('#bag-surprise')?.focus({ preventScroll: true });
  }
  function surpriseBag() {
    const any = list => list[Math.floor(Math.random() * list.length)], shape = any(D.TYPES.find(t => t.id === 'bag').shapes)[0], tones = [...D.PALETTE].sort(() => Math.random() - .5), bag = { letter: draft.bag.letter };
    // Versiering mag, maar niet alles tegelijk.
    for (const p of D.BAG_PARTS) bag[p.id] = ['charm', 'peek', 'edge', 'close', 'finish'].includes(p.id) && Math.random() < .4 ? p.options[0][0] : any(p.options)[0];
    if (Math.random() < .6) bag.handle = D.BAG_HANDLES[shape] || 'short';
    D.BAG_COLORS.forEach(([key], i) => bag[key] = tones[i + 2]);
    setShape(shape); draft = D.normalize({ ...draft, c: tones.slice(0, 2), pattern: any(D.patternsOf(D.typeOf(draft)))[0], bag });
    remember(); Sound.play('pop'); render(); $('#bag-surprise')?.focus({ preventScroll: true });
  }
  // Het thema bepaalt welke knoppen je ziet; skispullen hebben een eigen thema.
  const THEMES=[['free','✨ Vrij ontwerpen'],['ski','⛷️ Skispullen'],['cooking','🧑‍🍳 In de keuken']];
  const availableTypes=()=>D.TYPES.filter(t=>theme==='cooking'?['apron','hat'].includes(t.id):!!t.ski===(theme==='ski'));
  const availableShapes=type=>type.shapes.filter(s=>theme!=='cooking'||['apron','chefhat'].includes(s[0]));
  function matchTheme(){const ski=!!D.typeOf(draft).ski;if(ski)theme='ski';else if(theme==='ski'||theme==='cooking'&&!['apron','chefhat'].includes(draft.shape))theme='free';}
  function render() {
    const type = D.typeOf(draft), make = builder();
    if (['bag', 'knit', 'bril'].includes(activePanel) && activePanel !== make?.panel) activePanel = make?.panel || 'type';
    $('#designer').dataset.cat = draft.cat;
    $('#designer').innerHTML = `
      <header class="design-header"><button class="btn ghost sm" id="design-back" type="button">← Terug</button><div><p class="eyebrow">JOUW EIGEN COLLECTIE</p><h1 class="h">✂️ Zelf maken</h1></div><span class="design-free">Helemaal gratis</span></header>
      <div class="design-layout">
        <aside class="design-preview card" aria-label="Voorbeeld van jouw ontwerp">
          <span class="design-preview-label">${editingId ? 'ONTWERP AANPASSEN' : 'IN HET NAAIATELIER'}</span>
          <div id="design-model"></div><div id="design-fabric" aria-label="Kledingstuk van dichtbij"></div>
          <b id="design-preview-name"></b><p>Jouw idee. Jouw stijl. ✨</p>
        </aside>
        <div class="design-workspace" id="design-workspace">
          <section class="design-panel card" data-tool="type"><h2>1. Wat ga je maken?</h2><div class="design-themes" aria-label="Ontwerpthema">${THEMES.map(([id,name])=>choice(id,name,theme===id,'data-design-theme')).join('')}</div>
            <div class="design-types">${availableTypes().map(t => choice(t.id, `${t.emoji} ${t.name}`, t === type, 'data-design-type')).join('')}</div>
            <label class="design-field" for="design-shape">Vorm<select id="design-shape">${availableShapes(type).map(s => `<option value="${s[0]}" ${s[0] === draft.shape ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></label>
            <div id="design-cuts"></div>
          </section>
          ${make ? `<section class="design-panel card" data-tool="${make.panel}"><h2>${make.title} <button type="button" class="btn gold sm" id="bag-surprise">🎲 Verras me</button></h2>
            <div class="bag-tabs" role="group" aria-label="Onderdelen van je ${make.label.toLowerCase()}"></div>
            <div id="bag-options"></div><p id="bag-worn" role="status"></p></section>` : ''}
          <section class="design-panel card" data-tool="color"><h2>2. ${type.accent ? 'Kies je kleuren' : 'Geef je stof kleur'}</h2><div class="design-colors">
            ${colors().map((value, i) => `<div><label class="design-color-label" for="design-color-${i}"><input type="color" id="design-color-${i}" value="${value}"><span>${colorName(type, i)}</span></label><div class="design-swatches">${D.PALETTE.map(c => `<button type="button" class="design-swatch" style="--swatch:${c}" data-design-color="${i}" data-color="${c}" aria-label="${colorName(type, i)} ${c}" aria-pressed="${value === c}"></button>`).join('')}</div></div>`).join('')}
          </div>${type.bril ? '<p class="design-hint">Print op je montuur:</p>' : ''}<div class="design-patterns" aria-label="${type.bril ? 'Print op je montuur' : 'Stofpatroon'}">${D.patternsOf(type).map(([id, name, icon]) => choice(id, `<span aria-hidden="true">${icon}</span> ${name}`, draft.pattern === id, 'data-pattern')).join('')}</div><p class="design-hint" id="design-color-hint">${colorHint(type)}</p></section>
          <section class="design-panel card" data-tool="stickers" ${type.stickers === false ? 'hidden' : ''}><h2>3. Plak er iets leuks op <small id="design-sticker-count"></small></h2>
            <div class="design-sticker-palette">${D.STICKERS.map(s => `<button class="design-sticker-add" type="button" data-add-sticker="${s.id}" aria-label="Sticker ${s.name} toevoegen" title="${s.name}">${s.emoji}</button>`).join('')}</div>
            <div id="design-sticker-editor"></div>
          </section>
          <section class="design-panel card" data-tool="name"><h2>${type.stickers === false ? 3 : 4}. Geef je ontwerp een naam</h2><label class="design-field" for="design-name">Naam op het label<input id="design-name" maxlength="32" value="${esc(draft.name)}" autocomplete="off"></label><p class="design-hint">Je ontwerp komt in je eigen kledingkast. Je kunt het dragen bij de jury en op het raceparkours.</p></section>
          <section class="design-panel card" data-tool="library"><div class="design-library-heading"><h2>Mijn ontwerpen <small>${profile.customDesigns.length}/${D.LIMIT}</small></h2><button class="btn ghost sm" type="button" id="design-new">＋ Nieuw</button></div>${profile.customDesigns.length >= D.LIMIT ? '<p class="design-hint" id="design-full">Je kast is vol! Maak je iets nieuws, dan ruimen we het ontwerp op dat je het langst niet hebt gedragen.</p>' : ''}<div class="design-library">${profile.customDesigns.length ? [...profile.customDesigns].reverse().map(it => `<div class="design-saved-card"><button class="design-saved${it.id === editingId ? ' selected' : ''}" type="button" data-edit-design="${it.id}" aria-label="${esc(it.name)} aanpassen">${Avatar.thumb(it, profile.look)}<span>${esc(it.name)}</span><small>✎ Aanpassen</small></button><button type="button" class="btn ghost sm" data-delete-design="${it.id}" aria-label="${esc(it.name)} verwijderen">Verwijderen</button></div>`).join('') : '<p class="design-hint">Hier komen jouw zelfgemaakte kledingstukken te hangen.</p>'}</div></section>
        </div>
      </div>
      <nav class="design-dock" aria-label="Ontwerpgereedschap">${[['type','👗','Kleding'],...(make?[[make.panel,make.icon,make.label]]:[]),['color','🎨','Kleur'],['stickers','✨','Stickers'],['name','🏷️','Naam'],['library','🧺','Collectie']].map(([id,icon,label])=>`<button type="button" data-design-panel="${id}" aria-pressed="${activePanel===id}" ${id==='stickers'&&type.stickers===false?'disabled':''}><span>${icon}</span>${label}</button>`).join('')}</nav>
      <footer class="design-footer"><p id="design-status" role="status">${editingId ? 'Pas je ontwerp aan, of bewaar een nieuwe versie.' : 'Kies, kleur en versier. Je paspop verandert meteen mee!'}</p><div class="row"><button class="btn ghost sm" id="design-copy" type="button" ${editingId ? '' : 'hidden'}>Bewaar als nieuw</button><button class="btn" id="design-save" type="button">Opslaan & aantrekken ✨</button></div></footer>`;
    $('#design-back').onclick = () => { callbacks.exit(); if (returnFocus?.isConnected) returnFocus.focus(); };
    document.querySelectorAll('[data-design-theme]').forEach(b=>b.onclick=()=>{if(editingId&&!dirty)editingId=null;const was=draft;theme=b.dataset.designTheme;if(theme==='cooking'&&!['apron','chefhat'].includes(draft.shape))draft=D.normalize({...chosen(),cat:'apron',shape:'apron',name:''});else if(!!D.typeOf(draft).ski!==(theme==='ski'))draft=D.normalize({...chosen(),cat:theme==='ski'?'skijacket':'top',shape:null,name:''});if(draft!==was)editingId=null;remember();render();});
    document.querySelectorAll('[data-design-type]').forEach(b => b.onclick = () => {
      if (type.id === b.dataset.designType) return;
      // Een ander soort kleding is een nieuw ontwerp: je bewaarde jas verandert niet in een jurk.
      editingId = null; picks = {};
      draft = D.normalize({ ...chosen(), cat: b.dataset.designType, shape: theme==='cooking'?(b.dataset.designType==='hat'?'chefhat':'apron'):null, name: '' });
      // Een tas, muts, sjaal of bril bouw je in een eigen paneel; daar ga je meteen heen.
      if (builder()) { activePanel = builder().panel; bagTab = 'shape'; } remember(); render();
      $(builder() ? '[data-bag-tab="shape"]' : `[data-design-type="${b.dataset.designType}"]`).focus();
    });
    $('#design-shape').onchange = e => { setShape(e.target.value); if (builder()) renderBuild(); };
    renderCut();
    if (make) $('#bag-surprise').onclick = draft.bag ? surpriseBag : surpriseKit;
    $('#design-name').oninput = e => { draft.name = e.target.value; remember(); $('#design-preview-name').textContent = draft.name || 'Mijn ontwerp'; };
    colors().forEach((_, i) => $('#design-color-' + i).oninput = e => setColor(i, e.target.value));
    document.querySelectorAll('[data-design-color]').forEach(b => b.onclick = () => setColor(+b.dataset.designColor, b.dataset.color));
    document.querySelectorAll('[data-pattern]').forEach(b => b.onclick = () => {
      draft.pattern = b.dataset.pattern; remember(); preview();
      document.querySelectorAll('[data-pattern]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#design-color-hint').textContent = colorHint(type);
    });
    document.querySelectorAll('[data-add-sticker]').forEach(b => b.onclick = () => {
      if (draft.stickers.length >= D.STICKER_LIMIT) return;
      const offset = draft.stickers.length % 3 * 15;
      draft.stickers.push({ kind: b.dataset.addSticker, x: 35 + offset, y: 40 + offset, size: 22, rotation: 0 });
      activeSticker = draft.stickers.length - 1; remember(); renderStickers(); preview();
      $('#design-sticker-editor [aria-pressed="true"]').focus();
    });
    document.querySelectorAll('[data-edit-design]').forEach(b => b.onclick = () => switchDraft(() => {
      const it = profile.customDesigns.find(i => i.id === b.dataset.editDesign);
      draft = D.normalize(it); matchTheme(); editingId = it.id; activeSticker = draft.stickers.length - 1;
    }));
    document.querySelectorAll('[data-delete-design]').forEach(b=>b.onclick=()=>confirmRemove(b.dataset.deleteDesign,b));
    $('#design-new').onclick = () => switchDraft(() => { draft = D.normalize({ cat: type.id,shape:theme==='cooking'?draft.shape:null }); editingId = null; activeSticker = -1; });
    $('#design-save').onclick = () => commit(false);
    $('#design-copy').onclick = () => commit(true);
    const panels=[...document.querySelectorAll('#design-workspace>.design-panel')];
    const close=document.createElement('button');close.type='button';close.id='design-panel-close';close.className='btn ghost sm';close.textContent='✕';close.setAttribute('aria-label','Gereedschap sluiten');$('#design-workspace').prepend(close);
    close.onclick=()=>openPanel('');
    document.querySelectorAll('[data-design-panel]').forEach(b=>b.onclick=()=>openPanel(activePanel===b.dataset.designPanel?'':b.dataset.designPanel));
    $('#design-workspace').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();openPanel('');}};
    $('#design-save').textContent='💾 Bewaar';$('#design-save').setAttribute('aria-label','Opslaan en aantrekken');
    panels.find(p=>p.dataset.tool==='name').append($('#design-copy'));
    if(activePanel==='stickers'&&type.stickers===false)activePanel='type';
    $('#designer').dataset.notice='';
    renderStickers(); preview(); if (make) renderBuild(); openPanel(activePanel,false);
  }
  function openPanel(id,focus=true){
    if(id&&id===builder()?.panel&&activePanel!==id)renderBuild();
    activePanel=id;$('#designer').dataset.panel=id;$('#design-workspace').hidden=!id;
    document.querySelectorAll('#design-workspace>.design-panel').forEach(p=>p.classList.toggle('design-panel-active',p.dataset.tool===id));
    document.querySelectorAll('[data-design-panel]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.designPanel===id)));
    $('#design-workspace').scrollTop=0;
    requestAnimationFrame(()=>FashionPreview.layout('design-model'));
    if(focus){if(id)$('#design-panel-close').focus();else document.querySelector('[data-design-panel]')?.focus();}
  }
  function confirmRemove(id,trigger){
    const item=profile.customDesigns.find(it=>it.id===id);if(!item)return;
    const dialog=document.createElement('dialog');dialog.className='hair-delete-dialog';dialog.setAttribute('aria-labelledby','design-delete-title');dialog.setAttribute('aria-describedby','design-delete-message');
    dialog.innerHTML='<h2 id="design-delete-title">Ontwerp verwijderen?</h2><p id="design-delete-message"></p><p data-delete-detail></p><p data-delete-error role="alert"></p><div class="row"><button type="button" class="btn ghost" data-delete-cancel>Toch houden</button><button type="button" class="btn" data-delete-confirm>Ja, verwijderen</button></div>';
    dialog.querySelector('#design-delete-message').textContent='Weet je zeker dat je „'+item.name+'” uit je collectie wilt verwijderen?';
    const worn=[...Object.values(profile.outfit),...Object.values(profile.parkour?.dadOutfit||{}),...Object.values(profile.ski?.outfit||{})].includes(id);
    dialog.querySelector('[data-delete-detail]').textContent=(worn?'Dit ontwerp is in gebruik en wordt ook uit de outfit gehaald. Voor kleding en schoenen komt er een basisstuk terug. ':'')+(editingId===id&&dirty?'Ook je onopgeslagen aanpassingen aan dit ontwerp verdwijnen.':'');
    const close=()=>{dialog.close();dialog.remove();if(trigger.isConnected)trigger.focus();};
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.querySelector('[data-delete-cancel]').onclick=close;
    dialog.querySelector('[data-delete-confirm]').onclick=()=>{
      const result=callbacks.remove(id);
      if(result.error){dialog.querySelector('[data-delete-error]').textContent=result.error;return;}
      if(editingId===id){picks={};draft=D.normalize({cat:D.typeOf(draft).id,shape:theme==='cooking'?draft.shape:null});editingId=null;dirty=false;activeSticker=-1;}
      const scroll=$('#design-workspace').scrollTop;close();render();$('#design-workspace').scrollTop=scroll;
      $('#design-status').textContent='„'+item.name+'” is uit je collectie verwijderd.';$('#design-new').focus({preventScroll:true});
    };
    document.body.append(dialog);dialog.showModal();dialog.querySelector('[data-delete-cancel]').focus();
  }
  function pressColors() {
    if (!kit()) return;
    colors().forEach((value, i) => { $('#design-color-' + i).value = value; document.querySelectorAll(`[data-design-color="${i}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.color === value)); });
    document.querySelectorAll('[data-pattern]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pattern === draft.pattern)); $('#design-color-hint').textContent = colorHint(D.typeOf(draft));
  }
  function setColor(index, color) {
    if (index > 1) store()[extraColors()[index - 2][0]] = picks[extraColors()[index - 2][0]] = color; else draft.c[index] = color; $('#design-color-' + index).value = color;
    document.querySelectorAll(`[data-design-color="${index}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.color === color));
    remember(); preview();
  }
  function renderStickers() {
    const s = draft.stickers[activeSticker];
    $('#design-sticker-count').textContent = `${draft.stickers.length}/${D.STICKER_LIMIT}`;
    document.querySelectorAll('[data-add-sticker]').forEach(b => b.disabled = draft.stickers.length >= D.STICKER_LIMIT);
    const ranges = [['x', 'Links ↔ rechts', 0, 100], ['y', 'Boven ↔ onder', 0, 100], ['size', 'Grootte', 12, 42], ['rotation', 'Draaien', -180, 180]];
    $('#design-sticker-editor').innerHTML = draft.stickers.length ? `<div class="design-sticker-list">${draft.stickers.map((st, i) => choice(i, `${D.STICKERS.find(x => x.id === st.kind).emoji} ${i + 1}`, i === activeSticker, 'data-sticker-index')).join('')}<button class="btn ghost sm" id="design-remove-sticker" type="button">Verwijder sticker</button></div>${s ? `<div class="design-ranges">${ranges.map(([key, label, min, max]) => `<label for="design-sticker-${key}">${label}<output id="design-value-${key}">${s[key]}${key === 'rotation' ? '°' : ''}</output><input type="range" id="design-sticker-${key}" min="${min}" max="${max}" step="1" value="${s[key]}" data-sticker-key="${key}"></label>`).join('')}</div>` : ''}<p class="design-hint">Kies een geplakte sticker en schuif hem op zijn plek. Stickers blijven op de ${draft.bag ? 'tas' : 'stof'}${draft.cat === 'shoes' ? ' en verschijnen op beide schoenen' : ''}.</p>` : '<p class="design-hint">Tik op een sticker. Daarna kun je hem verschuiven, draaien en groter maken. Maximaal vijf per kledingstuk.</p>';
    document.querySelectorAll('[data-sticker-index]').forEach(b => b.onclick = () => { activeSticker = +b.dataset.stickerIndex; renderStickers(); $(`[data-sticker-index="${activeSticker}"]`).focus(); });
    document.querySelectorAll('[data-sticker-key]').forEach(input => input.oninput = () => {
      const key = input.dataset.stickerKey; s[key] = +input.value;
      $('#design-value-' + key).textContent = input.value + (key === 'rotation' ? '°' : ''); remember(); preview();
    });
    if ($('#design-remove-sticker')) $('#design-remove-sticker').onclick = () => {
      draft.stickers.splice(activeSticker, 1); activeSticker = draft.stickers.length - 1; remember(); renderStickers(); preview();
      (document.querySelector('#design-sticker-editor [aria-pressed="true"]') || $('[data-add-sticker]')).focus();
    };
  }
  function switchDraft(change) {
    if (dirty && !window.confirm('Je hebt dit ontwerp nog niet in je kast opgeslagen. Wil je een ander ontwerp openen?')) return;
    picks = {}; change(); dirty = false; delete profile.designDraft; callbacks.saveDraft(); activePanel=builder()?.panel||'type';bagTab='shape';render();
    $('#design-workspace').scrollTop = 0; $(builder() ? '[data-bag-tab][aria-pressed="true"]' : '#design-shape').focus();
  }
  function commit(copy) {
    draft = D.normalize(draft);
    const result = callbacks.commit(draft, copy ? null : editingId, editingId);
    if (result.error) { $('#designer').dataset.notice='error';$('#design-status').textContent = result.error; return; }
    editingId = result.item.id; dirty = false; activePanel=''; render();$('#designer').dataset.notice='saved';
    $('#design-status').textContent = (D.typeOf(draft).ski ? 'Opgeslagen! Je draagt het ook op de skipiste. ⛷️' : 'Opgeslagen! Je draagt jouw ontwerp. Je vindt het ook in je kledingkast.')
      + (result.removed ? ` Je kast was vol, dus „${result.removed.name}” is opgeruimd.` : '');
    $('#design-save').focus(); Sound.play('pop');
  }
  return { show };
})();
