// Zelf mutsen en sjaals breien: alle modellen in 2D en 3D, de breitafel in het atelier, bewaren en de knuffelkap.
async page=>{
 const check=(v,m)=>{if(!v)throw Error(m)},errors=[],ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.continue());
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0]),item=(s,slot)=>s.customDesigns.find(d=>d.id===s.outfit[slot]);
 const ready=()=>p.waitForFunction(()=>{const v=DesignMirror.debug().find(v=>v.id==='design-model');return v&&v.mode==='3d'&&v.solid.avatar.ready;});
 const enter=async()=>{await p.locator('#world-menu-toggle').tap();await p.locator('#btn-world-designer').tap();await ready();};
 const tab=id=>p.locator(`[data-bag-tab=${id}]`).tap(),pick=id=>p.locator(`[data-bag-option=${id}]`).tap(),chosen=()=>p.locator('[data-bag-option][aria-pressed=true]').getAttribute('data-bag-option');
 try{
  await p.goto('http://127.0.0.1:4175');await p.waitForFunction(()=>Avatar.isReady());
  // Every model and every choice draws something of its own, in 2D and on the shelf, and has a 3D model.
  const art=await p.evaluate(()=>{const out={models:0,choices:0,bad:[]},D=ClothingDesigns;
   const hash=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=0;i<d.length;i+=4){if(d[i+3])n++;h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;}return n?h:null;};
   const worn=(it,hair='hair_kort')=>{const c=document.createElement('canvas');c.width=200;c.height=300;const a=Avatar.compose({skin:'s2',eyes:'e1',hairColor:'bruin',build:40},{hair,top:'top_tshirt_blauw',bottom:'bot_jeans',[it.cat]:it.id},{items:{[it.id]:it}});c.getContext('2d').drawImage(a,0,0,200,300);return hash(c);};
   const icon=it=>{const c=document.createElement('canvas');c.width=c.height=90;KnitArt.icon(c,it);return hash(c);};
   for(const type of D.TYPES.filter(t=>t.knit))for(const [shape] of type.shapes){out.models++;
    const cat=type.cat||type.id,make=o=>D.item({cat,shape,...o},'custom_t_x','t'),plain=make({}),base=icon(plain);if(!base||!worn(plain))out.bad.push(shape+' leeg');if(!DressingDoll.supports(plain))out.bad.push(shape+' geen 3D');if(D.typeOf(plain)!==type)out.bad.push(shape+' verkeerd soort');
    for(const part of D.knitParts(cat,shape)){const seen=new Set();for(const [id] of part.options){out.choices++;const it=make({knit:{[part.id]:id}});if(it.knit[part.id]!==id)out.bad.push(shape+' '+id+' genormaliseerd');seen.add(icon(it));}if(seen.size!==part.options.length)out.bad.push(`${shape} ${part.id}: ${seen.size} van ${part.options.length}`);}}
   // Long hair disappears into the hood: every long style looks like every other one.
   const hood=D.item({cat:'hat',shape:'hood'},'custom_t_h','t'),hairs=ITEMS.filter(i=>i.cat==='hair'&&['lang','staartjes','vlechten','staart','spacebuns','zijvlecht'].includes(i.shape));
   const sideways=hairs.map(h=>{const a=Avatar.compose({skin:'s2',eyes:'e1',hairColor:'roze',build:40},{hair:h.id,top:'top_tshirt_blauw',bottom:'bot_jeans',hat:hood.id},{items:{[hood.id]:hood}}),bald=Avatar.compose({skin:'s2',eyes:'e1',hairColor:'zwart',build:40},{hair:h.id,top:'top_tshirt_blauw',bottom:'bot_jeans',hat:hood.id},{items:{[hood.id]:hood}}),A=a.getContext('2d').getImageData(0,0,a.width,a.height).data,B=bald.getContext('2d').getImageData(0,0,a.width,a.height).data;let low=0,high=a.height,wide=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])>24){const y=Math.floor(i/4/a.width),x=(i/4)%a.width;low=Math.max(low,y);high=Math.min(high,y);wide=Math.max(wide,Math.abs(x-a.width/2)/a.width);}return {id:h.shape,low:low/a.height,wide};});
   return {...out,hairs:hairs.length,sideways};});
  check(art.models===16&&!art.bad.length,'Modellen: '+art.models+' '+art.bad.join(', '));check(art.hairs>=4&&art.sideways.every(h=>h.wide<.2&&h.low<.49),'Haar buiten de kap: '+JSON.stringify(art.sideways));
  // The same in 3D: under the hood no lock, tail, braid or bun is built.
  const solid=await p.evaluate(()=>{const hood=ClothingDesigns.item({cat:'hat',shape:'hood'},'custom_t_h','t'),out=[];
   for(const h of ITEMS.filter(i=>i.cat==='hair')){const d=DressingDoll.create();d.update({look:{skin:'s2',eyes:'e1',hairColor:'roze',build:40},outfit:{hair:h.id,top:'top_tshirt_blauw',bottom:'bot_jeans',hat:hood.id}},{[hood.id]:hood});d.root.updateMatrixWorld(true);const kap=new THREE.Box3(),hair=new THREE.Box3(),b=new THREE.Box3();
    d.root.traverse(o=>{if(!o.isMesh)return;let inHat=false;for(let q=o;q;q=q.parent)if(q.name==='muts')inHat=true;if(inHat)kap.expandByObject(o);else if(/^hair-|^curls$/.test(o.name)){b.setFromObject(o);hair.union(b);}});
    kap.max.z=9;if(!hair.isEmpty()&&!kap.containsBox(hair))out.push(h.shape);d.dispose();}return out;});
  check(!solid.length,'3D-haar buiten de kap: '+solid);
  await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Breister');await p.locator('#create-done').tap();await enter();
  await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-type=knithat]').tap();
  check(await p.locator('#designer').getAttribute('data-panel')==='knit'&&await p.locator('[data-bag-option]').count()===8,'Breitafel opent niet');await ready();
  await pick('flaps');check(await p.locator('[data-pattern=snow]').getAttribute('aria-pressed')==='true','Oorflapmuts begint met sneeuwvlokken');
  await tab('stitch');await pick('cable');await tab('top');await pick('bunny');await tab('badge');await pick('star');
  // Own choices stay when the model changes, defaults follow the new model.
  await tab('shape');await pick('hood');await tab('top');check(await chosen()==='bunny','Eigen oren vergeten');await tab('stitch');check(await chosen()==='cable','Eigen breisel vergeten');check(await p.locator('[data-pattern=plain]').getAttribute('aria-pressed')==='true','Patroon van het vorige model blijft hangen');check(/haar/.test(await p.locator('#bag-worn').textContent()),'Uitleg bij de kap');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){await p.setViewportSize({width,height});await p.waitForTimeout(300);for(const b of await p.locator('[data-bag-tab],[data-bag-option]').all()){await b.scrollIntoViewIfNeeded();const r=await b.boundingBox();check(r.height>=44&&r.x>=-1&&r.x+r.width<=width+1,'Knop past niet '+width);}await p.locator('#design-workspace').evaluate(e=>e.scrollTop=0);await p.waitForTimeout(350);await p.screenshot({path:`test-results/muts-ontwerp-${width}.png`});}
  await p.setViewportSize({width:390,height:844});await p.locator('[data-design-panel=color]').tap();check(await p.locator('.design-color-label').count()===3,'Drie kleuren');await p.locator('[data-design-color="2"]').nth(3).tap();
  await p.locator('[data-design-panel=name]').tap();await p.locator('#design-name').fill('Mijn konijnenkap');await p.locator('#design-save').tap();let s=await state(),hat=item(s,'hat');check(hat?.shape==='hood'&&hat.knit.top==='bunny'&&hat.knit.stitch==='cable','Muts niet bewaard of opgezet');await p.waitForTimeout(500);await p.screenshot({path:'test-results/muts-bewaard.png'});
  await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-type=neck]').tap();check(await p.locator('[data-bag-option]').count()===8,'Sjaals ontbreken');await pick('drape');await tab('len');check(await chosen()==='long','Losse sjaal begint lang');await tab('ends');await pick('pompom');await tab('shape');await pick('silk');check(await p.locator('[data-bag-tab=stitch]').count()===0,'Zijde heeft geen breisel');await pick('wrap');await p.waitForTimeout(500);await p.screenshot({path:'test-results/sjaal-ontwerp.png'});
  await p.locator('#design-panel-close').tap();await p.locator('#design-model [data-view="2d"]').tap();await p.locator('#design-model canvas[data-preview="2d"][data-ok]').waitFor();await p.waitForTimeout(300);await p.screenshot({path:'test-results/sjaal-ontwerp-2d.png'});await p.locator('#design-model [data-view="3d"]').tap();await ready();await p.locator('#design-save').tap();
  s=await state();check(item(s,'neck')?.shape==='wrap'&&item(s,'neck').knit.ends==='pompom'&&item(s,'hat')?.shape==='hood','Muts en sjaal samen');
  // A surprise is always a valid design; bags never get knitted patterns; other clothes start with their own colours.
  await p.locator('[data-design-panel=knit]').tap();for(let i=0;i<6;i++)await p.locator('#bag-surprise').tap();check(await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0].designDraft,n=ClothingDesigns.normalize(d);return JSON.stringify(n.knit)===JSON.stringify(d.knit)&&n.pattern===d.pattern;}),'Verrassing ongeldig');
  await p.locator('[data-design-panel=type]').tap();await p.locator('[data-design-type=dress]').tap();check(await p.locator('[data-pattern=snow]').count()===0,'Sneeuwvlokken alleen gebreid');check(await p.locator('[data-design-panel=knit]').count()===0,'Breitafel blijft staan');
  await p.reload();await p.locator('#profiles .profile').first().tap();s=await state();check(item(s,'hat')?.knit.top==='bunny'&&item(s,'neck')?.knit.stitch,'Weg na herladen');
  const doll=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0],a=Avatar3D.create();a.update({look:s.look,outfit:s.outfit,items:Object.fromEntries(s.customDesigns.map(d=>[d.id,d]))},new THREE.Vector3());const d=a.debug();a.dispose();return d;});check(!doll.simple&&doll.drawCalls<=6&&doll.triangles<90000,'Wereldpop '+JSON.stringify(doll));
  await p.waitForTimeout(2500);await p.screenshot({path:'test-results/muts-dorp.png'});
  // Rubbish falls back to the model's own start.
  const old=await p.evaluate(()=>{const n=ClothingDesigns.normalize({cat:'hat',shape:'fur',c:['x',3],pattern:'glitter',knit:{stitch:'<b>',top:9,trim:'red'}});return [n.pattern,n.knit.stitch,n.knit.top,n.knit.trim].join();});check(old==='plain,cable,none,#fff6ea','Terugval '+old);
  check(!errors.length,errors.join('; '));return {models:art.models,choices:art.choices,hoodHair:art.sideways.map(h=>h.id),triangles:doll.triangles,drawCalls:doll.drawCalls};
 }catch(e){await p.screenshot({path:'test-results/mutsen-fout.png'});throw e;}finally{await ctx.close();}
}
