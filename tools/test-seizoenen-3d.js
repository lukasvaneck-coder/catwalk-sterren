async page=>{
 // Alle controles lopen naast elkaar, elk met een eigen testprofiel.
 const errors=[],check=(v,m)=>{if(!v)throw Error(m)},browser=page.context().browser();
 async function speler(breed,doe){
  const ctx=await browser.newContext(breed?{viewport:{width:1280,height:800}}:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const klaar=()=>p.waitForFunction(()=>World3D.debug().avatarReady);
  const naar=async(id,x,y,naam)=>{await p.evaluate(([x,y])=>{World.hide();const db=JSON.parse(localStorage.getItem('catwalk-sterren-v1'));db.profiles[0].town.pos={x,y};localStorage.setItem('catwalk-sterren-v1',JSON.stringify(db));},[x,y]);await p.goto('http://127.0.0.1:4173/?seizoen='+id);await p.locator('#profiles .profile').first().click();await klaar();await p.waitForTimeout(900);await p.screenshot({path:`test-results/seizoen-${id}-${naam}.png`});return p.evaluate(()=>World3D.debug());};
  try{await p.goto('http://127.0.0.1:4173');await p.locator('#profiles .new').click();await p.locator('#name-input').fill('Seizoen');await p.locator('#create-done').click();await klaar();return await doe(p,naar);}finally{await ctx.close();}
 }
 const seizoen=id=>speler(false,async(p,naar)=>{
  const d=await naar(id,1282,960,'plein');check(d.seizoen===id&&!d.contextLost&&d.drawCalls>0,'Seizoen '+id);if(id!=='lente')check(d.deeltjes>0,'Geen weer in '+id);
  await naar(id,2050,1290,'vijver');return [id,d.drawCalls];
 });
 const resultaat=await Promise.all([...['winter','lente','zomer','herfst'].map(seizoen),
  speler(true,async(p,naar)=>{check(await p.evaluate(()=>World3D.debug().seizoen===Seasons.van(new Date())),'Volgt de datum niet');for(const id of ['winter','lente','zomer','herfst'])await naar(id,1282,960,'breed');return ['breed',true];}),
  // In de lente wisselen buien en droge momenten elkaar af (één ronde duurt 52 seconden).
  speler(false,async(p,naar)=>{await naar('lente',1282,960,'bui');const nat=()=>World3D.debug().deeltjes>0,droog=()=>World3D.debug().deeltjes===0;await p.waitForFunction(nat,{},{timeout:60000});await p.waitForFunction(droog,{},{timeout:60000});return ['bui',true];}),
  // De weerknop zet sneeuw en regen uit en aan, onthoudt de keuze en laat het sneeuwdek liggen.
  speler(false,async(p,naar)=>{
   const knop=p.locator('#village-weather'),nat=()=>World3D.debug().deeltjes>0&&World3D.debug().kracht>.9,droog=()=>World3D.debug().deeltjes===0;
   await naar('winter',1282,960,'knop-aan');check(await p.evaluate(nat),'Het sneeuwt niet vanzelf');
   check(await p.evaluate(()=>{const v=[...document.querySelectorAll('#world-menu-toggle,.town-hud-buttons button')].map(b=>b.getBoundingClientRect());return v.every((a,i)=>a.left>=0&&a.right<=innerWidth&&a.height>=44&&v.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left));}),'Knoppen bovenin passen niet');
   await knop.tap();await p.waitForFunction(droog,{},{timeout:15000});check(await knop.getAttribute('aria-label')==='Sneeuw aanzetten','Verkeerde naam op weerknop');check(!(await p.locator('#world-action').innerText()).includes('Het sneeuwt'),'Groet zegt nog dat het sneeuwt');
   check((await naar('winter',1282,960,'knop-uit')).deeltjes===0,'Keuze niet onthouden');await knop.tap();await p.waitForFunction(nat,{},{timeout:15000});
   await knop.tap();await p.waitForFunction(droog,{},{timeout:15000});await naar('lente',1282,960,'knop-droog');check(await p.evaluate(droog),'Regen luistert niet naar de knop');
   await knop.tap();await p.waitForFunction(nat,{},{timeout:15000});
   for(const id of ['zomer','herfst']){const d=await naar(id,1282,960,'knop');check(d.deeltjes>0&&await knop.isHidden(),'Weerknop hoort niet in '+id);}return ['knop',true];
  }),
  speler(false,async(p,naar)=>{await p.emulateMedia({reducedMotion:'reduce'});check((await naar('winter',1282,960,'rustig')).deeltjes===0,'Rustige weergave krijgt toch vallende sneeuw');check(await p.locator('#village-weather').isHidden(),'Weerknop zonder weer');return ['rustig',true];}),
 ]);
 check(!errors.length,errors.join(';'));return Object.fromEntries(resultaat);
}
