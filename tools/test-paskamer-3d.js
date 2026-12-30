async page=>{
 // Real checks of the 3D fitting room. The parts run side by side, each in its own fresh browser profile.
 const URL='http://127.0.0.1:4173',check=(v,m)=>{if(!v)throw Error(m);},SHOT='test-results/paskamer-';
 const open=async(size,{context={},init,seed,noWebGL}={})=>{
  const ctx=await page.context().browser().newContext({viewport:size,isMobile:size.width<1000,hasTouch:true,...context}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(init)await p.addInitScript(init);
  await p.goto(URL);await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Noor');await p.locator('#create-done').tap();
  await p.evaluate(()=>{World.hide();const db=JSON.parse(localStorage.getItem('catwalk-sterren-v1')),h=TownRules.HOUSES.find(h=>h.id==='kleedkamer'),q=db.profiles[0];q.town.pos={x:h.x,y:h.y};q.owned=ITEMS.map(i=>i.id);const id=(c,s)=>ITEMS.find(i=>i.cat===c&&i.shape===s).id;Object.assign(q.outfit,{top:id('top','cardigan'),bottom:id('bottom','pleated'),shoes:id('shoes','boot'),hat:id('hat','beret'),bag:id('bag','backpack')});localStorage.setItem('catwalk-sterren-v1',JSON.stringify(db));});
  if(seed)await p.evaluate(seed);await enter(p,0,noWebGL);return {ctx,p,errors};
 };
 const enter=async(p,n=0,noWebGL=false)=>{await p.reload();await p.locator('#profiles .profile').nth(n).tap();await p.locator('[data-house=kleedkamer]').tap();const t=p.locator('#screen-fashion-room .mobile-drawer-toggle');if(await t.isVisible())await t.tap();
  // The rooms before this one keep a working picture that would be reused, so refuse every new request instead.
  if(noWebGL)await p.evaluate(()=>{const old=Render3D.open;Render3D.open=(...r)=>{if(!window.weer3D)throw Error('geen WebGL');return old(...r);};});
  await p.locator('[data-fashion-station=closet]').tap();await p.waitForFunction(()=>DressingRoom.debug()[0]?.avatar.ready||DressingRoom.debug()[0]?.mode==='geen');};
 const dbg=p=>p.evaluate(()=>DressingRoom.debug()[0]),saved=(p,n=0)=>p.evaluate(n=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[n],n),box=(p,s)=>p.locator(s).boundingBox();
 const same=(shown,outfit)=>Object.keys({...shown,...outfit}).every(k=>k==='bg'||(shown[k]||null)===(outfit[k]||null));
 const hit=(a,b)=>a&&b&&a.x<b.x+b.width-1&&b.x<a.x+a.width-1&&a.y<b.y+b.height-1&&b.y<a.y+a.height-1;
 const drag=async(p,x,y,dx)=>{await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=6;i++)await p.mouse.move(x+dx*i/6,y);await p.mouse.up();};
 // Coloured pixels of the star itself, so an empty 3D canvas can never pass.
 const pixels=p=>p.evaluate(async()=>{const c=document.querySelector('#stage canvas[data-preview="3d"]');if(!c)return 0;return new Promise(done=>{const look=()=>{const s=document.createElement('canvas');s.width=100;s.height=Math.round(100*c.height/c.width);const g=s.getContext('2d');g.drawImage(c,0,0,s.width,s.height);const d=g.getImageData(0,0,s.width,s.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)n++;if(n||++tries>90)done(n/(s.width*s.height));else requestAnimationFrame(look);};let tries=0;requestAnimationFrame(look);});});
 const parts={
  async layout(){
   const {ctx,p,errors}=await open({width:390,height:844});
   try{for(const [w,h] of [[320,568],[390,844],[844,390],[1280,900]])for(const closet of [false,true]){
    await p.setViewportSize({width:w,height:h});if(closet)await p.locator('#wardrobe-toggle').tap();await p.waitForTimeout(250);const at=`${w}x${h}${closet?' open':''}`,d=await dbg(p);await p.screenshot({path:`${SHOT}${w}${closet?'-kast':''}.png`});
    check(d.mode==='3d'&&await p.locator('#stage canvas').count()===1,'Geen 3D '+at);check(await pixels(p)>.02,'Lege 3D-ster '+at);check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontaal scrollen '+at);
    const star={x:d.fit.x-1/d.fit.unit,width:2/d.fit.unit,y:d.fit.floor-3.3/d.fit.unit,height:3.3/d.fit.unit},ui={};for(const s of ['.dr-actions','#wardrobe-dock','#wardrobe-panel','#btn-fashion-room','#game-menu-toggle'])ui[s]=await p.locator(s).isVisible()?await box(p,s):null;
    check(star.height>=(closet?155:h<600?240:330),'Ster te klein '+at+' '+star.height);
    for(const [s,b] of Object.entries(ui)){if(!b)continue;check(b.x>=-1&&b.y>=-1&&b.x+b.width<=w+1&&b.y+b.height<=h+1,s+' buiten beeld '+at);check(!hit(star,b),s+' over de ster '+at);for(const [t,c] of Object.entries(ui))check(s===t||!hit(b,c),s+' over '+t+' '+at);}
    for(const b of await p.locator('#dressing-controls button:visible').all()){const r=await b.boundingBox();check(r.height>=44&&r.width>=44,'Knop te klein '+at);}
    if(closet)await p.locator('#wardrobe-close').tap();
   }check(!errors.length,errors.join(';'));return 8;}finally{await ctx.close();}
  },
  async controls(){
   const {ctx,p,errors}=await open({width:390,height:844});
   try{const before=await saved(p);let a=(await dbg(p)).angle;await drag(p,195,350,110);let b=(await dbg(p)).angle;check(b-a>.8,'Slepen draait niet');
    await p.locator('#wardrobe-toggle').tap();await p.waitForTimeout(700);a=NaN;for(let i=0;i<20&&(await dbg(p)).angle!==a;i++){a=(await dbg(p)).angle;await p.waitForTimeout(200);}const r=await box(p,'#wardrobe-panel');await drag(p,r.x+60,r.y+r.height-60,150);check(Math.abs((await dbg(p)).angle-a)<1e-6,'Kast draait de ster');await p.locator('#wardrobe-close').tap();
    await p.locator('#stage canvas').focus();await p.keyboard.press('Home');check((await dbg(p)).angle===0,'Home');await p.keyboard.press('ArrowRight');check(Math.abs((await dbg(p)).angle-.2)<1e-6,'Pijltjes');
    for(const [n,x] of [['voor',0],['zij',Math.PI/2],['achter',Math.PI]]){await p.keyboard.press('Home');for(let i=0;i<Math.round(x/.2);i++)await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);await p.screenshot({path:`${SHOT}${n}.png`});}
    await p.locator('[data-do=spin]').tap();await p.waitForTimeout(500);const mid=(await dbg(p)).angle;await p.waitForTimeout(2100);const end=(await dbg(p)).angle;check(end!==mid&&Math.abs(end/(2*Math.PI)-Math.round(end/(2*Math.PI)))<.001,'Draai rond eindigt niet vooraan');
    const poses=new Set();for(let i=0;i<3;i++){await p.locator('[data-do=pose]').tap();await p.waitForTimeout(700);poses.add((await dbg(p)).avatar.pose);await p.screenshot({path:`${SHOT}pose${i+1}.png`});}check(poses.size===3,'Poseer');
    await p.locator('[data-do=zoom]').tap();await p.waitForTimeout(700);check((await dbg(p)).zoom===1,'Inzoomen');await p.screenshot({path:SHOT+'zoom.png'});await p.locator('[data-do=zoom]').tap();await p.waitForTimeout(700);
    check(await p.locator('#stage canvas').count()===1&&!await p.locator('[data-view]').count(),'2D-knop staat er nog');const d=await dbg(p),after=await saved(p);check(d.mode==='3d'&&same(d.avatar.appearance[1],after.outfit),'Outfit anders na draaien');check(JSON.stringify([before.outfit,before.look,before.challenge,before.coins])===JSON.stringify([after.outfit,after.look,after.challenge,after.coins]),'Draaien verandert het profiel');
    check(!errors.length,errors.join(';'));return {drag:true,keys:true,poses:3};}finally{await ctx.close();}
  },
  async dressing(){
   const {ctx,p,errors}=await open({width:390,height:844});
   try{const cdp=await ctx.newCDPSession(p);await p.locator('#wardrobe-toggle').tap();
    for(const [tab,slot] of [['Tops','top'],['Broeken','bottom'],['Schoenen','shoes'],['Hoedjes','hat'],['Jurken','dress']]){await p.locator('#tabs button').filter({hasText:tab}).tap();await p.locator('#grid .item:not(.none):not(.more):not(.on)').nth(slot==='shoes'?3:1).tap();const o=(await saved(p)).outfit,d=await dbg(p);check(o[slot]&&d.avatar.appearance[1][slot]===o[slot],'Kast en 3D verschillen: '+slot);if(slot==='dress')check(!o.top&&!o.bottom&&!d.avatar.appearance[1].top,'Jurk vervangt top en broek niet');}
    await p.locator('#wardrobe-close').tap();
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
    const run=await p.evaluate(async()=>{const base=JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0],sets=[['tshirt','pants','sneaker','cap'],['hoodie','tutu','boot','tiara'],['blouse','wideleg','sandal','beanie']],find=(c,s)=>ITEMS.find(i=>i.cat===c&&i.shape===s),out=[],times=[],frame=()=>new Promise(requestAnimationFrame);
     for(let n=0;n<8;n++)for(const [a,b,c,d] of sets){const outfit={...base.outfit,dress:null};for(const [k,s] of [['top',a],['bottom',b],['shoes',c],['hat',d]])outfit[k]=(find(k,s)||ITEMS.find(i=>i.cat===k)).id;const t=performance.now();FashionPreview.mount(document.querySelector('#stage'),{look:base.look,outfit},{items:ITEM_BY_ID});times.push(performance.now()-t);await frame();await frame();out.push({...DressingRoom.debug()[0].memory});}
     times.sort((a,b)=>a-b);return {first:out[5],last:out.at(-1),median:Math.round(times[12]),worst:Math.round(times.at(-1)),triangles:out.at(-1).triangles};});
    check(run.last.geometries<=run.first.geometries&&run.last.textures<=run.first.textures,'Lek bij verkleden '+JSON.stringify(run));check(run.median<800,'Vier kledingstukken tegelijk te traag '+run.median);await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
    // Every catalogue item must have a 3D form.
    const gaps=await p.evaluate(()=>ITEMS.filter(i=>!DressingDoll.supports(i)).map(i=>i.cat+':'+i.shape));check(!gaps.length,'Zonder 3D-vorm: '+gaps.join());check(!errors.length,errors.join(';'));return run;}finally{await ctx.close();}
  },
  async progress(){
   // A profile with progress, coins and own designs, next to a second player.
   const {ctx,p,errors}=await open({width:390,height:844},{seed:()=>{const db=JSON.parse(localStorage.getItem('catwalk-sterren-v1')),q=db.profiles[0],own=ClothingDesigns.item({cat:'dress',shape:'aline',c:['#8bd3f0','#ff7ab8'],pattern:'dots',name:'Sterrenjurk',stickers:[{kind:'star',x:50,y:35,size:26}]},`custom_${q.id}_testjurk`,q.id);Object.assign(q,{level:12,coins:345,xp:40});q.customDesigns=[own];q.owned.push(own.id);q.outfit={...q.outfit,top:null,bottom:null,dress:own.id};const z=structuredClone(q);Object.assign(z,{id:'tweede',name:'Sem',customDesigns:[]});z.owned=ITEMS.map(i=>i.id);z.look={...z.look,skin:'s4',build:90,hairColor:'zwart'};z.outfit={hair:'hair_afro',top:ITEMS.find(i=>i.shape==='hoodie').id,bottom:ITEMS.find(i=>i.shape==='wideleg').id,shoes:z.outfit.shoes,bg:q.outfit.bg};db.profiles.push(z);localStorage.setItem('catwalk-sterren-v1',JSON.stringify(db));}});
   try{const keys=['level','coins','xp','owned','customDesigns','outfit','look'],pick=q=>JSON.stringify(keys.map(k=>q[k])),first=await saved(p);let d=await dbg(p);check(d.mode==='3d'&&d.avatar.appearance[1].dress===first.outfit.dress&&/^custom_/.test(first.outfit.dress),'Eigen ontwerp niet in 3D');check(d.decor.ready&&d.decor.id===d.avatar.appearance[1].bg,'Decor klopt niet '+JSON.stringify([d.decor,d.avatar.appearance[1].bg]));await p.screenshot({path:SHOT+'eigen.png'});
    await enter(p,0);check(pick(await saved(p))===pick(first),'Voortgang veranderd na herladen');check((await dbg(p)).avatar.appearance[1].dress===first.outfit.dress,'Outfit weg na herladen');
    await enter(p,1);d=await dbg(p);const second=await saved(p,1);check(d.avatar.appearance[0].build===90&&d.avatar.appearance[1].top===second.outfit.top,'Verkeerde speler');await p.screenshot({path:SHOT+'speler2.png'});check(pick(await saved(p))===pick(first),'Andere speler aangepast');check(!errors.length,errors.join(';'));return {reload:true,switched:true};}finally{await ctx.close();}
  },
  async photo(){
   const {ctx,p,errors}=await open({width:390,height:844});
   try{const bg=(await dbg(p)).decor.id;const photo=async name=>{await p.locator('#game-menu-toggle').tap();await p.locator('#btn-photo').tap();await p.locator('.photo img').waitFor();await p.waitForTimeout(150);const src=await p.locator('.photo img').getAttribute('src');check(src.length>50000,'Lege foto');await p.locator('.photo img').screenshot({path:SHOT+name});await p.locator('#photo-close').tap();if(await p.locator('#game-menu [data-close-game-dialog]').isVisible())await p.locator('#game-menu [data-close-game-dialog]').tap();return src;};
    const paars=await photo('foto3d.png');await p.evaluate(()=>{window.oud=FashionPreview.snapshot;FashionPreview.snapshot=()=>null;});const los=await photo('foto-los.png');check(los!==paars,'Losse foto niet gemaakt');await p.evaluate(()=>{FashionPreview.snapshot=oud;});check((await dbg(p)).decor.id===bg,'Decor veranderd door foto');
    await p.locator('#btn-jury').tap();await p.locator('#res-back').waitFor();await p.waitForFunction(()=>FashionPreview.debug().some(v=>v.id==='jury-model-3d'&&v.avatar.ready));await p.waitForTimeout(400);await p.screenshot({path:SHOT+'jury.png'});await p.locator('#res-back').tap();await p.waitForFunction(()=>DressingRoom.debug()[0]?.avatar.ready);check((await dbg(p)).mode==='3d','Geen 3D na de jury');
    await p.locator('#btn-fashion-room').tap();await p.waitForFunction(()=>document.body.dataset.screen==='screen-fashion-room');check(await p.evaluate(()=>!DressingRoom.debug().length&&!document.querySelector('#dressing-room,#dressing-controls')),'Paskamer niet opgeruimd');
    const t=p.locator('#screen-fashion-room .mobile-drawer-toggle');for(let i=0;i<4;i++){if(await t.isVisible())await t.tap();await p.locator('[data-fashion-station=closet]').tap();await p.waitForFunction(()=>DressingRoom.debug()[0]?.avatar.ready);await p.locator('#btn-fashion-room').tap();await p.waitForFunction(()=>document.body.dataset.screen==='screen-fashion-room');}
    await p.locator('#fashion-exit').tap();await p.waitForFunction(()=>document.body.dataset.screen==='screen-world');check(!errors.length,errors.join(';'));return {photo3D:true,jury:true,village:true,reentries:4};}finally{await ctx.close();}
  },
  async fallback(){
   const again=n=>n.locator('.dr-notice [data-do=again]'),a=await open({width:390,height:844});let b;
   try{const p=a.p,shown=async()=>JSON.stringify((await dbg(p)).avatar.appearance),before=await shown();
    // Lost and given back by the phone, then lost for good: both times the same star returns by itself.
    for(const back of [true,false]){const told=await p.evaluate(async()=>{window.lost=document.querySelector('#stage canvas');window.loss=lost.getContext('webgl2').getExtension('WEBGL_lose_context');loss.loseContext();for(let i=0;i<50&&!DressingRoom.debug()[0].lost;i++)await new Promise(r=>setTimeout(r,10));return document.querySelector('.dr-notice').checkVisibility()&&!document.querySelector('.dr-actions').checkVisibility()&&document.querySelector('.dr-notice').textContent;});check(told&&told.includes('komt zo terug'),'Geen uitleg bij wegvallen '+told);await p.screenshot({path:SHOT+'verlies.png'});if(back)await p.evaluate(()=>loss.restoreContext());
     await p.waitForFunction(()=>{const d=DressingRoom.debug()[0];return !d.lost&&d.mode==='3d'&&d.avatar.ready;});await p.waitForTimeout(300);check(await pixels(p)>.02,'Leeg na herstel '+back);check(await shown()===before,'Andere kleren na herstel '+back);check(!await p.locator('.dr-notice').isVisible(),'Uitleg blijft staan '+back);}
    check(await p.evaluate(()=>!lost.isConnected),'Kapot beeld blijft staan');
    // An unknown item never makes the star disappear.
    await p.evaluate(()=>{const q=JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0],odd={...ITEM_BY_ID[q.outfit.hat],id:'hat_onbekend',shape:'onbekend',name:'Rare hoed'};FashionPreview.mount(document.querySelector('#stage'),{look:q.look,outfit:{...q.outfit,hat:odd.id}},{items:{...ITEM_BY_ID,[odd.id]:odd}});});await p.waitForTimeout(200);check((await dbg(p)).mode==='3d'&&await pixels(p)>.02,'Onbekend kledingstuk laat de ster verdwijnen');
    await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(200);const x=(await dbg(p)).avatar.flutter;await p.waitForTimeout(300);check((await dbg(p)).avatar.flutter===x,'Beweegt bij minder beweging');check(!a.errors.length,a.errors.join(';'));
    // No 3D at all: an explanation and a button, and dressing up still works and is kept.
    b=await open({width:390,height:844},{noWebGL:true});const q=b.p;check((await dbg(q)).mode==='geen'&&(await q.locator('.dr-notice').innerText()).includes('kan nu niet starten'),'Geen uitleg zonder WebGL '+JSON.stringify(await dbg(q)));const r=await again(q).boundingBox();check(r.height>=44&&r.x>=0&&r.x+r.width<=390,'Knop Opnieuw past niet '+JSON.stringify(r));await q.screenshot({path:SHOT+'zonder-webgl.png'});
    const old=(await saved(q)).outfit.top;await q.locator('#wardrobe-toggle').tap();await q.locator('#tabs button').filter({hasText:'Tops'}).tap();await q.locator('#grid .item:not(.none):not(.more):not(.on)').nth(1).tap();const top=(await saved(q)).outfit.top;check(top&&top!==old,'Verkleden lukt niet zonder 3D');await q.locator('#wardrobe-close').tap();
    await q.evaluate(()=>{window.weer3D=true;});await again(q).tap();await q.waitForFunction(()=>DressingRoom.debug()[0].mode==='3d'&&DressingRoom.debug()[0].avatar.ready);check((await dbg(q)).avatar.appearance[1].top===top,'Verkeerde kleren na opnieuw proberen');check(!b.errors.length,b.errors.join(';'));
    return {contextLoss:true,lostForGood:true,unknownItem:true,noWebGL:true,retry:true,reducedMotion:true};}finally{await a.ctx.close();await b?.ctx.close();}
  },
 };
 const only=[/*PARTS*/],names=only.length?only:Object.keys(parts),done=await Promise.allSettled(names.map(n=>parts[n]()));
 const report=Object.fromEntries(names.map((n,i)=>[n,done[i].status==='fulfilled'?done[i].value:'FOUT '+done[i].reason.message.split('\n').slice(0,3).join(' ')]));
 if(done.some(d=>d.status==='rejected'))throw Error(JSON.stringify(report));return report;
}
