/* Skispullen in 3D: helmen, details op ski-jas, skibroek en skipak, skischoenen en ski's met stokken.
   De modellen haken in op DressingDoll, DressingCoat en DressingProps; ClothingDesigns zegt welke er zijn.
   ski() en pole() maken ook de losse ski's en stokken op de piste (ski-3d.js). */
const DressingSki=(()=>{
 const K=DressingKit,{T,sin,cos,sqrt,PI,pow,TAU,sides,mix,clamp,tint,mat,glass,group,oval,surface,profile,cord,strand,rod,ring,box,star,heart,cloth,plain,colour}=K;
 const spread=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1||1),i)),metal=()=>mat('#dfe4ee',.25,.5),dark=()=>mat('#3a3548',.6);

 /* ---------- helmen ---------- */
 const RX=.735,RY=.8,RZ=.725,CY=.03,CZ=-.05;
 // De schaal loopt achter en opzij lager door dan bij je voorhoofd.
 const rim=a=>mix(.3,-.2,clamp((1-cos(a))/1.15)**.8);
 const shell=(a,v,k=1)=>{const y=mix(CY+RY-.001,rim(a),v**1.35),q=sqrt(Math.max(.0001,1-((y-CY)/RY)**2));return [RX*q*k*sin(a),CY+(y-CY)*k,RZ*q*k*cos(a)+CZ];};
 const HELMETS=['skihelm','visorhelm','cathelm','mohawkhelm'];
 function helmet(g,it){
  const base=colour(it),two=colour(it,1,'#fff1c9'),main=Object.assign(cloth(it,3,1.4),{roughness:.2}),trim=mat(two,.35),soft=mat(tint(two,-.08),.95),shade=mat(tint(base,-.35),.4);
  surface(g,main,72,26,(u,v)=>shell((u-.5)*TAU,v)).name='helmet-shell';
  cord(g,soft,spread(49,t=>{const p=shell(t*TAU,1,.995);return p;}).slice(0,-1),.034,true);
  // Luchtgaten en een streep over het midden.
  for(const s of sides)for(let i=0;i<3;i++){const a=.38+i*.52,p=shell(s*a,.5+.05*i,1.004),o=oval(g,shade,...p,.03,.075,.03);o.rotation.set(-.5*cos(a),s*a,s*.35);}
  if(it.shape!=='mohawkhelm')for(const s of sides)surface(g,trim,6,30,(u,v)=>{const x=s*(.085+.055*u),y=1-v*2,q=y>0?0:PI,t=Math.abs(y)*.93,p=shell(q,t,1.008);return [x,p[1]-.004,p[2]*sqrt(Math.max(.05,1-(x/RX)**2))];},false);
  // Zachte oorkussens en een riempje onder je kin.
  for(const s of sides){oval(g,soft,s*.655,-.19,.03,.085,.2,.175);oval(g,main.map?mat(base,.3):main,s*.7,-.19,.03,.06,.15,.13);cord(g,dark(),[[s*.62,-.3,.08],[s*.47,-.46,.2],[s*.25,-.585,.27],[0,-.632,.29]],.018);}
  box(g,trim,.0,-.632,.295,.1,.05,.03,.012);
  if(it.shape==='visorhelm'){
   // Een spiegelend vizier dat je ogen vrij laat zien.
   const point=(u,v)=>{const a=(u-.5)*2.5,y=mix(.3,-.24,v),k=1.03+.05*sin(PI*v);return [.735*k*sin(a),y,.755*k*cos(a)-.02];};
   const o=surface(g,glass('#ffd9a8',.34),48,10,point,false);o.renderOrder=3;o.name='visor';const shine=surface(g,glass('#ffffff',.5),10,6,(u,v)=>{const p=point(.24+u*.1+v*.03,.14+v*.6);return [p[0]*1.006,p[1],p[2]*1.006+.003];},false);shine.renderOrder=4;
   for(const v of [0,1])cord(g,trim,spread(25,t=>point(t,v)),.018);for(const s of sides)oval(g,trim,s*.735,.05,.19,.05,.075,.075);
  }
  if(it.shape==='cathelm')for(const s of sides){const e=group(g,s*.4,.7,-.05);e.rotation.z=-s*.42;const c=K.cone(e,main.map?mat(base,.3):main,0,.1,0,.2,.36,4);c.rotation.y=PI/4;c.scale.z=.55;const i=K.cone(e,trim,0,.085,.06,.12,.24,4);i.rotation.y=PI/4;i.scale.z=.4;}
  if(it.shape==='mohawkhelm'){const n=11;for(let i=0;i<n;i++){const t=i/(n-1),a=mix(-.95,2.15,t),y=CY+RY*cos(a),z=-RZ*sin(a)+CZ,h=.3*(.5+.5*sin(PI*clamp(t*.9+.12)));const c=K.cone(g,i%2?mat(tint(two,.25),.6):trim,0,0,0,.085,h,10);c.scale.x=.6;c.position.set(0,y+cos(a)*h*.42,z-sin(a)*h*.42);c.rotation.x=-a;}}
 }

 /* ---------- broek en pak ---------- */
 // Zijstreep en kniestukken op één broekspijp; cut(u,v) volgt de stof van de broek.
 function legs(leg,side,it,cut){
  const two=mat(colour(it,1,'#ffffff'),.55),off=(p,q)=>[p[0]+side*q,p[1],p[2]];
  surface(leg,two,5,26,(u,v)=>{const w=.5+(u-.5)*.085;return off(cut(w,.1+v*.86),.008);},false).name='ski-stripe';
  surface(leg,two,10,8,(u,v)=>{const a=.13+u*.24,y=.6+v*.14,p=cut(a,y),b=.022*sin(PI*u)*sin(PI*v)+.006;return [p[0],p[1],p[2]+b];},false).name='ski-knee';
 }
 // Broek met bretels: een borststuk en twee banden over je trui.
 function bib(r,it){
  const b=r.body,rows=r.rows,at=(a,y,off)=>{const [w,d]=r.at(rows,y);return [(w+off)*sin(a),y,(d+off)*cos(a)];},m=mat(colour(it),.6),two=mat(colour(it,1,'#ffffff'),.45),front=(u,v)=>{const y=mix(1.7,1.33,v);return at((u-.5)*mix(1.25,2.7,v**1.6),y,.018);};
  surface(b,cloth(plain(it),1,.4),30,14,front,false).name='ski-bib';surface(b,m,24,10,(u,v)=>{const y=mix(1.55,1.33,v);return at(PI+(u-.5)*mix(1.5,3.6,v),y,.018);},false);
  cord(b,two,spread(12,t=>front(t,.01)),.012);cord(b,two,spread(8,t=>front(.5,.05+t*.9)),.01);
  for(const s of sides){strand(b,two,[front(s<0?.1:.9,.04),[s*.19,1.86,.15],[s*.2,1.9,.0],[s*.17,1.8,-.2],at(PI-s*.35,1.56,.03)],()=>.034,.35);box(b,metal(),...front(s<0?.1:.9,.07).map((q,i)=>i===2?q+.02:q),.07,.06,.02,.01);}
 }
 // De voorkant van een skipak: schouderstuk, punten, riem en rits in je tweede kleur.
 function suit(r,it){
  const b=r.body,rows=r.rows,two=mat(colour(it,1,'#fff1c9'),.5),on=(a,y,off)=>{const [w,d]=r.at(rows,y);return [(w+off)*sin(a),y,(d+off)*cos(a)];};
  if(it.shape==='retrosuit'){
   // Drie punten over je borst, zoals op de pakken van vroeger.
   [['1',0,two],['2',.075,mat(tint(colour(it,1,'#fff1c9'),.45),.5)],['3',.15,two]].forEach(([,d,m])=>surface(b,m,64,3,(u,v)=>{const a=(u-.5)*TAU;return on(a,1.72-d-.05*v-.13*Math.max(0,cos(a))**2,.012);}));
  }else if(it.shape==='skisuit')surface(b,two,56,6,(u,v)=>{const a=(u-.5)*TAU;return on(a,mix(1.845,1.66+.03*cos(a*2),v),.012);}).name='ski-yoke';
  if(!r.taken.waist){surface(b,two,60,5,(u,v)=>on((u-.5)*TAU,1.425-.075*v,.02+.012*sin(PI*v))).name='ski-belt';const q=on(0,1.387,.045);box(b,metal(),...q,.11,.09,.025,.016);}
 }

 /* ---------- ski-jas: extra's boven op de gewone jas ---------- */
 function coat(r,it,def,at,line){
  const b=r.body,two=mat(colour(it,1,'#ffffff'),def.quilt?.42:.5),light=mat(tint(colour(it,1,'#ffffff'),.4),.5);
  if(def.yoke)line(surface(b,two,72,8,(u,v)=>{const a=(u-.5)*TAU;return at(a,mix(1.85,1.63+.045*cos(a*2),v),.014);})).name='ski-yoke';
  if(def.chevron)for(const [d,m] of [[0,two],[.075,light]])line(surface(b,m,72,3,(u,v)=>{const a=(u-.5)*TAU;return at(a,1.63-d-.052*v-.1*Math.max(0,cos(a))**2,.014);}));
  if(def.halfzip){line(surface(b,light,4,12,(u,v)=>{const y=mix(1.856,1.6,v);return at((u-.5)*.1,y,.02);},false));rod(b,metal(),at(0,1.64,.035),at(0,1.57,.037),.013,.009);}
  if(def.pouch){line(surface(b,mat(tint(colour(it),-.09),.6),24,8,(u,v)=>at((u-.5)*mix(1.0,1.5,v),1.3-.22*v,.02+.008*sin(PI*u)),false));for(const s of sides)line(cord(b,two,spread(7,t=>at(s*mix(.5,.75,t),1.3-.22*t,.03)),.01));}
  sides.forEach((s,i)=>{
   const arm=r.arms[i],elbow=r.elbows[i];
   if(def.yoke){profile(arm,two,[[.14,0],[.112,.11],[.03,.149],[-.07,.147],[-.075,.135]]).name='ski-shoulder';for(const y of [-.12,-.165])profile(elbow,y<-.13?light:two,[[y+.018,.13],[y+.014,.147],[y-.014,.147],[y-.018,.13]]);}
   if(def.sleeveband)for(const y of [-.2,-.245])profile(arm,y<-.22?light:two,[[y+.018,.12],[y+.014,def.quilt?.158:.143],[y-.014,def.quilt?.158:.143],[y-.018,.12]]);
   // Je skipas hangt aan je linkermouw.
   if(s===1){const g=group(elbow,.152,-.02,.03);g.rotation.y=PI/2-.15;box(g,mat('#fffdf6',.5),0,0,0,.1,.13,.012,.01);box(g,mat('#6eb6db',.5),0,.035,.007,.08,.035,.008,.004);oval(g,mat('#e34f52',.5),0,-.025,.008,.02,.02,.004);}
  });
 }

 /* ---------- skischoenen: harde schaal, gespen en een stevige zool ---------- */
 const BOOTS={skiboot:.47,raceboot:.53,furskiboot:.45};
 function boot(leg,foot,it,fabric,covered){
  // Onder een skibroek zie je alleen het onderste stuk, met de gespen net onder de zoom.
  const high=covered?.33:BOOTS[it.shape],two=mat(colour(it,1),.35),hard=fabric.map?fabric:mat(colour(it),.22),liner=mat(tint(colour(it),-.3),.9),grip=dark();
  const sole=profile(foot,two,[[.075,.15,.235],[.06,.166,.262],[.02,.166,.262],[.0,.15,.24],[.0,0,0]]);sole.position.z=.025;
  for(const [z,l] of [[.27,.1],[-.235,.09]])box(foot,grip,0,.028,z,.17,.05,l,.015);
  const toe=profile(foot,hard,[[.225,.03,.04],[.21,.118,.15],[.165,.152,.215],[.09,.166,.25],[.05,.16,.245]]);toe.position.z=.03;toe.name='ski-shell';
  // De schacht helt een beetje naar voren, zoals bij echte skischoenen.
  const shaft=surface(leg,hard,40,12,(u,v)=>{const a=(u-.5)*TAU,y=mix(high,.1,v),w=mix(.172,.158,clamp(v*1.6)),lean=.03*(1-v);return [w*sin(a),y,(w+.006)*cos(a)+lean];});shaft.name='ski-shaft';
  if(!covered)profile(leg,liner,[[high+.035,.13],[high+.03,.155],[high-.01,.166],[high-.03,.15]]).position.z=.03;
  const strap=(g,y,w,z,bend=0)=>{surface(g,two,18,3,(u,v)=>{const a=(u-.5)*2.7;return [w*sin(a),y-.032*v-bend*cos(a),(w+.006)*cos(a)+z];},false);const s=box(g,metal(),w*.62,y-.018-bend*.6,w*.8+z,.055,.036,.022,.008);s.rotation.y=.65;};
  if(covered)strap(leg,.255,.176,.02);else{strap(leg,high-.05,.182,.028);strap(leg,high-.14,.176,.022);if(it.shape==='raceboot')strap(leg,high-.22,.17,.016);}
  for(const z of [.12,.2])cord(foot,two,[[-.15,.1,z],[-.1,.185-z*.12,z+.01],[0,.222-z*.14,z+.02],[.1,.185-z*.12,z+.01],[.15,.1,z]],.016);
  if(it.shape==='furskiboot')for(let i=0;i<13;i++){const a=i/13*TAU;oval(leg,mat(tint(colour(it,1),.55),.98),(covered?.19:.155)*sin(a),covered?.285:high+.02,(covered?.19:.155)*cos(a)+(covered?.01:.03),.055);}
  if(it.shape==='raceboot')star(foot,two,0,.2,.2,.045).rotation.x=-.7;
 }

 /* ---------- ski's en stokken ---------- */
 const SKIS={carver:{long:2.5,wide:.13,waist:.62,up:.2,tail:.03},twintip:{long:2.35,wide:.15,waist:.74,up:.24,tail:.2},racer:{long:2.8,wide:.108,waist:.72,up:.17,tail:.0,point:1},heartski:{long:2.4,wide:.14,waist:.68,up:.2,tail:.04}};
 // Eén ski langs de z-as: de punt wijst naar voren, de voet staat bij z=0 op y=.05.
 function ski(parent,it,side=1){
  const s=SKIS[it.shape]||SKIS.carver,g=group(parent),two=mat(colour(it,1,'#ffffff'),.3),L=s.long,back=-L*.44,z=v=>back+L*v,end=(t,k)=>sqrt(Math.max(0,1-(1-clamp(t/k))**2));
  const half=v=>s.wide*mix(s.waist,1,Math.min(1,(Math.abs(v-.46)/.42)**2))*end(v,.035)**.8*(s.point?end(1-v,.16)**1.1:end(1-v,.075)**.8);
  const rise=v=>s.up*clamp((v-.84)/.16)**2+s.tail*clamp((.13-v)/.13)**2;
  const slab=(m,y0,y1,k=1,from=0,to=1)=>surface(g,m,8,34,(u,v)=>{const q=[[-1,1],[-.4,1],[.4,1],[1,1],[1,0],[.4,0],[-.4,0],[-1,0],[-1,1]][Math.round(u*8)],w=mix(from,to,v);return [q[0]*half(w)*k,rise(w)+(q[1]?y1:y0),z(w)];},false,true);
  slab(mat('#4a4660',.5),0,.022);slab(mat(colour(it),.3),.018,.04,.97);
  // Het bovenblad draagt je patroon, van punt tot achterkant.
  const top=Object.assign(cloth(plain(it),1,7),{roughness:.25});surface(g,top,6,40,(u,v)=>{const w=1-v;return [(u*2-1)*half(w)*.93,rise(w)+.044,z(w)];},false,true).name='ski-top';
  for(const [a,b] of s.tail>.1?[[.84,.985],[.015,.13]]:[[.84,.985]])surface(g,two,6,10,(u,v)=>{const w=mix(b,a,v);return [(u*2-1)*half(w)*.9,rise(w)+.0475,z(w)];},false,true);
  for(const e of sides)cord(g,mat('#e8ecf4',.2,.5),spread(20,t=>{const w=.05+t*.9;return [e*half(w),rise(w)+.006,z(w)];}),.007);
  box(g,dark(),0,.06,.0,s.wide*1.35,.03,.62,.012);for(const [q,l] of [[.25,.13],[-.25,.15]]){box(g,two,0,.092,q,s.wide*1.25,.06,l,.02);box(g,metal(),0,.12,q+(q>0?-.05:.05),.07,.03,.05,.01);}
  if(it.shape==='heartski'){const h=heart(g,two,0,rise(.955)+.08,z(.955),.105);h.rotation.x=-PI/2+.5;}
  if(it.shape==='racer')for(const w of [.72,.77])surface(g,two,4,2,(u,v)=>{const q=w+v*.018+Math.abs(u-.5)*-.03;return [(u*2-1)*half(q)*.9,rise(q)+.0475,z(q)];},false,true);
  g.scale.x=side;return g;
 }
 // Een stok: het handvat zit in de oorsprong, de punt wijst omlaag.
 function pole(parent,it,length=1.15){
  const g=group(parent),two=mat(colour(it,1,'#ffffff'),.35),m=mat(colour(it),.3);
  rod(g,m,[0,-length,0],[0,-.08,0],.011,.017);rod(g,dark(),[0,-.1,0],[0,.07,0],.026);oval(g,two,0,.08,0,.034,.026,.034);
  ring(g,two,0,-length+.09,0,.062,.013).rotation.x=PI/2;rod(g,metal(),[0,-length-.05,0],[0,-length+.01,0],.003,.01);
  cord(g,two,[[0,.05,.02],[.05,-.03,.05],[.03,-.13,.045],[0,-.06,.02]],.008);return g;
 }
 // In het dorp en de paskamer draag je je ski's rechtop naast je, met de stokken erbij.
 function carried(g,it){
  const all=group(g,.12,0,.03);all.rotation.z=-.09;const b=group(all,.06,.12,0);b.rotation.order='YXZ';b.rotation.set(-PI/2-.03,.5,.0);
  for(const s of sides){const q=ski(b,it,s);q.position.set(0,s*.055,0);if(s<0)q.rotation.z=PI;}
  const two=mat(colour(it,1,'#ffffff'),.5);for(const z of [.62,-.62])box(b,two,0,0,z,.27,.17,.07,.03);
  for(const s of sides){const p=pole(all,it,1.2);p.position.set(.24+s*.045,.42,-.05);p.rotation.set(.03,0,-.03*s-.02);}
  return {elbow:-.62,armZ:.78,wave:.25};
 }
 return {HELMETS,helmet,legs,bib,suit,coat,BOOTS,boot,SKIS,ski,pole,carried};
})();
