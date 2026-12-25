/* De woonkamer van het gezin: in de kleuren van het eigen huis, met een fotolijst boven de bank. */
const GezinsKamer=(()=>{
 const T=THREE,mat=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r});
 function doek(w,h,teken,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;teken(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t;}
 function blok(p,m,x,y,z,w,h,d,r=.06){const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelThickness:r,bevelSize:r*.6,bevelSegments:3,curveSegments:5});g.translate(0,0,-(d-2*r)/2);const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
 const draai=(p,m,punten,x,y,z,n=28)=>{const o=new T.Mesh(new T.LatheGeometry(punten.map(q=>new T.Vector2(...q)),n),m);o.position.set(x,y,z);p.add(o);return o;};
 let vlek;const schaduw=()=>vlek||(vlek=doek(128,128,(g)=>{const v=g.createRadialGradient(64,64,4,64,64,62);v.addColorStop(0,'rgba(70,40,40,.5)');v.addColorStop(.55,'rgba(70,40,40,.22)');v.addColorStop(1,'rgba(70,40,40,0)');g.fillStyle=v;g.fillRect(0,0,128,128);}));
 function voetschaduw(w=1.5,d=1){const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:schaduw(),transparent:true,depthWrite:false}));o.rotation.x=-Math.PI/2;o.position.y=.022;o.renderOrder=1;return o;}

 /* muur = [kleur, tweede kleur], vloer = kleur, kerst = met kerstboom in plaats van de plant. */
 function maak({muur:[m1,m2]=['#c9d8cd','#c1d2c6'],vloer:plank='#c68f61',kerst=false}={}){
  const tint=(c,a)=>'#'+new T.Color(c).lerp(new T.Color(a<0?'#3a2018':'#ffffff'),Math.abs(a)).getHexString();
  const k=new T.Group(),z0=-3.4;
  const muur=new T.Mesh(new T.PlaneGeometry(40,16),new T.MeshStandardMaterial({roughness:1,map:doek(128,64,(g,w,h)=>{g.fillStyle=m1;g.fillRect(0,0,w,h);g.fillStyle=tint(m2,.35);g.fillRect(0,0,w/2,h);g.fillStyle=m2;g.fillRect(w/2-1,0,2,h);g.fillRect(0,0,1,h);},40,8)}));muur.position.set(0,8,z0);k.add(muur);
  const hout=mat('#f2e9dd',.7);blok(k,hout,0,.72,z0+.06,40,1.44,.1,.02);blok(k,mat('#fff8ee',.6),0,1.5,z0+.12,40,.12,.2,.03);blok(k,mat('#fff8ee',.6),0,.12,z0+.12,40,.24,.14,.03);
  for(let i=-12;i<=12;i++)blok(k,mat('#ebe0d1',.75),i*1.5,.82,z0+.12,1.16,.86,.03,.012);
  const vloer=new T.Mesh(new T.PlaneGeometry(40,24),new T.MeshStandardMaterial({roughness:.75,map:doek(512,512,(g,w,h)=>{const kl=[tint(plank,.12),tint(plank,.2),tint(plank,.05),tint(plank,.27)];for(let r=0;r<8;r++)for(let c=-1;c<3;c++){const x=c*256+(r%2)*128+((r*53)%60);g.fillStyle=kl[(r*3+c*5+8)%4];g.fillRect(x,r*64,256,64);g.strokeStyle='rgba(110,65,35,.35)';g.lineWidth=2;g.strokeRect(x,r*64,256,64);g.strokeStyle='rgba(120,75,40,.13)';for(let i=0;i<4;i++){g.beginPath();g.moveTo(x+8,r*64+10+i*14);g.bezierCurveTo(x+90,r*64+4+i*15,x+170,r*64+18+i*13,x+248,r*64+10+i*14);g.stroke();}}},7,5)}));vloer.rotation.x=-Math.PI/2;vloer.position.z=z0+12;k.add(vloer);
  // Rond kleed
  const kleed=new T.Mesh(new T.CircleGeometry(3.9,72),new T.MeshStandardMaterial({roughness:1,map:doek(512,512,(g)=>{const ring=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(256,256,r,0,7);g.fill();};ring(256,'#8a5b78');ring(238,'#f4e6d8');ring(222,'#c98a9b');ring(150,'#f4e6d8');ring(140,'#b9738a');for(let i=0;i<24;i++){const a=i/24*6.283;g.fillStyle='#f4e6d8';g.beginPath();g.arc(256+186*Math.cos(a),256+186*Math.sin(a),i%2?9:15,0,7);g.fill();}})}));kleed.rotation.x=-Math.PI/2;kleed.scale.y=.72;kleed.position.set(0,.012,.35);k.add(kleed);
  // Bank
  const bank=new T.Group(),st=mat('#6f7fae',.95),kussen=mat('#7e8ebd',.95);bank.position.set(0,0,-2.55);k.add(bank);
  blok(bank,st,0,.42,0,4.7,.5,1.05,.12);blok(bank,st,0,1.05,-.42,4.7,1.25,.36,.16);for(const s of [-1,1]){blok(bank,st,s*2.45,.72,.02,.44,.95,1.15,.16);blok(bank,kussen,s*1.08,.78,.08,2.1,.3,.95,.13);blok(bank,kussen,s*1.08,1.22,-.2,2.05,.85,.26,.12);}
  for(const [x,c,r] of [[-1.85,'#e6b45c',.16],[1.8,'#d98a92',-.2]]){const q=blok(bank,mat(c,.95),x,1.2,.12,.66,.62,.2,.1);q.rotation.set(-.25,0,r);}
  const sch=voetschaduw(6.4,2.1);sch.position.set(0,.01,-2.3);k.add(sch);
  // Staande lamp
  const lamp=new T.Group(),mes=mat('#c79a4b',.4);lamp.position.set(-3.75,0,-2.4);k.add(lamp);draai(lamp,mes,[[0,.06],[.36,.05],[.38,0],[0,0]],0,0,0);draai(lamp,mes,[[.035,0],[.035,3.3],[0,3.3]],0,0,0,12);
  draai(lamp,new T.MeshStandardMaterial({color:'#ffe9bf',emissive:'#ffcf80',emissiveIntensity:.55,roughness:1,side:T.DoubleSide}),[[.58,0],[.34,.7]],0,3.05,0,40);
  const gloed=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:doek(128,128,g=>{const v=g.createRadialGradient(64,64,3,64,64,64);v.addColorStop(0,'rgba(255,226,160,.6)');v.addColorStop(1,'rgba(255,226,160,0)');g.fillStyle=v;g.fillRect(0,0,128,128);})}));gloed.position.set(-3.75,3.4,z0+.14);k.add(gloed);
  // Plant
  let boom=null;if(kerst){HouseKit.zetSfeer('kerst');boom=HouseKit.maak('boom');boom.position.set(3.75,0,-2.2);boom.scale.setScalar(1.75);k.add(boom);}
  const plant=new T.Group();plant.position.set(3.7,0,-2.45);if(!kerst)k.add(plant);draai(plant,mat('#e9dfd0',.6),[[0,0],[.3,0],[.42,.7],[.46,.74],[.4,.76],[.37,.66],[0,.64]],0,0,0);
  const blad=new T.SphereGeometry(1,14,10);for(let i=0;i<15;i++){const a=i*2.4,h=1.15+.075*i,u=.62-.026*i,o=new T.Mesh(blad,mat(i%3?'#4f9068':'#68a878',.7));o.scale.set(.15,.46,.035);o.position.set(Math.sin(a)*u*.7,h,Math.cos(a)*u*.7);o.rotation.order='YXZ';o.rotation.set(.85-.03*i,a,0);plant.add(o);}
  draai(plant,mat('#6b5138',.9),[[.04,.6],[.025,1.9],[0,1.9]],0,0,0,8);
  // Fotolijst boven de bank
  const lijst=new T.Group();lijst.position.set(0,4.85,z0+.08);k.add(lijst);blok(lijst,mat('#b98146',.55),0,0,0,2.06,1.6,.12,.05);const leeg=doek(320,240,(g)=>{g.fillStyle='#fffaf2';g.fillRect(0,0,320,240);g.fillStyle='#e79aa6';g.beginPath();g.moveTo(160,165);g.bezierCurveTo(70,105,110,55,160,92);g.bezierCurveTo(210,55,250,105,160,165);g.fill();});
  const beeld=new T.Mesh(new T.PlaneGeometry(1.8,1.35),new T.MeshBasicMaterial({map:leeg}));beeld.position.z=.075;lijst.add(beeld);
  const zijlijst=(x,y,w,h,c,teken)=>{const g=new T.Group();g.position.set(x,y,z0+.08);k.add(g);blok(g,mat(c,.6),0,0,0,w,h,.09,.035);const b=new T.Mesh(new T.PlaneGeometry(w-.2,h-.2),new T.MeshBasicMaterial({map:doek(128,160,teken)}));b.position.z=.06;g.add(b);};
  zijlijst(-1.95,4.75,.86,1.06,'#f7efe2',g=>{g.fillStyle='#bfe0ea';g.fillRect(0,0,128,160);g.fillStyle='#f8d978';g.beginPath();g.arc(92,40,18,0,7);g.fill();g.fillStyle='#8cc08a';g.beginPath();g.arc(30,170,70,0,7);g.arc(110,175,55,0,7);g.fill();});
  zijlijst(1.95,4.75,.86,1.06,'#f7efe2',g=>{g.fillStyle='#fbe4e0';g.fillRect(0,0,128,160);g.fillStyle='#8a6bb0';g.beginPath();for(let i=0;i<10;i++){const r=i%2?18:42,a=i*Math.PI/5-Math.PI/2;g.lineTo(64+r*Math.cos(a),80+r*Math.sin(a));}g.fill();});
  function toonFoto(bron){if(!bron){beeld.material.map=leeg;beeld.material.needsUpdate=true;return;}const im=new Image();im.onload=()=>{const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;if(beeld.material.map!==leeg)beeld.material.map.dispose();beeld.material.map=t;beeld.material.needsUpdate=true;};im.src=bron;}
  function dispose(){if(boom)HouseKit.ruimOp(boom);if(kerst)k.add(plant);leeg.dispose();k.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();for(const m of [o.material].flat()){m.map?.dispose();m.dispose();}});k.removeFromParent();}
  return {root:k,toonFoto,dispose};
 }
 function licht(s){s.add(new T.HemisphereLight('#fff8fa','#ffe3e8',1.44));for(const [c,p,x,y,z] of [['#fff1da',1.79,-4,5,6],['#fff2eb',2.43,2,4,-4],['#dfedff',.65,4,0,3],['#ffe9e8',.44,0,-2,4]]){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);s.add(l);}}
 return {maak,licht,voetschaduw};
})();
