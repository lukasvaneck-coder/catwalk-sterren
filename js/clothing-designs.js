/* Eigen kleding: begrensde ontwerpdata en dezelfde catalogus voor kast, jury en races. */
const ClothingDesigns = (() => {
  const LIMIT = 200, STICKER_LIMIT = 5;
  // Jassen draag je over je kleding heen. 2D (avatar.js) en 3D (dressing-coat.js) lezen dezelfde onderdelen.
  const COATS = {
    puffer: { len: 'mid', art: 'J2', hood: 1, quilt: 1, zip: 1, stand: 1, pockets: 1 },
    parka: { len: 'mid', art: 'J2', hood: 1, fur: 'hood', zip: 1, pockets: 1 },
    wool: { len: 'long', art: 'J3', lapels: 1, buttons: 1, pockets: 1 },
    duffel: { len: 'mid', art: 'J2', hood: 1, toggles: 1, pockets: 1 },
    teddy: { len: 'mid', art: 'J3', lapels: 1, buttons: 1, fluffy: 1 },
    rain: { len: 'mid', art: 'J2', hood: 1, buttons: 1, pockets: 1, shine: 1 },
    trench: { len: 'long', art: 'J3', lapels: 1, buttons: 2, belt: 1, pockets: 1 },
    denim: { len: 'short', art: 'J1', collar: 1, buttons: 1, stitch: 1, front: 'open' },
    biker: { len: 'short', art: 'J3', lapels: 1, zip: 1, shine: 1 },
    bomber: { len: 'short', art: 'J1', stand: 1, rib: 1, zip: 1 },
    summer: { len: 'short', art: 'J3', lapels: 1, buttons: 1, sleeve: 'short', front: 'open' },
    kimono: { len: 'long', art: 'J3', sleeve: 'wide', band: 1, front: 'open' },
    royal: { len: 'long', art: 'J3', fur: 'all', clasp: 1, front: 'open' },
    // Ski-jassen (ski): een schouderstuk en mouwstrepen in de tweede kleur, en je skipas aan je mouw.
    skijas: { len: 'short', art: 'J2', ski: 1, hood: 1, zip: 1, stand: 1, pockets: 1, yoke: 1 },
    skidons: { len: 'short', art: 'J2', ski: 1, quilt: 1, zip: 1, stand: 1, pockets: 1, sleeveband: 1 },
    skianorak: { len: 'mid', art: 'J2', ski: 1, hood: 1, fur: 'hood', stand: 1, halfzip: 1, pouch: 1, band: 0, sleeveband: 1, chevron: 1 },
  };
  const COAT_LENGTHS = [['short', 'Kort', 'tot je heupen'], ['mid', 'Middellang', 'tot boven je knie'], ['long', 'Lang', 'tot over je knie']];
  const COAT_FRONTS = [['closed', 'Dicht'], ['open', 'Open']];
  const DRESS_LENGTHS = [['normal', 'Kort', 'boven je knie'], ['knee', 'Op de knie', 'tot je knie'], ['midi', 'Over de knie', 'tot je kuit'], ['maxi', 'Extra lang', 'tot je enkels']];
  // Een strakke jurk heeft drie eigen lengtes.
  const FITTED_LENGTHS = [['normal', 'Kort', 'net boven je knie'], ['midi', 'Halflang', 'net over je knie'], ['maxi', 'Heel lang', 'tot je enkels']];
  /* Gebreide mutsen en sjaals: per model wat je kunt kiezen en hoe het begint.
     2D staat in knit-art.js, 3D in dressing-knit.js. */
  const KNITS = {
    classic: { c: ['#dd5484', '#fff1c9', '#fff6ea'], stitch: 'rib', top: 'pompom' },
    slouch: { c: ['#8fc4a3', '#fff1c9', '#f5d568'], stitch: 'plain' },
    fisher: { c: ['#263c76', '#ffffff', '#f4a34d'], stitch: 'rib', badge: 'button' },
    flaps: { c: ['#6eb6db', '#ffffff', '#fff6ea'], stitch: 'plain', top: 'pompom', pattern: 'snow' },
    fur: { c: ['#e34f52', '#fff6ea', '#fff6ea'], stitch: 'cable' },
    gnome: { c: ['#e34f52', '#fff6ea', '#fff6ea'], stitch: 'plain', top: 'pompom', pattern: 'stripes' },
    hood: { c: ['#d7bd98', '#8a5a3c', '#fff6ea'], stitch: 'rib', top: 'bear' },
    crochet: { c: ['#fff6ea', '#f4bfd3', '#dd5484'], stitch: 'bobble', badge: 'flower' },
    wrap: { c: ['#e34f52', '#fff6ea', '#fff6ea'], stitch: 'rib', ends: 'fringe' },
    drape: { c: ['#6eb6db', '#ffffff', '#f5d568'], stitch: 'plain', ends: 'tassel', len: 'long', pattern: 'stripes' },
    loop: { c: ['#8fc4a3', '#fff6ea', '#fff6ea'], stitch: 'plain', ends: 'pompom', pattern: 'snow' },
    snood: { c: ['#fff6ea', '#dd5484', '#dd5484'], stitch: 'cable' },
    shawl: { c: ['#a68bd5', '#fff6ea', '#f5d568'], stitch: 'plain', ends: 'fringe', pattern: 'checks' },
    silk: { c: ['#f4bfd3', '#dd5484', '#dd5484'], pattern: 'dots', without: ['stitch', 'ends'] },
    collar: { c: ['#fff6ea', '#f4bfd3', '#dd5484'], ends: 'pompom', without: ['stitch'], only: { ends: ['none', 'pompom', 'heart'] } },
    fox: { c: ['#e8833a', '#3a3542', '#fff6ea'], stitch: 'plain', without: ['ends'] },
  };
  KNITS.snood.only = KNITS.collar.only;
  const KNIT_PARTS = [
    { id: 'stitch', name: 'Breisel', emoji: '🧵', options: [['plain', 'Glad'], ['rib', 'Ribbels'], ['cable', 'Kabels'], ['bobble', 'Bolletjes']] },
    { id: 'top', cat: 'hat', name: 'Bovenop', emoji: '🐻', options: [['none', 'Niets'], ['pompom', 'Pompon'], ['two', 'Twee pompons'], ['tassel', 'Kwastje'], ['bear', 'Berenoren'], ['cat', 'Kattenoren'], ['bunny', 'Konijnenoren']] },
    { id: 'badge', cat: 'hat', name: 'Versiering', emoji: '💖', options: [['none', 'Niets'], ['heart', 'Hartje'], ['star', 'Ster'], ['flower', 'Bloem'], ['button', 'Knoop']] },
    { id: 'len', cat: 'neck', name: 'Lengte', emoji: '📏', shapes: ['wrap', 'drape', 'loop'], options: [['mid', 'Middel'], ['short', 'Kort'], ['long', 'Lang']] },
    { id: 'ends', cat: 'neck', name: 'Uiteinden', emoji: '🎀', options: [['none', 'Niets'], ['fringe', 'Franjes'], ['pompom', 'Pompons'], ['tassel', 'Kwastjes'], ['heart', 'Hartje']] },
  ];
  const KNIT_COLORS = [['trim', 'Versierkleur']];
  // Alleen keuzes die je bij dit model ook echt ziet.
  const knitParts = (cat, shape) => KNIT_PARTS.filter(p => (!p.cat || p.cat === cat) && (!p.shapes || p.shapes.includes(shape)) && !KNITS[shape].without?.includes(p.id))
    .map(p => ({ ...p, options: p.options.filter(o => !KNITS[shape].only?.[p.id] || KNITS[shape].only[p.id].includes(o[0])) }));
  function knitOf(raw, cat, shape) {
    const knit = {};
    for (const p of knitParts(cat, shape)) knit[p.id] = p.options.some(o => o[0] === raw?.[p.id]) ? raw[p.id] : KNITS[shape][p.id] || p.options[0][0];
    knit.trim = color(raw?.trim, KNITS[shape].c[2]); return knit;
  }
  /* Eigen (zonne)brillen: per model hoe het begint (montuur, print, glas, versiering).
     De vormen en het glas tekent glasses-art.js; 2D en 3D (dressing-glasses.js) gebruiken dezelfde lijnen. */
  const GLASSES = {
    circle: { c: ['#8a5a3c', '#fff1c9', '#6eb6db', '#f5d568'], lens: 'clear', rim: 'thin' },
    square: { c: ['#454052', '#ffffff', '#454052', '#f5d568'], lens: 'sun' },
    oval: { c: ['#e34f52', '#ffffff', '#e34f52', '#ffffff'], lens: 'fade' },
    cateye: { c: ['#dd5484', '#ffffff', '#a68bd5', '#ffffff'], lens: 'fade', deco: 'gems' },
    pilot: { c: ['#f5d568', '#ffffff', '#6eb6db', '#ffffff'], lens: 'mirror', rim: 'thin' },
    hexa: { c: ['#8fc4a3', '#263c76', '#f5d568', '#dd5484'], lens: 'tint' },
    shield: { c: ['#263c76', '#f4a34d', '#f4a34d', '#ffffff'], lens: 'mirror', rim: 'half', pattern: 'pinstripe' },
    heart: { c: ['#e34f52', '#ffffff', '#f4bfd3', '#ffffff'], lens: 'tint' },
    star: { c: ['#f5d568', '#dd5484', '#a68bd5', '#dd5484'], lens: 'tint' },
    flower: { c: ['#ffffff', '#dd5484', '#f5d568', '#8fc4a3'], lens: 'sun' },
    cloud: { c: ['#ffffff', '#6eb6db', '#6eb6db', '#f5d568'], lens: 'rainbow' },
    butterfly: { c: ['#454052', '#f4a34d', '#f4a34d', '#dd5484'], lens: 'fade' },
  };
  const GLASSES_PARTS = [
    { id: 'lens', name: 'Glas', emoji: '🔍', options: [['clear', 'Doorzichtig'], ['tint', 'Gekleurd'], ['sun', 'Donker zonneglas'], ['fade', 'Van donker naar licht'], ['mirror', 'Spiegelglas'], ['rainbow', 'Regenboog']] },
    { id: 'print', name: 'Print op glas', emoji: '💕', options: [['none', 'Geen'], ['hearts', 'Hartjes'], ['stars', 'Sterren'], ['dots', 'Stippen'], ['stripes', 'Strepen'], ['flowers', 'Bloemen'], ['checks', 'Ruitjes'], ['snow', 'Sneeuwvlokken'], ['leopard', 'Panter'], ['zebra', 'Zebra'], ['glitter', 'Glitter']] },
    { id: 'rim', name: 'Montuur', emoji: '⭕', options: [['normal', 'Gewoon'], ['thin', 'Dun'], ['thick', 'Lekker dik'], ['half', 'Alleen bovenop']] },
    { id: 'size', name: 'Maat', emoji: '📏', options: [['m', 'Gewoon'], ['s', 'Klein'], ['l', 'Groot'], ['xl', 'Reuzenbril']] },
    { id: 'deco', name: 'Versiering', emoji: '✨', options: [['none', 'Geen'], ['gems', 'Steentjes'], ['heart', 'Hartjes'], ['star', 'Sterretjes'], ['flower', 'Bloemetjes'], ['bow', 'Strikjes'], ['lashes', 'Wimpers'], ['cat', 'Kattenoren'], ['bunny', 'Konijnenoren']] },
  ];
  const GLASSES_COLORS = [['lensColor', 'Glas'], ['trim', 'Versiering']];
  function brilOf(raw, shape) {
    const bril = {}, start = GLASSES[shape];
    for (const p of GLASSES_PARTS) bril[p.id] = p.options.some(o => o[0] === raw?.[p.id]) ? raw[p.id] : start[p.id] || p.options[0][0];
    GLASSES_COLORS.forEach(([key], i) => bril[key] = color(raw?.[key], start.c[i + 2])); return bril;
  }
  const KNIT_PATTERNS = ['plain', 'stripes', 'pinstripe', 'dots', 'hearts', 'stars', 'checks', 'flowers', 'snow', 'rainbow'], SPECIAL = ['pinstripe', 'snow', 'leopard', 'zebra'];
  const TYPES = [
    { id: 'top', name: 'Top', emoji: '👕', shapes: [
      ['tshirt', 'T-shirt', ['casual', 'school'], 0], ['sweater', 'Trui', ['casual', 'school', 'winter'], 0],
      ['blouse', 'Blouse', ['school', 'chic'], 1], ['hoodie', 'Vest met capuchon', ['casual', 'sport'], 0],
      ['bare_left', 'Linkerschouder bloot', ['casual', 'feest'], 1], ['bare_right', 'Rechterschouder bloot', ['casual', 'feest'], 1], ['bare_both', 'Beide schouders bloot', ['zomer', 'feest'], 1],
    ] },
    { id: 'bottom', name: 'Broek / rok', emoji: '👖', shapes: [
      ['pants', 'Lange broek', ['casual', 'school'], 0], ['wideleg', 'Wijde pijpen', ['casual', 'chic'], 1],
      ['shorts', 'Korte broek', ['casual', 'zomer', 'strand'], 0], ['skirt', 'Rok', ['casual', 'school'], 1],
      ['pleated', 'Plooirok', ['school', 'chic'], 1], ['tutu', 'Tutu', ['dans', 'feest'], 2],
    ] },
    { id: 'coat', name: 'Jas', emoji: '🧥', lengths: COAT_LENGTHS, fronts: COAT_FRONTS, shapes: [
      ['puffer', 'Dikke winterjas', ['winter', 'warm', 'casual'], 0], ['parka', 'Parka met bontrand', ['winter', 'warm', 'stoer'], 0],
      ['wool', 'Wollen mantel', ['winter', 'warm', 'chic'], 2], ['duffel', 'Houtje-touwtjejas', ['winter', 'warm', 'school'], 1],
      ['teddy', 'Zachte teddyjas', ['winter', 'warm', 'casual'], 1], ['rain', 'Regenjas', ['regen', 'casual'], 0],
      ['trench', 'Trenchcoat', ['chic', 'casual'], 2], ['denim', 'Spijkerjas', ['casual', 'stoer', 'school'], 0],
      ['biker', 'Stoere motorjas', ['stoer', 'muziek'], 1], ['bomber', 'Bomberjack', ['sport', 'casual', 'stoer'], 0],
      ['summer', 'Zomerjasje', ['zomer', 'casual'], 1], ['kimono', 'Luchtige strandjas', ['zomer', 'strand'], 1],
      ['royal', 'Koninklijke mantel', ['prinses', 'sprookje', 'chic'], 3],
    ] },
    { id: 'dress', name: 'Jurk', emoji: '👗', lengths: DRESS_LENGTHS, shapeLengths: { fitted: FITTED_LENGTHS }, shapes: [
      ['aline', 'A-lijnjurk', ['casual', 'feest'], 1], ['fitted', 'Strakke jurk', ['chic', 'feest'], 2],
      ['ballgown', 'Baljurk', ['chic', 'prinses', 'feest'], 3],
      ['princess', 'Prinsessenjurk', ['prinses', 'sprookje', 'feest'], 2],
      ['bare_left', 'Linkerschouder bloot', ['casual', 'feest'], 1], ['bare_right', 'Rechterschouder bloot', ['casual', 'feest'], 1], ['bare_both', 'Beide schouders bloot', ['zomer', 'feest'], 1],
    ] },
    { id: 'shoes', name: 'Schoenen & hakjes', emoji: '👠', shapes: [
      ['sneaker', 'Sneakers', ['casual', 'school', 'sport'], 0], ['boot', 'Laarzen', ['casual', 'winter'], 1],
      ['rainboot', 'Regenlaarzen', ['regen'], 0], ['pumps', 'Hakjes', ['chic', 'feest'], 2],
      ['strappy', 'Hakjes met bandje', ['chic', 'feest', 'dans'], 2], ['bowheels', 'Hakjes met strik', ['feest', 'prinses', 'chic'], 2],
    ] },
    { id:'waist',name:'Rond je heupen',emoji:'👝',stickers:false,accent:true,shapes:[['belt','Heupriem',['casual'],0],['beltbag','Heuptasje',['casual','sport'],1],['leash','Hondenlijn aan riem (opgerold)',['casual'],1]] },
    // Een tas heeft naast vorm, kleur en stof ook eigen onderdelen: zie BAG_PARTS.
    { id: 'bag', name: 'Tas', emoji: '👜', shapes: [
      ['shopper', 'Shopper', ['casual', 'strand', 'zomer'], 0], ['messenger', 'Schoudertas', ['casual', 'school'], 0],
      ['halfmoon', 'Halvemaantas', ['casual', 'chic'], 1], ['bucket', 'Buideltas', ['casual', 'zomer'], 0],
      ['round', 'Ronde tas', ['casual', 'feest'], 1], ['case', 'Koffertje', ['chic', 'casual'], 1],
      ['rucksack', 'Rugzak', ['school', 'sport', 'casual'], 0], ['heartshape', 'Hartentas', ['feest', 'prinses'], 1],
      ['starshape', 'Sterrentas', ['ruimte', 'disco', 'feest'], 1], ['kitty', 'Kattentas', ['feest', 'casual'], 1],
      ['cloudy', 'Wolkentas', ['sprookje', 'casual'], 1], ['flowershape', 'Bloementas', ['bloemen', 'zomer'], 1],
    ] },
    { id:'apron',name:'Schort',emoji:'🧑‍🍳',shapes:[['apron','Keukenschort',['casual'],0]] },
    // Een muts zit in je kast bij de hoedjes (cat), maar heeft in het atelier een eigen knop.
    { id: 'knithat', cat: 'hat', name: 'Muts', emoji: '🧶', knit: true, stickers: false, patterns: KNIT_PATTERNS, shapes: [
      ['classic', 'Ronde muts', ['winter', 'warm', 'casual'], 0], ['slouch', 'Slobbermuts', ['winter', 'warm', 'casual'], 0],
      ['fisher', 'Vissersmuts', ['winter', 'warm', 'stoer'], 0], ['flaps', 'Oorflapmuts', ['winter', 'warm', 'sport'], 0],
      ['fur', 'Bontmuts', ['winter', 'warm', 'chic'], 1], ['gnome', 'Puntmuts', ['winter', 'warm', 'sprookje', 'kerst'], 1],
      ['hood', 'Knuffelkap', ['winter', 'warm', 'casual'], 1], ['crochet', 'Gehaakt hoedje', ['zomer', 'casual'], 1],
    ] },
    { id: 'neck', name: 'Sjaal', emoji: '🧣', knit: true, stickers: false, patterns: KNIT_PATTERNS, shapes: [
      ['wrap', 'Omslagsjaal', ['winter', 'warm', 'casual'], 0], ['drape', 'Losse sjaal', ['winter', 'warm', 'casual'], 0],
      ['loop', 'Lussjaal', ['winter', 'warm', 'school'], 0], ['snood', 'Colsjaal', ['winter', 'warm', 'stoer'], 0],
      ['shawl', 'Omslagdoek', ['winter', 'warm', 'chic'], 1], ['silk', 'Zomersjaaltje', ['zomer', 'chic', 'casual'], 1],
      ['collar', 'Pluiskraag', ['winter', 'warm', 'chic', 'prinses'], 2], ['fox', 'Vossensjaal', ['winter', 'warm', 'feest'], 1],
    ] },
    // Een bril bouw je net als een tas: zie GLASSES_PARTS. De print hier komt op het montuur.
    { id: 'glasses', name: 'Bril', emoji: '🕶️', bril: true, stickers: false, patterns: ['plain', 'stripes', 'pinstripe', 'dots', 'hearts', 'stars', 'checks', 'flowers', 'leopard', 'zebra', 'glitter', 'rainbow'], shapes: [
      ['circle', 'Ronde bril', ['casual', 'school'], 0], ['square', 'Stoere bril', ['casual', 'stoer'], 1],
      ['oval', 'Ovale bril', ['casual', 'chic'], 1], ['cateye', 'Kattenogenbril', ['chic', 'feest'], 2],
      ['pilot', 'Pilotenbril', ['stoer', 'casual'], 1], ['hexa', 'Zeshoekbril', ['casual', 'school'], 1],
      ['shield', 'Sportbril', ['sport', 'stoer'], 1], ['heart', 'Hartenbril', ['feest', 'casual'], 1],
      ['star', 'Sterrenbril', ['feest', 'disco', 'muziek'], 2], ['flower', 'Bloemenbril', ['bloemen', 'zomer'], 1],
      ['cloud', 'Wolkenbril', ['sprookje', 'casual'], 1], ['butterfly', 'Vlinderbril', ['sprookje', 'feest'], 2],
    ] },
    // Hoofdjes en oorbellen zijn klein: geen stickers, en de tweede kleur zit altijd in de details.
    { id: 'hat', name: 'Op je hoofd', emoji: '👑', stickers: false, accent: true, shapes: [
      ['chefhat', 'Koksmuts', ['casual'], 0],
      ['hairband', 'Haarband', ['casual', 'school'], 0], ['bigbow', 'Grote strik', ['feest', 'casual'], 1],
      ['tiara', 'Tiara', ['prinses', 'chic', 'feest'], 2], ['royal', 'Kroon', ['prinses', 'sprookje', 'chic'], 3],
      ['beanie', 'Gladde muts', ['winter', 'warm'], 0], ['beret', 'Baret', ['chic', 'casual'], 1],
      ['catears', 'Kattenoortjes', ['feest', 'casual'], 1], ['bunnyears', 'Konijnenoortjes', ['feest', 'casual'], 1],
    ] },
    { id: 'ears', name: 'Oorbellen', emoji: '💎', stickers: false, accent: true, patterns: ['plain', 'glitter', 'rainbow'], shapes: [
      ['studs', 'Knopjes', ['casual', 'school'], 1], ['hoops', 'Ringen', ['casual', 'disco', 'dans'], 1],
      ['hearts', 'Hartjes', ['feest', 'casual'], 1], ['stars', 'Sterretjes', ['feest', 'ruimte'], 1],
      ['flowers', 'Bloemetjes', ['bloemen', 'zomer'], 1], ['pearls', 'Parels', ['chic', 'bruiloft', 'prinses'], 2],
      ['drops', 'Hangers', ['chic', 'feest'], 2],
    ] },
  ];
  /* Skispullen. Ze delen een plek in je kast met gewone kleding (cat) en hebben een eigen thema in het atelier.
     2D staat in ski-art.js, 3D in dressing-ski.js; op de piste draag je ze via ski-gear.js. */
  const SNOW = ['winter', 'warm', 'sport'];
  TYPES.push(
    { id: 'skihelmet', cat: 'hat', name: 'Helm', emoji: '⛑️', ski: true, stickers: false, c: ['#dd5484', '#fff1c9'], hint: 'De tweede kleur zit in de streep, de oorkussens en de versiering.', shapes: [
      ['skihelm', 'Skihelm', SNOW, 0], ['visorhelm', 'Helm met vizier', [...SNOW, 'stoer'], 1],
      ['cathelm', 'Kattenhelm', SNOW, 1], ['mohawkhelm', 'Helm met hanenkam', [...SNOW, 'stoer'], 1],
    ] },
    { id: 'skijacket', cat: 'coat', name: 'Ski-jas', emoji: '🧥', ski: true, lengths: COAT_LENGTHS.slice(0, 2), c: ['#6eb6db', '#ffffff'], hint: 'De tweede kleur zit in het schouderstuk, de mouwen en de rits.', shapes: [
      ['skijas', 'Sportieve ski-jas', SNOW, 0], ['skidons', 'Donzen ski-jas', SNOW, 0], ['skianorak', 'Anorak met bontrand', [...SNOW, 'stoer'], 1],
    ] },
    { id: 'skipants', cat: 'bottom', name: 'Skibroek', emoji: '👖', ski: true, c: ['#263c76', '#6eb6db'], hint: 'De tweede kleur zit in de zijstrepen en de knieën.', shapes: [
      ['skipants', 'Skibroek', SNOW, 0], ['skibib', 'Skibroek met bretels', SNOW, 0],
    ] },
    { id: 'skisuit', cat: 'dress', name: 'Skipak', emoji: '🎽', ski: true, c: ['#a68bd5', '#f5d568'], hint: 'De tweede kleur zit in de strepen, de rits en de riem.', shapes: [
      ['skisuit', 'Skipak uit één stuk', SNOW, 0], ['puffsuit', 'Donzen skipak', SNOW, 1], ['retrosuit', 'Retro skipak', [...SNOW, 'disco'], 2],
    ] },
    { id: 'skiboots', cat: 'shoes', name: 'Skischoenen', emoji: '🥾', ski: true, c: ['#ffffff', '#dd5484'], hint: 'De tweede kleur zit in de gespen en de zool.', shapes: [
      ['skiboot', 'Skischoenen', SNOW, 0], ['raceboot', 'Racelaarzen', [...SNOW, 'stoer'], 1], ['furskiboot', 'Skischoenen met bont', SNOW, 1],
    ] },
    { id: 'skis', cat: 'hand', name: 'Ski’s', emoji: '🎿', ski: true, stickers: false, c: ['#e34f52', '#ffffff'], hint: 'De tweede kleur zit in de punten, de bindingen en je stokken.', shapes: [
      ['carver', 'Bochtenski’s', SNOW, 0], ['twintip', 'Freestyleski’s', [...SNOW, 'stoer'], 1],
      ['racer', 'Raceski’s', [...SNOW, 'stoer'], 1], ['heartski', 'Hartenski’s', SNOW, 1],
    ] },
  );
  const PATTERNS = [
    ['plain', 'Effen', '○'], ['stripes', 'Strepen', '≋'], ['dots', 'Stippen', '●'], ['hearts', 'Hartjes', '♥'],
    ['stars', 'Sterren', '★'], ['checks', 'Ruitjes', '▦'], ['flowers', 'Bloemen', '✿'],
    ['glitter', 'Glitter', '✧'], ['scales', 'Schubben', '◡'], ['rainbow', 'Regenboog', '🌈'],
    ['pinstripe', 'Smalle strepen', '☰'], ['snow', 'Sneeuwvlokken', '❄'],
    ['leopard', 'Panter', '🐆'], ['zebra', 'Zebra', '🦓'],
  ];
  // Welke patronen er bij een soort kleding horen; de laatste vier zijn er alleen voor mutsen, sjaals en brillen.
  const patternsOf = type => type.patterns ? type.patterns.map(id => PATTERNS.find(p => p[0] === id)) : PATTERNS.filter(p => !SPECIAL.includes(p[0]));
  const typeOf = d => TYPES.find(t => (t.cat || t.id) === d?.cat && t.shapes.some(s => s[0] === d.shape)) || TYPES.find(t => t.id === d?.cat);
  const STICKERS = [
    { id: 'heart', name: 'Hart', emoji: '💖' }, { id: 'star', name: 'Ster', emoji: '⭐' },
    { id: 'flower', name: 'Bloem', emoji: '🌸' }, { id: 'bunny', name: 'Konijn', emoji: '🐰' },
    { id: 'butterfly', name: 'Vlinder', emoji: '🦋' }, { id: 'rainbow', name: 'Regenboog', emoji: '🌈' },
    { id: 'cherry', name: 'Kersen', emoji: '🍒' }, { id: 'bolt', name: 'Bliksem', emoji: '⚡' },
  ];
  // Alles waaruit je een tas bouwt. De eerste keuze van elk onderdeel is de standaard.
  const BAG_PARTS = [
    { id: 'size', name: 'Maat', emoji: '📏', options: [['m', 'Gewoon'], ['s', 'Klein'], ['l', 'Groot'], ['xl', 'Reuzetas']] },
    { id: 'handle', name: 'Hengsel', emoji: '👜', options: [['short', 'Twee hengsels'], ['ring', 'Ronde ring'], ['beads', 'Kralen'], ['scarf', 'Sjaaltje'], ['strap', 'Schouderband'], ['chain', 'Ketting'], ['back', 'Rugzakbanden']] },
    { id: 'pocket', name: 'Voorvakken', emoji: '👝', options: [['none', 'Geen'], ['one', 'Eén groot vak'], ['two', 'Twee vakjes'], ['three', 'Drie vakjes'], ['heart', 'Hartjesvak'], ['zip', 'Ritsvak'], ['sides', 'Zijvakjes']] },
    { id: 'close', name: 'Sluiting', emoji: '🔒', options: [['none', 'Open'], ['zip', 'Rits'], ['button', 'Knoop'], ['flap', 'Klep'], ['heartflap', 'Klep met hartslot'], ['bow', 'Grote strik']] },
    { id: 'edge', name: 'Randje', emoji: '🪡', options: [['none', 'Geen'], ['stitch', 'Stiksels'], ['pearls', 'Pareltjes'], ['ruffle', 'Ruches'], ['fringe', 'Franjes'], ['piping', 'Biesje']] },
    { id: 'finish', name: 'Stof', emoji: '🧵', options: [['fabric', 'Gewone stof'], ['shiny', 'Glimmend lak'], ['fluffy', 'Pluizig'], ['metal', 'Metallic'], ['denim', 'Spijkerstof'], ['straw', 'Gevlochten']] },
    { id: 'charm', name: 'Hanger', emoji: '🧸', options: [['none', 'Geen'], ['pompom', 'Pompon'], ['heart', 'Hartje'], ['star', 'Sterretje'], ['tassel', 'Kwastje'], ['bunny', 'Konijntje'], ['cherry', 'Kersen']] },
    { id: 'peek', name: 'Kijk eruit', emoji: '🐰', options: [['none', 'Niemand'], ['bunny', 'Konijn'], ['cat', 'Poesje'], ['flowers', 'Bloemen'], ['lolly', 'Lolly']] },
  ];
  const BAG_COLORS = [['pocketColor', 'Vakjes & klep', '#f4bfd3'], ['handleColor', 'Hengsel & versiering', '#f5d568']];
  // Zo past een nieuwe vorm meteen bij hoe je hem draagt.
  const BAG_HANDLES = { rucksack: 'back', messenger: 'strap', heartshape: 'strap', starshape: 'chain', kitty: 'strap', round: 'chain', halfmoon: 'ring' };
  function bagOf(raw, shape) {
    const bag = {};
    for (const part of BAG_PARTS) bag[part.id] = part.options.some(o => o[0] === raw?.[part.id]) ? raw[part.id] : part.id === 'handle' && BAG_HANDLES[shape] || part.options[0][0];
    for (const [key, , fallback] of BAG_COLORS) bag[key] = color(raw?.[key], fallback);
    bag.letter = typeof raw?.letter === 'string' && /^[A-Z]$/.test(raw.letter) ? raw.letter : '';
    return bag;
  }
  const PALETTE = ['#f4bfd3', '#dd5484', '#e34f52', '#f4a34d', '#f5d568', '#8fc4a3', '#6eb6db', '#a68bd5', '#d7bd98', '#ffffff', '#454052', '#263c76'];
  const number = (v, fallback, min, max) => Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
  const color = (v, fallback) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback;
  function hueOf(hex) {
    const rgb = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255);
    const [r, g, b] = rgb, max = Math.max(...rgb), min = Math.min(...rgb), delta = max - min, light = (max + min) / 2;
    if (light > .94) return 'wit';
    if (light < .12) return 'zwart';
    if (delta < .08) return light < .25 ? 'zwart' : 'grijs';
    let hue = max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    hue *= 60;
    if (hue < 15 || hue >= 345) return light > .67 ? 'roze' : 'rood';
    if (hue < 45) return light < .73 && delta < .42 ? 'bruin' : 'oranje';
    if (hue < 70) return 'geel';
    if (hue < 170) return 'groen';
    if (hue < 255) return 'blauw';
    return hue < 310 ? 'paars' : 'roze';
  }
  // De lengtes waaruit je bij dit model kunt kiezen.
  const lengthsOf = (type, shape) => type.shapeLengths?.[shape] || type.lengths;
  function normalize(raw = {}) {
    const type = typeOf(raw) || TYPES[0], cat = type.cat || type.id;
    const shape = type.shapes.find(s => s[0] === raw.shape) || type.shapes[0];
    const start = type.knit ? KNITS[shape[0]] : type.bril ? GLASSES[shape[0]] : { c: type.c || ['#a68bd5', '#fff1c9'] };
    const pattern = patternsOf(type).some(p => p[0] === raw.pattern) ? raw.pattern : start.pattern || 'plain';
    const c = [color(raw.c?.[0], start.c[0]), color(raw.c?.[1], start.c[1])];
    const stickers = (Array.isArray(raw.stickers) && type.stickers !== false ? raw.stickers : []).filter(s => s && STICKERS.some(x => x.id === s.kind)).slice(0, STICKER_LIMIT).map(s => ({
      kind: s.kind, x: number(s.x, 50, 0, 100), y: number(s.y, 50, 0, 100),
      size: number(s.size, 22, 12, 42), rotation: number(s.rotation, 0, -180, 180),
    }));
    const name = typeof raw.name === 'string' ? raw.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 32) : '';
    const design = { name: name || `Mijn ${shape[1].toLowerCase()}`, cat, shape: shape[0], c, pattern, stickers };
    if (type.lengths) {
      const coat = COATS[shape[0]], pick = (list, value, fallback) => list.some(o => o[0] === value) ? value : fallback;
      design.len = pick(lengthsOf(type, shape[0]), raw.len, cat === 'coat' ? coat.len : raw.len === 'knee' ? 'midi' : 'normal');
      if (type.fronts) design.front = pick(type.fronts, raw.front, coat.front || 'closed');
    }
    if (type.knit) design.knit = knitOf(raw.knit, cat, shape[0]);
    if (type.bril) design.bril = brilOf(raw.bril, shape[0]);
    return type.id === 'bag' ? { ...design, bag: bagOf(raw.bag, shape[0]) } : design;
  }
  function item(raw, id, ownerId) {
    const d = normalize(raw), shape = typeOf(d).shapes.find(s => s[0] === d.shape);
    const tags = [...shape[2]];
    if (['glitter', 'rainbow', 'hearts'].includes(d.pattern) || d.stickers.length) tags.push('feest');
    if (d.pattern === 'flowers') tags.push('bloemen');
    if (d.pattern === 'stars') tags.push('ruimte');
    const fancy = d.bag && (['chain', 'beads'].includes(d.bag.handle) || d.bag.finish === 'metal' || d.bag.edge === 'pearls');
    if (fancy) tags.push('chic');
    if (d.bag?.handle === 'back') tags.push('school');
    if (d.cat === 'dress' && d.len === 'maxi') tags.push('chic');
    // Met donker glas is het een zonnebril.
    if (d.bril && !['clear', 'tint'].includes(d.bril.lens)) tags.push('zomer', 'strand');
    if (d.bril?.print === 'flowers') tags.push('bloemen');
    const sparkle = d.bril && (d.bril.deco === 'gems' || d.bril.print === 'glitter');
    return { ...d, id, ownerId, custom: true, lvl: 1, hue: d.pattern === 'rainbow' ? 'multi' : hueOf(d.c[0]),
      tags: [...new Set(tags)], glam: Math.max(shape[3], d.pattern === 'glitter' || fancy || sparkle ? 2 : 0) };
  }
  function register(it) {
    const index = ITEMS.findIndex(i => i.id === it.id);
    if (index < 0) ITEMS.push(it); else ITEMS[index] = it;
    ITEM_BY_ID[it.id] = it;
  }
  function restore(profile) {
    const seen = new Set(), prefix = `custom_${profile.id}_`;
    profile.customDesigns = (Array.isArray(profile.customDesigns) ? profile.customDesigns : []).filter(d => {
      if (!d || typeof d.id !== 'string' || !d.id.startsWith(prefix) || !/^[a-z0-9_-]+$/i.test(d.id) || seen.has(d.id)) return false;
      seen.add(d.id); return true;
    }).slice(0, LIMIT).map(d => item(d, d.id, profile.id));
    profile.customDesigns.forEach(register);
  }
  function unregister(id) {
    const index = ITEMS.findIndex(i => i.id === id);
    if (index >= 0) ITEMS.splice(index, 1);
    delete ITEM_BY_ID[id];
  }
  // Een volle kast ruimt zichzelf op: het ontwerp dat het langst niet gedragen is, maakt plaats.
  const wornIds = profile => new Set([...Object.values(profile.outfit || {}), ...Object.values(profile.parkour?.dadOutfit || {}), ...Object.values(profile.ski?.outfit || {})]);
  function createdAt(d, profileId) {
    const start = `custom_${profileId}_`.length, t = parseInt(String(d.id).slice(start, start + 8), 36);
    return t > 1.5e12 && t < Date.now() + 864e5 ? t : 0;
  }
  const lastUsed = (profile, d) => Math.max(profile.designUsed?.[d.id] || 0, createdAt(d, profile.id));
  function touch(profile, now = Date.now()) {
    const worn = wornIds(profile), used = {};
    for (const d of profile.customDesigns || []) {
      const t = worn.has(d.id) ? now : profile.designUsed?.[d.id];
      if (t) used[d.id] = t;
    }
    profile.designUsed = used;
  }
  function makeRoom(profile, keep = []) {
    if (profile.customDesigns.length < LIMIT) return null;
    const worn = wornIds(profile);
    const spare = profile.customDesigns.filter(d => !worn.has(d.id) && !keep.includes(d.id));
    return spare.reduce((old, d) => !old || lastUsed(profile, d) < lastUsed(profile, old) ? d : old, null);
  }
  function outfitWith(outfit, it) {
    const next = { ...outfit, [it.cat]: it.id };
    if (it.cat === 'dress') { delete next.top; delete next.bottom; if (typeOf(it)?.ski) delete next.coat; }   // onder een jas zie je je skipak niet
    if (it.cat === 'top' || it.cat === 'bottom') delete next.dress;
    return next;
  }
  return { LIMIT, STICKER_LIMIT, TYPES, COATS, PATTERNS, STICKERS, PALETTE, KNITS, KNIT_COLORS, knitParts, GLASSES, GLASSES_PARTS, GLASSES_COLORS, patternsOf, typeOf, lengthsOf, BAG_PARTS, BAG_COLORS, BAG_HANDLES, normalize, hueOf, item, register, unregister, restore, touch, lastUsed, makeRoom, outfitWith };
})();
