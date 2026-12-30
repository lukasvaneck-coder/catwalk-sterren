// Run against a local game opened with playwright-cli:
// playwright-cli run-code --filename=tools/test-mobile-portrait.js
// Uses a separate browser context, so existing player saves stay untouched.
async page => {
  const context = await page.context().browser().newContext({
    viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1,
  });
  const testPage = await context.newPage();
  const warnings = [], errors = [], checks = [];
  testPage.on('pageerror', e => errors.push(e.message));
  testPage.on('console', m => { if (['warning', 'error'].includes(m.type()) && !m.text().startsWith('Scripts "build/three.js"')) warnings.push(m.text()); });
  const assert = (value, message) => { if (!value) throw new Error(message); };
  // De werkplekken van een ruimte zitten op een telefoon in een uitklapmenu.
  const station = async id => {
    await testPage.waitForFunction(() => document.body.dataset.screen === 'screen-fashion-room' && FashionRoom.debug().avatar?.ready);
    await testPage.locator('#fashion-room .mobile-drawer-toggle').tap();
    await testPage.locator(`[data-fashion-station="${id}"]`).tap();
  };
  try {
    await testPage.bringToFront();
    await testPage.goto(page.url());
    await testPage.locator('#profiles .new').tap();
    await testPage.locator('#name-input').fill('Mobiele test');
    await testPage.locator('#create-done').tap();
    await testPage.waitForFunction(() => Avatar.isReady());

    for (let visit = 0; visit < 2; visit++) {
      await testPage.locator('#world-menu-toggle').tap();
      await testPage.locator('#btn-world-learning').tap();
      await station('lesson_weather');
      assert((await testPage.locator('.modal').boundingBox()).y >= 0, 'Top of learning dialog is clipped');
      await testPage.locator('[data-lesson="weer_fris"]').tap();
      await testPage.locator('#game-menu-toggle').tap();
      await testPage.locator('#btn-world').tap();
      await testPage.waitForFunction(() => {
        return World._state().active && World3D.debug().avatarReady;
      });
    }
    checks.push('Tall modal and village re-entry');

    await testPage.locator('#world-menu-toggle').tap();
    await testPage.locator('#btn-world-learning').tap();
    await station('lesson_weather');
    await testPage.locator('[data-lesson="weer_fris"]').tap();
    const layouts = [];
    for (const [width, height] of [[320,568],[375,667],[412,839]]) {
      await testPage.setViewportSize({width,height});
      await testPage.locator('#wardrobe-toggle').tap();
      await testPage.locator('#tabs button').first().tap();
      // De spiegel vult het scherm; de ster zelf moet boven de open kledingkast blijven staan.
      const model = async () => { await testPage.waitForTimeout(400); return testPage.evaluate(() => FashionPreview.debug().find(v => v.id === 'stage').bounds); };
      const before = await model();
      await testPage.locator('#grid').evaluate(e => e.scrollTop = e.scrollHeight);
      const after = await model();
      const panel = await testPage.locator('#wardrobe-panel').boundingBox();
      const grid = await testPage.locator('#grid').boundingBox();
      const jury = await testPage.locator('#btn-jury').boundingBox();
      assert(before.y === after.y && before.height === after.height, 'Model moved while scrolling clothes');
      assert(after.height > 100 && after.y >= 0 && after.y + after.height <= panel.y + 1, 'Model is clipped or covered by the closet ' + JSON.stringify({ width, after, panel }));
      assert(grid.height > 60 && grid.y + grid.height <= jury.y, 'Jury button covers clothes');
      assert(jury.y + jury.height <= height, 'Jury button is outside the screen');
      assert(await testPage.evaluate(() => document.documentElement.scrollWidth === innerWidth && scrollY === 0), 'Page overflow');
      await testPage.locator('#wardrobe-close').tap();
      await testPage.locator('#challenge-toggle').tap();
      assert(await testPage.locator('#challenge-dialog').evaluate(e => e.open), 'Challenge did not open');
      await testPage.getByRole('button',{name:'Opdracht sluiten',exact:true}).tap();
      await testPage.locator('#game-menu-toggle').tap();
      await testPage.locator('#game-menu [data-close-game-dialog]').tap();
      await testPage.waitForFunction(() => !document.querySelector('#game-menu').open && document.querySelector('#game-menu-toggle').getAttribute('aria-expanded') === 'false');
      layouts.push({width,height,model:after,grid,jury});
    }
    checks.push('Visible model, separate closet scrolling, unobstructed jury at three portrait sizes');
    checks.push('Challenge and menu touch dismissal');
    await testPage.locator('#game-menu-toggle').tap();
    await testPage.locator('#btn-world').tap();

    const backgrounds = await testPage.evaluate(() => {
      const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 720;
      const ctx = canvas.getContext('2d');
      Backgrounds.draw(ctx, 'stad', 480, 720);
      Backgrounds.draw(ctx, 'turnzaal', 480, 720);
      return ctx.getTransform().isIdentity;
    });
    assert(backgrounds, 'Drawing left an unbalanced canvas transform');
    checks.push('City and gym backgrounds');

    await testPage.locator('#world-menu-toggle').tap();
    await testPage.locator('#btn-world-parkour').tap();
    await station('race_rain');
    await testPage.locator('[data-course="rain"]').tap();
    // Observe real simulation state; movement and jumping use browser input.
    await testPage.evaluate(() => {
      const create = ParkourRules.create;
      ParkourRules.create = (...args) => (window.__portraitRace = create(...args));
    });
    await testPage.locator('#pk-start').tap();
    await testPage.waitForFunction(() => window.__portraitRace.countdown === 0);
    const canvas = await testPage.locator('#pk-canvas').boundingBox();
    const jumpButton = await testPage.locator('#pk-jump').boundingBox();
    assert(canvas.height > testPage.viewportSize().height * .5, 'Race field is too small');
    // Het raceveld vult het scherm en de knoppen zweven eronderin: ze mogen elkaar en de tijdbalk niet raken.
    const screen = testPage.viewportSize(), stick = await testPage.locator('#pk-stick').boundingBox(), clockBox = await testPage.locator('#pk-clock').boundingBox();
    for (const [name, b] of [['jump', jumpButton], ['stick', stick]]) {
      assert(b.x >= 0 && b.x + b.width <= screen.width && b.y + b.height <= screen.height, 'Race control falls outside the screen: ' + name);
      assert(b.y >= screen.height * .7 && b.y > clockBox.y + clockBox.height, 'Race control covers the race field: ' + name + ' ' + JSON.stringify({ b, clockBox }));
    }
    assert(stick.x + stick.width <= jumpButton.x, 'Race controls overlap');
    checks.push('Portrait race field and controls');

    if (context.browser().browserType().name() === 'chromium') {
      const cdp = await context.newCDPSession(testPage);
      const arrowBox = await testPage.locator('#pk-stick').boundingBox();
      const jumpBox = await testPage.locator('#pk-jump').boundingBox();
      const arrow = { id: 1, x: arrowBox.x + arrowBox.width * .85, y: arrowBox.y + arrowBox.height / 2 };
      const jump = { id: 2, x: jumpBox.x + jumpBox.width / 2, y: jumpBox.y + jumpBox.height / 2 };
      const startX=await testPage.evaluate(()=>window.__portraitRace.player.x);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [arrow] });
      await testPage.waitForTimeout(150);assert(await testPage.evaluate(x=>window.__portraitRace.player.x>x,startX),'Thumbstick did not move player');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [arrow, jump] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [jump] });
      assert(await testPage.evaluate(() => window.__portraitRace.jump > 0), 'Jump failed while holding a steering stick');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const stoppedX=await testPage.evaluate(()=>window.__portraitRace.player.x);await testPage.waitForTimeout(150);assert(await testPage.evaluate(x=>Math.abs(window.__portraitRace.player.x-x)<1,stoppedX),'Steering stuck after release');
      checks.push('Two-finger thumbstick steering, jump and release');
    } else {
      await testPage.locator('#pk-jump').tap();
      assert(await testPage.evaluate(() => window.__portraitRace.jump > 0), 'Touch jump failed');
      checks.push('Touch jump (multitouch requires Chromium CDP)');
    }
    await testPage.locator('#pk-pause').tap();
    const clock = await testPage.locator('#pk-clock').innerText();
    await testPage.waitForTimeout(350);
    assert(await testPage.locator('#pk-clock').innerText() === clock, 'Paused clock changed');
    await testPage.locator('#pk-resume').tap();
    checks.push('Pause and resume');
    assert(!errors.length && !warnings.length, JSON.stringify({ errors, warnings }));
    return { passed: checks, layouts, race:canvas, errors, warnings };
  } finally {
    await context.close();
  }
}
