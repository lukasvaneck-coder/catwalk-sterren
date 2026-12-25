/* Het Kerstboomhuis: wonen in een reuzenkerstboom. Iedere kerstbal is een kamer; een klusje levert een ster op en opent de volgende bal. */
const TreeHouse=(()=>{
 const B=HouseKit;let spel=null;
 function show(profile,callbacks){hide();HouseRules.migrate(profile);spel=maak(profile,callbacks);}
 function hide(){if(!spel)return;const s=spel;spel=null;s.stop();}
 function maak(P,cb){
  let api=null,scene=null,vuurwerk=0;const U=HouseUI.open(document.querySelector('#boomhuis'),{label:'Een reuzenkerstboom om in te wonen. Veeg om te draaien, tik op een kerstbal om naar binnen te gaan.',terug:()=>cb.exit(),laden:'🌲 De kerstboom groeit…'});if(!U)return {stop(){},debug:()=>({ready:false})};const {$,hint,knop,feest,re}=U;
  U.klaar(()=>{
 const T=B.T,{box,ball,cyl,mat,gloei}=B,TAU=Math.PI*2,R=1.7,VL=-.62*R,H=18.5,stil=U.rustig;
 const info=[['🔥','Haardkamer','#c2304a'],['🛏️','Slaapnest','#7d62c4'],['🍪','Koekjesbakkerij','#e0943f'],['👗','Kleedkamer','#d9729c'],['🔔','Muziekkamer','#3f8f7a'],['⭐','Sterrenkamer','#4470bd']];
 const het=i=>(i===1?'het ':'de ')+info[i][1];const tinten=['#f0c9a8','#c9b4ea','#a9d1c0','#f2bfd0','#a9c8ec','#f3e2ae'];
 const st=P.boomhuis,bewaar=()=>cb.save(),sterren=()=>st.ster.reduce((a,b)=>a+b,0);

 const host=U.host;B.zetSfeer('kerst');
 const sc=scene=new T.Scene();sc.background=new T.Color('#1c2453');sc.fog=new T.Fog('#2b3770',45,120);const cam=new T.PerspectiveCamera(40,1,.1,240);
 const hemi=new T.HemisphereLight('#dfe4ff','#6d5c86',1.75),maanl=new T.DirectionalLight('#fff0dd',1.5);sc.add(hemi,maanl,maanl.target);maanl.castShadow=true;maanl.shadow.mapSize.set(2048,2048);Object.assign(maanl.shadow.camera,{left:-11,right:11,top:14,bottom:-14,near:1,far:60});maanl.shadow.bias=-.0008;maanl.shadow.normalBias=.04;
 const warm=new T.PointLight('#ffb765',0,6,1.5),vuurl=new T.PointLight('#ff8a3a',0,4,1.5);sc.add(warm,vuurl);

 // --- boom en omgeving ---
 const straal=y=>3.7*Math.max(0,1-y/H)+.3,hoek=u=>.35+u*1.83,hoogte=u=>2.75+u*2.62,afst=u=>straal(hoogte(u)-1)+R+.15;
 const wereld=new T.Group();sc.add(wereld);const wit=mat('#c3d1fb',{r:1});
 (()=>{const g=wereld,v=new T.Mesh(new T.CircleGeometry(110,64),mat('#93a8e6',{r:1}));v.rotation.x=-Math.PI/2;v.position.y=-.35;v.receiveShadow=true;g.add(v);const heuvel=ball(g,wit,0,-1.35,0,10,.16,1);heuvel.castShadow=false;
  cyl(g,'#7a5138',0,.8,0,1.05,2.4,.8);const n=11;for(let i=0;i<n;i++){const y=.9+i*1.58,r=straal(y)*1.02,k=B.kegel(g,i%2?'#2f6d50':'#387c5b',0,y+1.15,0,r,2.6,22);k.rotation.y=i;const m=Math.round(8+r*4.6);for(let j=0;j<m;j++){const a=j/m*TAU+i*.7;ball(g,j%3?'#418a65':'#357656',Math.cos(a)*r*.94,y-.1,Math.sin(a)*r*.94,.24+r*.055,.62);if(j%2)ball(g,wit,Math.cos(a)*r*.93,y+.09,Math.sin(a)*r*.93,.17+r*.035,.4).castShadow=false;}
   for(let j=0;j<m/2;j++){const a=j/(m/2)*TAU+i*1.9+.2;ball(g,mat([B.kleuren.rood,B.kleuren.goud,'#ded8f6','#8e6cc9'][(i+j)%4],{r:.22,m:.25}),Math.cos(a)*r*1.02,y-.36,Math.sin(a)*r*1.02,.15);}}
  const d=new T.Group(),a=hoek(-.95);d.position.set(Math.sin(a)*3.95,-.05,Math.cos(a)*3.95);d.rotation.y=a;g.add(d);box(d,'#fff3df',0,.85,0,1.3,1.8,.5,.12);box(d,'#c2304a',0,.78,.2,.98,1.55,.2,.08);B.krans(d,0,1.15,.36,.24);ball(d,B.kleuren.goud,.34,.72,.33,.05);box(d,wit,0,1.8,.05,1.6,.2,.8,.1);
  const huisje=(x,z,s,k)=>{const h=new T.Group();h.position.set(x,-.35,z);h.scale.setScalar(s);h.rotation.y=Math.atan2(-x,-z);g.add(h);box(h,k,0,.9,0,2.2,1.8,2);const t=B.kegel(h,wit,0,2.5,0,1.95,1.5,4);t.rotation.y=Math.PI/4;for(const q of [-.55,.55])box(h,gloei('#ffd27c',1.3),q,1,1.01,.5,.6,.06);box(h,'#6e4631',0,.5,1.01,.45,1,.08);};
  for(let i=0;i<11;i++){const a=i/11*TAU+.2,q=19+i%3*5;huisje(Math.sin(a)*q,Math.cos(a)*q,1+i%2*.3,['#d98f7d','#a9c4b0','#c5b3dc','#e8c890'][i%4]);}
  for(let i=0;i<34;i++){const a=i*2.4,q=15+i%6*6.2,s=1+i%3*.5,x=Math.sin(a)*q,z=Math.cos(a)*q;for(let k=0;k<3;k++){B.kegel(g,'#2b5c66',x,.5+k*1*s,z,(1.15-k*.28)*s,1.7*s,10).castShadow=false;}B.kegel(g,wit,x,.5+2.35*s,z,.42*s,.8*s,10).castShadow=false;}
  for(let i=0;i<9;i++)B.pakje(g,Math.sin(i*.7+2.2)*(5.3+i%3*.7),Math.cos(i*.7+2.2)*(5.3+i%3*.7),.75+i%3*.25,i,-.05);
  const p=B.maak('sneeuwpop');p.position.set(-3.6,0,6.2);p.scale.setScalar(1.35);p.rotation.y=-.4;g.add(p);})();
 // wenteltrap
 const trappad=u=>{const a=hoek(u),y=hoogte(u)+VL,q=straal(y)+.95;return new T.Vector3(Math.sin(a)*q,y,Math.cos(a)*q);};
 const kamerpos=i=>new T.Vector3(Math.sin(hoek(i))*afst(i),hoogte(i),Math.cos(hoek(i))*afst(i));
 (()=>{const pts=[];for(let u=-.93;u<=5;u+=.0355){const p=trappad(u);if([0,1,2,3,4,5].some(i=>p.distanceTo(kamerpos(i))<R+.62)){pts.push(null);continue;}if(p.y<-.1)continue;const t=new T.Group();t.position.copy(p);t.rotation.y=hoek(u);wereld.add(t);box(t,'#b98058',0,-.07,0,.32,.1,.95,.03);box(t,wit,0,-.005,.36,.3,.04,.2,.02);cyl(t,'#fff3df',0,.24,.44,.02,.55);const a=hoek(u),q=Math.hypot(p.x,p.z)+.44;pts.push([Math.sin(a)*q,p.y+.52,Math.cos(a)*q]);}
  let r=[];for(const p of [...pts,null]){if(p)r.push(p);else{if(r.length>3)B.snoer(wereld,r,r.length,{r:.045,bont:false});r=[];}}})();
 const vastSnoer=B.snoeren.map(s=>s.groep);vastSnoer.forEach(s=>B.bundel(s));B.bundel(wereld,vastSnoer);
 // boomlampjes: per verdiende ster gaat een deel branden
 const lichtring=[];for(let k=0;k<6;k++){const p=[];for(let i=0;i<=46;i++){const t=(k+i/46)/6,y=.9+t*16.6,a=t*TAU*6.4,q=straal(y-.35)+.24;p.push([Math.sin(a)*q,y,Math.cos(a)*q]);}const s=B.snoer(sc,p,40,{r:.085});B.bundel(s.groep);lichtring.push(s);}
 const piekM=new T.MeshStandardMaterial({color:'#e9b949',emissive:'#ffcf5a',emissiveIntensity:.05,roughness:.35}),piek=B.ster(sc,piekM,0,H+.75,0,1.05);
 const lucht=(()=>{const p=[];for(let i=0;i<420;i++){const a=i*2.4,h=8+(i*37%90),q=120;p.push(Math.sin(a)*q,h,Math.cos(a)*q);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const o=new T.Points(g,new T.PointsMaterial({color:'#fff',size:2.2,sizeAttenuation:false,fog:false}));sc.add(o);return o;})();

 // --- kamers ---
 const kamers=[];const doos=(g,id,x,z,r=0,s=.6,c)=>{const o=B.maak(id,c);o.position.set(x,VL,z);o.rotation.y=r;o.scale.setScalar(s);g.add(o);return o;};
 function plop(o){o.userData.plop=1;const w=o.scale.clone();o.userData.maat=o.userData.maat||w;}
 const bouw=[
  g=>{const h=doos(g,'haard',0,-.72,0,.68),f=h.userData.vuur;f.scale.setScalar(.001);const stoel=doos(g,'stoel',.92,-.12,-.75,.56);doos(g,'kleed',0,.3,0,.52);const p=[0,1,2].map(i=>{const q=new T.Group();g.add(q);q.position.set(-1.02+i*.27,VL,-.28+i*.19-(i===2?.05:0));B.pakje(q,0,0,.27-.03*i,i);return q;});const speel=['paard','trein','mand'];
   return {stap:[{t:'Tik drie keer op de haard om het vuur aan te steken.',n:3,d:()=>h,doe:i=>{f.scale.setScalar([.5,.95,1.4][i]);}},{t:'Pak de drie cadeautjes uit!',n:3,d:i=>p[i],doe:i=>{p[i].clear();const o=B.maak(speel[i]);o.scale.setScalar(i===1?.17:.3);p[i].add(o);plop(p[i]);}}],vuur:f,na:()=>{f.visible=!f.visible;return f.visible?'Lekker warm bij het vuur!':'Het vuur is uit.';}};},
  g=>{const b=doos(g,'bed',.05,-.55,Math.PI/2,.62,'#7d62c4'),l=doos(g,'lamp',-1.08,-.1,0,.62),s=[];for(let i=0;i<5;i++){const x=-.86+i*.43,y=.62+.36*Math.cos(x*1.4),o=B.ster(g,new T.MeshStandardMaterial({color:'#8b7ab8',emissive:'#ffd766',emissiveIntensity:0,transparent:true,opacity:.6}),x,y,.12,.14);cyl(g,'#fff3df',x,y+.32,.12,.007,.4).castShadow=false;s.push(o);}const r=doos(g,'kleed',.1,.42,0,.4,'#e6b7c6');
   return {stap:[{t:'Tik op de vijf sterren zodat ze gaan gloeien.',n:5,d:i=>s[i],doe:i=>{s[i].material.emissiveIntensity=1.1;s[i].material.color.set('#ffd766');s[i].material.opacity=1;plop(s[i]);}},{t:'Doe nu het lampje uit. Welterusten!',n:1,d:()=>l,doe:()=>{l.userData.kap.emissiveIntensity=0;kamers[1].donker=true;}}],bed:b,na:()=>{const d=kamers[1].donker=!kamers[1].donker;l.userData.kap.emissiveIntensity=d?0:.9;return d?'Welterusten!':'Goedemorgen!';}};},
  g=>{const t=new T.Group();g.add(t);box(t,'#a8704a',0,VL+.42,-.28,1.75,.08,.5);for(const x of [-.75,.75])box(t,'#a8704a',x,VL+.2,-.28,.09,.4,.4);const k=new T.Group();g.add(k);k.position.set(0,0,0);cyl(k,'#5f93c9',-.55,VL+.55,-.22,.13,.18,.21);ball(k,'#e8c48e',-.55,VL+.64,-.22,.18,.45);const lep=cyl(k,'#a8704a',-.47,VL+.8,-.22,.02,.4);lep.rotation.z=-.35;
   const c=new T.Group();g.add(c);c.position.set(.22,.02,-.22);const kk='#b87440';ball(c,kk,0,.42,0,.27,1,.28);ball(c,kk,0,-.02,0,.29,1.2,.26);for(const d of [-1,1]){const a=ball(c,kk,d*.32,.1,0,.12,2,.55);a.rotation.z=d*1.15;const b=ball(c,kk,d*.15,-.42,0,.13,1.7,.5);b.rotation.z=d*.2;ball(c,'#3a2a33',d*.09,.47,.075,.025);}for(let i=0;i<5;i++)ball(c,'#fff',-.1+i*.05,.33-Math.sin(i/4*Math.PI)*.035,.075,.016);c.scale.setScalar(.001);
   const w=[[0,.13],[0,-.02],[0,-.17],[-.38,.2],[.38,.2],[-.17,-.52],[.17,-.52]].map(([x,y])=>{const o=ball(c,new T.MeshStandardMaterial({color:'#fff3df',transparent:true,opacity:.35}),x,y,.1,.065);return o;});
   const o=new T.Group();g.add(o);box(o,'#d8e2dc',-1.02,VL+.42,-.62,.55,.84,.4);box(o,gloei('#ffb44f',.9),-1.02,VL+.34,-.4,.38,.32,.05);
   return {stap:[{t:'Roer het beslag: tik drie keer op de kom.',n:3,d:()=>k,doe:i=>{lep.rotation.y+=1.2;plop(k);if(i===2)c.scale.setScalar(1);if(i===2){c.userData.maat=null;plop(c);}}},{t:'Versier de peperkoekpop met zeven snoepjes!',n:7,d:i=>w[i],doe:i=>{w[i].material.color.set(['#d8434f','#4d9d6b','#efc04f','#8e6cc9','#5f93c9','#ff8fab','#fff'][i]);w[i].material.opacity=1;plop(w[i]);}}],na:()=>{w.forEach((o,i)=>o.material.color.setHSL(Math.random(),.65,.6));plop(c);return 'Nieuwe snoepkleurtjes!';}};},
  g=>{const k=doos(g,'kast',-.58,-.62,.15,.66),s=new T.Group();g.add(s);s.position.set(.72,VL,-.45);s.rotation.y=-.35;const r=B.ring(s,B.kleuren.goud,0,.72,0,.4,.045);r.scale.y=1.6;const m=cyl(s,mat('#cfe4f0',{m:.4,r:.15}),0,.72,-.01,.39,.02);m.rotation.x=Math.PI/2;m.scale.z=1.6;box(s,'#a8704a',0,.03,0,.6,.06,.3);B.strik(s,B.kleuren.rood,0,1.42,.06,1.1);doos(g,'kleed',.05,.3,0,.45,'#e6b7c6');
   return {stap:[{t:'Tik op de kast en pas drie kerstoutfits.',n:3,d:()=>k,doe:(i,stil2)=>{if(!stil2)omkleden();}},{t:'Kijk in de spiegel en maak een draai!',n:1,d:()=>s,doe:(i,q)=>{if(!q)draai=1;}}],na:o=>{if(o===s){draai=1;return 'Wat zie je er mooi uit!';}omkleden();return 'Een nieuwe kerstoutfit!';}};},
  g=>{doos(g,'tv',0,-.8,0,.7);box(g,'#a8704a',0,.74,.02,2.3,.07,.07);const noten='CDEG',b=[...noten].map((n,i)=>{const o=new T.Group(),s=1.15-i*.12;o.position.set(-.78+i*.52,.7,.02);g.add(o);const m=new T.MeshStandardMaterial({color:['#d8434f','#efc04f','#4d9d6b','#6f9fe0'][i],roughness:.3,metalness:.2,emissive:'#fff0b0',emissiveIntensity:0});cyl(o,'#fff3df',0,-.08,0,.01,.18);const k=cyl(o,m,0,-.32,0,.2*s,.32*s,.09*s);k.material=m;const r=cyl(o,m,0,-.32-.17*s,0,.22*s,.045);r.material=m;ball(o,B.kleuren.goud,0,-.32-.22*s,0,.05);o.userData.m=m;o.userData.n=n;return o;});const lied='EEEEEEEGCDE';
   const klok=(o,zacht)=>{if(zacht)return;HouseUI.noot(HouseUI.N[o.userData.n],0,1.1,.15);o.userData.zwaai=1;};
   return {bellen:b,stap:[{t:'Tik steeds op de bel die oplicht. Herken je het liedje?',n:11,d:i=>b[noten.indexOf(lied[i])],doe:(i,q)=>klok(b[noten.indexOf(lied[i])],q)}],na:o=>{if(b.includes(o)){klok(o);return '';}HouseUI.speel(!HouseUI.speelt(),'kerst');return HouseUI.speelt()?'🎵 Dansen maar!':'De muziek is uit.';}};},
  g=>{const v=new T.Group();g.add(v);v.position.set(-.72,VL,-.4);for(const a of [0,2.1,4.2]){const p=cyl(v,'#a8704a',Math.cos(a)*.16,.32,Math.sin(a)*.16,.025,.68);p.rotation.set(Math.sin(a)*-.3,0,Math.cos(a)*.3);}const b=cyl(v,'#4470bd',0,.8,.05,.1,.7,.14);b.rotation.set(.9,0,-.4);const s=new T.Group();g.add(s);s.position.set(.1,VL,-.62);cyl(s,'#fff3df',0,.12,0,.33,.24,.27);const m=new T.MeshStandardMaterial({color:'#b09a5e',emissive:'#ffcf5a',emissiveIntensity:0,roughness:.35}),q=B.ster(s,m,0,.66,0,.34);
   return {stap:[{t:'De boomster is dof. Poets hem met vijf tikken!',n:5,d:()=>s,doe:i=>{m.emissiveIntensity=(i+1)*.2;m.color.set('#e9b949');q.scale.setScalar(.34+.03*i);plop(s);}},{t:'Kijk door de sterrenkijker!',n:1,d:()=>v,doe:(i,z)=>{if(!z)finale();}}],na:o=>{if(o===v){finale();return 'Vuurwerk boven de kerstboom!';}plop(s);return 'Wat glimt hij mooi!';}};}];
 info.forEach(([,naam,kleur],i)=>{const g=new T.Group();g.position.copy(kamerpos(i));g.rotation.y=hoek(i);sc.add(g);
  const schil=(rr,m,o=.93)=>{const s=new T.Mesh(new T.SphereGeometry(rr,48,28,0,TAU,o,Math.PI-o),m);s.rotation.x=Math.PI/2;s.receiveShadow=true;return s;};
  const buiten=schil(R,mat(kleur,{r:.25,m:.2})),wm=new T.MeshStandardMaterial({color:tinten[st.kl[i]],side:T.BackSide,roughness:.95}),binnen=schil(R*.975,wm);buiten.castShadow=true;g.add(buiten,binnen);
  const vast=new T.Group();g.add(vast);const o=.93;B.ring(vast,B.kleuren.goud,0,0,R*Math.cos(o),R*Math.sin(o),.055);const vl=cyl(vast,'#c08a60',0,VL-.045,0,R*.775,.09);vl.receiveShadow=true;for(let k=0;k<7;k++)box(vast,'#a87450',-1.1+k*.36,VL+.002,0,.012,.006,2*Math.sqrt(Math.max(0,1.7-(-1.1+k*.36)**2)),.002).castShadow=false;
  cyl(vast,B.kleuren.goud,0,R+.09,0,.27,.26,.23);const oog=B.ring(vast,B.kleuren.goud,0,R+.33,0,.14,.035);cyl(vast,'#f5d27a',0,R+.95,-.0,.022,1.1);B.strik(vast,'#c2304a',0,R+.16,.27,1.7);B.slinger(vast,-1.02,1.02,.98,.42,3);
  const raam=new T.Group();raam.position.set(0,.33,-R*.86);vast.add(raam);cyl(raam,'#fff3df',0,0,0,.42,.08).rotation.x=Math.PI/2;cyl(raam,mat('#2f4486',{e:'#2c4580',i:.6}),0,0,.03,.35,.06).rotation.x=Math.PI/2;box(raam,'#fff3df',0,0,.07,.045,.7,.03);box(raam,'#fff3df',0,0,.07,.7,.045,.03);
  const rand=[];for(let k=0;k<=36;k++){const a=k/36*TAU;rand.push([Math.cos(a)*R*Math.sin(o)*1.05,Math.sin(a)*R*Math.sin(o)*1.05,R*Math.cos(o)+.03]);}const s=B.snoer(vast,rand,28,{r:.04});B.bundel(s.groep);B.bundel(vast,[s.groep]);
  const inhoud=new T.Group();g.add(inhoud);const k=bouw[i](inhoud);k.stap.forEach((q,si)=>{for(let j=0;j<q.n;j++){const d=q.d(j);d.userData.raak=true;}});
  const dm=mat(kleur,{r:.18,m:.3}),dicht=new T.Mesh(new T.SphereGeometry(R*1.03,48,32),dm);dicht.castShadow=true;g.add(dicht);const vr=new T.Group();g.add(vr);for(let q=0;q<5;q++){const a=q/5*TAU;B.ster(vr,B.kleuren.goud,Math.cos(a)*.92,Math.sin(a)*.92,1.32,.13).rotation.y=0;}const slot=B.strik(vr,'#fff3df',0,.12,1.72,5);
  Object.assign(k,{i,naam,g,wm,inhoud,dicht,vr,si:0,n:0,opent:i<st.open?0:1});kamers.push(k);if(st.ster[i]){k.stap.forEach(q=>{for(let j=0;j<q.n;j++)q.doe(j,true);});k.si=k.stap.length;}g.userData.kamer=i;});
 // Meubels samenvoegen gebeurt in HouseKit; de rest van de kamer is klein genoeg.

 // --- bewoners ---
 const wezens=[P,...cb.gasten()].slice(0,2).map(HouseUI.bewoner).map((p,i)=>{const a=Avatar3D.create(),h=new T.Group();h.scale.setScalar(.66);sc.add(h);h.add(a.root);return{p,a,h};});let actief=0,draai=0;
 function omkleden(){const w=wezens[actief];HouseUI.omkleden(w.p,'kerst');draai=.6;gezichten();}
 let waar=Math.min(st.open-1,5),reis=null; // reis: wandeling over de wenteltrap
 let beeld='boom',kh=hoek(waar)-.5,cs={a:kh,r:42,y:10,ty:8,tr:0},auto=0;
 const as=()=>innerWidth/innerHeight;
 function camera(dt,direct){const t=.364,A=as(),laag=innerHeight<480;let d;
  if(reis){const p=trappad(reis.u),q=Math.hypot(p.x,p.z);d={a:hoek(reis.u),r:q+Math.max(8,3/(t*A)),y:p.y+2.3,ty:p.y+.6,tr:q};kh=d.a;}
  else if(beeld==='boom'){const r=Math.max(12.2/t*(laag?1.08:1.02),6.9/(t*A));if(!direct&&!grijp)auto+=dt;if(auto>4&&!stil)kh+=dt*.07;d={a:kh,r,y:11,ty:A<.85?8.6:9.7,tr:0};}
  else{const p=afst(waar),r=p+Math.max(1.98/t*(laag?1.12:1.05),1.62/(t*A))+.5;d={a:hoek(waar),r,y:hoogte(waar)+.55,ty:hoogte(waar)-(laag?.75:A<.85?.5:.32),tr:p};}
  const k=direct?1:1-Math.pow(reis?.004:.02,dt);let da=d.a-cs.a;if(beeld!=='boom'||reis)da=Math.atan2(Math.sin(da),Math.cos(da));cs.a+=da*k;for(const q of ['r','y','ty','tr'])cs[q]+=(d[q]-cs[q])*k;
  cam.position.set(Math.sin(cs.a)*cs.r,cs.y,Math.cos(cs.a)*cs.r);cam.lookAt(Math.sin(cs.a)*cs.tr,cs.ty,Math.cos(cs.a)*cs.tr);const l=cs.a-.55;maanl.position.set(Math.sin(l)*24,cs.ty+17,Math.cos(l)*24);maanl.target.position.set(0,cs.ty,0);}
 function maat(){re.setSize(innerWidth,innerHeight,false);cam.aspect=as();cam.updateProjectionMatrix();}U.luister(window,'resize',()=>{maat();paneel();});
 const opsc=v=>{const p=v.clone().project(cam);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight];};

 function naarKamer(i){if(reis)return;if(i>=st.open){Sound.play('fout');kamers[i].dicht.userData.schud=1;return hint(i===st.open?'Verdien eerst de ster in '+het(st.open-1)+'.':'Deze kerstbal is nog een verrassing!');}
  if(i===waar){beeld='kamer';paneel();return;}reis={van:waar,naar:i,u:waar};beeld='kamer';$('.th-lade').hidden=true;Sound.play('klik');hint('Over de wenteltrap naar '+het(i)+'…',2000);}
 function finale(){beeld='boom';auto=0;kh=hoek(waar);paneel();Sound.play('levelup');Sound.play('applaus');hint('🌟 De hele boom straalt! Dit is jullie kerstboomhuis!',6000);let n=0;clearInterval(vuurwerk);vuurwerk=setInterval(()=>{feest(innerWidth*(.15+Math.random()*.7),innerHeight*(.12+Math.random()*.4),46);if(++n>9)clearInterval(vuurwerk);},420);}
 function tikObject(k,o,x,y){const s=k.stap[k.si];if(!s){const t=k.na?.(o);Sound.play('pop');if(t)hint(t);return;}
  const doel=s.d(k.n);if(o!==doel){const los=Array.from({length:s.n-k.n},(_,j)=>s.d(k.n+j));if(!los.includes(o)){Sound.play('klik');return hint(s.t);}
   if(k.i===4){HouseUI.noot(HouseUI.N[o.userData.n],0,.7,.1);o.userData.zwaai=1;return hint('Bijna! Tik op de bel die oplicht.');}
   // vrije volgorde: wissel het gekozen doel naar voren
   const j=Array.from({length:s.n},(_,q)=>s.d(q)).indexOf(o);k.gedaan=k.gedaan||new Set();if(k.gedaan.has(j))return;s.doe(j);k.gedaan.add(j);}
  else{k.gedaan=k.gedaan||new Set();k.gedaan.add(k.n);s.doe(k.n);}
  if(k.i!==4)Sound.play('pop');feest(x,y,8);while(k.gedaan.has(k.n))k.n++;if(k.gedaan.size>=s.n){k.si++;k.n=0;k.gedaan=null;const v=k.stap[k.si];if(v){Sound.play('ding');}else klaar(k);}paneel();bewaar();}
 function klaar(k){const eerst=!st.ster[k.i];st.ster[k.i]=1;const nw=eerst&&k.i+1===st.open&&st.open<6;if(nw)st.open++;bewaar();Sound.play('tada');feest(innerWidth/2,innerHeight*.4,70);if(st.ster.every(Boolean)&&!st.beloond){st.beloond=true;const w=cb.reward(3,'boomhuis');bewaar();cb.toast(`🌟 Alle sterren verdiend!${w?.coins?` Je krijgt ${w.coins} munten!`:''}`);}if(k.i<5)hint('⭐ Ster verdiend! '+(nw?'Er gaat een nieuwe kerstbal open.':'Goed gedaan!'),6000);}

 // --- aanraken ---
 const ray=new T.Raycaster();let grijp=null;
 U.luister(host,'pointerdown',e=>{if(!grijp)grijp={id:e.pointerId,x:e.clientX,y:e.clientY,h:kh};});
 U.luister(window,'pointermove',e=>{if(grijp?.id!==e.pointerId)return;const dx=e.clientX-grijp.x;if(Math.hypot(dx,e.clientY-grijp.y)>8)grijp.ver=true;if(grijp.ver&&beeld==='boom'){kh=grijp.h-dx/innerWidth*4.2;auto=0;}});
 const omhoog=(n,k)=>{while(n&&n.userData[k]===undefined)n=n.parent;return n;};
 function los(e){if(grijp?.id!==e.pointerId)return;const tik=!grijp.ver&&e.type==='pointerup';const dx=e.clientX-grijp.x,ver=grijp.ver;grijp=null;auto=0;if(reis)return;
  if(ver&&beeld==='kamer'&&Math.abs(dx)>70&&e.type==='pointerup'){const n=waar+(dx<0?1:-1);if(n>=0&&n<6)naarKamer(n);return;}if(!tik)return;
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  if(beeld==='boom'){const h=ray.intersectObjects([...kamers.map(k=>k.g),wereld],true).find(h=>h.object.visible&&h.object.parent.visible);const n=h&&omhoog(h.object,'kamer');if(n)naarKamer(n.userData.kamer);return;}
  const k=kamers[waar],w=wezens[actief];for(const v of wezens)if(ray.intersectObject(v.h,true).length&&!k.stap[k.si]){v.dans=2.4;Sound.play('ster');feest(e.clientX,e.clientY,12,['#ff8fab','#ffd1dc']);return;}
  for(const h of ray.intersectObject(k.inhoud,true)){const n=omhoog(h.object,'raak');if(n)return tikObject(k,n,e.clientX,e.clientY);}
  // Ruime tikzone rond het doel voor kleine vingers.
  const s=k.stap[k.si];if(s){const d=s.d(k.n),b=new T.Box3().setFromObject(d).getCenter(new T.Vector3()),[x,y]=opsc(b);if(Math.hypot(x-e.clientX,y-e.clientY)<52)tikObject(k,d,e.clientX,e.clientY);}}
 U.luister(window,'pointerup',los);U.luister(window,'pointercancel',los);

 // --- knoppen ---
 function gezichten(){const w=$('.th-wie');w.replaceChildren(...wezens.map((v,i)=>{const b=knop(U.gezicht(v.p),()=>{actief=i;Sound.play('klik');gezichten();hint(v.p.name+' is aan de beurt.');},'gezicht');b.setAttribute('aria-label','Speel met '+v.p.name);b.setAttribute('aria-pressed',i===actief);return b;}));}
 function paneel(){$('.th-titel').textContent=innerWidth<=560?'':beeld==='boom'?'Het Kerstboomhuis':info[waar][1];$('.th-extra').hidden=beeld==='boom';const b=$('.th-nav');b.replaceChildren();
  info.forEach(([e,n],i)=>{const k=knop(`<i>${i<st.open?e:'🎁'}</i>${st.ster[i]?'⭐':i<st.open?'open':'dicht'}`,()=>naarKamer(i),beeld!=='boom'&&i===waar?'aan':'');k.setAttribute('aria-label',i<st.open?n:'Verrassingsbal '+(i+1)+', nog dicht');if(i>=st.open)k.style.opacity='.65';b.append(k);});
  const l=$('.th-lade');l.hidden=beeld==='boom'||!!reis;if(l.hidden)return;l.replaceChildren();const k=kamers[waar],s=k.stap[k.si],r=document.createElement('div');r.className='th-rij';
  if(s){const h=document.createElement('h2');h.style.cssText='font-size:16px;color:var(--ink);text-align:center;margin:4px';h.textContent=s.t;const v=document.createElement('div');v.style.cssText='text-align:center;font-size:20px;letter-spacing:4px';v.textContent='●'.repeat(k.gedaan?.size||0)+'○'.repeat(s.n-(k.gedaan?.size||0));v.style.color='var(--primary)';l.append(h,v);}
  else{const h=document.createElement('h2');h.textContent='Klaar! Kies de kleur van jullie '+info[waar][1].toLowerCase();tinten.forEach((c,i)=>{const q=document.createElement('button');q.type='button';q.className='th-staal'+(st.kl[waar]===i?' aan':'');q.style.background=c;q.setAttribute('aria-label','Kleur '+(i+1));q.onclick=()=>{st.kl[waar]=i;k.wm.color.set(c);Sound.play('pop');bewaar();paneel();};r.append(q);});const v=document.createElement('div');v.style.cssText='display:flex;justify-content:center;margin-top:4px';if(innerWidth>560)v.style.cssText='display:contents';if(waar<5)v.append(knop('Volgende bal →',()=>naarKamer(waar+1),'aan'));else v.append(knop('🌲 Bekijk de boom',finale,'aan'));if(innerWidth>560)r.append(v);l.append(h,r);if(innerWidth<=560)l.append(v);}}
 $('.th-extra').onclick=()=>{if(reis)return;beeld='boom';kh=cs.a;auto=0;Sound.play('klik');paneel();hint('Veeg om de boom te draaien. Tik op een kerstbal om naar binnen te gaan.');};$('.th-extra').textContent='🌲';$('.th-extra').setAttribute('aria-label','Hele boom bekijken');
 const begin=()=>{if(!confirm('Wil je opnieuw beginnen met één open kerstbal?'))return;P.boomhuis={ster:[0,0,0,0,0,0],open:1,kl:[...st.kl],beloond:st.beloond};bewaar();show(P,cb);};const o=knop('↺',begin);o.setAttribute('aria-label','Opnieuw beginnen');$('.th-geluid').before(o);

 // --- lus ---
 const pijl=new T.Group();sc.add(pijl);const pk=B.kegel(pijl,gloei('#ffd45e',.9),0,0,.0,.09,.2,14);pk.rotation.x=Math.PI;pk.castShadow=false;const tmp=new T.Box3(),mid=new T.Vector3(),wpos=new T.Vector3();
 function tick(now,dt){
  if(reis){const w=Math.sign(reis.naar-reis.van),v=Math.max(.62,Math.abs(reis.naar-reis.van)*.4);reis.u+=w*dt*v;if((reis.naar-reis.u)*w<=0){waar=reis.naar;reis=null;wezens.forEach(w=>w.a.reset());paneel();const k=kamers[waar],s=k.stap[k.si];if(!s)hint('Welkom in '+het(waar)+'!');}}
  const k=kamers[waar];wezens.forEach((w,i)=>{w.dans=Math.max(0,(w.dans||0)-dt);w.h.rotation.set(0,0,0);w.h.position.set(0,0,0);const s=.66;
   if(reis){const p=trappad(reis.u-Math.sign(reis.naar-reis.van)*i*.07).multiplyScalar(1/s);w.a.update(w.p,p,{moving:true,now});return;}
   const slaap=waar===1&&k.donker&&i===actief,lx=slaap?0:(i===actief?-.32:.5),lz=slaap?0:(i===actief?.72:.62);
   if(slaap){w.a.update(w.p,new T.Vector3(),{now});w.a.root.rotation.y=0;w.h.position.set(.05+.62*.62,VL+.33,-.55).applyMatrix4(k.g.matrixWorld);w.h.quaternion.copy(k.g.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,Math.PI/2,0))).multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)));return;}
   wpos.set(lx,VL+.01,lz).applyMatrix4(k.g.matrixWorld);const muziek=HouseUI.speelt()||w.dans>0||(waar===4&&k.bellen.some(b=>b.userData.zwaai>.3));w.a.update(w.p,wpos.clone().multiplyScalar(1/s),{dance:muziek?Math.floor(now/600+i)%4:-1,now});
   w.a.root.rotation.y=hoek(waar)+(i===actief?.2:-.3)+(i===actief&&draai>0?draai*TAU:0);if(muziek)w.a.root.position.y+=Math.abs(Math.sin(now*.006+i))*.07;});draai=Math.max(0,draai-dt*1.1);
  kamers.forEach((q,i)=>{const wil=i<st.open&&!(reis&&i===reis.naar&&q.opent===1&&Math.abs(reis.u-i)>.45)?0:1;if(q.opent>wil){if(q.opent===1&&(beeld!=='kamer'||reis||waar===i))q.start=true;if(q.start)q.opent=Math.max(0,q.opent-dt*.9);}const f=q.opent;q.dicht.visible=q.vr.visible=f>.01;q.inhoud.visible=f<1;const sch=q.dicht.userData.schud=Math.max(0,(q.dicht.userData.schud||0)-dt*1.6);q.dicht.scale.setScalar(Math.max(.001,f<1?f:1));q.vr.scale.setScalar(Math.max(.001,f));q.dicht.position.y=f<1?(1-f)*2.4:0;q.vr.rotation.z=Math.sin(now*.02)*sch*.25;
   q.g.rotation.z=stil?0:Math.sin(now*.0008+i*2)*(beeld==='kamer'&&i===waar?0:.03)+Math.sin(now*.03)*sch*.06;
   if(q.vuur)B.flakker(q.vuur,now);if(q.bed)q.bed.userData.deken.scale.y=q.donker&&waar===1&&!reis?1.36:1;q.bellen?.forEach((b,j)=>{b.userData.zwaai=Math.max(0,(b.userData.zwaai||0)-dt*1.3);b.rotation.z=Math.sin(now*.02)*b.userData.zwaai*.5;const s=q.stap[q.si];b.userData.m.emissiveIntensity=s&&s.d(q.n)===b?.35+.3*Math.sin(now*.008):b.userData.zwaai*.4;});
   q.inhoud.traverse(o=>{if(o.userData.plop>0){o.userData.plop=Math.max(0,o.userData.plop-dt*2.4);const e=1+Math.sin(o.userData.plop*Math.PI*2)*.22*o.userData.plop;o.scale.copy(o.userData.maat).multiplyScalar(e);if(!o.userData.plop)o.userData.maat=null;}});});
  const n=sterren();lichtring.forEach((s,i)=>s.aan=i<n);B.knipper(stil?0:now);piekM.emissiveIntensity=n>=6?.8+.25*Math.sin(now*.003):.05;if(!stil)piek.rotation.y=now*.0006;else piek.rotation.y=cs.a;
  warm.position.set(0,.75,.75).applyMatrix4(k.g.matrixWorld);warm.intensity=beeld==='kamer'&&!reis?(k.donker?.6:3.4):0;hemi.intensity+=((beeld==='kamer'&&!reis&&k.donker?.75:1.75)-hemi.intensity)*Math.min(1,dt*4);maanl.intensity=hemi.intensity*.86;
  const hk=kamers[0].vuur;vuurl.position.set(0,VL+.35,-.2).applyMatrix4(kamers[0].g.matrixWorld);vuurl.intensity=hk.visible&&hk.scale.x>.1?hk.scale.x*2.2*(.9+.12*Math.sin(now*.013)):0;
  const s=k.stap[k.si];pijl.visible=beeld==='kamer'&&!reis&&!!s;if(pijl.visible){tmp.setFromObject(s.d(k.n));tmp.getCenter(mid);mid.y=Math.min(tmp.max.y,k.g.position.y+.95);mid.add(new T.Vector3(Math.sin(hoek(waar)),0,Math.cos(hoek(waar))).multiplyScalar(.3));pijl.position.copy(mid);pijl.position.y+=.17+Math.abs(Math.sin(now*.005))*.12;}
  camera(dt);re.render(sc,cam);}
 maat();camera(0,true);gezichten();paneel();U.zetWeer('kerst');hint('Welkom! In deze reuzenboom is elke kerstbal een kamer. Tik op de open bal.',7000);kh=hoek(waar)-.25;U.lus(tick);
 api={staat:()=>st,wezens,kamers,opsc,T,waar:()=>waar,reis:()=>!!reis,calls:()=>re.info.render.calls,naarKamer,geheugen:()=>[re.info.memory.geometries,re.info.memory.textures],opruimen:()=>{clearInterval(vuurwerk);wezens.forEach(w=>w.a.dispose());}};
  });
  return {stop(){if(api)cb.save();api?.opruimen();scene?.traverse(o=>{if(!o.isMesh&&!o.isPoints)return;o.geometry.dispose();for(const m of [].concat(o.material))m.dispose();if(o.isInstancedMesh)o.dispose();});scene?.traverse(o=>{if(o.isLight)o.shadow?.map?.dispose();});U.sluit(scene);api=null;},debug:()=>api&&{ready:true,avatar:api.wezens[0].a.debug(),...api}};
 }
 return {show,hide,debug:()=>spel?.debug()||{ready:false}};
})();
