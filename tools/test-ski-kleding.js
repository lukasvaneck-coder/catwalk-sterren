// Skikleding maken vanuit het skihuis: dragen, bewaren, ander werk behouden en weggooien.
async page=>{
 const check=(v,m)=>{if(!v)throw Error(m)},errors=[],ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.emulateMedia({reducedMotion:'no-preference'});
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]);
 const shot=n=>p.screenshot({path:`test-results/ski-${n}.png`}),doll=()=>p.waitForFunction(()=>FashionPreview.debug().some(v=>v.id==='ski-doll'&&v.avatar.ready));
 const fits=async(sel,where)=>{const w=await p.viewportSize();for(const b of await p.locator(sel).all()){if(!await b.isVisible())continue;const r=await b.boundingBox();check(r.width>=44&&r.height>=43.5,`Knop te klein ${where}: ${await b.textContent()}`);check(r.x>=-1&&r.x+r.width<=w.width+1&&r.y>=-1&&r.y+r.height<=w.height+1,`Buiten beeld ${where}: ${await b.textContent()} ${JSON.stringify(r)}`);}};
 // Speelt de afdaling versneld af met een stuurman; de echte lus tekent intussen gewoon door.
 const ride=pilot=>p.evaluate(async kind=>{const s=Ski._state();while(!s.finished){for(let i=0;i<20&&!s.finished;i++){const g=s.gates[s.next],x=kind==='aim'&&g?Math.max(-1,Math.min(1,Math.atan2(g.x-s.x,Math.max(3,g.z-s.z))*1.25)):0;SkiRules.step(s,1/60,{x,tuck:kind==='tuck'});}await new Promise(requestAnimationFrame);}return {time:SkiRules.total(s),missed:s.missed,top:s.top};},pilot);
 try{
  await p.goto('http://127.0.0.1:4175');await p.waitForFunction(()=>Avatar.isReady());
  await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Skister');await p.locator('#create-done').tap();await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-ski').tap();await doll();
  // Zelf een helm maken vanuit het skihuis, terug, dragen en skiën.
  await p.locator('[data-ski-tab=hat]').tap();await p.locator('#ski-make').tap();await p.waitForFunction(()=>DesignMirror.debug().some(v=>v.id==='design-model'&&v.solid?.avatar.ready));await p.locator('[data-design-panel=type]').tap();await p.waitForTimeout(300);await shot('ontwerp');
  check(await p.locator('[data-design-theme]').count()===3&&await p.locator('[data-design-type]').count()===6,'Skispullen in het atelier');await p.locator('#design-panel-close').tap();await p.locator('#design-save').tap();await p.locator('#design-back').tap();await doll();
  let s=await state();const helm=s.customDesigns.at(-1);check(helm?.cat==='hat'&&s.ski.outfit.hat===helm.id&&!s.outfit.hat,'Helm hoort op de piste, niet in het dorp');check(await p.locator(`[data-ski-item="${helm.id}"][aria-pressed=true]`).count()===1,'Eigen helm niet gekozen in het skihuis');
  // Een ander ontwerp waar je mee bezig was, blijft bewaard.
  await p.locator('#ski-exit').tap();await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-designer').tap();await p.waitForFunction(()=>DesignMirror.debug().some(v=>v.id==='design-model'));await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-theme=free]').tap();await p.locator('[data-design-type=bag]').tap();await p.locator('#design-back').tap();check((await state()).designDraft?.cat==='bag','Tas in de maak');
  await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-ski').tap();await doll();await p.locator('[data-ski-tab=hand]').tap();await p.locator('#ski-make').tap();await p.waitForFunction(()=>DesignMirror.debug().some(v=>v.id==='design-model'&&v.solid?.avatar.ready));await p.locator('#design-save').tap();await p.locator('#design-back').tap();await doll();s=await state();const ski=s.customDesigns.at(-1);check(ski.cat==='hand'&&s.ski.outfit.hand===ski.id&&!s.outfit.hand&&s.designDraft?.cat==='bag'&&!s.ski.wacht,'Tas in de maak is kwijt');
  await p.reload();await p.locator('#profiles .profile').first().tap();s=await state();check(s.ski.outfit.hat===helm.id,'Weg na herladen');
  // Weggooien geeft de huurhelm terug.
  await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-designer').tap();await p.locator('[data-design-panel=library]').tap();await p.locator(`[data-delete-design="${helm.id}"]`).tap();await p.locator('[data-delete-confirm]').tap();s=await state();check(s.ski.outfit.hat==='ski_huur_hat'&&s.customDesigns.length===1,'Huurhelm komt niet terug');
  check(!errors.length,errors.join('; '));return 'Skikleding OK';
 }catch(e){await shot('fout').catch(()=>{});throw Error(e.message.slice(0,600)+' | '+errors.join('; '));}finally{await ctx.close();}
}
