/* Mijn huis: een eigen 3D-huis per speler. Wonen, inrichten, een sfeer kiezen, de boom versieren en de buitenkant verven. */
const OwnHouse=(()=>{
 const R=HouseRules,B=HouseKit,T=B.T,{box,ball,cyl,M}=B,{X0,X1,Z0,Z1}=R,S=.25;
 const MUREN=[['#e3c3b6','#d8b1a4'],['#a9c4b0','#99b6a1'],['#c5b3dc','#b6a2d0'],['#e9c9d4','#ddb7c5'],['#a9bfdc','#98b0d0'],['#efe0c4','#e3d1b0'],['#f6f1e8','#e9e1d3'],['#f2c879','#e6b964'],['#e79a8b','#da897a'],['#8fc7c0','#7db8b0']];
 const VLOEREN=['#b98058','#8c5a40','#d8b68e','#a88fb8','#c9cfd8','#9fbf9a','#e3b3c0','#6f7a94'],PATRONEN=['Strepen','Effen','Stippen'];
 const GEVELS=['#d98f7d','#f0dfc0','#a9c4b0','#c5b3dc','#e9b9c9','#9dbbdc','#f0cc7a'],DAKEN=['#9d4a55','#6b5a7c','#4f7a6c','#8a5f45','#4f6a94','#d07a94'],DEUREN=['#3f7d5a','#c2304a','#4f7fb5','#8e6cc9','#e0a83a','#d9729c'];
 const VERF=['#c2304a','#e8866a','#e9b949','#3f7d5a','#5aa9a0','#5f93c9','#8e6cc9','#e6b7c6','#fff3df','#a8704a','#5b5568'];
 const SFEREN={gewoon:{n:'Gewoon',e:'🏠',lucht:'#a9d5e8',grond:'#9cc48a',blad:['#6fa96a','#82b978']},kerst:{n:'Kerst',e:'🎄',lucht:'#2d3a6b',grond:'#a9bdf2',blad:['#2f6468','#2f6468']},lente:{n:'Lente',e:'🌷',lucht:'#bfe2ee',grond:'#a8d08d',blad:['#f0b6cb','#e79ab8']},herfst:{n:'Herfst',e:'🍂',lucht:'#e6cfae',grond:'#b9ab6c',blad:['#d0742f','#b5512e']},feest:{n:'Feest',e:'🎈',lucht:'#b5c9f0',grond:'#9cc48a',blad:['#6fa96a','#82b978']}};
 const GROEPEN=[['wonen','🛋️ Wonen'],['slapen','🛏️ Slapen'],['eten','🍽️ Eten'],['spelen','🧸 Spelen'],['kerst','🎄 Kerst'],['muur','🎨 Muur & vloer']];
 const platen={};let spel=null;
 function show(profile,callbacks){hide();R.migrate(profile);GezinsRegels.migrate(profile);spel=maak(profile,callbacks);}
 function hide(){if(!spel)return;const s=spel;spel=null;s.stop();}

 function maak(P,cb){
  const root=document.querySelector('#thuis'),U=HouseUI.open(root,{label:'Je eigen huis. Tik op de vloer om te lopen of op een meubel om het te gebruiken.',terug:()=>cb.exit(),laden:'🏡 Je huis wordt klaargemaakt…'});if(!U)return {stop(){},debug:()=>({ready:false})};const {$,hint,knop,staal,feest,re}=U;
  let st=P.thuis,scene=null,api=null;const bewaar=()=>{P.thuis=st;return cb.save();};
  U.klaar(()=>{
  const host=U.host,sc=scene=new T.Scene();sc.background=new T.Color();sc.fog=new T.Fog('#fff',34,60);
  const cam=new T.OrthographicCamera(-6,6,6,-6,-30,100),RICHT=new T.Vector3(9,11,14);
  const hemi=new T.HemisphereLight('#fff0dc','#7a6a92',1.75),zon=new T.DirectionalLight('#ffe9cf',1.5);sc.add(hemi,zon,zon.target);zon.position.set(5,12,8);zon.castShadow=true;zon.shadow.mapSize.set(2048,2048);Object.assign(zon.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:40});zon.shadow.bias=-.0006;zon.shadow.normalBias=.03;
  const punt=(c,d)=>{const l=new T.PointLight(c,0,d,1.6);sc.add(l);return l;},lVuur=punt('#ff9240',8),lBoom=punt('#ffd27a',7),lLamp=punt('#ffc070',6);
  const meubels=new T.Group();sc.add(meubels);
  const verf=c=>new T.MeshStandardMaterial({color:c,roughness:.9}),mWand=[verf('#fff'),verf('#fff')],mLambr=[verf('#fff'),verf('#fff')],mVloer=[verf('#fff'),verf('#fff')],mNaad=[verf('#fff'),verf('#fff')],mGevel=verf('#fff'),mDak=verf('#fff'),mPan=verf('#fff'),mDeur=verf('#fff'),mPaneel=verf('#fff');
  const eigenVerf=[...mWand,...mLambr,...mVloer,...mNaad,mGevel,mDak,mPan,mDeur,mPaneel];

  // --- huis en tuin, opnieuw gebouwd bij een andere sfeer ---
  let buiten,huis,gevel,dak,vloeren=[],pop,brief,rook=[],foto=null;const fotoWeg=()=>{foto?.map?.dispose();foto?.dispose();foto=null;};
  function bouw(){
   const nacht=st.sfeer==='kerst',F=SFEREN[st.sfeer],lampjes=nacht||st.sfeer==='feest';
   for(const g of [buiten,huis,gevel,dak])if(g)B.ruimOp(g);fotoWeg();rook.forEach(r=>{r.material.dispose();r.removeFromParent();});
   B.zetSfeer(st.sfeer);U.zetWeer(st.sfeer);sc.background.set(F.lucht);sc.fog.color.set(F.lucht);hemi.color.set(nacht?'#fff0dc':'#fffaf0');hemi.groundColor.set(nacht?'#7a6a92':'#a99a92');hemi.intensity=nacht?1.75:2;zon.intensity=nacht?1.5:1.9;
   buiten=new T.Group();huis=new T.Group();gevel=new T.Group();dak=new T.Group();sc.add(buiten,huis,gevel,dak);
   const grond=B.mat(F.grond,{r:1}),dakwit=B.mat('#c6d4fb',{r:1}),los=[];const snoer=(...a)=>{if(!lampjes)return;const s=B.snoer(...a);B.bundel(s.groep);los.push(s.groep);};
   (()=>{const g=buiten,v=new T.Mesh(new T.CircleGeometry(40,48),grond);v.rotation.x=-Math.PI/2;v.position.y=-.2;v.receiveShadow=true;g.add(v);
    const boompje=(x,z,s,i)=>{const b=new T.Group();b.position.set(x,-.2,z);b.scale.setScalar(s);g.add(b);cyl(b,'#7a5138',0,.3,0,.12,nacht?.5:.9);
     if(nacht)for(let k=0;k<3;k++){B.kegel(b,'#2f6468',0,.95+k*.62,0,.95-k*.24,1.15,12);B.kegel(b,grond,0,1.17+k*.62,0,.68-k*.18,.75,12).castShadow=false;}
     else for(let k=0;k<5;k++)ball(b,F.blad[(k+i)%2],Math.sin(k*2.5+i)*.38,1.15+k*.24,Math.cos(k*2.5+i)*.34,.62-k*.05);};
    [[-7.6,-5.5,1.5],[-9,-2,1.2],[-7.4,1.6,1],[-4,-7,1.6],[0,-6.6,1.2],[3.8,-7.2,1.5],[7.6,-6,1.1],[-8.8,5,1.3],[8.2,-2.6,.9],[-5.8,7.6,.9]].forEach((p,i)=>boompje(...p,i));
    for(let i=0;i<7;i++){const t=box(g,nacht?'#b9b3c9':'#d9cdb8',-1.9+Math.sin(i*1.3)*.2,-.17,4.3+i*.72,1,.08,.5,.03);t.rotation.y=i*.6;}
    for(const x of [-6.2,-4.6,-3.2,-.6,1,2.6,4.2,5.8]){box(g,'#fff3df',x,.1,6.6,.14,.75,.14);if(x!==-3.2&&x<5.8)box(g,'#fff3df',x+.8,.2,6.6,1.55,.1,.07);if(nacht)ball(g,grond,x,.5,6.6,.12,.6);}
    snoer(g,Array.from({length:25},(_,i)=>[-6.2+i*.125,.5-.12*Math.abs(Math.sin(i*Math.PI/12)),6.6]),14);snoer(g,Array.from({length:33},(_,i)=>[-.6+i*.2,.5-.12*Math.abs(Math.sin(i*Math.PI/8)),6.6]),26);
    if(nacht)pop=B.maak('sneeuwpop');else{pop=new T.Group();for(let i=0;i<9;i++){const a=i*2.4,q=.12+i*.055,x=Math.cos(a)*q,z=Math.sin(a)*q;cyl(pop,'#6fa96a',x,.2,z,.018,.4);ball(pop,['#e2607a','#f0b93f','#fff3df','#b99be0'][i%4],x,.42+i%3*.05,z,.1,.8);ball(pop,'#f5d27a',x,.49+i%3*.05,z,.04);}B.ring(pop,'#c9a27a',0,.04,0,.72,.09).rotation.x=Math.PI/2;B.bundel(pop);}
    pop.position.set(2.2,-.2,5.2);pop.rotation.y=.35;g.add(pop);
    box(g,'#a8704a',-3.4,.25,5.9,.1,.9,.1);brief=box(g,'#c2304a',-3.4,.8,5.9,.42,.32,.6,.1);if(nacht)ball(g,grond,-3.4,.97,5.9,.24,.4,1.3);
    for(let i=0;i<10;i++){const x=-9+i*2.1,z=7.8+Math.sin(i*2)*.8;ball(g,nacht?grond:F.blad[i%2],x,-.25,z,(nacht?.7:.4)+.3*(i%3)*(nacht?1:.5),nacht?.4:.8);if(!nacht)for(let k=0;k<3;k++)ball(g,['#fff3df','#f0b93f','#e2607a'][(i+k)%3],x+.7+k*.22,-.12,z+Math.sin(k*3)*.2,.07);}})();
   (()=>{const g=huis;box(g,'#8d6552',0,-.13,0,10.5,.24,7.5,.05);
    vloeren=[[-1.9,6.2],[3.1,3.8]].map(([x,b],i)=>{const v=box(g,mVloer[i],x,-.02,0,b,.06,7,.01);return v;});
    for(let i=0;i<14;i++){box(g,mNaad[0],-1.9,.0125,-3.25+i*.5,6.2,.004,.02,.001).castShadow=false;box(g,mNaad[1],3.1,.0125,-3.25+i*.5,3.8,.004,.02,.001).castShadow=false;}
    box(g,mWand[0],-1.975,1.35,Z0-.1,6.35,2.75,.2,.02);box(g,mWand[1],3.175,1.35,Z0-.1,3.95,2.75,.2,.02);box(g,mWand[0],X0-.1,1.35,0,.2,2.75,7.2,.03);
    box(g,'#fff3df',0,.12,Z0+.03,10,.2,.06,.01);box(g,'#fff3df',X0+.03,.12,0,.06,.2,7,.01);
    if(st.patroon===0){for(let i=0;i<20;i++)box(g,mLambr[i>11?1:0],-4.75+i*.5,1.4,Z0+.005,.2,2.5,.015,.003).castShadow=false;for(let i=0;i<14;i++)box(g,mLambr[0],X0+.005,1.4,-3.25+i*.5,.015,2.5,.2,.003).castShadow=false;}
    if(st.patroon===2){for(let i=0;i<24;i++)for(let k=0;k<6;k++){const x=-4.8+i*.41+k%2*.2;if(x>4.9)continue;ball(g,mLambr[x>1.2?1:0],x,.45+k*.4,Z0+.005,.055,1,.15).castShadow=false;}for(let i=0;i<17;i++)for(let k=0;k<6;k++){const o=ball(g,mLambr[0],X0+.005,.45+k*.4,-3.3+i*.41+k%2*.2,.055);o.scale.x=.008;o.castShadow=false;}}
    box(g,'#fff3df',0,2.75,Z0-.1,10.5,.1,.3,.03);box(g,'#fff3df',X0-.1,2.75,0,.3,.1,7.4,.03);
    B.raam(g,-.6,1.7,Z0+.04,1.25,1.25);B.raam(g,3.35,1.75,Z0+.04,1.35,1.25);
    const zij=new T.Group();zij.rotation.y=Math.PI/2;zij.position.set(X0+.04,0,0);g.add(zij);B.raam(zij,-.1,1.7,0,1.6,1.3);B.slinger(zij,-3.2,3.2,2.62,.1,5);
    // De gezinsfoto hangt vooraan in de woonkamer, op de plek van een krans of prentje.
    const bron=P.gezin.foto;if(bron){box(zij,'#b98146',-2.1,1.72,.03,1.2,.95,.08,.03);const m=foto=new T.MeshStandardMaterial({color:'#fff3df',roughness:.9}),v=new T.Mesh(new T.PlaneGeometry(1.06,.795),m);v.userData.eigen=true;v.position.set(-2.1,1.72,.078);zij.add(v);los.push(v);const im=new Image();im.onload=()=>{if(foto!==m)return;m.map=new T.Texture(im);m.map.colorSpace=T.SRGBColorSpace;m.map.needsUpdate=true;m.color.set('#fff');m.needsUpdate=true;};im.src=bron;}
    if(['kerst','lente','herfst'].includes(st.sfeer)){if(!bron)B.krans(zij,-2.1,1.75,.08,.3);B.krans(zij,2.1,1.75,.08,.3);}
    else for(const [x,k] of [[-2.1,'#f0b93f'],[2.1,'#7f8fd8']]){if(bron&&x<0)continue;box(zij,'#fff3df',x,1.7,.03,.72,.9,.07,.03);box(zij,'#dcecf2',x,1.7,.07,.58,.76,.02,.01);ball(zij,k,x,1.75,.08,.17,1,.12);box(zij,'#6fa96a',x,1.45,.08,.56,.2,.02,.01);}
    B.slinger(g,-4.8,1,2.62,Z0+.12,5);B.slinger(g,1.4,4.8,2.62,Z0+.12,3);
    box(g,mWand[0],1.2,.5,-2.3,.16,1,2.4,.04);box(g,'#fff3df',1.2,1.02,-2.3,.26,.08,2.46,.03);for(const z of [-3.3,-1.15])box(g,'#fff3df',1.2,1.35,z,.18,2.7,.18,.04);box(g,'#fff3df',1.2,2.7,-2.22,.2,.14,2.4,.04);
    const b=new T.Group();b.position.set(1.2,0,-2.22);b.rotation.y=Math.PI/2;g.add(b);B.slinger(b,-1,1,2.6,.12,2);
    for(const [i,z] of [[0,-2.9],[1,-2.3],[2,-1.7]]){const k=[.24,.32,.2][i];if(nacht){cyl(g,'#fff3df',1.2,1.06+k/2,z,.06,k);ball(g,B.gloei('#ffcf66',2),1.2,1.11+k,z,.035,1.7);}else{cyl(g,['#e2607a','#fff3df','#5f93c9'][i],1.2,1.15,z,.07,.18,.1);ball(g,'#6fa96a',1.2,1.3,z,.12,.9);}}})();
   (()=>{const g=gevel,w=mGevel;for(const [x,b] of [[-4.55,1.1],[-1.05,.75],[3.85,2.5]])box(g,w,x,1.35,Z1+.1,b,2.75,.2,.03);
    box(g,w,-2.7,2.45,Z1+.1,2.6,.55,.2,.03);box(g,w,-3.55,1.2,Z1+.1,1,2.4,.2,.03);box(g,w,1,2.45,Z1+.1,3.4,.55,.2,.03);box(g,w,1,.4,Z1+.1,3.4,.85,.2,.03);box(g,w,X1+.1,1.35,0,.2,2.75,7.3,.03);
    const d=new T.Group();d.position.set(-2.2,0,Z1+.12);g.add(d);box(d,'#fff3df',0,1.08,0,1.4,2.2,.16);box(d,mDeur,0,1.02,.08,1.12,2,.12);for(const x of [-.25,.25])box(d,mPaneel,x,.5,.15,.4,.65,.04);ball(d,'#e9b949',.42,.98,.2,.06);if(st.sfeer==='gewoon'||st.sfeer==='feest')B.ster(d,'#f5d27a',0,1.5,.16,.2);else B.krans(d,0,1.45,.22,.32);box(d,nacht?'#fff':'#c9bba6',0,-.05,.5,1.6,.14,.8);
    const gl=nacht?B.gloei('#ffd58a',1.1):B.mat('#a9d8ee',{r:.3});const rm=(p,x,y,z,b,h)=>{box(p,'#fff3df',x,y,z,b+.2,h+.2,.14);box(p,gl,x,y,z+.05,b,h,.08,.01);box(p,'#fff3df',x,y,z+.1,.06,h,.04,.01);box(p,'#fff3df',x,y,z+.1,b,.06,.04,.01);
     if(nacht)box(p,grond,x,y-h/2-.1,z+.12,b+.3,.12,.3,.05);else{box(p,'#a8704a',x,y-h/2-.12,z+.17,b+.2,.2,.28,.04);for(let i=0;i<6;i++)ball(p,i%2?F.blad[0]:['#e2607a','#f0b93f','#fff3df'][i>>1],x-b/2+i*b/5,y-h/2+.03,z+.18,.11);}};
    rm(g,.2,1.5,Z1+.1,1.2,1.2);rm(g,1.9,1.5,Z1+.1,1.2,1.2);const z=new T.Group();z.position.set(X1+.12,0,0);z.rotation.y=Math.PI/2;g.add(z);rm(z,-1.7,1.5,0,1.3,1.2);rm(z,1.7,1.5,0,1.3,1.2);B.slinger(z,-3.4,3.4,2.62,.12,5);B.slinger(g,-4.9,4.9,2.66,Z1+.24,7);
    const D=dak,s=new T.Shape();s.moveTo(-3.7,0);s.lineTo(3.7,0);s.lineTo(0,2.5);s.closePath();const tri=new T.Mesh(new T.ExtrudeGeometry(s,{depth:10.4,bevelEnabled:false}),mGevel);tri.rotation.y=Math.PI/2;tri.position.set(-5.2,2.78,0);tri.castShadow=true;D.add(tri);
    for(const k of [-1,1]){const p=new T.Group();p.position.set(0,4.05,k*1.98);p.rotation.x=k*Math.atan2(2.5,3.7);D.add(p);box(p,mDak,0,0,0,11.2,.16,4.9,.05);
     if(nacht){box(p,dakwit,0,.14,-k*.15,11.1,.2,4.5,.09);for(let i=0;i<12;i++)ball(p,dakwit,-5.2+i*.95,.08,k*2.15,.34+.12*(i%3),.42,.9);}
     else for(let r=0;r<7;r++)for(let i=0;i<14;i++)box(p,(r+i)%2?mDak:mPan,-5.2+i*.8,.11+r%2*.01,-2.1+r*.7,.78,.1,.74,.03);}
    if(!nacht){const n=cyl(D,mPan,0,5.33,0,.13,11.2);n.rotation.z=Math.PI/2;}
    box(D,'#b86a5a',-2.3,5,-1.9,.9,2.2,.9);if(nacht)box(D,grond,-2.3,6.15,-1.9,1.1,.22,1.1,.09);else box(D,'#8d5a4c',-2.3,6.12,-1.9,1.05,.16,1.05,.04);
    const o=new T.Group();o.position.set(5.26,3.7,0);o.rotation.y=Math.PI/2;D.add(o);cyl(o,'#fff3df',0,0,0,.5,.1).rotation.x=Math.PI/2;cyl(o,gl,0,0,.05,.38,.06).rotation.x=Math.PI/2;
    snoer(D,Array.from({length:40},(_,i)=>[-5.5+i*.282,2.62-.1*Math.abs(Math.sin(i*.55)),4.15]),40,{r:.07});
    snoer(D,Array.from({length:49},(_,i)=>{const f=i/48,k=(f*8)%2,t=.12+(k<1?k:2-k)*.72;return [-5+f*10,5.47-t*2.75,.25+t*3.75];}),64,{r:.075});
    if(nacht)B.ster(D,B.gloei('#ffd766',1),5.3,5.75,0,.42).rotation.y=.6;
    snoer(D,[[5.45,2.66,3.9],[5.5,5.3,0],[5.45,2.66,-3.9]].flatMap((p,i,a)=>i<2?[0,1,2,3,4].map(k=>p.map((v,q)=>v+(a[i+1][q]-v)*k/5)):[p]),26,{r:.07});})();
   pop.userData.pop=true;brief.userData.brief=true;B.bundel(buiten,[pop,brief,...los]);B.bundel(huis,[...vloeren,...los]);B.bundel(gevel,los);B.bundel(dak,los);
   rook=[0,1,2,3,4].map(()=>{const r=ball(sc,new T.MeshStandardMaterial({color:nacht?'#dfe4f5':'#ffffff',transparent:true,opacity:.5,depthWrite:false}),-2.3,6,-1.9,.2);r.castShadow=false;return r;});kleuren();}
  function kleuren(){for(const k of [0,1]){const m=MUREN[st.muur[k]],v=VLOEREN[st.vloer[k]];mWand[k].color.set(m[0]);mLambr[k].color.set(m[1]);mVloer[k].color.set(v);mNaad[k].color.set(v).multiplyScalar(.78);}
   mGevel.color.set(GEVELS[st.gevel]);mDak.color.set(DAKEN[st.dak]);mPan.color.set(DAKEN[st.dak]).multiplyScalar(.82);mDeur.color.set(DEUREN[st.deur]);mPaneel.color.set(DEUREN[st.deur]).lerp(new T.Color('#fff'),.16);}

  // --- meubels ---
  const kaart=new Map(),{maten,kist}=R,past=o=>R.past(st.items,o);
  function plaats(o){let g=kaart.get(o.i);if(g)B.ruimOp(g);g=B.maak(o.t,o.c);g.userData.o=o;g.position.set(o.x,.012,o.z);g.rotation.y=o.r*Math.PI/2;meubels.add(g);kaart.set(o.i,g);if(o.t==='boom')versierBoom(g);staat(o);return g;}
  function staat(o){const u=kaart.get(o.i).userData;if(u.boom)u.boom.snoer.aan=!o.uit;if(u.vuur)u.vuur.visible=!o.uit;if(u.kap)u.kap.emissiveIntensity=o.uit?0:.9;if(u.scherm){u.scherm.emissiveIntensity=o.uit?0:.9;u.scherm.color.set(o.uit?'#3a3646':'#79b9dc');u.prog.visible=!o.uit;}}
  function versierBoom(g){const b=g.userData.boom;b.versier.visible=!st.kaal;b.hang?.removeFromParent();b.hang=new T.Group();g.add(b.hang);st.hangers.forEach((h,i)=>{const n=hanger(h);n.userData.h=i;b.hang.add(n);});}
  function hanger(h){const g=new T.Group(),[x,y,z]=h.p,c=h.c,m=B.mat(c,{r:.25,m:.2});g.position.set(x,y,z);g.rotation.y=Math.atan2(x,z);
   if(h.v==='bal')ball(g,m,0,-.03,.03,.11);else if(h.v==='ster')B.ster(g,m,0,0,.05,.13);else if(h.v==='strik')B.strik(g,c,0,.03,.06,1.5);else if(h.v==='hart'){for(const d of [-1,1])ball(g,m,d*.05,.03,.05,.07);B.kegel(g,m,0,-.06,.05,.105,.15).rotation.x=Math.PI;}else{cyl(g,'#fff',0,-.03,.05,.025,.22);for(let i=0;i<4;i++)cyl(g,c,0,-.11+i*.055,.05,.028,.025);B.ring(g,c,.045,.08,.05,.045,.024);}return g;}
  function alles(){[...kaart.values()].forEach(B.ruimOp);kaart.clear();st.items.forEach(plaats);kleuren();lichten();}
  function lichten(){const k=st.sfeer==='kerst'?1:.55,zoek=(f,l,i,y,d=0)=>{const o=st.items.find(o=>f(o.t)&&!o.uit);l.intensity=o?i*k:0;if(o)l.position.set(o.x+Math.sin(o.r*Math.PI/2)*d,y,o.z+Math.cos(o.r*Math.PI/2)*d);l.userData.i=l.intensity;};zoek(t=>t==='haard',lVuur,14,.8,.9);zoek(t=>t==='boom',lBoom,7,1.7);zoek(t=>M[t].doe==='lamp',lLamp,7,1.6);}
  bouw();alles();

  // --- bewoners: de speler zelf en het gezin, met de andere spelers op bezoek ---
  const anderen=cb.gasten(),gezin=P.gezin.leden.map(l=>{if(l.rol!=='speler')return HouseUI.lid(l);const p=anderen.find(q=>q.id===l.speler);return p?HouseUI.bewoner(p):null;}).filter(Boolean),bezoek=anderen.filter(p=>!gezin.some(q=>q.id===p.id)).slice(0,Math.max(0,Math.min(3,6-gezin.length))).map(HouseUI.bewoner);
  const spelers=[HouseUI.bewoner(P),...gezin,...bezoek],wezens=[],gezichten=[];let actief=0;
  // Een speler krijgt zijn plaatje van star-photo.js; een gezinslid heeft een eigen 3D-figuur, één gezichtje per beeld.
  const gezicht=(k,p)=>{if(!p.lijf){k.innerHTML=U.gezicht(p);return;}const c=document.createElement('canvas'),lid={...p.lijf,look:p.look,outfit:p.outfit},af=Familie.bekend(lid);c.width=c.height=160;if(af)c.getContext('2d').drawImage(af,0,0);else gezichten.push([c,lid]);k.replaceChildren(c);};
  spelers.forEach((p,i)=>{const a=Avatar3D.create(),h=new T.Group();sc.add(h);h.add(a.root);h.visible=false;wezens.push({p,a,h,...(gezin.length?{x:-2.6+i*.95,z:1.7-i*.15}:{x:-2+i*.9,z:.9+i*.3}),pad:[],doel:null,zit:null,wacht:3+i*4});});
  const beest=B.dier(ITEM_BY_ID[P.outfit.pet]||ITEM_BY_ID.pt_poes_oranje);beest.scale.setScalar(.85);sc.add(beest);const bs={x:2,z:.3,blij:0};
  const loopbaar=(x,z)=>x>X0+.3&&x<X1-.2&&z>Z0+.3&&z<Z1-.15&&!(x>.85&&x<1.55&&z<-.85)&&!st.items.some(o=>{if(M[o.t].plat)return false;const k=kist(o),m=.17;return x>k.x0-m&&x<k.x1+m&&z>k.z0-m&&z<k.z1+m;});
  function vrijePlek(w){if(loopbaar(w.x,w.z))return;let b=null;for(let x=-19;x<=19;x++)for(let z=-13;z<=13;z++)if(loopbaar(x*S,z*S)){const d=Math.hypot(x*S-w.x,z*S-w.z);if(!b||d<b.d)b={x:x*S,z:z*S,d};}if(b){w.x=b.x;w.z=b.z;}}
  function zoekpad(w,klopt){const c=[Math.round(w.x/S),Math.round(w.z/S)],K=(a,b)=>a+','+b,q=[c],van=new Map([[K(...c),null]]);
   for(let n=0;n<q.length;n++){const [a,b]=q[n];if(klopt(a*S,b*S)){const r=[];let k=q[n];while(k&&van.get(K(...k))){r.unshift({x:k[0]*S,z:k[1]*S});k=van.get(K(...k));}return r;}
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const e=[a+dx,b+dz],k=K(...e);if(van.has(k)||!loopbaar(e[0]*S,e[1]*S)||(dx&&dz&&(!loopbaar((a+dx)*S,b*S)||!loopbaar(a*S,(b+dz)*S))))continue;van.set(k,q[n]);q.push(e);}}return null;}
  function sta(w){if(w.zit){w.x=w.zit.tx;w.z=w.zit.tz;w.zit=null;w.a.reset();vrijePlek(w);}}
  function loop(w,x,z){sta(w);if(!loopbaar(x,z))return false;const p=zoekpad(w,(a,b)=>Math.hypot(a-x,b-z)<S*.75);if(!p)return false;w.pad=p;w.doel=null;return true;}
  function naar(w,o){sta(w);const k=kist(o),p=zoekpad(w,(x,z)=>x>k.x0-.42&&x<k.x1+.42&&z>k.z0-.42&&z<k.z1+.42);if(!p)return false;w.pad=p;w.doel=o;if(!p.length)aangekomen(w);return true;}
  function op(x,y,z){const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];}
  const kiesUit=l=>l[Math.random()*l.length|0],verrassing=['een gouden bal','een knuffelbeertje','warme wanten','een zak pepernoten','een glitterster','een puzzel met sneeuwvlokken'];
  function aangekomen(w){const o=w.doel;w.doel=null;if(!o||!kaart.has(o.i))return;const ik=wezens[actief]===w,m=M[o.t],doe=m.doe;w.kijk=Math.atan2(o.x-w.x,o.z-w.z);
   const zeg=t=>ik&&hint(t),klein=(n,c)=>ik&&feest(...op(o.x,1.2,o.z),n,c),bezet=()=>wezens.some(v=>v!==w&&v.zit?.o===o);
   if(['boom','haard','lamp','tv'].includes(doe)){if(!ik)return;o.uit=!o.uit;if(!o.uit)delete o.uit;staat(o);lichten();bewaar();Sound.play(o.uit?'klik':'ding');zeg({boom:['De lampjes branden!','De lampjes zijn uit.'],haard:['Lekker warm bij het vuur.','Het vuur is uit.'],lamp:['Lamp aan.','Lamp uit.'],tv:['Je lievelingsfilm begint!','De televisie is uit.']}[doe][+!!o.uit]);}
   else if(doe==='zit'){const vrij=m.zit.findIndex((_,i)=>!wezens.some(v=>v!==w&&v.zit?.o===o&&v.zit.n===i));if(vrij<0)return zeg('Hier zit al iemand.');const [zx,zy,zz]=m.zit[vrij],a=o.r*Math.PI/2;w.zit={o,n:vrij,tx:w.x,tz:w.z,x:o.x+Math.cos(a)*zx+Math.sin(a)*zz,z:o.z-Math.sin(a)*zx+Math.cos(a)*zz,y:zy-.02,r:a};zeg('Even lekker zitten. Tik op de vloer om op te staan.');}
   else if(doe==='hobbel'){if(bezet())return;w.zit={o,n:0,tx:w.x,tz:w.z,x:o.x,z:o.z,y:.73,r:o.r*Math.PI/2,hob:true};zeg('Hup paardje, hup!');}
   else if(doe==='slaap'){if(bezet())return;w.zit={o,n:0,tx:w.x,tz:w.z,x:o.x,z:o.z,r:o.r*Math.PI/2,lig:true};zeg('Slaap lekker! Tik op de vloer om wakker te worden.');}
   else if(!ik)return;
   else if(doe==='kleed'){const n=HouseUI.omkleden(w.p,st.sfeer);Sound.play('tada');klein(24);zeg(n?'Lekkere huiskleren aan! Tik nog eens voor de volgende.':'Je hebt je eigen outfit weer aan.');knoppen();}
   else if(doe==='muziek'){HouseUI.speel(!HouseUI.speelt(),st.sfeer==='kerst'?'kerst':'gewoon');zeg(HouseUI.speelt()?(st.sfeer==='kerst'?'🎵 Jingle Bells! Iedereen danst.':'🎵 Dansen maar!'):'De muziek is uit.');}
   else if(doe==='piano'){w.werk=2.6;['C','E','G','E','F','D','C'].forEach((n,i)=>HouseUI.noot(HouseUI.N[n],i*.32,.6,.12));zeg('🎵 Wat speel je mooi!');}
   else if(doe==='eten'){w.werk=1.6;Sound.play('pop');zeg({kerst:'Mmm, kerstkoekjes en warme chocolademelk!',lente:'Mmm, aardbeien met slagroom!',herfst:'Mmm, warme appeltaart!',feest:'Taart! Blaas de kaarsjes maar uit!'}[st.sfeer]||'Mmm, dat smaakt goed!');}
   else if(doe==='dier'){bs.blij=2.5;bs.x=w.x+.5;bs.z=w.z+.3;vrijePlek(bs);Sound.play('ster');zeg('Kom maar, lief beestje!');}
   else if(doe==='vis'){w.werk=1.2;o._blij=2;kaart.get(o.i).userData.blij=2.5;Sound.play('pop');delete o._blij;zeg('De visjes krijgen eten. Hap, hap!');}
   else if(doe==='spiegel'){w.draai=1;Sound.play('ster');zeg('Wat zie je er mooi uit!');}
   else if(doe==='pakje'){w.werk=1;Sound.play('tada');klein(50);zeg('In het cadeautje zit '+kiesUit(verrassing)+'!');}
   else if(doe==='trein'){o.uit=!o.uit;if(!o.uit)delete o.uit;Sound.play('klik');zeg(o.uit?'De trein staat stil.':'Tjoeke tjoeke tjoek!');bewaar();}
   else if(doe==='pop'){Sound.play('pop');zeg('De sneeuwpop blijft binnen gelukkig heel.');}
   else if(doe==='iets'){w.werk=1.5;Sound.play(m.hart?'ster':'pop');if(m.hart)klein(14,['#ff8fab','#ffd1dc']);zeg(kiesUit(m.zeg));}}

  // --- standen en camera ---
  let stand='buiten',gekozen=null,overzicht=false,pan={x:0,z:0},gereed='bal',hkleur='#c2304a',open=0,tab='wonen',kamer=0;
  const cp=new T.Vector3(0,1,2),cd=new T.Vector3();let half=9;
  function camera(dt,direct){const as=innerWidth/innerHeight,staand=as<.85,laag=innerHeight<480&&stand==='inrichten',w=wezens[actief];let h;
   if(stand==='buiten'){cd.set(0,1.9,.9);h=Math.max(6.6,7.3/as);}
   else if(stand==='boom'){const o=st.items.find(o=>o.t==='boom');cd.set((o?.x||0)+.2,1.3,(o?.z||0)+.2);h=Math.max(2.45,1.35/as);if(!staand&&innerHeight<480)h=2;}
   else if(laag&&!overzicht){cd.set(pan.x,.5,pan.z);h=5.2;}
   else if(!overzicht&&staand&&stand!=='sfeer'){cd.set(w.x*.9,.7,w.z*.9);h=3.5/as;if(stand==='inrichten')cd.set(pan.x,.5,pan.z);}
   else{cd.set(0,.8,0);h=Math.max(5.5,6.5/as);}
   const onder=$('.th-lade').hidden?.05:laag?.42:.16,k=direct?1:1-Math.pow(.002,dt);half+=(h-half)*k;cp.lerp(cd,k);
   cam.position.copy(cp).add(RICHT);cam.lookAt(cp);Object.assign(cam,{left:-half*as,right:half*as,top:half*(1-onder*1.2),bottom:-half*(1+onder*1.2)});cam.updateProjectionMatrix();}
  function maat(){re.setPixelRatio(Math.min(devicePixelRatio,1.75));re.setSize(innerWidth,innerHeight,false);camera(0,true);}U.luister(window,'resize',()=>{maat();knoppen();});

  const ray=new T.Raycaster(),vlak=new T.Plane(new T.Vector3(0,1,0),0),richt=e=>ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam),vloerpunt=()=>ray.ray.intersectPlane(vlak,new T.Vector3());
  const omhoog=(n,k)=>{while(n&&n.userData[k]===undefined)n=n.parent;return n;};
  function meubelbij(){for(const h of ray.intersectObjects([meubels,...vloeren],true)){const g=omhoog(h.object,'o');if(g)return g;return null;}return null;}
  // Kleden liggen onderop: wie op een kleed tikt om te lopen, loopt gewoon.
  const gloed=new T.Mesh(new T.RingGeometry(.2,.27,32),new T.MeshBasicMaterial({color:'#ffe29b',transparent:true,depthWrite:false}));gloed.rotation.x=-Math.PI/2;gloed.visible=false;sc.add(gloed);
  const kader=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#8fe0a0',transparent:true,opacity:.55,depthWrite:false}));kader.rotation.x=-Math.PI/2;kader.visible=false;sc.add(kader);
  function kies(o){gekozen=o;kader.visible=!!o;if(o){const m=maten(o);kader.scale.set(m.b,m.d,1);kader.position.set(o.x,.05,o.z);kader.material.color.set(past(o)?'#8fe0a0':'#ff6b6b');}}
  let sleep=null,start=null;
  U.luister(host,'pointerdown',e=>{if(start)return;start={x:e.clientX,y:e.clientY,id:e.pointerId,px:pan.x,pz:pan.z};richt(e);
   if(stand==='inrichten'){const g=meubelbij();if(g){const o=g.userData.o,p=vloerpunt();kies(o);sleep={o,dx:o.x-p.x,dz:o.z-p.z,ox:o.x,oz:o.z};inrichtknoppen();}}
   try{host.setPointerCapture(e.pointerId);}catch(x){/* pointer al weg */}});
  U.luister(host,'pointermove',e=>{if(!start||e.pointerId!==start.id)return;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)start.ver=true;if(!start.ver||stand!=='inrichten')return;richt(e);const p=vloerpunt();if(!p)return;
   if(sleep){const o=sleep.o,m=maten(o),c=(v,a,b)=>Math.min(b,Math.max(a,v));o.x=c(Math.round((p.x+sleep.dx)*10)/10,X0+m.b/2,X1-m.b/2);o.z=c(Math.round((p.z+sleep.dz)*10)/10,Z0+m.d/2,Z1-m.d/2);kaart.get(o.i).position.set(o.x,.14,o.z);kies(o);}
   else{const s=2*half/innerHeight;pan.x=Math.max(-4,Math.min(4,start.px-((e.clientX-start.x)*.84+(e.clientY-start.y)*.54*1.8)*s*.9));pan.z=Math.max(-3,Math.min(3,start.pz-(-(e.clientX-start.x)*.54+(e.clientY-start.y)*.84*1.8)*s*.9));}});
  const los=e=>{if(!start||e.pointerId!==start.id)return;const tik=!start.ver&&e.type==='pointerup';start=null;
   if(sleep){const {o,ox,oz}=sleep;sleep=null;if(!past(o)){o.x=ox;o.z=oz;Sound.play('fout');hint('Daar staat al iets. Probeer een ander plekje.');}else if(!tik)Sound.play('klik');kaart.get(o.i).position.set(o.x,.012,o.z);kies(o);lichten();bewaar();return;}
   if(!tik)return;richt(e);
   if(stand==='buiten'){const h=ray.intersectObjects([gevel,dak,buiten,huis],true)[0];if(h){if(omhoog(h.object,'pop')){Sound.play('pop');feest(e.clientX,e.clientY,20,st.sfeer==='kerst'?['#fff','#cfe0ff']:['#e2607a','#f0b93f','#fff']);return hint(st.sfeer==='kerst'?'Hoi! De sneeuwpop zwaait naar je.':'De bloemen ruiken heerlijk.');}if(omhoog(h.object,'brief')){Sound.play('ding');return hint(st.sfeer==='kerst'?`📬 Een kerstkaart: "Fijne kerst in je nieuwe huis, ${P.name}!"`:`📬 Een kaartje: "Veel plezier in je eigen huis, ${P.name}!"`);}}if($('.th-lade').hidden)zet('wonen');return;}
   if(stand==='sfeer')return;
   if(stand==='inrichten'){kies(null);return inrichtknoppen();}
   if(stand==='boom'){const g=[...kaart.values()].find(g=>g.userData.boom);if(!g)return;const h=ray.intersectObject(g,true)[0];if(!h)return;const n=omhoog(h.object,'h');if(n){st.hangers.splice(n.userData.h,1);Sound.play('klik');}else{const p=g.worldToLocal(h.point.clone());if(p.y<.55)return hint('Tik iets hoger, op de takken.');if(st.hangers.length>=150)return hint('De boom hangt helemaal vol! Haal eerst iets weg.');st.hangers.push({v:gereed,c:hkleur,p:p.toArray().map(v=>+v.toFixed(3))});Sound.play('ster');if(st.hangers.length%10===0){feest(e.clientX,e.clientY,40);hint('Wat een prachtige boom!');}}versierBoom(g);bewaar();return;}
   const w=wezens[actief];for(const [i,v] of wezens.entries())if(i!==actief&&ray.intersectObject(v.h,true).length){Sound.play('ster');feest(e.clientX,e.clientY,14,['#ff8fab','#ffd1dc']);v.dans=2;return hint('Een dikke knuffel voor '+v.p.name+'!');}
   if(ray.intersectObject(beest,true).length){bs.blij=2.5;Sound.play('ster');feest(e.clientX,e.clientY,10,['#ff8fab']);return;}
   const g=meubelbij();if(g&&M[g.userData.o.t].doe){if(naar(w,g.userData.o)){gloed.position.set(g.userData.o.x,.06,g.userData.o.z);gloed.visible=w.pad.length>0;}else hint('Daar kun je niet bij. Maak wat ruimte met Inrichten.');return;}
   const p=vloerpunt();if(p&&loop(w,Math.round(p.x/S)*S,Math.round(p.z/S)*S)){gloed.position.set(p.x,.06,p.z);gloed.visible=true;}};
  U.luister(host,'pointerup',los);U.luister(host,'pointercancel',los);

  // --- knoppen ---
  $('.th-titel').textContent='Huis van '+P.name;
  const rij=(...k)=>{const d=document.createElement('div');d.className='th-rij';d.append(...k);return d;},tekst=t=>{const b=document.createElement('b');b.textContent=t;return b;},kop=t=>{const h=document.createElement('h2');h.textContent=t;return h;};
  const lade=(...k)=>{const l=$('.th-lade'),was=l.querySelector('.th-rij.kasten')?.scrollLeft||0;l.hidden=false;l.replaceChildren(...k);const r=l.querySelector('.th-rij.kasten');if(r)r.scrollLeft=was;};
  function knoppen(){const b=$('.th-nav'),w=$('.th-wie'),veel=spelers.length>3;root.classList.toggle('veel',veel&&stand==='wonen');$('.th-titel').textContent=innerWidth<=560&&stand==='wonen'&&spelers.length>1&&!veel?'':'Huis van '+P.name;b.replaceChildren();const schuif=w.scrollLeft;w.replaceChildren();gezichten.length=0;
   if(stand==='wonen')spelers.forEach((p,i)=>{const k=knop('',()=>{actief=i;Sound.play('klik');knoppen();hint(i>gezin.length?p.name+' is op bezoek. Je speelt nu met '+p.name+'.':'Je speelt nu met '+p.name+'.');},'gezicht');k.setAttribute('aria-label','Speel met '+p.name);k.setAttribute('aria-pressed',i===actief);gezicht(k,p);w.append(k);});w.scrollLeft=schuif;
   if(stand==='buiten')b.append(knop('🚪 Naar binnen',()=>zet('wonen'),'aan'),knop('🎨 Huis verven',()=>{if($('.th-lade').hidden)verfknoppen();else $('.th-lade').hidden=true;}));
   else for(const [id,t] of [['wonen','<i>🏠</i> Wonen'],['inrichten','<i>🛋️</i> Inrichten'],['sfeer','<i>✨</i> Sfeer'],['gezin','<i>👨‍👩‍👧</i> Gezin'],['buiten','<i>🌳</i> Buiten']]){const k=knop(t,()=>id==='gezin'?(Sound.play('klik'),cb.gezin()):zet(id),stand===id||(id==='sfeer'&&stand==='boom')?'aan':'');k.dataset.stand=id;b.append(k);}}
  function verfknoppen(){const r=(n,sleutel,lijst)=>rij(tekst(n),...lijst.map((c,i)=>staal(c,st[sleutel]===i,`${n} kleur ${i+1}`,()=>{st[sleutel]=i;kleuren();bewaar();Sound.play('pop');verfknoppen();})));lade(r('Muren','gevel',GEVELS),r('Dak','dak',DAKEN),r('Deur','deur',DEUREN));}
  function inrichtknoppen(){
   if(gekozen){const o=gekozen,r=rij(knop('🔄 Draai',()=>{const was=[o.r,o.x,o.z];o.r=(o.r+1)%4;const m=maten(o);o.x=Math.min(X1-m.b/2,Math.max(X0+m.b/2,o.x));o.z=Math.min(Z1-m.d/2,Math.max(Z0+m.d/2,o.z));if(!past(o)){[o.r,o.x,o.z]=was;Sound.play('fout');hint('Hier is geen ruimte om te draaien.');}else Sound.play('klik');plaats(o);kies(o);lichten();bewaar();}));
    if(M[o.t].kleur)for(const c of VERF)r.append(staal(c,(o.c||M[o.t].kleur)===c,'Kleur '+c,()=>{o.c=c;plaats(o);lichten();bewaar();Sound.play('pop');inrichtknoppen();}));
    r.append(knop('🗑️ Weg',()=>{B.ruimOp(kaart.get(o.i));kaart.delete(o.i);st.items=st.items.filter(p=>p!==o);kies(null);lichten();bewaar();Sound.play('klik');inrichtknoppen();}),knop('✓ Klaar',()=>{kies(null);inrichtknoppen();},'aan'));return lade(kop(M[o.t].n+' · sleep om te verplaatsen'),r);}
   const k=rij(...GROEPEN.map(([id,t])=>{const b=knop(t,()=>{tab=id;Sound.play('klik');inrichtknoppen();$('.th-rij.tegels')?.scrollTo(0,0);},tab===id?'aan':'');b.dataset.groep=id;return b;}),knop('↺ Opnieuw',()=>{if(!confirm('Wil je je huis weer inrichten zoals in het begin?'))return;st=R.standaard(st.sfeer);bouw();alles();wezens.forEach(vrijePlek);vrijePlek(bs);bewaar();}));k.classList.add('kasten');
   if(tab==='muur'){const kies2=rij(tekst('Kamer'),...['Woonkamer','Slaapkamer'].map((n,i)=>knop(n,()=>{kamer=i;inrichtknoppen();},kamer===i?'aan':'')),tekst('Behang'),...PATRONEN.map((n,i)=>knop(n,()=>{st.patroon=i;bouw();lichten();bewaar();Sound.play('pop');inrichtknoppen();},st.patroon===i?'aan':'')));
    const r=(n,s,lijst)=>rij(tekst(n),...lijst.map((c,i)=>staal(c,st[s][kamer]===i,`${n} kleur ${i+1}`,()=>{st[s][kamer]=i;kleuren();bewaar();Sound.play('pop');inrichtknoppen();})));return lade(k,kies2,r('Muur','muur',MUREN.map(m=>m[0])),r('Vloer','vloer',VLOEREN));}
   const p=platen[st.sfeer]=platen[st.sfeer]||B.plaatjes(Object.keys(M)),t=rij(...Object.keys(M).filter(id=>M[id].v===tab).map(id=>{const b=document.createElement('button');b.type='button';b.className='th-tegel';b.dataset.meubel=id;b.innerHTML=`<img alt="" src="${p[id]}">${M[id].n}`;b.onclick=()=>erbij(id);return b;}));t.classList.add('tegels');lade(k,t);}
  function erbij(t){if(t==='boom'&&st.items.some(o=>o.t==='boom'))return hint('Je hebt al een kerstboom. Sleep hem naar een nieuw plekje.');if(st.items.length>=R.MAX)return hint('Je huis staat helemaal vol! Haal eerst iets weg.');
   // Een boom van zolder houdt zijn plaats in de voorraad: haal hem terug in plaats van een tweede te maken.
   const z=t==='boom'?st.zolder.findIndex(o=>o.t==='boom'):-1,o=z>=0?st.zolder[z]:{i:R.nieuwNummer(st),t,x:0,z:0,r:0},p=R.plek(st.items,o,pan.x,pan.z);if(!p){Sound.play('fout');return hint('Er is geen plek meer. Haal eerst iets weg.');}if(z>=0)st.zolder.splice(z,1);o.x=p.x;o.z=p.z;st.items.push(o);plaats(o);kies(o);lichten();bewaar();Sound.play('pop');inrichtknoppen();hint(M[t].n+' staat klaar. Sleep hem waar je wilt.');}
  function sfeerknoppen(){lade(kop('Hoe ziet je huis er vandaag uit?'),rij(...R.SFEREN.map(id=>{const b=knop(`<i>${SFEREN[id].e}</i> ${SFEREN[id].n}`,()=>kiesSfeer(id),st.sfeer===id?'aan':'');b.dataset.sfeer=id;return b;}),...(st.items.some(o=>o.t==='boom')?[knop('🌟 Boom versieren',()=>zet('boom'))]:[])));}
  function kiesSfeer(id){if(id===st.sfeer)return;const u=R.wissel(st,id);HouseUI.speel(false);bouw();alles();wezens.forEach(vrijePlek);vrijePlek(bs);bewaar();Sound.play('tada');feest(innerWidth/2,innerHeight*.35,50);sfeerknoppen();
   hint(u.weg?'De kerstspullen staan veilig op zolder. Met kerst komen ze terug.':u.terug?(u.blijft?'Kerst! Voor '+u.blijft+' ding(en) was geen plek; die liggen nog op zolder.':'De kerstspullen zijn weer van zolder gehaald!'):`Je huis is nu in ${SFEREN[id].n.toLowerCase()}-stijl.`,5000);}
  function boomknoppen(){lade(rij(...[['bal','🔴 Bal'],['ster','⭐ Ster'],['strik','🎀 Strik'],['hart','❤️ Hart'],['stok','🍬 Zuurstok']].map(([v,t])=>knop(t,()=>{gereed=v;Sound.play('klik');boomknoppen();},gereed===v?'aan':''))),
   rij(...['#c2304a','#e9b949','#8e6cc9','#5f93c9','#4d9d6b','#ff8fab','#f4f2fb'].map(k=>staal(k,hkleur===k,'Kleur '+k,()=>{hkleur=k;Sound.play('klik');boomknoppen();})),knop(st.kaal?'🔴 Ballen terug':'🧹 Lege boom',()=>{if(!st.kaal)st.hangers=[];st.kaal=!st.kaal;const g=[...kaart.values()].find(g=>g.userData.boom);versierBoom(g);bewaar();boomknoppen();}),knop('✓ Klaar',()=>zet('sfeer'),'aan')));}
  function zet(s){const was=stand;if(s==='boom'&&!st.items.some(o=>o.t==='boom'))return;stand=s;kies(null);$('.th-lade').hidden=true;const z=$('.th-extra');z.hidden=s!=='wonen'&&s!=='inrichten';
   if(was==='buiten'&&s!=='buiten')Sound.play('ding');if(s!=='wonen')wezens.forEach(w=>{w.pad=[];w.doel=null;if(s==='inrichten'||s==='sfeer')sta(w);});gloed.visible=false;
   if(s==='wonen'){wezens.forEach(w=>{if(!w.zit)vrijePlek(w);});vrijePlek(bs);hint(gezin.length?'Tik op de vloer om te lopen, op een meubel of op iemand van je gezin.':'Tik op de vloer om te lopen, of op een meubel. Met Gezin maak je een papa, mama, broertje of zusje.',gezin.length?3800:5500);}
   if(s==='inrichten'){pan={x:Math.max(-4,Math.min(4,wezens[actief].x)),z:0};inrichtknoppen();hint('Sleep een meubel naar een nieuw plekje. Tik erop om te draaien of te kleuren.');}
   if(s==='sfeer')sfeerknoppen();
   if(s==='boom'){boomknoppen();hint('Tik op de boom om iets op te hangen. Tik op een versiering om hem weg te halen.');}
   if(s==='buiten')hint('Welkom thuis! Tik op het huis om naar binnen te gaan.');knoppen();}
  const z=$('.th-extra'),zoom=()=>{z.textContent=overzicht?'🔎':'🔍';z.setAttribute('aria-label',overzicht?'Volg mijn poppetje':'Hele huis bekijken');};zoom();z.onclick=()=>{overzicht=!overzicht;zoom();};

  // --- lus ---
  function tick(now,dt){
   const wil=stand==='buiten'?0:1;open+=(wil-open)*(U.rustig?1:1-Math.pow(.01,dt));if(Math.abs(wil-open)<.002)open=wil;dak.position.y=open*11;dak.visible=open<.97;gevel.position.y=-open*3.4;gevel.visible=open<.99;rook.forEach((r,i)=>{const t=(now/3500+i/5)%1;r.visible=open<.03;r.position.set(-2.3+Math.sin(t*5+i)*.2,6.3+t*2,-1.9);r.scale.setScalar(.15+t*.4);r.material.opacity=.5*(1-t);});
   const muziekAan=HouseUI.speelt();
   if(gezichten.length){const [c,lid]=gezichten.shift();try{c.getContext('2d').drawImage(Familie.portret(lid),0,0);}catch(e){console.error(e);}}
   let bouwt=false;wezens.forEach((w,i)=>{let gaat=false;if(!w.er){if(bouwt)return;bouwt=w.er=true;}/* één figuur per beeld opbouwen, zodat de deur vlot opengaat */
    if(i!==actief&&stand==='wonen'&&!w.pad.length&&(w.wacht-=dt)<0){w.wacht=6+Math.random()*7;const o=st.items.filter(o=>M[o.t].doe==='zit');if(!w.zit&&o.length&&Math.random()<.5)naar(w,kiesUit(o));else for(let k=0;k<8;k++)if(loop(w,Math.round((Math.random()*8-4)/S)*S,Math.round((Math.random()*5-2)/S)*S))break;}
    if(w.pad.length){gaat=true;let n=dt*2.7;while(n>0&&w.pad.length){const q=w.pad[0],dx=q.x-w.x,dz=q.z-w.z,d=Math.hypot(dx,dz);if(d<=n){w.x=q.x;w.z=q.z;w.pad.shift();n-=d;}else{w.x+=dx/d*n;w.z+=dz/d*n;n=0;}}if(!w.pad.length){if(i===actief)gloed.visible=false;if(w.doel)aangekomen(w);}}
    w.werk=Math.max(0,(w.werk||0)-dt);w.dans=Math.max(0,(w.dans||0)-dt);w.draai=Math.max(0,(w.draai||0)-dt*.9);const z=w.zit,muziek=muziekAan&&!gaat&&!z,dans=w.dans>0||muziek?Math.floor(now/620+i)%4:-1;
    w.h.visible=stand!=='buiten'||open>.5;w.h.rotation.set(0,0,0);w.h.position.set(0,0,0);
    if(z?.lig){w.a.update(w.p,new T.Vector3(),{now});w.a.root.rotation.y=0;w.h.quaternion.setFromEuler(new T.Euler(0,z.r,0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)));const l=1.5*w.a.tall-.88;w.h.position.set(z.x+Math.sin(z.r)*l,.52,z.z+Math.cos(z.r)*l);}/* hoofd op het kussen, hoe lang iemand ook is */
    else if(z){w.a.update(w.p,new T.Vector3(z.x,z.y,z.z),{sitting:true,now});w.a.root.rotation.y=z.r;if(z.hob){const g=kaart.get(z.o.i)?.userData.wieg,k=Math.sin(now*.004)*.16;if(g)g.rotation.x=k;w.a.root.rotation.set(0,z.r,0);w.a.root.position.y=z.y+Math.abs(k)*.1;}}
    else{w.a.update(w.p,new T.Vector3(w.x,.03,w.z),{moving:gaat,working:w.werk>0,dance:dans,now});if(!gaat&&w.kijk!==undefined&&w.werk>0)w.a.root.rotation.y=w.kijk;if(w.draai>0)w.a.root.rotation.y=w.kijk+w.draai*Math.PI*4;if(muziek)w.a.root.position.y+=Math.abs(Math.sin(now*.005+i))*.06;}});
   bs.blij=Math.max(0,bs.blij-dt);const a=wezens[actief],ver=Math.hypot(a.x-bs.x,a.z-bs.z);let bl=false;if(ver>2.4&&!a.zit&&stand==='wonen'){bl=true;const nx=bs.x+(a.x-bs.x)/ver*dt*2,nz=bs.z+(a.z-bs.z)/ver*dt*2;if(loopbaar(nx,nz)){bs.x=nx;bs.z=nz;}else if(loopbaar(nx,bs.z))bs.x=nx;else if(loopbaar(bs.x,nz))bs.z=nz;else bl=false;beest.rotation.y=Math.atan2(a.x-bs.x,a.z-bs.z);}
   beest.visible=stand!=='buiten'||open>.5;beest.position.set(bs.x,.03+(bs.blij>0?Math.abs(Math.sin(now*.012))*.2:bl?Math.abs(Math.sin(now*.014))*.05:0),bs.z);beest.userData.staart.rotation.y=Math.sin(now*(bs.blij>0?.02:.005))*.5;
   for(const g of kaart.values()){const u=g.userData;if(u.deken)u.deken.scale.y=wezens.some(w=>w.zit?.lig&&w.zit.o===u.o)?1.36:1;if(u.vuur?.visible)B.flakker(u.vuur,now);if(u.trein&&!u.o.uit&&!U.rustig)u.trein.rotation.y=now*.0009;if(u.plaat&&muziekAan)u.plaat.rotation.y=now*.003;if(u.boom&&!U.rustig)u.boom.top.rotation.y=now*.0008;
    if(u.vissen){u.blij=Math.max(0,(u.blij||0)-dt);const v=u.blij>0?.004:.0012;u.fase=(u.fase||0)+dt*1000*v;u.vissen.children.forEach((f,i)=>{const t=u.fase+i*2.1;f.position.x=Math.sin(t)*.34;f.rotation.y=Math.cos(t)>0?0:Math.PI;f.position.y=.78+i%2*.1+Math.sin(t*1.7)*.03;});}if(u.prog?.visible&&!U.rustig)u.prog.position.x=Math.sin(now*.0012)*.12;}
   lVuur.intensity=(lVuur.userData.i||0)*(.88+.14*Math.sin(now*.013)*Math.sin(now*.007));B.knipper(U.rustig?0:now);gloed.scale.setScalar(1+.15*Math.sin(now*.006));if(kader.visible)kader.material.opacity=.4+.15*Math.sin(now*.005);
   camera(dt);re.render(sc,cam);}
  if(cb.stand==='wonen')open=1;zet(cb.stand||'buiten');maat();U.lus(tick);bewaar();
  api={zet,op,past,kaart,wezens,kiesSfeer,staat:()=>st,stand:()=>stand,calls:()=>re.info.render.calls,geheugen:()=>[re.info.memory.geometries,re.info.memory.textures],opruimen:()=>{wezens.forEach(w=>w.a.dispose());[...kaart.values()].forEach(B.ruimOp);for(const g of [buiten,huis,gevel,dak])B.ruimOp(g);fotoWeg();rook.forEach(r=>r.material.dispose());eigenVerf.forEach(m=>m.dispose());for(const m of [gloed,kader]){m.geometry.dispose();m.material.dispose();}zon.shadow.map?.dispose();}};
  });
  return {stop(){if(api)bewaar();api?.opruimen();U.sluit(scene);api=null;},debug:()=>api&&{ready:true,avatar:api.wezens[0].a.debug(),...api}};
 }
 return {show,hide,kleuren:st=>({gevel:GEVELS[st?.gevel]||GEVELS[0],dak:DAKEN[st?.dak]||DAKEN[0],deur:DEUREN[st?.deur]||DEUREN[0],muur:MUREN[st?.muur?.[0]]||MUREN[0],vloer:VLOEREN[st?.vloer?.[0]]||VLOEREN[0]}),debug:()=>spel?.debug()||{ready:false}};
})();
