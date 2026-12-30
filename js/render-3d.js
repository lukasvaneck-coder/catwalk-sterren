/* Eén plek die 3D-beelden (WebGL-renderers) uitleent en terugneemt.
   Safari op iPhone en iPad staat maar een beperkt aantal WebGL-beelden per pagina toe en gooit daarna
   het oudste weg. Maakte elke kamer een eigen beeld, dan viel na een flink aantal bezoekjes het huis of
   het dorp voorgoed weg: een leeg, wit scherm tot de app opnieuw startte. Daarom gebruiken alle kamers
   dezelfde paar beelden, en wordt een verloren beeld nooit opnieuw uitgeleend. */
const Render3D=(()=>{
 const T=THREE,vrij={false:[],true:[]},gebruikt=new Map();let gemaakt=0,opVerlies=null;
 const dood=r=>r.getContext().isContextLost();
 function maak(alpha){
  const nieuw=()=>new T.WebGLRenderer({antialias:true,alpha});let r;
  // Lukt het niet, dan maken de vrije beelden plaats en proberen we het nog één keer.
  try{r=nieuw();}catch(e){for(const rij of Object.values(vrij))rij.splice(0).forEach(weg);r=nieuw();}
  gemaakt++;const c=r.domElement,echt=c.addEventListener.bind(c),basis=[...c.attributes].map(a=>[a.name,a.value]),kamer=[];
  echt('webglcontextlost',e=>{e.preventDefault();bewaak(r);});
  // Luisteraars van een kamer verdwijnen vanzelf als die kamer sluit.
  c.addEventListener=(soort,f,o)=>{kamer.push([soort,f,o]);echt(soort,f,o);};
  r.userData={alpha,schoon(){
   kamer.splice(0).forEach(a=>c.removeEventListener(...a));
   for(const a of [...c.attributes])if(a.name!=='width'&&a.name!=='height')c.removeAttribute(a.name);
   basis.forEach(([n,v])=>{if(n!=='width'&&n!=='height')c.setAttribute(n,v);});
  }};
  return r;
 }
 function weg(r){r.dispose();if(!dood(r))r.forceContextLoss();}
 // Komt een beeld dat in gebruik is niet binnen anderhalve seconde terug, dan moet de kamer opnieuw open.
 function bewaak(r){
  const g=gebruikt.get(r);if(!g||g.wacht)return;
  g.wacht=setTimeout(function kijk(){
   if(!gebruikt.has(r)||!dood(r)){g.wacht=0;return;}
   if(document.hidden){g.wacht=setTimeout(kijk,500);return;}
   g.wacht=0;opVerlies?.();
  },1500);
 }
 // vervang: een <canvas> dat al op het scherm staat; het geleende beeld neemt zijn plek en kenmerken over.
 function open({alpha=false,vervang=null}={}){
  let r;while((r=vrij[alpha].pop())&&dood(r))weg(r);
  r=r||maak(alpha);gebruikt.set(r,{wacht:0});
  r.setRenderTarget(null);r.setScissorTest(false);r.setClearColor(0,alpha?0:1);r.autoClear=true;
  r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.toneMappingExposure=1;
  r.shadowMap.enabled=false;r.shadowMap.type=T.PCFShadowMap;
  if(vervang){for(const a of vervang.attributes)r.domElement.setAttribute(a.name,a.value);vervang.replaceWith(r.domElement);}
  return r;
 }
 function sluit(r){
  const g=gebruikt.get(r);if(!g)return;
  clearTimeout(g.wacht);gebruikt.delete(r);r.domElement.remove();r.userData.schoon();r.renderLists.dispose();
  if(dood(r)){weg(r);return;}
  r.setRenderTarget(null);r.setPixelRatio(1);r.setSize(1,1,false);vrij[r.userData.alpha].push(r);
 }
 // Als 3D echt niet wil starten: een uitleg met een knop in plaats van een leeg scherm.
 function melding(host,opnieuw=()=>location.reload()){
  const d=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button');
  d.className='geen-3d';d.setAttribute('role','alert');p.textContent='Het 3D-beeld kan nu niet starten.';
  b.type='button';b.className='btn';b.textContent='Opnieuw proberen';b.onclick=opnieuw;d.append(p,b);host.replaceChildren(d);
 }
 // Hetzelfde nieuws in een klein kader naast de knoppen, zodat je ontwerp of outfit gewoon blijft staan.
 function bericht(el,{failed,lost}){
  const soort=failed?'failed':lost?'lost':'';el.hidden=!soort;if(el.dataset.soort===soort)return;el.dataset.soort=soort;
  el.textContent=failed?'Het 3D-beeld kan nu niet starten.':lost?'Je poppetje komt zo terug…':'';
  if(failed){const b=document.createElement('button');b.type='button';b.dataset.do='again';b.textContent='Opnieuw proberen';el.append(b);}
 }
 return {open,sluit,melding,bericht,bijVerlies:f=>{opVerlies=f;},
  debug:()=>({gemaakt,vrij:vrij.false.length+vrij.true.length,gebruikt:gebruikt.size,geheugen:[...gebruikt.keys(),...vrij.false,...vrij.true].map(r=>({alpha:r.userData.alpha,...r.info.memory})),renderers:[...gebruikt.keys()]})};
})();
