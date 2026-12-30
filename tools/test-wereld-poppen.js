async page=>{
 // De gedetailleerde pop buiten de paskamer: alle kleding, bewegingen, grond, geheugen en snelheid.
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:4173');await p.waitForFunction(()=>Avatar.isReady());
  const model=await p.evaluate(()=>{
   const T=THREE,ok=(v,m)=>{if(!v)throw Error(m);},base={hair:'hair_lang',top:'top_tshirt_blauw',bottom:'bot_jeans',shoes:'sh_sneakers'},look={skin:'s3',eyes:'e2',hairColor:'bruin',build:40},o=new T.Vector3();
   const R=new T.WebGLRenderer();R.setSize(64,96);const S=new T.Scene(),C=new T.OrthographicCamera(-1,1,2,-1,.1,20);C.position.z=8;S.add(new T.HemisphereLight());
   // Elk model uit de kast loopt mee, zonder terug te vallen op het simpele poppetje.
   const shapes=new Map();ITEMS.forEach(i=>i.cat!=='bg'&&shapes.set(i.cat+':'+i.shape,i));const d=Avatar3D.create();S.add(d.root);let now=1000,most=0,calls=0;
   for(const it of shapes.values()){const outfit={...base,[it.cat]:it.id};if(it.cat==='dress'){delete outfit.top;delete outfit.bottom;}d.update({look,outfit},o,{now:now+=16});const b=d.debug();ok(b.ready&&!b.simple,'Eenvoudig poppetje bij '+it.id);most=Math.max(most,b.triangles);calls=Math.max(calls,b.drawCalls);
    d.root.traverse(m=>{if(m.isSkinnedMesh){const a=m.geometry.attributes;for(const k of ['position','normal','skinWeight'])ok(a[k].array.every(Number.isFinite),'Kapot model '+it.id);for(const b of m.skeleton.bones){let q=b;while(q.parent)q=q.parent;ok(q===S,'Los onderdeel '+it.id);}}});}
   ok(most<110000,'Te zwaar: '+most);ok(calls<=8,'Te veel tekenopdrachten: '+calls);
   // Tijdens lopen, dragen en dansen blijft de laagste zool op de grond.
   const low=()=>{d.root.updateMatrixWorld(true);let y=9;const v=new T.Vector3();d.root.traverse(m=>{if(!m.isSkinnedMesh)return;m.skeleton.update();for(let i=0;i<m.geometry.attributes.position.count;i+=3){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);y=Math.min(y,v.y);}});return y;};
   const profile={look,outfit:base};let worst=0;for(const op of [{moving:true},{moving:true,carrying:true},{working:true},{dance:0},{dance:2},{dance:3}])for(let i=0;i<48;i++){d.update(profile,new T.Vector3(i*.03,0,0),{...op,now:now+=16});if(i>24&&i%5===0)worst=Math.max(worst,Math.abs(low()));}
   ok(worst<.06,'Zool niet op de grond: '+worst);
   for(let i=0;i<40;i++)d.update(profile,new T.Vector3(0,.48,0),{sitting:true,now:now+=16});ok(d.debug().limbs[0]<-1.4,'Zit niet');ok(low()>-.06,'Benen door de vloer');
   for(let i=0;i<40;i++)d.update(profile,o,{carrying:true,now:now+=16});const h=d.handPoint();ok(h.y>.5&&h.y<1.1,'Handen op vreemde hoogte');
   // Omkleden laat niets achter.
   const mem=[];for(let i=0;i<12;i++){d.update({look,outfit:{...base,top:i%2?'top_tshirt_rood':'top_tshirt_blauw',hat:ITEMS.filter(q=>q.cat==='hat')[i].id}},o,{now:now+=16});R.render(S,C);mem.push(R.info.memory.geometries+R.info.memory.textures);}ok(Math.max(...mem.slice(6))<=Math.max(...mem.slice(0,6))+1,'Geheugen loopt op '+mem);
   d.dispose();R.render(S,C);const rest=R.info.memory.geometries;ok(rest===0,'Niet opgeruimd '+rest);
   // Een onbekend kledingstuk wordt niet gedragen, maar het mooie poppetje blijft. Lukt het bouwen echt niet, dan komt het simpele poppetje.
   const f=Avatar3D.create(),odd={id:'test_raar',cat:'hat',shape:'bestaat_niet',c:['#fff']};f.update({look,outfit:{...base,hat:odd.id},items:{[odd.id]:odd}},o,{now});ok(!f.debug().simple&&f.debug().ready,'Onbekend kledingstuk geeft het simpele poppetje');f.dispose();const maak=DressingDoll.create,g=Avatar3D.create();DressingDoll.create=()=>{throw Error('test');};g.update({look,outfit:base},o,{now});DressingDoll.create=maak;ok(g.debug().simple&&g.debug().ready,'Terugval ontbreekt');g.dispose();R.dispose();R.forceContextLoss();
   return {vormen:shapes.size,driehoeken:most,tekenopdrachten:calls,zool:+worst.toFixed(3),geheugen:mem.slice(-2)};
  });
  // Tempo op een vier keer vertraagde telefoon, met de buren in beeld.
  await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Loper');await p.locator('#create-done').tap();await p.waitForFunction(()=>World3D.debug().avatarReady);await p.waitForTimeout(1200);
  const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const speed=await p.evaluate(async()=>{const make=(create)=>Array.from({length:4},()=>create()),pr={look:{skin:'s3',eyes:'e2',hairColor:'bruin',build:40},outfit:{hair:'hair_lang',top:'top_tshirt_blauw',bottom:'bot_jeans',shoes:'sh_sneakers'}},a=performance.now(),dolls=make(Avatar3D.create);let now=1;dolls.forEach(d=>d.update(pr,new THREE.Vector3(),{now}));const bouw=(performance.now()-a)/4,b=performance.now();for(let i=0;i<60;i++)dolls.forEach(d=>{d.update(pr,new THREE.Vector3(i*.03,0,0),{moving:true,now:now+=4});d.root.updateMatrixWorld(true);});const stap=(performance.now()-b)/240;dolls.forEach(d=>d.dispose());return {bouwMs:+bouw.toFixed(0),stapMs:+stap.toFixed(2)};});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  if(speed.stapMs>2.5)throw Error('Bewegen te traag '+JSON.stringify(speed));if(errors.length)throw Error(errors.join('; '));return {ok:true,...model,...speed};
 }finally{await ctx.close();}
}
