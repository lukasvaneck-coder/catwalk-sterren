/* POC 1: een eigen 3D-huis met woon- en slaapkamer. Wonen, inrichten en de boom versieren. */
Poc.klaar(()=>{
 const {$,hint}=Poc,B=Bouwdoos,T=B.T,{box,ball,cyl,M}=B,S=.25,X0=-5,X1=5,Z0=-3.5,Z1=3.5;
 const standaard=()=>({muur:0,vloer:0,kaal:false,hangers:[],items:[
  ['boom',-4.15,-2.6,0],['haard',-2.3,-3.1,0],['bank',-4.5,.1,1],['kleed',-2.5,-.7,0],['stoel',-.45,-.9,3],['tafel',-2.4,2.2,0],['kruk',-3.8,2.2,1],['kruk',-1.0,2.2,3],['tv',-.2,-3.15,0],
  ['bed',4.25,-2.35,0],['kast',2.1,-3.1,0],['lamp',3.2,-3.15,0],['mand',2.0,-.6,0],['kleed',3.1,1.1,0,'#8e6cc9'],['paard',4.4,.9,3],['trein',2.6,2.5,0],['plant',.6,3.1,0],['cadeaus',-2.95,-2.05,0]].map(([t,x,z,r,c],i)=>({i:i+1,t,x,z,r,c}))});
 let st=Poc.haal('1')||standaard();const bewaar=()=>Poc.bewaar('1',st);
 const muren=[['#e3c3b6','#d8b1a4'],['#a9c4b0','#99b6a1'],['#c5b3dc','#b6a2d0'],['#e9c9d4','#ddb7c5'],['#a9bfdc','#98b0d0'],['#efe0c4','#e3d1b0']],vloeren=['#b98058','#8c5a40','#d8b68e','#a88fb8','#c9cfd8'];

 // --- wereld ---
 const host=$('#scene'),re=new T.WebGLRenderer({antialias:true});re.setPixelRatio(Math.min(devicePixelRatio,1.75));re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;host.append(re.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#2d3a6b');sc.fog=new T.Fog('#2d3a6b',34,60);
 const cam=new T.OrthographicCamera(-6,6,6,-6,-30,100),RICHT=new T.Vector3(9,11,14);
 const hemi=new T.HemisphereLight('#fff0dc','#7a6a92',1.75),zon=new T.DirectionalLight('#ffe9cf',1.5);sc.add(hemi,zon,zon.target);zon.position.set(5,12,8);zon.castShadow=true;zon.shadow.mapSize.set(2048,2048);Object.assign(zon.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});zon.shadow.bias=-.0006;zon.shadow.normalBias=.03;
 const punt=(c,i,d,x,y,z)=>{const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z);sc.add(l);return l;};
 const lVuur=punt('#ff9240',0,8,0,1,0),lBoom=punt('#ffd27a',0,7,0,1.6,0),lLamp=punt('#ffc070',0,6,0,1.7,0);

 const buiten=new T.Group(),huis=new T.Group(),gevel=new T.Group(),dak=new T.Group(),meubels=new T.Group();sc.add(buiten,huis,gevel,dak,meubels);
 const sneeuw=B.mat('#a9bdf2',{r:1}),dakwit=B.mat('#c6d4fb',{r:1});
 (()=>{const g=buiten,v=new T.Mesh(new T.CircleGeometry(40,48),sneeuw);v.rotation.x=-Math.PI/2;v.position.y=-.2;v.receiveShadow=true;g.add(v);
  const boompje=(x,z,s)=>{const b=new T.Group();b.position.set(x,-.2,z);b.scale.setScalar(s);g.add(b);cyl(b,'#7a5138',0,.25,0,.12,.5);for(let i=0;i<3;i++){B.kegel(b,'#2f6468',0,.95+i*.62,0,.95-i*.24,1.15,12);const k=B.kegel(b,sneeuw,0,1.17+i*.62,0,.68-i*.18,.75,12);k.castShadow=false;}};
  [[-7.6,-5.5,1.5],[-9,-2,1.2],[-7.4,1.6,1],[-4,-7,1.6],[0,-6.6,1.2],[3.8,-7.2,1.5],[7.6,-6,1.1],[-8.8,5,1.3],[8.2,-2.6,.9],[-5.8,7.6,.9]].forEach(p=>boompje(...p));
  for(let i=0;i<7;i++){const t=box(g,'#b9b3c9',-1.9+Math.sin(i*1.3)*.2,-.17,4.3+i*.72,1,.08,.5,.03);t.rotation.y=i*.6;}
  for(const x of [-6.2,-4.6,-3.2,-.6,1,2.6,4.2,5.8]){box(g,'#fff3df',x,.1,6.6,.14,.75,.14);if(x!==-3.2&&x<5.8)box(g,'#fff3df',x+.8,.2,6.6,1.55,.1,.07);ball(g,sneeuw,x,.5,6.6,.12,.6);}
  B.snoer(g,Array.from({length:25},(_,i)=>[-6.2+i*.125,.5-.12*Math.abs(Math.sin(i*Math.PI/12)),6.6]),14);B.snoer(g,Array.from({length:33},(_,i)=>[-.6+i*.2,.5-.12*Math.abs(Math.sin(i*Math.PI/8)),6.6]),26);
  const p=B.maak('sneeuwpop');p.position.set(2.2,-.2,5.2);p.rotation.y=.35;g.add(p);p.userData.pop=true;
  box(g,'#a8704a',-3.4,.25,5.9,.1,.9,.1);const br=box(g,'#c2304a',-3.4,.8,5.9,.42,.32,.6,.1);br.userData.brief=true;ball(g,sneeuw,-3.4,.97,5.9,.24,.4,1.3);
  for(let i=0;i<10;i++)ball(g,sneeuw,-9+i*2.1,-.25,7.8+Math.sin(i*2)*.8,.7+.3*(i%3),.4);})();

 const mWand=B.mat('#e3c3b6',{r:.95}).clone(),mLambr=mWand.clone(),mVloer=B.mat('#b98058',{r:.7}).clone(),mNaad=mVloer.clone();
 let vloerMesh;
 (()=>{const g=huis;box(g,'#8d6552',0,-.13,0,10.5,.24,7.5,.05);vloerMesh=box(g,mVloer,0,-.02,0,10,.06,7,.01);
  for(let i=0;i<14;i++)box(g,mNaad,0,.0125,-3.25+i*.5,10,.004,.02,.001).castShadow=false;
  box(g,mWand,0,1.35,Z0-.1,10.3,2.75,.2,.03);box(g,mWand,X0-.1,1.35,0,.2,2.75,7.2,.03);
  box(g,'#fff3df',0,.12,Z0+.03,10,.2,.06,.01);box(g,'#fff3df',X0+.03,.12,0,.06,.2,7,.01);
  for(let i=0;i<20;i++)box(g,mLambr,-4.75+i*.5,1.4,Z0+.005,.2,2.5,.015,.003).castShadow=false;
  for(let i=0;i<14;i++)box(g,mLambr,X0+.005,1.4,-3.25+i*.5,.015,2.5,.2,.003).castShadow=false;
  box(g,'#fff3df',0,2.75,Z0-.1,10.5,.1,.3,.03);box(g,'#fff3df',X0-.1,2.75,0,.3,.1,7.4,.03);
  B.raam(g,-.6,1.7,Z0+.04,1.25,1.25);B.raam(g,3.35,1.75,Z0+.04,1.35,1.25);
  const zij=new T.Group();zij.rotation.y=Math.PI/2;zij.position.set(X0+.04,0,0);g.add(zij);B.raam(zij,-.1,1.7,0,1.6,1.3);B.slinger(zij,-3.2,3.2,2.62,.1,5);B.krans(zij,-2.1,1.75,.08,.3);B.krans(zij,2.1,1.75,.08,.3);
  B.slinger(g,-4.8,1,2.62,Z0+.12,5);B.slinger(g,1.4,4.8,2.62,Z0+.12,3);
  box(g,mWand,1.2,.5,-2.3,.16,1,2.4,.04);box(g,'#fff3df',1.2,1.02,-2.3,.26,.08,2.46,.03);for(const z of [-3.3,-1.15])box(g,'#fff3df',1.2,1.35,z,.18,2.7,.18,.04);box(g,'#fff3df',1.2,2.7,-2.22,.2,.14,2.4,.04);
  const b=new T.Group();b.position.set(1.2,0,-2.22);b.rotation.y=Math.PI/2;g.add(b);B.slinger(b,-1,1,2.6,.12,2);
  for(const [i,z] of [[0,-2.9],[1,-2.3],[2,-1.7]]){const k=[.24,.32,.2][i];cyl(g,'#fff3df',1.2,1.06+k/2,z,.06,k);ball(g,B.gloei('#ffcf66',2),1.2,1.11+k,z,.035,1.7);}
 })();
 (()=>{const g=gevel,w='#d98f7d';for(const [x,b] of [[-4.55,1.1],[-1.05,.75],[3.85,2.5]])box(g,w,x,1.35,Z1+.1,b,2.75,.2,.03);
  box(g,w,-2.7,2.45,Z1+.1,2.6,.55,.2,.03);box(g,w,-3.55,1.2,Z1+.1,1,2.4,.2,.03);box(g,w,1,2.45,Z1+.1,3.4,.55,.2,.03);box(g,w,1,.4,Z1+.1,3.4,.85,.2,.03);
  box(g,w,X1+.1,1.35,0,.2,2.75,7.3,.03);
  const d=new T.Group();d.position.set(-2.2,0,Z1+.12);g.add(d);d.userData.deur=true;box(d,'#fff3df',0,1.08,0,1.4,2.2,.16);box(d,'#3f7d5a',0,1.02,.08,1.12,2,.12);for(const x of [-.25,.25])box(d,'#4f9169',x,.5,.15,.4,.65,.04);ball(d,'#e9b949',.42,.98,.2,.06);B.krans(d,0,1.45,.22,.32);box(d,'#fff',0,-.05,.5,1.6,.14,.8);
  const gl=B.gloei('#ffd58a',1.1);const rm=(p,x,y,z,b,h)=>{box(p,'#fff3df',x,y,z,b+.2,h+.2,.14);box(p,gl,x,y,z+.05,b,h,.08,.01);box(p,'#fff3df',x,y,z+.1,.06,h,.04,.01);box(p,'#fff3df',x,y,z+.1,b,.06,.04,.01);box(p,sneeuw,x,y-h/2-.1,z+.12,b+.3,.12,.3,.05);};
  rm(g,.2,1.5,Z1+.1,1.2,1.2);rm(g,1.9,1.5,Z1+.1,1.2,1.2);const z=new T.Group();z.position.set(X1+.12,0,0);z.rotation.y=Math.PI/2;g.add(z);rm(z,-1.7,1.5,0,1.3,1.2);rm(z,1.7,1.5,0,1.3,1.2);B.slinger(z,-3.4,3.4,2.62,.12,5);B.slinger(g,-4.9,4.9,2.66,Z1+.24,7);
  const D=dak;const vorm=(b,h,o)=>{const s=new T.Shape();s.moveTo(-b,0);s.lineTo(b,0);s.lineTo(0,h);s.closePath();return new T.ExtrudeGeometry(s,{depth:o,bevelEnabled:false});};
  const tri=new T.Mesh(vorm(3.7,2.5,10.4),B.mat(w));tri.rotation.y=Math.PI/2;tri.position.set(-5.2,2.78,0);tri.castShadow=true;D.add(tri);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(0,4.05,s*1.98);p.rotation.x=s*Math.atan2(2.5,3.7);D.add(p);box(p,'#9d4a55',0,0,0,11.2,.16,4.9,.05);box(p,dakwit,0,.14,-s*.15,11.1,.2,4.5,.09);for(let i=0;i<12;i++)ball(p,dakwit,-5.2+i*.95,.08,s*2.15,.34+.12*(i%3),.42,.9);}
  box(D,'#b86a5a',-2.3,5,-1.9,.9,2.2,.9);box(D,sneeuw,-2.3,6.15,-1.9,1.1,.22,1.1,.09);
  const oog=ringraam();function ringraam(){const g2=new T.Group();g2.position.set(5.26,3.7,0);g2.rotation.y=Math.PI/2;D.add(g2);const r=cyl(g2,'#fff3df',0,0,0,.5,.1);r.rotation.x=Math.PI/2;const q=cyl(g2,gl,0,0,.05,.38,.06);q.rotation.x=Math.PI/2;return g2;}
  B.snoer(D,Array.from({length:40},(_,i)=>[-5.5+i*.282,2.62-.1*Math.abs(Math.sin(i*.55)),4.15]),40,{r:.07});
  const op2=(x,t)=>[x,5.35-t*2.75+.12,.25+t*3.75];B.snoer(D,Array.from({length:49},(_,i)=>{const f=i/48,k=(f*8)%2,t=k<1?k:2-k;return op2(-5+f*10,.12+t*.72);}),64,{r:.075});
  B.ster(D,B.gloei('#ffd766',1),5.3,5.75,0,.42).rotation.y=.6;
  B.snoer(D,[[5.45,2.66,3.9],[5.5,5.3,0],[5.45,2.66,-3.9]].flatMap((p,i,a)=>i<2?[0,1,2,3,4].map(k=>p.map((v,q)=>v+(a[i+1][q]-v)*k/5)):[p]),26,{r:.07});
 })();
 vloerMesh.removeFromParent();[...B.snoeren].forEach(s=>B.bundel(s.groep));const pop=buiten.children.find(o=>o.userData.pop),brief=buiten.children.find(o=>o.userData.brief),losse=B.snoeren.map(s=>s.groep);
 B.bundel(buiten,[pop,brief,...losse]);B.bundel(huis,losse);B.bundel(gevel,losse);B.bundel(dak,losse);huis.add(vloerMesh);
 const rook=[];for(let i=0;i<5;i++){const r=ball(sc,new T.MeshStandardMaterial({color:'#dfe4f5',transparent:true,opacity:.5,depthWrite:false}),-2.3,6,-1.9,.2);r.castShadow=false;rook.push(r);}

 // --- meubels ---
 const kaart=new Map();
 const maten=o=>{const q=M[o.t];return o.r%2?{b:q.d,d:q.b}:{b:q.b,d:q.d};};
 function plaats(o){let g=kaart.get(o.i);if(g)B.ruimOp(g);g=B.maak(o.t,o.c);g.userData.o=o;g.position.set(o.x,.012,o.z);g.rotation.y=o.r*Math.PI/2;meubels.add(g);kaart.set(o.i,g);
  if(o.t==='boom')versierBoom(g);staat(o);return g;}
 function staat(o){const u=kaart.get(o.i).userData;if(u.boom)u.boom.snoer.aan=!o.uit;if(u.vuur)u.vuur.visible=!o.uit;if(u.kap)u.kap.emissiveIntensity=o.uit?0:.9;}
 function versierBoom(g){const b=g.userData.boom;b.versier.visible=!st.kaal;b.hang?.removeFromParent();b.hang=new T.Group();g.add(b.hang);st.hangers.forEach((h,i)=>{const n=hanger(h);n.userData.h=i;b.hang.add(n);});}
 function hanger(h){const g=new T.Group(),[x,y,z]=h.p,c=h.c,m=B.mat(c,{r:.25,m:.2});g.position.set(x,y,z);g.rotation.y=Math.atan2(x,z);
  if(h.v==='bal')ball(g,m,0,-.03,.03,.11);else if(h.v==='ster')B.ster(g,m,0,0,.05,.13);else if(h.v==='strik')B.strik(g,c,0,.03,.06,1.5);else if(h.v==='hart'){for(const d of [-1,1])ball(g,m,d*.05,.03,.05,.07);const k=B.kegel(g,m,0,-.06,.05,.105,.15);k.rotation.x=Math.PI;}else{const s=cyl(g,'#fff',0,-.03,.05,.025,.22);for(let i=0;i<4;i++)cyl(g,c,0,-.11+i*.055,.05,.028,.025);const r=B.ring(g,c,.045,.08,.05,.045,.024);r.scale.z=1;}return g;}
 const kist=o=>{const m=maten(o);return{x0:o.x-m.b/2,x1:o.x+m.b/2,z0:o.z-m.d/2,z1:o.z+m.d/2};};
 const raakt=(a,b,q=.02)=>a.x0<b.x1-q&&a.x1>b.x0+q&&a.z0<b.z1-q&&a.z1>b.z0+q;
 const muurtje={x0:1.1,x1:1.3,z0:-3.5,z1:-1.05};
 function past(o){const k=kist(o);if(k.x0<X0-.01||k.x1>X1+.01||k.z0<Z0-.01||k.z1>Z1+.01)return false;if(raakt(k,muurtje))return false;return !!M[o.t].plat||!st.items.some(p=>p.i!==o.i&&!M[p.t].plat&&raakt(k,kist(p)));}
 function kleuren(){mWand.color.set(muren[st.muur][0]);mLambr.color.set(muren[st.muur][1]);mVloer.color.set(vloeren[st.vloer]);mNaad.color.set(vloeren[st.vloer]).multiplyScalar(.78);}
 function alles(){[...kaart.values()].forEach(B.ruimOp);kaart.clear();st.items.forEach(plaats);kleuren();lichten();}
 function lichten(){const zoek=(t,l,i,y,d)=>{const o=st.items.find(o=>o.t===t&&!o.uit);l.intensity=o?i:0;if(o){l.position.set(o.x+(d?Math.sin(o.r*Math.PI/2)*d:0),y,o.z+(d?Math.cos(o.r*Math.PI/2)*d:0));}l.userData.i=l.intensity;};zoek('haard',lVuur,14,.8,.9);zoek('boom',lBoom,7,1.7);zoek('lamp',lLamp,7,1.6);}

 // --- bewoners ---
 const spelers=Poc.spelers(),wezens=[];let actief=0;
 spelers.forEach((p,i)=>{const a=Avatar3D.create(),h=new T.Group();sc.add(h);h.add(a.root);wezens.push({p,a,h,x:-2+i*.9,z:.9+i*.3,pad:[],doel:null,zit:null,wacht:3+i*4,kl:i});});
 const beest=B.dier(ITEM_BY_ID[spelers[0].outfit.pet]||ITEM_BY_ID.pt_poes_oranje);beest.scale.setScalar(.85);sc.add(beest);const bs={x:2,z:.3,blij:0};
 const loopbaar=(x,z)=>x>X0+.3&&x<X1-.2&&z>Z0+.3&&z<Z1-.15&&!(x>.85&&x<1.55&&z<-.85)&&!st.items.some(o=>{if(M[o.t].plat)return false;const k=kist(o),m=.17;return x>k.x0-m&&x<k.x1+m&&z>k.z0-m&&z<k.z1+m;});
 function zoekpad(w,klopt){const c=[Math.round(w.x/S),Math.round(w.z/S)],K=(a,b)=>a+','+b,q=[c],van=new Map([[K(...c),null]]);
  for(let n=0;n<q.length;n++){const [a,b]=q[n];if(klopt(a*S,b*S)){const r=[];let k=q[n];while(k&&van.get(K(...k))){r.unshift({x:k[0]*S,z:k[1]*S});k=van.get(K(...k));}return r;}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const e=[a+dx,b+dz],k=K(...e);if(van.has(k)||!loopbaar(e[0]*S,e[1]*S)||(dx&&dz&&(!loopbaar((a+dx)*S,b*S)||!loopbaar(a*S,(b+dz)*S))))continue;van.set(k,q[n]);q.push(e);}}return null;}
 function sta(w){if(w.zit){w.x=w.zit.tx;w.z=w.zit.tz;w.zit=null;w.a.reset();}}
 function loop(w,x,z){sta(w);if(!loopbaar(x,z))return false;const p=zoekpad(w,(a,b)=>Math.hypot(a-x,b-z)<S*.75);if(!p)return false;w.pad=p;w.doel=null;return true;}
 function naar(w,o){sta(w);const k=kist(o);const p=zoekpad(w,(x,z)=>x>k.x0-.42&&x<k.x1+.42&&z>k.z0-.42&&z<k.z1+.42);if(!p)return false;w.pad=p;w.doel=o;if(!p.length)aangekomen(w);return true;}
 function op(x,y,z){const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];}
 const verrassing=['een gouden kerstbal','een knuffelbeertje','warme wanten','een zak pepernoten','een glitterster','een puzzel met sneeuwvlokken'];
 function aangekomen(w){const o=w.doel;w.doel=null;if(!o||!kaart.has(o.i))return;const u=kaart.get(o.i).userData,ik=wezens[actief]===w,doe=M[o.t].doe;w.kijk=Math.atan2(o.x-w.x,o.z-w.z);
  const zeg=t=>ik&&hint(t),klein=n=>ik&&Poc.feest(...op(o.x,1.2,o.z),n);
  if(['boom','haard','lamp'].includes(doe)){if(!ik)return;o.uit=!o.uit;staat(o);lichten();bewaar();Sound.play(o.uit?'klik':'ding');zeg({boom:['De lampjes branden!','De lampjes zijn uit.'],haard:['Lekker warm bij het vuur.','Het vuur is uit.'],lamp:['Lamp aan.','Lamp uit.']}[doe][+!!o.uit]);}
  else if(doe==='zit'){const vrij=M[o.t].zit.findIndex((_,i)=>!wezens.some(v=>v!==w&&v.zit?.o===o&&v.zit.n===i));if(vrij<0)return;const [zx,zy,zz]=M[o.t].zit[vrij],a=o.r*Math.PI/2;w.zit={o,n:vrij,tx:w.x,tz:w.z,x:o.x+Math.cos(a)*zx+Math.sin(a)*zz,z:o.z-Math.sin(a)*zx+Math.cos(a)*zz,y:zy-.02,r:a};zeg('Even lekker zitten. Tik op de vloer om op te staan.');}
  else if(doe==='hobbel'){if(wezens.some(v=>v!==w&&v.zit?.o===o))return;w.zit={o,n:0,tx:w.x,tz:w.z,x:o.x,z:o.z,y:.73,r:o.r*Math.PI/2,hob:true};zeg('Hup paardje, hup!');}
  else if(doe==='slaap'){if(wezens.some(v=>v!==w&&v.zit?.o===o))return;w.zit={o,n:0,tx:w.x,tz:w.z,x:o.x,z:o.z,r:o.r*Math.PI/2,lig:true};zeg('Slaap lekker! Tik op de vloer om wakker te worden.');}
  else if(!ik)return;
  else if(doe==='kleed'){Poc.kerstkleding(w.p,++w.kl);Sound.play('tada');klein(24);zeg('Een andere kerstoutfit! Tik nog eens voor de volgende.');knoppen();}
  else if(doe==='muziek'){Poc.speel(!Poc.speelt());zeg(Poc.speelt()?'🎵 Jingle Bells! Iedereen danst.':'De muziek is uit.');}
  else if(doe==='eten'){w.werk=1.6;Sound.play('pop');zeg('Mmm, kerstkoekjes en warme chocolademelk!');}
  else if(doe==='dier'){bs.blij=2.5;bs.x=w.x+.5;bs.z=w.z+.3;Sound.play('ster');zeg('Kom maar, lief beestje!');}
  else if(doe==='pakje'){w.werk=1;Sound.play('tada');klein(50);zeg('In het cadeautje zit '+verrassing[Math.random()*verrassing.length|0]+'!');}
  else if(doe==='trein'){o.uit=!o.uit;Sound.play('klik');zeg(o.uit?'De trein staat stil.':'Tjoeke tjoeke tjoek!');bewaar();}
  else if(doe==='pop'){Sound.play('pop');zeg('De sneeuwpop blijft binnen gelukkig heel.');}}

 // --- standen en camera ---
 let stand='buiten',gekozen=null,overzicht=false,pan={x:0,z:0},gereed='bal',hkleur='#c2304a',open=0;
 const cp=new T.Vector3(0,1,2),cd=new T.Vector3();let half=9;
 function camera(dt,direct){const as=innerWidth/innerHeight,staand=as<.85;let h,w=wezens[actief];
  if(stand==='buiten'){cd.set(0,1.9,.9);h=Math.max(6.6,7.3/as);}
  else if(stand==='boom'){const o=st.items.find(o=>o.t==='boom');cd.set((o?.x||0)+.2,1.3,(o?.z||0)+.2);h=Math.max(2.45,1.35/as);if(!staand&&innerHeight<480)h=2;}
  else if(!overzicht&&staand){cd.set(w.x*.9,.7,w.z*.9);h=3.5/as;if(stand==='inrichten')cd.set(pan.x,.5,pan.z);}
  else{cd.set(0,.8,0);h=Math.max(5,6.5/as);}
  // ruimte voor de knoppen onderin
  const onder=stand==='boom'||stand==='inrichten'?.16:.05;const k=direct?1:1-Math.pow(.002,dt);half+=(h-half)*k;cp.lerp(cd,k);
  cam.position.copy(cp).add(RICHT);cam.lookAt(cp);Object.assign(cam,{left:-half*as,right:half*as,top:half*(1-onder*1.2),bottom:-half*(1+onder*1.2)});cam.updateProjectionMatrix();}
 function maat(){re.setSize(innerWidth,innerHeight,false);camera(0,true);}addEventListener('resize',maat);

 const ray=new T.Raycaster(),vlak=new T.Plane(new T.Vector3(0,1,0),0);
 const richt=e=>ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
 const vloerpunt=()=>ray.ray.intersectPlane(vlak,new T.Vector3());
 const omhoog=(n,k)=>{while(n&&n.userData[k]===undefined)n=n.parent;return n;};
 function meubelbij(){for(const h of ray.intersectObjects([meubels,huis],true)){const g=omhoog(h.object,'o');if(g)return g;if(h.object!==vloerMesh)continue;return null;}return null;}
 const gloed=new T.Mesh(new T.RingGeometry(.2,.27,32),new T.MeshBasicMaterial({color:'#ffe29b',transparent:true,depthWrite:false}));gloed.rotation.x=-Math.PI/2;gloed.visible=false;sc.add(gloed);
 const kader=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#8fe0a0',transparent:true,opacity:.55,depthWrite:false}));kader.rotation.x=-Math.PI/2;kader.visible=false;sc.add(kader);
 function kies(o){gekozen=o;kader.visible=!!o;if(o){const m=maten(o);kader.scale.set(m.b,m.d,1);kader.position.set(o.x,.05,o.z);kader.material.color.set(past(o)?'#8fe0a0':'#ff6b6b');}}
 let sleep=null,start=null;
 host.addEventListener('pointerdown',e=>{if(start)return;start={x:e.clientX,y:e.clientY,id:e.pointerId,px:pan.x,pz:pan.z};richt(e);
  if(stand==='inrichten'){const g=meubelbij();if(g){const o=g.userData.o,p=vloerpunt();kies(o);sleep={o,dx:o.x-p.x,dz:o.z-p.z,ox:o.x,oz:o.z};inrichtknoppen();}else{start.v=vloerpunt();}
   try{host.setPointerCapture(e.pointerId);}catch(x){/* pointer al weg */}}});
 host.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)start.ver=true;if(!start.ver||stand!=='inrichten')return;richt(e);const p=vloerpunt();
  if(sleep){const o=sleep.o,m=maten(o),c=(v,a,b)=>Math.min(b,Math.max(a,v));o.x=c(Math.round((p.x+sleep.dx)/.1)*.1,X0+m.b/2,X1-m.b/2);o.z=c(Math.round((p.z+sleep.dz)/.1)*.1,Z0+m.d/2,Z1-m.d/2);const g=kaart.get(o.i);g.position.set(o.x,.14,o.z);kies(o);}
  else{const s=2*half/innerHeight;pan.x=Math.max(-4,Math.min(4,start.px-((e.clientX-start.x)*.84+(e.clientY-start.y)*.54*1.8)*s*.9));pan.z=Math.max(-3,Math.min(3,start.pz-(-(e.clientX-start.x)*.54+(e.clientY-start.y)*.84*1.8)*s*.9));}});
 const los=e=>{if(!start||e.pointerId!==start.id)return;const tik=!start.ver&&e.type==='pointerup';start=null;
  if(sleep){const {o,ox,oz}=sleep;sleep=null;if(!past(o)){o.x=ox;o.z=oz;Sound.play('fout');hint('Daar staat al iets. Probeer een ander plekje.');}else if(!tik)Sound.play('klik');kaart.get(o.i).position.set(o.x,.012,o.z);kies(o);lichten();bewaar();return;}
  if(!tik)return;richt(e);
  if(stand==='buiten'){const h=ray.intersectObjects([gevel,dak,buiten,huis],true)[0];if(h){if(omhoog(h.object,'pop')){Sound.play('pop');Poc.feest(e.clientX,e.clientY,20,['#fff','#cfe0ff']);return hint('Hoi! De sneeuwpop zwaait naar je.');}if(omhoog(h.object,'brief')){Sound.play('ding');return hint('📬 Een kerstkaart: "Fijne kerst in jullie nieuwe huis!"');}}return zet('wonen');}
  if(stand==='inrichten'){kies(null);return inrichtknoppen();}
  if(stand==='boom'){const g=[...kaart.values()].find(g=>g.userData.boom);if(!g)return;const h=ray.intersectObject(g,true)[0];if(!h)return;const n=omhoog(h.object,'h');if(n){st.hangers.splice(n.userData.h,1);Sound.play('klik');}else{const p=g.worldToLocal(h.point.clone());if(p.y<.55)return hint('Tik iets hoger, op de takken.');st.hangers.push({v:gereed,c:hkleur,p:p.toArray().map(v=>+v.toFixed(3))});Sound.play('ster');if(st.hangers.length%10===0){Poc.feest(e.clientX,e.clientY,40);hint('Wat een prachtige boom!');}}versierBoom(g);bewaar();return;}
  const w=wezens[actief];for(const [i,v] of wezens.entries())if(i!==actief&&ray.intersectObject(v.h,true).length){Sound.play('ster');Poc.feest(e.clientX,e.clientY,14,['#ff8fab','#ffd1dc']);v.dans=2;return hint('Een dikke knuffel voor '+v.p.name+'!');}
  if(ray.intersectObject(beest,true).length){bs.blij=2.5;Sound.play('ster');Poc.feest(e.clientX,e.clientY,10,['#ff8fab']);return;}
  const g=meubelbij();if(g&&M[g.userData.o.t].doe){if(naar(w,g.userData.o)){gloed.position.set(g.userData.o.x,.06,g.userData.o.z);gloed.visible=true;}else hint('Daar kun je niet bij. Maak wat ruimte met Inrichten.');return;}
  const p=vloerpunt();if(p&&loop(w,Math.round(p.x/S)*S,Math.round(p.z/S)*S)){gloed.position.set(p.x,.06,p.z);gloed.visible=true;}};
 host.addEventListener('pointerup',los);host.addEventListener('pointercancel',los);

 // --- knoppen ---
 const naam=spelers.map(p=>p.name).join(' & ');$('#titel').textContent='Huis van '+naam;
 const knop=(t,f,k='')=>{const b=document.createElement('button');b.type='button';b.className='kn '+k;b.innerHTML=t;b.onclick=f;return b;};
 function knoppen(){const b=$('#balk');b.replaceChildren();const w=$('#wie');w.replaceChildren();
  if(stand==='wonen')spelers.forEach((p,i)=>{const k=knop(Poc.gezicht(p),()=>{actief=i;Sound.play('klik');knoppen();hint('Je speelt nu met '+p.name+'.');},'gezicht');k.setAttribute('aria-label','Speel met '+p.name);k.setAttribute('aria-pressed',i===actief);w.append(k);});
  if(stand==='buiten')b.append(knop('🚪 Naar binnen',()=>zet('wonen'),'aan'));
  else for(const [id,t] of [['wonen','<i>🏠</i> Wonen'],['inrichten','<i>🛋️</i> Inrichten'],['boom','<i>🎄</i> Versieren'],['buiten','<i>❄️</i> Buiten']])b.append(knop(t,()=>zet(id),stand===id?'aan':''));}
 let plaat=null,tab='meubels';
 function inrichtknoppen(){const l=$('#lade');l.hidden=false;l.replaceChildren();const rij=document.createElement('div');rij.className='rij';
  if(gekozen){const o=gekozen,h=document.createElement('h2');h.textContent=M[o.t].n+' · sleep om te verplaatsen';l.append(h,rij);
   rij.append(knop('🔄 Draai',()=>{const r=o.r;o.r=(o.r+1)%4;const m=maten(o);o.x=Math.min(X1-m.b/2,Math.max(X0+m.b/2,o.x));o.z=Math.min(Z1-m.d/2,Math.max(Z0+m.d/2,o.z));if(!past(o)){o.r=r;Sound.play('fout');hint('Hier is geen ruimte om te draaien.');}else Sound.play('klik');plaats(o);kies(o);lichten();bewaar();}));
   if(M[o.t].kleur)for(const c of ['#c2304a','#3f7d5a','#8e6cc9','#e6b7c6','#5f93c9','#e9b949','#fff3df']){const s=document.createElement('button');s.className='staal'+((o.c||M[o.t].kleur)===c?' aan':'');s.style.background=c;s.setAttribute('aria-label','Kleur '+c);s.onclick=()=>{o.c=c;plaats(o);bewaar();Sound.play('pop');inrichtknoppen();};rij.append(s);}
   rij.append(knop('🗑️ Weg',()=>{wezens.forEach(w=>w.zit?.o===o&&sta(w));B.ruimOp(kaart.get(o.i));kaart.delete(o.i);st.items=st.items.filter(p=>p!==o);kies(null);lichten();bewaar();inrichtknoppen();}),knop('✓ Klaar',()=>{kies(null);inrichtknoppen();},'aan'));return;}
  const kop=document.createElement('div');kop.className='rij';for(const [id,t] of [['meubels','🛋️ Meubels'],['muur','🎨 Muur en vloer']])kop.append(knop(t,()=>{tab=id;inrichtknoppen();},tab===id?'aan':''));kop.append(knop('↺ Opnieuw',()=>{if(!confirm('Wil je het huis weer inrichten zoals in het begin?'))return;wezens.forEach(sta);st=standaard();alles();bewaar();}));l.append(kop,rij);
  if(tab==='meubels'){plaat=plaat||B.plaatjes(Object.keys(M));for(const id of Object.keys(M)){const b=document.createElement('button');b.type='button';b.className='tegel';b.innerHTML=`<img alt="" src="${plaat[id]}">${M[id].n}`;b.onclick=()=>erbij(id);rij.append(b);}}
  else{muren.forEach((c,i)=>{const s=document.createElement('button');s.className='staal'+(st.muur===i?' aan':'');s.style.background=c[0];s.setAttribute('aria-label','Muurkleur '+(i+1));s.onclick=()=>{st.muur=i;kleuren();bewaar();Sound.play('pop');inrichtknoppen();};rij.append(s);});const t=document.createElement('b');t.textContent='Vloer';t.style.cssText='align-self:center;margin:0 4px';rij.append(t);vloeren.forEach((c,i)=>{const s=document.createElement('button');s.className='staal'+(st.vloer===i?' aan':'');s.style.background=c;s.setAttribute('aria-label','Vloerkleur '+(i+1));s.onclick=()=>{st.vloer=i;kleuren();bewaar();Sound.play('pop');inrichtknoppen();};rij.append(s);});}}
 function erbij(t){if(t==='boom'&&st.items.some(o=>o.t==='boom'))return hint('Je hebt al een kerstboom. Sleep hem naar een nieuw plekje.');
  const o={i:Math.max(0,...st.items.map(o=>o.i))+1,t,x:0,z:0,r:0},m=maten(o);let best=null;for(let x=X0+m.b/2;x<=X1-m.b/2;x+=.25)for(let z=Z0+m.d/2;z<=Z1-m.d/2;z+=.25){o.x=x;o.z=z;const d=Math.hypot(x-pan.x,z-pan.z);if((!best||d<best.d)&&past(o))best={x,z,d};}
  if(!best){Sound.play('fout');return hint('Er is geen plek meer. Haal eerst iets weg.');}o.x=best.x;o.z=best.z;st.items.push(o);plaats(o);kies(o);lichten();bewaar();Sound.play('pop');inrichtknoppen();}
 function boomknoppen(){const l=$('#lade');l.hidden=false;l.replaceChildren();const a=document.createElement('div');a.className='rij';for(const [v,t] of [['bal','🔴 Bal'],['ster','⭐ Ster'],['strik','🎀 Strik'],['hart','❤️ Hart'],['stok','🍬 Zuurstok']])a.append(knop(t,()=>{gereed=v;Sound.play('klik');boomknoppen();},gereed===v?'aan':''));
  const c=document.createElement('div');c.className='rij';for(const k of ['#c2304a','#e9b949','#8e6cc9','#5f93c9','#4d9d6b','#ff8fab','#f4f2fb']){const s=document.createElement('button');s.className='staal'+(hkleur===k?' aan':'');s.style.background=k;s.setAttribute('aria-label','Kleur '+k);s.onclick=()=>{hkleur=k;Sound.play('klik');boomknoppen();};c.append(s);}
  c.append(knop('🧹 Lege boom',()=>{st.hangers=[];st.kaal=true;alles();bewaar();}));l.append(a,c);}
 function zet(s){const was=stand;if(s==='boom'&&!st.items.some(o=>o.t==='boom'))return hint('Zet eerst een kerstboom neer bij Inrichten.');stand=s;kies(null);$('#lade').hidden=true;$('#zoom').hidden=s==='buiten'||s==='boom';
  if(was==='buiten'&&s!=='buiten')Sound.play('ding');if(s!=='wonen')wezens.forEach(w=>{w.pad=[];w.doel=null;if(s==='inrichten')sta(w);});
  if(s==='wonen'){if(was==='inrichten')wezens.forEach(w=>{if(!loopbaar(w.x,w.z)){let b=null;for(let x=X0;x<=X1;x+=S)for(let z=Z0;z<=Z1;z+=S)if(loopbaar(x,z)){const d=Math.hypot(x-w.x,z-w.z);if(!b||d<b.d)b={x,z,d};}if(b){w.x=b.x;w.z=b.z;}}});hint('Tik op de vloer om te lopen, of op een meubel om het te gebruiken.');}
  if(s==='inrichten'){pan={x:Math.max(-4,Math.min(4,wezens[actief].x)),z:0};inrichtknoppen();hint('Sleep een meubel naar een nieuw plekje. Tik erop om te draaien of te kleuren.');}
  if(s==='boom'){boomknoppen();hint('Tik op de boom om iets op te hangen. Tik op een versiering om hem weg te halen.');}
  if(s==='buiten')hint('Welkom thuis! Tik op het huis om naar binnen te gaan.');knoppen();}
 $('#zoom').onclick=()=>{overzicht=!overzicht;$('#zoom').textContent=overzicht?'🔎':'🔍';$('#zoom').setAttribute('aria-label',overzicht?'Volg mijn poppetje':'Hele huis bekijken');};Poc.geluidknop($('#geluid'));

 // --- lus ---
 let last=performance.now();
 function tick(now){requestAnimationFrame(tick);if(document.hidden){last=now;return;}const dt=Math.min(.05,(now-last)/1000);last=now;
  const wil=stand==='buiten'?0:1;open+=(wil-open)*(Poc.rustig?1:1-Math.pow(.01,dt));if(Math.abs(wil-open)<.002)open=wil;dak.position.y=open*11;dak.visible=open<.97;gevel.position.y=-open*3.4;gevel.visible=open<.99;rook.forEach((r,i)=>{const t=(now/3500+i/5)%1;r.visible=open<.03;r.position.set(-2.3+Math.sin(t*5+i)*.2,6.3+t*2,-1.9);r.scale.setScalar(.15+t*.4);r.material.opacity=.5*(1-t);});
  wezens.forEach((w,i)=>{let gaat=false;
   if(i!==actief&&stand==='wonen'&&!w.pad.length&&(w.wacht-=dt)<0){w.wacht=6+Math.random()*7;const o=st.items.filter(o=>M[o.t].doe==='zit');if(!w.zit&&o.length&&Math.random()<.5)naar(w,o[Math.random()*o.length|0]);else for(let k=0;k<8;k++)if(loop(w,Math.round((Math.random()*8-4)/S)*S,Math.round((Math.random()*5-2)/S)*S))break;}
   if(w.pad.length){gaat=true;let n=dt*2.7;while(n>0&&w.pad.length){const q=w.pad[0],dx=q.x-w.x,dz=q.z-w.z,d=Math.hypot(dx,dz);if(d<=n){w.x=q.x;w.z=q.z;w.pad.shift();n-=d;}else{w.x+=dx/d*n;w.z+=dz/d*n;n=0;}}if(!w.pad.length){if(i===actief)gloed.visible=false;if(w.doel)aangekomen(w);}}
   w.werk=Math.max(0,(w.werk||0)-dt);w.dans=Math.max(0,(w.dans||0)-dt);const z=w.zit,muziek=Poc.speelt()&&!gaat&&!z,dans=w.dans>0||muziek?Math.floor(now/620+i)%4:-1;
   w.h.visible=stand!=='buiten'||open>.5;w.h.rotation.set(0,0,0);w.h.position.set(0,0,0);
   if(z?.lig){w.a.update(w.p,new T.Vector3(0,0,0),{now});w.a.root.rotation.y=0;const a=new T.Euler(-Math.PI/2,0,0);w.h.quaternion.setFromEuler(new T.Euler(0,z.r,0)).multiply(new T.Quaternion().setFromEuler(a));w.h.position.set(z.x+Math.sin(z.r)*.62,.52,z.z+Math.cos(z.r)*.62);}
   else if(z){w.a.update(w.p,new T.Vector3(z.x,z.y,z.z),{sitting:true,now});w.a.root.rotation.y=z.r;if(z.hob){const g=kaart.get(z.o.i)?.userData.wieg,k=Math.sin(now*.004)*.16;if(g)g.rotation.x=k;w.a.root.rotation.set(0,z.r,0);w.a.root.position.y=z.y+Math.abs(k)*.1;}}
   else{w.a.update(w.p,new T.Vector3(w.x,.03,w.z),{moving:gaat,working:w.werk>0,dance:dans,now});if(!gaat&&w.kijk!==undefined&&w.werk>0)w.a.root.rotation.y=w.kijk;if(muziek)w.a.root.position.y+=Math.abs(Math.sin(now*.005+i))*.06;}});
  bs.blij=Math.max(0,bs.blij-dt);const a=wezens[actief];const ver=Math.hypot(a.x-bs.x,a.z-bs.z);let bl=false;if(ver>2.4&&!a.zit){bl=true;const nx=bs.x+(a.x-bs.x)/ver*dt*2,nz=bs.z+(a.z-bs.z)/ver*dt*2;if(loopbaar(nx,nz)){bs.x=nx;bs.z=nz;}else if(loopbaar(nx,bs.z))bs.x=nx;else if(loopbaar(bs.x,nz))bs.z=nz;else bl=false;beest.rotation.y=Math.atan2(a.x-bs.x,a.z-bs.z);}
  beest.visible=stand!=='buiten'||open>.5;beest.position.set(bs.x,.03+(bs.blij>0?Math.abs(Math.sin(now*.012))*.2:bl?Math.abs(Math.sin(now*.014))*.05:0),bs.z);beest.userData.staart.rotation.y=Math.sin(now*(bs.blij>0?.02:.005))*.5;
  for(const g of kaart.values()){const u=g.userData;if(u.deken)u.deken.scale.y=wezens.some(w=>w.zit?.lig&&w.zit.o===u.o)?1.36:1;if(u.vuur?.visible)B.flakker(u.vuur,now);if(u.trein&&!u.o.uit)u.trein.rotation.y=now*.0009;if(u.plaat&&Poc.speelt())u.plaat.rotation.y=now*.003;if(u.boom&&!Poc.rustig)u.boom.top.rotation.y=now*.0008;}
  lVuur.intensity=(lVuur.userData.i||0)*(.88+.14*Math.sin(now*.013)*Math.sin(now*.007));B.knipper(Poc.rustig?0:now);gloed.scale.setScalar(1+.15*Math.sin(now*.006));if(kader.visible)kader.material.opacity=.4+.15*Math.sin(now*.005);
  camera(dt);re.render(sc,cam);}
 alles();zet('buiten');maat();Poc.sneeuw(60);requestAnimationFrame(tick);
 window.pocTest={st:()=>st,zet,op,wezens,klein:()=>re.info.render.calls,kaart,past};
});
