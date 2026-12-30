// playwright-cli -s=tassen run-code --filename=tools/test-eigen-tassen.js   (server op 4173)
// Een tas ontwerpen op telefoon, tablet en liggend: bouwen, bewaren, herladen, aanpassen, dragen en verwijderen.
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],checks=[];p.on('pageerror',e=>errors.push(e.message));
 const check=(v,m)=>{if(!v)throw Error(m);},state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]);
 // De losse 3D-tas naast het poppetje: waar hij staat en hoe hij eruitziet (zonder beweging, dus elk verschil komt door een keuze).
 const spot=()=>p.evaluate(()=>DesignMirror.debug().find(v=>v.id==='design-model').solid.bag);
 const big=async()=>{await p.waitForTimeout(200);const b=await spot();return (await p.screenshot({clip:{x:b.left,y:b.top,width:b.size,height:b.size}})).toString('base64');};
 const atelier=async()=>{await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-designer').tap();await p.waitForFunction(()=>DesignMirror.debug().find(v=>v.id==='design-model')?.avatar.ready);await p.addStyleTag({content:'.toast,#toast,#toasts{display:none!important}'});};
 const pick=async(tab,option)=>{await p.locator(`[data-bag-tab=${tab}]`).tap();await p.locator(`[data-bag-option="${option}"]`).tap();};
 try{
  await p.goto('http://127.0.0.1:4173/');await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Tassenster');await p.locator('#create-done').tap();await atelier();
  await p.locator('[data-design-panel=type]').tap();check(!await p.locator('[data-design-panel=bag]').count(),'Tassenpaneel hoort alleen bij tassen');await p.locator('[data-design-type=bag]').tap();
  check(await p.locator('[data-bag-option]').count()===12,'Twaalf vormen verwacht');await p.waitForTimeout(200);await p.screenshot({path:'test-results/tas-1-vorm.png'});
  // Elk onderdeel verandert de tas zichtbaar.
  const choices={shape:'kitty',size:'l',handle:'strap',pocket:'heart',close:'heartflap',edge:'pearls',finish:'denim',charm:'bunny',peek:'flowers',letter:'M'};let last=await big();
  for(const [tab,option] of Object.entries(choices)){await pick(tab,option);check(await p.locator(`[data-bag-option="${option}"]`).getAttribute('aria-pressed')==='true','Niet gekozen: '+option);const now=await big();if(!['size','handle'].includes(tab))check(now!==last,'Geen verschil: '+tab);last=now;if(['pocket','charm','letter'].includes(tab)){await p.waitForTimeout(150);await p.screenshot({path:`test-results/tas-2-${tab}.png`});}}
  checks.push('tien onderdelen kiezen');
  await p.locator('[data-design-panel=color]').tap();check(await p.locator('[id^=design-color-][type=color]').count()===4,'Vier kleuren verwacht');
  await p.locator('[data-design-color="0"][data-color="#a68bd5"]').tap();await p.locator('[data-design-color="2"][data-color="#8fc4a3"]').tap();await p.locator('[data-design-color="3"][data-color="#e34f52"]').tap();await p.locator('[data-pattern=stars]').tap();await p.screenshot({path:'test-results/tas-3-kleur.png'});
  await p.locator('[data-design-panel=stickers]').tap();last=await big();await p.locator('[data-add-sticker=rainbow]').tap();check(await big()!==last,'Sticker niet zichtbaar');
  await p.locator('[data-design-panel=name]').tap();await p.locator('#design-name').fill('Poezentas');await p.locator('#design-panel-close').tap();await p.waitForTimeout(200);
  const layout=await p.evaluate(()=>{const v=DesignMirror.debug().find(v=>v.id==='design-model'),b=v.solid.bag,d=v.bounds;return {b:[b.left,b.left+b.size],d:[d.x,d.x+d.width]};});check(layout.b[0]>=layout.d[1]-1&&layout.b[1]<=390,'Tas en poppetje overlappen '+JSON.stringify(layout));
  await p.screenshot({path:'test-results/tas-4-klaar.png'});await p.locator('#design-save').tap();
  let q=await state(),bag=q.customDesigns.find(d=>d.cat==='bag');check(bag&&q.outfit.bag===bag.id&&q.outfit.top&&bag.name==='Poezentas','Niet bewaard of aangetrokken');
  for(const [k,v] of Object.entries({...choices,pocketColor:'#8fc4a3',handleColor:'#e34f52'}))check((k==='shape'?bag.shape:bag.bag[k])===v,'Verloren: '+k);checks.push('vier kleuren, sticker, naam, bewaren en aantrekken');
  await p.reload();await p.locator('#profiles .profile').first().tap();
  const worn=await p.evaluate(()=>{const q=JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0],m=Avatar3D.create();m.update(q,new THREE.Vector3(),{now:1000});const d=m.debug(),own=window.WorldDoll||typeof WorldDoll!=='undefined',r=own?{ok:!!m.root.getObjectByName('own-bag')&&!!m.root.getObjectByName('bag-cross')&&!d.simple}:{ok:!!m.root.getObjectByName('bag:'+q.outfit.bag)};m.dispose();return r;});check(worn.ok,'Tas loopt niet mee in 3D '+JSON.stringify(worn));checks.push('na herladen in het 3D-dorp');
  await atelier();await p.locator('[data-design-panel=library]').tap();await p.locator('[data-edit-design]').tap();check(await p.locator('[data-bag-option]').count()>0,'Bewerken opent de tassenbouwer niet');
  await pick('handle','back');check((await p.locator('#bag-worn').textContent()).includes('rug'),'Uitleg over dragen mist');await p.locator('#design-save').tap();q=await state();check(q.customDesigns.length===1&&q.customDesigns[0].bag.handle==='back','Aanpassen maakte een kopie');
  await p.locator('[data-design-panel=bag]').tap();for(let i=0;i<25;i++)await p.locator('#bag-surprise').tap();await p.screenshot({path:'test-results/tas-5-verras.png'});check((await state()).customDesigns[0].name==='Poezentas','Verrassing overschreef het bewaarde ontwerp');checks.push('aanpassen en 25 keer verrassen');
  for(const [width,height] of [[320,568],[768,1024],[844,390],[1280,800]]){await p.setViewportSize({width,height});await p.waitForTimeout(250);const r=await p.evaluate(()=>{const b=DesignMirror.debug().find(v=>v.id==='design-model').solid.bag,f={left:b.left,right:b.left+b.size,top:b.top,bottom:b.top+b.size,width:b.size},w=document.querySelector('#design-workspace').getBoundingClientRect(),s=document.querySelector('#design-save').getBoundingClientRect(),o=[...document.querySelectorAll('#bag-options .design-choice,.bag-tabs .design-choice,.design-dock button')].map(b=>Math.min(b.offsetWidth,b.offsetHeight));return {over:f.right>w.left+1&&f.bottom>w.top+1&&f.left<w.right&&f.top<w.bottom,scroll:document.documentElement.scrollWidth>innerWidth,save:s.right<=innerWidth,small:Math.min(...o),size:f.width};});await p.screenshot({path:`test-results/tas-6-${width}.png`});check(!r.over&&!r.scroll&&r.save&&r.small>=40&&r.size>=88,`Indeling ${width}: ${JSON.stringify(r)}`);}
  checks.push('vier schermformaten');
  await p.setViewportSize({width:390,height:844});await p.locator('[data-design-panel=library]').tap();await p.locator('[data-delete-design]').tap();await p.locator('[data-delete-confirm]').tap();q=await state();check(!q.customDesigns.length&&!q.outfit.bag&&q.outfit.top,'Verwijderen klopt niet');checks.push('verwijderen');
  check(!errors.length,errors.join('\n'));return {checks};
 }catch(e){await p.screenshot({path:'test-results/tas-fout.png'});throw e;}finally{await ctx.close();}
}
