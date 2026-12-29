/* Gedeelde schermdelen van het eigen huis en het Kerstboomhuis: knoppen, hint, muziekdoos, weer en confetti. */
const HouseUI=(()=>{
 const rustig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const kopie=o=>JSON.parse(JSON.stringify(o));
 // Huiskleren om in te spelen; de echte outfit van de speler verandert nooit.
 const HUISKLEREN={kerst:[{dress:'dr_kerst',shoes:'sh_elf',hat:'hat_kerstmuts'},{top:'top_kersttrui',bottom:'bot_jeans',shoes:'sh_elf',hat:'hat_kerstmuts'},{top:'top_kersttrui',bottom:'bot_kerstrok',shoes:'sh_sneakers',neck:'nk_kerstsjaal'},{dress:'dr_onesie_eenhoorn',shoes:'sh_sneakers'}],
  gewoon:[{top:'top_pyjama_maan',bottom:'bot_pyjama',shoes:'sh_konijn'},{dress:'dr_onesie_konijn',shoes:'sh_konijn'},{dress:'dr_onesie_eenhoorn',shoes:'sh_sneakers'},{dress:'dr_onesie_dino',shoes:'sh_sneakers'},{top:'top_trainings_roze',bottom:'bot_jogging_grijs',shoes:'sh_sneakers_roze'}]};
 function bewoner(p){const q={id:p.id,name:p.name,look:kopie(p.look),outfit:kopie(p.outfit),customDesigns:p.customDesigns||[]};q.eigen=kopie(q.outfit);q.kl=0;return q;}
 /* Een gezinslid loopt mee met een eigen lijf, kapsel en kledingkast (zie Familie). Dat heet hier lijf; P.gezin is het bewaarde gezin van een speler. */
 function lid(l){const {id,rol,name,look,outfit,...lijf}=kopie(l);return {id,name,look,outfit,lijf,eigen:kopie(outfit),kl:0,customDesigns:[]};}
 function omkleden(q,sfeer){if(q.lijf){const l=GezinsKast.huiskleren(q.lijf,sfeer==='kerst');q.kl=(q.kl+1)%(l.length+1);q.outfit=kopie(q.kl?l[q.kl-1]:q.eigen);return q.kl;}
  const l=HUISKLEREN[sfeer==='kerst'?'kerst':'gewoon'];q.kl=(q.kl+1)%(l.length+1);
  if(!q.kl)q.outfit=kopie(q.eigen);else{q.outfit={hair:q.eigen.hair,...(q.eigen.pet?{pet:q.eigen.pet}:{}),...l[q.kl-1]};for(const [k,id] of Object.entries(q.outfit))if(!ITEM_BY_ID[id])delete q.outfit[k];}return q.kl;}

 /* --- speeldoos: twee rechtenvrije wijsjes --- */
 let ac,klok=null,wijs='gewoon';
 function noot(f,at=0,dur=.5,vol=.09){if(!Sound.isOn())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  for(const [m,v] of [[1,1],[2,.35],[4,.1]]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.03);}}catch(e){/* zonder geluid */}}
 const N={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99,A:880},lees=s=>s.split(' ').map(q=>[N[q[0]],+q.slice(1)]);
 const LIEDJES={kerst:lees('E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'),
  gewoon:lees('C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C2 G1 G1 F1 F1 E1 E1 D2 G1 G1 F1 F1 E1 E1 D2 C1 C1 G1 G1 A1 A1 G2 F1 F1 E1 E1 D1 D1 C2')};
 function speel(aan,lied=wijs){clearTimeout(klok);klok=null;if(!aan)return;wijs=lied;let i=0;const l=LIEDJES[wijs];(function stap(){const [f,d]=l[i];if(!document.hidden){noot(f,0,.25+d*.35);if(i%2===0)noot(f/2,0,.4,.03);i=(i+1)%l.length;}klok=setTimeout(stap,d*310+(i===0?1500:0));})();}
 const speelt=()=>!!klok;

 /* --- één gedeelde renderer, zodat heen en weer lopen geen grafisch geheugen kost --- */
 function renderer(){const re=Render3D.open();re.shadowMap.enabled=true;re.shadowMap.type=THREE.PCFSoftShadowMap;re.setPixelRatio(Math.min(devicePixelRatio,1.75));return re;}

 /* --- een scherm openen; alles wat hier begint stopt weer bij sluit() --- */
 function open(root,{label,terug,laden}){
  root.className='thuis';root.innerHTML=`<div class="th-scene" aria-label="${label}"></div><canvas class="th-weer" aria-hidden="true"></canvas><header class="th-top"><button class="kn th-terug" type="button" aria-label="Terug naar het dorp">←<span>Dorp</span></button><h1 class="th-titel"></h1><span class="th-balk th-wie"></span><button class="kn th-extra" type="button" hidden></button><button class="kn th-geluid" type="button"></button></header><p class="th-hint weg" role="status"></p><footer class="th-onder"><div class="th-lade" hidden></div><nav class="th-balk th-nav" aria-label="Kies wat je wilt doen"></nav></footer><div class="th-laden">${laden}</div>`;
  const $=s=>root.querySelector(s),stop=new AbortController(),sig=stop.signal,luister=(el,soort,f)=>el.addEventListener(soort,f,{signal:sig}),host=$('.th-scene');let r;
  try{r=renderer();}catch(e){console.warn('3D-huis',e);Render3D.melding(host);$('.th-laden').classList.add('weg');$('.th-terug').onclick=terug;return null;}
  host.append(r.domElement);
  let raf=0,ht,leeft=true,weer=null,vlokken=[];const vonken=[],laag=$('.th-weer'),lg=laag.getContext('2d');
  const hint=(t,ms=3800)=>{if(!leeft)return;const h=$('.th-hint');h.textContent=t;h.classList.remove('weg');clearTimeout(ht);if(ms)ht=setTimeout(()=>h.classList.add('weg'),ms);};
  const knop=(t,f,k='')=>{const b=document.createElement('button');b.type='button';b.className='kn '+k;b.innerHTML=t;b.onclick=f;return b;};
  const staal=(c,aan,naam,f)=>{const b=document.createElement('button');b.type='button';b.className='th-staal'+(aan?' aan':'');b.style.background=c;b.setAttribute('aria-label',naam);b.setAttribute('aria-pressed',String(!!aan));b.onclick=f;return b;};
  const gezicht=p=>Avatar.render(p.look,p.outfit,{head:true});
  function feest(x,y,n=36,kleuren=['#f6c65b','#d8434f','#4d9d6b','#fff','#8fb7ea']){if(rustig())n=Math.min(n,8);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=2+Math.random()*6;vonken.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,c:kleuren[i%kleuren.length],r:3+Math.random()*4,s:Math.random()*6});}}
  const WEER={kerst:[60,['rgba(255,255,255,.8)'],1],lente:[22,['#f6c4d6','#fbe0ea'],1.6],herfst:[20,['#d0742f','#b5512e','#e0a94a'],2],feest:[26,['#e2607a','#f0b93f','#7f8fd8','#5aa9a0'],1.7]};
  function zetWeer(k){weer=WEER[k]||null;vlokken=weer&&!rustig()?Array.from({length:weer[0]},(_,i)=>({x:Math.random(),y:Math.random(),r:(1+Math.random()*2.2)*weer[2],s:.05+Math.random()*.09,f:Math.random()*6,c:weer[1][i%weer[1].length]})):[];}
  const maat=()=>{laag.width=innerWidth;laag.height=innerHeight;};maat();luister(window,'resize',maat);
  function teken(now,dt){lg.clearRect(0,0,laag.width,laag.height);const rond=weer===WEER.kerst;
   for(const p of vlokken){p.y+=p.s*dt;if(p.y>1.03){p.y=-.03;p.x=Math.random();}lg.fillStyle=p.c;lg.beginPath();const x=p.x*laag.width+Math.sin(now/1400+p.f)*(rond?12:26),y=p.y*laag.height;if(rond)lg.arc(x,y,p.r,0,7);else lg.ellipse(x,y,p.r*1.5,p.r*(.35+.5*Math.abs(Math.sin(now/600+p.f))),p.f+now/1500,0,7);lg.fill();}
   const k=dt*60;for(let i=vonken.length;i--;){const p=vonken[i];p.x+=p.vx*k;p.y+=p.vy*k;p.vy+=.22*k;p.l-=.016*k;if(p.l<=0){vonken.splice(i,1);continue;}lg.globalAlpha=Math.min(1,p.l*2);lg.fillStyle=p.c;lg.save();lg.translate(p.x,p.y);lg.rotate(p.s+p.l*8);lg.fillRect(-p.r,-p.r/2,p.r*2,p.r);lg.restore();}lg.globalAlpha=1;}
  function lus(f){let last=performance.now();const t=now=>{if(!leeft)return;raf=requestAnimationFrame(t);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(document.hidden)return;f(now,dt);teken(now,dt);};raf=requestAnimationFrame(t);}
  function klaar(f){let n=0;(function kijk(){if(!leeft)return;if(Avatar.isReady()){f();$('.th-laden').classList.add('weg');}else if(++n>200)$('.th-laden').textContent='Het poppetje laadt niet. Ga terug en probeer het nog eens.';else setTimeout(kijk,60);})();}
  $('.th-terug').onclick=()=>{Sound.play('klik');terug();};
  const g=$('.th-geluid'),zet=()=>{g.textContent=Sound.isOn()?'🔊':'🔇';g.setAttribute('aria-label',Sound.isOn()?'Geluid uit':'Geluid aan');};zet();g.onclick=()=>{Sound.toggle();zet();};
  function sluit(scene){leeft=false;cancelAnimationFrame(raf);clearTimeout(ht);stop.abort();speel(false);
   scene?.traverse(o=>{if(o.userData.eigen)o.geometry.dispose();if(o.isLight)o.shadow?.dispose?.();});HouseKit.snoeren.forEach(s=>s.lampen.forEach(l=>l.dispose()));HouseKit.snoeren.length=0;Render3D.sluit(r);root.innerHTML='';}
  return {$,host,re:r,luister,hint,knop,staal,gezicht,feest,zetWeer,lus,klaar,sluit,rustig:rustig(),leeft:()=>leeft};
 }
 return {renderer,open,bewoner,lid,omkleden,noot,N,speel,speelt};
})();
