// playwright-cli -s=atelier run-code --filename=tools/test-designer-browser.js
// Een eigen browsercontext: de echte spelers en hun opgeslagen voortgang blijven intact.
async page => {
  const context = await page.context().browser().newContext({ viewport: { width: 1280, height: 900 }, hasTouch: true, reducedMotion: 'reduce' });
  const p = await context.newPage(), errors = [], checks = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (['warning', 'error'].includes(m.type()) && !m.text().startsWith('Scripts "build/three.js"') && !m.text().startsWith('Canvas2D: Multiple readback operations')) errors.push(m.text()); });
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]);
  const worldShortcut = async id => { if (!await p.locator(id).isVisible()) await p.locator('#world-menu-toggle').click(); await p.locator(id).click(); };
  // Op een aanraakscherm zitten de werkplekken en menuknoppen in een uitklapmenu.
  const viaMenu = async (toggle, id) => { if (!await p.locator(id).isVisible()) { await p.locator(toggle).click(); await p.locator(id).waitFor({ timeout: 5000 }).catch(() => { throw new Error('Menu button does nothing: ' + toggle); }); } await p.locator(id).click(); };
  // De paspop vult het scherm; elk gereedschap heeft een eigen paneel.
  const tool = async id => { if (await p.locator('#designer').getAttribute('data-panel') !== id) await p.locator(`[data-design-panel="${id}"]`).click(); };
  const type = async id => { await tool('type'); await p.locator(`[data-design-type="${id}"]`).click(); };
  const painted = async () => { await p.waitForFunction(() => Avatar.isReady()); await p.waitForFunction(() => [...document.querySelectorAll('#design-model canvas')].every(c => c.dataset.ok)); };
  // Wat het kind ziet: een foto van de ster zelf. Zonder beweging staat ze stil, dus twee gelijke foto's na elkaar betekenen klaar met tekenen.
  const pixels = async () => {
    await painted(); let last = '';
    for (let i = 0; i < 20; i++) {
      await p.waitForTimeout(120);
      const clip = await p.evaluate(() => { const b = FashionPreview.debug().find(v => v.id === 'design-model').bounds; return { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) }; });
      const now = (await p.screenshot({ clip })).toString('base64'); if (now === last) return now; last = now;
    }
    throw new Error('The preview never comes to rest');
  };
  const slide = async (key, value) => p.locator('#design-sticker-' + key).evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, String(value));
  try {
    await p.goto(page.url().split('/').slice(0, 3).join('/') + '/');
    await p.locator('#profiles .new').click(); await p.locator('#name-input').fill('Ateliertest'); await p.locator('#create-done').click();
    await worldShortcut('#btn-world-learning'); await p.waitForFunction(() => FashionRoom.debug().avatar?.ready);
    await viaMenu('#fashion-room .mobile-drawer-toggle', '[data-fashion-station="lesson_weather"]'); await p.locator('[data-lesson="weer_fris"]').click();
    await p.locator('#wardrobe-toggle').click();
    await p.locator('#tabs').getByRole('button', { name: 'Extra', exact: false }).click();
    await p.locator('#grid button[title="Coco · knuffelkonijn"]').click();
    await p.locator('#grid button[title="Pip · hamster"]').click();
    assert((await saved()).outfit.hand === 'hd_coco' && (await saved()).outfit.pet === 'pt_pip', 'Coco and Pip are not immediately wearable');
    await viaMenu('#game-menu-toggle', '#btn-designer'); await painted();
    assert(await p.locator('#design-model canvas').count() === 1, 'Designer has no preview');
    await tool('type'); await p.locator('#design-shape').selectOption('sweater');
    await tool('color'); await p.locator('[data-design-color="0"][data-color="#a68bd5"]').click();
    await p.locator('[data-pattern="stars"]').click();
    await tool('stickers'); const noSticker = await pixels(); assert(noSticker === await pixels(), 'Preview changes by itself');
    await p.locator('[data-add-sticker="bunny"]').click(); await slide('x', 60); await slide('y', 45); await slide('size', 30); await slide('rotation', -15);
    const bunny = await pixels(); assert(noSticker !== bunny, 'Sticker did not change rendered fabric');
    await p.locator('[data-add-sticker="heart"]').click(); await slide('x', 15); await slide('size', 15);
    await tool('name'); await p.locator('#design-name').fill('Lavendel met konijntje');
    await p.locator('#design-workspace').evaluate(el => el.scrollTop = 0); await painted();
    await p.screenshot({ path: 'test-results/designer/desktop.png' });
    const beforeCoins = (await saved()).coins;
    await p.locator('#design-save').click(); await painted();
    let profile = await saved(), id = profile.customDesigns[0].id;
    assert(profile.customDesigns.length === 1 && profile.outfit.top === id && profile.owned.includes(id), 'Save did not add and equip design');
    assert(profile.coins === beforeCoins && profile.customDesigns[0].stickers.length === 2, 'Save cost money or lost stickers');
    await p.locator('#design-save').click(); assert((await saved()).customDesigns.length === 1, 'Double saving duplicated the design');
    checks.push('Coco + Pip, live preview, patterned fabric, positioned stickers, free save and equip');

    // A decal must show up on every silhouette, including the shirt under an open hoodie.
    // Head pieces and earrings have no stickers; their pattern must show instead.
    const renderChecks = await p.evaluate(async () => {
      const box = document.createElement('div'); box.hidden = true; document.body.appendChild(box);
      const look = { skin: 's2', eyes: 'e1', hairColor: 'bruin', build: 40 };
      const cases = ClothingDesigns.TYPES.flatMap(t => t.shapes.map(s => {
        // Niet elk soort heeft een regenboogpatroon (een bril of muts wel, een ski misschien niet): neem anders het laatste patroon.
        const patterns = ClothingDesigns.patternsOf(t).map(x => x[0]);
        return { cat: t.id, shape: s[0], decal: t.stickers !== false, pattern: patterns.includes('rainbow') ? 'rainbow' : patterns.at(-1) };
      }));
      const invisible = [], doll = DressingDoll.create();
      for (const spec of cases) {
        const plain = ClothingDesigns.item({ cat: spec.cat, shape: spec.shape, c: ['#a68bd5', '#fff1c9'], pattern: 'plain' }, 'plain', 'test');
        const sticker = spec.decal ? { ...plain, stickers: [{ kind: 'star', x: 35, y: 40, size: 28, rotation: 0 }] }
          : ClothingDesigns.item({ cat: spec.cat, shape: spec.shape, c: ['#a68bd5', '#fff1c9'], pattern: spec.pattern }, 'plain', 'test');
        box.innerHTML = Avatar.thumb(plain, look) + Avatar.thumb(sticker, look); Avatar.mountAll();
        const cvs = box.querySelectorAll('canvas');
        if (cvs[0].toDataURL() === cvs[1].toDataURL()) invisible.push((spec.decal ? 'sticker on ' : 'pattern on ') + spec.cat + '/' + spec.shape);
        for (const build of [0, 50, 100]) {
          const it = { ...sticker, id: 'render_test' };
          const outfit = { hair: 'hair_knot', [it.cat]: it.id }, items = { [it.id]: it };
          if (DressingDoll.missing(outfit, items).length) throw new Error('No 3D model for ' + spec.cat + '/' + spec.shape);
          DressingKit.detail(.5, () => doll.update({ look: { ...look, build }, outfit }, items));
          if (![doll.bounds().top, doll.bounds().side].every(Number.isFinite)) throw new Error('Broken 3D model for ' + spec.cat + '/' + spec.shape);
        }
      }
      box.remove(); doll.dispose(); if (invisible.length) throw new Error('Invisible ' + invisible.join(', ')); return cases.length;
    });
    assert(renderChecks === 118, 'Missing design shape');
    checks.push('All 118 shapes (including bags, knitwear, glasses, ski gear, apron and chef hat) render stickers or patterns at three body sizes');

    // Quota/storage failure must not claim success or overwrite the saved design.
    await tool('name'); await p.locator('#design-name').fill('Opslagfout-test');
    await p.evaluate(() => { window.originalSetItem = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('Quota test'); }; });
    await p.locator('#design-save').click();
    assert((await p.locator('#design-status').textContent()).includes('niet gelukt'), 'Missing save failure feedback');
    assert((await saved()).customDesigns[0].name === 'Lavendel met konijntje', 'Failed save overwrote existing design');
    await p.evaluate(() => { Storage.prototype.setItem = window.originalSetItem; });
    await p.locator('#design-name').fill('Lavendel met konijntje'); await p.locator('#design-save').click();
    checks.push('Failed storage write retains draft and previous saved item');

    await p.locator('#design-back').click();
    if (!await p.locator('#wardrobe-panel').isVisible()) await p.locator('#wardrobe-toggle').click();
    assert(await p.locator(`#grid [title="Lavendel met konijntje"]`).count() === 1, 'Design missing from closet');
    await p.reload(); await p.locator('#profiles .profile').first().click(); await worldShortcut('#btn-world-designer');
    await tool('library'); await p.locator(`[data-edit-design="${id}"]`).click();
    assert(await p.locator('#design-shape').inputValue() === 'sweater', 'Saved shape lost after reload');
    assert(await p.locator('[data-sticker-index]').count() === 2, 'Saved stickers lost after reload');
    await tool('color'); const originalPixels = await pixels();
    await p.locator('[data-design-color="0"][data-color="#6eb6db"]').click();
    await p.locator('#design-save').click();
    await tool('color'); assert(originalPixels !== await pixels(), 'Edited color is hidden by stale render cache');
    assert((await saved()).customDesigns.length === 1, 'Editing should retain the original id');
    await tool('name'); await p.locator('#design-copy').click(); assert((await saved()).customDesigns.length === 2, 'Save as new must create a separate design');
    checks.push('Closet, reload, edit, render cache and copy');

    // All type transitions use the correct outfit slots; changes are only applied at save.
    await type('dress'); await p.locator('#design-shape').selectOption('ballgown');
    const beforeDress = await saved(); assert(beforeDress.outfit.top, 'Unsaved preview changed the outfit');
    await p.locator('#design-save').click();
    profile = await saved(); assert(profile.outfit.dress && !profile.outfit.top && !profile.outfit.bottom, 'Dress failed to replace top and bottom');
    await type('bottom'); await p.locator('#design-shape').selectOption('wideleg'); await p.locator('#design-save').click();
    profile = await saved(); assert(profile.outfit.bottom && !profile.outfit.dress, 'Bottom failed to remove dress');
    await type('shoes'); await p.locator('#design-shape').selectOption('boot'); await p.locator('#design-save').click();
    profile = await saved(); assert(profile.outfit.shoes && profile.outfit.bottom, 'A new type of clothing must not replace the saved one');
    await type('top'); await p.locator('#design-shape').selectOption('sweater');
    await tool('name'); await p.locator('#design-name').fill('<b>Eigen label</b>'); await p.locator('#design-save').click();
    assert(await p.locator('#design-preview-name b').count() === 0, 'Custom name interpreted as HTML');
    checks.push('Top, dress, wide trousers, shoes, slot cleanup and safe label text');

    // Heels, head pieces and earrings each land in their own slot and keep the rest of the outfit.
    const labelId = (await saved()).outfit.top;
    const worn = async slot => { const pr = await saved(); return pr.customDesigns.find(d => d.id === pr.outfit[slot]); };
    // Een ander soort kleding kiezen begint een nieuw ontwerp; opslaan voegt het toe en laat de rest staan.
    const added = async slot => { const count = (await saved()).customDesigns.length; await p.locator('#design-save').click(); assert((await saved()).customDesigns.length === count + 1, 'New type overwrote another design: ' + slot); };
    await type('shoes'); await p.locator('#design-shape').selectOption('bowheels'); await added('shoes');
    assert((await worn('shoes'))?.shape === 'bowheels', 'Heels were not saved and worn');
    await type('hat');
    assert(await p.locator('[data-design-panel="stickers"]').isDisabled() && !await p.locator('[data-add-sticker="star"]').isVisible(), 'Head pieces should not offer stickers');
    await p.locator('#design-shape').selectOption('royal'); await tool('color'); await p.locator('[data-pattern="glitter"]').click(); await added('hat');
    assert((await worn('hat'))?.shape === 'royal' && (await worn('hat')).pattern === 'glitter', 'Crown was not saved and worn');
    await type('ears');
    assert(await p.locator('[data-pattern="stars"]').count() === 0 && await p.locator('[data-pattern="glitter"]').count() === 1, 'Earrings offer unsuitable patterns');
    await p.locator('#design-shape').selectOption('hearts'); await tool('color'); await p.locator('[data-design-color="1"][data-color="#f5d568"]').click(); await added('ears');
    profile = await saved();
    assert((await worn('ears'))?.shape === 'hearts' && profile.outfit.hat && profile.outfit.shoes && profile.outfit.top === labelId, 'Earrings replaced other slots');
    await tool('library'); await p.locator(`[data-edit-design="${labelId}"]`).click();
    assert(await p.locator('[data-sticker-index]').count() === 2, 'Returning to a top lost its stickers');
    checks.push('Heels, crown and earrings: own slots, sticker and pattern limits');

    await tool('stickers'); for (let i = 0; i < 3; i++) await p.locator('[data-add-sticker="star"]').click();
    assert(await p.locator('[data-add-sticker="star"]').isDisabled(), 'Sticker limit is not enforced');
    await p.locator('#design-remove-sticker').click(); assert(await p.locator('[data-add-sticker="star"]').isEnabled(), 'Removing a sticker should free a slot');
    await tool('name'); await p.locator('#design-name').fill('Mobiel ontwerp');
    for (const [width, height] of [[320,568],[375,667],[412,839],[667,375]]) {
      await p.setViewportSize({ width, height }); await tool('library'); await p.waitForTimeout(150); await painted();
      const model = await p.locator('.design-preview').boundingBox(), button = await p.locator('#design-save').boundingBox();
      await p.locator('#design-workspace').evaluate(el => el.scrollTop = el.scrollHeight);
      const after = await p.locator('.design-preview').boundingBox();
      assert(model.y === after.y && model.height === after.height, 'Preview scrolls away');
      // Ook met een open paneel blijft de ster zichtbaar: het paneel ligt ernaast of eronder.
      const star = await p.evaluate(() => FashionPreview.debug().find(v => v.id === 'design-model').bounds), tray = await p.locator('#design-workspace').boundingBox();
      assert(star.y >= 0 && star.x >= 0 && (star.y + star.height <= tray.y + 1 || star.x + star.width <= tray.x + 1), 'Tools cover the preview ' + JSON.stringify({ width, star, tray }));
      assert(button.y >= 0 && button.y + button.height <= height, 'Save button is offscreen');
      assert(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth && scrollY === 0), 'Horizontal overflow or page scrolling');
      await p.locator('[data-edit-design]').first().scrollIntoViewIfNeeded();
      await p.locator('#design-workspace').evaluate(el => el.scrollTop = 0);
      await p.screenshot({ path: `test-results/designer/mobile-${width}.png` });
    }
    await p.setViewportSize({ width: 375, height: 667 });
    await tool('stickers'); await p.locator('[data-add-sticker="flower"]').tap(); await slide('rotation', 60); await painted();
    await p.screenshot({ path: 'test-results/designer/mobile-stickers.png' });
    await p.locator('#design-back').tap(); await p.locator('#world-menu-toggle').tap(); await p.locator('#btn-world-designer').tap();
    assert(await p.locator('#design-name').inputValue() === 'Mobiel ontwerp', 'Returning lost the unfinished draft');
    checks.push('Sticker limit and removal, four mobile layouts, touch input and draft recovery');
    await p.locator('#design-save').tap(); await p.locator('#design-back').tap();
    await p.locator('#world-menu-toggle').tap(); await p.locator('#btn-world-players').tap();
    await p.locator('#profiles .new').tap(); await p.locator('#name-input').fill('Tweede speler'); await p.locator('#create-done').tap();
    await p.locator('#world-menu-toggle').tap(); await p.locator('#btn-world-designer').tap();
    assert(await p.locator('[data-edit-design]').count() === 0, 'Another player sees private designs');
    checks.push('Separate collections for different players');
    assert(errors.length === 0, errors.join('\n'));
    return { passed: checks, errors };
  } finally { await context.close(); }
}
