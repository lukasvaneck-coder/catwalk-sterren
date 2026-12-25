/* Knitted hats and scarves of the 3D star, made in the clothing designer. ClothingDesigns.KNITS says
   what a model can have; KnitArt.stitchColour gives every stitch the same colour as in the 2D drawing. */
const DressingKnit=(()=>{
 const K=DressingKit,{T,sin,cos,sqrt,PI,TAU,V,sides,mix,clamp,tint,mat,group,mesh,oval,surface,cord,many}=K;
 // The walking doll gets fewer stitches and tufts, and yarn without a texture where nothing is knitted in.
 let lite=false,spun=null;
 const RX=.675,RY=.77,RZ=.665,CY=.02,CZ=-.04;
 const spread=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1||1),i)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},rnd=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x);};

 /* ---------- yarn: a texture of real stitches, so a pattern is knitted in, not printed on ---------- */
 const PX=20;
 function stitches(cols,rows,paint){
  const c=document.createElement('canvas');c.width=cols*PX;c.height=rows*PX;const g=c.getContext('2d');g.lineCap='round';
  for(let y=-1;y<=rows;y++)for(let x=0;x<cols;x++)paint(g,x,(y+rows)%rows,x*PX,y*PX);return c;
 }
 function vee(g,X,Y,dark,mid,light){
  for(const [c,w] of [[dark,10.5],[mid,8.4],[light,3]]){g.strokeStyle=c;g.lineWidth=w;for(const s of sides){g.beginPath();g.moveTo(X+PX/2+s*6.4,Y-3);g.quadraticCurveTo(X+PX/2+s*5.4,Y+9,X+PX/2+s*1.8,Y+PX-3);g.stroke();}}
 }
 const texture=(c,srgb)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;};
 // One relief of a single stitch serves all yarn and stays in memory.
 let bump=null;const relief=()=>bump=bump||texture(stitches(1,1,(g,x,y,X,Y)=>{g.fillStyle='#000';g.fillRect(X,Y,PX,PX);vee(g,X,Y,'#555','#aaa','#fff');}));
 // UVs of knitted surfaces count stitches and rows.
 function yarn(a,b=a,pattern='plain'){
  const key=a+b+pattern;if(spun.has(key))return spun.get(key);const flat=pattern==='plain';
  if(lite&&flat){const m=mat(tint(a,-.05),.93);spun.set(key,m);return m;}
  const R=flat?1:['rainbow','stripes','pinstripe'].includes(pattern)?24:pattern==='checks'?8:20,cols=flat?1:pattern==='checks'?8:10,m=mat('#ffffff',.93);
  m.map=texture(stitches(cols,R,(g,x,y,X,Y)=>{const c=KnitArt.stitchColour(pattern,a,b,x,y);if(Y>=-PX){g.fillStyle=tint(c,-.3);g.fillRect(X,Y,PX,PX);}vee(g,X,Y,tint(c,-.2),c,tint(c,.13));}),true);m.map.repeat.set(1/cols,1/R);
  if(!lite){m.bumpMap=relief();m.bumpScale=1.4;}spun.set(key,m);return m;
 }
 /* Height (0..1) of the knitting at a stitch and a row. */
 const RELIEF={
  plain:null,
  rib:(x)=>[.5+.5*cos(TAU*x/4),.021],
  cable:(x,y)=>{const q=((x%10)+10)%10-5,p=TAU*y/13,c=1.5*sin(p),o=cos(p),b=(d,k)=>sqrt(Math.max(0,1-(d/1.95)**2))*(.8+.2*k);return [Math.max(b(q-c,o),b(q+c,-o),Math.abs(q)>4.3?.55:0),.05];},
  bobble:(x,y)=>{const r=Math.floor(y/4.5),q=(((x+(((r%2)+2)%2)*2.5)%5)+5)%5-2.5,d=Math.hypot(q,y-(r+.5)*4.5)/1.75;return [sqrt(Math.max(0,1-d*d)),.05];},
 };
 /* fn(u,v) → {p:[x,y,z], n:[x,y,z], s:[stitch,row], k:relief strength} */
 function knit(g,m,N,M,fn,{relief='plain',closed=true}={}){
  if(lite){N=Math.max(18,Math.round(N*.5));M=Math.max(6,Math.round(M*.5));}
  const uv=[],R=RELIEF[relief],o=surface(g,m,N,M,(u,v)=>{
   const {p,n,s,k=1}=fn(u,v);uv.push(s[0],-s[1]);if(!R)return [...p,new T.Color(1,1,1)];
   const [h,deep]=R(...s),d=deep*h*k,l=mix(1,.62+.42*h,clamp(k*1.3));return [p[0]+n[0]*d,p[1]+n[1]*d,p[2]+n[2]*d,new T.Color(l,l,l)];
  },closed,true);
  o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.name='knit';return o;
 }
 /* ---------- fluff ---------- */
 function tufts(g,colors,places,len,rad=len*.16){
  if(lite){places=places.filter((_,i)=>i%3===0);rad*=1.7;}
  const geo=new T.ConeGeometry(rad,len,lite?4:5,1,true);geo.translate(0,len*.42,0);const c=new T.Color();
  const o=many(g,mat('#ffffff',.95),geo,places.map((p,i)=>({at:p.at,aim:p.n.map((q,j)=>q+(rnd(i*3+j)-.5)*.75-(j===1?p.droop||0:0)),size:.7+.6*rnd(i+.5),color:c.set(tint(p.c||colors[i%colors.length],-.16+.3*rnd(i*7))).clone()})));o.name='fluff';return o;
 }
 function pompom(parent,colors,at,r=.17){
  const g=group(parent,...at);oval(g,mat(tint(colors[0],-.2),.95),0,0,0,r*.72);
  tufts(g,colors,spread(420,(_,i)=>{const y=1-2*(i+.5)/420,q=sqrt(1-y*y),a=i*2.39996,n=[q*sin(a),y,q*cos(a)];return {at:n.map(v=>v*r*.62),n};}),r*.5,r*.062);return g;
 }
 function tassel(parent,m,at,len=.2,r=.045){
  const g=group(parent,...at);oval(g,m,0,-r*.4,0,r*.85,r,r*.85);cord(g,m,spread(9,(_,i)=>{const a=i/9*TAU;return [r*.7*sin(a),-r*1.2,r*.7*cos(a)];}),.01,true);
  bundle(g,m,spread(17,(_,i)=>{const a=i*2.4,q=r*sqrt((i+.5)/17);return spread(4,t=>[q*sin(a)*(.6+.75*t),-r*1.1-len*t,q*cos(a)*(.6+.75*t)]);}),.011);return g;
 }
 // Many loose threads in one geometry.
 function bundle(g,m,lines,r=.01){
  const pos=[],tri=[],uv=[];
  for(const pts of lines){const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),t=new T.TubeGeometry(curve,lite?3:6,r,lite?3:5,false),base=pos.length/3;pos.push(...t.attributes.position.array);uv.push(...t.attributes.uv.array);for(const i of t.index.array)tri.push(i+base);t.dispose();}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();return mesh(g,geo,m);
 }

 /* ================= HATS ================= */
 const COLS=80,ROW=.046;
 const crown=(y,k=1)=>{const q=y<CY?1-.12*((CY-y)/RY)**2:sqrt(Math.max(.0001,1-((y-CY)/RY)**2));return [RX*q*k,RZ*q*k];};
 // Lower at the back than on the forehead.
 const hemLine=(y,drop=.12)=>a=>y-drop*(1-cos(a))/2;
 /* The hat itself. A tall hat bends over: `bend` = {from, turn, side, back}. */
 function shape({hem,k=1.03,top=1.04,point=0,full=1,bend,folds=0}){
  const H=RY*top,peak=CY+H,table=[];
  if(bend){let x=0,y=bend.from,z=0;const n=60,step=(peak-bend.from)/n;for(let i=0;i<=n;i++){const a=bend.turn*smooth(i/n*(bend.quick||1.5));table.push([x,y,z,a]);x+=step*sin(a)*bend.side;y+=step*cos(a);z-=step*sin(a)*bend.back;}}
  const axis=bend&&new V(-bend.back,0,-bend.side),q=new T.Quaternion(),p=new V();
  const end=a=>{const h=hem(a);return h>=CY?Math.acos(clamp((h-CY)/H)):PI/2+(CY-h)/RY;};
  const at=(a,th,off=0)=>{
   let y,r,n;if(th<PI/2){y=CY+H*cos(th);r=mix(sin(th)**full,th/(PI/2),point);n=[sin(a)*sin(th),cos(th),cos(a)*sin(th)];}else{y=CY-RY*(th-PI/2);r=1-.12*(th-PI/2)**2;n=[sin(a),0,cos(a)];}
   const f=folds*smooth((y-.35)*4)*(sin(y*24+2*sin(a*2))*.6+.4*sin(y*41+a*3));p.set((RX*k*r+off+f)*sin(a),0,(RZ*k*r+off+f)*cos(a));
   if(th<PI/2)y+=off*cos(th);
   if(bend&&y>bend.from){const i=clamp((y-bend.from)/(peak-bend.from))*60,j=Math.min(59,Math.floor(i)),A=table[j],B=table[j+1],e=i-j;q.setFromAxisAngle(axis,mix(A[3],B[3],e));p.applyQuaternion(q);n=new V(...n).applyQuaternion(q).toArray();return {p:[p.x+mix(A[0],B[0],e),p.y+mix(A[1],B[1],e),p.z+mix(A[2],B[2],e)+CZ],n};}
   return {p:[p.x,y,p.z+CZ],n};
  };
  return {at,end,H,from:bend?Math.acos(clamp((bend.from-CY)/H)):0,tip:at(0,.001).p};
 }
 function body(g,m,f,relief,M=52){
  return knit(g,m,240,M,(u,v)=>{const a=(u-.5)*TAU,th=.002+v*(f.end(a)-.002);return {...f.at(a,th),s:[(u-.5)*COLS,f.long?(th-f.from)*f.H*(th<f.from?f.long:1)/ROW:th*RY/ROW],k:clamp(sin(Math.min(th,PI/2))*1.5-.12)};},{relief});
 }
 function cuff(g,m,{hem,h=.2,k=1.05,thick=.055,relief='rib'}){
  return knit(g,m,240,14,(u,v)=>{const a=(u-.5)*TAU,y=hem(a)+h*(1-v),[w,d]=crown(y,k),b=thick*sin(PI*clamp(v*.96+.02))**.45-.02;return {p:[(w+b)*sin(a),y,(d+b)*cos(a)+CZ],n:[sin(a),0,cos(a)],s:[(u-.5)*COLS,v*h/ROW],k:sin(PI*v)**.5};},{relief});
 }
 const edging=(g,m,f,r=.024,off=.01)=>cord(g,m,spread(72,(_,i)=>{const a=(i/72-.5)*TAU;return f.at(a,f.end(a),off).p;}),r,true);
 const fluffy=(g,colors,fn,n,len,droop=.15)=>tufts(g,colors,spread(n,(_,i)=>({...fn((i*.61803)%1,(i+.5)/n,i),droop})),len,len*.13);
 // Smooth soft ear, seen from the front: width along the height, filled like a cushion.
 function ear(parent,m,inner,{w,h,d=.05,shape:sh,curl=0}){
  const g=group(parent);const part=(mm,k,z,dd)=>knit(g,mm,28,16,(u,v)=>{const a=u*TAU,q=sh(v)*w*k,y=h*(v*k+(1-k)*.45);return {p:[q*sin(a),y,dd*sqrt(sh(v))*cos(a)+z+curl*v*v],n:[sin(a),0,cos(a)],s:[u*2*w*k*3/.05,v*h/ROW]};});
  part(m,1,0,d);part(inner,.66,d*.62,d*.6);return g;
 }
 const EAR={bear:{w:.155,h:.27,shape:v=>sqrt(clamp(1-(v*1.42-.42)**2))},cat:{w:.17,h:.33,d:.06,shape:v=>(1-v)**.85+.02*(1-v)},bunny:{w:.105,h:.66,shape:v=>.5*(1-v)**2+sin(PI*clamp(v*.9+.1))**.65*(v<1?1:0),curl:-.12}};
 function topping(g,s,kind,f,m,colors,second){
  if(kind==='pompom'){const p=pompom(g,colors,f.tip.map((v,i)=>v+(f.lean?.[i]??(i===1?.1:0))),f.pom||.19);s.ticks.push((t,fl,w)=>{p.rotation.z=fl*.35+w*.05;});return p;}
  if(kind==='two')for(const side of sides){const q=f.at(side*(f.long?1:1.35),f.long?1.02:.8,.09);const p=pompom(g,colors,q.p,.155);s.ticks.push((t,fl,w)=>{p.rotation.z=fl*.3+w*.05*side;});}
  if(kind==='tassel'){const w=mat(colors[0],.9),way=[.0,.1,.22,.34].map((th,i)=>f.at(.75,th+.001,i?.035:.02).p);cord(g,w,[[way[0][0],way[0][1]-.04,way[0][2]],...way],.018);const t=tassel(g,w,f.at(.75,.36,.05).p,.2,.055);const rest=new T.Quaternion().setFromUnitVectors(new V(0,-1,0),new V(sin(.75)*cos(.42),-sin(.42),cos(.75)*cos(.42)).normalize()),turn=new T.Quaternion(),up=new V(0,0,1);s.ticks.push((q,fl,sw)=>{t.quaternion.copy(rest).multiply(turn.setFromAxisAngle(up,fl*.35+sw*.2));});}
  if(EAR[kind])for(const side of sides){const q=f.at(side*(f.long?1:kind==='bunny'?1.1:1.38),f.long?.98:kind==='bunny'?.48:.74,-.03),e=ear(g,m,second,EAR[kind]);e.position.set(...q.p);e.rotation.z=-side*(kind==='bunny'?.2:.52);e.rotation.x=-.08;if(kind==='bunny')s.ticks.push((t,fl,w)=>{e.rotation.z=-side*.2+fl*.14+w*.03;});}
 }
 function badge(g,kind,f,y,off,color){
  if(!kind||kind==='none')return;const a=.5,[w,d]=crown(y,1.05),b=group(g,(w+off)*sin(a),y,(d+off)*cos(a)+CZ),m=mat(color,.6);b.rotation.y=a;b.rotation.x=-.12;
  if(kind==='heart')K.heart(b,m,0,0,0,.075);if(kind==='star')K.star(b,m,0,0,0,.09);if(kind==='flower')K.flower(b,m,mat('#ffd23f',.5),0,0,.01,.1,6);
  if(kind==='button'){oval(b,m,0,0,0,.075,.075,.025);for(const x of sides)for(const yy of sides)oval(b,mat(tint(color,-.45)),x*.02,yy*.02,.022,.011,.011,.008);}
 }
 function hat(r,s,h,it){
  const k={...it.knit,shape:it.shape},[a,b]=it.c,c=k.trim,main=yarn(a,b,it.pattern),plain=yarn(a),second=yarn(c),extra=[c,tint(c,.18)],st=k.stitch,g=group(h);g.name='muts';let f;
  const top=(o={})=>topping(g,s,k.top,Object.assign(f,o),plain,extra,second);
  if(k.shape==='classic'){const hem=hemLine(.27);f=shape({hem:x=>hem(x)+.08,full:.82,top:1.07,k:1.01});body(g,main,f,st);cuff(g,plain,{hem,h:.21,k:1.02,thick:.05});top();badge(g,k.badge,f,.37,.07,c);}
  if(k.shape==='slouch'){const hem=hemLine(.29);f=shape({hem,top:1.38,k:1.03,folds:.012,bend:{from:.42,turn:2.05,side:.12,back:1,quick:1.7}});f.long=2.2;body(g,main,f,st,70);cuff(g,plain,{hem,h:.15,thick:.05,k:1.05});top({lean:[0,-.1,-.1],pom:.17});badge(g,k.badge,f,.36,.075,c);}
  if(k.shape==='fisher'){const hem=hemLine(.33,.05);f=shape({hem:x=>hem(x)+.1,k:1.0,top:1.02,full:.86});body(g,main,f,st);cuff(g,plain,{hem,h:.17,thick:.05,k:1.02});top();badge(g,k.badge,f,.42,.05,c);}
  if(k.shape==='flaps'){
   const flap=x=>{const d=Math.abs(Math.abs(x)-1.66)/.86;return d<1?(1-d*d)**1.25:0;},hem=x=>.31-.1*(1-cos(x))/2-.66*flap(x);f=shape({hem,k:1.07});body(g,main,f,st,64);edging(g,mat(c,.93),f,.034);
   for(const side of sides){const q=f.at(side*1.66,f.end(side*1.66),.02).p,o=group(g,...q),w=mat(c,.9);for(const e of [-.012,.012])cord(o,w,[[e,0,0],[-e,-.14,.02],[e,-.28,.045],[0,-.42,.07]],.014);k.top==='pompom'||k.top==='two'?pompom(o,extra,[0,-.48,.075],.085):tassel(o,w,[0,-.42,.07],.17,.045);s.ticks.push((t,fl,sw)=>{o.rotation.z=fl*.3+sw*.09;o.rotation.x=.02*sin(t*.002+side);});}
   top();badge(g,k.badge,f,.44,.055,c);
  }
  if(k.shape==='fur'){
   const hem=hemLine(.34,.2);f=shape({hem,k:1.04,top:1.03});body(g,main,f,st);const fur=[c,tint(c,.2),tint(c,-.08)],flap=x=>{const d=Math.abs(Math.abs(x)-1.7)/.62;return d<1?(1-d*d)**.6:0;};
   const front=(u,v)=>{const x=(u-.5)*2.2,y=.3+.34*v*(1-.35*(2*u-1)**2),[w,d]=crown(.36,1.09);return {at:[(w+.04)*sin(x),y,(d+.05-.07*v)*cos(x)+CZ],n:[sin(x),.35,cos(x)]};};
   surface(g,mat(tint(c,-.12),.95),40,8,(u,v)=>front(u,v).at,false);fluffy(g,fur,front,900,.13,-.1);
   for(const side of sides){const part=(u,v)=>{const x=side*mix(1.02,2.3,u),e=flap(x),y=mix(.4,.24-.82*e,v),[w,d]=crown(y,1.12),o=.05*sin(PI*v)**.4;return {at:[(w+o)*sin(x),y,(d+o)*cos(x)+CZ],n:[sin(x),0,cos(x)]};};surface(g,mat(tint(c,-.12),.95),28,14,(u,v)=>part(u,v).at,false);fluffy(g,fur,part,900,.13,.7);}
   const back=(u,v)=>{const x=PI+(u-.5)*2,y=mix(.36,.02,v),[w,d]=crown(y,1.1);return {at:[(w+.03)*sin(x),y,(d+.03)*cos(x)+CZ],n:[sin(x),0,cos(x)]};};surface(g,mat(tint(c,-.12),.95),28,6,(u,v)=>back(u,v).at,false);fluffy(g,fur,back,520,.13,.6);
   top();badge(g,k.badge==='none'?null:k.badge,f,.47,.2,b);
  }
  if(k.shape==='gnome'){const hem=hemLine(.28);f=shape({hem,top:2.25,k:1.04,point:.72,folds:.01,bend:{from:.5,turn:2.5,side:1,back:.25,quick:1.05}});f.long=1.35;body(g,main,f,st,90);cuff(g,second,{hem,h:.15,thick:.05});top({lean:[0,-.11,0],pom:.15});badge(g,k.badge,f,.36,.06,b);}
  if(k.shape==='hood'){
   // Swept around the face: u runs along the opening, v from the edge to the back of the head.
   const X=.745,Y=.8,Z=.7,at=(p,th,off=0)=>{const w=sin(th),c=cos(th),b=c<0?sqrt(-c):0;return [(X+off)*w*sin(p),(Y+off)*(w+.1*b*w)*cos(p)-.02+.03*b,((c<0?.94:Z)+off)*c-.03];},edge=p=>.80-.14*clamp(cos(p))+.02*clamp(-cos(p));
   knit(g,main,240,56,(u,v)=>{const p=(u-.5)*TAU,th=mix(edge(p),PI-.002,v),q=at(p,th),w=sin(th);return {p:q,n:[w*sin(p),w*cos(p),cos(th)],s:[(u-.5)*COLS,(th-.7)*.7/ROW],k:clamp(w*1.5-.1)};},{relief:st});
   knit(g,second,240,12,(u,v)=>{const p=(u-.5)*TAU,th=edge(p)-.045+.16*v,o=.05*sin(PI*v)**.5,q=at(p,th,o),w=sin(th);return {p:q,n:[w*sin(p),w*cos(p),cos(th)],s:[(u-.5)*COLS,v*3],k:sin(PI*v)};},{relief:'rib'});
   knit(g,plain,200,16,(u,v)=>{const x=(u-.5)*TAU,y=mix(-.45,-.78,v),q=mix(.42,.36,v)+.04*sin(PI*v)+.05*smooth((v-.7)*3);return {p:[q*sin(x),y,q*.95*cos(x)-.03],n:[sin(x),0,cos(x)],s:[(u-.5)*COLS*.7,v*7],k:sin(PI*clamp(v+.05))};},{relief:'rib'});
   f={tip:[0,.78,-.05],at:(x,th,off=0)=>({p:[(X+off)*sin(th)*sin(x),(Y+off)*cos(th)-.02,(Z+off)*sin(th)*cos(x)-.05]})};top();
   if(k.badge!=='none'){const o=group(g);o.position.set(0,.05,.03);badge(o,k.badge,f,.5,.1,b);}
  }
  if(k.shape==='crochet'){
   const hem=hemLine(.34,.08);f=shape({hem,k:1.02,top:1.06,full:.85});body(g,main,f,st);
   const brim=(u,v,off=0)=>{const x=(u-.5)*TAU,y=hem(x),[w,d]=crown(y,1.05),q=.27*v,wave=.03*v*sin(x*9);return [(w+q*.85)*sin(x),y-.2*v**1.25+wave+off,(d+q*.8)*cos(x)+CZ];};
   knit(g,main,240,12,(u,v)=>{const x=(u-.5)*TAU;return {p:brim(u,v),n:[sin(x)*.5,.8,cos(x)*.5],s:[(u-.5)*COLS,v*6],k:.6*sin(PI*v)};},{relief:st});
   many(g,mat(c,.9),new T.SphereGeometry(.034,10,8),spread(54,(_,i)=>({at:brim(i/54,1.03)})));cord(g,mat(c,.9),spread(60,(_,i)=>{const x=i/60*TAU,[w,d]=crown(hem(x)+.05,1.13);return [w*sin(x),hem(x)+.05,d*cos(x)+CZ];}),.022,true);
   top();badge(g,k.badge,f,.44,.06,b);
  }
 }

 /* ================= SCARVES ================= */
 const LENGTH={short:1.36,mid:1.08,long:.68};
 function scarf(r,s,it){
  const k={ends:'none',...it.knit,shape:it.shape,pattern:it.pattern},[a,b]=it.c,c=k.trim,main=yarn(a,b,k.pattern),plain=yarn(a),st=k.stitch||'plain',g=group(r.body);g.name='sjaal';const over=(r.coat?.045:0)+(r.hood?.13:0),low=LENGTH[k.len]||LENGTH.mid,extra=[c,tint(c,.18)],thread=mat(c,.9);
  // Over a hood the scarf lies a little lower and wider.
  if(r.hood)g.position.y=-.07;
  const hang=o=>{s.hems.push({mesh:o,rest:o.geometry.attributes.position.array.slice()});return o;};
  // Things on the ends swing exactly like the cloth above them.
  const follow=o=>{if(lite)return o;const [x,y,z]=o.position.toArray();s.ticks.push((t,fl,sw)=>{const w=Math.min(.6,Math.max(0,1.395-y)**2),q=w*(-fl*.81+.047*sw),k2=1+Math.abs(fl)*w*.21;o.position.set((x*cos(q)+z*sin(q))*k2,y+w*(.11*Math.abs(fl)+x*.042*sw),(-x*sin(q)+z*cos(q))*k2);o.rotation.z=fl*.3;});return o;};
  // Clothes hang free: below the chest the scarf never falls back towards the legs.
  const depth=(x,y)=>{let z=0;for(let q=Math.min(1.8,Math.max(y,1.75));;q=Math.max(y,q-.08)){const [w,d]=r.outline(q);z=Math.max(z,d*sqrt(Math.max(.12,1-(x/Math.max(w,.01))**2)));if(q<=y)break;}return z;};
  // A soft rolled layer around the neck. Rows run along the scarf, stitches across it.
  function roll(m,{q=.235,rr=.095,flat=1,y=1.885,tilt=0,lean=0,turn=0,relief=st,deep=.62,folds=.012}={}){
   q+=over;const len=TAU*q;return knit(g,m,150,30,(u,v)=>{const x=u*TAU+turn,e=v*TAU,w=rr*(1+.09*sin(x*2+1)),R=q+w*cos(e)+folds*sin(3*e+2*sin(x*2));return {p:[R*sin(x),y+w*flat*sin(e)+tilt*cos(x)+lean*sin(x),R*.93*cos(x)+.012],n:[cos(e)*sin(x),sin(e),cos(e)*cos(x)],s:[v*20,Math.round(len/.036/24)*24*u],k:deep};},{relief});
  }
  /* A flat strip along a path: points p, directions across w. */
  function strip(m,pts,{width=.25,thick=.028,cols=10,hug=true,taper,relief=st,side=1,sway=true}={}){
   const P=new T.CatmullRomCurve3(pts.map(q=>new V(...q[0]))),W=new T.CatmullRomCurve3(pts.map(q=>new V(...q[1]))),M=Math.round(P.getLength()/.02),n=new V(),len=P.getLength(),cache=[];
   for(let i=0;i<=M;i++){const t=P.getUtoTmapping(i/M),p=P.getPoint(t),w=W.getPoint(t).normalize(),d=P.getTangent(t);n.crossVectors(d,w).normalize();cache.push([p,w,n.clone().multiplyScalar(-side)]);}
   const o=knit(g,m,44,M,(u,v)=>{const [p,w,nn]=cache[Math.round(v*M)],e=u*TAU,k2=taper?Math.max(.04,taper(v)):1,c1=-cos(e),x=Math.sign(c1)*Math.abs(c1)**.7*width/2*k2,f=thick*(k2**.5)*sin(e)+.012*sin(x*34+v*7)*clamp(v*4);
     const q=[p.x+w.x*x+nn.x*f,p.y+w.y*x+nn.y*f,p.z+w.z*x+nn.z*f];if(hug&&q[1]<1.8&&q[2]*side>0)q[2]=side*Math.max(q[2]*side,depth(q[0],q[1])+.012+.012*(sin(e)+1)*.5+(p.z*side-depth(p.x,p.y))*.75);
     return {p:q,n:nn.clone().multiplyScalar(Math.sign(sin(e))||1).toArray(),s:[(e<PI?u*2:2-u*2)*cols,v*len/.036],k:.55*Math.abs(sin(e))**.6};},{relief});
   if(sway)hang(o);const tipOf=i=>x=>{const [p]=cache[i];return [p.x+x,p.y,side*Math.max(p.z*side,depth(p.x+x,p.y)+.035)];};return {o,last:tipOf(M),first:tipOf(0)};
  }
  // From just under the neck roll straight down over the clothes.
  function end(x,to,{from=1.84,lean=0,width=.25,off=.05,m=main,ends=k.ends,...rest}={}){
   const n=7,pts=spread(n,t=>{const y=mix(from,to,t),xx=x+lean*t;return [[xx,y,depth(xx,Math.min(y,1.79))+off+(y>1.72?(y-1.72)*.35:0)],[1,0,0]];}),q=strip(m,pts,{width,...rest});
   finish(q.last,width,ends);return q;
  }
  function finish(last,width,ends=k.ends){
   if(ends==='fringe')hang(bundle(g,thread,spread(13,t=>{const p=last((t-.5)*width*.92),j=rnd(t*40)-.5;return [[p[0],p[1]+.03,p[2]],[p[0]+j*.01,p[1]-.05,p[2]+.012],[p[0]+j*.03,p[1]-.14,p[2]+.008]];}),.0105));
   if(ends==='pompom')for(const e of [-.3,.3]){const p=last(e*width);follow(pompom(g,extra,[p[0],p[1]-.055,p[2]+.02],.075));}
   if(ends==='tassel')for(const e of [-.38,0,.38]){const p=last(e*width);follow(tassel(g,thread,[p[0],p[1]-.02,p[2]],.12,.034));}
   if(ends==='heart'){const p=last(0),o=group(g,p[0],p[1]+.14,p[2]+.075);K.heart(o,thread,0,0,0,.062);follow(o);}
  }
  if(k.shape==='wrap'){end(-.035,low+.2,{lean:-.07,off:.035});end(.13,low,{lean:.04,off:.085});roll(main,{q:.262,rr:.092,y:1.84,tilt:-.03,lean:.022,turn:PI});roll(main,{q:.225,rr:.088,y:1.93,tilt:.0,lean:-.028,turn:PI,flat:.9});}
  if(k.shape==='drape'){
   const front=side=>spread(7,t=>{const y=mix(low+(side>0?0:.07),1.72,t),x=side*(.185-.015*t);return [[x,y,depth(x,y)+.045],[side,0,0]];}),o=over;
   const turn=side=>[[[side*(.19+o),1.845,.165+o],[side*.95,-.3,.12]],[[side*(.225+o),1.92,.02],[side*.8,-.6,-.05]],[[side*(.165+o),1.955,-.15-o],[side*.5,-.72,-.4]]];
   const q=strip(main,[...front(-1),...turn(-1),[[0,1.965,-.215-o],[0,-.78,-.6]],...turn(1).reverse(),...front(1).reverse()],{width:.235,thick:.032});finish(q.first,.235);finish(q.last,.235);
  }
  if(k.shape==='loop'){
   for(const side of sides)end(side*.055,low+(side>0?.07:0),{from:1.76,lean:side*.085,off:.05+.02*(side>0),width:.225});
   roll(main,{q:.25,rr:.1,y:1.88,tilt:-.035,turn:PI});
   const z=depth(0,1.73)+.095,o=knit(g,main,60,24,(u,v)=>{const e=u*TAU,x=(v-.5)*2,q=sqrt(Math.max(0,1-x*x*.86));return {p:[.17*x,1.735+.03*x*x+.088*q*cos(e),z-.06*x*x+.07*q*sin(e)],n:[0,cos(e),sin(e)],s:[u*12,v*10],k:.5*q};},{relief:st});o.name='lus';
  }
  if(k.shape==='snood'){roll(main,{q:.3,rr:.118,y:1.81,tilt:-.05,lean:.012,turn:PI,folds:.02,deep:.9});roll(main,{q:.255,rr:.112,y:1.925,tilt:-.012,lean:-.018,turn:PI,flat:.95,folds:.018,deep:.9});if(k.ends==='heart')K.heart(g,thread,.21,1.79,.425+over,.075).rotation.y=.5;if(k.ends==='pompom')for(const [x,y] of [[.1,1.62],[.2,1.56]]){cord(g,thread,[[.15,1.76,.36+over],[x+.02,1.7,.38+over],[x,y+.05,.36+over]],.012);pompom(g,extra,[x,y,.36+over],.075);}}
  if(k.shape==='shawl'){
   const reach=x=>.4+.32*clamp(cos(x))**2.2+.14*clamp(-cos(x))**1.6,at=(x,v,off=0)=>{const d=v*reach(x),f=1-Math.exp(-d*5.2),w=.19+over+.5*f+.12*d,z=.185+over+.2*f+.12*d,fold=.018*clamp(v*1.6)*sin(x*9+1);return [(w+fold+off)*sin(x),1.93-.05*f-d*(.35+.65*smooth(d*3.2)),(z+fold+off)*cos(x)];};
   hang(knit(g,main,240,40,(u,v)=>{const x=(u-.5)*TAU;return {p:at(x,v),n:[sin(x),.35,cos(x)],s:[(u-.5)*96,v*reach(x)/.036],k:.7*clamp(v*3)};},{relief:st}));
   roll(plain,{q:.2,rr:.062,y:1.93,relief:'rib',turn:PI,deep:.5});hang(cord(g,thread,spread(90,(_,i)=>at(i/90*TAU,1,.004)),.016,true));
   if(k.ends==='fringe')hang(bundle(g,thread,spread(84,(_,i)=>{const p=at(i/84*TAU,1),x=i/84*TAU;return [p,[p[0]+.012*sin(x),p[1]-.05,p[2]+.012*cos(x)],[p[0]+.014*sin(x),p[1]-.12,p[2]+.014*cos(x)]];}),.0105));
   if(k.ends==='pompom'||k.ends==='tassel')for(let i=0;i<22;i++){const p=at(i/22*TAU,1);p[1]-=.04;follow(k.ends==='pompom'?pompom(g,extra,p,.055):tassel(g,thread,p,.1,.03));}
   if(k.ends==='heart')K.heart(g,thread,0,1.74,.37+over,.07);
  }
  if(k.shape==='silk'){
   const base={cat:'neck',c:[a,b],pattern:k.pattern==='plain'?null:k.pattern},m=K.cloth(base,5,.5,{rough:.34}),n=K.cloth(base,1,1,{rough:.34});
   surface(g,m,90,16,(u,v)=>{const x=u*TAU,e=v*TAU,R=.178+over+.05*cos(e)+.007*sin(4*e+x*3);return [R*sin(x),1.905+.058*sin(e)-.02*cos(x),R*.95*cos(x)+.012];});
   const o=group(g,.12,1.875,.2+over);o.rotation.set(-.15,.45,-.12);oval(o,n,0,0,.035,.045,.052,.04);
   for(const side of sides){surface(o,n,26,16,(u,v)=>{const e=u*TAU,q=sin(PI*clamp(v*.9+.06))**.55;return [side*(.02+.19*v),.035*v+.085*q*sin(e)*(.5+.6*v),.032*q*cos(e)+.02+.012*sin(e*3)*v];});
    surface(o,n,14,20,(u,v)=>{const w=.05+.1*v;return [side*(.02+.09*v)+(u-.5)*w,-.02-(side>0?.26:.33)*v+.035*Math.abs(2*u-1)*v,.02+.05*sin(PI*v)+.014*cos(u*TAU*1.5)*v];},false);}
   s.ticks.push((t,fl,sw)=>{o.rotation.z=-.12+fl*.12+sw*.03;});
  }
  if(k.shape==='collar'){
   const Q=.29+over,ring=(u,v)=>{const x=.12+u*(TAU-.24),e=v*TAU,w=.092;return {at:[(Q+w*cos(e))*sin(x),1.85+w*sin(e)-.06*cos(x),(Q+w*cos(e))*.93*cos(x)],n:[cos(e)*sin(x),sin(e),cos(e)*cos(x)]};};
   surface(g,mat(tint(a,-.12),.95),80,16,(u,v)=>ring(u,v).at,false);fluffy(g,[a,tint(a,.16),k.pattern==='plain'?tint(a,-.07):b],ring,2600,.12,.35);
   const o=group(g,0,1.77,.385+over),m=mat(c,.42);if(k.ends==='pompom')for(const side of sides){cord(o,m,[[0,0,0],[side*.06,-.1,.01],[side*.075,-.22,.0]],.013);pompom(o,extra,[side*.075,-.28,.01],.08);}else if(k.ends==='heart')K.heart(o,m,0,-.01,.05,.075);if(k.ends!=='heart')K.bow(o,m,null,0,0,.03,1.05);
  }
  if(k.shape==='fox'){
   const white=yarn('#fff6ea'),snout=mat('#2c2430',.35);roll(main,{q:.262,rr:.105,y:1.87,tilt:-.035,turn:PI});
   const tail=end(-.13,Math.min(low+.12,1.22),{from:1.8,lean:-.05,off:.075,width:.25,ends:'none',thick:.06,taper:v=>.52+.62*sin(PI*clamp(v*.86+.08))**1.2-.75*clamp((v-.86)*7.1)**2*.95});tail.o.name='staart';
   const p=tail.last(0);const tip=group(g,p[0],p[1]+.02,p[2]+.02);follow(tip);tufts(tip,[c,tint(c,.2)],spread(260,(_,i)=>{const y=1-2*(i+.5)/260,q=sqrt(1-y*y),e=i*2.4;return {at:[.085*q*sin(e),.1*y,.05*q*cos(e)],n:[q*sin(e)*.6,y*.4-.7,q*cos(e)*.6]};}),.09,.012);
   const o=group(g,.12,1.8,.375+over);o.rotation.set(.12,.28,-.1);const blob=(m,x,y,z,w,h,d)=>{const q=group(o,x,y,z);knit(q,m,40,20,(u,v)=>{const e=u*TAU,t=v*PI;return {p:[w*sin(t)*sin(e),h*cos(t),d*sin(t)*cos(e)],n:[0,0,1],s:[u*22,v*h*3.1/.036]};});return q;};
   blob(plain,0,0,0,.165,.13,.095);blob(white,.075,-.05,.045,.075,.058,.055);blob(white,-.075,-.05,.045,.075,.058,.055);blob(plain,0,-.04,.07,.052,.05,.075);oval(o,snout,0,-.035,.15,.026,.021,.018);
   for(const side of sides){for(const e of spread(5,t=>t))oval(o,snout,side*(.045+.05*e),.022+.016*sin(PI*e),.092-.012*e,.0085);const q=ear(o,plain,yarn(b),{w:.07,h:.14,d:.03,shape:v=>(1-v)**.85});q.position.set(side*.1,.085,-.01);q.rotation.z=-side*.35;}
  }
 }

 function build(r,s,h,it){
  lite=K.seg(100)<100;spun=new Map();try{it.cat==='hat'?hat(r,s,h,it):scarf(r,s,it);}finally{spun=null;lite=false;}
 }
 return {build};
})();
