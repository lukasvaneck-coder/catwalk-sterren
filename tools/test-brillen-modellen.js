// Eigen (zonne)brillen: elke vorm, keuze en print geeft een eigen plaatje en een heel 3D-model. Het atelier test je met test-brillen.js.
async page=>{
 const check=(v,m)=>{if(!v)throw Error(m)},errors=[],ctx=await page.context().browser().newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto('http://127.0.0.1:4175');await p.waitForFunction(()=>Avatar.isReady());
  // Every shape and every choice draws something of its own: worn, on the shelf and as a 3D model.
  const art=await p.evaluate(()=>{const out={shapes:0,choices:0,patterns:0,bad:[]},D=ClothingDesigns,type=D.TYPES.find(t=>t.bril),look={skin:'s2',eyes:'e1',hairColor:'bruin',build:40},wear={hair:'hair_kort',top:'top_tshirt_blauw',bottom:'bot_jeans'};
   const hash=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,h=0;for(let i=0;i<d.length;i+=4){if(d[i+3])n++;h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;}return n?h:null;};
   const icon=(it,s)=>{const c=document.createElement('canvas');c.width=c.height=90;GlassesArt.icon(c,it,s);return hash(c);},body=it=>hash(SterFoto.maak({look,outfit:it?{...wear,glasses:it.id}:wear},{stand:'hoofd',items:it?{[it.id]:it}:{}})),make=o=>D.item({cat:'glasses',...o},'custom_t_'+JSON.stringify(o).replace(/\W/g,''),'t'),bare=body(),icons=new Set(),bodies=new Set([bare]);
   const doll=DressingDoll.create();
   for(const [shape] of type.shapes){out.shapes++;const plain=make({shape});icons.add(icon(plain));bodies.add(body(plain));if(D.typeOf(plain)!==type)out.bad.push(shape+' verkeerd soort');if(!DressingDoll.supports(plain))out.bad.push(shape+' geen 3D');
    for(const part of D.GLASSES_PARTS){const seen=new Set();for(const [id] of part.options){out.choices++;const it=make({shape,bril:{[part.id]:id}});if(it.bril[part.id]!==id)out.bad.push(shape+' '+id+' genormaliseerd');seen.add(icon(it,part.id==='size'));doll.update({look,outfit:{...wear,glasses:it.id}},{[it.id]:it});let n=0;doll.root.getObjectByName('bril')?.traverse(o=>{const a=o.isMesh&&o.geometry.attributes.position.array;if(a){n++;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])){out.bad.push(shape+' '+id+' kapot 3D');break;}}});if(n<3)out.bad.push(shape+' '+id+' leeg 3D');}if(seen.size!==part.options.length)out.bad.push(`${shape} ${part.id}: ${seen.size} van ${part.options.length}`);}}
   doll.dispose();const seen=new Set();for(const [pattern] of D.patternsOf(type)){out.patterns++;seen.add(icon(make({shape:'square',pattern})));}
   if(icons.size!==out.shapes)out.bad.push('vormen lijken op elkaar');if(bodies.size!==out.shapes+1)out.bad.push('vormen op het poppetje');if(seen.size!==out.patterns)out.bad.push('prints lijken op elkaar');return out;});
  check(art.shapes===12&&!art.bad.length,'Brillen: '+art.shapes+' '+art.bad.slice(0,9).join(', '));
  check(!errors.length,errors.join('; '));return art;
 }finally{await ctx.close();}
}
