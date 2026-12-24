/* Eigen huis, POC-basis: spelers, opslag, muziek, sneeuw. Leest de echte spelersopslag maar schrijft er nooit in. */
const Poc=(()=>{
 const $=s=>document.querySelector(s),rustig=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const kerstOutfits=[
  {dress:'dr_kerst',shoes:'sh_elf',hat:'hat_kerstmuts'},
  {top:'top_kersttrui',bottom:'bot_jeans',shoes:'sh_elf',hat:'hat_kerstmuts'},
  {top:'top_kersttrui',bottom:'bot_kerstrok',shoes:'sh_sneakers',neck:'nk_kerstsjaal'},
  {dress:'dr_onesie_eenhoorn',shoes:'sh_sneakers'},
  {dress:'dr_prinses',shoes:'sh_elf'}];
 const demo=[
  {name:'Ster',look:{skin:'s2',eyes:'e2',hairColor:'blond',build:35},outfit:{hair:'hair_staartjes',...kerstOutfits[0]}},
  {name:'Luna',look:{skin:'s2',eyes:'e3',hairColor:'bruin',build:40},outfit:{hair:'hair_golvend',...kerstOutfits[1]}}];
 const papa={name:'Papa',look:{skin:'s2',eyes:'e1',hairColor:'donker',build:75},outfit:{hair:'hair_kort',top:'top_kersttrui',bottom:'bot_jeans',shoes:'sh_sneakers',hat:'hat_kerstmuts'}};
 const kopie=o=>JSON.parse(JSON.stringify(o));
 const schoon=p=>{for(const [k,id] of Object.entries(p.outfit))if(!ITEM_BY_ID[id])delete p.outfit[k];return p;};
 function spelers(){
  let echt=[];
  try{const db=JSON.parse(localStorage.getItem('catwalk-sterren-v1'));
   echt=(db?.profiles||[]).filter(p=>p.look&&p.outfit).slice(0,4).map(p=>{const q=kopie({name:p.name||'Speler',look:p.look,outfit:p.outfit,customDesigns:p.customDesigns||[]});q.customDesigns.forEach(ClothingDesigns.register);return q;});
  }catch(e){/* geen opslag: demopoppetjes */}
  const uit=echt.length?echt:kopie(demo);if(uit.length===1)uit.push(kopie(demo[1]));return uit.map(schoon);
 }
 function kerstkleding(p,n){const hair=p.outfit.hair,pet=p.outfit.pet;p.outfit={hair,...(pet?{pet}:{}),...kerstOutfits[n%kerstOutfits.length]};return schoon(p);}
 function klaar(cb){let n=0;const t=setInterval(()=>{if(Avatar.isReady()){clearInterval(t);cb();$('.laden')?.classList.add('weg');}else if(++n>200){clearInterval(t);$('.laden').textContent='Het poppetje laadt niet. Herlaad de pagina.';}},60);}
 const bewaar=(k,v)=>{try{localStorage.setItem('catwalk-poc-huis-'+k,JSON.stringify(v));}catch(e){/* zonder opslag blijft spelen mogelijk */}};
 const haal=k=>{try{return JSON.parse(localStorage.getItem('catwalk-poc-huis-'+k));}catch(e){return null;}};
 let ht;function hint(t,ms=3800){const h=$('.hint');h.textContent=t;h.classList.remove('weg');clearTimeout(ht);if(ms)ht=setTimeout(()=>h.classList.add('weg'),ms);}

 // Zachte speeldoos. Jingle Bells (1857) is rechtenvrij.
 let ac,muziek=null;
 function noot(f,at=0,dur=.5,vol=.09){if(!Sound.isOn())return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  for(const [m,v] of [[1,1],[2,.35],[4,.1]]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.03);}}catch(e){/* zonder geluid */}}
 const N={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99};
 const lied='E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ').map(s=>[N[s[0]],+s.slice(1)]);
 function speel(aan){clearTimeout(muziek);muziek=null;if(!aan)return;let i=0;(function stap(){const [f,l]=lied[i];noot(f,0,.25+l*.35);if(i%2===0)noot(f/2,0,.4,.03);i=(i+1)%lied.length;muziek=setTimeout(stap,l*310+(i===0?1500:0));})();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&muziek){speel(false);muziek='pauze';}else if(!document.hidden&&muziek==='pauze')speel(true);});
 const speelt=()=>!!muziek;

 function gezicht(p){return Avatar.render(p.look,p.outfit,{head:true});}
 // Confetti en vonken als losse 2D-laag boven elk spel.
 const vonken=[];let laag,lg;
 function feest(x,y,n=36,kleuren=['#f6c65b','#d8434f','#4d9d6b','#fff','#8fb7ea']){if(rustig)n=Math.min(n,8);for(let i=0;i<n;i++){const a=Math.random()*6.28,v=2+Math.random()*6;vonken.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,l:1,c:kleuren[i%kleuren.length],r:3+Math.random()*4,s:Math.random()*6});}}
 function sneeuw(aantal=70){laag=document.createElement('canvas');laag.id='sneeuw';document.body.append(laag);lg=laag.getContext('2d');const v=[];
  const maat=()=>{laag.width=innerWidth;laag.height=innerHeight;};maat();addEventListener('resize',maat);
  for(let i=0;i<(rustig?0:aantal);i++)v.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.4,s:.0006+Math.random()*.0012,f:Math.random()*6});
  (function t(now){requestAnimationFrame(t);if(document.hidden)return;lg.clearRect(0,0,laag.width,laag.height);lg.fillStyle='rgba(255,255,255,.75)';
   for(const p of v){p.y+=p.s;if(p.y>1.02){p.y=-.02;p.x=Math.random();}lg.beginPath();lg.arc(p.x*laag.width+Math.sin(now/1400+p.f)*12,p.y*laag.height,p.r,0,7);lg.fill();}
   for(let i=vonken.length;i--;){const p=vonken[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.22;p.l-=.016;if(p.l<=0){vonken.splice(i,1);continue;}lg.globalAlpha=Math.min(1,p.l*2);lg.fillStyle=p.c;lg.save();lg.translate(p.x,p.y);lg.rotate(p.s+p.l*8);lg.fillRect(-p.r,-p.r/2,p.r*2,p.r);lg.restore();}lg.globalAlpha=1;
  })(0);}
 function geluidknop(b){const zet=()=>{b.textContent=Sound.isOn()?'🔊':'🔇';b.setAttribute('aria-label',Sound.isOn()?'Geluid uit':'Geluid aan');};zet();b.onclick=()=>{Sound.toggle();zet();};}
 return {$,rustig,spelers,papa:()=>kopie(papa),kerstkleding,klaar,bewaar,haal,hint,noot,N,lied,speel,speelt,gezicht,feest,sneeuw,geluidknop};
})();
