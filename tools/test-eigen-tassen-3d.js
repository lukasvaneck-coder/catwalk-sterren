// playwright-cli -s=tassen run-code --filename=tools/test-eigen-tassen-3d.js   (server op 4173)
// Bouwt elke vorm en elk onderdeel met de paskamerpop en de lopende pop, en maakt een overzicht.
async page=>{
 const p=await (await page.context().browser().newContext({viewport:{width:1280,height:900}})).newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:4173/');await p.waitForFunction(()=>Avatar.isReady());
  const result=await p.evaluate(async()=>{
   const D=ClothingDesigns,T=THREE,type=D.TYPES.find(t=>t.id==='bag'),look={skin:'s2',eyes:'e1',hairColor:'bruin',build:40},wear={hair:'hair_kort',top:'top_tshirt_blauw',bottom:'bot_jeans',shoes:'sh_sneakers'};
   const make=(o,b={})=>D.item({cat:'bag',shape:'shopper',c:['#dd5484','#ffffff'],...o,bag:{pocketColor:'#f4bfd3',handleColor:'#f5d568',...b}},'tas','t');
   const pick=(id,i)=>{const o=D.BAG_PARTS.find(q=>q.id===id).options;return o[i%o.length][0];};
   const cases=type.shapes.map(([shape],i)=>make({shape,pattern:D.PATTERNS[i%10][0],c:[D.PALETTE[i],D.PALETTE[(i+4)%12]],stickers:[{kind:'bunny',x:50,y:70,size:24,rotation:0}]},{size:pick('size',i),pocket:pick('pocket',i),close:pick('close',i+1),edge:pick('edge',i),charm:pick('charm',i),peek:pick('peek',i),finish:pick('finish',i)}));
   D.BAG_PARTS.forEach(part=>part.options.forEach(([id],i)=>cases.push(make({shape:part.id==='handle'?'halfmoon':type.shapes[i%12][0]},{[part.id]:id,letter:part.id==='finish'?'A':''}))));
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(180,260);renderer.outputColorSpace=T.SRGBColorSpace;
   const scene=new T.Scene();scene.background=new T.Color('#f3ebe5');scene.add(new T.HemisphereLight('#fff4e5','#80758e',2.4));const sun=new T.DirectionalLight('#ffffff',2);sun.position.set(-3,5,5);scene.add(sun);
   const sheet=document.createElement('canvas');sheet.width=180*12;sheet.height=260*Math.ceil(cases.length/12);const g=sheet.getContext('2d'),bad=[];let most=0;
   cases.forEach((it,i)=>{
    const doll=DressingDoll.create(),name=it.shape+'/'+JSON.stringify(it.bag);doll.update({look,outfit:{...wear,bag:it.id}},{[it.id]:it});doll.animate?.(1000,.016,0,true);
    if(DressingDoll.missing({bag:it.id},{[it.id]:it}).length)bad.push('ontbreekt '+name);
    let found=false;doll.root.traverse(o=>{if(o.name==='own-bag')found=true;if(o.geometry?.attributes.position&&!Array.from(o.geometry.attributes.position.array).every(Number.isFinite))bad.push('NaN '+name);});if(!found)bad.push('geen tas '+name);
    const way=BagArt.carry(it),h=way==='back'?PI():way==='cross'?-.3:-.25;doll.root.rotation.y=h;scene.add(doll.root);const z=.52,cam=new T.OrthographicCamera(-z,z,z*1.44,-z*1.44,.1,20);cam.position.set(way==='hand'?-.72:way==='cross'?.3:0,way==='back'?1.5:way==='cross'?1.2:.95,6);renderer.render(scene,cam);g.drawImage(renderer.domElement,i%12*180,Math.floor(i/12)*260);
    scene.remove(doll.root);doll.dispose();
   });
   function PI(){return Math.PI-.5;}
   // De lopende pop in het dorp gebruikt dezelfde tas en valt niet terug op het eenvoudige figuur.
   for(const it of cases.slice(0,19)){const w=Avatar3D.create();for(let f=0;f<4;f++)w.update({look,outfit:{...wear,bag:it.id},items:{[it.id]:it}},new T.Vector3(f*.05,0,0),{moving:true,now:1000+f*40});const d=w.debug();if(typeof WorldDoll!=='undefined'?d.simple||!w.root.getObjectByName('own-bag'):!w.root.getObjectByName('bag:'+it.id))bad.push('lopende pop '+it.shape);most=Math.max(most,d.triangles||0);w.dispose();}
   // De hand zwaait stilstaand en lopend langs een schoudertas, nooit erdoorheen.
   if(typeof WorldDoll!=='undefined'){const create=DressingDoll.create,v=new T.Vector3();let doll;DressingDoll.create=(...a)=>doll=create(...a);
    for(const [shape] of type.shapes)for(const size of ['s','xl']){const it=make({shape},{handle:'strap',size}),items={[it.id]:it},outfit={...wear,bag:it.id},own=create();own.update({look,outfit},items);own.root.updateMatrixWorld(true);
     const mesh=own.root.getObjectByName('bag-cross').getObjectByName('own-bag'),at=mesh.geometry.attributes.position,points=[];for(let q=0;q<at.count;q+=3)points.push(own.rig.body.worldToLocal(mesh.localToWorld(new T.Vector3().fromBufferAttribute(at,q))));
     const w=Avatar3D.create();let near=9;for(let f=0;f<50;f++){w.update({look,outfit,items},new T.Vector3(),{moving:f>12,now:1000+f*40});if(f<10)continue;doll.root.updateMatrixWorld(true);doll.rig.body.worldToLocal(doll.rig.holders[1].getWorldPosition(v));for(const q of points)near=Math.min(near,q.distanceTo(v));}
     if(near<.1)bad.push('hand door tas '+shape+size);w.dispose();own.dispose();}
    DressingDoll.create=create;}
   renderer.dispose();renderer.forceContextLoss();document.body.replaceChildren(sheet);document.body.style.cssText='margin:0;display:block;overflow:auto';sheet.style.cssText='width:2160px;display:block';
   return {cases:cases.length,bad,most};
  });
  await p.setViewportSize({width:2160,height:1300});await p.screenshot({path:'test-results/tassen-3d.png'});
  if(result.bad.length||errors.length)throw Error([...result.bad,...errors].slice(0,12).join('\n'));return result;
 }finally{await p.context().close();}
}
