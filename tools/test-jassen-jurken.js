// Zelf jassen (kort, middellang, lang; open of dicht) en langere jurken ontwerpen, in 2D, 3D en de kledingkast.
async page=>{
 const check=(v,m)=>{if(!v)throw Error(m)},errors=[],ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]),item=(s,slot)=>s.customDesigns.find(d=>d.id===s.outfit[slot]);
 const ready=()=>p.waitForFunction(()=>{const v=DesignMirror.debug().find(v=>v.id==='design-model');return v&&v.mode==='3d'&&v.solid.avatar.ready;});
 const enter=async()=>{await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-designer').tap();await ready();};
 const pressed=key=>p.locator(`[data-design-${key}][aria-pressed=true]`).getAttribute('data-design-'+key);
 try{
  await p.goto('http://127.0.0.1:4175');await p.waitForFunction(()=>Avatar.isReady());
  // Every coat and every dress in every length has its own 2D drawing and a 3D model.
  const art=await p.evaluate(()=>{const out={coats:0,dresses:0,bad:[]};
   const hash=o=>{const c=document.createElement('canvas');c.width=100;c.height=150;const g=c.getContext('2d');const a=Avatar.compose({skin:'s2',eyes:'e1',hairColor:'bruin',build:40},o.outfit,{items:o.items});g.drawImage(a.canvas||a,0,0,100,150);const d=g.getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=0;i<d.length;i+=4){if(d[i+3])n++;h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;}return {n,h};};
   for(const type of ClothingDesigns.TYPES.filter(t=>t.lengths))for(const [shape] of type.shapes){const seen=new Set();let size=0;for(const [len] of type.lengths)for(const [front] of type.fronts||[['']]){
    const d=ClothingDesigns.normalize({id:'eigen_t',name:'t',cat:type.id,shape,len,front,c:['#dd5484','#fff1c9'],pattern:'dots',stickers:[]}),it={...d,id:'eigen_t',custom:true};out[type.id==='coat'?'coats':'dresses']++;size++;
    if(d.len!==len||type.fronts&&d.front!==front)out.bad.push(shape+' '+len+' '+front+' genormaliseerd');if(!DressingDoll.supports(it))out.bad.push(shape+' '+len+' geen 3D');
    const outfit=type.id==='coat'?{hair:'hair_lang',top:'top_tshirt_blauw',bottom:'bot_jeans',coat:it.id}:{hair:'hair_lang',dress:it.id},r=hash({outfit,items:{[it.id]:it}});if(!r.n)out.bad.push(shape+' leeg');seen.add(r.h);}
    if(type.id==='coat'&&seen.size!==size)out.bad.push(shape+' tekent '+seen.size+' van '+size);if(type.id==='dress'&&seen.size<3&&!['jumpsuit','onesie','overall'].includes(shape))out.bad.push(shape+' jurk tekent '+seen.size);}
   return out;});
  check(!art.bad.length&&art.coats===78,'Modellen: '+art.bad.join(', ')+' '+art.coats);
  await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Jassenster');await p.locator('#create-done').tap();await enter();
  await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-type=coat]').tap();
  check(await p.locator('[data-design-len]').count()===3&&await p.locator('[data-design-front]').count()===2,'Lengte of sluiting ontbreekt');check(await pressed('len')==='mid','Beginlengte');
  await p.locator('#design-shape').selectOption('denim');check(await pressed('len')==='short'&&await pressed('front')==='open','Spijkerjas begint kort en open');
  await p.locator('[data-design-len=long]').tap();await p.locator('#design-shape').selectOption('wool');check(await pressed('len')==='long','Eigen lengte vergeten');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){await p.setViewportSize({width,height});await p.waitForTimeout(250);for(const b of await p.locator('[data-design-len],[data-design-front]').all()){await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();check(r.height>=44&&r.x>=0&&r.x+r.width<=width&&await b.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Lengteknop past niet '+width);}await p.screenshot({path:`test-results/jas-ontwerp-${width}.png`});}
  await p.setViewportSize({width:390,height:844});await p.locator('[data-design-front=closed]').tap();await p.locator('[data-design-panel=color]').tap();await p.locator('[data-pattern=checks]').tap();await p.locator('[data-design-panel=name]').tap();await p.locator('#design-name').fill('Lange wintermantel');await p.locator('#design-save').tap();
  let s=await state(),coat=item(s,'coat');check(coat?.shape==='wool'&&coat.len==='long'&&coat.front==='closed','Jas niet bewaard of aangetrokken');check(s.outfit.top||s.outfit.dress,'Jas vervangt de kleding eronder');await p.waitForTimeout(500);await p.screenshot({path:'test-results/jas-bewaard.png'});
  // A dress down to the calf goes under the coat.
  await p.evaluate(()=>{const mount=FashionPreview.mount;FashionPreview.mount=(host,profile,options)=>{window.lastFit=profile.outfit;return mount(host,profile,options);};});
  await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-type=dress]').tap();check(await p.locator('[data-design-len]').count()===4&&await p.locator('[data-design-front]').count()===0,'Jurklengtes');await p.locator('[data-design-len=midi]').tap();await p.locator('#design-panel-close').tap();await p.waitForTimeout(500);check(await p.evaluate(()=>lastFit.dress&&!lastFit.coat),'Jas verbergt de jurk in het atelier');await p.screenshot({path:'test-results/jurk-ontwerp.png'});
  await p.locator('#design-model [data-view="2d"]').tap();await p.locator('#design-model canvas[data-preview="2d"][data-ok]').waitFor();await p.screenshot({path:'test-results/jurk-ontwerp-2d.png'});await p.locator('#design-model [data-view="3d"]').tap();await ready();
  await p.locator('#design-save').tap();s=await state();check(item(s,'dress')?.len==='midi'&&item(s,'coat')?.len==='long','Jas en lange jurk horen samen');
  await p.reload();await p.locator('#profiles .profile').first().tap();s=await state();check(item(s,'dress')?.len==='midi'&&item(s,'coat')?.front==='closed','Weg na herladen');
  // Old designs without a length keep their old look, and rubbish falls back.
  const old=await p.evaluate(()=>[ClothingDesigns.normalize({id:'eigen_o',name:'o',cat:'dress',shape:'aline',c:['#dd5484','#fff1c9']}).len,ClothingDesigns.normalize({id:'eigen_o',name:'o',cat:'coat',shape:'puffer',len:'<b>',front:9,c:['#dd5484','#fff1c9']}).len]);check(old.join()==='normal,mid','Terugval '+old);
  await enter();await p.locator('[data-design-panel=library]').tap();await p.locator('[data-edit-design]').first().tap();await p.locator('[data-design-panel=type]').tap();check(['long','midi'].includes(await pressed('len')),'Lengte kwijt bij bewerken');
  check(!errors.length,errors.join('; '));return {coats:art.coats,dresses:art.dresses,savedAndReloaded:true,wornTogether:true,sizes:4};
 }catch(e){await p.screenshot({path:'test-results/jassen-fout.png'});throw e;}finally{await ctx.close();}
}
