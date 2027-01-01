// playwright-cli -s=gezin run-code --filename=tools/test-gezin.js (open eerst de game op een lokale server)
// Eigen browsercontext: echte spelers blijven intact. Gezin maken, aankleden, foto, opslag, wonen in het eigen huis en telefoonmaten.
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:1280,height:800},hasTouch:true}),p=await ctx.newPage(),errors=[],ok=[];await p.bringToFront();p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n').slice(1,3)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('dialog',d=>d.accept());
 const check=(v,m)=>{if(!v)throw Error(m);},save=i=>p.evaluate(i=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[i],i),dorp=()=>p.waitForFunction(()=>document.body.dataset.screen==='screen-world'&&World._state().active);
 const menu=async id=>{await p.locator('#world-menu-toggle').click();await p.locator(id).click();},gezin=()=>p.waitForFunction(()=>Gezin.debug().ready),huis=()=>p.waitForFunction(()=>OwnHouse.debug().ready&&OwnHouse.debug().avatar.ready),foto=n=>p.screenshot({path:`test-results/gezin/${n}.png`});
 const kaart=async t=>{await p.locator('#gz-erbij').click();await p.locator('#gz-kies .gz-tegel',{hasText:t}).first().click();await p.waitForTimeout(150);},tab=t=>p.locator('.gz-tabs button',{hasText:t}).click();
 try{
  await p.goto(page.url().split('/').slice(0,3).join('/')+'/');
  for(const n of ['Ster','Bo']){await p.locator('#profiles .new').click();await p.locator('#name-input').fill(n);await p.locator('#create-done').click();await dorp();await menu('#btn-world-players');}
  await p.locator('#profiles .profile').first().click();await dorp();const voor=await save(0);check(!voor.gezin?.leden?.length,'Nieuwe speler heeft al een gezin');
  await menu('#btn-world-gezin');await gezin();await p.locator('.gz-start .gz-kn',{hasText:'Voorbeeldgezin'}).click();await p.waitForFunction(()=>Gezin.debug().staat().leden.length===5);await p.waitForTimeout(300);
  let g=(await save(0)).gezin;check(g.leden.map(l=>l.rol).join()==='papa,mama,broer,zus'&&new Set(g.leden.map(l=>l.id)).size===4,'Gezin niet goed bewaard '+JSON.stringify(g.leden.map(l=>[l.id,l.rol])));check(g.leden[0].look.skin===voor.look.skin,'Papa lijkt niet op de ster');
  await kaart('Baby');await kaart('Bo');g=(await save(0)).gezin;check(g.leden.length===6&&g.leden[5].rol==='speler'&&!g.leden[5].look,'Zus uit het spel niet als verwijzing bewaard');ok.push('gezin gemaakt');
  // papa: baard, kapsel, kleur en naam
  await p.locator('.gz-lid',{hasText:'Papa'}).click();await tab('Haar');
  // Het oude lange haar bleef tot onder de kin hangen, ook als het gekozen kapsel kort was.
  const langHaar=()=>p.evaluate(()=>{
   const {figuren,staat}=Gezin.debug(),pop=figuren.get(staat().leden.find(l=>l.rol==='papa').id).pop;
   const hoofd=pop.rig.head;
   hoofd.updateWorldMatrix(true,true);
   const lokaal=hoofd.matrixWorld.clone().invert();
   return pop.sections.get('head').objects.some(o=>{
    if(!o.geometry)return false;
    o.geometry.computeBoundingBox();
    return o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(lokaal,o.matrixWorld)).min.y < -.9;
   });
  });
  check(!await langHaar(),'Papa begint met lange lokken');
  await p.locator('.gz-in .gz-tegel',{hasText:'Lang & Glad'}).click();check(await langHaar(),'Lang haar ontbreekt');
  await p.locator('.gz-in .gz-tegel',{hasText:'Kuif'}).click();check(!await langHaar(),'Lange lokken achter de kuif');
  await tab('Gezicht');await p.locator('.gz-tegel',{hasText:'aard'}).last().click();await tab('Kleding');await p.locator('.gz-in .gz-tegel',{hasText:'Barbecue'}).click();await p.locator('.gz-chips button',{hasText:'Shirts'}).click();await p.locator('.gz-in .gz-tegel').nth(2).click();await p.locator('[aria-label="Kleur groen"]').click();
  await tab('Wie');await p.locator('.gz-veld input').fill('Pappie');await p.waitForTimeout(700);await foto('1-papa');await p.locator('#gz-klaar').click();
  const papa=(await save(0)).gezin.leden[0];check(papa.name==='Pappie'&&papa.kapsel==='kuif'&&papa.baard!=='stoppels'&&papa.outfit.top.kleur==='#5b9a6b','Papa niet bewaard '+JSON.stringify(papa));ok.push('naam, haar, baard en kleur');
  await p.waitForTimeout(900);await foto('2-gezin');await p.locator('#gz-foto').click();await p.locator('#gz-fotokader[open] img').waitFor();await p.waitForTimeout(300);await foto('3-foto');await p.locator('#gz-fotokader button').click();check((await save(0)).gezin.foto?.length>5000,'Foto niet bewaard');ok.push('gezinsfoto');
  // wonen in het eigen huis
  await p.locator('#gz-terug').click();await huis();check(await p.evaluate(()=>OwnHouse.debug().stand())==='wonen','Niet terug in de woonkamer');await p.waitForFunction(()=>OwnHouse.debug().wezens.every(w=>w.er&&w.a.debug().ready));const w=await p.evaluate(()=>OwnHouse.debug().wezens.map(w=>[w.p.name,+w.a.tall.toFixed(2),w.a.debug()]));
  check(w.map(x=>x[0]).join()==='Ster,Pappie,Mama,Broertje,Zusje,Baby,Bo','Verkeerde bewoners '+JSON.stringify(w));check(w[1][1]>1.1&&w[3][1]<1&&w[4][1]<1&&w[5][1]<.7,'Lengtes kloppen niet '+JSON.stringify(w.map(x=>x[1])));check(await p.locator('.th-wie .gezicht').count()===7,'Gezichtjes ontbreken');await p.waitForTimeout(1200);await foto('4-huis');ok.push('gezin woont in huis '+w.map(x=>x[0]+' '+x[1]).join(', '));
  // spelen met papa: lopen, zitten, slapen, omkleden; de bewaarde kleding blijft gelijk
  await p.locator('.th-wie .gezicht').nth(1).click();const tik=async t=>{const q=await p.evaluate(t=>{const d=OwnHouse.debug(),o=d.staat().items.find(o=>o.t===t);return d.op(o.x,.3,o.z);},t);await p.touchscreen.tap(...q);};
  await tik('kast');await p.waitForFunction(()=>OwnHouse.debug().wezens[1].p.kl===1,null,{timeout:12000});await p.waitForTimeout(400);check((await save(0)).gezin.leden[0].outfit.top.kleur==='#5b9a6b','Omkleden veranderde de bewaarde kleding');
  await p.evaluate(()=>{const d=OwnHouse.debug();d.wezens.forEach((w,i)=>{if(i>1)w.wacht=99;});});await tik('bed');await p.waitForFunction(()=>OwnHouse.debug().wezens[1].zit?.lig,null,{timeout:12000});await p.waitForTimeout(900);await foto('5-bed');ok.push('papa kleedt zich om en slaapt');
  // geheugen: heen en weer tussen huis en gezin
  const mem=[];for(let i=0;i<4;i++){await p.locator('.th-nav [data-stand=gezin]').click();await gezin();await p.waitForTimeout(500);await p.locator('#gz-terug').click();await huis();await p.waitForFunction(()=>OwnHouse.debug().wezens.every(w=>w.er));await p.waitForTimeout(400);mem.push(await p.evaluate(()=>OwnHouse.debug().geheugen()));}check(mem[3][0]<=mem[1][0]+4&&mem[3][1]<=mem[1][1]+3,'Geheugen loopt op '+JSON.stringify(mem));ok.push('vier keer heen en weer '+JSON.stringify(mem));
  // herladen, weghalen, en een andere speler heeft een eigen gezin
  await p.reload();await p.locator('#profiles .profile').first().click();await dorp();g=(await save(0)).gezin;check(g.leden.length===6&&g.leden[0].kapsel==='kuif'&&g.leden[3].rol==='zus'&&g.leden[0].outfit.top.kleur==='#5b9a6b'&&g.foto,'Na herladen niet gelijk');await menu('#btn-world-gezin');await gezin();
  await p.locator('.gz-lid',{hasText:'Broertje'}).click();await tab('Wie');const weg=p.locator('.gz-kn.rood');await weg.click();await weg.click();await p.waitForTimeout(200);check((await save(0)).gezin.leden.length===5,'Weghalen mislukt');ok.push('herladen en weghalen');
  for(const [b,h] of [[390,844],[320,568],[844,390],[768,1024]]){await p.setViewportSize({width:b,height:h});await p.waitForTimeout(500);
   const uit=wat=>p.evaluate(([b,h])=>[...document.querySelectorAll('.gz-top button,.gz-start button,#gz-klaar,.gz-tabs button,.th-top>button,.th-nav button')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&(r.left<-1||r.right>b+1||r.top<-1||r.bottom>h+1||r.width<43||r.height<43);}).map(x=>x.textContent),[b,h]).then(l=>check(!l.length,`Knop buiten beeld of te klein ${b}x${h} ${wat}: ${l}`));
   await uit('gezin');await foto(`m${b}-gezin`);await p.locator('.gz-lid',{hasText:'Mama'}).click();await p.waitForTimeout(900);await uit('paneel');await foto(`m${b}-paneel`);await p.locator('#gz-klaar').click();await p.locator('#gz-terug').click();await huis();await p.waitForFunction(()=>OwnHouse.debug().wezens.every(w=>w.er));await p.waitForTimeout(900);await uit('huis');await foto(`m${b}-huis`);await p.locator('.th-nav [data-stand=gezin]').click();await gezin();}ok.push('vier schermmaten');
  await p.setViewportSize({width:1280,height:800});await p.locator('#gz-terug').click();await huis();await p.locator('.th-terug').click();await dorp();await p.waitForFunction(()=>World3D.debug().avatarReady);check(await p.evaluate(()=>!World3D.debug().avatar.simple),'Met een gezin loopt het simpele poppetje door het dorp');const na=await save(0);check(JSON.stringify([na.outfit,na.look])===JSON.stringify([voor.outfit,voor.look]),'De speler zelf is veranderd');
  await menu('#btn-world-players');await p.locator('#profiles .profile').nth(1).click();await dorp();await menu('#btn-world-gezin');await gezin();check(await p.evaluate(()=>Gezin.debug().staat().leden.length)===1,'Gezinnen lopen door elkaar');ok.push('eigen gezin per speler');
  await p.setViewportSize({width:320,height:568});
  await kaart('Papa');await kaart('Mama');await kaart('Zusje');await kaart('Zusje');
  const z=(await save(1)).gezin.leden.filter(l=>l.rol==='zus');
  check(z.length===2&&z[0].id!==z[1].id&&z[1].name==='Zusje 2','Tweede zusje ontbreekt');
  const laatste=await p.locator('.gz-lid',{hasText:'Zusje 2'}).boundingBox(),plus=await p.locator('#gz-erbij').boundingBox();
  check(laatste.x>=0&&laatste.x+laatste.width<=plus.x,'Nieuw zusje achter de plusknop');
  await foto('zusjes');ok.push('twee zusjes op telefoon');
  await kaart('Ster');await p.locator('#gz-wandel').tap();await dorp();
  await p.locator('#walk-alone').tap();
  for(const name of ['Papa','Zusje 2','Ster'])await p.getByRole('button',{name,exact:true}).tap();
  await foto('wandelkeuze');await p.locator('#walk-start').tap();
  const samen=()=>p.waitForFunction(()=>World3D.debug().family.filter(f=>f.ready).map(f=>f.name).join()==='Papa,Zusje 2,Ster');
  await samen();await foto('wandelen');
  const begin=await p.evaluate(()=>World._state().pos);
  await p.keyboard.down('ArrowLeft');
  await p.waitForFunction(b=>TownRules.dist(b,World._state().pos)>170&&World._state().walkers.some(w=>w.moving),begin);
  await p.keyboard.up('ArrowLeft');
  await p.waitForFunction(()=>World._state().walkers.every(w=>!w.moving));
  await menu('#btn-world-thuis');await huis();check(await p.evaluate(()=>!World3D.debug().family.length),'Wandelaars blijven in het dorp actief');
  await p.locator('.th-terug').tap();await dorp();await samen();
  await p.reload();await p.locator('#profiles .profile').nth(1).click();await dorp();await samen();
  await menu('#btn-world-walk');check(await p.locator('.walk-person[aria-pressed=true]').count()===3,'Wandelkeuze kwijt');
  await p.locator('#walk-alone').tap();await p.locator('#walk-start').tap();
  check(!(await save(1)).gezin.leden.some(l=>l.wandelt)&&await p.evaluate(()=>!World._state().walkers.length),'Alleen lopen mislukt');
  ok.push('samen wandelen, thuiskomen, herladen en alleen lopen');
  check(!errors.length,errors.join('; '));return {ok};
 }catch(e){await p.screenshot({path:'test-results/gezin/fout.png'}).catch(()=>{});return {FOUT:e.message,ok,errors};}finally{await ctx.close();}
}
