// playwright-cli -s=town run-code --filename=tools/test-town-browser.js
// Eigen context; alle echte spelers blijven intact. Looproutes worden ook geometrisch getest in test-town.js.
async page => {
  const context=await page.context().browser().newContext({viewport:{width:1280,height:800},hasTouch:true});
  const p=await context.newPage(),errors=[],checks=[];await p.bringToFront();
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().startsWith('Scripts "build/three.js"'))errors.push(m.text());});
  const assert=(ok,message)=>{if(!ok)throw new Error(message);};
  const profile=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]);
  const world=()=>p.waitForFunction(()=>document.body.dataset.screen==='screen-world'&&World._state().active);
  const at=async(id,type='house')=>{
    // Avoid pagehide overwriting the intentionally seeded position with the old runtime position.
    await p.evaluate(()=>{World.hide();});
    await p.evaluate(({id,type})=>{const db=JSON.parse(localStorage.getItem('catwalk-sterren-v1'));const t=(type==='house'?TownRules.HOUSES:type==='node'?TownRules.NODES:TownRules.NPCS).find(t=>t.id===id);db.profiles[0].town.pos={x:t.x,y:t.y};localStorage.setItem('catwalk-sterren-v1',JSON.stringify(db));},{id,type});
    await p.reload();await p.locator('#profiles .profile').first().click();await world();await p.locator(`[data-${type}="${id}"]`).click();
  };
  // De meeste deuren komen eerst in een ruimte met werkplekken; op een aanraakscherm zitten die in een uitklapmenu.
  const room=()=>p.waitForFunction(()=>document.body.dataset.screen==='screen-fashion-room'&&FashionRoom.debug().avatar?.ready);
  const station=async id=>{await room();const toggle=p.locator('#fashion-room .mobile-drawer-toggle');if(await toggle.isVisible())await toggle.click();await p.locator(`[data-fashion-station="${id}"]`).click();};
  const leave=async()=>{await room();await p.locator('#fashion-exit').click();await world();};
  const panel=async()=>{if(!await p.locator('#activity-panel').isVisible())await p.locator('.activity-layout>.mobile-drawer-toggle').click();};
  // Verzorgen duurt even: je poppetje doet het echt.
  const careAll=async()=>{for(const id of ['aaien','water','spelen']){await panel();await p.locator(`[data-care="${id}"]`).click();await p.waitForFunction(id=>document.querySelector(`[data-care="${id}"]`).disabled,id,{timeout:15000});}};
  try{
    await p.goto(page.url().split('/').slice(0,3).join('/')+'/');
    await p.locator('#profiles .new').click();await p.locator('#name-input').fill('Dorpsspeeltest');await p.locator('#create-done').click();await world();
    await p.waitForFunction(()=>Avatar.isReady());
    assert(await p.evaluate(()=>World3D.debug().buildings)===17,'There must be seventeen real buildings');
    await p.screenshot({path:'test-results/town/desktop.png'});
    await p.locator('#village-overview').click();assert(await p.locator('[data-destination]').count()===17,'Map is missing destinations');
    await p.screenshot({path:'test-results/town/map.png'});
    await p.locator('[data-destination="kleedkamer"]').click();
    const before=await p.evaluate(()=>World._state().pos);
    await p.waitForFunction(start=>Math.hypot(World._state().pos.x-start.x,World._state().pos.y-start.y)>60,before);
    await p.waitForFunction(()=>document.body.dataset.screen==='screen-fashion-room',null,{timeout:15000});
    assert((await profile()).town.visited.includes('kleedkamer'),'Walking through a door did not stamp passport');
    await station('closet');await p.waitForFunction(()=>document.body.dataset.screen==='screen-game');
    if(!await p.locator('#btn-world').isVisible()){await p.locator('#game-menu-toggle').click();await p.locator('#btn-world').waitFor({timeout:5000}).catch(()=>{throw new Error('Menu button does nothing: #game-menu-toggle');});}await p.locator('#btn-world').click();await world();
    assert(await p.evaluate(()=>TownRules.dist(World._state().pos,TownRules.HOUSES.find(h=>h.id==='kleedkamer')))<40,'Returning from building lost location');
    checks.push('Large map, actual walking route, automatic entry, passport and returning to the same door');

    await at('keuken');await p.locator('#food-exit').click();await world();await at('supermarkt');await p.locator('#food-exit').click();await world();
    await at('atelier');await station('sew');await p.locator('[data-design-panel=type]').click();assert(await p.locator('#design-shape').isVisible(),'Atelier door failed');await p.locator('#design-back').click();await leave();
    await at('race');await station('race_school');await p.locator('#pk-start').waitFor({timeout:15000});await p.locator('#pk-exit').click();await leave();
    await at('speeltuin');await station('play_trampoline');await p.locator('#st-exit').waitFor({timeout:15000});await p.locator('#st-exit').click();await leave();
    await at('winkel');await station('shop_clothes');await p.locator('#shop-close').waitFor({timeout:15000});await p.locator('#shop-close').click();await leave();
    await at('puzzel');for(const rule of ['mono','buren','tegenover']){await station('color_'+rule);await p.locator(`[data-color-rule="${rule}"]`).waitFor({timeout:15000});await p.locator('#colors-close').click();}await leave();
    await at('leshuis');const lessons=new Set();for(const group of ['weather','budget']){await station('lesson_'+group);await p.locator('#learning-close').waitFor({timeout:15000});for(const id of await p.locator('[data-lesson]').evaluateAll(list=>list.map(b=>b.dataset.lesson)))lessons.add(id);await p.locator('#learning-close').click();}assert(lessons.size===10,'Learning house failed');await leave();
    for(const id of ['thuis','kerstboomhuis']){await at(id);await p.waitForSelector('.th-laden.weg',{state:'attached'});await p.locator('.th-terug').click();await world();}
    await at('salon');await station('mirror');await p.locator('#create-done').waitFor({timeout:15000});await p.locator('#create-cancel').click();await leave();
    await at('ski');await p.locator('#ski-exit').click();await world();
    checks.push('Doors for atelier, races, playground, shop, colors, weather/budget, salon and ski slope');

    await at('foto');await panel();await p.locator('[data-photo-bg="disco"]').click();await p.locator('#activity-photo').click();
    assert((await p.locator('#photo-dl').getAttribute('href')).startsWith('data:image/png'),'Photo did not produce a saveable image');
    await p.locator('#photo-close').click();await p.locator('#activity-exit').click();await world();
    await at('knuffel');const coinsBefore=(await profile()).coins;
    await careAll();
    const cared=await profile();assert(cared.coins>coinsBefore&&cared.town.cared.length===1,'Pet care did not award');
    await p.locator('#activity-exit').click();await world();await at('knuffel');
    await careAll();
    assert((await profile()).coins===cared.coins,'Same pet awarded twice');await p.locator('#activity-exit').click();
    checks.push('Photo studio, companions and one care reward per pet');

    await at('disco');await p.locator('#activity-start').click();await p.locator('#activity-pause').click();
    const pausedTime=await p.evaluate(()=>TownActivities._state().time);await p.waitForTimeout(220);assert(await p.evaluate(()=>TownActivities._state().time)===pausedTime,'Paused dance kept running');await p.locator('#activity-pause').click();
    for(let i=0;i<12;i++){
      await p.waitForFunction(i=>{const s=TownActivities._state();return s.time>=s.lead+i*s.beat-.18;},i);
      const pad=await p.evaluate(i=>TownActivities._state().notes[i],i);await p.locator(`[data-pad="${pad}"]`).click();
      if(i===3)await p.screenshot({path:'test-results/town/disco.png'});
    }
    await p.waitForSelector('#activity-again');assert((await profile()).town.records.disco.stars===3,'Perfect rhythm did not award 3 stars');
    const finishedCoins=(await profile()).coins;await p.waitForTimeout(200);assert((await profile()).coins===finishedCoins,'Finish awarded more than once');
    await p.locator('#activity-exit').click();await world();
    await at('balzaal');await p.locator('#activity-start').click();
    for(let round=0;round<4;round++){
      await p.waitForFunction(()=>TownActivities._state()?.phase==='input');
      const sequence=await p.evaluate(()=>TownActivities._state().sequence.slice(0,TownActivities._state().round+3));
      if(round===0)await p.screenshot({path:'test-results/town/ballroom.png'});
      for(const pad of sequence)await p.locator(`[data-pad="${pad}"]`).click();
    }
    assert((await profile()).town.records.balzaal.stars===3,'Ballroom completion failed');await p.locator('#activity-exit').click();await world();
    assert((await profile()).town.visited.length===17,'Not all doors stamped the passport');
    checks.push('Rhythm timing, pause/resume, complete disco and ballroom games, records and exactly one reward');

    await p.locator('#village-journal').click();await p.locator('[data-accept="garden"]').click();await p.locator('#town-dialog-close').click();
    for(const id of ['garden_1','garden_2','garden_3']){await at(id,'node');assert((await profile()).town.collected.includes(id),'Watering did not persist: '+id+' '+JSON.stringify((await profile()).town));}
    await p.locator('#village-journal').click();await p.locator('[data-claim="garden"]').click();
    const claimCoins=(await profile()).coins;assert((await profile()).town.completed.includes('garden'),'Quest claim not saved');
    await p.locator('#town-dialog-close').click();await p.reload();await p.locator('#profiles .profile').first().click();await world();
    await p.locator('#village-journal').click();assert(await p.locator('[data-claim="garden"]').count()===0,'Quest reward available again after reload');
    assert((await profile()).coins===claimCoins,'Quest duplicated coins');await p.screenshot({path:'test-results/town/journal.png'});await p.locator('#town-dialog-close').click();
    checks.push('Outdoor watering, quest progress across reload and one-time quest reward');

    for(const [width,height] of [[320,568],[375,667],[412,839],[667,375]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(50);
      const controls=await p.locator('.world-bottom').boundingBox(),avatar=await p.evaluate(()=>{const p=World._state().pos,top=World3D.project(p.x,p.y,1.4),bottom=World3D.project(p.x,p.y);return {y:top.y,height:bottom.y-top.y};});
      assert(controls.y>=0&&controls.y+controls.height<=height,'Walking controls outside viewport');
      assert(controls.height<height*.32,'Walking controls cover too much of village');
      assert(avatar.y>30&&avatar.y+avatar.height<controls.y,'Player hidden behind HUD');
      assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth),'Horizontal page overflow');
      await p.screenshot({path:`test-results/town/mobile-${width}.png`});
      await p.locator('#village-overview').tap();assert(await p.locator('[data-destination="balzaal"]').isVisible(),'Last destination inaccessible');await p.locator('#town-dialog-close').tap();
      const before=await p.evaluate(()=>World._state().pos);
      const floor=await p.evaluate(()=>{const p=World._state().pos;for(const [dx,dy] of [[80,50],[-80,50],[0,-80],[80,-50]]){const q={x:p.x+dx,y:p.y+dy},screen=World3D.project(q.x,q.y);if(TownRules.walkable(q.x,q.y)&&screen.y>70&&screen.y<innerHeight-100&&!World3D.hitTest(screen.x,screen.y))return screen;}throw Error('No nearby floor target');});
      await p.touchscreen.tap(floor.x,floor.y);await p.waitForFunction(start=>TownRules.dist(World._state().pos,start)>1,before,{timeout:5000});

    }
    checks.push('Four mobile/landscape layouts, accessible map, visible avatar and movement after dialogs');
    assert(!errors.length,errors.join('\n'));return {passed:checks,errors};
  }finally{await context.close();}
}
