/* The detailed star of the fitting room, made light enough to walk through every 3D world.
   All parts are built with fewer segments and baked into one skinned mesh with real joints:
   hips, knees, ankles, elbows and a skirt that follows the legs. It replaces Avatar3D.create()
   and keeps its interface; the simple figure stays available as Avatar3D.simple. */
const WorldDoll=(()=>{
 const T=THREE,{sin,cos,PI,exp,abs,max,min}=Math,SCALE=.47,HIP=1.2,KNEE=.61,ANKLE=.13,SKIRT=1.27,DETAIL=.5,sides=[-1,1];
 const simple=Avatar3D.create,clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
 const still=matchMedia('(prefers-reduced-motion: reduce)'),empty=new T.BufferGeometry();

 /* One material for every plain part: colour, roughness, metal and glow travel with the vertices. */
 function plainMaterial(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 finish;varying vec3 vFinish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;');
   s.fragmentShader='varying vec3 vFinish;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*vFinish.z;diffuseColor.rgb*=1.-vFinish.z;');
  };return m;
 }
 const isPlain=m=>!m.map&&!m.transparent&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial);

 /* ---------- baking ---------- */
 function bake(doll){
  const {root,rig,sections}=doll,{body,head,arms,elbows,holders,legs}=rig,joint=(parent,x,y,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  root.position.set(0,0,0);root.rotation.set(0,0,0);
  const hips=sides.map(s=>joint(body,.184*s,HIP)),knees=hips.map(h=>joint(h,0,KNEE-HIP)),ankles=knees.map(k=>joint(k,0,ANKLE-KNEE)),laps=sides.map(()=>joint(body,0,SKIRT)),drapes=laps.map(l=>joint(l,0,KNEE-SKIRT)),seat=joint(body,0,SKIRT),snug=rig.skirt?.slim&&!rig.coat?.closed;
  const pet=sections.get('pet')?.objects[0]||null,parts=[...sections.values()],ticks=parts.flatMap(s=>s.ticks),eyes=parts.flatMap(s=>s.eyes),tails=parts.flatMap(s=>s.tails);
  // Whatever an accessory moves by itself (ears, wings, a rope) shows up by trying its motion.
  const nodes=parts.flatMap(s=>s.objects),state=()=>nodes.map(o=>{o.updateMatrix();return o.matrix.elements.join()+(o.isMesh?o.geometry.uuid+(o.geometry.attributes.position?.version||0):'');});
  const run=(t,f,w)=>ticks.forEach(k=>k(t,f,w)),moving=new Set(),loose=new Set();
  if(ticks.length){run(300,0,0);const shape=nodes.map(o=>o.geometry?.uuid),rest=state();for(const [t,f,w] of [[811,.5,.6],[1507,-.4,-.7]]){run(t,f,w);state().forEach((k,i)=>{if(k===rest[i])return;(nodes[i].isMesh&&nodes[i].geometry.uuid!==shape[i]?loose:moving).add(nodes[i]);});}run(300,0,0);}
  const fixed=new Set([root,body,head,...arms,...elbows,...holders,...eyes.map(e=>e.node),...tails,...moving]);if(pet)fixed.add(pet);
  root.updateMatrixWorld(true);
  const bones=[],index=new Map(),bone=o=>{if(!index.has(o)){index.set(o,bones.length);bones.push(o);}return index.get(o);};
  const groups=new Map(),worn=new Set(sections.get('worn')?.objects||[]),held=new Set(sections.get('hand')?.objects||[]),box=new T.Box3(),centre=new T.Vector3(),size=new T.Vector3(),full=new T.Matrix4(),normal=new T.Matrix3(),place=new T.Matrix4(),tone=new T.Color();
  let count=0;
  for(const o of nodes){
   if(!o.isMesh||loose.has(o)||!o.geometry.attributes.position)continue;count++;
   let owner=o;while(owner&&!fixed.has(owner)&&!legs.includes(owner))owner=owner.parent;
   const m=o.material,plain=isPlain(m),key=(plain?'plain':m.uuid)+'|'+(plain?0:o.renderOrder);let g=groups.get(key);
   if(!g)groups.set(key,g={material:plain?null:m,order:plain?0:o.renderOrder,pos:[],nor:[],uv:[],col:[],fin:[],si:[],sw:[],idx:[],n:0});
   const leg=legs.indexOf(owner),src=o.geometry,P=src.attributes.position,N=src.attributes.normal,U=src.attributes.uv,C=src.attributes.color,I=src.index,copies=o.isInstancedMesh?o.count:1;
   let soft=false,mid=null;
   if(owner===body&&!held.has(o)){src.computeBoundingBox();box.copy(src.boundingBox).applyMatrix4(o.matrixWorld);box.getSize(size);box.getCenter(centre);soft=size.y>.2||size.x>.4;mid=centre.clone();}
   const glow=m.isMeshBasicMaterial?1:m.emissive&&m.emissive.getHex()?m.emissiveIntensity:0;
   for(let c=0;c<copies;c++){
    full.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(c,place);full.multiply(place);}normal.getNormalMatrix(full);
    const e=full.elements,q=normal.elements,base=g.n,flip=full.determinant()<0;tone.setRGB(1,1,1);if(plain)tone.copy(m.color);let tr=tone.r,tg=tone.g,tb=tone.b;if(o.instanceColor){o.getColorAt(c,tone);tr*=tone.r;tg*=tone.g;tb*=tone.b;}
    for(let i=0;i<P.count;i++){
     const x=P.getX(i),y=P.getY(i),z=P.getZ(i),X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];
     const a=N.getX(i),b=N.getY(i),d=N.getZ(i),nx=q[0]*a+q[3]*b+q[6]*d,ny=q[1]*a+q[4]*b+q[7]*d,nz=q[2]*a+q[5]*b+q[8]*d,l=Math.hypot(nx,ny,nz)||1;
     g.pos.push(X,Y,Z);g.nor.push(nx/l,ny/l,nz/l);const v=C&&m.vertexColors;g.col.push(tr*(v?C.getX(i):1),tg*(v?C.getY(i):1),tb*(v?C.getZ(i):1));
     if(plain)g.fin.push(m.roughness??1,m.metalness||0,glow);else g.uv.push(U?U.getX(i):0,U?U.getY(i):0);
     if(leg>=0){
      // Waist to thigh, thigh to shin and shin to foot bend smoothly.
      const h=1-smooth(1.0,1.3,Y),k=1-smooth(KNEE-.13,KNEE+.11,Y),f=1-smooth(ANKLE+.02,ANKLE+.13,Y);
      g.si.push(bone(body),bone(hips[leg]),bone(knees[leg]),bone(ankles[leg]));g.sw.push(1-h,h*(1-k),h*k*(1-f),h*k*f);
     }else if(mid){
      // Below the waist the front follows the thighs and shins, the back rests on the seat.
      const px=soft?X:mid.x,py=soft?Y:mid.y,pz=soft?Z:mid.z,v=clamp((SKIRT+.04-py)/.12),w=v*mix(snug?.94:0,1,smooth(-.35,.35,pz/max(.05,Math.hypot(px,pz)))),r=smooth(-.24,.24,px),d=1-smooth(KNEE-.1,KNEE+.1,py);
      const pull=[[body,1-v],[seat,v-w],[laps[0],w*(1-r)*(1-d)],[laps[1],w*r*(1-d)],[drapes[0],w*(1-r)*d],[drapes[1],w*r*d]].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=pull.reduce((n,q)=>n+q[1],0);
      for(const [b,n] of pull){g.si.push(n?bone(b):0);g.sw.push(n/sum);}
     }else{g.si.push(bone(owner),0,0,0);g.sw.push(1,0,0,0);}
    }
    g.n+=P.count;const total=I?I.count:P.count;
    for(let i=0;i<total;i+=3){const a=base+(I?I.getX(i):i),b=base+(I?I.getX(i+1):i+1),d=base+(I?I.getX(i+2):i+2);flip?g.idx.push(a,d,b):g.idx.push(a,b,d);}
   }
  }
  const skeleton=new T.Skeleton(bones,bones.map(b=>b.matrixWorld.clone().invert())),meshes=[],shell=new T.Sphere(new T.Vector3(0,1.6,.1),2.9);let triangles=0;
  for(const g of groups.values()){
   const geo=new T.BufferGeometry(),put=(name,data,n)=>geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
   put('position',g.pos,3);put('normal',g.nor,3);put('color',g.col,3);if(g.material)put('uv',g.uv,2);else put('finish',g.fin,3);
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(g.si,4));put('skinWeight',g.sw,4);geo.setIndex(g.idx);triangles+=g.idx.length/3;
   const material=g.material||plainMaterial();if(g.material){material.vertexColors=true;material.needsUpdate=true;}
   const mesh=new T.SkinnedMesh(geo,material);mesh.name=g.material?'doll-fabric':'doll';mesh.bind(skeleton,new T.Matrix4());mesh.renderOrder=g.order;mesh.boundingSphere=shell;mesh.castShadow=!material.transparent;mesh.receiveShadow=!material.transparent;
   mesh.raycast=tap;root.add(mesh);meshes.push(mesh);
  }
  // The loose parts have done their work; only names, fabrics and self-moving joints stay behind.
  for(const o of nodes)if(o.isMesh&&!loose.has(o)){if(o.name){const mark=new T.Object3D();mark.name=o.name;o.parent?.add(mark);}if(moving.has(o))o.layers.mask=0;else o.removeFromParent();if(!DressingKit.shared.has(o.geometry))o.geometry.dispose();o.geometry=empty;}
  loose.forEach(o=>{o.castShadow=true;o.frustumCulled=false;});
  return {hips,knees,ankles,laps,drapes,seat,pet,petY:pet?.position.y||0,ticks,eyes,tails,meshes,skeleton,count,triangles,textures:[...groups.values()].filter(g=>g.material?.map).length};
 }
 // Tapping a character needs no exact shape: a box around the body is quick and forgiving.
 const tapBox=new T.Box3(new T.Vector3(-.62,0,-.5),new T.Vector3(.62,3.25,.6)),inverse=new T.Matrix4(),ray=new T.Ray(),point=new T.Vector3();
 function tap(caster,hits){inverse.copy(this.matrixWorld).invert();ray.copy(caster.ray).applyMatrix4(inverse);if(!ray.intersectBox(tapBox,point))return;const at=point.clone().applyMatrix4(this.matrixWorld),distance=caster.ray.origin.distanceTo(at);if(distance>=caster.near&&distance<=caster.far)hits.push({distance,point:at,object:this});}

 /* ---------- one walking doll ---------- */
 function create(){
  const root=new T.Group(),scaler=new T.Group();root.name='avatar-3d';scaler.scale.setScalar(SCALE);root.add(scaler);
  let doll=null,kit=null,plan=null,maat={schaal:1,lengte:1,hoofd:2.548},signature='',revision=0,angle=0,phase=0,last=performance.now(),previous=null,flutter=0,speed=0,blinkAt=Math.random()*3000;
  const J={};
  function clear(){if(kit){for(const m of kit.meshes){m.geometry.dispose();m.material.dispose();m.removeFromParent();}kit.skeleton.dispose();}doll?.dispose();doll=kit=null;if(plan){plan.dispose();plan=null;}}
  function build(p){
   clear();revision++;maat={schaal:1,lengte:1,hoofd:2.548};
   try{
    // A family member has its own body (p.lijf): age, height, short hair and beard come from Familie. Not p.gezin: that is the family a player saved.
    if(p.lijf){doll=Familie.maak(DETAIL);doll.update({...p.lijf,look:p.look,outfit:p.outfit});maat=doll.bakklaar();scaler.scale.setScalar(SCALE*maat.schaal);kit=bake(doll);scaler.add(doll.root);return;}
    scaler.scale.setScalar(SCALE);
    const known=Object.fromEntries(Object.values(p.outfit||{}).filter(id=>p.items?.[id]).map(id=>[id,p.items[id]]));
    DressingKit.detail(DETAIL,()=>{doll=DressingDoll.create();doll.update({look:p.look,outfit:p.outfit},known);});kit=bake(doll);scaler.add(doll.root);
   }catch(e){console.warn('Eenvoudig poppetje',e);doll?.dispose();doll=kit=null;plan=simple();scaler.add(plan.root);}
  }
  const ease=(name,to,k)=>J[name]=(J[name]??to)+(to-(J[name]??to))*k;
  function update(p,position,options={}){
   const {moving=false,working=false,carrying=false,sitting=false,dance=-1,ski=null,now=performance.now()}=options;
   const key=JSON.stringify([p.look,p.outfit,Object.values(p.outfit||{}).map(id=>p.items?.[id]||ITEM_BY_ID[id]),p.lijf]);if(key!==signature&&Avatar.isReady()){build(p);signature=key;}
   const dt=min(.05,max(0,(now-last)/1000));last=now;let turn=0;
   // On skis the slope decides where you are and which way you face (ski-3d.js); here only the body moves.
   if(ski){root.position.set(0,0,0);root.rotation.set(0,0,0);previous=null;if(kit)poseSki(dt,now,ski);else plan?.update(p,new T.Vector3(),{now});return;}
   if(previous){
    const dx=position.x-previous.x,dz=position.z-previous.z,step=Math.hypot(dx,dz);
    if(moving&&step>.0001&&step<.5){const target=Math.atan2(dx,dz),diff=Math.atan2(sin(target-angle),cos(target-angle)),d=diff*min(1,dt*14);angle+=d;turn=dt?d/dt:0;}
    if(dt)speed+=((step<.5?step/dt:0)-speed)*min(1,dt*6);
   }
   if(!moving&&Number.isFinite(options.idleAngle)){
    const diff=options.idleAngle-angle;
    angle+=Math.atan2(sin(diff),cos(diff))*(1-exp(-5*dt));
   }
   root.position.copy(position);root.rotation.set(0,angle,0);previous=position.clone();if(moving)phase+=dt*11;
   if(plan){plan.root.scale.setScalar(1/SCALE);plan.update(p,position,options);plan.root.position.set(0,0,0);plan.root.rotation.set(0,0,0);return;}
   if(kit)pose(dt,now,turn,{moving,working,carrying,sitting,dance,ground:position.y});
  }
  function pose(dt,now,turn,{moving,working,carrying,sitting,dance,ground}){
   const {body,head,arms,elbows,holders,skirt,coat}=doll.rig,k=min(1,dt*18),slow=min(1,dt*9),calm=still.matches,t=calm?0:now,sway=calm?0:sin(t*.0017),breath=calm?0:sin(t*.0026),hold={...doll.sections.get('worn')?.hold,...doll.sections.get('hand')?.hold};
   const long=skirt&&skirt.tail,slim=skirt&&skirt.slim,wide=skirt?skirt.rad:0,over=coat&&coat.len!=='short',A=long?.15:slim?(skirt.len>1.1?.17:skirt.len>.75?.24:.32):Math.min(skirt?skirt.len>1.1?.24:skirt.len>.75?.36:.46:.55,over?coat.len==='long'?.32:.44:1),beat=sin(now*.012),sliding=sitting&&speed>.35;
   flutter+=(max(-1,min(1,turn*.12))-flutter)*(1-exp(-6*dt));if(calm)flutter=0;
   sides.forEach((side,i)=>{
    const wave=phase+(side>0?0:PI),swing=sin(wave),h=hold[side],busy=!!h;let hip=0,knee=0,ankle=0,arm=0,elbow=h?.elbow||0,out=h?.armZ??(wide||over?.5:coat?.42:.36),lift=0;
    if(sitting){const bend=sliding?.12:min(1.5,max(.25,ground/(KNEE*SCALE*maat.schaal*maat.lengte)*1.5));hip=-PI/2+.03;knee=bend;ankle=sliding?-.1:.05;if(!busy){arm=-.55;elbow=-.75;out=.16;}}
    else if(moving){hip=-A*swing;knee=.1+max(0,cos(wave))*A*1.75;ankle=-(hip+knee)*.55;arm=A*swing*(busy?.18:.95);if(!busy)elbow=-.38-.3*max(0,-swing);}
    if(carrying){arm=-1;elbow=-.38;out=.05;}else if(working&&!sitting){arm=-.88+sin(now*.014+i)*.2;elbow=-.75+sin(now*.014+i+1)*.2;out=.12;}
    if(dance===0){arm=-1.25+beat*.25;elbow=-1.2;out=.3;hip=0;knee=.12+.12*beat;}
    if(dance===1){out=1.25;arm=0;elbow=0;lift=.1;}
    if(dance===2){hip=-.5*max(0,beat*side);knee=.9*max(0,-beat*side)*.5;arm=.5*beat*side;elbow=-.8;out=.55;}
    if(dance===3){if(side===1){out=2.55+beat*.18;arm=0;elbow=0;}else{out=.75;arm=.1;elbow=-1.1;}hip=0;knee=.1+.1*beat*side;}
    if(dance>3){arm=beat*.7*side;out=.7;elbow=-.5;}
    ease('hip'+i,hip,k);ease('knee'+i,knee,k);ease('ankle'+i,ankle,k);ease('arm'+i,arm,k);ease('elbow'+i,elbow,k);ease('out'+i,out,slow);
    kit.hips[i].rotation.x=J['hip'+i];kit.knees[i].rotation.x=J['knee'+i];kit.ankles[i].rotation.x=J['ankle'+i];
    const free=carrying||working||dance>=0;ease('armX'+i,free?0:h?.armX||0,slow);
    arms[i].rotation.set(-.06+J['arm'+i]+J['armX'+i],0,side*(J['out'+i]+.022*sway*side+.05*abs(flutter)));elbows[i].rotation.set(-.1+J['elbow'+i],0,0);
    holders[i].quaternion.copy(arms[i].quaternion).multiply(elbows[i].quaternion).invert();
    // The cloth moves along with the thighs and falls over the lap when sitting.
    const lap=ease('lap'+i,sitting?1:0,k),flat=1-(slim&&!over?.2:skirt?.74:.55)*lap,rest=kit.laps[i].userData;rest.y??=kit.laps[i].position.y;kit.laps[i].position.y=rest.y+(slim&&!over?-.06*lap:skirt?.13*lap:0);kit.laps[i].rotation.x=-PI/2*lap+(1-lap)*J['hip'+i]*(over?.62:slim?1.02:skirt?.42:.5);kit.laps[i].scale.set(1,1,flat);kit.drapes[i].rotation.x=(slim?mix(.7,1,lap):lap)*J['knee'+i];if(i)kit.seat.scale.set(1,1-.72*lap,1);
    kit.laps[i].rotation.z=calm?0:-flutter*.12+(moving?sin(phase)*.03:sway*.012);
   });
   // The lowest sole always rests on the floor.
   const sole=sides.map((_,i)=>{const a=J['hip'+i],b=a+J['knee'+i],c=b+J['ankle'+i],y=HIP-(HIP-KNEE)*cos(a)-(KNEE-ANKLE)*cos(b);return y-ANKLE*cos(c)+min(.14*sin(c),-.24*sin(c));});
   const low=ease('low',sitting?1:0,k),bounce=dance>=0&&!calm?abs(beat)*.05:0;body.position.y=(-min(...sole)*(1-low)-(HIP-.15)*low)*maat.lengte+bounce;
   body.rotation.x=ease('lean',sitting?0:moving?.05:0,slow);body.rotation.z=ease('roll',dance>=0?beat*.05:moving?sin(phase)*.022:0,slow);body.scale.y=(1+.003*breath)*maat.lengte;
   const neck=body.position.y+1.9*maat.lengte*(cos(body.rotation.x)-1),tall=maat.hoofd-.048;head.position.set(-sin(body.rotation.z)*tall,maat.hoofd+neck+.008*breath,sin(body.rotation.x)*tall);
   head.rotation.set(ease('nod',dance===0?.12+.22*max(0,beat):working?.2:0,slow)+.013*breath,.04*sway-.1*flutter,.03*sway-body.rotation.z*.5);
   const asleep=root.parent&&root.parent.matrixWorld.elements[5]<.2,blink=asleep?.05:calm?1:1-.96*max(0,1-abs((t+blinkAt)%3740-3230)/110);for(const e of kit.eyes)e.node.scale.y=e.open*blink;
   for(const o of kit.tails){o.rotation.z=flutter*.2+sway*.025+(moving&&!calm?sin(phase)*.07:0);o.rotation.x=ease('tail',moving?.12:0,slow);}
   if(kit.pet){const g=kit.pet;g.position.y=kit.petY+(moving&&!calm?abs(sin(phase*.9))*.13:0)-(sitting&&ground<1?ground/SCALE:0);g.visible=!sliding;}
   for(const tick of kit.ticks)tick(t,flutter,sway,[J.hip0,J.hip1]);
  }
  // Bent knees, hands forward and flat feet. turn: -1 (left) to 1 (right), tuck, brake and cheer: 0 to 1.
  function poseSki(dt,now,{turn=0,tuck=0,brake=0,cheer=0,speed=0}){
   const {body,head,arms,elbows,holders}=doll.rig,k=min(1,dt*12),calm=still.matches,t=calm?0:now,shake=calm?0:sin(t*.021)*.02*speed,breath=calm?0:sin(t*.0026);
   turn=ease('skiTurn',turn,k);tuck=ease('skiTuck',tuck*(1-cheer),k);brake=ease('skiBrake',brake,k);cheer=ease('skiCheer',cheer,k);
   const bend=.5+.5*tuck+.16*abs(turn)+.12*brake+shake-.3*cheer,a=-bend*1.02,b=.12+bend*.5,L=.14+.8*tuck+.1*abs(turn)-.1*brake-.1*cheer,thigh=HIP-KNEE,shin=KNEE-ANKLE;
   body.rotation.set(L,0,0);body.scale.y=1;
   const up=thigh*cos(a)+shin*cos(b)+ANKLE-HIP*cos(L),along=thigh*sin(a)+shin*sin(b)-HIP*sin(L)-.04;body.position.set(0,up,along);
   head.position.set(0,up+1.9*cos(L)+.648+.006*breath,along+1.9*sin(L)+.05*tuck);head.rotation.set(.05+.1*tuck-.12*cheer,-.3*turn,.12*turn);
   flutter+=(max(-1,min(1,-turn))-flutter)*(1-exp(-6*dt));if(calm)flutter=0;
   sides.forEach((side,i)=>{
    // The outer leg carries you through the turn: it stretches a little, the inner leg bends.
    kit.hips[i].rotation.set(a-L,0,side*(.07+.09*brake));kit.knees[i].rotation.x=b-a;kit.ankles[i].rotation.x=-b;kit.ankles[i].rotation.z=-side*(.07+.09*brake);J['hip'+i]=a-L;
    const reach=side*turn;arms[i].rotation.set(-L-.5-.75*tuck+.25*reach-cheer*1.9,0,side*(.42-.24*tuck+.35*brake+.12*abs(turn)+.25*cheer));elbows[i].rotation.set(-.75+.1*tuck+cheer*.45,0,0);
    holders[i].quaternion.copy(arms[i].quaternion).multiply(elbows[i].quaternion).invert();
    const lap=kit.laps[i];lap.userData.y??=lap.position.y;lap.position.y=lap.userData.y;lap.rotation.set((a-L)*.6,0,-flutter*.1);lap.scale.set(1,1,1);kit.drapes[i].rotation.x=(b-a)*.35;
   });
   const blink=calm?1:1-.96*max(0,1-abs((t+blinkAt)%3740-3230)/110);for(const e of kit.eyes)e.node.scale.y=e.open*blink;
   for(const o of kit.tails){o.rotation.z=flutter*.25+shake;o.rotation.x=ease('tail',.12+.5*speed,min(1,dt*5))+shake*2;}
   for(const tick of kit.ticks)tick(t,flutter,0,[J.hip0,J.hip1]);
  }
  function handPoint(){if(plan)return plan.handPoint();const o=doll?doll.rig.body:scaler;root.updateMatrixWorld(true);return o.localToWorld(new T.Vector3(0,.69/SCALE,.36/SCALE));}
  function reset(){previous=null;last=performance.now();}
  function debug(){
   if(plan)return {...plan.debug(),angle,simple:true};const v=n=>sides.map((_,i)=>J[n+i]||0);
   return {ready:!!kit,meshes:kit?.count||0,drawCalls:kit?.meshes.length||0,triangles:kit?.triangles||0,bones:kit?.skeleton.bones.length||0,angle,phase,revision,textures:kit?.textures||0,appearance:signature?JSON.parse(signature).slice(0,2):null,limbs:[...v('hip'),...v('arm')],simple:false};
  }
  function dispose(){clear();root.removeFromParent();}
  // The hands, for ski poles; they are new after every change of clothes (debug().revision).
  const hands=()=>doll?doll.rig.holders:[];
  return {root,update,handPoint,hands,reset,debug,dispose,/* height compared with a player */get tall(){return maat.schaal*(maat.hoofd+.62)/3.168;}};
 }
 Avatar3D.simple={create:simple};Avatar3D.create=create;
 return {create,SCALE};
})();
