/* Skikleding op de piste: huurspullen, welke eigen kleren mee mogen en veilig opgeslagen skioutfits. */
const SkiGear = (() => {
  const D = ClothingDesigns;
  // Wie nog niets ontworpen heeft, leent dit setje. Huurspullen staan niet in de kast of de winkel.
  const RENTAL = Object.fromEntries([
    ['hat', 'skihelmet', 'skihelm', 'Huurhelm', ['#f5d568', '#263c76']],
    ['coat', 'skijacket', 'skijas', 'Huurjas', ['#4f9fd0', '#ffffff']],
    ['bottom', 'skipants', 'skipants', 'Huurbroek', ['#263c76', '#f5d568']],
    ['dress', 'skisuit', 'skisuit', 'Huurpak', ['#4f9fd0', '#f5d568']],
    ['shoes', 'skiboots', 'skiboot', 'Huurschoenen', ['#ffffff', '#4f9fd0']],
    ['hand', 'skis', 'carver', 'Huurski’s', ['#f5d568', '#263c76']],
  ].map(([slot, cat, shape, name, c]) => {
    const it = { ...D.item({ cat, shape, c, pattern: 'plain', name }, 'ski_huur_' + slot, 'huur'), name, rental: true };
    ITEM_BY_ID[it.id] = it; return [slot, it];
  }));
  const BASE_TOP = 'top_tshirt_wit';
  // De tabbladen in het skihuis, met het ontwerp dat er bij hoort. "need" kan niet uit.
  const SLOTS = [
    { slot: 'coat', icon: '🧥', name: 'Jas', make: 'skijacket' }, { slot: 'bottom', icon: '👖', name: 'Broek', make: 'skipants' },
    { slot: 'dress', icon: '🎽', name: 'Skipak', make: 'skisuit' }, { slot: 'hat', icon: '⛑️', name: 'Helm', make: 'skihelmet', need: true },
    { slot: 'shoes', icon: '🥾', name: 'Schoenen', make: 'skiboots', need: true }, { slot: 'hand', icon: '🎿', name: 'Ski’s', make: 'skis', need: true },
    { slot: 'glasses', icon: '🥽', name: 'Bril', make: 'glasses' }, { slot: 'neck', icon: '🧣', name: 'Sjaal', make: 'neck' }, { slot: 'top', icon: '👕', name: 'Onder je jas', make: 'top', need: true },
  ];
  const FREE = ['top', 'glasses', 'neck'];
  const isSki = it => !!D.typeOf(it)?.ski;
  const fits = (slot, it) => it?.cat === slot && (FREE.includes(slot) || it.rental || (it.custom ? isSki(it) : slot === 'hat' && it.shape === 'helmet'));
  const mine = (p, it) => it.rental || ((!it.custom || it.ownerId === p.id) && p.owned.includes(it.id));
  const allowed = (p, slot, id) => { const it = ITEM_BY_ID[id]; return !!it && fits(slot, it) && mine(p, it); };
  const items = (p, slot) => [...(RENTAL[slot] ? [RENTAL[slot]] : []), ...ITEMS.filter(it => fits(slot, it) && mine(p, it)).sort((a, b) => !!b.custom - !!a.custom || a.lvl - b.lvl || a.name.localeCompare(b.name))];

  /* Iets aantrekken (of met null uitdoen). Een pak vervangt jas en broek; een jas of broek vervangt het pak. */
  function wear(p, outfit, slot, id) {
    const next = { ...outfit };
    if (id) next[slot] = id; else delete next[slot];
    if (id && slot === 'dress') { delete next.coat; delete next.bottom; delete next.top; }
    if (id && ['coat', 'bottom', 'top'].includes(slot)) delete next.dress;
    // Pak uit, of alleen een broek gekozen? Dan hangt er een jas voor je klaar. Zonder jas skiën mag ook.
    if (outfit.dress && (id ? slot === 'bottom' || slot === 'top' : slot === 'dress')) next.coat = RENTAL.coat.id;
    return tidy(p, next);
  }
  function tidy(p, outfit) {
    const next = {};
    for (const { slot } of SLOTS) if (allowed(p, slot, outfit[slot])) next[slot] = outfit[slot];
    if (next.dress) { delete next.coat; delete next.bottom; delete next.top; }
    else {
      if (!next.bottom) next.bottom = RENTAL.bottom.id;
      if (!next.top) next.top = allowed(p, 'top', p.outfit?.top) ? p.outfit.top : BASE_TOP;
    }
    for (const slot of ['hat', 'shoes', 'hand']) if (!next[slot]) next[slot] = RENTAL[slot].id;
    return next;
  }
  const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
  function normalize(p) {
    const old = p.ski && typeof p.ski === 'object' ? p.ski : {}, records = {}, s = old.records?.slalom, v = old.records?.vrij;
    if (s && num(s.best, 10, 900)) records.slalom = { best: s.best, stars: num(s.stars, 0, 3) ? Math.floor(s.stars) : 0, missed: num(s.missed, 0, 99) ? Math.floor(s.missed) : 0 };
    if (v && num(v.top, 0, 200)) records.vrij = { top: v.top, turns: num(v.turns, 0, 999) ? Math.floor(v.turns) : 0, stars: num(v.stars, 0, 3) ? Math.floor(v.stars) : 0 };
    p.ski = { outfit: tidy(p, old.outfit && typeof old.outfit === 'object' ? old.outfit : { coat: RENTAL.coat.id }), records };
    if (old.wacht && typeof old.wacht === 'object') p.ski.wacht = old.wacht;
    return p.ski;
  }
  /* Het hele poppetje: skikleding met je eigen kapsel, make-up en oorbellen. */
  const PERSON = ['hair', 'ears', 'mk_eyes', 'mk_lips', 'mk_blush', 'mk_face'];
  const complete = (p, outfit = p.ski.outfit) => ({ ...Object.fromEntries(PERSON.filter(k => p.outfit[k]).map(k => [k, p.outfit[k]])), ...outfit });
  return { RENTAL, SLOTS, items, allowed, wear, tidy, normalize, complete, isSki };
})();
