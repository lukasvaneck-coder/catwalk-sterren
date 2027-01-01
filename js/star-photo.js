/* Stilstaande plaatjes van het 3D-poppetje: spelerskaarten, gezichtjes, kapsels en make-up.
   Alle plaatjes komen één voor één uit hetzelfde geleende 3D-beeld (render-3d.js) en worden bewaard,
   zodat een iPhone nooit voor elk plaatje een eigen 3D-beeld hoeft te maken.
     SterFoto.html(profiel, opties)  -> HTML van een <canvas> dat zichzelf vult zodra het op de pagina staat
     SterFoto.maak(profiel, opties)  -> meteen een canvas, of null als 3D nu niet lukt
     SterFoto.foto(profiel, decor)   -> grote foto met decor, of null
   opties: stand 'heel' (standaard), 'hoofd' of 'haar'; items: losse kledingstukken; w en h: maat in pixels. */
const SterFoto=(()=>{
 const T=THREE,K=DressingKit,bewaard=new Map(),wacht=new Map();let nummer=0,bezig=false,studio=null,stuk=0;
 const maten=o=>({stand:'heel',items:{},...o,w:o.w||(o.stand&&o.stand!=='heel'?160:280),h:o.h||(o.stand&&o.stand!=='heel'?160:343)});
 const kleren=(p,items)=>Object.entries(p.outfit||{}).filter(([slot,id])=>id&&slot!=='bg').map(([,id])=>items[id]||ITEM_BY_ID[id]);
 const sleutel=(p,o)=>JSON.stringify([p.look,kleren(p,o.items),o.stand,o.w,o.h,o.turn]);
 function open(){
  if(studio)return studio;
  const R=Render3D.open({alpha:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80),doll=DressingDoll.create();
  scene.add(new T.HemisphereLight('#fff8fa','#ffe3e8',1.44),doll.root);
  for(const [kleur,kracht,x,y,z] of [['#fff1da',1.79,-4,5,6],['#fff2eb',2.43,2,4,-4],['#dfedff',.65,4,0,3],['#ffe9e8',.44,0,-2,4]]){const l=new T.DirectionalLight(kleur,kracht);l.position.set(x,y,z);scene.add(l);}
  return studio={R,scene,camera,doll};
 }
 function sluit(){if(!studio)return;const s=studio;studio=null;s.doll.dispose();Render3D.sluit(s.R);}
 // Het plaatje staat altijd met de voeten onderaan; een hoge hoed of brede vleugels maken het poppetje kleiner.
 function teken(p,o,g,ruimte=0){
  const {R,scene,camera,doll}=open(),{w,h,stand}=o;
  K.detail(stand==='heel'&&h<500?.55:.75,()=>doll.update({look:p.look,outfit:p.outfit},o.items));doll.animate(0,.01,0,true);
  doll.root.rotation.y=o.turn??{hoofd:-.12,haar:-.42,heel:-.12}[stand];
  let y,half;
  if(stand==='heel'){const b=doll.bounds();half=Math.max((Math.max(3.25,b.top)+.16+ruimte)/2,b.side*1.05*h/w);y=half-.1-ruimte*.12;}
  else{y=stand==='haar'?2.4:2.5;half=stand==='haar'?1.23:.86;}
  camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=half*w/h;camera.position.set(0,y+1.04,12);camera.lookAt(0,y,0);camera.updateProjectionMatrix();
  R.setSize(w,h,false);R.render(scene,camera);const heel=!R.getContext().isContextLost();
  if(heel)g.drawImage(R.domElement,0,0,w,h);return heel;
 }
 function nieuw(p,o){
  const c=document.createElement('canvas');c.width=o.w;c.height=o.h;
  // Gooit de telefoon het beeld net nu weg, dan is het plaatje leeg: één keer opnieuw met een vers beeld.
  for(let keer=0;keer<2;keer++){try{if(teken(p,o,c.getContext('2d')))return c;}catch(e){console.warn('3D-plaatje',e);}sluit();}
  return null;
 }
 function haal(p,o){
  const k=sleutel(p,o);let c=bewaard.get(k);if(c){bewaard.delete(k);bewaard.set(k,c);return c;}
  c=nieuw(p,o);if(c){bewaard.set(k,c);if(bewaard.size>140)bewaard.delete(bewaard.keys().next().value);}return c;
 }
 function maak(p,opties={}){if(!Avatar.isReady())return null;const c=haal(p,maten(opties));if(!bezig)sluit();return c;}
 function foto(p,decor){
  const o=maten({w:720,h:1080}),c=document.createElement('canvas'),g=c.getContext('2d');c.width=o.w;c.height=o.h;
  g.save();g.scale(1.5,1.5);Backgrounds.draw(g,decor,480,720);g.restore();
  let ok=false;try{ok=teken(p,o,g,.5);}catch(e){console.warn('3D-foto',e);}
  if(!bezig||!ok)sluit();return ok?c:null;
 }
 function html(p,opties={}){
  const o=maten(opties),id=++nummer;wacht.set(id,{p:JSON.parse(JSON.stringify({look:p.look,outfit:p.outfit})),o,k:sleutel(p,o)});start();
  return `<canvas class="ster-foto" data-foto="${id}" data-stand="${o.stand}" width="${o.w}" height="${o.h}" aria-hidden="true"></canvas>`;
 }
 function start(){if(!bezig){bezig=true;setTimeout(werk,0);}}
 function zet(el,c){if(c)el.getContext('2d').drawImage(c,0,0);el.dataset.ok=c?'1':'0';}
 // Bekende plaatjes staan er meteen; nieuwe komen er één per beeld bij, zodat knoppen gewoon blijven werken.
 function werk(){
  for(const [id,w] of wacht){
   w.el=w.el||document.querySelector(`canvas[data-foto="${id}"]`);if(!w.el?.isConnected){wacht.delete(id);continue;}
   if(bewaard.has(w.k)){zet(w.el,haal(w.p,w.o));wacht.delete(id);}
  }
  if(!wacht.size){bezig=false;stuk=0;sluit();return;}
  if(!Avatar.isReady()||document.hidden){setTimeout(werk,120);return;}
  // Wat je nu op het scherm ziet, gaat voor.
  let id=[...wacht.keys()].find(n=>{const b=wacht.get(n).el.getBoundingClientRect();return b.width&&b.bottom>0&&b.top<innerHeight;})??wacht.keys().next().value;
  const w=wacht.get(id);wacht.delete(id);const c=stuk>2?null:haal(w.p,w.o);stuk=c?0:stuk+1;zet(w.el,c);
  setTimeout(werk,16);
 }
 return {html,maak,foto,debug:()=>({wacht:wacht.size,bewaard:bewaard.size,open:!!studio})};
})();
