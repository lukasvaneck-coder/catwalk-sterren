/* Render adapter for the existing village rules. Coordinates remain world pixels. */
const World3D=(()=>{
  const T=THREE,R=TownRules,V=VillageSeasons,S=V.S;
  let renderer,scene,camera,host,observer,avatar,lost=false,ring,marker,routeLine,ruim=0;
  const nodes={},npcs={},anchors=[],houseInstances=[],awnings=[],signs=[],cutaway=new Set(),materials=new Map(),boxGeo=new T.BoxGeometry(1,1,1),ballGeo=new T.SphereGeometry(1,12,8),cylGeo=new T.CylinderGeometry(1,1,1,16);
  const v=(x,y,height=0)=>new T.Vector3(x/100,height,y/100);
  const mat=c=>{if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.85}));return materials.get(c);};
  function shape(g,geo,color,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;}
  const box=(g,w,h,d,c,x=0,y=0,z=0)=>shape(g,boxGeo,c,x,y,z,w,h,d);
  const ball=(g,r,c,x=0,y=0,z=0)=>shape(g,ballGeo,c,x,y,z,r,r,r);
  const cyl=(g,r,h,c,x=0,y=0,z=0)=>shape(g,cylGeo,c,x,y,z,r,h,r);
  function icon(g,text,x,y,z,size=.65){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#fff5db';ctx.beginPath();ctx.roundRect(6,6,116,116,28);ctx.fill();ctx.font='76px "Segoe UI Emoji",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#765a53';ctx.fillText(text,64,69);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));s.position.set(x,y,z);s.scale.set(size,size,1);g.add(s);return s;}
  // Je eigen huis heeft in het dorp dezelfde gevel, hetzelfde dak en dezelfde deur als je zelf hebt gekozen.
  const eigen={gevel:new T.MeshStandardMaterial({color:'#d98f7d',roughness:.85}),dak:new T.MeshStandardMaterial({color:'#9d4a55',roughness:.85}),deur:new T.MeshStandardMaterial({color:'#3f7d5a',roughness:.85})};
  const gloed=c=>{const k='licht'+c;if(!materials.has(k))materials.set(k,new T.MeshBasicMaterial({color:c}));return materials.get(k);};
  function kerstboom(root,h){
    const g=new T.Group(),L=VillageLandmarks,z=-(h.h-20)/200,sneeuw='#eef3fb',ballen=['#c2304a','#7d62c4','#e0943f','#d9729c','#3f8f7a','#4470bd'];g.position.copy(v(h.x,h.y-20));g.userData.target={kind:'house',id:h.id};root.add(g);
    if(V.winter){const wit=cyl(g,3,.014,sneeuw,0,.004,z);wit.scale.z=2.5;}cyl(g,.55,1.1,'#8a5d43',0,.55,z);
    const top=new T.Group();g.add(top);
    for(let i=0;i<7;i++){const f=1-i/7.6,r=1.85*f+.12,y=.75+i*.88;shape(i?top:g,L.cone,i%2?'#2f6d50':'#387c5b',0,y+.72,z,r,1.75,r);
      const n=Math.max(6,Math.round(r*9));for(let j=0;j<n;j++){const a=j/n*Math.PI*2+i*.6,x=Math.cos(a)*r*.95,zz=z+Math.sin(a)*r*.95;ball(i?top:g,.13+r*.03,j%3?'#418a65':'#357656',x,y-.12,zz);if(V.winter&&j%2)ball(i?top:g,.1+r*.025,sneeuw,x*.98,y+.03,z+(zz-z)*.98);}
      const m=Math.round(r*8);for(let j=0;j<m;j++){const a=j/m*Math.PI*2+i,q=r*.72;ball(top,.055,gloed(['#ffd76a','#ff8f8f','#9fe0ff','#ffc2ee'][j%4]),Math.cos(a)*q,y+.36,z+Math.sin(a)*q);}}
    // Zes kerstballen met een verlicht raam: de kamers.
    ballen.forEach((c,i)=>{const a=[2.1,.95,1.75,1.1,1.95,1.4][i],y=1.35+i*.82,r=1.85*(1-i/7.6)*.78+.1,x=Math.cos(a)*r,zz=z+Math.sin(a)*r;ball(top,.36-i*.02,c,x,y,zz);const ruit=cyl(top,.2-i*.01,.05,gloed('#ffe2a0'),x+Math.cos(a)*.33,y,zz+Math.sin(a)*.33);ruit.rotation.set(Math.PI/2,0,Math.PI/2-a);ruit.rotation.order='YXZ';ruit.rotation.set(Math.PI/2,Math.PI/2-a,0);cyl(top,.07,.1,'#e9b949',x,y+.38-i*.02,zz);});
    shape(top,L.star,gloed('#ffd45e'),0,7.75,z,.52,.52,.52);
    top.traverse(o=>{if(o.isMesh)o.userData.roof=true;});
    box(g,.86,1.2,.3,'#fff3df',0,.6,.02);box(g,.6,1,.1,'#c2304a',0,.52,.16);ball(g,.045,'#e9b949',.18,.52,.23);shape(g,L.ring,'#418a65',0,.74,.23,.14,.14,.14);
    for(const x of [-.7,.7]){cyl(g,.03,.8,'#fff3df',x,.4,.1);ball(g,.11,gloed('#ffdf9e'),x,.86,.1);}
    for(const [i,x] of [-1.9,-1.45,1.35,1.85].entries()){const s=.42-i%2*.1;box(g,s,s,s,ballen[i],x,s/2,-.18);box(g,s+.02,s+.01,.07,'#fff3df',x,s/2,-.18);box(g,.07,s+.01,s+.02,'#fff3df',x,s/2,-.18);}
    if(V.winter){ball(g,.3,sneeuw,2.45,.25,-.7);ball(g,.21,sneeuw,2.45,.65,-.7);ball(g,.15,sneeuw,2.45,.94,-.7);cyl(g,.12,.14,'#3a3646',2.45,1.13,-.7);shape(g,L.cone,'#e0943f',2.45,.94,-.52,.035,.16,.035).rotation.x=Math.PI/2;}
    g.traverse(o=>{if(o.isMesh)V.kaal(o);}); // de boom heeft zijn eigen sneeuw
    const sign=icon(g,h.icon,0,1.42,.4,.38);signs.push({id:h.id,sign});anchors.push({selector:`[data-house="${h.id}"]`,point:v(h.x,h.y,.35)});
  }
  function building(root,h,i){
    if(h.id==='kerstboomhuis')return kerstboom(root,h);const thuis=h.id==='thuis';
    const g=new T.Group(),w=h.w/100,d=h.id==='ski'?1.45:(h.h-20)/100,height=1.25+(i%3)*.14;g.position.copy(v(h.x,h.y-20));g.userData.target={kind:'house',id:h.id};root.add(g);
    box(g,w+.12,.15,d+.12,'#c6b89d',0,.08,-d/2);box(g,w,height,d,thuis?eigen.gevel:VillageLandmarks.palettes[h.id][0],0,height/2+.14,-d/2);
    box(g,w+.15,.15,d+.15,'#fff0cf',0,height+.14,-d/2);
    // Two pitched roof planes, sized to stay over the same blocked footprint.
    const roofColor=thuis?eigen.dak:VillageLandmarks.palettes[h.id][1],pitch=.38,half=w/2+.12;
    const kit={box,ball,cyl,shape},flat=['foto','atelier','race','speeltuin'].includes(h.id);
    if(flat){const roof=box(g,w+.16,.16,d+.16,roofColor,0,height+.18,-d/2);roof.userData.roof=true;V.dak(g,roof,w+.16,d+.16,kit);}else if(h.id==='disco'){const dome=ball(g,1,roofColor,0,height+.12,-d/2);dome.scale.set(w*.55,.55,d*.55);dome.userData.roof=true;}else for(const side of [-1,1]){const roof=box(g,half/Math.cos(pitch),.13,d+.3,roofColor,side*half/2,height+.22+Math.sin(pitch)*half/2,-d/2);roof.rotation.z=-side*pitch;roof.userData.roof=true;V.dak(g,roof,half/Math.cos(pitch),d+.3,kit);}V.ijspegels(g,w,height+.08,kit);
    box(g,.5,.92,.06,'#fff0cf',0,.59,.035);box(g,.36,.82,.07,thuis?eigen.deur:'#675a65',0,.56,.08);ball(g,.035,'#e6c567',.12,.55,.13);
    for(const x of [-w*.32,w*.32]){box(g,.48,.53,.06,'#ffefd3',x,.85,.035);box(g,.37,.41,.035,V.winter?gloed('#ffdc94'):'#91cbd0',x,.85,.08);box(g,.035,.43,.04,'#ffefd3',x,.85,.105);box(g,.4,.035,.04,'#ffefd3',x,.85,.105);box(g,.58,.16,.2,'#bb8b68',x,.5,.1);for(const dx of [-.17,0,.17])ball(g,.08,S.bakjes[i%3],x+dx,.65,.12);}
    VillageLandmarks.build(g,h,height+(flat?.22:h.id==='disco'?.65:.42),{box,ball,cyl,shape,mat});
    const sign=icon(g,h.icon,0,1.27,.38,.38);signs.push({id:h.id,sign});
    if(['winkel','supermarkt','atelier'].includes(h.id))for(let k=0;k<6;k++){const awning=V.kaal(box(g,w/6,.1,.6,k%2?'#fff3d9':h.color,-w/2+w/12+k*w/6,1.15,.25));awning.rotation.x=.12;awning.userData.awning=true;}
    if(h.id==='race'){for(let k=0;k<6;k++)box(g,.2,.2,.04,k%2?'#fff5e1':'#444859',-.5+k*.2,1.25,.11);}
    if(h.id==='balzaal'){for(const x of [-w*.43,w*.43]){cyl(g,.14,1.5,'#fff0d6',x,.85,.12);ball(g,.22,'#d8a4c2',x,1.68,.12);}}
    anchors.push({selector:`[data-house="${h.id}"]`,point:v(h.x,h.y,.35)});
  }
  function tree(root,x,z,size=1){const g=new T.Group();g.position.set(x,0,z);root.add(g);V.boom(g,x,z,size,{box,ball,cyl,shape});}
  // Batch repeated static meshes by shared geometry/material, retaining raycast targets.
  function batch(root){root.updateMatrixWorld(true);const groups=new Map(),remove=[];root.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.uuid+m.material.uuid+!!m.userData.kaal;if(!groups.has(key))groups.set(key,[]);let owner=m;while(owner&&!owner.userData.target)owner=owner.parent;groups.get(key).push({m,target:owner?.userData.target});remove.push(m);});for(const entries of groups.values()){const first=entries[0].m,stof=first.userData.kaal||Object.values(eigen).includes(first.material)?first.material:V.sneeuwmateriaal(first.material),mesh=new T.InstancedMesh(first.geometry,stof,entries.length);mesh.userData.targets=entries.map(e=>e.target);entries.forEach((e,i)=>{mesh.setMatrixAt(i,e.m.matrixWorld);if(e.target?.kind==='house')(e.m.userData.awning?awnings:houseInstances).push({mesh,index:i,id:e.target.id,roof:!!e.m.userData.roof,matrix:e.m.matrixWorld.clone()});});scene.add(mesh);}remove.forEach(m=>m.removeFromParent());}
  function make(){
    scene=new T.Scene();scene.background=new T.Color(S.lucht);scene.add(new T.HemisphereLight(...S.hemel));const sun=new T.DirectionalLight(...S.zon);sun.position.set(-8,18,10);scene.add(sun);
    camera=new T.OrthographicCamera(-6,6,5,-5,.1,100);
    const root=new T.Group(),kit={box,ball,cyl,shape};scene.add(root);
    // In de winter branden de lantaarns en lichtslingers echt.
    if(V.winter)for(const c of ['#ffdf9e','#f8db9f'])materials.set(c,gloed(c));
    V.kaal(box(root,R.WIDTH/100,.2,R.HEIGHT/100,S.gras,R.WIDTH/200,-.13,R.HEIGHT/200));
    for(const [x,z,r,c] of [[7.8,6.2,4.4],[27,9.2,4.3],[8,19.2,4.2],[25,20,4.3],[8.6,27.2,4.6],[27.4,27.3,4.2]].map((p,i)=>[...p,S.perken[i]])){const lawn=V.kaal(cyl(root,r,.015,c,x,-.015,z));lawn.scale.z=.67;}
    for(const points of R.PATHS)for(let i=1;i<points.length;i++){const a=v(...points[i-1]),b=v(...points[i]),d=a.distanceTo(b),mid=a.clone().add(b).multiplyScalar(.5);const edging=V.kaal(box(root,1.06,.018,d+1.06,S.rand,mid.x,-.002,mid.z));edging.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);const road=V.kaal(box(root,.95,.025,d+.95,S.pad,mid.x,.005,mid.z));road.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);}
    const sx=R.SCALE,pond=V.kaal(cyl(root,1,.04,S.water,R.POND.x/100,.025,R.POND.y/100));pond.scale.x=R.POND.rx/100;pond.scale.z=R.POND.ry/100;
    for(let i=0;i<26;i++){const a=i*Math.PI/13;ball(root,.16,'#d4d0ba',R.POND.x/100+Math.cos(a)*R.POND.rx/100*1.05,.04,R.POND.y/100+Math.sin(a)*R.POND.ry/100*1.05);}
    for(let i=0;i<19;i++)box(root,.25,.09,.8,i%2?'#b99c83':'#ddc6a0',R.POND.x/100-2.3+i*.26,.12,R.BRIDGE_Y/100);
    for(const z of [-.46,.46]){box(root,4.95,.055,.06,'#b19170',R.POND.x/100,.47,R.BRIDGE_Y/100+z);for(let i=0;i<6;i++)box(root,.07,.48,.07,'#b19170',R.POND.x/100-2.4+i*.96,.26,R.BRIDGE_Y/100+z);}
    const fx=R.FOUNTAIN.x/100,fz=R.FOUNTAIN.y/100;
    const fountain=cyl(root,.9*sx,.18,'#ddd1c4',fx,.09,fz);fountain.scale.z=.4;V.kaal(cyl(root,.65*sx,.05,S.water,fx,.2,fz)).scale.z=.5;cyl(root,.12,.7,'#ede1c2',fx,.5,fz);shape(root,VillageLandmarks.star,'#e8c98e',fx,1.05,fz,.3,.3,.3);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(root,.045,'#d1efed',fx+Math.cos(a)*.4,.4+Math.sin(a)*.12,fz+Math.sin(a)*.2);}
    R.HOUSES.forEach((h,i)=>building(root,h,i));
    R.TREES.forEach((b,i)=>tree(root,b.x/100,b.y/100,1.15+i%3*.2));
    // Border trees never introduce invisible obstacles into the established routes.
    for(let x=.1;x<R.WIDTH/100;x+=1.15){tree(root,x,.15,.9);tree(root,x,R.HEIGHT/100-.15,.85);}for(let z=1.3;z<R.HEIGHT/100-1;z+=1.2){tree(root,.1,z,.9);tree(root,R.WIDTH/100-.15,z,.9);}
    for(const [x,z] of R.BENCHES.map(b=>[b.x/100,b.y/100])){box(root,.9,.08,.3,'#a9815c',x,.35,z);box(root,.9,.28,.06,'#b9946b',x,.56,z-.15);for(const dx of [-.33,.33])box(root,.06,.32,.25,'#6d8267',x+dx,.18,z);}
    // A planted forecourt per house, with low petals that do not block walking.
    for(const h of R.HOUSES){const x=h.x/100,z=h.y/100;
      V.kaal(cyl(root,.48,.02,S.plein,x,.025,z+.12));
      for(const side of [-1,1])for(let j=0;j<5;j++){const xx=x+side*(h.w/200+.28),zz=z-.1-j*.28;V.perk(root,xx,zz,j,kit);}
    }
    // Garland bridges over wide streets; no posts in walking lanes.
    for(const [x,z] of R.GARLANDS){for(const side of [-1,1]){cyl(root,.07,2.5,'#aaa08e',x+side*1.65,1.25,z);ball(root,.14,'#f8db9f',x+side*1.65,2.55,z);}for(let i=0;i<11;i++){const xx=x-1.5+i*.3,yy=2.25-Math.sin(i/10*Math.PI)*.35;ball(root,.055,i%2?'#f8db9f':'#e4b9d3',xx,yy,z);if(i)box(root,.31,.015,.015,'#aaa08e',xx-.15,yy,z);}}
    V.aankleding(root,kit);batch(root);
    const glints=new Float32Array(72*3);for(let i=0;i<72;i++){glints[i*3]=(i*7.31)% (R.WIDTH/100);glints[i*3+1]=.4+(i%7)*.19;glints[i*3+2]=(i*4.73)%(R.HEIGHT/100);}
    const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(glints,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:'#fff0b9',size:.055,transparent:true,opacity:.75,depthWrite:false}));dust.name='magic-dust';scene.add(dust);V.weer(scene,sun);

    R.NPCS.forEach(n=>{const g=new T.Group();g.position.copy(v(n.x,n.y));g.userData.target={kind:'npc',id:n.id};scene.add(g);const doll=Avatar3D.create();doll.root.scale.setScalar(.86);g.add(doll.root);const badge=icon(g,'!',0,1.72,0,.32);npcs[n.id]={g,badge,doll,angle:.46};anchors.push({selector:`[data-npc="${n.id}"]`,point:v(n.x,n.y,.65)});});
    R.NODES.forEach(n=>{const g=new T.Group();g.position.copy(v(n.x,n.y));g.userData.target={kind:'node',id:n.id};scene.add(g);if(n.kind==='garden'){box(g,.55,.25,.35,'#b58963',0,.14,0);for(const x of [-.17,0,.17]){box(g,.025,.3,.025,'#63905c',x,.4,0);ball(g,.09,'#dca8bc',x,.58,0);}}else{cyl(g,.15,.05,'#f5cb6a',0,.12,0);for(const x of [-.045,.045])for(const z of [-.045,.045])cyl(g,.02,.01,'#9b7955',x,.15,z);}nodes[n.id]=g;anchors.push({selector:`[data-node="${n.id}"]`,point:v(n.x,n.y,.3)});});
    avatar=Avatar3D.create();scene.add(avatar.root);
    ring=new T.Mesh(new T.CircleGeometry(.24,24),new T.MeshBasicMaterial({color:'#657d65',transparent:true,opacity:.28,depthWrite:false}));ring.rotation.x=-Math.PI/2;scene.add(ring);
    marker=new T.Mesh(new T.RingGeometry(.18,.25,24),new T.MeshBasicMaterial({color:'#a77ec8',side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;scene.add(marker);
    const routeGeometry=new T.BufferGeometry();routeGeometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12288),3));routeLine=new T.Line(routeGeometry,new T.LineBasicMaterial({color:'#a383bc',transparent:true,opacity:.75}));scene.add(routeLine);
  }
  function resize(){if(!host||!renderer)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);const aspect=w/h,half=Math.max(4.1,3.8/aspect)*(1+.42*ruim);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();}
  // De scène blijft bestaan; het 3D-beeld is geleend en gaat bij het weggaan terug.
  function attach(el){
    detach();host=el;lost=false;if(!scene)make();
    try{renderer=Render3D.open();}catch(e){console.warn('3D-dorp',e);lost=true;Render3D.melding(host);return;}
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
    renderer.domElement.addEventListener('webglcontextlost',()=>{lost=true;});renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;resize();});
    host.append(renderer.domElement);avatar.reset();observer=new ResizeObserver(resize);observer.observe(host);resize();anchors.forEach(a=>a.el=document.querySelector(a.selector));
  }
  function detach(){setFamily([]);observer?.disconnect();if(renderer)Render3D.sluit(renderer);renderer=null;host=null;anchors.forEach(a=>a.el=null);}
  let family=[];
  const towardCamera=Math.atan2(7,14);
  function setFamily(people){
    for(const f of family){f.doll.dispose();f.shadow.removeFromParent();}
    family=people.map(person=>{
      const doll=Avatar3D.create(),shadow=ring.clone();
      shadow.visible=false;scene.add(doll.root,shadow);
      return {person,doll,shadow,ready:false};
    });
  }
  // De houten brug ligt iets boven het pad.
  function feet(p){
    const bridge=Math.abs(p.y-R.BRIDGE_Y)<43&&Math.abs(p.x-R.POND.x)<245;
    return v(p.x,p.y,bridge?.17:.04);
  }
  function walkFamily(walkers,paused){
    let built=false;
    for(const [i,f] of family.entries()){
      // Verdeel het maken van de poppen over de eerste beelden, zoals in het huis.
      if(!f.ready&&built)break;
      const w=walkers[i],point=feet(w.pos);
      f.doll.update(f.person,point,{moving:w.moving&&!paused,idleAngle:w.resting?towardCamera:undefined});
      if(!f.ready){built=true;f.ready=f.doll.debug().ready;f.shadow.visible=f.ready;f.shadow.scale.setScalar(f.doll.tall);}
      f.shadow.position.copy(point);
    }
  }
  /* Fleur de tuinier, Noor de kunstenaar en Bo zijn net zulke poppen als de speler. */
  const wear=(cat,shape,...c)=>({id:'npc_'+cat+'_'+shape+c.join('').replaceAll('#','_'),cat,shape,c}),VILLAGERS={
    fleur:[{skin:'s2',eyes:'e2',hairColor:'rood',build:40},[wear('hair','vlechten'),wear('hat','sunhat','#f3d58c','#efa5a6'),wear('dress','overall','#6f9a72','#efa5a6'),wear('shoes','rainboot','#efa5a6','#fff1d4')]],
    noor:[{skin:'s4',eyes:'e1',hairColor:'donker',build:35},[wear('hair','bob'),wear('hat','beret','#8f6cc0','#6f4fa0'),wear('top','blouse','#fff3ea','#bca1df'),wear('bottom','skirt','#bca1df','#fff3ea'),wear('shoes','ballet','#8f6cc0'),wear('neck','scarf','#efc05f','#bca1df')]],
    bo:[{skin:'s5',eyes:'e3',hairColor:'zwart',build:50},[wear('hair','kort_krul'),wear('top','hoodie','#9ac5a9','#fff1d4'),wear('bottom','shorts','#55708c'),wear('shoes','sneaker','#f0a35e','#ffffff')]],
  };
  // In de winter trekken de buren iets warms aan.
  if(V.winter){
    VILLAGERS.fleur[1].splice(1,3,wear('hat','beanie','#efa5a6','#fff1d4'),wear('top','puffer','#6f9a72','#fff1d4'),wear('bottom','pants','#55708c'),wear('shoes','snowboot','#efa5a6','#fff1d4'));
    VILLAGERS.noor[1].splice(2,3,wear('top','puffer','#bca1df','#fff3ea'),wear('bottom','pants','#6f4fa0'),wear('shoes','snowboot','#8f6cc0','#fff3ea'));
    VILLAGERS.bo[1].splice(1,3,wear('hat','beanie','#f0a35e','#fff1d4'),wear('top','puffer','#9ac5a9','#fff1d4'),wear('bottom','pants','#55708c'),wear('shoes','snowboot','#f0a35e','#ffffff'),wear('neck','scarf','#d8434f'));
  }
  let frames=0;
  function villagers(pos){
    frames++;const now=performance.now();
    R.NPCS.forEach((n,i)=>{const e=npcs[n.id],[look,items]=VILLAGERS[n.id];if(frames<12*(i+1))return;const dx=(pos.x-n.x)/100,dz=(pos.y-n.y)/100,near=Math.hypot(dx,dz);if(e.p&&near>14)return;
      e.p||={look,outfit:Object.fromEntries(items.map(it=>[it.cat,it.id])),items:Object.fromEntries(items.map(it=>[it.id,it]))};
      // Wie dichtbij komt, wordt aangekeken en begroet.
      const wil=near<2.6?Math.atan2(dx,dz):.46,zwaai=near<2.6&&!e.dichtbij;e.dichtbij=near<2.6;if(zwaai)e.hallo=now+1900;e.angle+=Math.atan2(Math.sin(wil-e.angle),Math.cos(wil-e.angle))*.08;
      e.doll.update(e.p,e.plek||=new T.Vector3(),{dance:now<(e.hallo||0)?3:-1,now});e.doll.root.rotation.y=e.angle;});
  }
  function update(p,state){if(!host||lost)return;const {pos,moving,path,walkers=[],paused}=state;
    // Bij de reuzenboom gaat de camera wat achteruit, zodat ook de ster in beeld komt.
    const naast=R.HOUSES.find(h=>h.top),wil=naast?Math.max(0,Math.min(1,(950-Math.hypot(pos.x-naast.x,pos.y-naast.y))/500)):0;if(Math.abs(wil-ruim)>.002){ruim+=(wil-ruim)*.07;resize();}
    const k=OwnHouse.kleuren(p.thuis);for(const q of ['gevel','dak','deur'])eigen[q].color.set(k[q]);
    const center=v(pos.x,pos.y,.35+2.2*ruim);camera.position.copy(center).add(new T.Vector3(7,12,14));camera.lookAt(center);camera.updateMatrixWorld();
    avatar.update(p,feet(pos),{moving,idleAngle:walkers[0]?.resting?towardCamera:undefined});ring.position.copy(avatar.root.position);
    walkFamily(walkers,paused);
    for(const n of R.NODES){nodes[n.id].visible=n.kind!=='buttons'||!p.town.collected.includes(n.id);if(n.kind==='garden')nodes[n.id].scale.y=p.town.collected.includes(n.id)?1.25:1;}
    villagers(pos);
    for(const n of R.NPCS){const entry=npcs[n.id],text=p.town.completed.includes(n.quest)?'♥':R.progress(p.town,n.quest).ready?'✓':p.town.accepted.includes(n.quest)?'…':'!';if(entry.text!==text){entry.badge.removeFromParent();entry.badge.material.map.dispose();entry.badge.material.dispose();entry.badge=icon(entry.g,text,0,1.72,0,.32);entry.text=text;}}
    marker.visible=!!path.length;if(path.length){const end=path[path.length-1];marker.position.copy(v(end.x,end.y,.04));}const points=[pos,...path],buffer=routeLine.geometry.attributes.position;points.slice(0,buffer.count).forEach((q,i)=>buffer.setXYZ(i,q.x/100,.06,q.y/100));buffer.needsUpdate=true;routeLine.geometry.setDrawRange(0,Math.min(points.length,buffer.count));routeLine.frustumCulled=false;routeLine.visible=!!path.length;
    const dust=scene.getObjectByName('magic-dust');if(dust) dust.position.y=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(performance.now()/1800)*.13;
    V.tik(center,renderer.domElement.height/(camera.top-camera.bottom));
    revealPlayer(pos,walkers);
    anchors.forEach(a=>{const el=a.el;if(!el)return;const point=a.point.clone().project(camera),x=(point.x+1)*host.clientWidth/2,y=(1-point.y)*host.clientHeight/2;el.style.left=x+'px';el.style.top=y+'px';el.style.visibility=x<20||y<65||x>host.clientWidth-20||y>host.clientHeight-80?'hidden':'visible';});renderer.render(scene,camera);
  }
  function revealPlayer(pos,walkers){
    const direction=new T.Vector3(7,12,14).normalize(),next=new Set();
    const group=[pos,...walkers.map(w=>w.pos)];
    const rays=group.map(p=>new T.Ray(v(p.x,p.y,.5),direction));
    const atDoor=new Set(R.HOUSES.filter(h=>group.some(p=>Math.abs(p.x-h.x)<h.w/2+20&&p.y>=h.y-15&&p.y<h.y+53)).map(h=>h.id));
    for(const h of R.HOUSES){const bounds=new T.Box3(v(h.x-h.w/2,h.y-h.h,0),v(h.x+h.w/2,h.y-12,h.top||4.2));if(rays.some(ray=>ray.intersectsBox(bounds)))next.add(h.id);}
    // Trek de luifel in als er iemand onder staat, zodat de gezichten zichtbaar blijven.
    for(const entry of awnings){
      const hide=next.has(entry.id)||atDoor.has(entry.id);
      if(hide===entry.hidden)continue;
      entry.hidden=hide;
      entry.mesh.setMatrixAt(entry.index,hide?entry.matrix.clone().scale(new T.Vector3(0,0,0)):entry.matrix);
      entry.mesh.instanceMatrix.needsUpdate=true;
    }
    signs.forEach(({id,sign})=>sign.visible=!next.has(id)&&!atDoor.has(id));
    if(next.size===cutaway.size&&[...next].every(id=>cutaway.has(id)))return;
    for(const entry of houseInstances){if(next.has(entry.id)===cutaway.has(entry.id))continue;const matrix=entry.matrix.clone();if(next.has(entry.id)){matrix.elements[1]*=.12;matrix.elements[5]*=.12;matrix.elements[9]*=.12;matrix.elements[13]*=.12;if(entry.roof)matrix.scale(new T.Vector3(0,0,0));}entry.mesh.setMatrixAt(entry.index,matrix);entry.mesh.instanceMatrix.needsUpdate=true;}
    cutaway.clear();next.forEach(id=>cutaway.add(id));
  }
  function rayAt(x,y){const b=host.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),camera);return ray;}
  function hitTest(x,y){if(!host||lost)return null;const ray=rayAt(x,y);for(const hit of ray.intersectObjects(scene.children,true)){if(hit.object.userData.targets){const target=hit.object.userData.targets[hit.instanceId];if(target)return target;}for(let o=hit.object;o;o=o.parent)if(o.userData.target&&o.visible)return o.userData.target;}return null;}
  function floorPoint(x,y){if(!host||lost)return null;const point=new T.Vector3();return rayAt(x,y).ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),point)?{x:point.x*100,y:point.z*100}:null;}
  function direction(dx,dy){const angle=Math.atan2(7,14);return {x:dx*Math.cos(angle)+dy*Math.sin(angle),y:-dx*Math.sin(angle)+dy*Math.cos(angle)};}
  function project(x,y,height=0){const p=v(x,y,height).project(camera),b=host.getBoundingClientRect();return {x:b.left+(p.x+1)*b.width/2,y:b.top+(1-p.y)*b.height/2};}
  function debug(){return {webgl:!!renderer,avatarReady:avatar?.debug().ready,avatar:avatar?.debug(),family:family.map(f=>({name:f.person.name,ready:f.ready})),contextLost:lost,camera:camera?.type,drawCalls:renderer?.info.render.calls,buildings:R.HOUSES.length,...V.debug()};}
  return {attach,detach,setFamily,update,resize,hitTest,floorPoint,direction,project,debug};
})();
