/* Zelfgemaakte tassen in 3D, voor de paskamer en het lopende poppetje.
   De vormen, vakken en stof komen uit BagArt; hier krijgen ze dikte, hengsels en losse versiering. */
const BagModel=(()=>{
 const K=DressingKit,{T,sin,cos,PI,TAU,sides,tint,mat,group,mesh,oval,cord,rod,ring,plate,heart,star,flower,bow,many}=K,A=BagArt;
 const ROUGH={fabric:.65,shiny:.12,fluffy:1,metal:.24,denim:.85,straw:.8};
 const spread=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1||1),i));
 // Taseenheden (y omlaag) naar een 3D-vorm (y omhoog).
 function shapeOf(path,k){const s=new T.Shape(),flip=n=>n.map((v,i)=>i%2?-v*k:v*k);for(const [c,...n] of A.commands(path))c==='Z'?s.closePath():s[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[c]](...flip(n));return s;}
 function polyOf(pts,k){const s=new T.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*k,-y*k));s.closePath();return s;}
 /* Elk punt leest de stof op zijn eigen plek van de tekening. Zo lopen patroon en stickers
    door over vakken en klep. body: zijkanten en achterkant gebruiken de effen helft. */
 function dress(o,k,{body=false,centre=[0,0],shrink=1}={}){
  const p=o.geometry.attributes.position,uv=o.geometry.attributes.uv,normal=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<p.count;i+=3){
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);normal.crossVectors(b,c).normalize();const plain=body&&normal.z<.6;
   for(let j=i;j<i+3;j++){const x=centre[0]+(p.getX(j)/k-centre[0])*shrink,y=centre[1]+(-p.getY(j)/k-centre[1])*shrink,u=Math.min(.99,Math.max(.01,(x+60)/120)),v=Math.min(.99,Math.max(.01,1-(y+60)/120));uv.setXY(j,u*.5+(plain?.5:0),v);}
  }
  uv.needsUpdate=true;return o;
 }
 function charm(g,it,k,z,s){
  const kind=it.bag.charm;if(kind==='none')return;const c=mat(it.bag.handleColor,.35,.15),p=mat(it.bag.pocketColor,.8),[x,y]=A.charmAt(it),h=group(g,x*k,-y*k,z+.012);
  oval(h,c,0,0,0,.013);cord(h,c,[[0,0,0],[.012,-.03,.012],[0,-.07,.008]],.005);const f=group(h,0,-.1,.012);
  if(kind==='pompom')many(f,p,new T.SphereGeometry(.024,7,5),spread(30,(_,i)=>{const v=1-2*(i+.5)/30,q=Math.sqrt(1-v*v),a=i*2.4;return {at:[.04*q*sin(a),.04*v,.04*q*cos(a)]};}));
  if(kind==='heart')heart(f,mat('#f0567f',.25),0,0,0,.042);
  if(kind==='star')star(f,mat('#ffc93d',.25,.15),0,0,0,.05);
  if(kind==='tassel'){oval(f,c,0,.018,0,.022);many(f,p,new T.CylinderGeometry(.005,.007,.095,5),spread(16,(_,i)=>{const a=i/16*TAU,q=i%2?.018:.009;return {at:[q*sin(a),-.035,q*cos(a)],turn:[-cos(a)*.12,0,sin(a)*.12]};}));}
  if(kind==='bunny'){const m=mat('#fff6ef',.85),ink=mat('#3c2b3f',.3);oval(f,m,0,-.008,0,.042,.038,.032);for(const e of sides){oval(f,m,e*.018,.044,0,.012,.036,.01).rotation.z=-e*.16;oval(f,ink,e*.015,-.004,.031,.0055);}oval(f,mat('#ff7fa3'),0,-.016,.034,.005);}
  if(kind==='cherry'){const m=mat('#df2f45',.2),stem=mat('#5f9a52');for(const e of sides){cord(f,stem,[[0,.035,0],[e*.018,.02,0],[e*.028,-.012,0]],.004);oval(f,m,e*.028,-.03-(e>0?.006:0),0,.027);}}
  s.ticks.push((t,q,w)=>{f.rotation.z=q*.35+w*.1;});
 }
 function peek(g,it,k,s){
  const kind=it.bag.peek;if(kind==='none')return;const f=group(g,0,-(A.edgeY(it.shape,0,true)-3)*k,0),u=k;
  if(kind==='bunny'||kind==='cat'){
   const c=kind==='bunny'?'#fff3ea':'#f2a65a',m=mat(c,.85),ink=mat('#3c2b3f',.25),pink=mat('#ffb0c4',.7);oval(f,m,0,5*u,0,14*u,12.5*u,11*u);
   for(const e of sides){
    if(kind==='bunny'){const ear=group(f,e*6*u,14*u,0);ear.rotation.z=-e*.16;oval(ear,m,0,11*u,0,4.2*u,13*u,2.8*u);oval(ear,pink,0,11*u,1.8*u,2.1*u,9*u,1.6*u);}
    else{const ear=K.cone(f,m,e*8.5*u,16*u,0,5.5*u,11*u,4);ear.rotation.set(0,PI/4,-e*.3);}
    oval(f,ink,e*5.4*u,7*u,10.2*u,1.9*u,2.2*u,1.2*u);oval(f,pink,e*9*u,3.4*u,8.4*u,2.4*u,1.6*u,1*u);oval(f,m,e*11*u,-1*u,9*u,4*u,3.4*u,4*u);
   }
   oval(f,mat('#ff7fa3',.4),0,4*u,11.2*u,1.7*u,1.3*u,1.2*u);
  }
  if(kind==='flowers'){const leaf=mat('#5fae67',.8);[[-14,11,'#ff8fb3'],[13,12,'#ffd25c'],[0,20,'#b79bea'],[-3,8,'#fffaf6'],[20,4,'#ff9f7a'],[-22,4,'#8fd0f0']].forEach(([x,y,c],i)=>{const z=(i%3-1)*5*u;rod(f,leaf,[x*.4*u,-10*u,0],[x*u,y*u,z],1*u);flower(f,mat(c,.6),mat(c==='#ffd25c'?'#e2803a':'#ffd25c',.5),x*u,y*u,z+2*u,8*u);});}
  if(kind==='lolly'){rod(f,mat('#fffaf0',.5),[3*u,-10*u,0],[8*u,14*u,0],1.5*u);const l=group(f,9*u,20*u,0);oval(l,mat('#ff7fae',.18),0,0,0,12*u,12*u,5*u);const w=mat('#ffffff',.25);for(const e of sides)cord(l,w,spread(26,t=>{const a=t*13,r=10*t*u;return [r*cos(a)*e,r*sin(a),e*(5*u*Math.sqrt(Math.max(0,1-(t*.83)**2))+.002)];}),1.1*u);}
 }
 // De tas zelf, met het midden in (0,0,0) en de voorkant naar +z.
 function body(g,it,k,s){
  const b=it.bag,a=A.spec(it),D=a.depth*k,skinMap=new T.CanvasTexture(A.skin(it));skinMap.colorSpace=T.SRGBColorSpace;skinMap.anisotropy=4;
  const skin=mat('#ffffff',ROUGH[b.finish]??.65,b.finish==='metal'?.3:0);skin.map=skinMap;if(it.pattern==='glitter'){skin.roughness=Math.min(skin.roughness,.34);skin.metalness=Math.max(skin.metalness,.12);}
  const trim=mat(b.handleColor,.35,.15),bevel=Math.min(.03,D*.22);
  const shell=dress(plate(g,skin,shapeOf(a.path,k*(1-bevel/k/45)),D-bevel*2,0,0,0,bevel),k,{body:true});shell.name='own-bag';const front=D/2;
  let z=front;
  for(const p of A.pockets(it)){const [kind,x,y,w,h]=p,o=dress(plate(g,skin,shapeOf(A.pocketPath(p),k),.018,0,0,front+.012,.009),k,{centre:[x,y],shrink:.95});o.name='bag-pocket';z=front+.03;
   if(kind==='rect')oval(g,trim,x*k,-(y-h/2+6.6)*k,front+.034,.011,.011,.007);if(kind==='zip')rod(g,trim,[(x+w*.38)*k,-(y-h*.22)*k,front+.034],[(x+w*.38)*k,-(y-h*.22+9)*k,front+.036],.007);}
  const pc=mat(b.pocketColor,ROUGH[b.finish]??.65);
  for(const [x,y] of A.sides(it)){oval(g,pc,x*k,-y*k,0,9*k,15*k,D*.42).name='bag-pocket';const r=ring(g,trim,x*k,-(y-11)*k,0,6.6*k,.008);r.rotation.x=PI/2;r.scale.y=Math.max(1,D*.4/(6.6*k));}
  if(A.hasFlap(it)){const o=dress(plate(g,skin,polyOf(A.flapShape(it.shape),k*1.01),.022,0,0,front+.028,.01),k,{shrink:.975});o.name='bag-flap';z=front+.05;}
  const [cx,cy]=A.claspAt(it),q=A.hasFlap(it)?front+.05:front;
  if(b.close==='button')oval(g,trim,cx*k,-cy*k,q+.004,.026,.026,.014);if(b.close==='flap')oval(g,trim,cx*k,-cy*k,q+.004,.028,.023,.014);
  if(b.close==='heartflap')heart(g,trim,cx*k,-cy*k,q+.006,.036);if(b.close==='bow')bow(g,mat(b.handleColor,.45),null,cx*k,-cy*k,q+.012,.62*k/.0046);
  if(b.close==='zip')rod(g,trim,[(A.bounds(it.shape)[2]*.3)*k,-(cy+1)*k,q+.008],[(A.bounds(it.shape)[2]*.3)*k,-(cy+9)*k,q+.01],.007);
  if(b.edge==='pearls')many(g,mat(tint(b.handleColor,.55),.2,.05),new T.SphereGeometry(.0125*k/.0046,8,6),A.around(it.shape,40).map(([x,y])=>({at:[x*k*.97,-y*k*.97,front-.004]})));
  if(b.edge==='ruffle')many(g,mat(b.handleColor,.8),new T.SphereGeometry(1,8,6),A.around(it.shape,60).map(([x,y],i)=>({at:[x*k*1.05,-y*k*1.05,i%2?.016:-.016],size:[6.4*k,6.4*k,.034]})));
  if(b.edge==='fringe')many(g,mat(b.handleColor,.8),new T.CylinderGeometry(1.1*k,1.4*k,17*k,5),A.bottoms(it.shape).map(([x,y],i)=>({at:[x*k,-(y+5)*k,i%2?front*.45:-front*.2],turn:[(i%3-1)*.07,0,(i%2-.5)*.1]})));
  if(b.edge==='piping')cord(g,trim,A.around(it.shape,60).map(([x,y])=>[x*k,-y*k,front-bevel]),.011*k/.0046,true);
  if(b.finish==='fluffy'){const c=it.pattern==='rainbow'?'#ffffff':it.c[0],hair=new T.ConeGeometry(1.5*k,7*k,4),places=[];A.around(it.shape,60).forEach(([x,y],i)=>{const d=Math.hypot(x,y)||1;for(const e of [-1,0,1])places.push({at:[x*k*1.01,-y*k*1.01,e*D*.3],aim:[x/d+(i%3-1)*.25,-y/d+.1*(i%2),e*.4]});});many(g,mat(c,1),hair,places);}
  charm(g,it,k,z,s);peek(g,it,k,s);return D;
 }
 function chainLinks(g,m,curve,n){many(g,m,new T.TorusGeometry(.021,.007,6,12),spread(n,(t,i)=>({at:curve.getPointAt(t).toArray(),turn:[i%2*PI/2,i*.7,0]})));}
 // loose: alleen de tas zelf, met een los hengsel, voor het grote voorbeeld in het atelier.
 function build(r,s,it,loose=false){
  const b=it.bag,a=A.spec(it),way=A.carry(it),scale=A.size(it),trim=mat(b.handleColor,b.handle==='chain'?.25:.5,b.handle==='chain'?.25:.02),second=mat(b.pocketColor,.6),[hx,hy]=a.hang;
  if(way==='back'&&!loose){
   const k=.0056*scale,D=a.depth*k,d=r.outline(1.5)[1],g=group(r.body,0,Math.min(1.5,1.84+hy*k),-d-D/2-.015);g.name='bag-back';g.rotation.y=PI;body(g,it,k,s);
   cord(g,trim,[[-.05,-hy*k-.03,0],[0,-hy*k+.07,0],[.05,-hy*k-.03,0]],.018);
   const q=r.outline(1.62);for(const e of sides)cord(r.body,trim,[[e*.15,1.72,-d-.02],[e*.2,1.88,-.05],[e*.2,1.84,.15],[e*.21,1.62,q[1]*.86+.03],[e*.3,1.42,.08],[e*.2,1.3,-d-.02]],.03);return;
  }
  const k=.0046*scale,D=a.depth*k;
  if(way==='cross'&&!loose){
   // De band loopt over de andere schouder. De tas hangt voor op de heup, binnen de baan van de zwaaiende arm (x > .42).
   const y=1.24+hy*k,turn=.2,half=Math.max(...A.around(it.shape,40).map(([x])=>Math.abs(x)))*k+.02,x=Math.max(.06,.4-half*cos(turn)-D/2*sin(turn)),[w,d]=r.outline(Math.max(.75,y));
   // Zo dicht mogelijk op de kleding: geen enkel punt van de achterkant mag de heup raken.
   const z=Math.max(...spread(13,t=>{const u=(t*2-1)*half,px=Math.min(1,Math.abs(x+u*cos(turn))/w);return d*Math.sqrt(1-px*px)+u*sin(turn);}))+D/2*cos(turn)+.03;
   const g=group(r.body,x,y,z);g.name='bag-cross';g.rotation.y=turn;body(g,it,k,s);
   const at=e=>[g.position.x+e*hx*k*cos(turn),y-hy*k-.02,g.position.z-e*hx*k*sin(turn)];
   const start=at(-1),along=q=>-.2+(start[0]+.2)*(1.855-q)/(1.855-start[1]);
   const pts=[start,[along(1.45),1.45,r.outline(1.45)[1]+.03],[along(1.68),1.68,r.outline(1.68)[1]+.022],[-.2,1.855,.1],[-.2,1.86,-.08],[-.04,1.65,-r.outline(1.65)[1]-.02],[.24,1.42,-r.outline(1.42)[1]*.8-.02],[r.outline(1.32)[0]+.025,1.32,.02],at(1)];
   if(b.handle==='chain')chainLinks(r.body,trim,new T.CatmullRomCurve3(pts.map(p=>new K.V(...p))),62);else cord(r.body,trim,pts,.018);
   // Een opgetild bovenbeen duwt de tas mee omhoog; hij scharniert aan zijn bovenrand.
   const dy=hy*k,dz=D/2+.03,wide=x-half<0;
   s.ticks.push((t,f,w,hips=[0,0])=>{const a=Math.min(0,hips[1],wide?hips[0]:0);g.rotation.x=a;g.rotation.z=f*.12;g.position.set(x,y-dy+dy*cos(a)-dz*sin(a),z-dz+dy*sin(a)+dz*cos(a));});return;
  }
  const h=group(loose?r.body:r.holders[0],0,-.03,0),rise=(A.RISE[b.handle]||34)*k,g=group(h,0,-rise+hy*k,0);g.name='bag-hand';body(g,it,k,s);
  s.hold[-1]={wave:.8,armZ:.62+.2*Math.max(0,scale-1)};s.ticks.push((t,f,w)=>{h.rotation.z=f*.3+w*.03;});
  const x=hx*k,arc=z=>[[-x,-rise-.02,z],[-x*.86,-rise*.4,z*.7],[0,.012,z*.25],[x*.86,-rise*.4,z*.7],[x,-rise-.02,z]];
  if(b.handle==='short')for(const z of [-D*.3,D*.3])cord(h,trim,arc(z),.017);
  if(b.handle==='strap')cord(h,trim,arc(0),.018);
  if(b.handle==='back')for(const e of sides)cord(h,trim,arc(-D/2).map(([x,y,z],i)=>[x*.55+e*hx*k*.45,y,z-.03*(2-Math.abs(i-2))]),.022);
  if(b.handle==='chain')chainLinks(h,trim,new T.CatmullRomCurve3(arc(0).map(p=>new K.V(...p))),24);
  if(b.handle==='ring'){const q=Math.min(16,hx+2)*k,o=ring(h,trim,0,-q+.012,0,q,.017);o.name='bag-ring';const low=-rise+(hy-A.edgeY(it.shape,0,true))*k;if(low<-2*q)rod(h,trim,[0,-2*q+.02,0],[0,low-.01,0],.02);}
  if(b.handle==='beads'){const c=new T.CatmullRomCurve3(arc(0).map(p=>new K.V(...p))),tones=[b.handleColor,b.pocketColor,tint(b.handleColor,.5)].map(q=>new T.Color(q));many(h,mat('#ffffff',.2),new T.SphereGeometry(.024,10,8),spread(15,(t,i)=>({at:c.getPointAt(t).toArray(),size:i%2?.85:1.05,color:tones[i%3]})));}
  if(b.handle==='scarf'){cord(h,second,arc(0),.027);const c=new T.CatmullRomCurve3(arc(0).map(p=>new K.V(...p)));many(h,trim,new T.TorusGeometry(.027,.007,6,12),spread(9,t=>({at:c.getPointAt(.06+t*.88).toArray(),turn:[.4,PI/2,(t-.5)*-2.2]})));bow(h,trim,null,-x,-rise+.005,.03,.5);}
 }
 return {build};
})();
