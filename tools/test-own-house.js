// playwright-cli -s=huis run-code --filename=tools/test-own-house.js (open eerst de game op een lokale server)
// Eigen browsercontext: echte spelers blijven intact. Lopen, gebruiken, inrichten, sferen, zolder, bezoek, opslag en telefoonmaten.
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:1280,height:800},hasTouch:true}),p=await ctx.newPage(),errors=[],ok=[];await p.bringToFront();p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n').slice(1,3)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('dialog',d=>d.accept());
 const check=(v,m)=>{if(!v)throw Error(m);},D=(f,a)=>p.evaluate(`(${f})(OwnHouse.debug(),${JSON.stringify(a)??'null'})`),klaar=()=>p.waitForFunction(()=>OwnHouse.debug().ready&&OwnHouse.debug().avatar.ready);
 const save=i=>p.evaluate(i=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[i],i),dorp=()=>p.waitForFunction(()=>document.body.dataset.screen==='screen-world'&&World._state().active);
 const menu=async id=>{await p.locator('#world-menu-toggle').click();await p.locator(id).click();},stand=async s=>{await p.locator(`.th-nav [data-stand=${s}]`).click();await p.waitForTimeout(s==='inrichten'?700:500);};
 const punt=(t)=>D(`(d,t)=>{const o=d.staat().items.find(o=>o.t===t);return d.op(o.x,.3,o.z)}`,t);
 try{
  await p.goto(page.url().split('/').slice(0,3).join('/')+'/');
  for(const n of ['Ster','Bo']){await p.locator('#profiles .new').click();await p.locator('#name-input').fill(n);await p.locator('#create-done').click();await dorp();await menu('#btn-world-players');}
  await p.locator('#profiles .profile').first().click();await dorp();const voor=await save(0);await menu('#btn-world-thuis');await klaar();
  check(await p.locator('.th-titel').innerText()==='Huis van Ster','Verkeerde naam');await p.locator('.th-nav .kn').first().click();await p.waitForTimeout(1500);
  check(await p.locator('.th-wie canvas,.th-wie svg,.th-wie img').count()>=2,'Bezoek ontbreekt');
  // lopen en gebruiken
  const lamp=await punt('lamp');await p.touchscreen.tap(...lamp);await p.waitForFunction(()=>OwnHouse.debug().staat().items.find(o=>o.t==='lamp').uit===true,null,{timeout:9000});ok.push('lamp gebruikt na lopen');
  const kast=await punt('kast');await p.touchscreen.tap(...kast);await p.waitForFunction(()=>OwnHouse.debug().wezens[0].p.kl===1,null,{timeout:9000});check(JSON.stringify((await save(0)).outfit)===JSON.stringify(voor.outfit),'Echte outfit veranderd');ok.push('omkleden houdt echte outfit heel');
  // inrichten: neerzetten, slepen, draaien, kleur, weg
  await stand('inrichten');const n=(await D('d=>d.staat().items.length'));await p.locator('[data-groep=spelen]').click();await p.locator('[data-meubel=mand]').click();const id=await D('d=>d.staat().items.at(-1).i');check(await D('d=>d.staat().items.length')===n+1,'Meubel niet geplaatst');
  const plek=await D('(d,i)=>{const o=d.staat().items.find(o=>o.i===i);return{a:d.op(o.x,.2,o.z),x:o.x,z:o.z}}',id);const doel=await D(`(d,i)=>{const o=d.staat().items.find(o=>o.i===i);let b=null;for(let x=-4;x<=4;x+=.5)for(let z=-3;z<=3;z+=.5){const q={...o,x,z},D=Math.hypot(x-o.x,z-o.z);if(D>.9&&d.past(q)&&(!b||D<b.D))b={D,x,z};}return {...b,p:d.op(b.x,.2,b.z)}}`,id);
  await p.waitForTimeout(500);const a=await D('(d,i)=>{const o=d.staat().items.find(o=>o.i===i);return d.op(o.x,.15,o.z)}',id),b=await D('(d,q)=>d.op(q.x,.15,q.z)',doel);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,{steps:4});await p.mouse.move(...b,{steps:4});await p.mouse.up();
  const na=await D('(d,i)=>d.staat().items.find(o=>o.i===i)',id);check(Math.hypot(na.x-doel.x,na.z-doel.z)<.35,'Slepen mislukt '+JSON.stringify({na,doel,plek}));check((await save(0)).thuis.items.find(o=>o.i===id).x===na.x,'Sleep niet opgeslagen');
  await p.locator('.th-lade .kn',{hasText:'Weg'}).click();check(await D('d=>d.staat().items.length')===n,'Weghalen mislukt');ok.push('neerzetten, slepen, weghalen, opslaan');
  await p.locator('[data-groep=muur]').click();await p.locator('.th-lade .kn',{hasText:'Slaapkamer'}).click();await p.locator('[aria-label="Muur kleur 5"]').click();await p.locator('.th-lade .kn',{hasText:'Stippen'}).click();const m=(await save(0)).thuis;check(m.muur[0]===0&&m.muur[1]===4&&m.patroon===2,'Behang per kamer');ok.push('behang per kamer');
  // boom versieren, daarna sfeer wisselen en terug
  await stand('sfeer');const kerstIn=await D("d=>d.staat().sfeer");if(kerstIn!=='kerst')await p.locator('[data-sfeer=kerst]').click();if(!await D("d=>d.staat().items.some(o=>o.t==='boom')"))throw Error('Geen boom met kerst');
  await p.locator('.th-lade .kn',{hasText:'Boom versieren'}).click();await p.waitForTimeout(1300);const t=await D("d=>{const o=d.staat().items.find(o=>o.t==='boom');return d.op(o.x+.3,1.3,o.z+.5)}");await p.touchscreen.tap(...t);await p.waitForTimeout(150);check((await save(0)).thuis.hangers.length===1,'Versiering hangt niet');
  await stand('sfeer');const kerst=(await save(0)).thuis.items;await p.locator('[data-sfeer=lente]').click();await p.waitForTimeout(300);let q=(await save(0)).thuis;check(!q.items.some(o=>['boom','cadeaus','plant','sneeuwpop'].includes(o.t))&&q.zolder.length>0,'Kerst niet naar zolder');
  await p.locator('[data-sfeer=kerst]').click();await p.waitForTimeout(300);q=(await save(0)).thuis;const s=l=>JSON.stringify([...l].sort((a,b)=>a.i-b.i).map(o=>[o.t,o.x,o.z,o.r]));check(s(q.items)===s(kerst)&&!q.zolder.length&&q.hangers.length===1,'Kerst niet volledig terug');await p.locator('[data-sfeer=gewoon]').click();ok.push('sferen, zolder en versiering');
  // buitenkant verven en zien in het dorp
  await stand('buiten');await p.waitForTimeout(900);await p.locator('.th-nav .kn',{hasText:'verven'}).click();await p.locator('[aria-label="Dak kleur 3"]').click();await p.locator('.th-terug').click();await dorp();check((await save(0)).thuis.dak===2,'Dakkleur kwijt');
  // herhaald in en uit: geen oplopend geheugen
  const mem=[];for(let i=0;i<4;i++){await menu('#btn-world-thuis');await klaar();await p.waitForTimeout(150);mem.push(await D('d=>d.geheugen()'));await p.locator('.th-terug').click();await dorp();}check(mem[3][0]<=mem[1][0]+3&&mem[3][1]<=mem[1][1]+2,'Geheugen loopt op '+JSON.stringify(mem));ok.push('vier keer in en uit '+JSON.stringify(mem));
  // herladen en andere speler heeft een eigen huis
  await p.reload();await p.locator('#profiles .profile').first().click();await dorp();await menu('#btn-world-thuis');await klaar();check(await D("d=>d.staat().sfeer==='gewoon'&&d.staat().dak===2&&d.staat().muur[1]===4"),'Na herladen niet bewaard');await p.locator('.th-terug').click();await dorp();
  await menu('#btn-world-players');await p.locator('#profiles .profile').nth(1).click();await dorp();await menu('#btn-world-thuis');await klaar();check(await p.locator('.th-titel').innerText()==='Huis van Bo'&&await D('d=>d.staat().dak===0&&d.staat().muur[1]===0'),'Huizen lopen door elkaar');ok.push('herladen en eigen huis per speler');
  for(const [w,h] of [[375,812],[320,568],[844,390]]){await p.setViewportSize({width:w,height:h});for(const s of ['wonen','inrichten','sfeer']){if(await D('d=>d.stand()')==='buiten'){await p.locator('.th-nav .kn').first().click();await p.waitForTimeout(1300);}await stand(s);await p.waitForTimeout(500);const uit=await p.evaluate(()=>[...document.querySelectorAll('.th-top button,.th-nav button')].filter(b=>b.offsetParent!==null||b.getClientRects().length).filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1);}).map(b=>b.textContent));check(!uit.length,`Knop buiten beeld ${w}x${h} ${s}: ${uit}`);await p.screenshot({path:`test-results/huis-${w}-${s}.png`});}}ok.push('drie telefoonmaten');
  check(!errors.length,errors.join('; '));return {ok};
 }catch(e){await p.screenshot({path:'test-results/huis-fout.png'}).catch(()=>{});return {FOUT:e.message,ok,errors};}finally{await ctx.close();}
}
