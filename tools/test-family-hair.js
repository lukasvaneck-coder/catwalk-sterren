// Playwright. Eigen browsercontext, inclusief echt opslaan, herladen en samen wandelen.
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const check=(v,m)=>{if(!v)throw Error(m);};
 const tap=s=>p.locator(s).tap(),button=name=>p.getByRole('button',{name,exact:true}).tap();
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]);
 const menu=async()=>{await tap('#world-menu-toggle');await tap('#btn-world-gezin');await p.waitForFunction(()=>Gezin.debug().ready);};
 const hair=async name=>{await button(name+' veranderen');await p.getByRole('tab',{name:'Haar'}).tap();};
 const shot=async n=>{await p.waitForTimeout(700);await p.screenshot({path:'test-results/gezin/kapsel-'+n+'.png'});};
 const ready=()=>p.waitForFunction(()=>World3D.debug().family.filter(f=>f.ready).length===2);
 try{
  await p.goto(page.url().split('/').slice(0,3).join('/')+'/');
  await tap('#profiles .new');await p.fill('#name-input','Ella');await tap('#hair-create');
  await tap('[data-hair-tab=left]');await tap('[data-part=left][data-value=braid]');
  await tap('[data-hair-panel=left] [data-layer=wavy]');
  await tap('[data-hair-panel=left] [data-feature=dye][data-value=rood]');
  await tap('[data-hair-tab=top]');await tap('[data-part=top][data-value=buns]');await tap('[data-crown]');
  await tap('[data-hair-tab=color]');await tap('[data-feature=hairColor][data-value=blond]');
  await tap('[data-hair-tab=name]');await p.fill('#hair-design-name','Sterrenvlecht');
  await tap('[data-apply]');await tap('#create-done');
  const original=await save(),entry=original.look.hairCollection[0];
  await menu();
  for(const name of ['Papa','Zusje']){await tap('#gz-erbij');await p.locator('#gz-kies .gz-tegel',{hasText:name}).tap();}
  await hair('Papa');await button('Sterrenvlecht');
  const head=()=>p.evaluate(()=>{
   const {figuren,staat}=Gezin.debug(),f=figuren.get(staat().leden[1].id);
   return f.pop.sections.get('head').objects.map(o=>o.name);
  });
  const names=await head();
  check(names.includes('hair-cap')&&!names.includes('korthaar'),'Kort haar blijft onder het ontwerp zitten');
  await button('Haarkleur Zwart');await shot('papa');
  await button('Klaar');await hair('Zusje');await button('Sterrenvlecht');await shot('zusje');
  const saved=await save(),[dad,sis]=saved.gezin.leden;
  check(JSON.stringify(saved.look)===JSON.stringify(original.look),'Speler of collectie gewijzigd');
  for(const member of [dad,sis])check(JSON.stringify(member.look.hairParts)===JSON.stringify(entry.parts),'Kapsel incompleet');
  check(dad.look.hairColor==='zwart'&&sis.look.hairColor==='blond','Kleur tussen gezinsleden gedeeld');
  await button('Klaar');await tap('#gz-wandel');await tap('#walk-all');await tap('#walk-start');
  await ready();await p.reload();await tap('#profiles .profile:not(.new)');await ready();
  await p.keyboard.down('ArrowLeft');await p.waitForFunction(()=>World._state().walkers.some(w=>w.moving));await p.keyboard.up('ArrowLeft');
  await shot('wandelen');await menu();await hair('Papa');
  check(await p.locator('.gz-kapsel[aria-pressed=true]').count()===1,'Selectie kwijt na opnieuw laden');
  await button('Kuif');check((await head()).includes('korthaar'),'Korte kapsels werken niet meer');
  const after=(await save()).gezin.leden;
  check(!after[0].look.hairParts&&!after[0].look.activeHairId&&after[1].look.hairParts.crown,'Terug naar standaardkapsel mislukt');
  check(errors.length===0,errors.join('; '));
  return {ok:true,colors:[dad.look.hairColor,sis.look.hairColor],wandelen:true,herladen:true};
 }catch(e){await shot('fout');throw Error(e.message+' '+errors.join('; '));}finally{await ctx.close();}
}
