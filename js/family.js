/* Mijn gezin: stel in de woonkamer een gezin samen dat daarna in het eigen huis woont. Bewaard per speler in P.gezin (zie GezinsRegels). */
const Gezin=(()=>{
 const T=THREE,{NIEUW,SETS,KEUS,ROLLEN,stuk,soort}=GezinsKast,{MAX,NAAM,OUD,NATUUR,setje}=GezinsRegels,kopie=o=>JSON.parse(JSON.stringify(o)),klem=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 const el=(tag,o={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(o)){if(v==null||v===false)continue;if(k==='klik')e.onclick=v;else if(k==='tekst')e.textContent=v;else if(k in e&&k!=='type'&&k!=='role')e[k]=v;else e.setAttribute(k,v===true?'':v);}e.append(...kids.filter(Boolean));return e;};
 const druk=(e,aan)=>{e.setAttribute('aria-pressed',!!aan);return e;};
 const HTML=`<div class="gz-scene" id="gz-scene" aria-label="Woonkamer met je gezin. Tik op iemand om diegene te veranderen."></div>
<header class="gz-top"><button class="gz-kn" id="gz-terug" type="button" aria-label="Terug naar je huis">←<span>Huis</span></button><h1>Mijn gezin</h1><button class="gz-kn" id="gz-foto" type="button" aria-label="Gezinsfoto maken"><i>📷</i><span>Foto</span></button><button class="gz-kn" id="gz-opnieuw" type="button" aria-label="Opnieuw beginnen"><i>↺</i></button><button class="gz-kn" id="gz-geluid" type="button"></button></header>
<p class="gz-hint weg" id="gz-hint" role="status"></p>
<footer class="gz-onder" id="gz-onder"><div class="gz-start" id="gz-start" hidden></div><button class="gz-kn hoofd" id="gz-wandel" type="button" hidden>👣 Samen wandelen</button><nav class="gz-leden" id="gz-leden" aria-label="Gezinsleden"></nav></footer>
<section class="gz-paneel" id="gz-paneel" aria-label="Gezinslid veranderen" hidden></section>
<dialog class="gz-dialoog" id="gz-kies" aria-labelledby="gz-kies-titel"></dialog>
<dialog class="gz-dialoog foto" id="gz-fotokader" aria-label="Gezinsfoto"></dialog>
<div class="gz-flits" id="gz-flits"></div><div class="gz-laden" id="gz-laden">👨‍👩‍👧 Je gezin komt eraan…</div>`;
 let scherm=null;
 function show(P,cb){hide();scherm=maak(P,cb);}
 function hide(){if(!scherm)return;const s=scherm;scherm=null;s.stop();}

 function maak(P,cb){
 const root=document.querySelector('#gezin'),$=s=>root.querySelector(s),alle=s=>[...root.querySelectorAll(s)],rustig=matchMedia('(prefers-reduced-motion:reduce)').matches,stopper=new AbortController(),luister=(wat,soort,f)=>wat.addEventListener(soort,f,{signal:stopper.signal});
 let leeft=true,klaar=false,raf=0;const later=(f,ms)=>setTimeout(()=>{if(leeft)f();},ms);
 HouseRules.migrate(P);GezinsRegels.migrate(P);root.className='gz';root.innerHTML=HTML;

 /* ---------- wie is erbij: eerst de speler zelf, dan het bewaarde gezin ---------- */
 const anderen=cb.spelers(),ster=GezinsRegels.alsLid(P,'ster');
 const uitOpslag=l=>{if(l.rol!=='speler')return l;const p=anderen.find(q=>q.id===l.speler);return p?{...GezinsRegels.alsLid(p,l.id),wandelt:l.wandelt}:null;};
 let staat={leden:[ster,...P.gezin.leden.map(uitOpslag).filter(Boolean)],foto:P.gezin.foto||null};
 function bewaar(){P.gezin={v:1,leden:staat.leden.slice(1).map(l=>l.rol==='ster'?{id:l.id,rol:'speler',speler:l.speler,wandelt:l.wandelt}:l),...(staat.foto?{foto:staat.foto}:{})};if(cb.save()===false)hint('Bewaren lukt nu niet. Er is geen ruimte meer op dit apparaat.',5000);}
 const nieuwLid=rol=>GezinsRegels.nieuw(P,rol),spelerLid=p=>GezinsRegels.alsLid(p,GezinsRegels.schoonLid({rol:'speler',speler:p.id},P,P.gezin.leden)?.id);

 /* ---------- 3D ---------- */
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.1,90),R=HouseUI.renderer(),kleur=OwnHouse.kleuren(P.thuis),kerst=P.thuis.sfeer==='kerst';
 $('#gz-scene').append(R.domElement);scene.background=new T.Color(kleur.muur[0]);GezinsKamer.licht(scene);const kamer=GezinsKamer.maak({muur:kleur.muur,vloer:kleur.vloer,kerst});scene.add(kamer.root);
 const figuren=new Map();let gekozen=null,tab='wie',zicht=null,doel=null,draaiKamer=0,vuil=true;
 const teken=l=>{const f=figuren.get(l.id);f.pop.update(l);const p=f.g.position.clone(),q=f.g.scale.x;f.g.position.set(0,0,0);f.g.scale.setScalar(1);f.g.updateMatrixWorld(true);f.maat=f.pop.maten();f.g.position.copy(p);f.g.scale.setScalar(q);vuil=true;};/* opmeten op een vaste plek, los van waar iemand in de kamer staat */
 function erbij(l,nu){
  const g=new T.Group(),pop=Familie.maak(innerWidth<700?.55:.64),sch=GezinsKamer.voetschaduw(1.55,.95);g.add(pop.root,sch);scene.add(g);
  const f={g,pop,l,sch,draai:0,wil:0,x:0,z:0,groei:nu||rustig?1:0,sinds:0,ronde:Math.random()*9};figuren.set(l.id,f);teken(l);sch.scale.setScalar(klem(f.maat.zij,.5,1.1));return f;
 }
 function eraf(id){const f=figuren.get(id);if(!f)return;scene.remove(f.g);f.pop.dispose();f.sch.geometry.dispose();f.sch.material.dispose();figuren.delete(id);}

 /* Opstelling: grote mensen aan de buitenkant, kinderen ertussen, de kleintjes vooraan. */
 function opstelling(direct){
  const klein=staat.leden.filter(l=>['baby','peuter'].includes(l.leeftijd)),groot=staat.leden.filter(l=>!klein.includes(l)),v=groot.filter(l=>['groot','tiener'].includes(l.leeftijd)),k=groot.filter(l=>!v.includes(l)),rij=[];
  v.sort((a,b)=>(b.leeftijd==='groot')-(a.leeftijd==='groot'));const links=v.filter((_,i)=>i%2===0),rechts=v.filter((_,i)=>i%2);rij.push(...links,...k,...rechts.reverse());
  const breed=l=>figuren.get(l.id).maat.zij*2*.86,zet=(l,x,z)=>{const f=figuren.get(l.id);f.px=x;f.pz=z;if(direct){f.x=x;f.z=z;}};
  let tot=rij.reduce((s,l)=>s+breed(l),0),x=-tot/2;const schuif=rij.length===1&&klein.length===1?-.62:0;
  rij.forEach((l,i)=>{const w=breed(l);zet(l,x+w/2+schuif,v.includes(l)?-.55:-.05-(i%2)*.12);x+=w;});
  const stap=1.12,gelijk=rij.length%2===klein.length%2&&rij.length>1?.5:0;klein.forEach((l,i)=>zet(l,rij.length===1&&klein.length===1?.72:(i-(klein.length-1)/2+gelijk)*stap,.95));
 }
 /* Vrije ruimte op het scherm: boven of naast het paneel. */
 function vrij(){
  const w=innerWidth,h=innerHeight,p=$('#gz-paneel');
  if(gekozen&&!p.hidden){const b=p.getBoundingClientRect();return b.left>40?{x:0,y:56,w:p.offsetLeft,h:h-60}:{x:0,y:54,w,h:p.offsetTop-54};}
  const o=$('#gz-onder').offsetHeight;return {x:0,y:h<450?46:58,w,h:h-(h<450?46:58)-o-6};
 }
 function kader(){
  const f=gekozen&&figuren.get(gekozen);
  if(f){
   const s=f.pop.root.scale.y,top=f.maat.top,hy=f.pop.rig.head.position.y*s,hoofd=tab==='haar'||tab==='gezicht';
   return hoofd?{x:f.px,y:hy+.1*s,z:1.7,w:1.75*s*f.pop.rig.head.scale.y,h:(tab==='haar'?2.0:1.6)*s*f.pop.rig.head.scale.y+.1}:{x:f.px,y:top/2-.02,z:1.7,w:f.maat.zij*2+.2,h:top+.35};
  }
  let a=9,b=-9,t=3;for(const q of figuren.values()){a=Math.min(a,q.px-q.maat.zij);b=Math.max(b,q.px+q.maat.zij);t=Math.max(t,q.maat.top);}
  const hoog=innerHeight<450?t+.35:Math.max(t+.5,Math.min(5.75,t+1.9));return {x:(a+b)/2,y:hoog/2-.12,z:0,w:b-a+.3,h:hoog+.25};
 }
 function richt(dt){
  const v=vrij(),k=kader(),asp=v.w/v.h,tan=Math.tan(camera.fov*Math.PI/360),afst=Math.max(k.h/2/tan,k.w/2/tan/asp)+.55;
  doel={x:k.x,y:k.y,z:k.z,d:afst,vx:v.x,vy:v.y,vw:v.w,vh:v.h};if(!zicht||rustig)zicht={...doel};let rest=0;const a=1-Math.exp(-dt*6);for(const n in doel){const d=doel[n]-zicht[n];rest=Math.max(rest,Math.abs(d));zicht[n]+=d*a;}
  const z=zicht,b=gekozen?0:draaiKamer,h=gekozen?.05:.1;camera.aspect=z.vw/z.vh;camera.position.set(z.x+Math.sin(b)*z.d,z.y+h*z.d,z.z+Math.cos(b)*z.d);camera.lookAt(z.x,z.y,z.z);camera.setViewOffset(z.vw,z.vh,-z.vx,-z.vy,innerWidth,innerHeight);
  return rest>.004;
 }
 function maat(){R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?2:1.75));R.setSize(innerWidth,innerHeight,false);vuil=true;zicht=null;}

 let vorige=0,beurt=0,traag=0;
 function lus(nu){
  if(!leeft)return;raf=requestAnimationFrame(lus);if(document.hidden)return;const druktijd=vuil||sleep||[...figuren.values()].some(f=>f.groei<1)||traag>0;if(!druktijd&&nu-vorige<31)return;
  const dt=Math.min(.05,(nu-vorige)/1000);vorige=nu;const t=nu/1000;traag=Math.max(0,traag-dt);let beweegt=false;
  for(const [id,f] of figuren){
   const zelf=id===gekozen,wx=f.px,wz=zelf?1.7:f.pz,a=1-Math.exp(-dt*7);f.x+=(wx-f.x)*a;f.z+=(wz-f.z)*a;f.draai+=(f.wil-f.draai)*(1-Math.exp(-dt*10));if(Math.abs(wx-f.x)+Math.abs(wz-f.z)+Math.abs(f.wil-f.draai)>.01)beweegt=true;
   if(f.groei<1)f.groei=Math.min(1,f.groei+dt*2.1);const g=f.groei,s=g>=1?1:Math.max(.001,1+2.4*(g-1)**3+1.4*(g-1)**2);
   f.g.position.set(f.x,0,f.z);f.g.scale.setScalar(s);f.pop.root.rotation.y=f.draai+(gekozen?0:-f.x*.045);
   f.g.visible=!gekozen||zelf||(tab!=='haar'&&tab!=='gezicht'&&Math.abs(f.px-figuren.get(gekozen).px)>.45);f.pop.animate(t+f.ronde,dt,0,rustig);
  }
  if(richt(dt)||beweegt)traag=.12;vuil=false;if(kerst)HouseKit.knipper(rustig?0:nu);R.render(scene,camera);if(++beurt%2===0)volgendeMini();
 }

 /* ---------- kleine plaatjes ---------- */
 const wacht=[],vul=(c,af)=>c.getContext('2d').drawImage(af,0,0);
 const kijker='IntersectionObserver' in window?new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){kijker.unobserve(e.target);wacht.push(e.target);}},{rootMargin:'120px'}):null;
 function plaatje(lid,stand='heel',hoog=false){
  const c=el('canvas',{width:hoog?150:160,height:hoog?200:160,'aria-hidden':'true'}),af=Familie.bekend(lid,stand,hoog);c.wat=[kopie(lid),stand,hoog];
  if(af)vul(c,af);else kijker?kijker.observe(c):wacht.push(c);return c;
 }
 function volgendeMini(){let c;while((c=wacht.shift())&&!c.isConnected);if(c)try{vul(c,Familie.portret(...c.wat));}catch(e){console.error(e);}}

 /* ---------- onderste rij ---------- */
 function hint(t,ms=3600){const h=$('#gz-hint');h.textContent=t;h.classList.remove('weg');clearTimeout(hint.t);hint.t=setTimeout(()=>h.classList.add('weg'),ms);}
 function ledenrij(naarEind=false){
  const n=$('#gz-leden'),alleen=staat.leden.length===1;n.replaceChildren(...staat.leden.map(l=>el('button',{type:'button',className:'gz-lid','aria-label':l.name+(l.rol==='ster'?' bekijken':' veranderen'),klik:()=>kies(l.id)},plaatje(l,'hoofd'),el('span',{tekst:l.name}))),staat.leden.length<=MAX?el('button',{type:'button',className:'gz-lid',id:'gz-erbij',klik:kiesNieuw},el('b',{tekst:'+','aria-hidden':'true'}),el('span',{tekst:'Erbij'})):'');
  const s=$('#gz-start');s.hidden=!alleen;if(alleen)s.replaceChildren(el('button',{type:'button',className:'gz-kn hoofd',klik:kiesNieuw},el('i',{tekst:'＋'}),'Gezinslid erbij'),el('button',{type:'button',className:'gz-kn',klik:voorbeeld},el('i',{tekst:'👨‍👩‍👧‍👦'}),'Voorbeeldgezin'));
  $('#gz-foto').disabled=alleen;
  $('#gz-wandel').hidden=alleen||!cb.wandelen;
  $('#gz-wandel').onclick=cb.wandelen;
  // Op een telefoon kan het nieuwe gezichtje achter de vaste plusknop vallen.
  if(naarEind)n.scrollLeft=n.scrollWidth;
 }
 const harten=id=>{if(rustig)return;const f=figuren.get(id),p=new T.Vector3(f.px,f.maat.top*.9,f.pz).project(camera),x=(p.x+1)/2*innerWidth,y=(1-p.y)/2*innerHeight;for(let i=0;i<5;i++){const h=el('span',{className:'gz-hart',tekst:['💛','💜','⭐','💗','✨'][i]});h.style.cssText=`left:${x}px;top:${y}px;--x:${(i-2)*34}px;animation-delay:${i*.07}s`;root.append(h);setTimeout(()=>h.remove(),1900);}};
 function voegtoe(l,stil){$('#gz-hint').classList.add('weg');staat.leden.push(l);const f=erbij(l);opstelling();f.x=f.px;f.z=f.pz;bewaar();if(!stil){ledenrij(true);Sound.play('tada');}later(()=>{if(figuren.has(l.id)){f.pop.play(performance.now()/1000+f.ronde);harten(l.id);}},rustig?0:520);return f;}
 function voorbeeld(){
  const rollen=['papa','mama','broer','zus'];
  $('#gz-start').hidden=true;$('#gz-erbij').disabled=true;
  rollen.forEach((r,i)=>later(()=>{
   voegtoe(nieuwLid(r),true);Sound.play('pop');
   if(i===rollen.length-1){ledenrij(true);hint('Tik op iemand om kapsel, gezicht en kleding te kiezen');}
  },i*(rustig?0:330)));
 }
 function kiesNieuw(){
  Sound.play('klik');const d=$('#gz-kies'),al=staat.leden.filter(l=>l.rol==='ster').map(l=>l.speler),kaart=(l,naam,doe)=>el('button',{type:'button',className:'gz-tegel hoog',klik:()=>{d.close();doe();}},plaatje(l,'heel',true),el('span',{tekst:naam}));
  d.replaceChildren(el('header',{},el('h2',{id:'gz-kies-titel',tekst:'Wie komt erbij?'}),el('button',{type:'button',className:'gz-kn','aria-label':'Sluiten',tekst:'✕',klik:()=>d.close()})),el('div',{className:'gz-kaarten'},...Object.entries(ROLLEN).map(([rol,r])=>{const l=nieuwLid(rol);return kaart({...l,name:''},r.kaart,()=>{voegtoe(l);hint(`Tik op ${l.name} om alles te veranderen`);});}),...anderen.filter(p=>!al.includes(p.id)).map(p=>{const l=spelerLid(p);return kaart(l,p.name,()=>voegtoe(l));})));d.showModal();
 }

 /* ---------- paneel ---------- */
 const lid=()=>staat.leden.find(l=>l.id===gekozen),TABS=[['wie','👤','Wie'],['haar','💇','Haar'],['gezicht','🙂','Gezicht'],['kleding','👕','Kleding']];
 function kies(id,naar){const was=gekozen;if(was&&figuren.has(was))figuren.get(was).wil=0;gekozen=id;if(naar)tab=naar;else if(!was)tab=lid().rol==='ster'?'wie':'kleding';const f=figuren.get(id);f.wil=Math.round(f.draai/(2*Math.PI))*2*Math.PI;$('#gz-paneel').hidden=false;root.classList.add('bezig');$('#gz-onder').hidden=true;$('#gz-foto').hidden=$('#gz-opnieuw').hidden=true;$('#gz-hint').classList.add('weg');alles=false;meer=null;Sound.play('klik');paneel();f.pop.play(performance.now()/1000+f.ronde);vuil=true;}
 function sluit(){if(!gekozen)return;const f=figuren.get(gekozen);if(f)f.wil=0;gekozen=null;draaiKamer=0;$('#gz-paneel').hidden=true;root.classList.remove('bezig');$('#gz-onder').hidden=false;$('#gz-foto').hidden=$('#gz-opnieuw').hidden=false;opstelling();ledenrij();bewaar();vuil=true;}
 function verander(doe,{heel=true}={}){const l=lid();doe(l);teken(l);opstelling();bewaar();if(heel){const s=$('.gz-in').scrollTop,rijen=alle('.gz-chips,.gz-kleuren').map(r=>r.scrollLeft);paneel();$('.gz-in').scrollTop=s;alle('.gz-chips,.gz-kleuren').forEach((r,i)=>{r.scrollLeft=rijen[i]||0;});}}
 const knop=(tekst,aan,klik,extra={})=>druk(el('button',{type:'button',tekst,klik:()=>{Sound.play('pop');klik();},...extra}),aan);
 const chips=(lijst,nu,zet,wikkel)=>el('div',{className:'gz-chips'+(wikkel?' wikkel':'')},...lijst.map(([id,n])=>knop(n,id===nu,()=>verander(l=>zet(l,id)))));
 const kleuren=(lijst,nu,zet,wat)=>el('div',{className:'gz-kleuren'},...lijst.map(({id,c,name})=>{const b=knop('',id===nu,()=>verander(l=>zet(l,id)),{'aria-label':wat+' '+(name||id),title:name||null});b.style.background=c==='rainbow'?'conic-gradient(#ff7b7b,#ffd35c,#7fd87f,#6db4ff,#b48bff,#ff7b7b)':c;return b;}));
 const kop=t=>el('h3',{tekst:t}),tegel=(canvas,naam,aan,klik,cls='')=>druk(el('button',{type:'button',className:'gz-tegel '+cls,klik:()=>{Sound.play('pop');klik();}},canvas,el('span',{tekst:naam})),aan);
 const zonder=(o,...k)=>{const q={...o};for(const x of k)delete q[x];return q;};
 let alles=false,meer=null;

 function paneel(){
  const l=lid(),p=$('#gz-paneel'),i=staat.leden.indexOf(l),ga=d=>()=>kies(staat.leden[(i+d+staat.leden.length)%staat.leden.length].id,tab),een=staat.leden.length<2,speler=l.rol==='ster';
  const h2=el('h2',{tekst:l.name}),inhoud=el('div',{className:'gz-in',role:'tabpanel',tabIndex:-1});
  p.replaceChildren(el('div',{className:'gz-kop'},een?null:el('button',{type:'button',className:'gz-kn','aria-label':'Vorige',tekst:'◀',klik:ga(-1)}),h2,een?null:el('button',{type:'button',className:'gz-kn','aria-label':'Volgende',tekst:'▶',klik:ga(1)}),el('button',{type:'button',className:'gz-kn hoofd',id:'gz-klaar',tekst:'Klaar',klik:()=>{Sound.play('ding');sluit();}})),
   speler?'':el('div',{className:'gz-tabs',role:'tablist'},...TABS.map(([id,e,n])=>el('button',{type:'button',role:'tab','aria-selected':String(tab===id),klik:()=>{Sound.play('klik');tab=id;meer=null;alles=false;paneel();}},el('i',{tekst:e,'aria-hidden':'true'}),n))),inhoud);
  if(speler){inhoud.append(el('p',{tekst:l===staat.leden[0]?'Dit ben jij! Je kleding en kapsel kies je in de paskamer. Hier sta je altijd zoals je er nu uitziet.':l.name+' speelt zelf ook mee in het spel en kiest kleding en kapsel in de paskamer.'}));if(l!==staat.leden[0])inhoud.append(weg(l));return;}
  ({wie:tabWie,haar:tabHaar,gezicht:tabGezicht,kleding:tabKleding})[tab](inhoud,l,h2);
 }
 function weg(l){let zeker=false;const b=el('button',{type:'button',className:'gz-kn rood',tekst:`${l.name} uit het gezin halen`,klik:()=>{if(!zeker){zeker=true;b.textContent='Zeker weten? Tik nog een keer';b.classList.add('zeker');later(()=>{zeker=false;if(b.isConnected){b.textContent=`${l.name} uit het gezin halen`;b.classList.remove('zeker');}},3500);return;}Sound.play('pop');const id=l.id;sluit();staat.leden=staat.leden.filter(x=>x.id!==id);eraf(id);opstelling();ledenrij();bewaar();}});return b;}
 const NAMEN={papa:['Papa','Pappie','Pap','Stiefpapa'],mama:['Mama','Mammie','Mam','Stiefmama'],broer:['Broertje','Grote broer'],zus:['Zusje','Grote zus'],baby:['Baby','Broertje','Zusje'],opa:['Opa'],oma:['Oma']};
 function tabWie(b,l,h2){
  const veld=el('input',{type:'text',value:l.name,maxLength:NAAM,'aria-label':'Naam',autocomplete:'off'});veld.oninput=()=>{l.name=veld.value.trim()||ROLLEN[l.rol].naam;h2.textContent=l.name;for(const c of b.querySelector('.gz-chips')?.children||[])if(NAMEN[l.rol].includes(c.textContent))druk(c,c.textContent===l.name);bewaar();};veld.onkeydown=e=>{if(e.key==='Enter')veld.blur();};
  b.append(kop('Naam'),el('div',{className:'gz-veld'},veld));if(NAMEN[l.rol].length>1)b.append(chips(NAMEN[l.rol].map(n=>[n,n]),l.name,(q,n)=>{q.name=n;}));
  if(!OUD.includes(l.rol))b.append(kop('Hoe oud?'),chips(Familie.LEEFTIJDEN,l.leeftijd,(q,v)=>{const was=q.leeftijd;q.leeftijd=v;if(v!=='tiener')q.baard='geen';if((was==='baby')!==(v==='baby'))q.outfit=setje(soort(q));},true));
  const schuif=(naam,a,z,nu,zet)=>{const i=el('input',{type:'range',min:0,max:100,value:nu,'aria-label':naam});let wacht;i.oninput=()=>{clearTimeout(wacht);wacht=setTimeout(()=>verander(q=>zet(q,+i.value),{heel:false}),60);};return [kop(naam),el('label',{className:'gz-schuif'},el('span',{tekst:a}),i,el('span',{tekst:z}))];};
  b.append(...schuif('Lengte','Klein','Groot',l.lengte??50,(q,v)=>{q.lengte=v;}),...schuif('Figuur','Slank','Stevig',l.look.build??40,(q,v)=>{q.look.build=v;}),weg(l));
 }
 const haarkleuren=()=>[...NATUUR.map(id=>HAIR_COLORS.find(h=>h.id===id)),...HAIR_COLORS.filter(h=>!NATUUR.includes(h.id))];
 const LANG='hair_bob hair_bob_pony hair_lang hair_lang_pony hair_golvend hair_staart hair_zijstaart hair_knot hair_halfop hair_opgestoken hair_staartjes hair_vlechten hair_zijvlecht hair_kroonvlecht hair_spacebuns hair_krullen hair_afro hair_afro_puffs'.split(' ');
 function tabHaar(b,l){
  const eigen=l.look.hairParts,ontwerpen=HairParts.collection(P.look);
  const zonderHoed=q=>({...q,outfit:zonder(q.outfit,'hat')});
  const kaart=(keuze,naam,aan,cls='')=>{
   const voorbeeld=GezinsRegels.metKapsel(l,keuze);
   return tegel(plaatje(zonderHoed(voorbeeld),'haar'),naam,aan,()=>verander(q=>{
    q.kapsel=voorbeeld.kapsel;q.look=voorbeeld.look;
   }),cls);
  };
  const t=(id,n)=>kaart(id,n,!eigen&&l.kapsel===id);
  const uitKast=ids=>ids.filter(id=>ITEM_BY_ID[id]).map(id=>t(id,ITEM_BY_ID[id].name));
  const kort=[...Familie.KAPSELS.map(([id,n])=>t(id,n)),...uitKast(['hair_kort','hair_kort_krul'])],lang=uitKast(LANG);
  if(ontwerpen.length||eigen){
   const actief=ontwerpen.find(o=>o.id===l.look.activeHairId&&JSON.stringify(o.parts)===JSON.stringify(eigen));
   const kaarten=ontwerpen.map(o=>kaart({...o,color:o.color||P.look.hairColor},o.name,o===actief,'gz-kapsel'));
   if(eigen&&!actief)kaarten.unshift(kaart({parts:eigen,id:l.look.activeHairId},'Nu gedragen',true,'gz-kapsel'));
   b.append(kop('Mijn kapsels'),el('div',{className:'gz-rooster gz-kapsels'},...kaarten));
  }
  b.append(kop(eigen?'Basiskleur':'Haarkleur'),kleuren(haarkleuren(),l.look.hairColor,(q,v)=>{q.look.hairColor=v;},'Haarkleur'));
  const blokken=[[kop('Kort en stoer'),el('div',{className:'gz-rooster'},...kort)],[kop('Halflang, lang en opgestoken'),el('div',{className:'gz-rooster'},...lang)]];if(!l.man)blokken.reverse();b.append(...blokken.flat());
  if(!ontwerpen.length&&!eigen)b.append(kop('Mijn kapsels'),el('p',{tekst:'Kies in het dorp Menu → Zelf een kapsel maken. Je opgeslagen kapsels kun je hier aan je gezin geven.'}));
 }
 function tabGezicht(b,l){
  const S=id=>FaceFeatures.sections.find(s=>s.id===id);
  if(l.man&&['groot','tiener'].includes(l.leeftijd))b.append(kop('Baard of snor'),el('div',{className:'gz-rooster'},...Familie.BAARDEN.map(([id,n])=>tegel(plaatje({...l,baard:id},'hoofd'),n,(l.baard||'geen')===id,()=>verander(q=>{q.baard=id;})))));
  b.append(kop('Huid'),kleuren(SKINS,l.look.skin,(q,v)=>{q.look.skin=v;},'Huidskleur'),kop('Ogen'),kleuren(EYES,l.look.eyes,(q,v)=>{q.look.eyes=v;},'Oogkleur'));
  if(l.leeftijd==='baby')b.append(kop('Speen'),chips([[true,'Met speen'],[false,'Zonder']],l.speen!==false,(q,v)=>{q.speen=v;}));
  b.append(kop('Mond'),chips(S('mouth').options,l.look.mouth||'smile',(q,v)=>{q.look.mouth=v;}),kop('Wenkbrauwen'),chips(S('brows').options,l.look.brows||'soft',(q,v)=>{q.look.brows=v;}),kop('Neus'),chips(S('nose').options,l.look.nose||'button',(q,v)=>{q.look.nose=v;}),kop('Vorm van het hoofd'),chips(S('face').options,l.look.face||'ovaal',(q,v)=>{q.look.face=v;}));
  b.append(kop('Sproetjes'),chips([[false,'Geen'],[true,'Sproetjes']],!!l.outfit.mk_face,(q,v)=>{if(v)q.outfit.mk_face='mf_sproeten';else delete q.outfit.mk_face;}));
  b.append(el('button',{type:'button',className:'gz-kn',klik:()=>{Sound.play('ster');verander(q=>{q.look.skin=ster.look.skin;q.look.eyes=ster.look.eyes;q.look.hairColor=ster.look.hairColor;});}},el('i',{tekst:'💛'}),`Laat ${l.name} op ${ster.name} lijken`));
 }
 const DELEN=[['sets','Setjes'],['top','Shirts en truien'],['bottom','Broeken en rokken'],['dress','Pakjes en jurken'],['shoes','Schoenen'],['hat','Petten en hoeden'],['glasses','Brillen'],['apron','Schorten']],STAND={top:'boven',bottom:'onder',dress:'lijf',shoes:'voeten',hat:'haar',glasses:'hoofd',apron:'lijf'};
 const VERF=['#c8443c','#e0853f','#f2c14e','#5b9a6b','#2f9d94','#4a7fb8','#33415e','#7a5aa8','#e58aa8','#f6f1e8','#8c8f98','#2b2a33','#8a5a35'].map(c=>({id:c,c,name:c}));const VERFNAAM=['rood','oranje','geel','groen','turquoise','blauw','donkerblauw','paars','roze','wit','grijs','zwart','bruin'];VERF.forEach((v,i)=>{v.name=VERFNAAM[i];});
 function doeAan(q,slot,id){
  if(slot==='dress'){q.outfit=zonder(q.outfit,'top','bottom');q.outfit.dress=id;}
  else if(slot==='top'||slot==='bottom'){delete q.outfit.dress;q.outfit[slot]=id;const ander=slot==='top'?'bottom':'top';if(!q.outfit[ander])q.outfit[ander]=ander==='bottom'?'bot_jeans':q.man?'gz_streep_groen':'top_tshirt_wit';}
  else if(id)q.outfit[slot]=id;else delete q.outfit[slot];
 }
 function tabKleding(b,l){
  const deel=meer||'sets';b.append(el('div',{className:'gz-chips'},...DELEN.map(([id,n])=>knop(n,deel===id,()=>{meer=id;alles=false;const s=$('.gz-chips').scrollLeft;paneel();$('.gz-chips').scrollLeft=s;}))));
  if(deel==='sets'){
   const mk=l.outfit.mk_face,zelfde=o=>JSON.stringify(Object.entries(zonder(l.outfit,'mk_face')).sort())===JSON.stringify(Object.entries(o).sort()),t=s=>{const o={...s.outfit,...(mk?{mk_face:mk}:{})};return tegel(plaatje({...l,outfit:o},'heel',true),s.naam,zelfde(s.outfit),()=>{verander(q=>{q.outfit=kopie(o);});const f=figuren.get(l.id);f.pop.play(performance.now()/1000+f.ronde);},'hoog');},eigen=SETS.filter(s=>s.voor===soort(l));
   b.append(kop('Complete setjes'),el('div',{className:'gz-rooster'},...eigen.map(t)));if(alles)b.append(kop('Nog meer setjes'),el('div',{className:'gz-rooster'},...SETS.filter(s=>s.voor!==soort(l)).map(t)));else b.append(el('button',{type:'button',className:'gz-kn',tekst:'Nog meer setjes',klik:()=>{alles=true;const s=$('.gz-in').scrollTop;paneel();$('.gz-in').scrollTop=s;}}));return;
  }
  const nu=l.outfit[deel],nuId=nu&&(nu.id||nu),keus=KEUS[deel][l.man?'hij':'zij'].split(' '),eigen=P.customDesigns.filter(i=>i.cat===deel&&DressingDoll.supports(i)).map(i=>i.id),rest=alles?[...Object.keys(NIEUW).filter(id=>NIEUW[id].cat===deel),...ITEMS.filter(i=>i.cat===deel&&DressingDoll.supports(i)&&!i.custom).map(i=>i.id)].filter(id=>!keus.includes(id)):[],lijst=[...eigen,...keus,...rest].filter(id=>stuk(id));
  if(nu)b.append(kop('Kleur'),kleuren(VERF,nu.kleur||'',(q,v)=>{q.outfit[deel]={id:nuId,kleur:v};},'Kleur'));
  const los=['hat','glasses','apron'].includes(deel),t=id=>{const q=kopie(l);doeAan(q,deel,id);if(deel!=='apron')delete q.outfit.apron;if(deel!=='hat')delete q.outfit.hat;return tegel(plaatje(q,STAND[deel]),stuk(id).name,nuId===id,()=>verander(x=>doeAan(x,deel,id)));};
  b.append(kop(DELEN.find(d=>d[0]===deel)[1]),el('div',{className:'gz-rooster'},los||deel==='shoes'?tegel(el('span',{className:'geen',tekst:'🚫'}),deel==='shoes'?'Blote voeten':'Geen',!nu,()=>verander(q=>{delete q.outfit[deel];})):null,...lijst.map(t)));
  if(!alles&&deel!=='apron')b.append(el('button',{type:'button',className:'gz-kn',tekst:'Hele kledingkast laten zien',klik:()=>{alles=true;const s=$('.gz-in').scrollTop;paneel();$('.gz-in').scrollTop=s;}}));
 }

 /* ---------- gezinsfoto ---------- */
 async function foto(){
  const namen=staat.leden.map(l=>l.name),k=$('#gz-foto');k.disabled=true;hint('Lachen allemaal!',1100);const t=performance.now()/1000;let i=0;for(const f of figuren.values()){f.wil=0;f.draai=0;f.pop.play(t+f.ronde);if(i++%2)f.pop.play(t+f.ronde);}
  await new Promise(r=>setTimeout(r,rustig?150:900));if(!leeft)return;Sound.play('ding');$('#gz-flits').classList.remove('aan');void $('#gz-flits').offsetWidth;$('#gz-flits').classList.add('aan');
  const W=1280,H=900,pr=R.getPixelRatio(),oud={zicht:zicht&&{...zicht}},c2=new T.PerspectiveCamera(27,W/H,.1,90);let a=9,b=-9,top=3;for(const f of figuren.values()){a=Math.min(a,f.px-f.maat.zij);b=Math.max(b,f.px+f.maat.zij);top=Math.max(top,f.maat.top);}
  const tan=Math.tan(27*Math.PI/360),d=Math.max((top+.7)/2/tan,(b-a+.5)/2/tan/(W/H))+.7,y=top/2+.08;c2.position.set((a+b)/2,y+.09*d,d);c2.lookAt((a+b)/2,y,0);
  R.setPixelRatio(1);R.setSize(W,H,false);R.render(scene,c2);const c=el('canvas',{width:W+80,height:H+180}),g=c.getContext('2d');g.fillStyle='#fffdf9';g.fillRect(0,0,c.width,c.height);g.drawImage(R.domElement,40,40);R.setPixelRatio(pr);maat();zicht=oud.zicht;
  g.fillStyle='#30284b';g.textAlign='center';const lijst=namen.length>1?namen.slice(0,-1).join(', ')+' en '+namen.at(-1):namen[0];let m=54;do{g.font=`900 ${m}px "Trebuchet MS",sans-serif`;m-=2;}while(g.measureText(lijst).width>W-20&&m>24);g.fillText(lijst,c.width/2,H+110);g.font='700 26px "Trebuchet MS",sans-serif';g.fillStyle='#7d6d8c';g.fillText(new Date().toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'}),c.width/2,H+152);
  const kl=el('canvas',{width:480,height:360});kl.getContext('2d').drawImage(c,40+W/2-H*2/3,40,H*4/3,H,0,0,480,360);staat.foto=kl.toDataURL('image/jpeg',.82);kamer.toonFoto(staat.foto);bewaar();
  const bron=c.toDataURL('image/jpeg',.92),dl=$('#gz-fotokader');dl.replaceChildren(el('img',{src:bron,alt:'Gezinsfoto van '+lijst}),el('div',{},el('a',{className:'gz-kn hoofd',href:bron,download:'gezinsfoto.jpg'},el('i',{tekst:'⬇'}),'Bewaren'),el('button',{type:'button',className:'gz-kn',tekst:'Sluiten',klik:()=>dl.close()})));later(()=>{dl.showModal();k.disabled=false;},rustig?0:420);
 }
 luister($('#gz-fotokader'),'close',()=>hint('De foto hangt nu ook in je huis'));
 for(const d of alle('dialog'))luister(d,'click',e=>{if(e.target===d)d.close();});
 let zekerOpnieuw=0;function opnieuw(){if(performance.now()-zekerOpnieuw>4000){zekerOpnieuw=performance.now();hint('Tik nog een keer op ↺ om helemaal opnieuw te beginnen',4000);return;}zekerOpnieuw=0;for(const id of [...figuren.keys()])eraf(id);staat={leden:[ster],foto:null};kamer.toonFoto(null);erbij(ster);opstelling(true);ledenrij();bewaar();Sound.play('pop');}

 /* ---------- tikken en vegen ---------- */
 let sleep=null;const straal=new T.Raycaster(),doek=$('#gz-scene');
 function raak(e){const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2;straal.setFromCamera({x,y},camera);let beste=null;for(const [id,f] of figuren){if(!f.g.visible)continue;const doos=new T.Box3(new T.Vector3(f.x-f.maat.zij*.8,0,f.z-.4),new T.Vector3(f.x+f.maat.zij*.8,f.maat.top,f.z+.4)),p=straal.ray.intersectBox(doos,new T.Vector3());if(p){const d=p.distanceTo(straal.ray.origin);if(!beste||d<beste.d)beste={id,d};}}return beste?.id;}
 luister(doek,'pointerdown',e=>{if(!klaar)return;try{doek.setPointerCapture(e.pointerId);}catch(x){/* vinger al weg */}sleep={x:e.clientX,y:e.clientY,l:e.clientX,ver:0};});
 luister(doek,'pointermove',e=>{if(!sleep)return;const dx=e.clientX-sleep.l;sleep.l=e.clientX;sleep.ver+=Math.abs(dx);if(sleep.ver<7)return;if(gekozen)figuren.get(gekozen).wil+=dx*.011;else draaiKamer=klem(draaiKamer-dx*.0022,-.32,.32);vuil=true;});
 const los=e=>{if(!sleep)return;const tik=sleep.ver<7&&e.type==='pointerup';sleep=null;if(!tik)return;const id=raak(e);if(id===gekozen&&id){const f=figuren.get(id);f.pop.play(performance.now()/1000+f.ronde);}else if(id)kies(id,gekozen?tab:undefined);else if(gekozen)sluit();};
 luister(doek,'pointerup',los);luister(doek,'pointercancel',los);
 luister(window,'keydown',e=>{if(e.key==='Escape'&&gekozen&&!$('dialog[open]'))sluit();});
 luister(window,'resize',()=>{if(klaar)maat();});$('#gz-foto').onclick=foto;$('#gz-opnieuw').onclick=opnieuw;$('#gz-terug').onclick=()=>{Sound.play('klik');cb.exit();};
 const g=$('#gz-geluid'),geluid=()=>{g.textContent=Sound.isOn()?'🔊':'🔇';g.setAttribute('aria-label',Sound.isOn()?'Geluid uit':'Geluid aan');};geluid();g.onclick=()=>{Sound.toggle();geluid();};

 let n=0;(function begin(){if(!leeft)return;if(!Avatar.isReady()){if(++n>200)$('#gz-laden').textContent='De poppetjes laden niet. Ga terug en probeer het nog eens.';else setTimeout(begin,60);return;}
  staat.leden.forEach(l=>erbij(l,true));kamer.toonFoto(staat.foto);opstelling(true);ledenrij();maat();bewaar();klaar=true;raf=requestAnimationFrame(lus);$('#gz-laden').classList.add('weg');hint(staat.leden.length===1?'Wie horen er bij jouw gezin?':'Tik op iemand om kapsel, gezicht en kleding te kiezen',5000);})();
 function stop(){leeft=false;cancelAnimationFrame(raf);clearTimeout(hint.t);stopper.abort();kijker?.disconnect();for(const d of alle('dialog[open]'))d.close();if(klaar)bewaar();for(const id of [...figuren.keys()])eraf(id);kamer.dispose();R.renderLists.dispose();R.domElement.remove();root.innerHTML='';}
 return {stop,debug:()=>({ready:klaar,staat:()=>staat,figuren,kies,sluit,voegtoe,nieuwLid,geheugen:()=>[R.info.memory.geometries,R.info.memory.textures]})};
 }
 return {show,hide,debug:()=>scherm?.debug()||{ready:false}};
})();
