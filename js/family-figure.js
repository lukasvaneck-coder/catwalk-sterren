/* Gezinsfiguren. Bouwt voort op DressingDoll en voegt toe: lichamen van baby tot volwassene, een mannenbovenlijf,
   korte kapsels, baarden en de extra's van GezinsKast (stropdas, zakken, veters). */
const Familie=(()=>{
 const K=DressingKit,{T,V,PI,TAU,sin,cos,sqrt,exp,sides,mix,clamp,tint,mat,group,oval,surface,profile,cord,strand}=K;
 const glad=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 const tabel=(rij,x)=>{for(let i=1;i<rij.length;i++)if(x<=rij[i][0]){const [a,p]=rij[i-1],[b,q]=rij[i];return mix(p,q,glad(a,b,x));}return rij[rij.length-1][1];};

 /* s = hele figuur, k = lengte van het lijf, h = hoofd, o = ogen; schouders alleen bij jongens en mannen. */
 const MATEN={baby:{s:.6,k:.72,h:1.1,o:1.04},peuter:{s:.73,k:.84,h:1.06,o:1.03},kind:{s:.88,k:.96,h:1.01,o:1},ster:{s:1,k:1,h:1,o:1},tiener:{s:1.05,k:1.12,h:.93,o:.95},groot:{s:1.12,k:1.2,h:.855,o:.88}};
 const LEEFTIJDEN=[['baby','Baby'],['peuter','Peuter'],['kind','Kind'],['tiener','Tiener']];
 const schouders=l=>l.man?({groot:.2,tiener:.1,kind:.03}[l.leeftijd]||0):0;

 /* ---------- korte kapsels ---------- */
 const KAPSELS=[['kort','Opzij gekamd'],['kuif','Kuif'],['stekels','Stekels'],['warrig','Lekker warrig'],['krul','Krullen bovenop'],['millimeter','Gemillimeterd'],['matje','Matje'],['knotje','Knotje'],['kaalrand','Kaal met randje'],['kaal','Kaal']];
 const HAARRAND=[[0,.93],[.5,.9],[.82,.99],[1.12,1.24],[1.3,1.72],[1.42,1.74],[1.52,1.52],[1.74,1.55],[1.95,1.98],[2.4,2.2],[PI,2.27]];
 function kapsel(r,s,p,soort,pet){
  const hoofd=r.head,kleurnaam=(HAIR_COLORS.find(h=>h.id===p.look.hairColor)||HAIR_COLORS[2]).c,basis=kleurnaam==='rainbow'?'#b18bd3':kleurnaam;
  if(soort==='kaal')return;
  const kleur=a=>new T.Color(tint(basis,a)),huid=new T.Color(r.skinColor),donker=mat(tint(basis,-.2),.5),licht=mat(tint(basis,-.07),.47),wit=()=>mat('#ffffff',.5);
  const op=(x,y,z,h)=>{const l=Math.hypot(x,y,z);return [(.578+h)*x/l,.004+(.618+h)*y/l,(.545+h)*z/l-.012];};
  const lok=(pts,w,m,diep=.55,groef=1)=>strand(hoofd,m,pts.map(q=>op(...q)),v=>.003+w*sin(PI*Math.min(1,.06+v*.94))**.6*(1-.3*v),diep,groef);
  /* De schil volgt de schedel; dikte, kamrichting en verloop verschillen per kapsel. */
  function schil(dikte,{ribbel=()=>0,verloop=()=>0,rand=0,onder=0}={}){
   surface(hoofd,wit(),132,30,(u,v)=>{
    const phi=(u-.5)*TAU,e=tabel(HAARRAND,Math.abs(phi))+onder*glad(1.9,2.6,Math.abs(phi)),t=v*(e+rand*clamp(1-Math.abs(phi)/.9)),n=[sin(t)*sin(phi),cos(t),sin(t)*cos(phi)],rb=ribbel(n,phi,t),h=(dikte(n,phi,t)+.012*rb)*sqrt(Math.max(0,1-v**9))+.002;
    const c=kleur(-.13).multiplyScalar(.95+.13*rb);c.lerp(huid,verloop(n,phi,t));return [...op(...n,h),c];
   }).name='korthaar';
  }
  const zij=(n)=>glad(.42,.78,n[1]);// 0 = zijkant, 1 = bovenop
  if(pet&&soort!=='kaalrand'){schil(()=>.012,{ribbel:(n,phi)=>sin(phi*30)*.6});if(soort==='matje')nek();return;}
  function nek(){for(let i=0;i<9;i++){const x=-.8+i*.2,g=.06*sin(i*2.3);lok([[x*.9,.1,-1,.03],[x*.95,-.42,-.95,.06],[x*.86,-1.0,-.86-g,.12],[x*.8,-1.7,-.98,.36+g]],.105,i%2?donker:licht,.6);}}
  if(soort==='millimeter'){schil(()=>.012,{ribbel:(n,phi,t)=>.5*sin(phi*61+t*37)*sin(t*70),verloop:n=>.12+.3*(1-glad(-.3,.5,n[1]))});return;}
  if(soort==='kaalrand'){
   surface(hoofd,wit(),100,14,(u,v)=>{const phi=1.16+u*(TAU-2.32),f=phi>PI?TAU-phi:phi,e=tabel(HAARRAND,f),b=mix(1.42,1.2,glad(1.15,2.2,f)),t=mix(Math.min(b,e-.04),e,v),rb=sin(phi*46+v*3),h=.05*sin(PI*clamp(v*.94+.03))**.6*glad(0,.06,Math.min(u,1-u))+.004,c=kleur(-.12).multiplyScalar(.95+.12*rb);return [...op(sin(t)*sin(phi),cos(t),sin(t)*cos(phi),h+.006*rb),c];},false).name='korthaar';return;
  }
  if(soort==='kort'){
   schil(n=>mix(.032,.075,zij(n)),{ribbel:(n,phi)=>mix(sin(phi*34),sin(n[2]*34+n[0]*5),zij(n))*.8});
   for(let i=0;i<9;i++){const z=.86-i*.2,m=i%2?donker:licht,h=.055+.05*clamp(1-i/3);lok([[-.46,.88,z*.9,.03],[-.12,1.02,z+.05,.05+h],[.36,.92,z+.06,.045+h],[.74,.62,z*.92,.05],[.93,.3,z*.75-.05,.02]],.118,m,.42);}
   for(let i=0;i<6;i++){const z=.62-i*.24;lok([[-.46,.88,z,.03],[-.72,.66,z,.06],[-.92,.3,z*.9-.05,.035]],.1,i%2?licht:donker,.4);}
   return;
  }
  if(soort==='kuif'){
   schil(n=>mix(.014,.07,zij(n)),{ribbel:(n,phi)=>mix(sin(phi*52)*.35,sin(n[0]*38),zij(n))*.9,verloop:n=>.42*(1-glad(-.35,.5,n[1]))});
   for(let rij=0;rij<2;rij++)for(let i=0;i<8;i++){const x=(i-3.5)*.135*(rij?.86:1),g=.03*sin(i*2.1+rij),m=(i+rij)%2?licht:donker,v=rij*.32,hoog=.17+.05*cos((i-3.5)*.4)-rij*.03;lok([[x,.92,-.5-v*.5,.03],[x*1.02,1,.1-v,.085],[x*1.06+g,.86,.6-v,hoog],[x*1.05+.05+g,.98,.52-v,hoog+.1],[x+.09+g,1.05,.3-v,hoog+.09]],.092,m,.6);}
   return;
  }
  if(soort==='stekels'){
   schil(n=>mix(.022,.05,zij(n)),{ribbel:(n,phi)=>sin(phi*40)*.5,verloop:n=>.14*(1-glad(-.35,.4,n[1]))});
   const plek=[],kegel=new T.ConeGeometry(.075,.24,9);kegel.translate(0,.09,0);
   for(let i=0;i<74;i++){const y=1-(i+.5)/74*.78,q=sqrt(1-y*y),a=i*2.39996,n=[q*sin(a),y,q*cos(a)];if(y<.62&&n[2]>.25)continue;const b=glad(.25,.75,y);plek.push({at:op(...n,.03),aim:[n[0]*.75+.1*sin(i*3),n[1]*.6+.75*b+.1,n[2]*.7+.22*b],size:[.9,.55+.6*b+.12*sin(i*1.7),.9],color:kleur(-.2+.17*((i*7%10)/10))});}
   K.many(hoofd,mat('#ffffff',.5),kegel,plek).name='stekels';return;
  }
  if(soort==='warrig'||soort==='matje'){
   schil(n=>mix(.045,.085,zij(n)),{ribbel:(n,phi)=>sin(phi*26+n[1]*6)*.8,rand:.05});
   for(let i=0;i<30;i++){const phi=-2.95+i*.2034,voor=Math.abs(phi)<1.0,g=((i*37)%10)/10-.5,eind=voor?1.0+.12*(i%3)+.05*g:Math.abs(phi)<1.75?1.5+.1*(i%2):1.95+.16*(i%2),begin=.16+.16*(i%3),draai=.5+.25*g;
    lok([0,.35,.7,1].map(v=>{const t=mix(begin,eind,v),a=phi+draai*(1-v)-.12*v;return [sin(t)*sin(a),cos(t),sin(t)*cos(a),.05+.07*sin(PI*v*.8)+(v===1?.03+.03*(i%2):0)];}),.112,i%2?licht:donker,.5);}
   for(let i=0;i<5;i++){const a=i*1.3+.4;lok([[.1*sin(a),1,.1*cos(a)-.1,.06],[.22*sin(a),1,.22*cos(a)-.1,.17],[.42*sin(a+.4),.95,.42*cos(a+.4)-.08,.15+.05*(i%2)]],.07,i%2?donker:licht,.7);}
   if(soort==='matje')nek();return;
  }
  if(soort==='krul'){
   schil(n=>mix(.018,.06,zij(n)),{ribbel:(n,phi,t)=>sin(phi*44)*sin(t*40)*.6,verloop:n=>.32*(1-glad(-.35,.45,n[1]))});
   class Spiraal extends T.Curve{getPoint(t,o=new V()){const a=t*TAU*2.3,q=.4+.6*sin(PI*t)**.6;return o.set(sin(a)*.058*q,(t-.5)*.17,cos(a)*.058*q);}}
   const geo=new T.TubeGeometry(new Spiraal(),K.seg(26,14),.04,K.seg(6,4),false),plek=[];
   for(let i=0;i<150;i++){const y=1-(i%75+.5)/75*.52,q=sqrt(1-y*y),a=i*2.39996,laag=i>=75;plek.push({at:op(q*sin(a),y,q*cos(a),laag?.17-.08*(1-y):.07),turn:[i*1.3,i*2.1,i*.7],size:.9+.3*((i*7%10)/10),color:kleur(-.22+.2*((i*13%10)/10))});}
   K.many(hoofd,mat('#ffffff',.55),geo,plek).name='krullen';return;
  }
  if(soort==='knotje'){
   schil(n=>.03,{ribbel:(n,phi,t)=>sin(phi*38)*.9});
   for(let i=0;i<9;i++){const x=(i-4)*.17;lok([[x*1.15,.62,.72-Math.abs(x)*.3,.015],[x,.92,.3,.05],[x*.5,.95,-.3,.055],[x*.1,.72,-.62,.05]],.09,i%2?licht:donker,.4);}
   const b=group(hoofd,0,.55,-.42);b.rotation.x=-.75;oval(b,mat('#5a4a63',.5),0,-.02,0,.115,.05,.115);
   surface(b,licht,60,22,(u,v)=>{const a=u*TAU,t=v*PI,w=sin(t)*(.165+.01*cos(11*a+6*t));return [w*sin(a),.13*cos(t)+.09,w*cos(a)];});
  }
 }

 /* ---------- baarden ---------- */
 const BAARDEN=[['geen','Geen'],['stoppels','Stoppels'],['snor','Snor'],['sik','Sikje'],['baard','Baard'],['lang','Lange baard']];
 function baard(r,p,soort){
  if(!soort||soort==='geen')return;const c0=(HAIR_COLORS.find(h=>h.id===p.look.hairColor)||HAIR_COLORS[2]).c,basis=c0==='rainbow'?'#b18bd3':c0,hoofd=r.head,F=r.face;
  if(soort==='stoppels')return;
  const punt=(a,y,h)=>{const yy=Math.max(-.597,y),q=sqrt(Math.max(.0004,1-(yy/.601)**2)),b=.037*exp(-((yy+.31)**2)/.044);return [(F.width(yy)+h)*sin(a),y-h*.55*clamp((-y-.4)*4),(.525*q+h)*cos(a)+b*clamp(cos(a)*1.4)];};
  if(soort!=='snor'){
   const sik=soort==='sik',breed=sik?.5:1.5,lang=soort==='lang'?.34:0;
   surface(hoofd,mat('#ffffff',.85),110,22,(u,v)=>{
    const a=(u-.5)*2*breed,f=Math.abs(a),top=sik?tabel([[0,-.392],[.3,-.392],[.5,-.36]],f):tabel([[0,-.392],[.27,-.39],[.5,-.268],[.95,-.2],[1.5,-.03]],f),y=mix(top,-.6,v**.9),rb=sin(a*43+7*v)*.6+.4*sin(a*91+3*v);
    const zoom=glad(0,.09,v)*glad(0,.07,Math.min(u,1-u)),h=(.018+(sik?.05:.052)*sin(PI*Math.min(1,v*.62+.12)))*zoom+.007*rb*zoom,q=punt(a,y,h),d=lang*glad(.28,1,v)*exp(-f*f*1.25);q[1]-=d;q[2]=mix(q[2],q[2]*.5+.24,d/.36*.75);q[0]*=1-.25*d;
    const c=new T.Color(tint(basis,-.2)).multiplyScalar(.93+.14*rb);return [...q,c];
   },false).name='baard';
  }
  const m=mat(tint(basis,-.16),.8);
  for(const z of sides)strand(hoofd,m,[[z*.004,-.272,.012],[z*.06,-.268,.024],[z*.125,-.292,.018],[z*(soort==='snor'?.195:.165),soort==='snor'?-.3:-.34,.008]].map(([x,y,h])=>[x,y,F.z(x,y)+h]),t=>.006+.029*sin(PI*Math.min(1,.12+.88*t))**.7,.75,1);
 }

 /* ---------- gezicht: minder blos, geen wimpers, stoppels ---------- */
 function gezicht(pop,l){
  const s=pop.sections.get('head'),r=pop.rig,maat=MATEN[l.leeftijd];
  for(const oog of s.eyes){oog.node.parent.scale.setScalar(maat.o);const w=oog.node.children.slice(-3);w.forEach(o=>o.visible=!l.man);}
  const schedel=s.objects.find(o=>o.name==='skull'),kl=schedel.geometry.attributes.color,ps=schedel.geometry.attributes.position,huid=new T.Color(r.skinColor),haar=new T.Color(tint((HAIR_COLORS.find(h=>h.id===l.look.hairColor)||HAIR_COLORS[2]).c.replace('rainbow','#b18bd3'),-.25)),c=new T.Color();
  if(!l.man&&l.baard!=='stoppels')return;
  for(let i=0;i<kl.count;i++){
   c.fromBufferAttribute(kl,i);const x=Math.abs(ps.getX(i)),y=ps.getY(i),z=ps.getZ(i);
   if(l.man){const f=l.leeftijd==='groot'?.72:.35;c.g=mix(c.g,c.r*huid.g/huid.r,f);c.b=mix(c.b,c.r*huid.b/huid.r,f);}
   if(l.baard==='stoppels'){const lijn=tabel([[0,-.235],[.2,-.235],[.36,-.2],[.5,-.06],[.6,.02]],x),lip=1-exp(-((x/.15)**4)-(((y+.332)/.05)**4)),m=clamp((lijn-y)/.07)*lip*clamp((z+.12)*6);c.lerp(haar,.5*m*(.86+.14*sin(i*12.9)));}
   kl.setXYZ(i,c.r,c.g,c.b);
  }
  kl.needsUpdate=true;
 }

 /* ---------- lijf: bredere schouders, rechtere taille en eventueel een buikje ---------- */
 function lijf(pop,l){
  const b=schouders(l),r=pop.rig,bouw=typeof l.look.build==='number'?l.look.build:40,buik=l.leeftijd==='groot'?.16*glad(52,100,bouw):0,s=pop.sections.get('body');
  const fx=y=>y>1.86?1+b*.75*glad(2.0,1.86,y)*.8+b*.35:1+b*mix(.42,1,glad(1.36,1.72,y))*glad(1.05,1.3,y),fz=y=>1+b*.55*glad(1.3,1.6,y);
  const ex=(y,z)=>z>0?buik*exp(-((y-1.47)**2)/.026)*clamp(z/.12):0;
  for(const o of s.objects){
   if(o.parent!==r.body)continue;const u=o.userData;u.plek||(u.plek=o.position.clone());const p=u.plek;
   if(!o.isMesh||K.shared.has(o.geometry)||p.lengthSq()>0){o.position.set(p.x*fx(p.y),p.y,p.z*fz(p.y)+ex(p.y,p.z));continue;}
   if(o.name==='skirt')continue;const q=o.geometry.attributes.position;u.rust||(u.rust=q.array.slice());
   for(let i=0;i<q.count;i++){const x=u.rust[i*3],y=u.rust[i*3+1],z=u.rust[i*3+2];q.setXYZ(i,x*fx(y),y,z*fz(y)+ex(y,z)*sqrt(clamp(1-(x/.36)**2)));}
   q.needsUpdate=true;o.geometry.computeVertexNormals();if(u.grid)K.sealNormals(o.geometry,...u.grid);
  }
  r.arms.forEach((arm,i)=>{arm.position.x=sides[i]*.28*(1+b*1.05);arm.scale.set(1+b*.6,1,1+b*.6);});
 }

 /* ---------- kleding die nog niet in de game zit ---------- */
 function extra(pop,s,l,halen){
  const r=pop.rig,top=halen('top'),broek=halen('bottom'),schoen=halen('shoes'),z=y=>r.at(r.rows,y)[1];
  if(top?.extra==='das'){
   const strik=pop.sections.get('body').objects.find(o=>o.isGroup&&o.parent===r.body&&Math.abs(o.position.y-1.845)<.002);if(strik)strik.visible=false;
   const g=group(r.body),m=K.cloth({cat:'top',c:top.das||['#a5283c','#e8b04a'],pattern:'stripes'},.35,.5),kleur=mat((top.das||['#a5283c'])[0],.5),voor=y=>(.232-.05*clamp((y-1.72)/.14)-.05*clamp((1.6-y)/.2))*(1.01+schouders(l)*.45);
   oval(g,kleur,0,1.822,voor(1.822)+.016,.042,.034,.03);
   surface(g,m,12,20,(u,v)=>{const y=mix(1.815,1.37,v),w=v<.86?mix(.022,.066,v/.86):.066*(1-(v-.86)/.14),x=(u-.5)*2*w;return [x,y,voor(y)+.014-.02*Math.abs(u-.5)];},false);
   for(const k of sides)surface(g,mat('#fffaf6'),8,8,(u,v)=>[k*(.018+u*.075),1.872-.05*v-.02*u+v*u*-.04,voor(1.85)+.02-.05*u],false);
  }
  if(top?.extra==='borstzak'){const y=1.655,x=.135;const o=K.box(group(r.body),mat(tint(top.c[0],-.12)),x,y,z(y)*(1+schouders(l)*.55)*sqrt(1-(x/.33)**2)+.008,.1,.095,.012,.014);o.rotation.y=.38;}
  if(broek?.extra==='zakken')r.legs.forEach((been,i)=>{const k=sides[i],m=mat(tint(broek.c[0],-.12)),y=broek.shape==='shorts'?.93:.76,g=group(been,k*.158,y,.012);g.rotation.y=k*PI/2;K.box(g,m,0,0,0,.17,.17,.05,.03);K.box(g,mat(tint(broek.c[0],-.2)),0,.075,.012,.185,.05,.05,.02);oval(g,mat('#d9c39a',.35,.3),0,.065,.043,.013,.013,.008);});
  if(schoen?.extra==='veters')r.legs.forEach((been,i)=>{
   const k=sides[i],voet=group(been,0,0,.056);voet.rotation.y=.095*k;const leer=mat(schoen.c[0],.24),zool=mat(tint(schoen.c[0],-.45),.6),veter=mat(tint(schoen.c[0],-.5),.6);
   const p1=profile(voet,zool,[[.062,.15,.24],[.05,.168,.268],[.008,.162,.258],[.002,.14,.22],[.002,0,0]]);p1.position.z=.03;
   const p2=profile(voet,leer,[[.2,.03,.03],[.178,.095,.12],[.142,.135,.205],[.09,.158,.25],[.05,.158,.254]]);p2.position.z=.032;
   profile(been,leer,[[.25,.12],[.24,.142],[.19,.15],[.09,.156]]);
   cord(voet,mat(tint(schoen.c[0],-.22),.3),[[-.13,.1,.17],[-.07,.148,.2],[0,.16,.212],[.07,.148,.2],[.13,.1,.17]],.008);
   for(let j=0;j<3;j++)cord(voet,veter,[[-.06,.165+j*.017,.15-j*.032],[0,.183+j*.016,.156-j*.032],[.06,.165+j*.017,.15-j*.032]],.009);
  });
  if(l.leeftijd==='baby'&&l.speen!==false){const y=-.335,g=group(r.head,0,y,r.face.z(0,y)+.012),roze=mat(l.speenkleur||'#8fd0c4',.3);const o=oval(g,roze,0,0,.012,.105,.07,.02);o.name='speen';oval(g,mat('#fffdf8',.3),0,0,.034,.035,.035,.02);K.ring(g,mat(tint(l.speenkleur||'#8fd0c4',-.2),.3),0,-.03,.058,.038,.009);}
 }

 /* ---------- één levend gezinslid ---------- */
 const LOS={cat:'hair',shape:'gezin-kort',c:[]};
 function maak(fijn=.62){
  const pop=DressingDoll.create(),{root,rig:r}=pop;let l=null,maat=MATEN.ster,sleutel='';
  function update(lid,items={}){
   l=lid;maat=MATEN[l.leeftijd]||MATEN.ster;const kort=KAPSELS.some(([id])=>id===l.kapsel),outfit=GezinsKast.aankleden(l.outfit),los={...items};
   for(const [slot,v] of Object.entries(outfit))if(v&&typeof v==='object'){const id='gezin:'+slot;los[id]=v;outfit[slot]=id;}
   if(kort){outfit.hair='gezin:haar';los['gezin:haar']={...LOS,merk:l.kapsel};}else outfit.hair=l.kapsel||l.outfit.hair;
   const p={look:l.look,outfit},halen=slot=>{const id=outfit[slot];return id?los[id]||ITEM_BY_ID[id]||null:null;};
   K.detail(fijn,()=>{
    // Alles wat het hoofd verandert zit in de sleutel, zodat het alleen dan opnieuw wordt gebouwd.
    p.look={...l.look,browColor:l.leeftijd==='ster'?l.look.browColor:!l.look.browColor||l.look.browColor==='auto'?l.look.hairColor:l.look.browColor,gezin:[l.man,l.baard,l.kapsel,l.leeftijd]};
    const nieuw=pop.update(p,los),hoed=halen('hat'),pet=!!hoed&&DressingDoll.HAT_COVERS.includes(hoed.shape);
    if(nieuw.includes('head')){
     const s=pop.sections.get('head');
     if(kort){const i=s.objects.findIndex(o=>o.name==='hair-cap');if(i>=0)for(const o of s.objects.splice(i,8)){o.removeFromParent();o.geometry?.dispose();}}
     const h=K.record(q=>{if(kort)kapsel(r,q,p,l.kapsel,pet);baard(r,l,l.baard);});s.objects.push(...h.objects);s.tails.push(...h.tails);gezicht(pop,l);
    }
    if(nieuw.includes('body')||sleutel!==JSON.stringify([l.look.build,l.man,l.leeftijd])){sleutel=JSON.stringify([l.look.build,l.man,l.leeftijd]);lijf(pop,l);}
    if(nieuw.length){K.release(pop.sections.get('gezin'));pop.sections.set('gezin',K.record(q=>extra(pop,q,l,halen)));}
   });
   schaal();
  }
  function schaal(){
   const f=FaceFeatures.scale(FaceFeatures.normalize(l.look).face),k=maat.k*(1+((l.lengte??50)-50)*.0018),s=maat.s*(1+((l.lengte??50)-50)*.0012);
   root.scale.setScalar(s);r.body.userData.k=k;r.head.scale.set(f[0]*maat.h,f[1]*maat.h,maat.h);r.head.userData.y=2.04*k+.508*maat.h;
  }
  function animate(t,dt,draai=0,stil){pop.animate(t,dt,draai,stil);r.body.scale.y*=r.body.userData.k;r.head.position.y+=r.head.userData.y-2.548;}
  /* Klaarmaken om door WorldDoll tot één lopend figuur te worden gebakken: verborgen delen weg, alles op ware grootte. */
  function bakklaar(){
   for(const s of pop.sections.values()){const weg=o=>{for(let q=o;q&&q!==root;q=q.parent)if(!q.visible)return true;return false;};const los=s.objects.filter(weg);s.objects=s.objects.filter(o=>!los.includes(o));for(const o of los){o.removeFromParent();if(o.geometry&&!K.shared.has(o.geometry))o.geometry.dispose();}}
   const uit={schaal:root.scale.y,lengte:r.body.userData.k,hoofd:r.head.userData.y};root.scale.setScalar(1);r.head.position.set(0,2.548,0);return uit;
  }
  function maten(){animate(0,.01,0,true);const w=root.rotation.y,p=root.position.clone();root.rotation.y=0;root.position.set(0,0,0);root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root);root.rotation.y=w;root.position.copy(p);return {top:b.max.y,zij:Math.max(b.max.x,-b.min.x)};}
  return {root,rig:r,update,animate,maten,bakklaar,play:pop.play,dispose:pop.dispose,sections:pop.sections,lid:()=>l};
 }
 /* ---------- kleine plaatjes; het 3D-beeld wordt per plaatje even geleend (render-3d.js) ---------- */
 const klaar=new Map();let mini=null;
 function portret(lid,stand='hoofd',hoog=false,nogEens=true){
  const {id,name,...kern}=lid,sleutel=stand+hoog+JSON.stringify(kern),af=klaar.get(sleutel);if(af)return af;
  if(!mini){const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,40),pop=maak(.42);GezinsKamer.licht(scene);scene.add(pop.root);mini={scene,cam,pop};}
  const {scene,cam,pop}=mini,w=hoog?150:160,H=hoog?200:160;pop.update(lid);pop.root.rotation.y=0;
  const m=pop.maten(),s=pop.root.scale.y,k=pop.rig.body.userData.k*s,h=pop.rig.head.scale.y*s,hy=pop.rig.head.position.y*s,asp=w/H;
  const [y,half]={hoofd:[hy+.08*h,1.0*h],haar:[hy+.02*h,1.12*h],heel:[m.top/2,Math.max(m.top/2+.08,(m.zij+.06)/asp)],boven:[1.6*k,.62*k],onder:[.72*k,.78*k],lijf:[1.02*k,1.08*k],voeten:[.24*k,.44*k]}[stand];
  pop.root.rotation.y={haar:.5,voeten:.45,boven:.12}[stand]||0;pop.root.updateMatrixWorld(true);
  cam.left=-half*asp;cam.right=half*asp;cam.top=half;cam.bottom=-half;cam.updateProjectionMatrix();cam.position.set(0,y+1.1,12);cam.lookAt(0,y,0);
  const c=document.createElement('canvas'),R=Render3D.open({alpha:true});let weg;c.width=w;c.height=H;
  try{R.setSize(w,H,false);R.render(scene,cam);c.getContext('2d').drawImage(R.domElement,0,0);weg=R.getContext().isContextLost();}finally{Render3D.sluit(R);}
  // Gooide de telefoon het beeld net weg, dan is dit plaatje leeg: niet bewaren, één keer opnieuw.
  if(weg)return nogEens?portret(lid,stand,hoog,false):c;
  klaar.set(sleutel,c);if(klaar.size>260)klaar.delete(klaar.keys().next().value);return c;
 }
 const bekend=(lid,stand='hoofd',hoog=false)=>{const {id,name,...kern}=lid;return klaar.get(stand+hoog+JSON.stringify(kern))||null;};
 return {maak,portret,bekend,KAPSELS,BAARDEN,LEEFTIJDEN,MATEN};
})();
