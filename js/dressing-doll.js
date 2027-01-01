/* Detailed 3D star for the fitting room. The saved look and outfit are the only source;
   every section (body, head, accessories, props) is rebuilt only when its own choice changes. */
const DressingDoll=(()=>{
 const K=DressingKit,{T,sin,cos,sqrt,PI,pow,exp,TAU,V,sides,mix,clamp,tint,mat,group,mesh,oval,surface,profile,cord,strand,rod,ring,star,bow,many,cloth,plain,colour}=K;
 const HEAD_Y=2.548,WAIST=1.392;

 /* ---------- what each garment is made of ---------- */
 const TOPS={
  tshirt:{sleeve:'short'},tank:{sleeve:'none',straps:1},sweater:{sleeve:'long',fit:'over',rib:1},hoodie:{sleeve:'long',fit:'over',rib:1,hood:1,laces:1},
  polo:{sleeve:'short',collar:1,buttons:3},cardigan:{sleeve:'long',fit:'over',open:1,buttons:4,pockets:1},sportshirt:{sleeve:'short',fit:'loose',stripes:1},
  trackjacket:{sleeve:'long',fit:'over',rib:1,zip:1,stand:1,stripes:1},turtleneck:{sleeve:'long',fit:'over',rib:1,roll:1},
  puffer:{sleeve:'long',fit:'over',quilt:1,zip:1,stand:1},blouse:{sleeve:'long',collar:1,buttons:5},tuxedo:{sleeve:'long',fit:'coat',open:1,lapels:1,shirt:1},
  raincoat:{sleeve:'long',fit:'coat',hood:1,buttons:4,pockets:1},leather:{sleeve:'long',fit:'over',open:1,lapels:1,zips:1},
  spacesuit:{sleeve:'long',fit:'over',rib:1,stripes:1,panel:1,neckring:1},hero:{sleeve:'long',emblem:1},pirateshirt:{sleeve:'wide',collar:1,ruffles:1},
  leotard:{sleeve:'short',full:1},bare_left:{sleeve:'puff',bare:[1]},bare_right:{sleeve:'puff',bare:[-1]},bare_both:{sleeve:'none',bare:[-1,1]},
 };
 const DRESSES={
  aline:{sleeve:'short',skirt:'aline'},fitted:{sleeve:'none',straps:1,skirt:'fitted'},sundress:{sleeve:'none',straps:1,skirt:'aline'},ballgown:{sleeve:'puff',fancy:1,skirt:'ballgown'},princess:{sleeve:'puff',fancy:1,skirt:'princess'},
  witch:{sleeve:'wide',skirt:'witch'},mermaid:{sleeve:'none',straps:1,skirt:'mermaid'},
  bare_left:{sleeve:'puff',bare:[1],skirt:'aline'},bare_right:{sleeve:'puff',bare:[-1],skirt:'aline'},bare_both:{sleeve:'none',bare:[-1,1],skirt:'aline'},
  skisuit:{sleeve:'long',fit:'loose',stand:1,zip:1,stripes:1,pants:'skipants'},puffsuit:{sleeve:'long',fit:'loose',quilt:1,stand:1,zip:1,pants:'skipants'},retrosuit:{sleeve:'long',fit:'loose',stand:1,zip:1,stripes:1,pants:'skipants'},
  overall:{sleeve:'short',bib:1,pants:'pants'},onesie:{sleeve:'long',fit:'loose',hood:1,belly:1,zip:1,pants:'joggers'},jumpsuit:{sleeve:'long',collar:1,pants:'wideleg'},swimsuit:{sleeve:'short',full:1,pants:'swim'},
 };
 const PANTS={pants:{end:.231},joggers:{end:.231,cuff:1,wide:.178},shorts:{end:.786,seam:1},sportshorts:{end:.86,stripe:1},legging:{end:.2,slim:1},wideleg:{end:.12,wide:.27,seam:1},swim:{end:.96},under:{end:.93},skipants:{end:.29,wide:.205,over:1},skibib:{end:.29,wide:.205,over:1}};
 const SKIRTS={
  aline:{len:.64,rad:.671,folds:14},skirt:{len:.52,rad:.588,folds:14},pleated:{len:.5,rad:.6,folds:22,sharp:1},ballgown:{len:.79,rad:.782,folds:14,tiers:3,power:.76},
  princess:{len:.72,rad:.72,folds:18,tiers:2},tutu:{len:.46,rad:.8,folds:26,tiers:3,power:.55},witch:{len:.84,rad:.7,folds:11,jagged:1},mermaid:{len:1.03,rad:.5,folds:12,tail:1},fitted:{len:.65,rad:.36,slim:1},
 };
 const BOOTS={boot:.434,rainboot:.45,snowboot:.42,monster:.4,spaceboot:.45,pirateboot:.47,...DressingSki.BOOTS},LOW=['sneaker','heels','dress','ballet','flipflop','clog','sandal','bunny','elf','platform','pumps','strappy','bowheels'];
 const HAIR=['kort','bob','bob_pony','lang','lang_pony','staart','staartjes','kort_krul','krullen','zijstaart','vlechten','knot','afro_puffs','golvend','afro','spacebuns','zijvlecht','halfop','opgestoken','kroonvlecht'];
 const MAKEUP={mk_eyes:['eyeshadow'],mk_lips:['lips'],mk_blush:['blush'],mk_face:['freckles','facestars','whiskers','facehearts','faceflower','faceglitter','lightning','beard']};
 function supports(it){
  const s=it.shape,map={top:TOPS,dress:DRESSES,coat:ClothingDesigns.COATS};if(it.cat==='bg')return true;if(map[it.cat])return !!map[it.cat][s];
  if(it.cat==='bottom')return !!(PANTS[s]||SKIRTS[s]);if(it.cat==='shoes')return !!BOOTS[s]||LOW.includes(s);if(it.cat==='hair')return HAIR.includes(s);
  return MAKEUP[it.cat]?MAKEUP[it.cat].includes(s):DressingProps.supports(it);
 }

 /* ---------- body outline: accessories read this to stay on top of the clothes ---------- */
 const NECKLINE=[[1.875,.126,.133],[1.855,.245,.173],[1.792,.301,.197],[1.665,.315,.207]];
 const FIT={
  tight:[...NECKLINE,[1.47,.266,.19],[1.386,.261,.196],[1.345,.262,.196]],loose:[...NECKLINE,[1.47,.305,.222],[1.386,.318,.233],[1.32,.335,.245]],
  over:[...NECKLINE,[1.47,.319,.243],[1.386,.36,.257],[1.337,.36,.26]],coat:[...NECKLINE,[1.47,.325,.247],[1.386,.36,.264],[1.2,.392,.302],[1.02,.425,.336],[.92,.436,.345]],
 };
 const LONGER={knee:.8,midi:1.0,maxi:1.22},SLIM={normal:.65,midi:.88,maxi:1.19};
 // A fitted skirt follows hips and legs and leaves just enough room for the legs and boots inside.
 const SHEATH=[[WAIST,.262,.197],[1.32,.306,.22],[1.23,.345,.23],[1.12,.365,.228],[.96,.363,.219],[.8,.353,.21],[.64,.346,.205],[.48,.35,.206],[.32,.358,.213],[.2,.362,.22]];
 // A longer dress keeps its flare: the hem moves down and only opens up a little further.
 const skirtFor=(kind,len)=>{const def=SKIRTS[kind];if(def.slim)return {...def,len:SLIM[len]||def.len,short:def.len};if(!LONGER[len])return def;const to=Math.max(LONGER[len],def.len+.09*(1+Object.keys(LONGER).indexOf(len)));return {...def,len:to,rad:def.rad+.17*(to-def.len),short:def.len};};
 // High boots need a little more room at the bottom.
 const sheath=(sk,y)=>at(SHEATH,y).map(q=>q+(sk.boots?.034*clamp((.62-y)/.16):0));
 const HIPS=[[1.4,.286,.214],[1.3,.34,.228],[1.174,.362,.215],[1,.366,.21],[.3,.35,.2]];
 function at(rows,y){for(let i=1;i<rows.length;i++){const [a,aw,ad]=rows[i-1],[b,bw,bd]=rows[i];if(y>=b)return [mix(aw,bw,clamp((a-y)/(a-b))),mix(ad,bd,clamp((a-y)/(a-b)))];}const l=rows[rows.length-1];return [l[1],l[2]];}
 function skirtAt(sk,y){
  if(!sk)return null;const v=clamp((WAIST-y)/sk.len);if(y<WAIST-sk.len)return null;if(sk.slim)return sheath(sk,y).map(q=>q+.006);const rad=skirtRadius(sk,v)+.03+.04*v;return [rad,rad*depthAt(sk,v)];
 }
 const depthAt=(sk,v)=>sk.tail?.66+.2*v**4:.735+.126*v;
 const skirtRadius=(sk,v)=>sk.tail?(v<.75?.262+.1*sin(clamp(v/.22)*PI/2):.362+(sk.rad-.362)*((v-.75)/.25)**1.6):.255+(sk.rad-.255)*v**(sk.power||.97);

 /* ---------- face ---------- */
 function faceKit(look){
  const jaw=y=>FaceFeatures.jaw(look.face,y*.45);
  const width=y=>jaw(y)*.564*sqrt(Math.max(.00001,1-(y/.601)**2))*(1+.042*exp(-((y+.22)**2)/.022)-.13*clamp((-y-.28)/.32));
  const z=(x,y)=>.525*sqrt(Math.max(.0001,1-(y/.601)**2))*sqrt(Math.max(.001,1-(x/width(y))**2))+.037*exp(-((y+.31)**2)/.044);
  return {width,z};
 }
 function headModel(r,s,p,get){
  const head=group(r.head),look=p.look,v=FaceFeatures.normalize(look),face=r.face=faceKit(v),fz=face.z,skinColor=r.skinColor;head.scale.set(...FaceFeatures.scale(v.face),1);
  s.head=head;const skin=mat(skinColor,.77),base=skin.color.clone(),blushItem=get('mk_blush'),rose=new T.Color(blushItem?colour(blushItem):'#f35365'),strength=blushItem?.82:.34;
  const blush=(x,y,a,b)=>exp(-(x*x/a**2+y*y/b**2));
  surface(head,mat('#ffffff',.74),112,68,(u,t)=>{
   const a=(u-.5)*TAU,y=.601*cos(PI*t),x=face.width(y)*sin(a),z=.525*sin(PI*t)*cos(a)+.037*exp(-((y+.31)**2)/.044),f=clamp(2*cos(a)),dx=Math.abs(x);
   const c=base.clone().lerp(rose,f*(strength*blush(dx-.325,y+.226,.122,.072)+.1*blush(x,y+.21,.09,.06))).multiplyScalar(1-.31*f*blush(dx-.235,y+.055,.16,.135)-.22*clamp((y-.14)*4)-.09*clamp((-y-.25)*3));
   return [x,y,z,c];
  }).name='skull';
  const dark=mat('#2a111e',.72),brows=mat(tint(FaceFeatures.browColor({...v,hairColor:look.hairColor}),-.28)),white=mat('#fff9f9',.25),glint=new T.MeshBasicMaterial({color:0xffffff}),iris=new T.Color((EYES.find(e=>e.id===look.eyes)||EYES[0]).c);
  const shape={round:[1,1],almond:[1.1,.74],wide:[1.1,1.12],soft:[.96,.86]}[v.eyeShape],shadow=get('mk_eyes'),earSkin=mat(tint(skinColor,-.17)),glow=new T.Color();
  for(const side of sides){
   oval(head,skin,side*.544,-.148,.005,.089,.129,.072);oval(head,earSkin,side*.563,-.146,.053,.046,.078,.023);
   const x=side*.225,y=-.080,eye=group(head,x,y,fz(x,y)-.022);eye.rotation.y=side*.375;eye.rotation.x=.07;eye.rotation.z=v.eyeShape==='almond'?side*.12:0;
   const ball=group(eye);ball.scale.set(...shape,1);s.eyes.push({node:ball,open:shape[1]});
   if(shadow){const lid=mat(colour(shadow),.55);lid.transparent=true;lid.opacity=.85;oval(eye,lid,side*.012,.045*shape[1],-.012,.172*shape[0],.158*shape[1],.05);
    if(shadow.deco==='glitter'){const shine=new T.MeshBasicMaterial({color:'#fffdf2'});for(let i=0;i<9;i++){const a=-1.1+i*.28;star(eye,shine,sin(a)*.17*shape[0],.05+cos(a)*(.145+.018*(i%2))*shape[1],.035,.012+.006*(i%3));}}}
   oval(ball,white,0,0,0,.144,.146,.058);
   const ix=-side*.012,iy=.004;
   surface(ball,mat('#fff',.36),56,22,(u,t)=>{const a=u*TAU,dx=sin(a)*t,dy=cos(a)*t,light=clamp(.72-dy*.72)*(.91+.09*sin(34*a)),c=iris.clone().multiplyScalar(light*2.34).lerp(glow.set('#1d0d24'),clamp((t-.82)*9));return [ix+.113*dx,iy+.131*dy,.036+.038*(1-t*t),c];});
   oval(ball,dark,ix,.014,.061,.074,.089,.019);oval(ball,glint,ix-.038,.055,.076,.027);oval(ball,glint,ix+.05,-.049,.079,.014);
   strand(ball,dark,[[-side*.144,-.005,.008],[-side*.123,.077,.022],[0,.145,.024],[side*.105,.112,.017],[side*.166,.042,.006],[side*.189,.05,.003]],t=>.002+.016*sin(PI*t)**.6);
   for(let j=0;j<3;j++){const a=.5+j*.26,dx=side*.142*sin(a),dy=.14*cos(a);strand(ball,dark,[[dx,dy,.021],[dx+.028*side,dy+.017,.022],[dx+side*(.035+.012*j),dy+.055-.008*j,.026]],t=>.014*(1-t)+.001);}
   const arc={soft:[.125,.168,.158,.12],straight:[.142,.15,.15,.142],arched:[.112,.178,.192,.122],bold:[.125,.17,.162,.122]}[v.brows],thick=v.brows==='bold'?1.6:1;
   strand(head,brows,[.096,.18,.272,.343].map((bx,i)=>{const by=arc[i]+(v.eyeShape==='wide'?.02:0);return [bx*side,by,fz(bx,by)+.006];}),t=>(.001+.019*pow(sin(PI*t),.52)*(1.3-.76*t))*thick);
  }
  const n=FaceFeatures.noseSize(v.nose);oval(head,skin,0,-.209,fz(0,-.209)-.022,.052*n[0]/.025,.042*n[1]/.031,.044*n[2]/.025).name='nose';
  mouth(head,v,get('mk_lips'),fz);facePaint(head,get('mk_face'),fz,skinColor);
  const hairItem=get('hair')||ITEM_BY_ID.hair_lang;
  if(!p.skipHair)hairModel(r,s,head,p,hairItem,get('hat'));
  // Bands, clips and crowns rest on top of voluminous hair instead of inside it.
  r.volume=look.hairParts?({curls:1.06,crop:1.07,afro:1.27}[look.hairParts.top]||1):{kort:1.07,kort_krul:1.1,krullen:1.14,afro:1.27}[hairItem.shape]||1;
  for(const slot of ['hat','ears','glasses'])if(get(slot)&&(slot!=='ears'||get('hat')?.shape!=='hood'))DressingProps.build(r,s,head,get(slot));
 }
 function mouth(head,v,item,fz){
  const m=mat(item?colour(item):'#9f4141',item?.3:.6),thick=item?1.75:1;
  if(v.mouth==='open'){
   const inside=mat('#6d2537'),tongue=mat('#ee8490'),teeth=mat('#fffaf4',.3);
   surface(head,inside,30,10,(u,t)=>{const a=u*TAU,x=.1*sin(a)*t,y=-.338+(cos(a)>0?.022:.07)*cos(a)*t;return [x,y,fz(x,y)+.006];});
   oval(head,tongue,0,-.377,fz(0,-.377)-.002,.048,.022,.012);oval(head,teeth,0,-.325,fz(0,-.325)+.001,.064,.011,.009);
   cord(head,m,Array.from({length:18},(_,i)=>{const a=i/18*TAU,x=.102*sin(a),y=-.338+(cos(a)>0?.024:.072)*cos(a);return [x,y,fz(x,y)+.008];}),.009*thick,true);return;
  }
  const w={smile:1,small:.62,wide:1.42}[v.mouth],curve=v.mouth==='wide'?1.35:1;
  const line=[[-.128,0],[-.08,-.027],[0,-.037],[.084,-.027],[.124,0]].map(([x,y])=>{const yy=-.316+y*curve;return [x*w,yy,fz(x*w,yy)+.006];});
  strand(head,m,line,t=>(.003+.010*sin(t*PI)**.45)*thick);
  if(item)for(const side of sides)oval(head,m,side*.026,-.338,fz(side*.026,-.338)+.004,.034,.014,.014);
 }
 function facePaint(head,item,fz,skinColor){
  if(!item)return;const c=mat(colour(item),.5),put=(x,y,off=.004)=>[x,y,fz(x,y)+off];
  const turned=(o,x)=>{o.rotation.y=Math.asin(clamp(Math.abs(x)/.6))*Math.sign(x);return o;};
  for(const side of sides){
   if(item.shape==='freckles')for(let j=0;j<7;j++)oval(head,c,...put(side*(.23+.03*j%.17),-.235-.028*(j*2%3),0),.0105);
   if(item.shape==='facestars')for(const [x,y,s] of [[.37,-.2,.05],[.42,-.09,.028],[.3,-.27,.024]])turned(star(head,c,...put(side*x,y),s),side*x);
   if(item.shape==='facehearts')for(const [x,y,s] of [[.37,-.21,.043],[.43,-.12,.024]])turned(K.heart(head,c,...put(side*x,y),s),side*x);
   if(item.shape==='whiskers')for(let j=0;j<3;j++)cord(head,c,[put(side*.17,-.25-j*.03,.006),put(side*.3,-.235-j*.045,.012),put(side*.42,-.2-j*.06,.03)],.0055);
   if(item.shape==='faceglitter'){const shine=mat(colour(item),.2,.3);for(let j=0;j<11;j++){const x=side*(.25+.21*((j*37%11)/11)),y=-.3+.2*((j*53%11)/11);turned(star(head,shine,...put(x,y),.011+.007*(j%3)),x);}}
  }
  if(item.shape==='whiskers')oval(head,c,0,-.2,fz(0,-.2)+.018,.034,.025,.018);
  if(item.shape==='faceflower')turned(K.flower(head,c,mat(colour(item,1,'#ffd23f')),...put(.37,-.19,.012),.075),.37);
  if(item.shape==='lightning'){const s=new T.Shape();[[.02,.13],[-.06,-.01],[-.005,-.01],[-.03,-.13],[.065,.03],[.01,.03],[.05,.13]].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();turned(K.plate(head,c,s,.012,...put(.36,-.17,.008)),.36);}
  if(item.shape==='beard'){
   surface(head,mat(colour(item),.85),60,16,(u,t)=>{const x=mix(-.4,.4,u),top=-.385+.19*(x/.4)**2,bottom=-.62-.06*cos(x*3.6)+.13*(x/.4)**2,y=mix(top,bottom,t),k=.05*sin(PI*Math.min(1,t*1.3))*(1+.12*sin(u*70+t*5))*clamp((.4-Math.abs(x))*12);return [x,y,fz(x*.98,Math.max(y,-.56))+k];},false);
   for(const side of sides)strand(head,mat(tint(colour(item),-.12),.85),[put(0,-.268,.01),put(side*.08,-.262,.018),put(side*.17,-.3,.012)],t=>.004+.026*sin(PI*t)**.7,.8,1);
  }
 }

 /* ---------- hair ---------- */
 const RAINBOW=['#ef6f9b','#f5a34f','#f2d14c','#6cc58c','#5ba7e0','#9a78d8'];
 const HAT_COVERS=['cap','beanie','sunhat','bucket','swimcap','rainhat','bandana','witchhat','helmet','spacehelmet','santa','beret','piratehat','chefhat','hennin','classic','slouch','fisher','flaps','fur','gnome','hood','crochet',...DressingSki.HELMETS];
 function hairModel(r,s,head,p,item,hat){
  const look=p.look,h=look.hairParts&&HairParts.normalize(look.hairParts),covered=HAT_COVERS.includes(hat?.shape),bald=hat?.shape==='swimcap';
  let color,rainbow,nr=0;
  function paint(part){
   const id=h?.colors?.[part]||look.hairColor;
   color=(HAIR_COLORS.find(c=>c.id===id)||HAIR_COLORS[2]).c;rainbow=color==='rainbow';
  }
  paint('top');
  const tones=new Map(),tone=a=>{
   const c=tint(rainbow?RAINBOW[nr++%6]:color,a);
   if(!tones.has(c))tones.set(c,mat(c,.45));
   return tones.get(c);
  };
  const hair=()=>tone(rainbow?-.1:-.18),light=()=>tone(rainbow?-.03:-.055),ties=mat('#f595be',.42),gold=mat('#ffca55',.3,.22);
  const hue=t=>rainbow?new T.Color(RAINBOW[Math.min(5,Math.floor(t*6))]):new T.Color(tint(color,-.135)),lift=look.hairline==='high'?-.15:0,peak=look.hairline==='peak'?.2:0;
  // The parting runs over the crown; every ridge follows the sweep to the ear.
  function cap({wisps=true}={}){
   for(const side of sides){
    const panel=(t,v)=>{
     const swept=1.023+.86*t*t+.115*t+lift*(1-t)**2+peak*exp(-((t/.13)**2)),start=-2.56-.31*t,a=mix(swept,start,v),phase=(a-.83*t*t-.14*t)*32;
     const rise=1-.058*exp(-t*t/.003)+.023*sin(phase)+.004*cos(phase*4)+.003*cos(phase*7),phi=t*PI/2,R=cos(phi)*rise,lum=.90+.091*sin(phase)+.04*sin(phase*4)+.025*cos(phase*9);
     const k=covered&&hat.shape!=='spacehelmet'?.955:1;return [side*.622*k*sin(phi)*rise,.018+.697*k*R*cos(a),.613*k*R*sin(a)-.043,hue(t).multiplyScalar(lum)];
    };
    surface(head,mat('#fff',.47),112,44,(u,v)=>panel(v,u),false).name='hair-cap';
    surface(head,hair(),56,5,(u,v)=>{const [x,y,z]=panel(u,0);return [x*(1-.18*v),y*(1-.24*v),z*(1-.23*v)];},false);
    strand(head,light(),Array.from({length:14},(_,i)=>panel(.012+i*.062,0).slice(0,3)),v=>.008+.038*pow(sin(PI*v),.55),1,1);
    if(wisps)strand(head,light(),[[.47,.202,.274],[.54,-.05,.27],[.536,-.28,.197],[.504,-.42,.206],[.53,-.534,.237]].map(([x,y,z])=>[x*side,y,z]),v=>.042*(1-v**1.5)+.001,1,1);
   }
  }
  // Loose locks from the crown; from/to choose the part between temple (0) and nape (8).
  function locks(length,wave,{only,from=0,to=8}={}){
   for(const side of only||sides)for(let j=from;j<=to;j++){
    const a=j/8*1.58,X=.512*cos(a),Z=-.126-.423*sin(a),pts=Array.from({length:8},(_,k)=>{const v=k/7,w=(wave?.062:.012)*sin(9*v+j*.58);return [side*(X*(.72+.35*sin(v*2.7))+w),.31-length*(1+.046*sin(j*2.4))*v,Z+.037*cos(7*v)-.187*v*Math.min(1,length)];});
    strand(head,j%3===1?light():hair(),pts,v=>.004+.147*sin(PI*v)**.38,1,1);
   }
  }
  function tail(x,y,z,out,back,length,wave=.05,size=.14){
   const g=group(head,x,y,z);oval(g,ties,out*.03,0,back*-.03,.13,.13,.13);s.tails.push(g);
   for(let j=0;j<5;j++){const a=j/5*TAU,pts=Array.from({length:8},(_,k)=>{const v=k/7,open=.075*sin(PI*Math.min(1,v*1.1));return [out*(.05+.24*sin(v*2.1))+sin(a)*open+wave*sin(8*v+j*.7)*v,.05+.12*sin(PI*Math.min(1,v*2.2))*(1-v)-length*v**1.3+.02*cos(a),-back*(.05+.22*sin(v*2.1))+cos(a)*open];});strand(g,j%2?light():hair(),pts,v=>.004+size*sin(PI*v)**.42*(1-.25*v),1,1);}
  }
  function braid(points,size=.085){
   const curve=new T.CatmullRomCurve3(points.map(q=>new V(...q))),n=Math.max(6,Math.round(curve.getLength()/(size*.92))),g=group(head);
   for(let i=0;i<n;i++){const t=i/(n-1),q=curve.getPointAt(t),d=curve.getTangentAt(t),w=size*(1-.28*t);for(const side of sides){const o=oval(g,(i+(side>0))%2?light():hair(),q.x+side*w*.42*Math.abs(d.y),q.y+side*w*.3*d.x,q.z+w*.12,w*.72,w*.98,w*.78);o.rotation.z=Math.atan2(-d.x,-d.y)+side*.62;}}
   const e=curve.getPointAt(1);oval(g,ties,e.x,e.y-size*.55,e.z,size*.5,size*.34,size*.5);strand(g,hair(),[[e.x,e.y-size*.7,e.z],[e.x+.012,e.y-size*1.7,e.z+.01],[e.x-.008,e.y-size*2.8,e.z+.02]],v=>.002+size*.55*sin(PI*v)**.5,1,1);return g;
  }
  function bun(x,y,z,tilt,size=1,gem=false){
   const b=group(head,x,y,z);b.rotation.z=tilt;b.scale.setScalar(size);oval(b,ties,0,-.112,0,.223,.095,.231);
   surface(b,light(),88,34,(u,v)=>{const a=TAU*u,t=v*PI,w=sin(t)*(.26+.009*cos(16*a+6*t)+.002*cos(48*a+18*t));return [w*sin(a),.233*cos(t)+.064,w*cos(a)];});
   if(gem&&!hat)star(b,gold,.078*Math.sign(x||1),-.052,.243,.069);return b;
  }
  function coil(size){class Helix extends T.Curve{getPoint(t,o=new V()){const a=t*TAU*2.5,q=.35+.65*sin(PI*t)**.6;return o.set(sin(a)*size*.72*q,(t-.5)*size*2.7,cos(a)*size*.72*q);}}return new T.TubeGeometry(new Helix(),K.seg(26,15),size*.5,K.seg(6,4),false);}
  // Coils spread evenly over an ellipsoid; the face stays free.
  function curls(cx,cy,cz,rx,ry,rz,count,size,{face=true,low=-2,tight=false}={}){
   const places=[],shade=new T.Color(),ceiling=covered&&face?{beret:.42,hennin:.58,spacehelmet:9}[hat.shape]??.24:9;
   for(let i=0;i<count;i++){
    const y=1-2*(i+.5)/count,q=sqrt(1-y*y),a=i*2.39996,n=[q*sin(a),y,q*cos(a)],pt=[cx+n[0]*rx,cy+n[1]*ry,cz+n[2]*rz];
    if(face&&pt[2]>.02&&pt[1]<.36+.05*sin(i)&&Math.abs(pt[0])<.50+.12*clamp(-pt[1])+.2*pt[2])continue;if(pt[1]<low||pt[1]>ceiling)continue;
    const lean=.35*sin(i*1.9),down=[-n[0]*n[1]+lean*n[2],1-n[1]*n[1]+.08,-n[2]*n[1]-lean*n[0]];
    places.push({at:pt,aim:down,size:.85+.3*((i*7%10)/10),color:shade.set(rainbow?RAINBOW[i%6]:tint(color,-.2+.2*((i*13%10)/10))).clone()});
   }
   many(head,mat('#ffffff',.55),coil(tight?size*.8:size),places).name='curls';
  }
  function filler(cx,cy,cz,rx,ry,rz,face=true){const tuck=covered&&face&&hat.shape!=='spacehelmet';surface(head,mat(rainbow?RAINBOW[5]:tint(color,-.32),.7),48,20,(u,v)=>{const phi=u*TAU,front=Math.max(0,cos(phi)),open=Math.abs(phi>PI?phi-TAU:phi),e=clamp((open-Math.asin(Math.min(1,.64/rx))+.04)/.25),limit=face?mix(Math.acos(clamp((.38-cy)/ry)),2.5,e*e*(3-2*e)):PI,t=v*limit,q=tuck?clamp((cy+ry*cos(t)+.1)/.3):0;return [mix(cx+rx*sin(t)*sin(phi),.59*sin(t)*sin(phi),q),mix(cy+ry*cos(t),.02+.66*cos(t),q),mix(cz+rz*sin(t)*cos(phi),-.04+.56*sin(t)*cos(phi),q)];});}
  function fringe(kind){
   if(kind==='curls'){const places=[],hood=hat?.shape==='hood',low=covered&&!['beret','hennin','spacehelmet'].includes(hat.shape);/* under a brim the curls start lower */for(let row=0;row<2;row++)for(let i=0;i<9;i++){const f=(i/8-.5)*(hood?1.45:1.75),t=hood?1.1+row*.15:low?1.2+row*.1:.92+row*.24;places.push({at:[.62*sin(t)*sin(f),.71*cos(t),.61*sin(t)*cos(f)-.02],turn:[i*1.7,i*2.1+row,i],size:1+.2*(i%2),color:new T.Color(rainbow?RAINBOW[i%6]:tint(color,-.17+.06*(i%3)))});}many(head,mat('#fff',.5),coil(.068),places);return;}
   if(kind==='curtain'){
    for(const side of sides)for(let i=0;i<5;i++){
     const a=i*.035;
     strand(head,i%2?light():hair(),[[side*.018,.58,.36],[side*(.14+a),.53,.44],[side*(.34+a),.36,.41-a],[side*(.48+a*.4),.15-a,.29-a]],v=>.006+.066*sin(PI*v)**.62,.65,1);
    }
    return;
   }
   const swept=kind==='swept'||kind==='reverse',end=u=>swept?1.0+.42*u**.8-.2*exp(-((u-1)**2)/.004):1.262+.018*sin(u*38)+.03*cos((u-.5)*3);
   surface(head,mat('#fff',.47),96,20,(u,v)=>{if(kind==='reverse')u=1-u;const lean=swept?.5*(1-v):0,phi=((u-.5)*(swept?1.95:1.86)-lean)*(kind==='reverse'?-1:1),t=mix(swept?.35:.42,end(u),v),ridge=sin(u*78+(swept?v*7:0)),k=1.012+.012*ridge+.032*sin(PI*v*.62);return [.622*sin(t)*sin(phi)*k,.018+.7*cos(t)*k,.6*sin(t)*cos(phi)*k-.022,hue(u).multiplyScalar(.95+.1*ridge+.05*sin(u*31))];},false).name='hair-fringe';
  }
  function crop(){
   // Short tousled layers, brushed from the crown to the side.
   for(let i=0;i<26;i++){const f=-2.9+i*.232,under=covered&&hat.shape!=='spacehelmet',top=under?1.3:.18+.12*(i%3),e=Math.abs(f)<1.15?1.12+.12*(i%2):1.42+.16*(i%2),pts=[0,.3,.65,1].map(v=>{const t=mix(top,e,v),a=f+.42*(1-v),k=under?.8+.27*v:1.035+.05*sin(PI*v)+(v===1?.045:0);return [.62*sin(t)*sin(a)*k,.03+.7*cos(t)*k,.605*sin(t)*cos(a)*k-.035];});strand(head,i%2?light():hair(),pts,v=>.004+.105*sin(PI*v)**.55*(1-.35*v),.5,1);}
  }
  const topBuns=(kind)=>{for(const side of sides){const x=side*(covered?.63:.484),y=covered?.12:.523,z=covered?-.2:-.119;if(kind==='puffs'){filler(x*1.15,y+.03,z,.25,.25,.25,false);curls(x*1.15,y+.03,z,.29,.29,.29,58,.062,{face:false,tight:true});oval(head,ties,x*.93,y-.13,z,.15,.07,.15);}else bun(x,y,z,side*(covered?-1.5:-.81),covered?.86:1,true);}};
  if(bald)return;
  // A knitted hood goes around the whole head: long hair, tails and buns are tucked inside, only the fringe shows.
  if(hat?.shape==='hood'){
   const own=look.hairParts&&HairParts.normalize(look.hairParts),front=own?own.front==='open'?null:own.front:['kort_krul','krullen','afro'].includes(item.shape)?'curls':/_pony$/.test(item.shape)?'fringe':null;
   cap({wisps:!front&&(own?own.left!=='none'||own.right!=='none':item.shape!=='kort')});paint('front');if(front)fringe(front);return;
  }
  function crown(){
   const afro=h?.top==='afro',curly=h?.top==='curls';
   braid(Array.from({length:13},(_,i)=>{
    const a=-1.5+i/12*3;
    return afro?[.8*sin(a),.19+.75*cos(a),.24]:curly?[.66*sin(a),.07+.73*cos(a),.22]:[.625*sin(a),.03+.7*cos(a),.17];
   }),.105);
  }
  if(h){
   cap({wisps:false});
   if(h.top==='bun'&&!covered)bun(0,.661,-.119,0,1.1,true);
   if(h.top==='buns'||h.top==='puffs')topBuns(h.top);
   if(h.top==='curls')curls(0,.17,-.05,.66,.6,.6,120,.075,{low:.2});
   if(h.top==='crop')crop();
   if(h.top==='half'&&!covered)tail(0,.63,-.2,.15,.9,.6,.04,.13);
   if(h.top==='afro'){
    filler(0,.18,-.1,.79,.74,.72);
    curls(0,.19,-.1,.84,.79,.77,320,.078,{tight:true,low:-.31});
   }
   if(h.crown&&!covered)crown();
   paint('front');if(h.front!=='open')fringe(h.front);
   // De losse onderlaag loopt door van de slapen naar de nek.
   function loose(id,side){
    const region=side?{only:[side],to:3}:{from:4};
    if(id==='short'&&side)locks(.72,false,{only:[side],to:2});
    if(id==='bob'||id==='long'||id==='wavy')locks(id==='bob'?.96:1.395,id==='wavy',region);
    if(id==='curls'){
     locks(1.13,true,region);
     const places=[];
     for(const sign of region.only||sides)for(let i=0;i<(side?36:44);i++){
      const a=((side?0:4)+(i%6)*.8)*.19,v=i/44;
      places.push({at:[sign*.638*cos(a),.24-v*1.07,-.12-.56*sin(a)-v*.12],turn:[i*.24,i,0],size:.9+.2*sin(i),color:hue(i%6/6)});
     }
     many(head,mat('#fff',.5),coil(.076),places).name='curls';
    }
   }
   for(const [key,side] of [['left',-1],['right',1]]){
    const id=h[key];paint(key);loose(h.layers?.[key]||id,side);
    if(id==='braid')braid([[side*.53,-.02,.06],[side*.62,-.3,.1],[side*.56,-.62,.2],[side*.5,-.95,.27]]);
    if(id==='sideBraid')braid([[side*.3,-.2,-.5],[side*.62,-.3,-.18],[side*.6,-.62,.14],[side*.47,-1.02,.27]],.108);
    if(id==='tail')tail(side*.555,covered?.02:.24,-.092,side,.2,1.1,.06);
    if(id==='lowTail')tail(side*.5,-.16,-.28,side*.75,-.9,1.05,.05,.15);
    if(id==='bun')bun(side*.62,.05,-.1,side*-1.45,.85);
    if(id==='puff'){filler(side*.65,.015,-.12,.24,.24,.24,false);curls(side*.65,.015,-.12,.275,.275,.275,54,.068,{face:false,tight:true});}
   }
   paint('back');loose(h.layers?.back||h.back);
   // Houd de bovenste lok vrij van de losse onderlaag.
   const depth=h.layers?.back||h.top==='afro'?.17:0;
   if(h.back==='tail')tail(0,.12,-.6-depth,0,1,1.05);
   if(h.back==='high')covered?tail(.1,0,-.58-depth,.4,1,1):tail(.2,.5,-.42-depth,.9,.75+depth*2,1.25,.05,.155);
   if(h.back==='braid')braid([[0,-.1,-.62-depth],[0,-.4,-.78-depth],[.02,-.8,-.85-depth],[0,-1.2,-.74-depth]],.11);
   if(h.back==='bun')bun(0,-.2,-.63-depth,0,.95).rotation.x=-1.2;
   if(h.back==='twist')bun(.42,-.28,-.42-depth,-2.1,.95).rotation.x=-.5;
   return;
  }
  const id=item.shape;
  if(['kort_krul','krullen','afro'].includes(id)){
   const [rx,ry,rz,cy,n,size]={kort_krul:[.7,.74,.66,.03,230,.078],krullen:[.8,.86,.7,-.1,250,.09],afro:[.9,.9,.8,.1,380,.074]}[id];
   filler(0,cy,-.07,rx-.05,ry-.05,rz-.05);curls(0,cy,-.07,rx,ry,rz,n,size,{tight:id==='afro'});if(!covered)curls(0,.06,-.03,.63,.68,.6,90,.07,{low:.3});return;
  }
  cap({wisps:!['kort','bob_pony','lang_pony'].includes(id)});
  if(id==='kort'){crop();return;}
  if(id==='bob'||id==='bob_pony')locks(.96,false);
  if(id==='lang'||id==='lang_pony')locks(1.395,false);
  if(id==='golvend'||id==='halfop')locks(1.395,true);
  if(id==='knot')locks(1.25,true,{from:2});
  if(id==='bob_pony'||id==='lang_pony')fringe('fringe');
  if(id==='staart')covered?tail(.1,.0,-.58,.4,1,1.0):tail(.2,.5,-.42,.9,.75,1.25,.05,.155);
  if(id==='staartjes')for(const side of sides)tail(side*.555,covered?.02:.263,-.092,side,.2,1.1,.06);
  if(id==='zijstaart')tail(.5,-.16,-.28,.75,-.9,1.05,.05,.15);
  if(id==='vlechten')for(const side of sides)braid([[side*.53,-.05,.0],[side*.62,-.32,.06],[side*.56,-.66,.19],[side*.5,-1.0,.28]],.092);
  if(id==='zijvlecht')braid([[.3,-.2,-.5],[.62,-.3,-.18],[.6,-.62,.14],[.47,-1.02,.27]],.108);
  if(id==='knot'&&!covered)bun(0,.661,-.119,0,1.1,true);
  if(id==='spacebuns')topBuns('buns');if(id==='afro_puffs')topBuns('puffs');
  if(id==='halfop'&&!covered)tail(0,.63,-.2,.15,.9,.6,.04,.13);
  if(id==='opgestoken')bun(.42,-.28,-.42,-2.1,.95).rotation.x=-.5;
  if(id==='kroonvlecht'&&!covered)crown();
 }

 /* ---------- clothes ---------- */
 // A smooth dress shows its print whole at the front; the seam moves to the back.
 const centred=m=>{if(m.map&&m.map.repeat.x>1)m.map.offset.x=.5-m.map.repeat.x/2;return m;};
 function skirt(r,s,it,kind,fancyRibbon){
  const def=r.skirt,cut=dressCut(it),{len,rad,folds,tiers=1,sharp,jagged,tail}=def,body=r.body,ball=kind==='ballgown',princess=kind==='princess',dress=it.cat==='dress',layered=ball||princess||kind==='tutu';
  if(def.slim){
   const hem=WAIST-len,rows=[...SHEATH.map(q=>q[0]).filter(y=>y>hem+.05),hem].map(y=>[y,...sheath(def,y)]),edge=rows[rows.length-1];
   profile(body,centred(cloth(it,1.6,.53*len/def.short,{from:cut,to:1})),rows,64).name='skirt';
   profile(body,mat(colour(it,1,'#fff1c9'),.42),[[hem+.045,edge[1]-.004,edge[2]-.004],[hem+.04,edge[1]+.006,edge[2]+.006],[hem,edge[1]+.006,edge[2]+.006],[hem-.004,edge[1]-.012,edge[2]-.012]],64);return fancyRibbon;
  }
  const trimmed=it.deco==='trim',trim=mat(ball?'#ffe9a4':princess?'#fff5ee':trimmed||jagged||tail?colour(it,1,'#fff'):it.c?.[1]&&dress?tint(it.c[1],.1):tint(colour(it),.54),.42),custom=it.pattern||it.stickers?.length;
  for(let layer=0;layer<tiers;layer++){
   const length=len*(1-layer*.225),radius=rad-layer*(kind==='tutu'?.05:.062),fabric=layered&&!custom?mat(tint(colour(it),layer*.13-.055),.49):cloth(it,2.2,.53*len/(def.short||len),dress?{from:cut,to:1}:{to:.55});
   const local={...def,rad:radius};
   const drape=(u,v)=>{
    const a=(u-.5)*TAU,q=folds*a+layer*.84+.28*v,wave=sharp?2*Math.abs(((q/PI)%2+2)%2-1)-1:sin(q),flute=wave+(sharp?0:.23*sin(28*a+.5)),rr=skirtRadius(local,v)+(tail?.004+.04*v**5:.009+.042*v)*flute;
    const hem=jagged?.07*v**6*(1+sin(11*a)):.022*v*v*wave;return [sin(a)*rr,WAIST-length*v+hem,cos(a)*rr*depthAt(def,v),wave];
   };
   const register=o=>{s.hems.push({mesh:o,rest:o.geometry.attributes.position.array.slice()});return o;};
   register(surface(body,fabric,136,28,(u,v)=>{
    const [x,y,z,w]=drape(u,v),ao=(.67+(1+w)*.16)*(.67+.33*clamp(v*4))*(layer===tiers-1?1:.48+.52*clamp((v-1+.225/(1-layer*.225))*10));return [x,y,z,new T.Color(ao,ao,ao)];
   })).name='skirt';
   for(const [a,b] of trimmed?[[.93,1.0]]:jagged?[]:[[.958,.988],[.914,.926]])register(surface(body,trim,136,2,(u,v)=>{const [x,y,z]=drape(u,mix(a,b,v)),k=trimmed?1.03:1.005;return [x*k,y,z*k];}));
   if(ball)register(surface(body,mat(tint(colour(it),-.15)),136,4,(u,v)=>{const [x,y,z]=drape(u,1),t=1-.054*v;return [x*t,y+.036*v-.012*sin(PI*v),z*t];}));
  }
  return fancyRibbon;
 }
 function trousers(leg,side,it,kind,boots,trimColor){
  const def=PANTS[kind],short=def.end>.5,wide=def.wide||.151,boot=boots&&!short&&!def.over&&kind!=='wideleg',end=boot?Math.max(def.end,boots-.013):def.end,slim=def.slim?.016:0;
  // Corresponding half-rings at the yoke blend into two full leg openings at the inseam.
  const cut=(u,v)=>{
   const y=mix(1.397,end,v),t=clamp((1.31-y)/.269),f=t*t*(3-2*t),a=PI*u,b=2*a-PI*.5,outer=.277+.08*sin(clamp((1.397-y)/.223)*PI*.5)-slim,down=clamp((1.041-y)/.71);
   let w=mix(.184-slim,def.wide?wide:.151-slim*.6,down)-(boot?.029*clamp((.55-y)*9):0);const x=mix(outer*sin(a),.184+(sin(b)<0?Math.min(w,.18):w)*sin(b),f),depth=mix(.198,.179,t),z=mix(depth*cos(a),w*cos(b),f);return [side*(x-.184),y,z];
  };
  const tile=it.cat==='dress'?{from:.42,to:1}:{to:short?.45:1};
  surface(leg,cloth(it,1,short?.48:1,{...tile,leg:side}),60,40,cut,false).name='trousers';
  const trim=mat(trimColor||tint(colour(it),kind==='sportshorts'?.6:.24));
  if(!boot&&kind!=='wideleg'&&!def.slim)profile(leg,trim,def.cuff?[[end+.1,.176],[end+.05,.158],[end+.01,.15],[end-.008,.132]]:[[end+.065,.164],[end+.053,.173],[end,.17],[end-.006,.147]]);
  if(def.stripe)cord(leg,mat(colour(it,1,'#ffffff')),Array.from({length:14},(_,i)=>{const a=cut(.5,.04+i*.071);a[0]+=.004*side;return a;}),.013);
  leg.userData.over=!!def.over;if(def.over)DressingSki.legs(leg,side,it,cut);
  if(!it.pattern&&['pants','shorts','wideleg'].includes(kind)){
   const stitch=mat(tint(colour(it),.39));
   for(const back of [false,true])cord(leg,stitch,Array.from({length:10},(_,i)=>{const u=.125+i*.032,v=(.062+.084*sin(i*PI/18))/(1.397-end),q=cut(back?1-u:u,v);q[2]+=back?-.004:.004;return q;}),.005);
   cord(leg,stitch,Array.from({length:18},(_,i)=>{const a=cut(.488,.12+i*.048);a[0]+=.003*side;return a;}),.003);
  }
 }
 function shoe(leg,side,it,skin,gold){
  const shape=it?.shape,foot=group(leg,0,0,.056);foot.rotation.y=.095*side;foot.name='shoe';
  const bare=()=>{oval(foot,skin,0,.085,.03,.128,.082,.2);for(let i=0;i<4;i++)oval(foot,skin,side*(-.075+i*.05),.052,.205-.012*i*i*.6,i?.028:.036);oval(leg,skin,0,.13,.02,.1,.09,.11);};
  if(!shape){bare();return;}
  const m=mat(colour(it),shape==='rainboot'?.16:.34),second=mat(colour(it,1,tint(colour(it),-.32)),.4),dark=mat(tint(colour(it),-.32),.4),fabric=it.pattern||it.stickers?.length?cloth(it,1.4,1):m;
  const sole=(mm,k=1,h=0,z=.024)=>{const o=profile(foot,mm,[[.079+h,.145*k,.218*k],[.055+h,.168*k,.251*k],[.019,.164*k,.246*k],[.005,.148*k,.22*k],[.005,0,0]]);o.position.z=z;return o;};
  const toe=(mm,h=0)=>{const o=profile(foot,mm,[[.188+h,.02,.03],[.168+h,.112,.142],[.132+h,.146,.219],[.079+h,.165,.247],[.047+h,.162,.245]]);o.position.z=.025;return o;};
  const strap=(mm,z,y,rr=.019,w=.136)=>cord(foot,mm,[[-w,y-.084,z],[-w*.64,y-.017,z],[0,y,z+.01],[w*.64,y-.017,z],[w,y-.084,z]],rr);
  if(BOOTS[shape]){
   if(DressingSki.BOOTS[shape]){DressingSki.boot(leg,foot,it,fabric,!!leg.userData.over);return;}
   const high=BOOTS[shape];sole(dark);toe(fabric);
   profile(leg,fabric,[[high,.143],[high-.018,.158],[.196,.145],[.09,.158]]);
   if(shape==='boot'){profile(leg,dark,[[high+.012,.145],[high,.164],[high-.044,.163],[high-.054,.146]]);star(leg,gold,side*.104,high-.12,.12,.038).rotation.y=side*.66;}
   if(shape==='rainboot'){profile(leg,second,[[high+.006,.146],[high-.004,.165],[high-.05,.164],[high-.06,.146]]);strap(second,.12,.2,.012,.13);}
   if(shape==='snowboot'){for(let i=0;i<13;i++){const a=i/13*TAU;oval(leg,second,.142*sin(a),high,.142*cos(a),.05);}for(let i=0;i<3;i++)strap(second,.12-i*.035,.2+i*.035,.011,.12);}
   if(shape==='monster'){for(let i=0;i<3;i++)K.cone(foot,second,(i-1)*.085,.06,.27,.032,.09,12).rotation.x=PI/2;for(const e of sides){oval(foot,mat('#fffdf4',.2),e*.062,.215,.13,.05);oval(foot,mat('#2c2033'),e*.062,.222,.172,.024);}for(let i=0;i<8;i++){const a=i/8*TAU;K.cone(leg,dark,.135*sin(a),high+.02,.135*cos(a),.04,.09,8);}}
   if(shape==='spaceboot'){for(const y of [high-.03,high-.13,.2])profile(leg,second,[[y+.022,.15],[y+.012,.172],[y-.012,.172],[y-.022,.15]]);oval(foot,second,0,.17,.2,.05,.02,.03);}
   if(shape==='pirateboot'){profile(leg,second,[[high+.03,.17],[high+.02,.2],[high-.09,.182],[high-.1,.15]]);strap(second,.12,.21,.02,.14);K.box(foot,gold,0,.206,.142,.08,.06,.02,.012);}
   return;
  }
  if(['heels','pumps','strappy','bowheels'].includes(shape)){
   // A raised heel on a separate pitched foot; the toe keeps contact with the floor.
   const f=group(foot,0,.052,.02);f.rotation.x=.27;
   const low=profile(f,dark,[[.04,.1,.21],[.028,.125,.238],[.006,.122,.234],[0,.1,.2],[0,0,0]]);low.position.z=.03;
   const tip=profile(f,fabric,[[.145,.05,.06],[.128,.09,.11],[.09,.118,.165],[.04,.122,.18],[.03,.11,.17]]);tip.position.z=.09;
   profile(f,fabric,[[.2,.1,.1],[.19,.108,.108],[.11,.112,.118],[.03,.1,.105]]).position.z=-.1;
   oval(foot,skin,0,.15,.0,.092,.075,.14);rod(foot,m,[0,.115,-.135],[0,.004,-.12],.055,.036);
   if(shape!=='pumps')cord(leg,shape==='strappy'?second:m,Array.from({length:12},(_,i)=>{const a=i/12*TAU;return [.112*sin(a),.232,.112*cos(a)+.004];}),.014,true);
   if(shape==='heels')oval(foot,gold,0,.16,.2,.024);if(shape==='strappy'){oval(leg,gold,side*.112,.232,0,.02);for(let i=0;i<2;i++)strap(second,.1+i*.05,.185-i*.02,.012,.1);}
   if(shape==='bowheels')bow(foot,second,gold,0,.17,.185,.5).rotation.x=-.4;return;
  }
  if(shape==='sneaker'){
   const trim=second.color.getHexString()==='ffffff'&&m.color.getHexString()==='ffffff'?mat('#e9e5f0'):mat('#fffafb',.5);sole(trim);toe(fabric);const high=.237;profile(leg,fabric,[[high,.143],[high-.018,.158],[.196,.145],[.09,.158]]);profile(leg,trim,[[high+.012,.145],[high,.164],[high-.044,.163],[high-.054,.146]]);
   oval(foot,trim,0,.091,.188,.144,.049,.081);for(let i=0;i<3;i++)cord(foot,trim,[[-.073,.155+i*.019,.141-i*.03],[0,.167+i*.017,.149-i*.03],[.073,.155+i*.019,.141-i*.03]],.012);star(leg,second,side*.147,.161,.014,.042).rotation.y=side*PI/2;return;
  }
  if(shape==='bunny'){
   sole(second);toe(fabric);profile(leg,fabric,[[.2,.1],[.21,.13],[.15,.155],[.07,.155]]);for(const e of sides){const ear=group(foot,e*.06,.2,.07);ear.rotation.set(-.55,0,-e*.2);oval(ear,m,0,.09,0,.036,.11,.02);oval(ear,second,0,.09,.014,.02,.08,.012);oval(foot,mat('#33283c'),e*.055,.16,.21,.017);}oval(foot,second,0,.133,.255,.022);return;
  }
  if(shape==='flipflop'||shape==='sandal'){
   bare();const o=sole(shape==='sandal'?dark:m,1.02);o.scale.y=.6;foot.position.y=.01;
   if(shape==='flipflop'){for(const e of sides)cord(foot,second,[[.012,.075,.2],[e*.05,.16,.12],[e*.132,.06,.02]],.017);K.flower(foot,second,gold,0,.135,.175,.05).rotation.x=-.7;}
   else{strap(m,.13,.166,.024,.13);strap(second,.04,.196,.024,.128);cord(leg,m,Array.from({length:12},(_,i)=>{const a=i/12*TAU;return [.108*sin(a),.2,.108*cos(a)];}),.016,true);}return;
  }
  const platform=shape==='platform',h=platform?.07:0;sole(platform?second:dark,1,h);toe(fabric,h);
  oval(foot,skin,0,.137+h*.6,.003,.121,.072,.15);
  if(shape==='clog'){oval(foot,fabric,0,.15,.1,.142,.075,.15);for(let i=0;i<5;i++)oval(foot,second,(i%3-1)*.06,.205-(i>2?.012:0)-.008*Math.abs(i%3-1),i>2?.17:.11,.015);strap(second,-.06,.19,.02,.14);return;}
  if(shape==='elf'){strand(foot,fabric,[[0,.1,.2],[0,.1,.32],[0,.17,.4],[0,.24,.36],[0,.235,.32]],v=>.075*(1-v)**.7+.006);oval(foot,gold,0,.225,.318,.03);for(let i=0;i<8;i++){const a=i/8*TAU,c=K.cone(leg,second,.12*sin(a),.2,.12*cos(a),.045,.1,4);c.rotation.set(cos(a)*2.3,0,-sin(a)*2.3);}return;}
  strap(m,.067,.206+h);if(platform)strap(second,.0,.2+h,.017,.13);
  bow(foot,platform?second:m,gold,0,.167+h,.165,.434).rotation.x=-.52;if(shape==='dress')oval(foot,mat('#ffffff',.2),side*.05,.15,.21,.03,.012,.02);
 }
 function collar(body,m,open=.035){for(const side of sides)strand(body,m,[[side*.01,1.925,-.145],[side*.125,1.92,-.06],[side*.142,1.905,.07],[side*(open+.03),1.862,.182],[side*(open+.055),1.79,.222]],v=>.018+.03*sin(PI*Math.min(1,v*.95+.05))**.6,.42);}
 function sleeves(arm,elbow,side,kind,item,fabric,trim,def){
  if(kind==='none')return;
  if(kind==='puff'){profile(arm,fabric,[[.137,0],[.099,.098],[.005,.139],[-.093,.131],[-.148,.091]]);profile(arm,trim,[[-.122,.113],[-.153,.108],[-.168,.093]]);return;}
  if(kind==='short'){profile(arm,fabric,[[.111,.014],[.086,.078],[.021,.112],[-.143,.107],[-.169,.114]]);profile(arm,trim,[[-.15,.114],[-.18,.117],[-.188,.089]]);if(def.stripes)cord(arm,trim,[[side*.06,.095,0],[side*.114,.02,0],[side*.112,-.14,0]],.014);return;}
  if(def.quilt){for(let i=0;i<4;i++)profile(arm,fabric,[[.11-i*.125,.05],[.08-i*.125,.128],[.03-i*.125,.14],[-.03-i*.125,.09]]);for(let i=0;i<3;i++)profile(elbow,fabric,[[.05-i*.1,.06],[.02-i*.1,.128],[-.03-i*.1,.128],[-.06-i*.1,.09]]);}
  else{
   profile(arm,fabric,[[.125,0],[.097,.088],[.023,.124],[-.19,.114],[-.318,.12],[-.39,.102],[-.429,.04]]);
   profile(elbow,fabric,kind==='wide'?[[.074,.042],[.021,.116],[-.12,.15],[-.2,.158],[-.26,.11]]:[[.074,.042],[.021,.116],[-.134,.121],[-.236,.118],[-.26,.092]]);
   if(def.stripes)for(const [g,pts] of [[arm,[[side*.075,.1,0],[side*.127,.02,0],[side*.118,-.19,0],[side*.121,-.33,0]]],[elbow,[[side*.12,.02,0],[side*.125,-.13,0],[side*.121,-.235,0]]]])cord(g,trim,pts,.013);
  }
  if(kind==='wide'&&item.cat==='dress')profile(elbow,fabric,[[-.2,.13],[-.28,.165],[-.33,.2],[-.335,.18]]);
  profile(elbow,trim,[[-.241,.097],[-.26,.102],[-.314,.091],[-.319,.072]]);
 }
 function torso(r,s,it,def,skirtDef,lower){
  const body=r.body,fabricItem=def.bib?{cat:'top',c:[colour(it,1,'#ffd23f')]}:it,base=colour(fabricItem),dressTile=it.cat==='dress'?{to:dressCut(it)}:{};
  const upper=cloth(fabricItem,1.55,it.cat==='dress'?.42:.84,dressTile),trim=mat(tint(base,-.17)),accent=mat(colour(it,1,tint(base,.45)),.42),white=mat('#fff8eb'),gold=mat('#ffca55',.3,.22);
  if(skirtDef?.slim)centred(upper);let rows=FIT[def.fit||'tight'];
  if(skirtDef&&(def.fit==='coat'||def.fit==='over'))rows=rows.map(([y,w,d])=>{const k=y<1.45&&skirtAt(skirtDef,y);return k?[y,Math.max(w,k[0]+.03),Math.max(d,k[1]+.03)]:[y,w,d];});
  r.rows=rows;const on=(a,y,off=.004)=>{const [w,d]=at(rows,y);return [(w+off)*sin(a),y,(d+off)*cos(a)];};
  if(def.bare){
   // Bare shoulders follow the doll's own left and right, as in the designer.
   profile(body,r.skinMat,[[1.86,.2,.155],[1.79,.288,.187],[1.665,.3,.197],[1.47,.255,.182],[1.36,.25,.185]]);
   const tight=FIT.tight,lean=def.bare.length===2?0:def.bare[0],edge=a=>(lean?1.755-lean*sin(a)*.115:1.69)+.012*cos(a)*(lean?0:1);
   surface(body,upper,64,18,(u,v)=>{const a=(u-.5)*TAU,y=mix(edge(a),1.337,v),[w,d]=at(tight,y);return [(w+.006)*sin(a),y,(d+.006)*cos(a)];}).name='shoulder-garment';
   cord(body,trim,Array.from({length:28},(_,i)=>{const a=i/28*TAU,y=edge(a),[w,d]=at(tight,y);return [(w+.008)*sin(a),y,(d+.008)*cos(a)];}),.014,true);r.rows=tight;
  }else if(def.open){
   const inner=mat('#f7f3f3');profile(body,inner,FIT.tight);profile(body,mat('#e9e2e8'),[[1.88,.134,.136],[1.869,.182,.162],[1.855,.208,.173]]);
   const bottom=rows[rows.length-1][0],gap=v=>mix(.2,.62,v),point=(u,v)=>{const y=mix(1.868,bottom,v),[w,d]=at(rows,y),g=gap(v),a=PI+(u-.5)*(TAU-2*g);return [w*1.035*sin(a),y,d*1.05*cos(a)];};
   surface(body,upper,76,30,point,false).name='jacket';for(const u of [0,1])cord(body,trim,Array.from({length:14},(_,i)=>point(u,i/13)),.013);cord(body,trim,Array.from({length:26},(_,i)=>point(i/25,1)),.014);
   if(def.lapels)for(const side of sides)surface(body,mat(tint(base,def.zips?-.1:.12),.42),10,16,(u,v)=>{const y=mix(1.9,1.5,v),q=point(side<0?1:0,clamp((1.868-y)/(1.868-bottom))),w=.012+.125*sin(PI*clamp(v*1.02+.06))**.7;return [q[0]+side*u*w,y+u*.03*(1-v),q[2]+.022+.016*sin(PI*u)-u*w*.22];},false);
   if(def.buttons)for(let i=0;i<def.buttons;i++){const q=point(1,.18+i*.21);oval(body,accent,q[0]-.03,q[1],q[2]+.016,.021,.021,.01);}
   if(def.zips)for(const side of sides)cord(body,mat(colour(it,1),.3,.4),[on(side*.75,1.62,.03),on(side*1.0,1.56,.03)],.011);
   if(def.shirt){for(let i=0;i<3;i++)oval(body,mat('#2c2733'),0,1.72-i*.09,.219-(i>1?.014:0),.013);if(!r.taken.neck)bow(body,mat(tint(base,-.25)),null,0,1.845,.185,.46);}
  }else{
   if(def.quilt)surface(body,upper,60,44,(u,v)=>{const a=(u-.5)*TAU,y=mix(1.88,1.3,v),[w,d]=at(rows,y),k=1.02+.085*Math.abs(sin(v*PI*5))*clamp(v*6);return [w*k*sin(a),y,d*k*cos(a)];}).name='torso';
   else profile(body,upper,rows).name='torso';
   if(!def.collar&&!def.stand&&!def.roll)profile(body,def.fancy?mat(tint(base,.38),.44):trim,[[1.88,.134,.136],[1.869,.182,.162],[1.855,.208,.173]]);
  }
  if(def.fancy&&!r.taken.neck){for(let i=-9;i<=9;i++){const a=i*.133;oval(body,white,.289*sin(a),1.828-.103*cos(a)**3,.213*cos(a),.019);}star(body,gold,0,1.68,.22,.043);}
  if(def.hood){oval(body,trim,0,1.737,-.175,.32,.227,.169);if(it.shape==='onesie')for(const side of sides){const ear=group(body,side*.13,1.83,-.27);ear.rotation.z=-side*.35;oval(ear,upper,0,.09,0,.06,.13,.03);oval(ear,accent,0,.09,-.02,.035,.09,.02);}}
  if(def.laces)for(const side of sides){cord(body,white,[[.088*side,1.861,.156],[.083*side,1.774,.219],[.105*side,1.625,.205]],.011);oval(body,gold,.105*side,1.615,.207,.016,.027,.016);}
  if(def.rib)profile(body,trim,[[1.398,.365,.261],[1.32,.361,.265],[1.306,.327,.24]].map(([y,w,d])=>{const k=at(rows,y);return [y,Math.max(w,k[0]+.004),Math.max(d,k[1]+.005)];}));
  if(def.collar)collar(body,it.shape==='pirateshirt'?white:def.fit?trim:mat(tint(base,.25)));
  if(def.buttons&&!def.open)for(let i=0;i<def.buttons;i++)oval(body,def.fit==='coat'?accent:white,...on(0,1.78-i*(def.fit==='coat'?.19:.085),.012),.017,.017,.01);
  if(def.zip){cord(body,accent,Array.from({length:9},(_,i)=>on(0,1.86-i*(1.86-1.33)/8,def.quilt?.026:.006)),.011);oval(body,gold,...on(0,1.8,.03),.014,.032,.01);}
  if(def.stand)profile(body,trim,[[1.968,.146,.146],[1.955,.164,.164],[1.9,.176,.17],[1.858,.215,.185]]);
  if(def.roll){profile(body,trim,[[1.975,.13],[1.965,.155],[1.92,.172],[1.875,.166],[1.868,.13]]);}
  if(def.pockets)for(const side of sides){const q=on(side*.62,def.fit==='coat'?1.16:1.47,.022),o=K.box(body,trim,...q,.13,.1,.016,.02);o.rotation.y=side*.6;}
  if(def.panel){K.box(body,accent,0,1.6,.226,.24,.16,.035,.03);for(let i=0;i<3;i++)oval(body,mat(['#ef5a6b','#ffd34f','#55c8a5'][i],.2),(i-1)*.065,1.6,.25,.02,.02,.012);}
  if(def.neckring)profile(body,accent,[[1.95,.16],[1.945,.2],[1.9,.215],[1.88,.18]]);
  if(def.emblem){oval(body,accent,0,1.65,.196,.1,.1,.024);star(body,mat(base),0,1.65,.224,.062);}
  if(def.ruffles)for(let k=0;k<3;k++)surface(body,white,28,5,(u,v)=>{const x=(u-.5)*(.2-k*.035);return [x,1.8-k*.075-.07*v,.212+.02*v+.014*sin(u*30)*v];},false);
  if(def.belly)surface(body,mat(colour(it,1),.6),28,18,(u,v)=>{const a=u*TAU,[x,y]=[.17*sin(a)*v,1.55+.2*cos(a)*v],[w,d]=at(rows,y);return [x,y,(d+.008)*sqrt(1-(x/w)**2)];});
  if(it.shape==='witch')cord(body,accent,[[-.1,1.8,.2],[.08,1.7,.216],[-.08,1.62,.215],[.07,1.54,.204]],.01);
  if(def.bib){
   const denim=mat(colour(it),.62),point=(u,v)=>{const y=mix(1.71,1.36,v),a=(u-.5)*mix(1.35,2.2,v**2),[w,d]=at(rows,y);return [(w+.014)*sin(a),y,(d+.016)*cos(a)];};
   surface(body,cloth(it,1,.4,{to:.42}),30,14,point,false);cord(body,mat(tint(colour(it),.4)),[0,.25,.5,.75,1].map(u=>point(u,.06)),.006);
   for(const side of sides){cord(body,denim,[point(side<0?.1:.9,.04),[side*.17,1.87,.12],[side*.17,1.885,-.03],[side*.13,1.78,-.2],[side*.1,1.42,-.21]],.024);oval(body,gold,...point(side<0?.1:.9,.08).map((n,i)=>i===2?n+.016:n),.026,.026,.012);}
   K.box(body,mat(tint(colour(it),-.12)),0,1.52,at(rows,1.52)[1]+.022,.17,.12,.014,.02);
  }
  return {upper,trim,gold,accent,base};
 }
 // Under a coat only the parts that stay visible are made: no hood, no sleeves inside sleeves.
 function under(def,coat){
  if(!coat)return def;const {hood,quilt,...rest}=def,inner=coat.long?{...rest,sleeve:'none'}:rest;if(!coat.closed)return inner;
  const {sleeve,fit,skirt,pants,full,straps,bare,collar,roll,bib}=inner;return {sleeve,fit,skirt,pants,full,straps,bare,collar,roll,bib};
 }
 // The share of the 2D dress tile that belongs to the bodice; stickers keep their place.
 const dressCut=it=>it.cat==='dress'?.42*170/(170+Avatar.dressExtra(it)):.42;
 function bodyModel(r,s,p,get){
  const body=r.body,dress=get('dress'),topItem=dress||get('top')||{cat:'top',shape:'tshirt',c:['#ffffff']},bottomItem=dress?null:get('bottom'),shoes=get('shoes'),coat=r.coat,def=under(dress?DRESSES[dress.shape]:TOPS[topItem.shape],coat);
  const skin=r.skinMat=mat(r.skinColor,.77),skirtKind=dress?dress.shape.startsWith('bare_')?'aline':def.skirt:SKIRTS[bottomItem?.shape]?bottomItem.shape:null;
  r.skirt=skirtKind?skirtFor(skirtKind,dress?.len):null;if(r.skirt?.slim)r.skirt.boots=!!BOOTS[shoes?.shape];const lowerItem=dress||bottomItem||{cat:'bottom',shape:'under',c:[def.full?colour(topItem):'#f4f4f8',colour(topItem,1)],pattern:def.full?topItem.pattern:null};
  const pantsKind=skirtKind?null:dress?def.pants:PANTS[lowerItem.shape]?lowerItem.shape:'under',boots=BOOTS[shoes?.shape];
  profile(body,skin,[[2.04,.117],[1.874,.111],[1.802,.211,.152],[1.702,.249,.174]]);
  const t=torso(r,s,topItem,def,r.skirt,lowerItem);
  if(skirtKind)skirt(r,s,lowerItem,skirtKind);
  if(!coat?.closed){if(lowerItem.shape==='skibib')DressingSki.bib(r,lowerItem);if(dress&&def.pants==='skipants')DressingSki.suit(r,dress);}
  // The waistband disappears when an accessory or a longer top already sits there.
  const covered=def.fit||r.taken.waist;
  if(!covered&&!coat?.closed&&!def.bib&&lowerItem.shape!=='skibib'&&dress?.shape!=='swimsuit'&&!(def.full&&!bottomItem)){
   const slim=r.skirt?.slim,hero=slim||lowerItem.deco==='belt'||dress?.shape==='jumpsuit',belt=mat(hero?colour(lowerItem,1):tint(colour(lowerItem),pantsKind?-.23:-.09),.44);
   profile(body,belt,[[1.445,.27,.198],[1.43,.284,.211],[1.363,.309,.235],[1.343,.304,.23]]);
   if(skirtKind&&!coat&&!slim)bow(body,mat(dress?.shape==='witch'||dress?.shape==='mermaid'?colour(dress,1):tint(colour(lowerItem),dress?.38:.32),.44),t.gold,0,1.395,.238);else oval(body,t.gold,0,1.39,.232,hero?.042:.029,hero?.034:.029,.02);
  }
  const sleeve=cloth(def.bib?{cat:'top',c:[colour(topItem,1,'#ffd23f')]}:plain(topItem),.75,.66),puff=dress&&def.fancy&&!dress.pattern?mat(tint(t.base,.38),.44):sleeve,cuff=def.stripes||def.shirt?mat(colour(topItem,1,'#fff'),.5):t.trim;
  sides.forEach((side,i)=>{
   const arm=r.arms[i],elbow=r.elbows[i],leg=r.legs[i];
   profile(arm,skin,[[.086,.013],[.048,.079],[-.04,.094],[-.226,.084],[-.356,.077],[-.391,.058]]);profile(elbow,skin,[[.076,.016],[.045,.067],[-.027,.081],[-.142,.077],[-.29,.061],[-.34,.058]]);
   if(def.neckring){const glove=mat('#fffafa');oval(elbow,glove,0,-.37,.012,.085,.12,.09);oval(elbow,glove,-side*.05,-.348,.077,.043,.066,.046);}
   oval(elbow,skin,0,-.37,.012,.075,.113,.083);oval(elbow,skin,-side*.041,-.348,.077,.037,.063,.042).rotation.z=-side*.49;for(let k=0;k<3;k++)oval(elbow,skin,0,-.437+.007*k,(k-1)*.039+.01,.055,.051,.035);
   if(!def.bare?.includes(side))sleeves(arm,elbow,side,def.sleeve,topItem,def.sleeve==='puff'?puff:sleeve,cuff,def);
   const bones=[...(pantsKind?[[1.06,.1],[.98,.14]]:[[1.238,.149],[.968,.153]]),[.672,.122],[.533,.134],[.266,.098],[.121,.097]],hem=r.skirt?.slim?WAIST-r.skirt.len:9;
   // Inside a fitted dress the legs are a little thinner, so they never come through while walking or sitting.
   profile(leg,skin,hem>2?bones:[...bones.filter(q=>q[0]>hem+.09).map(([y,w])=>[y,w*.76]),[hem+.09,at(bones,hem+.09)[0]*.8],[hem+.03,at(bones,hem+.03)[0]],...bones.filter(q=>q[0]<hem)]);
   if(pantsKind)trousers(leg,side,lowerItem,pantsKind,boots,pantsKind==='swim'?colour(lowerItem,1):pantsKind==='under'&&def.full?tint(colour(topItem),-.17):null);
   shoe(leg,side,shoes,skin,t.gold);
  });
 }

 /* ---------- one living doll ---------- */
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const BODY=['top','bottom','dress','coat','shoes'],FACE=['hair','hat','ears','glasses','mk_eyes','mk_lips','mk_blush','mk_face'],WORN=['waist','apron','neck','bag','back'];
 function create(){
  const root=new T.Group(),body=new T.Group(),head=new T.Group();root.name='dressing-doll';body.name='body';root.add(body,head);head.position.y=HEAD_Y;
  const r={root,body,head,arms:[],elbows:[],legs:[],holders:[],taken:{},rows:FIT.tight,skirt:null,coat:null,at,skirtAt,HIPS,skinColor:'#ffd9b8'};
  for(const side of sides){
   const arm=new T.Group(),elbow=new T.Group(),holder=new T.Group(),leg=new T.Group();arm.position.set(side*.28,1.766,0);arm.name='shoulder-'+side;elbow.position.y=-.343;holder.position.set(0,-.4,.035);holder.name='hand-'+side;leg.position.x=.184*side;arm.add(elbow);elbow.add(holder);body.add(arm,leg);
   r.arms.push(arm);r.elbows.push(elbow);r.holders.push(holder);r.legs.push(leg);
  }
  // Surface of the clothes at a height, for straps, bags, belts and aprons.
  r.outline=y=>{const c=r.coat?.shell?.(y);if(c)return c;const low=r.rows[r.rows.length-1][0],a=y>=low?at(r.rows,y):at(HIPS,y),b=skirtAt(r.skirt,y)||[0,0];return [Math.max(a[0],b[0]),Math.max(a[1],b[1])];};
  const sections=new Map(),keys=new Map();let builds=0,rebuilt=[],pose=0,poseTime=0,flutter=0,size=null,profileNow=null;
  function part(name,key,fn){if(keys.get(name)===key)return;K.release(sections.get(name));sections.set(name,K.record(fn));keys.set(name,key);builds++;rebuilt.push(name);size=null;}
  // An item without a 3D form is left off, so one odd piece never makes the whole star disappear.
  const getter=(p,items)=>slot=>{const id=p.outfit?.[slot],it=id&&(items?.[id]||ITEM_BY_ID[id]);return it&&supports(it)?it:null;};
  function update(p,items={}){
   const get=getter(p,items),all=slots=>slots.map(get),key=(...v)=>JSON.stringify(v);rebuilt=[];profileNow=p;
   r.skinColor=(SKINS.find(k=>k.id===p.look.skin)||SKINS[1]).c;r.taken={neck:!!get('neck')||!!get('apron'),waist:!!get('waist')||!!get('apron')};
   part('body',key(r.skinColor,r.taken,all(BODY)),s=>{r.coat=DressingCoat.plan(get('coat'));bodyModel(r,s,p,get);if(r.coat)DressingCoat.build(r,s,get('coat'));});
   part('head',key({...p.look,build:0},all(FACE),!!p.skipHair),s=>headModel(r,s,p,get));
   r.hood=get('hat')?.shape==='hood';
   part('worn',key(all(WORN),r.hood&&!!get('neck'),all(['top','bottom','dress','coat'])),s=>{for(const slot of WORN)if(get(slot))DressingProps.build(r,s,slot==='back'&&(get('bag')?.shape==='backpack'||get('bag')?.bag?.handle==='back')?'behind':null,get(slot));});
   part('hand',key(get('hand')),s=>{if(get('hand'))DressingProps.build(r,s,null,get('hand'));});
   part('pet',key(get('pet')),s=>{if(get('pet'))DressingProps.build(r,s,null,get('pet'));});
   body.scale.x=.88+Math.max(0,Math.min(100,typeof p.look.build==='number'?p.look.build:40))*.003;return rebuilt;
  }
  const play=t=>{pose=pose%3+1;poseTime=t;return pose;};
  /* turn = signed rotation speed; the cloth lags behind it. */
  function animate(t,dt,turn=0,still=reduced.matches){
   flutter+=(Math.max(-1,Math.min(1,turn*.18))-flutter)*(1-exp(-6*dt));if(still)flutter=0;
   const phase=still?0:t*.0017,sway=sin(phase),breath=sin(phase*1.54),f=(t-poseTime)*.001;if(pose&&f>2.72)pose=0;const action=pose?clamp(f*4)*clamp((2.72-f)*2.6):0,hold={...sections.get('worn')?.hold,...sections.get('hand')?.hold};
   head.position.y=HEAD_Y+.009*breath;head.rotation.set(.013*breath,.037*sway-.1*flutter+.12*action,.035*sway+action*(pose===2?.158:-.152));body.scale.y=1+.003*breath;
   const blink=still?1:1-.965*Math.max(0,1-Math.abs(t%3740-3230)/107);
   sides.forEach((side,i)=>{
    const arm=r.arms[i],elbow=r.elbows[i],h=hold[side],wave=action*(pose===1&&side===1?1:pose===2&&side===-1?1:pose===3?.8:0)*(h?h.wave??.55:1),a=pose===2?1.32:pose===3?1.55:1.04;
    arm.rotation.set(-.087-.14*action-.08*wave+(h?.armX||0),0,side*((h?.armZ??.555)+.029*sway*side+.06*Math.abs(flutter)+a*wave));
    elbow.rotation.z=side*wave*(pose===3?.09:.91+.32*sin(t*.009));elbow.rotation.x=-.096-.18*wave+(h?.elbow||0);
    // A held object stays upright while the arm moves.
    r.holders[i].quaternion.copy(arm.quaternion).multiply(elbow.quaternion).invert();
   });
   for(const s of sections.values()){
    for(const eye of s.eyes)eye.node.scale.y=eye.open*blink;for(const o of s.tails)o.rotation.z=flutter*.14+sway*.025;for(const tick of s.ticks)tick(still?0:t,flutter,sway);
    // Delay and flare increase from the fixed waistband to the free edge.
    for(const {mesh:o,rest} of s.hems){
     const q=o.geometry.attributes.position;for(let k=0;k<q.count;k++){const j=k*3,x=rest[j],y=rest[j+1],z=rest[j+2],w=Math.min(.6,Math.max(0,1.395-y)**2),a2=w*(-flutter*.81+.047*sway),k2=1+Math.abs(flutter)*w*.21,c=cos(a2),n=sin(a2);q.setXYZ(k,(x*c+z*n)*k2,y+w*(.11*Math.abs(flutter)+x*.042*sway),(-x*n+z*c)*k2);}
     q.needsUpdate=true;o.geometry.computeVertexNormals();if(o.userData.grid)K.sealNormals(o.geometry,...o.userData.grid);
    }
   }
  }
  // Space needed at rest, so tall hats, wings and pets stay inside the mirror.
  function bounds(){
   if(size)return size;const spin=root.rotation.y;root.rotation.y=0;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root);root.rotation.y=spin;
   return size={top:b.max.y,bottom:b.min.y,side:Math.max(b.max.x,-b.min.x)};
  }
  function dispose(){for(const s of sections.values())K.release(s);sections.clear();keys.clear();root.removeFromParent();}
  return {root,rig:r,sections,update,animate,play,bounds,dispose,debug:()=>({ready:sections.size>0,builds,rebuilt:[...rebuilt],pose,flutter,objects:[...sections.values()].reduce((n,s)=>n+s.objects.length,0),appearance:profileNow?[profileNow.look,profileNow.outfit]:null})};
 }
 /* Items without their own 3D model; the star simply does not wear them. The tests keep this list empty. */
 const missing=(outfit,items={})=>Object.entries(outfit||{}).filter(([slot,id])=>id&&slot!=='bg').map(([,id])=>items[id]||ITEM_BY_ID[id]).filter(it=>it&&!supports(it));
 return {create,supports,missing,HAT_COVERS};
})();
