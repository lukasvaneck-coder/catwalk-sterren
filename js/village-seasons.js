/* Het jaargetijde in het 3D-dorp: het sneeuwdek, de aankleding van bomen en gras, en het weer om je heen. */
const VillageSeasons=(()=>{
 const T=THREE,R=TownRules,S=Seasons.nu,winter=S.id==='winter',L=VillageLandmarks,TAU=Math.PI*2;
 const heuvelGeo=new T.SphereGeometry(1,10,5,0,TAU,0,Math.PI/2),breedGeo=new T.LatheGeometry(Array.from({length:7},(_,i)=>new T.Vector2(1-i/6,.5-.5*Math.cos(i/6*Math.PI))),24),WIT='#f7faff';
 const kaal=m=>{m.userData.kaal=true;return m;};
 // Vaste toevalsgetallen: het dorp ziet er bij elk bezoek hetzelfde uit.
 let zaad=7;const toeval=()=>{zaad=(zaad*16807)%2147483647;return zaad/2147483647;};

 // --- sneeuwdek: alles wat naar boven wijst wordt wit ---
 const besneeuwd=new Map();
 function sneeuwmateriaal(m){
  if(!winter||!m.isMeshStandardMaterial)return m;if(besneeuwd.has(m))return besneeuwd.get(m);
  const s=m.clone();s.customProgramCacheKey=()=>'sneeuwdek';
  s.onBeforeCompile=p=>{
   p.vertexShader=p.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vDorp;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 dorp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ndorp=instanceMatrix*dorp;\n#endif\nvDorp=(modelMatrix*dorp).xyz;');
   p.fragmentShader=p.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vDorp;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat omhoog=inverseTransformDirection(normal,viewMatrix).y+.07*sin(vDorp.x*23.+vDorp.y*9.)*sin(vDorp.z*19.);\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.58,.72,omhoog));');
  };
  besneeuwd.set(m,s);return s;
 }

 // --- afstand tot het dichtstbijzijnde pad, in 3D-eenheden ---
 const stukken=R.PATHS.flatMap(p=>p.slice(1).map((b,i)=>[p[i][0]/100,p[i][1]/100,b[0]/100,b[1]/100]));
 const vanPad=(x,z)=>Math.min(...stukken.map(([ax,az,bx,bz])=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-ax-dx*t,z-az-dz*t);}));
 const vrij=(x,z,marge)=>R.walkable(x*100,z*100)&&vanPad(x,z)>marge;
 function strooi(n,marge,doe){for(let i=0;i<n;i++){const x=.6+toeval()*(R.WIDTH/100-1.2),z=.9+toeval()*(R.HEIGHT/100-1.5);if(vrij(x,z,marge))doe(x,z,i);}}

 function boom(g,x,z,maat,{ball,cyl,shape}){
  const soort=Math.abs(Math.floor(x*3.7+z*5.3)),k=S.bomen[soort%S.bomen.length];
  if(winter&&soort%3===0){ // besneeuwde den
   cyl(g,.08*maat,.5*maat,'#7d6452',0,.25*maat,0);for(let i=0;i<3;i++){const r=.5-i*.12,y=.72+i*.36;kaal(shape(g,L.cone,i%2?'#4d7f6b':'#3f7060',0,y*maat,0,r*maat,.62*maat,r*maat));
    kaal(shape(g,L.cone,WIT,0,(y+.13)*maat,0,r*.68*maat,.42*maat,r*.68*maat));}return;}
  cyl(g,.09*maat,.75*maat,S.id==='herfst'?'#7d5a40':'#9a7859',0,.38*maat,0);
  for(let i=0;i<3;i++)ball(g,(.38-i*.04)*maat,k[i],Math.sin(i*3)*.18*maat,(.85+i*.2)*maat,Math.cos(i*3)*.14*maat);
  if(winter){const dop=kaal(shape(g,heuvelGeo,WIT,.04*maat,1.4*maat,.02*maat,.27*maat,.22*maat,.27*maat));dop.rotation.z=-.1;}
  if(S.id==='herfst')for(let i=0;i<9;i++){const a=toeval()*TAU,q=(.25+toeval()*.6)*maat,bx=Math.cos(a)*q,bz=Math.sin(a)*q;if(x+bx>.05&&z+bz>.05&&x+bx<R.WIDTH/100-.05&&z+bz<R.HEIGHT/100-.05)blad(g,bx,bz,k[i%3],shape);}
 }
 const blad=(g,x,z,kleur,shape)=>{const b=shape(g,heuvelGeo,kleur,x,.022+toeval()*.012,z,.05+toeval()*.03,.012,.035);b.rotation.y=toeval()*TAU;return b;};

 // Een dik pak sneeuw met een zachte rand; de gekleurde dakrand blijft eronder zichtbaar.
 function dak(g,roof,breed,diep,{box,ball}){
  if(!winter)return;kaal(roof);const laag=new T.Group();laag.position.copy(roof.position);laag.rotation.copy(roof.rotation);g.add(laag);
  const kant=Math.sign(roof.rotation.z)||0,leg=m=>{kaal(m).userData.roof=true;return m;};
  leg(box(laag,breed+(kant?.02:-.1),.15,diep-.14,WIT,kant*.07,.12,0));
  const rij=(x,z,rx,rz)=>leg(ball(laag,1,WIT,x,.12,z)).scale.set(rx,.095,rz),nz=Math.ceil(diep/.34),nx=Math.ceil(breed/.34);
  for(let i=0;i<nz;i++){const z=-diep/2+.3+i*(diep-.6)/(nz-1);if(kant<=0)rij(breed/2-.07,z,.12+i*3%4*.018,.36);if(kant>=0)rij(-breed/2+.07,z,.12+i*3%4*.018,.36);}
  for(let i=0;i<nx;i++){const x=-breed/2+.28+i*(breed-.56)/(nx-1);rij(x,diep/2-.09,.36,.12+i*3%4*.018);}
 }
 function ijspegels(g,w,h,{shape}){
  if(!winter)return;for(let x=-w/2+.12,i=0;x<w/2-.05;x+=.21,i++){if(Math.abs(x)<.3)continue;const lang=.12+(i*7%5)*.035,p=kaal(shape(g,L.cone,'#dceffc',x,h-lang/2,.09,.032,lang,.032));p.rotation.x=Math.PI;}
 }

 // Zomerse zonnebloemen, herfstpompoenen of gewoon bloemetjes langs de huizen.
 function perk(root,x,z,j,{ball,box,cyl}){
  if(S.id==='zomer'&&j%2===0){box(root,.03,.55,.03,'#5c8d3f',x,.3,z);const b=cyl(root,.13,.03,'#ffc928',x,.6,z+.02);b.rotation.x=1.15;const m=cyl(root,.065,.04,'#7a4a2a',x,.61,z+.035);m.rotation.x=1.15;return;}
  if(S.id==='herfst'&&j%2===0){pompoen(root,x,z,.13+j*.008,{ball,cyl});return;}
  ball(root,.12,S.struik,x,.08,z);ball(root,.055,S.bloem[j%2],x,.19,z);
 }
 function pompoen(g,x,z,r,{ball,cyl},y=0){for(let i=0;i<3;i++){const a=i*TAU/3;ball(g,r,i?'#e07b28':'#eb8d35',x+Math.cos(a)*r*.38,y+r*.78,z+Math.sin(a)*r*.38).scale.y=r*.82;}cyl(g,r*.14,r*.5,'#6f7d3c',x,y+r*1.7,z);}
 function sneeuwpop(g,x,z,m,{ball,cyl,box,shape}){
  const p=new T.Group();p.position.set(x,0,z);p.scale.setScalar(m);p.rotation.y=.46;g.add(p);
  ball(p,.34,WIT,0,.28,0);ball(p,.25,WIT,0,.74,0);ball(p,.18,WIT,0,1.08,0);
  kaal(shape(p,L.ring,'#d8434f',0,.93,0,.17,.17,.3)).rotation.x=Math.PI/2;box(p,.08,.26,.05,'#d8434f',.13,.8,.2);
  cyl(p,.2,.03,'#3a3646',0,1.22,0);cyl(p,.13,.2,'#3a3646',0,1.33,0);
  kaal(shape(p,L.cone,'#e0943f',0,1.07,.25,.035,.2,.035)).rotation.x=Math.PI/2;
  for(const q of [-.065,.065])ball(p,.022,'#3a3646',q,1.13,.16);for(let i=0;i<3;i++)ball(p,.025,'#3a3646',0,.66+i*.09,.245);
  for(const q of [-1,1]){const arm=box(p,.42,.03,.03,'#7d5a40',q*.38,.86,0);arm.rotation.z=q*.45;}
 }
 // De drie plekjes uit TownRules krijgen elk seizoen iets anders.
 function plekje(g,x,z,i,d){
  const {ball,box,cyl,shape}=d;
  if(winter)return sneeuwpop(g,x,z,1+i%2*.12,d);
  if(S.id==='lente'){cyl(g,.34,.26,'#b98058',x,.13,z);cyl(g,.36,.05,'#d6a47a',x,.27,z);for(let k=0;k<9;k++){const a=k*2.4,q=.09*Math.sqrt(k),xx=x+Math.cos(a)*q,zz=z+Math.sin(a)*q,h=.5+k%3*.05;box(g,.025,.3,.025,'#5fa052',xx,h-.13,zz);ball(g,.07,['#f2668f','#ffd84f','#b48be8'][k%3],xx,h+.05,zz).scale.y=.095;}return;}
  if(S.id==='zomer'){cyl(g,.035,1.7,'#fff3df',x,.85,z);shape(g,L.cone,['#ff8a5c','#4fb9c9','#f2668f'][i%3],x,1.75,z,.7,.34,.7);cyl(g,.71,.05,'#fff3df',x,1.55,z);ball(g,.07,'#ffd23f',x,1.97,z);box(g,.42,.24,.26,'#5fb8cf',x+.1,.14,z+.12);box(g,.44,.06,.28,'#fff7ea',x+.1,.28,z+.12);ball(g,.13,'#ffd23f',x-.24,.13,z+.12);return;}
  box(g,.66,.34,.42,'#dcb65c',x,.17,z-.02);for(const q of [-.18,.18])box(g,.04,.35,.43,'#b98a3c',x+q,.175,z-.02);pompoen(g,x-.12,z,.17,d,.34);pompoen(g,x+.18,z+.02,.12,d,.34);pompoen(g,x+.4,z+.2,.15,d);
 }

 function aankleding(root,d){
  const {ball,box,cyl,shape}=d;zaad=7;
  R.SEIZOENSPLEKKEN.forEach((p,i)=>plekje(root,p.x/100,p.y/100,i,d));
  if(winter){
   const hoop=(x,z,r,h)=>kaal(shape(root,breedGeo,WIT,x,-.01,z,r,h,r*(.8+toeval()*.4)));
   // Opgeschoven sneeuw langs de paden; kruisingen en deuren blijven vrij.
   for(const [ax,az,bx,bz] of stukken){const l=Math.hypot(bx-ax,bz-az);if(l<.1)continue;const nx=(bz-az)/l,nz=(ax-bx)/l,draai=Math.atan2(bx-ax,bz-az);
    for(let s=.2;s<l;s+=.4)for(const kant of [-1,1]){const q=kant*(.66+toeval()*.1),x=ax+(bx-ax)*s/l+nx*q,z=az+(bz-az)*s/l+nz*q;const ux=nz*.34,uz=-nx*.34;if(vrij(x,z,.6)&&vanPad(x+ux,z-uz)>.58&&vanPad(x-ux,z+uz)>.58){const h=kaal(shape(root,heuvelGeo,WIT,x,-.01,z,.17+toeval()*.12,.09+toeval()*.07,.42+toeval()*.2));h.rotation.y=draai+(toeval()-.5)*.22;}}}
   strooi(150,1.1,(x,z)=>hoop(x,z,.4+toeval()*.8,.05+toeval()*.1));
   // Schaatsbaan op de vijver.
   const px=R.POND.x/100,pz=R.POND.y/100;for(let i=0;i<16;i++){const a=toeval()*TAU,q=.25+toeval()*.55,s=kaal(box(root,.35+toeval()*.6,.004,.018,WIT,px+Math.cos(a)*R.POND.rx/100*q,.048,pz+Math.sin(a)*R.POND.ry/100*q));s.rotation.y=toeval()*TAU;}
   sneeuwpop(root,px-1.05,pz-1,.9,d);
   for(const b of R.BENCHES)kaal(shape(root,heuvelGeo,WIT,b.x/100,.385,b.y/100,.43,.1,.14));
   return;
  }
  const bloempje=(x,z,kleur,h=.16)=>{box(root,.018,h,.018,'#5f9b4b',x,h/2,z);ball(root,.045,kleur,x,h+.02,z);};
  if(S.id==='lente'){
   strooi(210,.75,(x,z,i)=>{for(let k=0;k<3;k++)bloempje(x+(toeval()-.5)*.4,z+(toeval()-.5)*.4,['#f2668f','#ffd84f','#b48be8','#fff6f0'][i%4],.14+toeval()*.1);});
   const plas=new T.MeshStandardMaterial({color:'#a5cfdd',roughness:.12,metalness:.15});
   for(const [ax,az,bx,bz] of stukken){const l=Math.hypot(bx-ax,bz-az);for(let s=1.1;s<l-.6;s+=2.1+toeval()*2.4){const x=ax+(bx-ax)*s/l+(toeval()-.5)*.35,z=az+(bz-az)*s/l+(toeval()-.5)*.35;for(let k=0;k<2;k++)shape(root,heuvelGeo,plas,x+k*.17,.016,z+k*.08,.27-k*.08,.008,.17-k*.04);}}
  }else if(S.id==='zomer'){
   strooi(230,.75,(x,z,i)=>{for(let k=0;k<3;k++)bloempje(x+(toeval()-.5)*.4,z+(toeval()-.5)*.4,['#ffffff','#ffd23f','#f0605a'][i%3],.1+toeval()*.08);});
  }else{
   const kleuren=S.bomen.flat();for(let i=0;i<620;i++){const x=.5+toeval()*(R.WIDTH/100-1),z=.8+toeval()*(R.HEIGHT/100-1.3);if(R.walkable(x*100,z*100))blad(root,x,z,kleuren[i%kleuren.length],shape);}
   strooi(46,.8,(x,z,i)=>{for(let k=0;k<14;k++){const a=toeval()*TAU,q=toeval()*.34;blad(root,x+Math.cos(a)*q,z+Math.sin(a)*q,kleuren[(i+k)%kleuren.length],shape).position.y=.03+(.34-q)*.22;}});
  }
 }

 // --- weer: één puntenwolk rond de speler die volledig op de videokaart beweegt ---
 const SOORT={winter:0,lente:1,herfst:2,zomer:3}[S.id],AANTAL=[2600,2200,420,130][SOORT],DOOS=new T.Vector3(40,10,40);
 const KLEUREN=[['#ffffff'],['#eef8ff'],['#d9762b','#9c2f2f','#e8b23c','#b5502a'],['#ff9ec4','#fff3b0','#8fc7f2','#ffb35c']][SOORT];
 const rustig=matchMedia('(prefers-reduced-motion: reduce)');let wolk=null,zon=null;
 function weer(scene,licht){
  zon=licht;const geo=new T.BufferGeometry(),plek=[],eigen=[],tint=[],c=new T.Color();
  for(let i=0;i<AANTAL;i++){plek.push(toeval(),toeval(),toeval());eigen.push(toeval(),toeval(),toeval());c.set(KLEUREN[i%KLEUREN.length]).convertLinearToSRGB();tint.push(c.r,c.g,c.b);}
  geo.setAttribute('position',new T.Float32BufferAttribute(plek,3));geo.setAttribute('eigen',new T.Float32BufferAttribute(eigen,3));geo.setAttribute('tint',new T.Float32BufferAttribute(tint,3));
  const stof=new T.ShaderMaterial({transparent:true,depthWrite:false,defines:{SOORT},uniforms:{tijd:{value:0},midden:{value:new T.Vector3()},doos:{value:DOOS},kracht:{value:1},px:{value:60}},
   vertexShader:`uniform float tijd,px;uniform vec3 midden,doos;attribute vec3 eigen,tint;varying vec3 vTint;varying float vHoek,vKlap;
void main(){
 vec3 p=position*doos;float f=eigen.y*6.283,maat;vHoek=0.;vKlap=1.;vTint=tint;
#if SOORT==0
 p+=vec3(sin(tijd*.7+f)*.35+tijd*.22,-tijd*(.6+eigen.x*.6),cos(tijd*.5+f)*.3);maat=.07+.11*eigen.z*eigen.z;
#elif SOORT==1
 p+=vec3(-tijd*1.1,-tijd*(8.+eigen.x*2.),0.);maat=.55;
#elif SOORT==2
 p+=vec3(sin(tijd*.9+f)*.7+tijd*.35,-tijd*(.45+eigen.x*.35),cos(tijd*.7+f)*.5);maat=.19+.09*eigen.z;vHoek=f+tijd*(eigen.z-.5)*3.;vKlap=.35+.65*abs(cos(tijd*1.7+f));
#else
 p+=vec3(sin(tijd*.31+f)*2.2+sin(tijd*1.3+f*3.)*.25,0.,cos(tijd*.27+f*2.)*2.2);maat=.24+.08*eigen.z;vHoek=sin(tijd*.8+f)*.5;vKlap=.25+.75*abs(sin(tijd*(7.+eigen.x*3.)+f));
#endif
 p.xz=mod(p.xz-midden.xz+doos.xz*.5,doos.xz)-doos.xz*.5+midden.xz;p.y=mod(p.y,doos.y);
#if SOORT==3
 p.y=.45+eigen.x*1.3+sin(tijd*1.9+f)*.18;
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=maat*px;
}`,
   fragmentShader:`uniform float kracht;varying vec3 vTint;varying float vHoek,vKlap;
void main(){
 vec2 q=gl_PointCoord*2.-1.;float s=sin(vHoek),c=cos(vHoek);q=mat2(c,-s,s,c)*q;float a;vec3 k=vTint;
#if SOORT==0
 a=smoothstep(1.,.45,length(q));
#elif SOORT==1
 a=smoothstep(.07,.02,abs(q.x+q.y*.1))*smoothstep(1.,.3,abs(q.y))*.75;
#elif SOORT==2
 q.y/=vKlap;a=smoothstep(.06,-.02,abs(q.y)-.55*(1.-q.x*q.x));k*=1.-.25*smoothstep(.09,.03,abs(q.y));
#else
 vec2 v=vec2(abs(q.x)/vKlap,q.y);float boven=length((v-vec2(.5,-.25))/vec2(.46,.5)),onder=length((v-vec2(.38,.38))/vec2(.34,.36));
 a=smoothstep(1.,.85,min(boven,onder));k=mix(k,vec3(1.),smoothstep(.5,.3,min(boven,onder))*.5);
 float lijf=smoothstep(.09,.05,abs(q.x))*smoothstep(.62,.55,abs(q.y));k=mix(k,vec3(.35,.25,.3),lijf);a=max(a,lijf);
#endif
 a*=kracht;if(a<.02)discard;gl_FragColor=vec4(k,a);
}`});
  wolk=new T.Points(geo,stof);wolk.name='weer';wolk.frustumCulled=false;wolk.renderOrder=5;wolk.raycast=()=>{};wolk.userData.zon=licht.intensity;scene.add(wolk);
 }
 // Lentebuien komen en gaan; de andere seizoenen hebben altijd iets in de lucht.
 let fase=.6;const bui=t=>SOORT===1?Math.max(0,Math.min(1,Math.sin(t*TAU/52+fase)*2.2+.35)):1;
 // Sneeuw en regen kan de speler zelf stilzetten; de keuze blijft op dit apparaat bewaard.
 const SLEUTEL='catwalk-sterren-neerslag',NEERSLAG=[{naam:'Sneeuw',icoon:'🌨️',begint:'Het begint te sneeuwen! ❄️',stopt:'Het stopt met sneeuwen. ⛅',droog:'Wat een pak sneeuw! Lekker wandelen ⛄'},{naam:'Regen',icoon:'🌧️',begint:'Daar komt een buitje aan! ☔',stopt:'Het blijft lekker droog. ⛅',droog:'Lekker droog! Alles staat in bloei 🌷'}][SOORT]||null;
 let aan=true;try{aan=localStorage.getItem(SLEUTEL)!=='uit';}catch(e){/* geen opslag */}
 let sterkte=!NEERSLAG||aan?1:0,vorige=0;
 const neerslag=()=>NEERSLAG&&!rustig.matches?{...NEERSLAG,aan}:null;
 function wisselNeerslag(){
  aan=!aan;try{localStorage.setItem(SLEUTEL,aan?'aan':'uit');}catch(e){/* geen opslag */}
  if(aan)fase=-.16-performance.now()/1000*TAU/52; // een nieuwe bui begint meteen
  return neerslag();
 }
 function tik(midden,pixelsPerEenheid){
  if(!wolk)return;const u=wolk.material.uniforms,t=performance.now()/1000,stap=Math.min(t-vorige,.1)/1.5;vorige=t;
  if(NEERSLAG)sterkte=Math.max(0,Math.min(1,sterkte+(aan?stap:-stap)));const k=rustig.matches?0:bui(t)*sterkte;
  wolk.visible=k>0;u.tijd.value=t;u.midden.value.copy(midden);u.px.value=pixelsPerEenheid;u.kracht.value=k;
  if(SOORT===1)zon.intensity=wolk.userData.zon*(1-.3*k);
 }
 return {S,winter,kaal,sneeuwmateriaal,boom,dak,ijspegels,perk,aankleding,weer,tik,neerslag,wisselNeerslag,debug:()=>({seizoen:S.id,deeltjes:wolk?.visible?AANTAL:0,kracht:wolk?.material.uniforms.kracht.value})};
})();
