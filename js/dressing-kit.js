/* Geometry kit of the 3D fitting room: swept surfaces, strands and fabrics.
   Everything built inside record() can be released again as one section. */
const DressingKit=(()=>{
 const T=THREE,{sin,cos,sqrt,PI,pow,exp}=Math,TAU=PI*2,sides=[-1,1],V=T.Vector3;
 const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(x,0));
 const tint=(c,a)=>a>0?Avatar.light(c,a):Avatar.dark(c,-a);
 const mat=(color,roughness=.63,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const glass=(color,opacity)=>Object.assign(mat(color,.12),{transparent:true,opacity,depthWrite:false});
 const sphere=new T.SphereGeometry(1,32,20),pearl=new T.SphereGeometry(1,14,10),small=[[.02,6,4],[.06,9,6],[.16,14,9],[9,22,14]].map(([size,n,m])=>[size,new T.SphereGeometry(1,n,m)]),shared=new Set([sphere,pearl,...small.map(q=>q[1])]);
 // The walking doll is built from the same parts with fewer segments; the mirror keeps them all.
 let fine=1;
 const seg=(n,min=4)=>fine===1?n:Math.max(Math.min(n,min),Math.round(n*fine));
 function detail(level,fn){const before=fine;fine=level;try{return fn();}finally{fine=before;}}

 /* ---------- ownership: a section is built and released as a whole ---------- */
 let rec=null;
 function record(fn){const outer=rec;rec={objects:[],hems:[],tails:[],eyes:[],ticks:[],hold:{}};try{fn(rec);return rec;}finally{rec=outer;}}
 function release(section){
  if(!section)return;const materials=new Set();
  for(const o of section.objects){o.removeFromParent();if(!o.isMesh)continue;if(!shared.has(o.geometry))o.geometry.dispose();o.dispose?.();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));}
  materials.forEach(m=>{m.map?.dispose();m.dispose();});section.objects.length=0;
 }
 const own=o=>{rec?.objects.push(o);return o;};
 function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return own(g);}
 function mesh(g,geometry,m,x=0,y=0,z=0){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);g.add(o);return own(o);}
 function oval(g,m,x,y,z,w,h=w,d=w){const size=Math.max(w,h,d),o=mesh(g,fine===1?size<.06?pearl:sphere:small.find(q=>size<q[0])[1],m,x,y,z);o.scale.set(w,h,d);return o;}

 /* ---------- swept surfaces: u goes around, v runs from the top to the hem ---------- */
 function surface(g,m,N,M,point,closed=true,exact=false){
  if(!exact){N=seg(N,8);M=seg(M,3);}
  const pos=[],uv=[],tri=[],col=[];
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const u=i/N,v=j/M,k=j*(N+1)+i,[x,y,z,c]=point(u,v);
   pos.push(x,y,z);uv.push(u,1-v);if(c)col.push(c.r,c.g,c.b);
   if(i<N&&j<M)tri.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',col,3]])if(data.length)geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  if(col.length)m.vertexColors=true;
  geo.setIndex(tri);geo.computeVertexNormals();
  if(closed)sealNormals(geo,N,M);
  const o=mesh(g,geo,m);o.userData.grid=closed?[N,M]:null;return o;
 }
 function sealNormals(geo,N,M){
  const n=geo.attributes.normal,a=new V(),b=new V();
  for(let j=0;j<=M;j++){const k=j*(N+1);a.fromBufferAttribute(n,k).add(b.fromBufferAttribute(n,k+N)).normalize();n.setXYZ(k,a.x,a.y,a.z);n.setXYZ(k+N,a.x,a.y,a.z);}
 }
 function profile(g,m,rows,n=48){
  const path=new T.CatmullRomCurve3(rows.map(([y,w,d=w])=>new V(w,y,d)));
  return surface(g,m,n,rows.length*3,(u,v)=>{const a=(u-.5)*TAU,p=m.map?path.getPointAt(v):path.getPoint(v);return [p.x*sin(a),p.y,p.z*cos(a)];});
 }
 function cord(g,m,pts,r=.01,closed=false){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),closed);
  return mesh(g,new T.TubeGeometry(curve,seg(Math.max(14,pts.length*3),8),r,seg(8,r>.012?5:4),closed),m);
 }
 // Tapered cross sections follow a spline for locks, lashes, ribbons and brows.
 function strand(g,m,pts,w,depth=1,grooves=0){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),M=seg(grooves?30:18,7),frames=curve.computeFrenetFrames(M,false);
  return surface(g,m,grooves?Math.max(27,seg(40)):seg(12,6),M,(u,v)=>{
   const k=Math.round(v*M),p=curve.getPointAt(v),a=u*TAU,r=w(v)*(1+grooves*.028*cos(9*a+3*v));
   p.addScaledVector(frames.normals[k],r*cos(a)).addScaledVector(frames.binormals[k],r*depth*sin(a));return p.toArray();
  },true,true);
 }
 function rod(g,m,a,b,r,r2=r){
  const from=new V(...a),to=new V(...b),o=mesh(g,new T.CylinderGeometry(r2,r,from.distanceTo(to),seg(20,8)),m);
  o.position.copy(from).lerp(to,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),to.sub(from).normalize());return o;
 }
 const cone=(g,m,x,y,z,r,h,n=28)=>mesh(g,new T.ConeGeometry(r,h,seg(n,8)),m,x,y,z);
 const ring=(g,m,x,y,z,r,tube,arc=TAU)=>mesh(g,new T.TorusGeometry(r,tube,seg(12,6),seg(44,14),arc),m,x,y,z);
 const box=(g,m,x,y,z,w,h,d,r=.03)=>{
  const a=w/2-r,b=h/2-r,s=new T.Shape();s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
  const bevel=Math.min(r*.6,d*.3);return plate(g,m,s,d-bevel*2,x,y,z,bevel);
 };
 function plate(g,m,shape,depth,x=0,y=0,z=0,bevel=depth*.5){
  const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:seg(14,5),bevelSegments:seg(3,1),bevelSize:bevel,bevelThickness:bevel});geo.translate(0,0,-depth/2);return mesh(g,geo,m,x,y,z);
 }
 function starShape(r,inner=.55){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5,d=i%2?r*inner:r;s[i?'lineTo':'moveTo'](d*sin(a),d*cos(a));}s.closePath();return s;}
 function star(g,m,x,y,z,r){return plate(g,m,starShape(r),r*.15,x,y,z,r*.11);}
 function heartShape(r){const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.5,r*.05,-r*.95,r*1.15,0,r*.45);s.bezierCurveTo(r*.95,r*1.15,r*1.5,r*.05,0,-r);return s;}
 const heart=(g,m,x,y,z,r)=>plate(g,m,heartShape(r),r*.25,x,y,z,r*.18);
 function flower(g,m,centre,x,y,z,r,n=5){
  const f=group(g,x,y,z);for(let i=0;i<n;i++){const a=i/n*TAU;oval(f,m,sin(a)*r*.62,cos(a)*r*.62,0,r*.42,r*.42,r*.2);}oval(f,centre,0,0,r*.12,r*.33,r*.33,r*.2);return f;
 }
 function bow(parent,m,gem,x,y,z,size=1){
  const b=group(parent,x,y,z);b.scale.setScalar(size);
  for(const side of sides){
   surface(b,m,28,16,(u,v)=>{const a=u*TAU,t=sin(v*PI*.88)**.45*(.49+.72*v);return [side*(.014+.17*v),.022*v+.09*t*sin(a),.045*t*cos(a)+.012*sin(3*a)*v];});
   oval(b,m,side*.18,.022,0,.014,.078,.033);
   surface(b,m,14,16,(u,v)=>[side*(.02+.077*v+(u-.5)*(.064+.035*v)),-.02-.16*v+.033*v**8*(1-Math.abs(2*u-1)),.012+.104*v+.015*cos(u*TAU)*v],false);
  }
  oval(b,m,0,0,.023,.052,.061,.041);if(gem)star(b,gem,0,0,.068,.037);return b;
 }
 // Many equal parts (curls, spikes, feathers) in one draw call.
 function many(g,m,geometry,places){
  const o=new T.InstancedMesh(geometry,m,places.length),d=new T.Object3D();
  places.forEach((p,i)=>{d.position.set(...p.at);d.rotation.set(...(p.turn||[0,0,0]));if(p.aim)d.quaternion.setFromUnitVectors(new V(0,1,0),new V(...p.aim).normalize());d.scale.setScalar(1);if(p.size)Array.isArray(p.size)?d.scale.set(...p.size):d.scale.setScalar(p.size);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(p.color)o.setColorAt(i,p.color);});
  g.add(o);return own(o);
 }

 /* ---------- fabrics: the same painter, patterns and stickers as the original closet ---------- */
 const DECO={
  skull(g,c){g.fillStyle=c;g.beginPath();g.ellipse(128,100,42,38,0,0,TAU);g.fill();g.fillRect(108,120,40,28);g.globalCompositeOperation='destination-out';g.globalCompositeOperation='source-over';g.fillStyle='#302c38';for(const x of [112,144]){g.beginPath();g.ellipse(x,102,10,12,0,0,TAU);g.fill();}g.beginPath();g.moveTo(128,114);g.lineTo(121,125);g.lineTo(135,125);g.fill();for(const x of [119,128,137])g.fillRect(x-1,134,3,14);},
  bolt(g,c){g.fillStyle=c;g.beginPath();[[142,52],[92,122],[122,122],[108,176],[166,98],[134,98]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.fill();},
  leaves(g,c){g.fillStyle=c;for(let i=0;i<9;i++){g.save();g.translate(24+i*26,46+Math.abs(i-4)*-5+(i%2)*14);g.rotate((i-4)*.16);g.beginPath();g.ellipse(0,0,11,24,0,0,TAU);g.fill();g.restore();}},
  skeleton(g,c){g.strokeStyle=c;g.lineCap='round';g.lineWidth=10;g.beginPath();g.moveTo(128,44);g.lineTo(128,214);g.stroke();for(let i=0;i<5;i++){g.lineWidth=9;g.beginPath();const w=62-i*7,y=66+i*28;g.moveTo(128-w,y+12);g.quadraticCurveTo(128,y-14,128+w,y+12);g.stroke();}},
  xmas(g,c){g.fillStyle=c;for(const y of [36,196])for(let x=8;x<256;x+=24){g.beginPath();g.moveTo(x,y+12);g.lineTo(x+8,y-6);g.lineTo(x+16,y+12);g.fill();}g.fillStyle='#2f9355';for(let i=0;i<3;i++){g.beginPath();g.moveTo(128,62+i*24);g.lineTo(92-i*7,112+i*24);g.lineTo(164+i*7,112+i*24);g.fill();}g.fillStyle='#7c4a2a';g.fillRect(120,160,16,16);g.fillStyle='#ffd34f';for(const [x,y] of [[128,60],[114,108],[144,126],[112,148]]){g.beginPath();g.arc(x,y,7,0,TAU);g.fill();}},
  nordic(g,c){g.fillStyle=c;for(const y of [46,74,196])for(let x=0;x<256;x+=16)g.fillRect(x+(y===74?8:0),y,8,8);for(let x=20;x<256;x+=54){for(let i=0;i<4;i++){g.save();g.translate(x,130);g.rotate(i*PI/4);g.fillRect(-3,-24,6,48);g.restore();}}},
  rips(g,c){for(const x of [70,186])for(const y of [104,122]){g.fillStyle='#e7b796';g.beginPath();g.ellipse(x,y,22,6,0,0,TAU);g.fill();g.strokeStyle='#ddd8e2';g.lineWidth=2;for(let i=-1;i<2;i++){g.beginPath();g.moveTo(x-18,y+i*3);g.lineTo(x+18,y+i*3);g.stroke();}}},
  web(g,c){g.strokeStyle=c;g.lineWidth=4;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(128,-30);g.lineTo(i*32,140);g.stroke();}for(let k=1;k<5;k++){g.beginPath();for(let i=0;i<=8;i++){const x=128+(i*32-128)*k/4.2,y=-30+170*k/4.2;i?g.quadraticCurveTo(x-14,y-12,x,y):g.moveTo(x,y);}g.stroke();}},
 };
 const colour=(it,i=0,fallback)=>it?.c?.[i]||fallback||it?.c?.[0]||'#ffffff';
 const plain=it=>({...it,stickers:null,deco:null});
 const printed=it=>!!(it.stickers?.length||DECO[it.deco]);
 function canvasTexture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
 /* rx/ry repeat loose patterns. Stickers keep their saved spot: the front half of the
    garment shows exactly the original 2D tile, the back half shows only the pattern. */
 function cloth(it,rx=1,ry=1,{from=0,to=1,leg=0,rough=.62}={}){
  const m=mat(colour(it),rough);if(it.pattern==='glitter'){m.roughness=.34;m.metalness=.12;}
  if(!it.pattern&&!printed(it))return m;
  m.color.set(0xffffff);const back=Avatar.fabric(plain(it));
  if(!printed(it)){m.map=canvasTexture(back);m.map.repeat.set(rx,ry);return m;}
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),front=Avatar.fabric({...it,deco:null});
  const tile=(s,x)=>g.drawImage(s,x,0,512,512);
  if(leg){tile(front,0);tile(back,512);}else{tile(back,-256);tile(back,768);tile(front,256);}
  if(DECO[it.deco]){g.save();g.translate(leg?0:256,0);g.scale(2,2);DECO[it.deco](g,colour(it,1,'#ffffff'));g.restore();}
  m.map=canvasTexture(c);m.map.repeat.set(leg?leg/2:1,to-from);m.map.offset.set(leg?.25:0,1-to);return m;
 }
 return {T,sin,cos,sqrt,PI,pow,exp,TAU,V,sides,mix,clamp,tint,mat,glass,shared,seg,detail,record,release,own,group,mesh,oval,surface,sealNormals,profile,cord,strand,rod,cone,ring,box,plate,star,heart,flower,bow,many,cloth,plain,colour,DECO};
})();
