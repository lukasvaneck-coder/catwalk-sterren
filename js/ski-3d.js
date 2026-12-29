/* De skipiste in 3D: helling, bergen, bos, lift, poortjes en de camera achter je aan.
   SkiRules bepaalt waar je bent en hoe hard je gaat; hier wordt alleen getekend. */
const Ski3D=(()=>{
 const T=THREE,R=SkiRules,{sin,cos,abs,max,min,sqrt,exp,hypot,PI,round,floor,sign}=Math,mix=(a,b,t)=>a+(b-a)*t,clamp=(n,a=0,b=1)=>max(a,min(b,n)),TAU=PI*2;
 const HAZE='#cfe3f5',SIDE=R.HALF+R.EDGE,still=matchMedia('(prefers-reduced-motion: reduce)');
 let renderer,scene,camera,canvas,observer,lost=false,world=null,rider=null,last=0,now3=0;
 /* ---------- hulpjes ---------- */
 let trash=[];const keep=o=>{trash.push(o);return o;};
 const random=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const hash=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s);};
 function noise(x,y){const i=floor(x),j=floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);}
 const ridge=(x,y,n=4)=>{let s=0,w=.55,f=1;for(let i=0;i<n;i++){s+=w*(1-abs(2*noise(x*f+i*17,y*f+i*9)-1))**1.6;w*=.48;f*=2.1;}return s;};
 const lambert=(o={})=>keep(new T.MeshLambertMaterial(o)),flatMat=(color,o={})=>lambert({color,...o});
 function mesh(parent,geo,m,x=0,y=0,z=0){const o=new T.Mesh(keep(geo),m);o.position.set(x,y,z);parent.add(o);return o;}
 function canvasTexture(w,h,paint,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;Object.assign(t,o);return t;}
 // Losse vormen met een eigen kleur samen in één geometrie: één tekenopdracht per boom of huis.
 function bundle(list){
  const pos=[],nor=[],col=[],c=new T.Color(),v=new T.Vector3(),n=new T.Matrix3();
  for(const [geo,color,m] of list){const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,N=g.attributes.normal;c.set(color);n.getNormalMatrix(m);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(n).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);}if(g!==geo)g.dispose();geo.dispose();}
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g;
 }
 const at=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
 const cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),box=(w,h,d)=>new T.BoxGeometry(w,h,d),ball=(r,n=10)=>new T.SphereGeometry(r,n,max(5,round(n*.7)));

 /* ---------- de helling ---------- */
 // Hoogte van de sneeuw; X wijst in de wereld naar links van de skiër.
 function snow(X,z,end){
  const off=abs(-X-R.centre(min(z,end))),o=max(0,off-R.HALF),far=max(0,off-SIDE);
  return R.ground(z,end)+min(.5,o*.09)*(.6+.4*noise(X*.35,z*.3))+far*.1+far*far*.0042*(.7+.6*noise(X*.02+5,z*.013))+min(1,far*.2)*1.6*(noise(X*.09,z*.07)-.4);
 }
 function terrain(end){
  const z0=-60,z1=end+230,rows=round((z1-z0)/4.5),lanes=[-120,-92,-70,-54,-42,-33,-27,-SIDE,-19,-17,-R.HALF,-10,-5,0,5,10,R.HALF,17,19,SIDE,27,33,42,54,70,92,120],pos=[],col=[],idx=[],w=lanes.length,c=new T.Color(),deep=new T.Color('#f7fbff'),blue=new T.Color('#c9dcf2');
  for(let i=0;i<=rows;i++){const z=mix(z0,z1,i/rows),mid=-R.centre(min(z,end));for(const l of lanes){const X=mid+l,y=snow(X,z,end)-(abs(l)<=R.HALF?.12:0);pos.push(X,y,z);c.copy(deep).lerp(blue,.75*noise(X*.06,z*.05)**2);col.push(c.r,c.g,c.b);}}
  for(let i=0;i<rows;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;idx.push(a,b,a+1,a+1,b,b+1);}
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const land=new T.Mesh(g,lambert({vertexColors:true}));land.receiveShadow=true;scene.add(land);
  // De geprepareerde piste met fijne ribbels van de sneeuwschuiver.
  const map=canvasTexture(256,256,(q,W,H)=>{q.fillStyle='#fbfdff';q.fillRect(0,0,W,H);for(let x=0;x<W;x+=8){q.fillStyle='#d5e4f4';q.fillRect(x,0,3,H);q.fillStyle='#ffffff';q.fillRect(x+4,0,2,H);}const r=random(9);for(let i=0;i<260;i++){q.fillStyle=i%2?'rgba(255,255,255,.75)':'rgba(190,212,236,.4)';q.fillRect(r()*W,r()*H,2+r()*4,1+r()*2);}},{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:renderer.capabilities.getMaxAnisotropy()});
  const n=round((end+90+40)/3),P=[],U=[],I=[];for(let i=0;i<=n;i++){const z=-40+i*3,mid=-R.centre(min(z,end));for(let j=0;j<=6;j++){const X=mid-R.HALF+j*5;P.push(X,snow(X,z,end),z);U.push(j*2.5,z/7);}}
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a=i*7+j,b=a+7;I.push(a,b,a+1,a+1,b,b+1);}
  const p=keep(new T.BufferGeometry());p.setAttribute('position',new T.Float32BufferAttribute(P,3));p.setAttribute('uv',new T.Float32BufferAttribute(U,2));p.setIndex(I);p.computeVertexNormals();const piste=new T.Mesh(p,lambert({map}));piste.receiveShadow=true;scene.add(piste);
 }

 /* ---------- bergen, lucht en zon ---------- */
 function mountains(){
  const all=new T.Group(),light=new T.Vector3(-.62,.55,-.5).normalize();scene.add(all);
  // Van ver naar dichtbij; hoe verder weg, hoe blauwer. De hoogste top staat net naast het midden.
  [{r:1240,deep:260,high:330,haze:.5,seed:3,f:.0062,peaks:[[.12,.075,1],[-.52,.1,.72],[.66,.11,.78],[-.17,.06,.6],[.37,.07,.66],[-.95,.1,.7]],n:190},{r:900,deep:240,high:205,haze:.26,seed:11,f:.0085,peaks:[[-.27,.1,.86],[.42,.1,.84],[-.86,.14,.95],[.95,.14,.9]],n:150},{r:620,deep:170,high:82,haze:.16,seed:23,f:.012,peaks:[[-.7,.2,1],[.76,.2,1]],n:120,wood:1},{r:505,deep:120,high:74,y:-62,haze:.3,seed:31,f:.014,peaks:[[-.4,.3,.8],[.5,.3,.9]],n:110,wood:1},{r:400,deep:100,high:66,y:-104,haze:.2,seed:43,f:.018,peaks:[[.1,.3,.7],[-.8,.3,1],[.8,.2,1]],n:110,wood:1}].forEach((q,layer)=>{
   const rows=q.wood?12:26,P=[],C=[],I=[],span=PI*1.15,c=new T.Color(),haze=new T.Color(HAZE),white=new T.Color('#ffffff'),shade=new T.Color('#a9c3e6'),rock=new T.Color('#7a7f9b'),rock2=new T.Color('#5d6588'),wood=new T.Color('#5f8d86');
   const top=u=>{let k=.34;for(const [m,w,h] of q.peaks){const d=abs(u*1.8-m)/w;k=max(k,h*max(0,1-d*.62)**1.05+.1*(1/(1+d*d)));}return k;};
   for(let j=0;j<=rows;j++)for(let i=0;i<=q.n;i++){const u=i/q.n-.5,v=j/rows,a=u*span,r=q.r+v*q.deep,x=sin(a)*r,z=cos(a)*r,s=ridge(x*q.f+q.seed,z*q.f+q.seed),rise=min(1,v/.72)**1.15*(v>.72?1-(v-.72)*1.6:1),h=q.high*rise*top(u)*(.55+.62*s);P.push(x+(hash(i,j+layer*9)-.5)*q.r*.006,h-q.high*.2+(q.y||0),z);}
   for(let j=0;j<rows;j++)for(let i=0;i<q.n;i++){const a=j*(q.n+1)+i,b=a+q.n+1;(i+j)%2?I.push(a,a+1,b,a+1,b+1,b):I.push(a,a+1,b+1,a,b+1,b);}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const f=g.toNonIndexed();g.dispose();f.computeVertexNormals();const pos=f.attributes.position,nor=f.attributes.normal,m=new T.Vector3();
   for(let t=0;t<pos.count;t+=3){
    m.fromBufferAttribute(nor,t);if(m.y<0)m.negate();const y=(pos.getY(t)+pos.getY(t+1)+pos.getY(t+2))/3,k=(y-(q.y||0)+q.high*.2)/q.high,lit=clamp(m.dot(light)*.85+.42),grit=hash(t,layer),steep=1-m.y;
    if(q.wood)c.copy(wood).lerp(white,clamp(k*1.1-.12+.35*grit)).multiplyScalar(.82+.22*lit);
    else{const snowy=k>.2+.3*steep+.12*grit&&!(steep>.52&&grit>.42);c.copy(snowy?shade:rock2).lerp(snowy?white:rock,lit);}
    c.lerp(haze,clamp(q.haze+.75*(1-clamp(k*2.6))));for(let n=0;n<3;n++)C.push(c.r,c.g,c.b);
   }
   f.setAttribute('color',new T.Float32BufferAttribute(C,3));keep(f);const o=new T.Mesh(f,keep(new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})));o.renderOrder=-8+layer;o.frustumCulled=false;all.add(o);
   // Een sluier van dalnevel onder de bergen.
   const veil=new T.Mesh(keep(new T.CylinderGeometry(q.r-6,q.r-6,420,48,1,true,-span/2,span)),keep(new T.MeshBasicMaterial({color:HAZE,fog:false,side:T.DoubleSide})));veil.position.y=-q.high*.12-210+(q.y||0);veil.frustumCulled=false;all.add(veil);
  });
  const sky=canvasTexture(4,256,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);[[0,'#3f86d6'],[.25,'#6cabe8'],[.44,'#acd2f2'],[.52,HAZE],[1,HAZE]].forEach(([p,c])=>g.addColorStop(p,c));q.fillStyle=g;q.fillRect(0,0,w,h);});
  const dome=new T.Mesh(keep(new T.SphereGeometry(1650,24,24)),keep(new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false})));dome.renderOrder=-20;dome.frustumCulled=false;all.add(dome);
  const sprite=(paint,size,x,y,z,o={})=>{const s=new T.Sprite(keep(new T.SpriteMaterial({map:canvasTexture(128,128,paint),fog:false,depthWrite:false,transparent:true,...o})));s.scale.set(...size,1);s.position.set(x,y,z);s.renderOrder=-15;all.add(s);return s;};
  sprite((q)=>{const g=q.createRadialGradient(64,64,2,64,64,64);[[0,'rgba(255,255,245,1)'],[.16,'rgba(255,250,215,.95)'],[.26,'rgba(255,240,180,.42)'],[1,'rgba(255,240,190,0)']].forEach(([p,c])=>g.addColorStop(p,c));q.fillStyle=g;q.fillRect(0,0,128,128);},[430,430],620,470,1250);
  const puff=seed=>q=>{const r=random(seed);for(let i=0;i<16;i++){const x=26+r()*76,y=58+r()*18-sin((x-26)/76*PI)*16,s=9+r()*17,g=q.createRadialGradient(x,y,1,x,y,s);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128);}};
  world.clouds=[[-560,360,1150,480,9],[180,440,1250,560,31],[-900,300,820,460,77],[840,330,900,520,54],[-150,330,1300,380,5]].map(([x,y,z,s,seed])=>sprite(puff(seed),[s,s*.55],x,y,z,{opacity:.85}));
  world.backdrop=all;
 }

 /* ---------- bos, lift, huisjes ---------- */
 const lift=z=>-R.centre(z)+SIDE+9.5;            // de lift loopt links van de piste
 function forest(end){
  const green=['#4f8f74','#5c9e7d','#478069'],parts=[[cyl(.13,.19,.9,6),'#80604c',at(0,.4,0)]];
  [[1.25,1.75,1.3],[1.0,1.55,2.25],[.68,1.35,3.15]].forEach(([r,h,y],i)=>{parts.push([new T.ConeGeometry(r,h,9),green[i],at(0,y,0,0,i,0)],[new T.ConeGeometry(r*.8,h*.72,9),'#f4faff',at(0,y+h*.17,0,0,i+.3,0)]);});
  const tree=bundle(parts),m=lambert({vertexColors:true,flatShading:true}),r=random(4242),spots=[];
  for(let z=-46;z<end+190;z+=2.35){for(const s of [-1,1]){const far=SIDE+2+58*r()**1.7,X=-R.centre(min(z,end))+s*far,zz=z+r()*2.4;if(abs(X-lift(min(zz,end)))<4.4||zz>end-14&&zz<end+70&&far<44)continue;spots.push([X,zz,.62+r()*.75,r()*TAU]);}}
  // In stukken van 120 meter, zodat alleen het bos in beeld getekend wordt.
  const cut=120,groups=new Map();for(const s of spots){const k=floor((s[1]+60)/cut);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(s);}
  world.woods=[...groups].map(([k,list])=>{const o=new T.InstancedMesh(tree,m,list.length);list.forEach(([X,z,s,a],i)=>o.setMatrixAt(i,at(X,snow(X,z,end)-.15,z,0,a,0,s,s*(.95+.25*hash(i,k)),s)));o.castShadow=true;o.frustumCulled=false;o.userData.z=k*cut;scene.add(o);keep(o);return o;});
  world.trees=spots.length;
 }
 function cableway(end){
  const steel='#66789a',pylon=bundle([[cyl(.16,.24,8.6,8),steel,at(0,4.2,0)],[box(4.2,.22,.3),steel,at(0,8.4,0)],[box(.5,.3,1.3),'#f0b94a',at(1.9,8.45,0)],[box(.5,.3,1.3),'#f0b94a',at(-1.9,8.45,0)]]),m=lambert({vertexColors:true}),posts=[];
  for(let z=-20;z<end+40;z+=62)posts.push(z);const o=new T.InstancedMesh(pylon,m,posts.length);posts.forEach((z,i)=>{const X=lift(min(z,end));o.setMatrixAt(i,at(X,snow(X,z,end),z));});o.frustumCulled=false;scene.add(o);keep(o);
  const rope=keep(new T.LineBasicMaterial({color:'#51607c'}));world.rope=(z,s)=>{const i=clamp(floor((z+20)/62),0,posts.length-2),a=posts[i],b=posts[i+1],t=(z-a)/(b-a),Xa=lift(min(a,end)),Xb=lift(min(b,end));return new T.Vector3(mix(Xa,Xb,t)+s*1.9,mix(snow(Xa,a,end),snow(Xb,b,end),t)+8.45-1.1*4*t*(1-t),z);};
  for(const s of [-1,1]){const pts=[];for(let z=-20;z<=posts[posts.length-1];z+=7)pts.push(world.rope(z,s));scene.add(new T.Line(keep(new T.BufferGeometry().setFromPoints(pts)),rope));}
  const chair=bundle([[cyl(.035,.035,1.9,5),'#51607c',at(0,-.95,0)],[box(1.25,.1,.5),'#d9566b',at(0,-2,.05)],[box(1.25,.62,.09),'#d9566b',at(0,-1.68,-.2)],[box(1.3,.06,.06),'#51607c',at(0,-1.75,.42)]]);
  world.lift={mesh:new T.InstancedMesh(chair,m,28),length:posts[posts.length-1]+20};world.lift.mesh.frustumCulled=false;scene.add(world.lift.mesh);keep(world.lift.mesh);
 }
 function village(end){
  const m=lambert({vertexColors:true}),prism=(w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g;};
  const chalet=(wall,door)=>{const p=[[box(6,1.6,5),'#d9d2ca',at(0,.7,0)],[box(6,2.2,5),wall,at(0,2.5,0)],[prism(6,2.3,5),wall,at(0,3.6,0)],[box(1.1,1.9,.12),door,at(0,.95,-2.55)],[cyl(.32,.32,1.7,8),'#b3776a',at(1.5,5.6,.6)],[cyl(.42,.36,.24,8),'#ffffff',at(1.5,6.5,.6)],[box(6.4,.14,1),'#a2714d',at(0,1.75,-2.9)],[box(6.4,.12,.08),'#a2714d',at(0,2.35,-3.35)]];
   for(const s of [-1,1]){p.push([box(4.45,.34,6.3),'#ffffff',at(s*1.66,4.95,0,0,0,-s*.655)],[box(4.5,.1,6.1),'#8a5c43',at(s*1.62,4.74,0,0,0,-s*.655)]);for(const y of [1,3]){p.push([box(1.05,.95,.1),'#fff4cf',at(s*1.9,y,-2.53)],[box(1.25,.12,.14),'#ffffff',at(s*1.9,y-.54,-2.56)]);}for(let i=0;i<5;i++)p.push([cyl(.05,.05,.6,5),'#a2714d',at(s*(.4+i*.66),2.1,-3.35)]);}return bundle(p);};
  const kinds=[chalet('#b98560','#dd5484'),chalet('#a87350','#4f86c6'),chalet('#c99a6c','#5a9b78')];
  [[-24,18,.5,0,1.25],[24,16,-.55,1,1.2],[-32,44,.35,2,1.15],[31,46,-.4,0,1.25],[-15,72,.12,1,1.3],[13,76,-.1,2,1.4],[0,96,0,0,1.5]].forEach(([X,z,a,k,s])=>{const o=mesh(scene,kinds[k],m,X-R.centre(end),snow(X-R.centre(end),end+z,end)-.1,end+z);o.rotation.y=a;o.scale.setScalar(s);});
  const man=bundle([[ball(.55),'#ffffff',at(0,.45,0)],[ball(.4),'#ffffff',at(0,1.15,0)],[ball(.29),'#ffffff',at(0,1.67,0)],[new T.ConeGeometry(.06,.36,7),'#f08a3c',at(0,1.67,-.42,-PI/2)],[ball(.04,6),'#3a3548',at(.1,1.76,-.26)],[ball(.04,6),'#3a3548',at(-.1,1.76,-.26)],[ball(.05,6),'#3a3548',at(0,1.24,-.39)],[ball(.05,6),'#3a3548',at(0,1.04,-.4)],[new T.TorusGeometry(.27,.075,6,14),'#dd5484',at(0,1.43,0,PI/2)],[cyl(.19,.21,.3,10),'#4f86c6',at(0,2.0,0)],[ball(.1,8),'#fff1c9',at(0,2.2,0)],[cyl(.025,.03,.8,5),'#80604c',at(.6,1.3,0,0,0,-1)],[cyl(.025,.03,.8,5),'#80604c',at(-.6,1.3,0,0,0,1)]]);
  [[-1,70],[1,210],[-1,365],[1,500],[-1,650],[1,760]].filter(([,z])=>z<end-30).concat([[-1,end+9],[1,end+13]]).forEach(([s,z])=>{const X=-R.centre(z)+s*(R.HALF+3.6),o=mesh(scene,man,m,X,snow(X,z,end),z);o.rotation.y=s*.5;o.castShadow=true;});
  // Start- en finishboog.
  const arch=(z,text,a,b,yBack=0)=>{const g=new T.Group(),X=-R.centre(min(z,end));g.position.set(X,R.ground(z,end),z);scene.add(g);const w=R.HALF-3.5;
   const posts=bundle([-1,1].flatMap(s=>[[cyl(.34,.34,5.4,14),a,at(s*w,2.6,0)],[cyl(.36,.36,.6,14),b,at(s*w,1.5,0)],[cyl(.36,.36,.6,14),b,at(s*w,3.2,0)],[ball(.5,12),b,at(s*w,5.5,0)]]));mesh(g,posts,m).castShadow=true;
   if(!text)return g;const map=canvasTexture(1024,128,(q,W,H)=>{q.fillStyle=a;q.fillRect(0,0,W,H);for(let x=0;x<W;x+=32)for(let y=0;y<2;y++){q.fillStyle=(x/32+y)%2?'#ffffff':'#3a3548';if(x<160||x>=W-160)q.fillRect(x,y*64,32,64);}q.fillStyle='#ffffff';q.font='900 92px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,W/2,H/2+6);}),banner=mesh(g,box(w*2-.4,2.1,.16),[0,1,2,3,4,5].map(i=>i>3?lambert({map}):flatMat(a)),0,5.05,0);banner.castShadow=true;return g;};
  arch(6,'','#4f86c6','#ffd23f');
  // START staat op de sneeuw, zodat je de bergen blijft zien.
  const start=mesh(scene,new T.PlaneGeometry(9,2.2),lambert({transparent:true,polygonOffset:true,polygonOffsetFactor:-2,map:canvasTexture(512,128,(q,W,H)=>{q.fillStyle='#4f86c6';q.font='900 118px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('START',W/2,H/2+8);})}),0,R.ground(6,end)+.06,6);start.rotation.set(-PI/2+R.angleAt(6,end),0,PI);arch(end,'FINISH','#dd5484','#ffd23f');
  const line=canvasTexture(256,32,(q,W,H)=>{for(let x=0;x<16;x++)for(let y=0;y<2;y++){q.fillStyle=(x+y)%2?'#ffffff':'#4a4266';q.fillRect(x*16,y*16,16,16);}});const f=mesh(scene,new T.PlaneGeometry(R.HALF*2-7,1.6),lambert({map:line,polygonOffset:true,polygonOffsetFactor:-2}),-R.centre(end),R.ground(end,end)+.04,end);f.rotation.x=-PI/2+R.angleAt(end,end);
  const hut=bundle([[box(5,2.6,4),'#b98560',at(0,1.2,0)],[prism(5,1.5,4),'#b98560',at(0,2.5,0)],[box(3.3,.3,5),'#ffffff',at(1.35,3.35,0,0,0,-.55)],[box(3.3,.3,5),'#ffffff',at(-1.35,3.35,0,0,0,.55)],[box(1.1,1.8,.1),'#4f86c6',at(0,1,2.03)]]),h=mesh(scene,hut,m,-R.HALF-1,snow(-R.HALF-1,-8,end)-.2,-8);h.rotation.y=.5;
  // Stokken langs de rand: oranje links, blauw rechts, met een vlaggetje.
  for(const s of [-1,1]){const g=bundle([[cyl(.045,.045,1.7,6),s>0?'#f08a3c':'#4f86c6',at(0,.8,0)],[box(.5,.3,.03),'#ffd23f',at(-s*.26,1.45,0)]]),list=[];for(let z=8;z<=end;z+=18)list.push(z);const o=new T.InstancedMesh(g,m,list.length);list.forEach((z,i)=>{const X=-R.centre(z)+s*(R.HALF+.5);o.setMatrixAt(i,at(X,snow(X,z,end),z));});o.frustumCulled=false;scene.add(o);keep(o);}
 }

 /* ---------- poortjes ---------- */
 function gates(s){
  const end=s.run.length,flag=(color)=>bundle([-1,1].flatMap(k=>[[cyl(.055,.065,2.1,8),color,at(k*R.GATE,.95,0)],[box(.95,.62,.05),color,at(k*(R.GATE+.5),1.6,0)],[box(.95,.14,.06),'#ffffff',at(k*(R.GATE+.5),1.6,0)],[ball(.09,8),'#ffffff',at(k*R.GATE,2.02,0)]])),m=lambert({vertexColors:true}),kinds={red:flag('#e34f52'),blue:flag('#3f7fd0'),good:flag('#55b97c'),miss:flag('#a9b2c4')};
  const chevron=canvasTexture(128,128,q=>{q.strokeStyle='#fff';q.lineWidth=17;q.lineCap=q.lineJoin='round';for(const y of [30,72]){q.beginPath();q.moveTo(28,y);q.lineTo(64,y+32);q.lineTo(100,y);q.stroke();}});
  world.gates=s.gates.map((g,i)=>{const o=new T.Group();o.position.set(-g.x,R.ground(g.z,end),g.z);scene.add(o);const mesh_=new T.Mesh(g.blue?kinds.blue:kinds.red,m);mesh_.castShadow=true;o.add(mesh_);const hint=new T.Mesh(world.plate??=keep(new T.PlaneGeometry(3.4,3.4)),keep(new T.MeshBasicMaterial({map:chevron,color:g.blue?'#3f7fd0':'#e34f52',transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})));hint.rotation.set(-PI/2+R.angleAt(g.z,end),0,0);hint.scale.y=-1;hint.material.side=T.DoubleSide;hint.position.y=.07;o.add(hint);return {o,mesh:mesh_,hint,state:0,pop:0};});world.kinds=kinds;
 }

 /* ---------- de skiër: poppetje, ski's, stokken, sporen en stuifsneeuw ---------- */
 function buildRider(profile,ski){
  const pivot=new T.Group(),lean=new T.Group(),feet=new T.Group(),doll=Avatar3D.create();pivot.rotation.order='YXZ';scene.add(pivot);pivot.add(lean,feet);lean.add(doll.root);
  const {hand,...outfit}=profile.outfit,who={look:profile.look,outfit,items:profile.items},own=DressingKit.record(()=>DressingKit.detail(.6,()=>{for(const side of [-1,1]){const o=DressingSki.ski(feet,ski,side);o.position.x=side*.31;o.userData.side=side;}}));feet.scale.setScalar(WorldDoll.SCALE);
  feet.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  rider={pivot,lean,feet,doll,who,ski,own,poles:null,revision:-1,x:0,z:0,cheer:0,dip:0};
 }
 function holdPoles(){
  const n=rider.doll.debug().revision??0;if(n===rider.revision)return;rider.revision=n;if(rider.poles)DressingKit.release(rider.poles);
  const hands=rider.doll.hands?.()||[];rider.poles=DressingKit.record(()=>DressingKit.detail(.6,()=>hands.forEach((h,i)=>{const p=DressingSki.pole(h,rider.ski,1.12);p.name='pole'+i;p.traverse(o=>{if(o.isMesh)o.castShadow=true;});})));rider.sticks=hands.map((h,i)=>h.getObjectByName('pole'+i));
 }
 const TRAIL=260,DUST=still.matches?40:170;
 function effects(){
  world.trails=[-1,1].map(side=>{const g=keep(new T.BufferGeometry()),pos=new Float32Array(TRAIL*6),idx=[];for(let i=0;i<TRAIL-1;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);const o=new T.Mesh(g,world.track??=keep(new T.MeshBasicMaterial({color:'#a9c4e4',transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));o.frustumCulled=false;o.renderOrder=1;scene.add(o);return {o,pos,side,n:0};});
  const dot=canvasTexture(32,32,q=>{const g=q.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.6,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,32,32);});
  const points=(n,size,opacity)=>{const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-9999),3));const o=new T.Points(g,keep(new T.PointsMaterial({map:dot,size,transparent:true,opacity,depthWrite:false,color:'#ffffff'})));o.frustumCulled=false;o.renderOrder=5;scene.add(o);return o;};
  world.dust={o:points(DUST,.2,.75),list:Array.from({length:DUST},()=>({life:0})),i:0};
  const flakes=still.matches?0:220;if(flakes){world.flakes=points(flakes,.09,.9);const r=random(77);world.flakeSeed=Array.from({length:flakes},()=>[r()*26,r()*13,r()*26,.6+r()*.9]);}
 }
 function puff(x,y,z,vx,vy,vz,life){const d=world.dust,p=d.list[d.i=(d.i+1)%DUST];Object.assign(p,{x,y,z,vx,vy,vz,life});}
 function mark(s){
  const end=s.run.length,h=s.heading,side=[cos(h),sin(h)],skid=clamp(abs(s.turnRate)*.12+abs(h)*.12+s.brake*.2);
  for(const t of world.trails){const X=-s.x+side[0]*t.side*.145,z=s.z+side[1]*t.side*.145,w=.04+.13*skid;t.pos.copyWithin(0,6);const o=(TRAIL-1)*6;for(const [k,q] of [[0,-1],[3,1]]){const a=X+side[0]*w*q,b=z+side[1]*w*q;t.pos[o+k]=a;t.pos[o+k+1]=snow(a,b,end)+.03;t.pos[o+k+2]=b;}
   if(!t.n)for(let i=0;i<TRAIL-1;i++)t.pos.copyWithin(i*6,o,o+6);t.n++;t.o.geometry.attributes.position.needsUpdate=true;}
 }

 /* ---------- opbouwen en tekenen ---------- */
 function build(s,profile,ski){
  scene=new T.Scene();scene.fog=new T.Fog(HAZE,110,470);scene.background=new T.Color(HAZE);world={end:s.run.length};
  scene.add(new T.HemisphereLight('#e6f1ff','#b2c7e6',1.95));const sun=new T.DirectionalLight('#fff1d6',1.95);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:16,bottom:-13,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);world.sun=sun;
  terrain(world.end);mountains();forest(world.end);cableway(world.end);village(world.end);gates(s);effects();buildRider(profile,ski);
 }
 function mount(el,s,profile,ski,onLost){dispose();lost=false;last=0;
  try{
   renderer=Render3D.open({vervang:el});canvas=renderer.domElement;renderer.setPixelRatio(min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
   camera=new T.PerspectiveCamera(60,1,.1,1900);build(s,profile,ski);observer=new ResizeObserver(resize);observer.observe(canvas);resize();const mine=renderer;
   canvas.addEventListener('webglcontextlost',()=>{if(renderer===mine){lost=true;onLost?.();}});canvas.addEventListener('webglcontextrestored',()=>{if(renderer===mine){lost=false;resize();}});return true;
  }catch(e){console.warn('Skipiste',e);dispose();return false;}
 }
 function resize(){if(!renderer||!canvas)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 function draw(s,now=performance.now(),paused=false){
  if(!renderer||lost||!s)return;const dt=paused?0:clamp((now-(last||now))/1000,0,.05),first=!last;last=now;now3+=dt*1000;const end=world.end,calm=still.matches;
  const X=-s.x,y=snow(X,s.z,end),speed=clamp(s.v/24),h=s.heading,dir=[-sin(h),cos(h)],pitch=R.angleAt(s.z,end)*cos(h),tilt=(snow(X+.6,s.z,end)-snow(X-.6,s.z,end))/1.2;
  // Hang de bocht in: hoe harder en scherper, hoe schever.
  const bank=clamp(s.turnRate*(.1+.26*speed)+s.steer*.24*speed,-.62,.62);rider.bank=mix(rider.bank??0,bank,1-exp(-9*dt));rider.cheer=mix(rider.cheer,s.finished?1:0,1-exp(-3*dt));
  const {pivot,lean,feet,doll}=rider;pivot.position.set(X,y+.02-(s.deep?.12:0),s.z);pivot.rotation.set(pitch,-h,0);const side=-sin(h)*R.angleAt(s.z,end)+tilt*cos(h)*.8;lean.rotation.z=rider.bank+side*.25;feet.rotation.z=rider.bank*.5+side;lean.position.y=.02+abs(rider.bank)*.04;
  doll.update(rider.who,new T.Vector3(),{now,ski:{turn:clamp(s.steer*.7+s.turnRate*.25,-1,1),tuck:s.tuck,brake:s.finished?0:s.brake,cheer:s.countdown>0?0:rider.cheer,speed}});holdPoles();
  rider.sticks?.forEach((p,i)=>p&&p.rotation.set(mix(.55+.5*s.tuck+.25*speed,-.2,rider.cheer),0,(i?1:-1)*(.12-.08*s.tuck)));
  for(const o of feet.children){const k=o.userData.side;o.rotation.y=-k*.2*s.brake*(s.finished?.4:1);o.position.z=k*rider.bank*.25;}
  const moved=hypot(X-rider.x,s.z-rider.z);if(first||moved>.45){if(!s.countdown||first)mark(s);rider.x=X;rider.z=s.z;}
  // Stuifsneeuw achter je ski's, vooral in scherpe bochten.
  if(dt&&!s.countdown&&s.v>3){const force=clamp(abs(s.turnRate)*.38*speed+abs(h)*.35*speed+s.brake*.7+(s.deep?.5:0)+speed*.05),n=force*(calm?20:150)*dt;for(let i=0;i<n||(i<1&&Math.random()<n);i++){const k=Math.random()<.5?-.15:.15,out=-sign(h||s.steer||1),q=Math.random();puff(X+cos(h)*k-dir[0]*(.4+q),y+.08,s.z+sin(h)*k-dir[1]*(.4+q),dir[0]*s.v*.35-out*cos(h)*force*3*q,1+force*2.6*Math.random(),dir[1]*s.v*.35-out*sin(h)*force*3*q,.45+.5*Math.random());}}
  {const a=world.dust.o.geometry.attributes.position;world.dust.list.forEach((p,i)=>{if(p.life>0){p.life-=dt;p.vy-=5.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;a.setXYZ(i,p.x,p.y,p.z);}else a.setXYZ(i,0,-9999,0);});a.needsUpdate=true;}
  world.gates.forEach((g,i)=>{const q=s.gates[i];if(q.state!==g.state){g.state=q.state;g.mesh.geometry=q.state>0?world.kinds.good:world.kinds.miss;g.pop=1;}g.pop=max(0,g.pop-dt*1.8);g.o.visible=q.z>s.z-14&&q.z<s.z+230;g.mesh.rotation.z=g.pop&&!calm?sin(now3*.03)*.12*g.pop:0;g.hint.visible=!q.state&&i<s.next+3;g.hint.material.opacity=i===s.next?.72+.2*sin(now3*.006):.28;});
  for(const w of world.woods)w.visible=w.userData.z>s.z-220&&w.userData.z<s.z+500;
  const l=world.lift;for(let i=0;i<28;i++){const up=i%2,p=((i/28+now3*.0000045*(up?-1:1))%1+1)%1,q=world.rope(-20+p*(l.length-2),up?1:-1);l.mesh.setMatrixAt(i,at(q.x,q.y,q.z,0,up?PI:0,calm?0:sin(now3*.001+i)*.04));}l.mesh.instanceMatrix.needsUpdate=true;
  // De camera zweeft achter je aan en kijkt vooruit de berg af.
  const v=world.view??={h:h*.4,back:7,roll:0},k=first?1:1-exp(-4.5*dt);v.h=mix(v.h,h*.42,k);v.roll=mix(v.roll,calm?0:-rider.bank*.09,k);const tall=camera.aspect<.8,cheer=s.finished?rider.cheer:0,back=(tall?6.9:5.7)+speed*1.6-cheer*1.2,spin=v.h+cheer*(calm?.4:2.45),cx=X+sin(spin)*back,cz=s.z-cos(spin)*back,cy=max(mix(y+(tall?3.3:2.7)+back*.12,y+1.7,cheer),snow(cx,cz,end)+mix(1.6,.9,cheer));
  camera.position.set(cx,cy,cz);camera.fov=(tall?66:56)+(calm?0:speed*9);camera.updateProjectionMatrix();const ahead=9*(1-cheer);camera.lookAt(X-sin(v.h)*ahead,mix(R.ground(s.z+ahead,end)+(tall?1.5:2.1),y+1.15,cheer),s.z+cos(v.h)*ahead);camera.rotateZ(v.roll);
  world.sun.position.set(X+20,y+22,s.z+mix(-7,16,cheer));world.sun.target.position.set(X,y,s.z+3);
  world.backdrop.position.set(camera.position.x*.9,camera.position.y-38,camera.position.z);world.clouds.forEach((c,i)=>{c.userData.x??=c.position.x;c.position.x=c.userData.x+(calm?0:sin(now3*.00002+i)*60);});
  if(world.flakes){const a=world.flakes.geometry.attributes.position,wrap=(n,m)=>((n%m)+m)%m;world.flakeSeed.forEach(([x,yy,z,f],i)=>{a.setXYZ(i,camera.position.x-13+wrap(x+now3*.0004*f-camera.position.x,26),camera.position.y-6+wrap(yy-now3*.0011*f-camera.position.y,13),camera.position.z-13+wrap(z-camera.position.z,26));});a.needsUpdate=true;}
  renderer.render(scene,camera);
 }
 function dispose(){
  observer?.disconnect();observer=null;if(rider){rider.doll.dispose();DressingKit.release(rider.own);if(rider.poles)DressingKit.release(rider.poles);rider=null;}
  trash.forEach(o=>o.dispose?.());trash=[];world?.sun?.shadow.map?.dispose();const old=renderer;renderer=null;if(old)Render3D.sluit(old);scene=world=canvas=camera=null;
 }
 function debug(){return {ready:!!renderer&&!lost,lost,calls:renderer?.info.render.calls||0,triangles:renderer?.info.render.triangles||0,trees:world?.trees||0,doll:rider?.doll.debug()||null,poles:rider?.sticks?.filter(Boolean).length||0,camera:camera?.position.toArray(),spot:rider?.pivot.position.toArray(),lean:rider?.bank||0};}
 return {mount,draw,resize,dispose,debug,snow};
})();
