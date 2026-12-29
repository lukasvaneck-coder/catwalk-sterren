/* Accessories of the detailed fitting-room doll. Every catalogue shape has its own model,
   mounted on the body part it belongs to. A shape without a model is reported by supports(). */
const DressingProps=(()=>{
 const K=DressingKit,{T,sin,cos,sqrt,PI,pow,TAU,sides,mix,clamp,tint,mat,glass,group,mesh,oval,surface,profile,cord,strand,rod,cone,ring,box,plate,star,heart,flower,bow,many,cloth,colour}=K;
 const gold=()=>mat('#ffca55',.3,.22),white=()=>mat('#fffaf4',.6),ink=()=>mat('#2c2430',.3);
 const spread=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1||1),i));

 /* ---------- hats: everything rests on one crown shape around the hair ---------- */
 const RX=.675,RY=.77,RZ=.665,CY=.02,CZ=-.04;
 const crown=(y,k=1)=>{const q=sqrt(Math.max(.0001,1-((y-CY)/RY)**2));return [RX*q*k,RZ*q*k];};
 function dome(g,m,low=.24,k=1,top=1){const o=profile(g,m,spread(9,t=>{const y=mix(CY+RY*top-.002,low,t**1.6),[w,d]=crown(y/top,k);return [y,t===0?.002:w,t===0?.002:d];}),64);o.position.z=CZ;return o;}
 function band(g,m,y,h=.1,k=1.04){const [w,d]=crown(y,k),o=profile(g,m,[[y+h/2,w*.96,d*.96],[y+h*.36,w*1.02,d*1.02],[y-h*.36,w*1.03,d*1.03],[y-h/2,w*.97,d*.97]],64);o.position.z=CZ;return o;}
 function brim(g,m,y,inner,outer,drop=.05,wave=0){return surface(g,m,72,8,(u,v)=>{const a=(u-.5)*TAU,q=mix(inner,outer,v);return [q*sin(a),y-drop*v*v+wave*sin(a*4)*v,q*.97*cos(a)+CZ];});}
 function arch(g,m,r=.02,lift=0){return cord(g,m,spread(17,t=>{const a=-1.42+t*2.84;return [.642*sin(a),CY+(.71+lift)*cos(a),-.03];}),r);}
 const tilted=(g,x=-.1)=>{g.rotation.x=x;return g;};
 function spikes(g,m,gem,n,y,h,k,back=true){
  const [w,d]=crown(y,k);surface(g,m,n*8,6,(u,v)=>{const a=back?(u-.5)*TAU:(u-.5)*2.5,q=(u*n)%1,tri=1-Math.abs(q*2-1),fade=back?1:.45+.75*cos((u-.5)*PI);const top=h*fade*(.34+.66*tri),flare=1+.05*(1-v);return [w*flare*sin(a),y+top*(1-v),d*flare*cos(a)+CZ];},back);
  for(let i=0;i<n;i++){const u=(i+.5)/n,a=back?(u-.5)*TAU:(u-.5)*2.5,fade=back?1:.45+.75*cos((u-.5)*PI);oval(g,gem,w*1.05*sin(a),y+h*fade+.012,d*1.05*cos(a)+CZ,.03);}
 }
 const HAT={
  bowband(r,s,h,it){const m=mat(colour(it),.42);arch(h,m,.03);bow(h,m,null,.34,.62,.02,1.25).rotation.z=-.42;},
  bigbow(r,s,h,it){const m=cloth(it,1,1),b=bow(h,m,null,0,.83,.06,1.9);oval(b,mat(colour(it,1,'#fff4d6'),.3),0,0,.06,.045);arch(h,mat(colour(it),.42),.018);},
  hairband(r,s,h,it){surface(h,cloth(it,2,1),60,8,(u,v)=>{const a=(u-.5)*2.9,q=.985+.03*sin(PI*v);return [.645*sin(a)*q,CY+.712*cos(a)*q,-.09+.13*v];},false);const pearlM=mat(colour(it,1,'#fff4d6'),.25);for(let i=-3;i<4;i++){const a=i*.3;oval(h,pearlM,.665*sin(a),CY+.735*cos(a),-.022,.024);}},
  cap(r,s,h,it){const g=tilted(group(h),-.06),m=cloth(it,2,1);dome(g,m,.24);const seam=mat(tint(colour(it),-.14));for(let i=0;i<3;i++)cord(g,seam,spread(14,t=>{const a=-1.35+t*2.7,f=i*PI/3,q=1.004;return [RX*q*sin(a)*cos(f),CY+RY*q*cos(a),RZ*q*sin(a)*sin(f)+CZ];}),.006);oval(g,m,0,CY+RY,CZ,.05,.03,.05);
   surface(g,seam,40,10,(u,v)=>{const a=(u-.5)*2.2,q=v*.4*pow(Math.max(0,cos((u-.5)*PI)),.55);return [(RX*.99+q*.35)*sin(a),.255+.045*v*cos((u-.5)*PI)-.17*v*v*pow(Math.max(0,cos((u-.5)*PI)),.6),(RZ*.99+q)*cos(a)+CZ];},false);band(g,seam,.255,.05,1.005);},
  beanie(r,s,h,it){const m=cloth(it,3,1.4),knit=mat(colour(it,1,'#ffffff'),.85);dome(h,m,.28,1.02);const [w,d]=crown(.29,1.06),b=surface(h,knit,120,10,(u,v)=>{const a=(u-.5)*TAU,k=1+.012*sin(a*44)+.045*sin(PI*v);return [w*k*sin(a),.38-.2*v,d*k*cos(a)+CZ];});b.name='knit';const p=group(h,0,.86,CZ);many(p,knit,new T.SphereGeometry(.05,8,6),spread(46,(_,i)=>{const y=1-2*(i+.5)/46,q=sqrt(1-y*y),a=i*2.4;return {at:[.1*q*sin(a),.1*y,.1*q*cos(a)]};}));},
  crown(r,s,h,it){const m=mat(colour(it),.26,.3),g=tilted(group(h,0,.02,0),-.07);spikes(g,m,mat(colour(it,1),.18),8,.42,.3,1.06);band(g,mat(tint(colour(it),-.12),.26,.3),.43,.09,1.08);for(let i=0;i<8;i++){const a=i/8*TAU,[w,d]=crown(.43,1.13);oval(g,mat(i%2?colour(it,1):'#fff4d6',.18),w*sin(a),.43,d*cos(a)+CZ,.033);}},
  royal(r,s,h,it){const m=cloth(it,3,1),g=tilted(group(h,0,.02,0),-.07),gem=mat(colour(it,1,'#fff4d6'),.2);m.roughness=.3;spikes(g,m,gem,6,.42,.36,1.05);band(g,mat(tint(colour(it),-.16),.3,.2),.43,.1,1.07);for(let i=0;i<12;i++){const a=i/12*TAU,[w,d]=crown(.43,1.12);oval(g,gem,w*sin(a),.43,d*cos(a)+CZ,.026);}},
  tiara(r,s,h,it){const m=mat(colour(it),.2,.45),g=tilted(group(h,0,.02,.02),-.06),gem=mat(colour(it,1,'#ff5da2'),.14);spikes(g,m,gem,7,.5,.21,1.06,false);cord(g,m,spread(20,t=>{const a=(t-.5)*2.7,[w,d]=crown(.5,1.07);return [w*sin(a),.5,d*cos(a)+CZ];}),.02);oval(g,gem,0,.575,crown(.5,1.1)[1]+CZ,.045,.055,.028);},
  sunhat(r,s,h,it){const g=tilted(group(h),-.1),m=it.pattern?cloth(it,3,1):mat(colour(it),.8);dome(g,m,.3,1.03,.94);brim(g,m,.36,.6,1.12,.17,.025);band(g,mat(colour(it,1),.5),.38,.12,1.05);bow(g,mat(colour(it,1),.45),null,.42,.4,.44,.95).rotation.y=.7;const edge=mat(tint(colour(it),-.1));for(const q of [.78,.95])cord(g,edge,spread(40,t=>{const a=t*TAU,v=(q-.6)/.52;return [q*sin(a),.366-.17*v*v+.025*sin(a*4)*v,q*.97*cos(a)+CZ];}).slice(0,-1),.006,true);},
  bucket(r,s,h,it){const m=cloth(it,2,1);dome(h,m,.3,1.02,.93);const o=profile(h,mat(colour(it,1),.6),[[.36,...crown(.33,1.04)],[.27,.72,.71],[.14,.83,.81],[.13,.82,.8]],64);o.position.z=CZ;},
  rainhat(r,s,h,it){const m=mat(colour(it),.18);dome(h,m,.3,1.02,.94);const o=profile(h,m,[[.36,...crown(.33,1.04)],[.31,.78,.77],[.2,.97,1.0],[.185,.965,.995]],64);o.position.z=CZ-.03;band(h,mat(tint(colour(it),-.15),.2),.35,.04,1.05);},
  swimcap(r,s,h,it){const edge=a=>.2-.46*(1-cos(a))/2,point=(a,v)=>{const y=mix(CY+.7199,edge(a),v**1.6),q=sqrt(Math.max(.0001,1-((y-CY)/.72)**2));return [.632*q*sin(a),y,.615*q*cos(a)-.02];};
   surface(h,Object.assign(cloth(it,2,1),{roughness:.22}),64,24,(u,v)=>point((u-.5)*TAU,v));cord(h,mat(tint(colour(it),-.14),.25),spread(41,t=>point(t*TAU,1)).slice(0,-1),.022,true);flower(h,mat('#ffffff',.4),mat('#ffb03a'),.42,.42,.46,.1).rotation.y=.75;},
  sweatband(r,s,h,it){const [w,d]=crown(.26,1.03),o=profile(h,it.pattern?cloth(it,4,1):mat(colour(it),.9),[[.35,w*.97,d*.97],[.33,w*1.03,d*1.03],[.2,w*1.05,d*1.05],[.18,w*.99,d*.99]],72);o.position.z=CZ;cord(h,mat(tint(colour(it),.55),.9),spread(44,t=>{const a=t*TAU;return [w*1.055*sin(a),.265,d*1.055*cos(a)+CZ];}).slice(0,-1),.012,true);},
  catears(r,s,h,it){const m=cloth(it,1,1),pink=mat(colour(it,1,'#ff8fab'),.6);arch(h,m,.022);for(const side of sides){const e=group(h,side*.36,.63,-.03);e.rotation.z=-side*.42;const c=cone(e,m,0,.09,0,.17,.32,4);c.rotation.y=PI/4;c.scale.z=.45;const i=cone(e,pink,0,.075,.034,.105,.22,4);i.rotation.y=PI/4;i.scale.z=.35;}},
  bunnyears(r,s,h,it){const m=cloth(it,1,1),pink=mat(colour(it,1,'#ffb3d9'),.6);arch(h,m,.022);for(const side of sides){const e=group(h,side*.25,.69,-.03);e.rotation.z=-side*.17;strand(e,m,[[0,-.03,0],[side*.015,.2,.0],[side*.03,.45,-.02],[side*.04,.62,-.07]],v=>.02+.105*sin(PI*Math.min(1,v*.93+.1))**.7,.5);strand(e,pink,[[0,.04,.042],[side*.015,.2,.047],[side*.028,.4,.03],[side*.035,.5,.005]],v=>.006+.055*sin(PI*v)**.7,.35);s.ticks.push((t,f,w)=>{e.rotation.z=-side*.17+f*.12+w*.018;});}},
  bandana(r,s,h,it){const m=cloth(it,3,1.2);const point=(a,v)=>{const y=mix(CY+.7549,.3-.34*(1-cos(a))/2,v**1.6),q=sqrt(Math.max(.0001,1-((y-CY)/.755)**2));return [.66*q*sin(a),y,.65*q*cos(a)+CZ];};surface(h,m,64,24,(u,v)=>point((u-.5)*TAU,v));cord(h,m,spread(41,t=>point(t*TAU,1)).slice(0,-1),.03,true);const k=group(h,.12,.0,-.7);oval(k,m,0,0,0,.075,.06,.05);for(const side of sides)strand(k,m,[[0,0,0],[side*.09,-.13,-.02],[side*.13,-.3,.01]],v=>.02+.06*sin(PI*v)**.5,.25);},
  flowercrown(r,s,h,it){const leaf=mat('#5fae67',.7),centre=mat(colour(it,1),.5),[w,d]=crown(.42,1.05);cord(h,leaf,spread(30,t=>{const a=t*TAU;return [w*sin(a),.42+.05*cos(a),d*cos(a)+CZ];}).slice(0,-1),.022,true);for(let i=0;i<12;i++){const a=i/12*TAU,o=flower(h,mat(i%3===1?'#fff6fb':i%3===2?tint(colour(it),-.12):colour(it),.6),centre,w*1.04*sin(a),.43+.05*cos(a),d*1.04*cos(a)+CZ,i%2?.095:.125);o.rotation.y=a;const l=oval(h,leaf,w*1.03*sin(a+.26),.4+.05*cos(a),d*1.03*cos(a+.26)+CZ,.055,.028,.02);l.rotation.y=a;}},
  unicorn(r,s,h,it){const horn=mat(colour(it),.35),m=mat(colour(it,1),.28,.2);arch(h,mat('#ffd6ea',.5),.022);const g=group(h,0,.7,.2);g.rotation.x=.24;cone(g,horn,0,.2,0,.095,.5);cord(g,m,spread(44,t=>{const a=t*TAU*4,q=.1*(1-t)+.006;return [q*sin(a),-.04+.47*t,q*cos(a)];}),.011);for(const side of sides){flower(h,mat(side<0?'#ff9fc4':'#fffafc',.6),mat('#ffd23f'),side*.17,.69,.27,.095);const e=group(h,side*.4,.6,-.03);e.rotation.z=-side*.45;oval(e,horn,0,.08,0,.065,.13,.03);oval(e,mat('#ffb3d9'),0,.07,.02,.036,.085,.02);}},
  witchhat(r,s,h,it){const g=tilted(group(h,0,.05,0),-.1),m=cloth(it,2,1);brim(g,m,.36,.55,1.08,.06,.03);strand(g,m,[[0,.3,CZ],[0,.62,CZ],[.02,.9,CZ-.02],[.14,1.14,CZ-.04],[.29,1.2,CZ-.02]],v=>.6*(1-v)**.82+.02,1).name='witch-cone';const b=profile(g,mat(colour(it,1),.4),[[.52,.5],[.5,.525],[.4,.57],[.38,.55]]);b.position.z=CZ;box(g,gold(),0,.45,.52,.15,.13,.03,.02);box(g,mat(colour(it,1)),0,.45,.532,.08,.06,.03,.01);},
  spacehelmet(r,s,h,it){const o=oval(h,glass('#d5f0ff',.2),0,.06,-.02,.86,.89,.84);o.renderOrder=3;const shine=surface(h,glass('#ffffff',.5),18,8,(u,v)=>{const a=-.95+u*.5,b=.45+v*.5;return [.868*sin(b)*sin(a),.06+.9*cos(b),.85*sin(b)*cos(a)-.02];},false);shine.renderOrder=4;const m=mat(colour(it),.35,.2),c=profile(h,m,[[-.5,.56],[-.52,.66],[-.64,.68],[-.68,.6]],64);c.position.z=-.02;for(const side of sides){const e=oval(h,m,side*.87,.02,-.02,.05,.14,.14);oval(h,mat('#ff8c42',.4),side*.91,.02,-.02,.03,.08,.08);e.name='helmet-ear';}rod(h,m,[.55,.72,-.1],[.7,1.0,-.1],.014);oval(h,mat('#ff5d6a',.3),.71,1.03,-.1,.045);},
  helmet(r,s,h,it){const m=mat(colour(it),.18);dome(h,m,.2,1.05,.98);band(h,mat(tint(colour(it),.3),.4),.2,.05,1.06);surface(h,m,36,6,(u,v)=>{const a=(u-.5)*1.7,q=.2*v*cos((u-.5)*PI);return [(RX*1.03+q*.2)*sin(a),.22-.05*v,(RZ*1.05+q)*cos(a)+CZ];},false);oval(h,mat(tint(colour(it),.18),.2),0,.8,CZ,.06,.03,.06);for(const side of sides)cord(h,mat('#4a4150',.7),[[side*.63,.18,.05],[side*.58,-.25,.13],[side*.36,-.56,.16],[0,-.65,.15]],.017);},
  santa(r,s,h,it){const m=cloth(it,2,1),fur=mat(colour(it,1,'#ffffff'),.95);dome(h,m,.3,1.0,.9);strand(h,m,[[0,.45,CZ],[.02,.82,CZ],[.3,.98,CZ],[.6,.78,CZ+.03],[.72,.5,CZ+.05]],v=>.5*(1-v)**.75+.035,.9);const [w,d]=crown(.3,1.07);many(h,fur,new T.SphereGeometry(.098,10,8),spread(38,(_,i)=>{const a=i/38*TAU;return {at:[w*sin(a),.29+.012*(i%2),d*cos(a)+CZ],size:.9+.2*(i%3)/2};}));oval(h,fur,.73,.42,CZ+.06,.12);},
  beret(r,s,h,it){const g=group(h,.05,-.03,-.03);g.rotation.set(-.14,0,-.13);const m=cloth(it,2,1);const o=profile(g,m,[[.85,.002],[.835,.27],[.76,.51],[.665,.635],[.575,.6],[.5,.47]],64);o.position.z=CZ;band(g,mat(tint(colour(it),-.2)),.49,.06,.99);strand(g,mat(colour(it,1,colour(it)),.6),[[0,.83,CZ],[.01,.9,CZ],[.05,.95,CZ]],()=>.022);},
  partyhat(r,s,h,it){const g=group(h,.0,.62,.02);g.rotation.z=-.12;const c=profile(g,cloth(it,2,1),[[.62,.006],[.4,.12],[.18,.235],[0,.33]],48);c.name='party-cone';const p=mat(colour(it,1),.7);many(g,p,new T.SphereGeometry(.034,8,6),spread(34,(_,i)=>{const y=1-2*(i+.5)/34,q=sqrt(1-y*y),a=i*2.4;return {at:[.065*q*sin(a),.64+.065*y,.065*q*cos(a)]};}));for(let i=0;i<18;i++){const a=i/18*TAU;oval(g,p,.33*sin(a),.0,.33*cos(a),.035);}},
  hennin(r,s,h,it){const g=group(h,0,.575,-.25);g.rotation.x=-.36;profile(g,cloth(it,2,1),[[.86,.02],[.8,.045],[.4,.24],[0,.44],[-.05,.45]],48);profile(g,gold(),[[.03,.44],[.01,.475],[-.06,.485],[-.09,.46]]);const v=glass(colour(it,1),.5),o=surface(g,v,16,24,(u,t)=>[(u-.5)*(.1+.75*t),.86-.25*t-1.25*t*t,-.06-.55*sin(t*PI*.62)-.05*sin(u*9)*t],false);s.ticks.push((t,f,w)=>{o.rotation.y=f*.3+w*.04;});},
  piratehat(r,s,h,it){const g=tilted(group(h),-.06),m=cloth(it,2,1),edge=mat(colour(it,1),.5);dome(g,m,.3,1.01,.95);for(const side of [1,-1]){const point=(u,v)=>{const a=(u-.5)*2.9,q=cos((u-.5)*PI);return [(RX+.2*(1-q)*1.1)*sin(a),.26+(.12+.42*q)*v,side*((RZ+.09+.07*v)*pow(Math.max(.02,cos(a)),.5))*.98+CZ];};surface(g,m,48,8,point,false);cord(g,edge,spread(24,t=>point(t,1)),.016);}const sk=group(g,0,.5,.775);oval(sk,edge,0,.03,0,.1,.088,.03);box(sk,edge,0,-.055,0,.09,.06,.03,.012);for(const side of sides){oval(sk,ink(),side*.036,.025,.026,.023,.027,.012);const b=rod(sk,edge,[-side*.14,-.13,-.005],[side*.14,-.03,-.005],.016);b.name='bone';}},
  headphones(r,s,h,it){const m=mat(colour(it),.3),pad=mat(colour(it,1),.7);cord(h,m,spread(17,t=>{const a=-1.62+t*3.24;return [(RX+.03)*sin(a),CY+(RY+.0)*cos(a),.0];}),.036);for(const side of sides){const c=group(h,side*.7,-.09,.0);oval(c,pad,-side*.03,0,0,.07,.18,.165);oval(c,m,side*.035,0,0,.065,.16,.145);star(c,mat('#fff8e8'),side*.095,0,0,.055).rotation.y=PI/2;}},
  veil(r,s,h,it){const g=group(h);const v=glass(colour(it),.5);v.roughness=.8;const o=surface(g,v,60,30,(u,t)=>{const a=PI+(u-.5)*3.9,q=.7+.16*t+.03*t*sin(u*50),y=.62-1.95*t;return [q*sin(a)*(1+.1*t),y+.12*cos(a)*(1-t),q*cos(a)*.98-.1-.12*t];},false);const c=group(h,0,.05,0);spikes(c,mat(colour(it,1),.25,.3),mat('#fffaf0',.2),7,.56,.14,1.07,false);cord(c,mat(colour(it,1),.25,.3),spread(20,t=>{const a=(t-.5)*2.7,[w,d]=crown(.56,1.08);return [w*sin(a),.56,d*cos(a)+CZ];}),.018);s.ticks.push((t,f,w)=>{o.rotation.y=-f*.2+w*.02;});},
  chefhat(r,s,h,it){const m=it.pattern||it.stickers?.length?cloth(it,3,1):mat(colour(it),.8);const [w,d]=crown(.4,1.03),o=profile(h,m,[[.66,w*.94,d*.94],[.64,w*1.0,d*1.0],[.36,w*1.02,d*1.02],[.33,w*.98,d*.98]],64);o.position.z=CZ;for(let i=0;i<7;i++){const a=i/7*TAU+.3;oval(h,m,.39*sin(a),.86+.03*cos(a*2),.37*cos(a)+CZ,.31,.27,.3);}oval(h,m,0,1.0,CZ,.42,.25,.4);},
  butterflyclip(r,s,h,it){const g=group(h,.42,.44,.36);g.rotation.set(-.35,.7,-.25);g.scale.setScalar(.34);butterflyWings(g,colour(it),tint(colour(it),.6),s,.5);},
  starclips(r,s,h,it){const m=mat(colour(it),.28,.2);for(const side of sides){const a=star(h,m,side*.45,.4,.36,.085);a.rotation.set(-.4,side*.75,0);const b=star(h,m,side*.55,.24,.29,.055);b.rotation.set(-.2,side*.95,0);}},
  daisyclip(r,s,h,it){const f=flower(h,mat(colour(it),.6),mat('#ff9d2e'),.45,.42,.36,.16,8);f.rotation.set(-.4,.75,0);for(const side of sides){const l=oval(f,mat('#5fae67'),side*.12,-.14,-.02,.08,.035,.02);l.rotation.z=side*.6;}},
 };

 /* ---------- earrings ---------- */
 const EARS=['pearls','hearts','hoops','stars','drops','studs','flowers'];
 function earrings(r,s,h,it){
  const m=it.pattern?cloth(it,1,1):mat(colour(it),.28,.12),second=mat(colour(it,1,'#ffca55'),.3,.2);m.roughness=.3;
  for(const side of sides){
   const g=group(h,side*.585,-.262,.055);s.ticks.push((t,f,w)=>{g.rotation.z=f*.35+w*.05;g.rotation.x=f*.12;});
   if(it.shape==='studs'){oval(g,m,0,0,.01,.042);continue;}if(it.shape==='flowers'){flower(g,m,second,0,-.015,.015,.07);continue;}
   if(it.shape==='hoops'){const o=ring(g,m,0,-.085,0,.085,.014);o.rotation.y=side*.5;continue;}
   oval(g,second,0,0,0,.025);rod(g,second,[0,-.01,0],[0,-.055,0],.007);
   if(it.shape==='pearls')oval(g,m,0,-.095,0,.052);if(it.shape==='hearts')heart(g,m,0,-.105,0,.058);if(it.shape==='stars')star(g,m,0,-.11,0,.072);
   if(it.shape==='drops')profile(g,m,[[-.05,.002],[-.09,.022],[-.15,.05],[-.185,.04],[-.2,.002]],24);
  }
 }

 /* ---------- glasses and masks ---------- */
 const GLASSES=['round','sunglasses','goggles','skigoggles','stars','hearts','heromask','eyepatch'];
 function glasses(r,s,h,it){
  const fz=r.face.z,frame=it.pattern?cloth(it,1,1):mat(colour(it),.28),X=.225,Y=-.075,front=(x,y,off=.09)=>[x,y,fz(x,y)+off];
  const temples=(m,x=.41,q=.013)=>{for(const side of sides)cord(h,m,[front(side*x,Y+.02,.05),[side*.565,-.03,.2],[side*.59,-.05,.02]],q);};
  if(['goggles','skigoggles'].includes(it.shape)){
   const ski=it.shape==='skigoggles',W=.45,H=ski?.21:.17,edge=t=>{const a=t*TAU,c=cos(a),n=sin(a);return [W*Math.sign(n)*Math.abs(n)**.62,Y+.01+H*Math.sign(c)*Math.abs(c)**.62-(ski?.035*exp0(n):0)];};
   const lens=glass(ski?'#ffd9ef':tint(colour(it),.45),ski?.5:.42),o=surface(h,lens,56,10,(u,v)=>{const [x,y]=edge(u),xx=x*v,yy=Y+.01+(y-Y-.01)*v;return [xx,yy,fz(xx*.93,yy)+.115-.035*v];});o.renderOrder=2;
   cord(h,frame,spread(49,t=>{const [x,y]=edge(t);return [x,y,fz(x*.93,y)+.075];}).slice(0,-1),.03,true);const strap=mat(tint(colour(it),-.2),.7);cord(h,strap,spread(24,t=>{const a=.78+t*(TAU-1.56);return [.655*sin(a),Y+.03-.02*cos(a),.64*cos(a)-.03];}),.03);return;
  }
  if(it.shape==='heromask'){
   const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle=colour(it);g.beginPath();g.moveTo(6,120);g.quadraticCurveTo(90,20,256,74);g.quadraticCurveTo(422,20,506,120);g.quadraticCurveTo(470,236,340,214);g.quadraticCurveTo(256,150,172,214);g.quadraticCurveTo(42,236,6,120);g.fill();
   g.globalCompositeOperation='destination-out';for(const x of [256-115,256+115]){g.beginPath();g.ellipse(x,130,86,78,0,0,TAU);g.fill();}
   const m=mat('#ffffff',.5);m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.transparent=true;m.alphaTest=.03;m.depthWrite=false;surface(h,m,60,24,(u,v)=>{const x=(u-.5)*1.0,y=Y+.27-.54*v,xx=Math.max(-.53,Math.min(.53,x));return [xx,y,fz(xx*.95,y)+.03];},false);temples(mat(colour(it),.6),.45,.018);return;
  }
  if(it.shape==='eyepatch'){const x=X,o=oval(h,frame,x,Y-.005,fz(x,Y)+.055,.165,.15,.05);o.rotation.y=.4;cord(h,frame,[front(-.42,.26,.03),front(-.1,.13,.03),front(x,.02,.07),[.52,-.1,.24],[.6,-.14,.0]],.013);cord(h,frame,[[-.42,.26,.4],[-.65,.27,.02],[-.45,.1,-.6],[.1,-.05,-.76],[.55,-.13,-.42],[.65,-.14,.0]],.013);return;}
  const dark=it.shape==='sunglasses',tintM=glass(dark?'#2a2233':it.shape==='round'?'#eaf6ff':tint(colour(it),.35),dark?.74:it.shape==='round'?.16:.4);
  for(const side of sides){
   const g=group(h,...front(side*X,Y,.105));g.rotation.y=side*.36;let shape,o;
   if(it.shape==='round'){ring(g,frame,0,0,0,.172,.017);shape=new T.Shape();shape.absarc(0,0,.17,0,TAU);}
   else{
    const outline=(q)=>{const p=[];if(it.shape==='stars')for(let i=0;i<10;i++){const a=i*PI/5,d=(i%2?.66:1)*q*.225;p.push([d*sin(a),d*cos(a)]);}
     else if(it.shape==='hearts')for(let i=0;i<26;i++){const a=i/26*TAU,n=sin(a);p.push([q*.198*n**3,q*(.0123*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))+.012)]);}
     else for(let i=0;i<24;i++){const a=i/24*TAU,c=cos(a),n=sin(a);p.push([q*.185*Math.sign(n)*Math.abs(n)**.55,q*.15*Math.sign(c)*Math.abs(c)**.6]);}return p;};
    const p=outline(1);cord(g,frame,p.map(([x,y])=>[x,y,0]),.018,true);shape=new T.Shape();p.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x,y));
   }
   o=mesh(g,new T.ShapeGeometry(shape,24),tintM);o.renderOrder=2;if(dark||it.shape!=='round'){const q=oval(g,glass('#ffffff',.6),-.06,.055,.012,.05,.016,.004);q.rotation.z=.6;q.renderOrder=3;}
  }
  cord(h,frame,[front(-.062,Y+.02,.11),front(0,Y+.045,.105),front(.062,Y+.02,.11)],.015);temples(frame,.4);
 }
 for(const shape of DressingSki.HELMETS)HAT[shape]=(r,s,h,it)=>DressingSki.helmet(h,it);
 const exp0=n=>Math.exp(-((n/.2)**2));

 /* ---------- neck ---------- */
 const NECK=['pendant','lei','medal','scarf','pearls','bowtie','tie','choker','silkscarf','diamond'];
 function necklace(r,s,it){
  const b=r.body,m=it.pattern?cloth(it,2,1):mat(colour(it),.32),second=mat(colour(it,1,colour(it)),.25,.1),drop=q=>a=>{const y=1.835-q*Math.max(0,cos(a))**3,[w,d]=r.outline(y);return [(Math.min(w,.2+.45*(1.86-y))+.012)*sin(a),y+.012,(Math.min(d,.165+.4*(1.86-y))+.018)*cos(a)];};
  const front=(y,off=.03)=>[0,y,r.outline(y)[1]+off],chain=(q,mm,thick)=>{const f=drop(q);return cord(b,mm,spread(41,t=>f(t*TAU)).slice(0,-1),thick,true);};
  const hang=(...at)=>{const g=group(b,...at);s.ticks.push((t,f)=>{g.rotation.z=f*.25;});return g;};
  switch(it.shape){
   case 'pendant':{const metal=mat(colour(it),.25,.35);chain(.12,metal,.009);const g=hang(...front(1.69,.036));it.deco==='star'?star(g,second,0,-.03,0,.062):heart(g,second,0,-.03,0,.055);break;}
   case 'diamond':{chain(.12,mat(colour(it),.2,.45),.01);const g=hang(...front(1.68,.045)),o=mesh(g,new T.OctahedronGeometry(.075,0),mat(colour(it,1),.08,.15),0,-.03,0);o.scale.set(1,.95,.6);oval(g,mat('#ffffff',.1),-.022,.0,.038,.012);break;}
   case 'pearls':{const f=drop(.09),p=mat(colour(it),.2);for(let i=0;i<26;i++)oval(b,p,...f(i/26*TAU),.027);break;}
   case 'lei':{const f=drop(.17),c=mat(colour(it,1),.5);for(let i=0;i<18;i++){const a=i/18*TAU,o=flower(b,mat(i%3===1?'#fff7fb':i%3===2?tint(colour(it),-.13):colour(it),.6),c,...f(a),i%2?.062:.078);o.rotation.y=a;}break;}
   case 'medal':{const f=drop(.0);for(const side of sides)strand(b,m,[[side*.02,1.93,-.155],[side*.13,1.92,-.07],[side*.155,1.88,.09],[side*.11,1.76,.222],[side*.018,1.55,r.outline(1.55)[1]+.03]],()=>.034,.25);const g=hang(...front(1.5,.04));const o=mesh(g,new T.CylinderGeometry(.092,.092,.028,36),second);o.rotation.x=PI/2;ring(g,mat(tint(colour(it,1),-.15),.25,.2),0,0,.012,.082,.011);star(g,mat(tint(colour(it,1),.45),.3),0,0,.02,.045);break;}
   case 'scarf':{const wool=it.pattern?m:mat(colour(it),.95),o=surface(b,wool,64,16,(u,v)=>{const a=u*TAU,c=v*TAU,q=.205+.075*cos(c)+.006*sin(a*22);return [q*sin(a),1.885+.072*sin(c)+.018*cos(a),q*.93*cos(a)+.01];});o.name='scarf';const w2=r.outline(1.5);strand(b,wool,[[.11,1.88,.21],[.13,1.72,.27],[.13,1.5,w2[1]+.04],[.15,1.28,r.outline(1.28)[1]+.045]],v=>.075+.012*v,.35,1);for(let i=0;i<5;i++)rod(b,wool,[.092+i*.028,1.29,r.outline(1.28)[1]+.045],[.088+i*.031,1.2,r.outline(1.2)[1]+.05],.009);break;}
   case 'bowtie':bow(b,m,null,0,1.845,.19,.78);oval(b,mat(tint(colour(it),-.1),.4),0,1.845,.225,.035,.042,.02);break;
   case 'tie':{oval(b,m,0,1.842,.186,.04,.036,.026);const y1=1.79,y2=1.42,s1=new T.Shape();[[-.026,0],[.026,0],[.052,-.32],[0,-.39],[-.052,-.32]].forEach(([x,y],i)=>s1[i?'lineTo':'moveTo'](x,y));const o=plate(b,m,s1,.012,0,1.825,.203);o.rotation.x=-.075;if(!it.pattern)for(let i=0;i<3;i++)rod(b,mat(tint(colour(it),.35)),[-.034,1.72-i*.09,.222],[.034,1.75-i*.09,.222],.005);break;}
   case 'choker':{profile(b,m,[[1.955,.124],[1.95,.131],[1.895,.133],[1.89,.125]]);const g=hang(0,1.89,.136);oval(g,second,0,-.012,0,.024,.03,.014);for(let i=0;i<14;i++){const a=i/14*TAU;oval(b,second,.134*sin(a),1.9,.134*cos(a),.01);}break;}
   case 'silkscarf':{surface(b,cloth(it,4,1),60,12,(u,v)=>{const a=u*TAU,c=v*TAU,q=.17+.045*cos(c);return [q*sin(a),1.905+.05*sin(c)+.012*cos(a),q*.95*cos(a)];});const g=group(b,.11,1.89,.17);g.rotation.z=.25;const k=cloth(it,1,1);oval(g,k,0,0,.015,.042,.045,.035);for(const [x,q] of [[.02,.26],[.13,.2]])strand(g,k,[[0,0,.01],[x*.6,-q*.5,.06],[x,-q,.045]],v=>.015+.05*sin(PI*Math.min(1,v*.85+.05))**.8,.3);break;}
  }
 }

 /* ---------- waist and apron ---------- */
 const WAIST=['belt','beltbag','leash'];
 function waist(r,s,it){
  const b=r.body,m=cloth(it,3,1),trim=mat(colour(it,1,'#fff1c9'),.3,.15),y=1.385,[w,d]=r.outline(y).map(v=>v+.014);
  const o=profile(b,m,[[y+.052,w*.985,d*.985],[y+.042,w*1.02,d*1.02],[y-.042,w*1.045,d*1.045],[y-.052,w*1.0,d*1.0]],64);o.name='waist-belt';
  const f=group(b,0,y,d*1.04+.012);cord(f,trim,[[-.06,.045,0],[.06,.045,0],[.06,-.045,0],[-.06,-.045,0]],.013,true);rod(f,trim,[0,0,.004],[.055,0,.01],.008);
  const at=(a,yy,off)=>{const q=r.outline(yy);return [(q[0]+off)*sin(a),yy,(q[1]+off)*cos(a)];};
  if(it.shape==='beltbag'){const g=group(b,...at(.75,1.3,.05));g.rotation.y=.75;oval(g,m,0,0,0,.15,.115,.075).name='hip-pouch';strand(g,mat(tint(colour(it),-.12),.5),[[-.135,.045,.03],[-.06,.02,.082],[.06,.02,.082],[.135,.045,.03]],()=>.034,.4);cord(g,trim,[[-.11,.012,.055],[0,-.005,.087],[.11,.012,.055]],.007);oval(g,trim,.085,-.005,.082,.013,.026,.01);}
  if(it.shape==='leash'){const g=group(b,...at(1.05,1.33,.03));g.rotation.y=1.05;const c=ring(g,trim,0,.0,0,.032,.008);c.name='leash-clip';for(let i=0;i<3;i++){const o2=cord(g,m,spread(25,t=>{const a=t*TAU;return [(.075+.008*i)*sin(a)+.01*i,-.18-.012*i+(.15+.01*i)*cos(a),.02+.022*i];}).slice(0,-1),.017,true);o2.name='coiled-leash';}s.ticks.push((t,q)=>{g.rotation.z=q*.2;});}
 }
 function apron(r,s,it){
  const b=r.body,trim=mat(colour(it,1,'#fff1c9'),.5),hem=r.skirt?Math.max(.62,1.36-r.skirt.len*.86):.86,m=cloth(it,1,1);
  // The apron tile covers the front only; stickers keep their saved position on it.
  if(m.map){m.map.dispose();m.map=new T.CanvasTexture(Avatar.fabric(it));m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4;}
  const point=(u,v)=>{const y=mix(1.78,hem,v),q=u*2-1,half=y>1.45?mix(.42,.62,clamp((1.78-y)/.33)):mix(.98,1.12,clamp((1.45-y)/.4)),a=q*half,[w,d]=r.outline(y);return [(w+.028)*sin(a),y,(d+.03+.02*v)*cos(a)+.008*sin(u*22)*v*v];};
  const o=surface(b,m,44,34,point,false);o.name='apron';if(r.skirt&&!r.skirt.slim)s.hems.push({mesh:o,rest:o.geometry.attributes.position.array.slice()});
  for(const u of [0,1])cord(b,trim,spread(9,t=>point(u,t*.42)),.012);cord(b,trim,spread(7,t=>point(t,.002)),.014);
  for(const side of sides)cord(b,trim,[point(side<0?.03:.97,.01),[side*.17,1.87,.1],[side*.125,1.9,-.06],[0,1.9,-.13]],.02);
  const [w,d]=r.outline(1.42);cord(b,trim,spread(20,t=>{const a=.9+t*(TAU-1.8);return [(w+.03)*sin(a),1.42,(d+.032)*cos(a)];}),.022);const k=bow(b,trim,null,0,1.42,-d-.06,.95);k.rotation.y=PI;
  const p=surface(b,mat(tint(colour(it),-.1),.6),24,8,(u,v)=>{const q=point(.3+u*.4,.52+v*.2);return [q[0]*1.012,q[1],q[2]+.012];},false);p.name='apron-pocket';cord(b,trim,spread(8,t=>{const q=point(.3+t*.4,.52);return [q[0]*1.012,q[1],q[2]+.016];}),.01);
 }

 /* ---------- bags ---------- */
 const BAG=['backpack','tote','handbag','basket','chainbag','heartbag','starbag'];
 function bag(r,s,it){
  if(it.bag){BagModel.build(r,s,it);return;}
  const b=r.body,m=cloth(it,1,1),second=mat(colour(it,1,tint(colour(it),.4)),.32,.1),dark=mat(tint(colour(it),-.2),.55);
  if(it.shape==='backpack'){
   const [,d]=r.outline(1.5),g=group(b,0,1.49,-d-.15);oval(g,m,0,0,0,.29,.34,.17);oval(g,dark,0,-.13,-.09,.2,.15,.12);cord(g,second,[[-.18,-.05,-.17],[0,-.02,-.2],[.18,-.05,-.17]],.012);oval(g,second,0,-.05,-.21,.02,.035,.012);cord(g,dark,[[-.06,.32,0],[0,.43,-.01],[.06,.32,0]],.022);
   for(const side of sides){const q=r.outline(1.62);cord(b,dark,[[side*.15,1.72,-d-.02],[side*.2,1.88,-.05],[side*.2,1.84,.15],[side*.21,1.62,q[1]*.86+.03],[side*.3,1.42,.08],[side*.2,1.3,-d-.02]],.03);}return;
  }
  if(['chainbag','heartbag','starbag'].includes(it.shape)){
   // Cross-body: the strap runs over the shoulder and the bag rests on the hip.
   const y=1.12,a=.95,[w,d]=r.outline(y),g=group(b,(w+.1)*sin(a),y,(d+.1)*cos(a));g.rotation.y=a*.75;const strap=it.shape==='chainbag'?second:mat(colour(it,1),.4);
   if(it.shape==='chainbag'){box(g,m,0,0,0,.27,.19,.09,.04);surface(g,dark,20,6,(u,v)=>[(u-.5)*.26,.09-.1*v*(1-.35*Math.abs(2*u-1)),.05+.012*sin(PI*v)],false);oval(g,second,0,-.01,.066,.024);}
   else if(it.shape==='heartbag'){heart(g,m,0,.0,0,.15).scale.z=2.2;oval(g,second,0,.02,.075,.026);}else{star(g,m,0,.0,0,.185).scale.z=2.2;oval(g,second,0,0,.075,.026);}
   const over=(t)=>{const q=[[(w+.1)*sin(a),y+.09,(d+.09)*cos(a)],[.2,1.45,r.outline(1.45)[1]+.03],[-.06,1.68,r.outline(1.68)[1]+.022],[-.2,1.855,.1],[-.2,1.86,-.08],[-.04,1.65,-r.outline(1.65)[1]-.02],[.22,1.4,-r.outline(1.4)[1]-.02],[(w+.04)*sin(a+.7),y+.12,(d+.04)*cos(a+.7)],[(w+.1)*sin(a+.12),y+.09,(d+.06)*cos(a+.12)]];return q;};
   if(it.shape==='chainbag'){const c=new T.CatmullRomCurve3(over().map(q=>new K.V(...q)));many(b,strap,new T.TorusGeometry(.021,.007,6,12),spread(64,(t,i)=>({at:c.getPointAt(t).toArray(),turn:[i%2*PI/2,i*.7,0]})));}else cord(b,strap,over(),.015);
   s.ticks.push((t,f)=>{g.rotation.z=f*.12;});return;
  }
  // Hand-held bags hang from the doll's other hand.
  const h=group(r.holders[0],0,-.03,.0);s.hold[-1]={wave:.8,armZ:.62};s.ticks.push((t,f,w)=>{h.rotation.z=f*.3+w*.03;});
  const handle=(w,top,mm,q=.016)=>{for(const z of [-.045,.045])cord(h,mm,[[-w,top,z],[-w*.8,-.05,z*.7],[0,.01,z*.3],[w*.8,-.05,z*.7],[w,top,z]],q);};
  if(it.shape==='tote'){handle(.1,-.24,second);box(h,m,0,-.42,0,.36,.38,.11,.03);if(!it.pattern)heart(h,second,0,-.42,.06,.06);}
  if(it.shape==='handbag'){handle(.11,-.2,dark,.02);oval(h,m,0,-.35,0,.23,.17,.11);box(h,m,0,-.4,0,.42,.17,.2,.06);strand(h,dark,[[-.2,-.29,.05],[0,-.31,.125],[.2,-.29,.05]],()=>.045,.35);oval(h,second,0,-.32,.15,.035,.03,.016);for(const side of sides)oval(h,second,side*.11,-.225,.05,.022);}
  if(it.shape==='basket'){const straw=mat(colour(it),.85);cord(h,straw,spread(13,t=>{const a=-PI/2+t*PI;return [.2*sin(a),-.29+.29*cos(a),0];}),.02);profile(h,straw,[[-.27,.225,.16],[-.29,.235,.17],[-.5,.165,.12],[-.52,.02,.02]],40);for(let i=0;i<4;i++)cord(h,mat(tint(colour(it),i%2?-.16:.14),.85),spread(33,t=>{const a=t*TAU,q=1-i*.085;return [(.24*q+.006*sin(a*16+i*PI))*sin(a),-.3-i*.055,(.174*q+.006*sin(a*16+i*PI))*cos(a)];}).slice(0,-1),.013,true);const cloths=mat(colour(it,1),.7);surface(h,cloths,30,6,(u,v)=>{const a=u*TAU,q=v;return [.25*q*sin(a),-.235-.055*v**3+.012*sin(a*6)*v,.18*q*cos(a)];});for(let i=0;i<3;i++)oval(h,mat(['#ef5a5f','#ffd34f','#7cc873'][i],.35),-.09+i*.09,-.2,.02*(i-1),.062);}
 }

 /* ---------- animals, also used for the plush toys ---------- */
 function eyes(g,x,y,z,q,color='#2b202a'){for(const side of sides){oval(g,mat(color,.18),side*x,y,z,q,q*1.12,q*.6);oval(g,new T.MeshBasicMaterial({color:'#ffffff'}),side*x-q*.28,y+q*.36,z+q*.5,q*.28);}}
 function critter(parent,o){
  const g=group(parent),m=mat(o.c,o.plush?.95:.75),light=mat(o.c2||tint(o.c,.55),.85),dark=mat(o.dark||tint(o.c,-.28),.8),pink=mat('#ff9fb4',.7),limb=o.limbs?mat(o.limbs,.9):m;
  oval(g,o.bodyColor?mat(o.bodyColor,.9):m,0,.2,0,.185,.215,.165);oval(g,light,0,.19,.062,.128,.158,.117);
  const head=group(g,0,.5,.045);oval(head,m,0,0,0,o.wide||.215,.185,.18);if(o.cheeks)for(const side of sides)oval(head,light,side*.105,-.06,.085,.1,.085,.1);
  if(!o.beak){oval(head,light,0,-.062,.142,.085,.058,.055);oval(head,o.nose?mat(o.nose,.3):ink(),0,-.03,.193,.028,.02,.016);for(const side of sides)cord(head,ink(),[[0,-.062,.196],[side*.022,-.08,.193],[side*.045,-.07,.183]],.005);}
  if(o.patch)for(const side of sides){const p=oval(head,mat(o.patch,.9),side*.088,.018,.137,.062,.07,.045);p.rotation.z=side*.5;}eyes(head,.085,.022,o.patch?.18:.163,.032);
  for(const side of sides){oval(g,limb,side*.115,.055,.13,.072,.055,.1);oval(g,limb,side*.17,.27,.07,.052,.105,.058).rotation.z=side*.5;}
  const ear={
   round:(side)=>{oval(head,o.ears?mat(o.ears,.9):m,side*.155,.145,-.01,o.big||.075,o.big||.075,.04);oval(head,o.ears?m:light,side*.155,.142,.02,(o.big||.075)*.6,(o.big||.075)*.6,.025);},
   point:side=>{const e=group(head,side*.12,.15,0);e.rotation.z=-side*.28;const c=cone(e,m,0,.055,0,.085,.17,4);c.rotation.y=PI/4;c.scale.z=.5;const i=cone(e,o.earIn?mat(o.earIn,.8):pink,0,.045,.022,.05,.11,4);i.rotation.y=PI/4;i.scale.z=.4;},
   flop:side=>{const e=oval(head,dark,side*.2,.03,.01,.062,.135,.05);e.rotation.z=side*.32;},
   long:side=>{const e=group(head,side*.075,.15,-.01);e.rotation.z=-side*.16;oval(e,m,0,.13,0,.05,.16,.03);oval(e,pink,0,.13,.019,.028,.12,.018);s0(o)?.ticks.push((t,f)=>{e.rotation.z=-side*.16+f*.2+.03*sin(t*.002+side);});},
   gills:side=>{for(let i=0;i<3;i++)strand(head,mat(tint(o.c,-.2),.8),[[side*.17,.06-i*.05,0],[side*.27,.13-i*.075,.0],[side*.32,.2-i*.1,-.01]],v=>.03*(1-v)+.008);},
  }[o.ear];if(ear)sides.forEach(ear);
  const tail={
   curl:()=>strand(g,m,[[0,.1,-.14],[.08,.18,-.25],[.05,.33,-.27],[-.02,.37,-.2]],v=>.045*(1-.4*v)),
   long:()=>strand(g,m,[[.05,.07,-.13],[.24,.06,-.17],[.32,.2,-.12],[.27,.36,-.1]],v=>.034),
   puff:()=>oval(g,light,0,.12,-.18,.07),
   bushy:()=>{strand(g,m,[[.04,.08,-.13],[.25,.1,-.2],[.33,.3,-.18],[.25,.47,-.14]],v=>.03+.085*sin(PI*Math.min(1,v*.9+.08)));oval(g,light,.265,.45,-.145,.058,.075,.055);},
   flat:()=>strand(g,dark,[[.05,.07,-.13],[.24,.05,-.18],[.4,.06,-.13]],v=>.06*(1-.5*v),.5),
  }[o.tail];if(tail){const before=g.children.length;tail();const t0=g.children[before];o.s?.ticks.push((t,f)=>{t0.rotation.y=.16*sin(t*.006)+f*.2;});}
  if(o.collar)ring(g,mat(o.collar,.5),0,.36,.02,.125,.018).rotation.x=PI/2+.12;if(o.ribbon)bow(g,mat(o.ribbon,.6),null,0,.345,.16,.42);
  if(o.s&&!o.plush)o.s.ticks.push((t,f,w)=>{head.rotation.z=.07*sin(t*.0013);head.position.y=.5+.006*sin(t*.004);});
  return {g,head,m,light,dark};
 }
 const s0=o=>o.s;
 function pony(parent,it,s){
  const g=group(parent),horn=it.shape==='unicorn',m=mat(colour(it),.7),mane=horn?['#ff9fcb','#b99af0','#8fd0f5'].map(c=>mat(c,.6)):[mat(colour(it,1),.7)],hoof=mat(horn?'#ffd36a':tint(colour(it),-.35),.4);g.rotation.y=-.55;
  oval(g,m,0,.33,-.04,.16,.155,.25);for(const side of sides)for(const z of [.12,-.2]){rod(g,m,[side*.09,.3,z],[side*.095,.06,z],.052,.06);rod(g,hoof,[side*.095,.07,z],[side*.095,.0,z],.06,.055);}
  strand(g,m,[[0,.36,.12],[0,.5,.2],[0,.62,.24]],v=>.115-.02*v);const head=group(g,0,.68,.27);oval(head,m,0,0,0,.125,.13,.135);oval(head,mat(tint(colour(it),horn?-.03:.25),.7),0,-.055,.12,.085,.075,.09);for(const side of sides){oval(head,ink(),side*.035,-.045,.2,.011);const e=oval(head,m,side*.075,.14,-.02,.03,.065,.02);e.rotation.z=-side*.25;}eyes(head,.092,.022,.095,.03);
  for(let i=0;i<6;i++){const y=.16-i*.075;strand(head,mane[i%mane.length],[[0,y,-.05-i*.012],[.09,y-.02,-.09],[.13,y-.14,-.07]],v=>.05*sin(PI*Math.min(1,v+.2))**.6+.004,.7);}oval(head,mane[0],.02,.13,.06,.05,.06,.045);
  const tail=group(g,0,.38,-.27);for(let i=0;i<3;i++)strand(tail,mane[i%mane.length],[[(i-1)*.03,0,0],[(i-1)*.05,-.03,-.12],[(i-1)*.06,-.24,-.14]],v=>.055*sin(PI*Math.min(1,v+.12))**.6+.004);s.ticks.push((t,f)=>{tail.rotation.z=.18*sin(t*.003)+f*.3;head.rotation.x=.05*sin(t*.0017);});
  if(horn){const h=group(head,0,.14,.06);h.rotation.x=.3;cone(h,mat('#ffd36a',.25,.25),0,.09,0,.033,.2);}return g;
 }
 function butterflyWings(g,c,c2,s,speed=1){
  const m=mat(c,.45),light=mat(c2,.45),dark=mat(tint(c,-.35),.5),leaf=(sx,sy)=>{const q=new T.Shape();q.moveTo(0,0);q.bezierCurveTo(.15*sx,.75*sy,.95*sx,.85*sy,.82*sx,.28*sy);q.bezierCurveTo(.75*sx,.02*sy,.3*sx,-.05*sy,0,0);return q;};
  for(const side of sides){
   const w=group(g);const put=(mm,q,z)=>plate(w,mm,q,.014,0,0,z,.012);
   put(m,leaf(side,1),0);put(m,leaf(side*.78,-.8),0);const a=put(light,leaf(side*.72,.7),.02);a.position.set(side*.08,.06,.02);const b=put(light,leaf(side*.5,-.5),.02);b.position.set(side*.08,-.05,.02);for(const [x,y,r] of [[.62,.5,.05],[.5,-.42,.045]])oval(w,dark,side*x,y,.042,r,r,.012);
   s.ticks.push((t,f)=>{w.rotation.y=-side*(.28+.22*sin(t*.004*speed*2)+.3*Math.abs(f));});
  }
  strand(g,dark,[[0,.24,.02],[0,0,.03],[0,-.3,.02]],v=>.045*sin(PI*v)**.5+.006);for(const side of sides)cord(g,dark,[[0,.22,.02],[side*.08,.36,.03],[side*.15,.4,.03]],.009);
 }
 const PET={
  puppy:(g,it,s)=>critter(g,{c:colour(it),c2:'#fff3e0',ear:'flop',tail:'curl',collar:'#ff5d7e',s}),
  kitten:(g,it,s)=>{const k=critter(g,{c:colour(it),c2:'#ffffff',ear:'point',tail:'long',nose:'#ff8fa8',collar:'#6aaef0',s});for(const side of sides)for(let i=0;i<2;i++)cord(k.head,mat('#ffffff'),[[side*.07,-.05-i*.025,.17],[side*.2,-.04-i*.04,.15],[side*.28,-.03-i*.055,.12]],.004);},
  rabbit:(g,it,s)=>critter(g,{c:colour(it),c2:'#fff2f7',ear:'long',tail:'puff',nose:'#ff8fa8',s}),
  hamster:(g,it,s)=>critter(g,{c:colour(it),c2:colour(it,1),ear:'round',big:.062,cheeks:1,wide:.225,nose:'#ff8fa8',s}),
  otter:(g,it,s)=>critter(g,{c:colour(it),c2:colour(it,1),ear:'round',big:.045,cheeks:1,tail:'flat',s}),
  fox:(g,it,s)=>critter(g,{c:colour(it),c2:'#fff6ea',ear:'point',earIn:'#4a2f2a',cheeks:1,tail:'bushy',limbs:'#6b3f30',s}),
  hedgehog(g,it,s){const k=critter(g,{c:colour(it,1),c2:tint(colour(it,1),.4),ear:'round',big:.045,s}),q=mat(colour(it),.8);oval(k.g,q,0,.23,-.075,.215,.235,.17);oval(k.head,q,0,.05,-.07,.215,.175,.16);const places=[];for(let i=0;i<110;i++){const y=1-2*(i+.5)/110,a=i*2.39996,w=sqrt(1-y*y),n=[w*sin(a),y,w*cos(a)];if(n[2]>.12)continue;const head=i%3===0;places.push({at:head?[n[0]*.2,.55+n[1]*.17,-.025+n[2]*.17]:[n[0]*.2,.23+n[1]*.22,-.075+n[2]*.16],aim:n,size:head?.8:1,color:new T.Color(tint(colour(it),i%2?-.12:.16))});}const c=new T.ConeGeometry(.026,.11,6);many(k.g,mat('#ffffff',.8),c,places);},
  pony:(g,it,s)=>pony(g,it,s),unicorn:(g,it,s)=>pony(g,it,s),
  turtle(g,it,s){const skin=mat(colour(it,1),.7),shell=mat(colour(it),.5),k=group(g,0,.02,0);k.rotation.y=-.35;const o=profile(k,shell,[[.4,.002],[.37,.13,.15],[.25,.24,.29],[.14,.27,.32],[.1,.25,.3]],40);o.name='shell';profile(k,mat(tint(colour(it),.4),.6),[[.14,.27,.32],[.12,.29,.34],[.09,.27,.32],[.07,.1,.1]]);const plateM=mat(tint(colour(it),-.2),.5);for(let i=0;i<7;i++){const a=i/6*TAU,q=i===6?0:.165;const e=oval(k,plateM,q*sin(a),i===6?.385:.315,q*1.15*cos(a),.068,.03,.068);e.rotation.set(q?cos(a)*.75:0,0,q?-sin(a)*.75:0);}for(const side of sides)for(const z of [.19,-.19])oval(k,skin,side*.2,.055,z,.075,.055,.09);const h=group(k,0,.27,.38);oval(h,skin,0,0,0,.125,.12,.12);eyes(h,.055,.03,.097,.028);cord(h,ink(),[[-.035,-.035,.117],[0,-.048,.12],[.035,-.035,.117]],.005);s.ticks.push(t=>{h.position.z=.38+.02*sin(t*.0014);});},
  penguin(g,it,s){const m=mat(colour(it),.6),w=white(),b=mat('#ffa53d',.5);oval(g,m,0,.32,0,.21,.31,.18);oval(g,w,0,.27,.05,.155,.225,.142);const h=group(g,0,.52,.03);for(const side of sides)oval(h,w,side*.062,.01,.1,.075,.085,.075);oval(h,m,0,.08,.02,.17,.12,.145);eyes(h,.06,.02,.165,.026);const k=cone(h,b,0,-.03,.21,.036,.09,12);k.rotation.x=PI/2;for(const side of sides){const a=group(g,side*.19,.43,0);oval(a,m,side*.02,-.12,.01,.035,.15,.075);oval(g,b,side*.085,.025,.1,.075,.03,.1);s.ticks.push((t,f)=>{a.rotation.z=side*(.35+.15*sin(t*.004)+.5*Math.abs(f));});}},
  parrot(g,it,s){const m=mat(colour(it),.6),blue=mat(colour(it,1),.6),yellow=mat('#ffd23f',.6);oval(g,m,0,.3,0,.165,.235,.15);oval(g,yellow,0,.25,.055,.11,.15,.105);const h=group(g,0,.56,.02);oval(h,m,0,0,0,.145,.14,.135);for(const side of sides)oval(h,white(),side*.075,.01,.095,.05,.055,.035);eyes(h,.078,.015,.125,.024);strand(h,mat('#ffb43d',.4),[[0,.01,.12],[0,-.005,.2],[0,-.075,.21]],v=>.045*(1-v)+.006);for(let i=0;i<3;i++)strand(h,[m,yellow,blue][i],[[0,.12,-.02],[(i-1)*.05,.2,-.05],[(i-1)*.08,.24,-.1]],v=>.025*(1-v)+.006);for(const side of sides){const a=group(g,side*.15,.42,-.01);oval(a,blue,side*.02,-.12,-.02,.04,.17,.095);oval(a,yellow,side*.03,-.05,.0,.035,.075,.075);oval(g,mat('#6e5a5a'),side*.06,.04,.05,.04,.04,.06);s.ticks.push((t,f)=>{a.rotation.z=side*(.1+.05*sin(t*.005)+.7*Math.abs(f));});}for(let i=0;i<3;i++)strand(g,[blue,m,yellow][i],[[(i-1)*.03,.14,-.1],[(i-1)*.06,.03,-.25],[(i-1)*.08,.02,-.4]],v=>.04*(1-.5*v),.35);s.ticks.push(t=>{h.rotation.z=.12*sin(t*.0021);});},
  owl(g,it,s){const m=mat(colour(it),.75),light=mat(tint(colour(it),.5),.8),dark=mat(tint(colour(it),-.25),.75);oval(g,m,0,.28,0,.21,.27,.175);oval(g,light,0,.21,.06,.145,.17,.125);for(let i=0;i<7;i++)oval(g,dark,((i%3)-1)*.06+(i>5?0:0),.29-.055*Math.floor(i/3),.178,.017,.022,.008);const h=group(g,0,.52,.02);oval(h,m,0,0,0,.215,.165,.165);for(const side of sides){oval(h,light,side*.09,.0,.115,.098,.098,.055);oval(h,mat('#ffc93d',.3),side*.087,.0,.157,.06,.06,.022);oval(h,ink(),side*.083,.0,.176,.034,.038,.012);oval(h,white(),side*.083-.01,.014,.188,.011);const e=cone(h,dark,side*.145,.16,0,.05,.13,8);e.rotation.z=-side*.35;const a=oval(g,dark,side*.2,.27,-.01,.05,.18,.115);a.rotation.z=side*.12;oval(g,mat('#ffb43d',.5),side*.075,.022,.12,.055,.025,.07);}const k=cone(h,mat('#ffb43d',.4),0,-.045,.175,.03,.07,10);k.rotation.x=PI-.35;s.ticks.push(t=>{h.rotation.z=.1*sin(t*.0011);});},
  dragon(g,it,s){const k=critter(g,{c:colour(it),c2:'#fff3c9',ear:null,s}),o=mat(colour(it,1),.55);for(const side of sides){const h=cone(k.head,o,side*.1,.2,-.02,.032,.14,10);h.rotation.z=-side*.25;const w=group(k.g,side*.12,.33,-.11);const q=new T.Shape();q.moveTo(0,0);q.lineTo(side*.16,.22);q.quadraticCurveTo(side*.27,.17,side*.33,.09);q.quadraticCurveTo(side*.24,.09,side*.21,.0);q.quadraticCurveTo(side*.13,.03,side*.09,-.08);q.closePath();plate(w,o,q,.014,0,0,0,.01);s.ticks.push((t,f)=>{w.rotation.y=side*(.35+.25*sin(t*.005)+.4*Math.abs(f));});}for(let i=0;i<5;i++){const a=cone(i<2?k.head:k.g,o,0,i<2?.19-.09*i:.36-.1*(i-2),i<2?-.06-.1*i:-.13-.025*(i-2),.03,.09,4);a.rotation.x=-.8;}strand(k.g,k.m,[[0,.08,-.12],[.2,.05,-.25],[.36,.1,-.16],[.42,.2,-.08]],v=>.08*(1-.75*v));const t0=cone(k.g,o,.43,.25,-.07,.045,.11,4);t0.rotation.z=-.2;},
  butterfly(g,it,s){const f=group(g,0,1.55,.1);f.scale.setScalar(.36);f.rotation.set(.15,-.3,-.12);butterflyWings(f,colour(it),tint(colour(it),.62),s,1.4);s.ticks.push(t=>{f.position.y=1.55+.06*sin(t*.0021);f.position.x=.04*sin(t*.0013);});},
 };

 /* ---------- things to hold ---------- */
 const PLUSH={
  teddy:it=>({c:colour(it),ear:'round',big:.07,ribbon:'#ff5d7e'}),plushbear:it=>({c:colour(it),c2:colour(it,1),ear:'round',big:.07,ribbon:'#7fc7a5'}),
  plushrabbit:it=>({c:colour(it),c2:colour(it,1),ear:'long',ribbon:'#7fc7a5'}),plushaxolotl:it=>({c:colour(it),c2:colour(it,1),ear:'gills',ribbon:'#7fc7a5',nose:'#d06b9c'}),
  plushpanda:it=>({c:colour(it),c2:'#ffffff',ear:'round',big:.07,ears:colour(it,1),patch:colour(it,1),limbs:colour(it,1),ribbon:'#7fc7a5'}),
 };
 const carry={elbow:-1.0,armZ:.62},raise={elbow:-1.2,armZ:.6};
 const HAND={
  icecream(g,it){g.position.y=.0;const c=cone(g,mat('#e8b06a',.8),0,-.02,0,.075,.24);c.rotation.x=PI;for(let i=0;i<3;i++)cord(g,mat('#c98a45'),spread(12,t=>{const a=t*TAU,q=.066-.018*i;return [q*sin(a),.06-.055*i,q*cos(a)];}).slice(0,-1),.005,true);const m=mat(colour(it),.5);strand(g,m,spread(26,t=>{const a=t*TAU*3,q=.075*(1-t);return [q*sin(a),.11+.21*t,q*cos(a)];}),v=>.052*(1-.65*v));oval(g,m,0,.12,0,.09,.05,.09);oval(g,mat('#e3364b',.2),0,.34,0,.032);for(let i=0;i<9;i++)oval(g,mat(['#fff','#ffd34f','#74c7ff'][i%3]),.09*sin(i*2.1),.12+.017*(i%5),.09*cos(i*2.1),.01);return raise;},
  beachball(g,it){const b=group(g,.05,.2,.06),c=[colour(it),'#fffafa',colour(it,1),'#ffd34f'];surface(b,mat('#ffffff',.28),72,28,(u,v)=>{const a=u*TAU,q=v*PI,k=new T.Color(c[Math.floor(u*7.999)%4]);return [.23*sin(q)*sin(a),.23*cos(q),.23*sin(q)*cos(a),k];});oval(b,white(),0,.228,0,.045,.01,.045);b.rotation.set(.5,0,.5);return carry;},
  football(g,it){const b=group(g,.04,.17,.06);oval(b,mat(colour(it),.35),0,0,0,.195);const d=mat('#2b2734',.4),q=(1+sqrt(5))/2;for(const a of [-1,1])for(const c of [-1,1])for(const n of [[0,a,c*q],[a,c*q,0],[c*q,0,a]]){const l=Math.hypot(...n),o=mesh(b,new T.CylinderGeometry(.066,.066,.012,5),d,...n.map(v=>v/l*.191));o.quaternion.setFromUnitVectors(new K.V(0,1,0),new K.V(...n).normalize());}return carry;},
  swimring(g,it){const b=group(g,.05,-.26,.03);b.rotation.y=-.25;const c=[colour(it),colour(it,1)];surface(b,mat('#ffffff',.25),80,18,(u,v)=>{const a=u*TAU,q=v*TAU,k=new T.Color(c[Math.floor(u*8)%2]),R=.215+.078*cos(q);return [R*sin(a),R*cos(a),.078*sin(q),k];});return {armZ:.72,wave:.7};},
  racket(g,it){const b=group(g);b.rotation.z=-.3;const m=mat(colour(it),.3),w=mat('#fffdf6',.5);rod(b,mat('#3a3140',.8),[0,-.1,0],[0,.1,0],.026);rod(b,m,[0,.09,0],[0,.24,0],.016);cord(b,m,spread(33,t=>{const a=t*TAU;return [.14*sin(a),.41-.175*cos(a),0];}).slice(0,-1),.018,true);for(let i=-3;i<4;i++){const x=i*.036,h=.17*sqrt(1-(x/.14)**2);rod(b,w,[x,.41-h,0],[x,.41+h,0],.003);}for(let i=-4;i<5;i++){const y=i*.037,h=.135*sqrt(1-(y/.17)**2);rod(b,w,[-h,.41+y,0],[h,.41+y,0],.003);}return carry;},
  hockeystick(g,it){const m=mat(colour(it),.35);strand(g,m,[[.0,.32,-.03],[.0,-.2,.02],[.02,-.72,.09],[.1,-.84,.13],[.2,-.78,.15]],()=>.026,.7);rod(g,mat('#fffaf0',.8),[0,.32,-.03],[0,.02,.0],.03);return {elbow:-.55,armZ:.62,wave:.4};},
  jumprope(g,it,r,s){const m=mat(colour(it),.45),d=mat(tint(colour(it),-.25),.5);for(const h of r.holders){rod(group(h),d,[0,-.09,.02],[0,.09,.02],.03);}s.hold[-1]={elbow:-.7};const o=mesh(r.body,new T.BufferGeometry(),m);let key='';const a=new K.V(),b=new K.V(),c=new K.V();s.ticks.push((t,f)=>{r.body.updateWorldMatrix(true,true);r.body.worldToLocal(r.holders[0].getWorldPosition(a));r.body.worldToLocal(r.holders[1].getWorldPosition(b));const now=[a.x,a.y,a.z,b.x,b.y,b.z,f].map(v=>v.toFixed(3)).join();if(now===key)return;key=now;const q=.52+f*0,pts=[a.clone(),c.copy(a).lerp(b,.2).setY(a.y-q*.72).setZ(a.z+.16).clone(),c.copy(a).lerp(b,.5).setY(Math.min(a.y,b.y)-q).setZ(Math.max(a.z,b.z)+.3+f*.1).clone(),c.copy(a).lerp(b,.8).setY(b.y-q*.72).setZ(b.z+.16).clone(),b.clone()];o.geometry.dispose();o.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,.016,6,false);});return {elbow:-.7};},
  pompoms(g,it,r,s){[0,1].forEach(i=>{const p=group(r.holders[i],0,-.03,.03),places=spread(120,(_,k)=>{const y=1-2*(k+.5)/120,a=k*2.4,q=sqrt(1-y*y),n=[q*sin(a),y,q*cos(a)];return {at:n.map(v=>v*.085),aim:n,color:new T.Color(k%3===0?'#ffffff':colour(it,i?1:0))};});many(p,mat('#ffffff',.55),new T.ConeGeometry(.02,.17,5),places);});s.hold[-1]={elbow:-.5};return {elbow:-.5};},
  ribbon(g,it,r,s){rod(g,white(),[0,-.06,0],[.1,.3,.1],.012);const o=group(g,.1,.3,.1);strand(o,mat(colour(it),.4),spread(40,t=>{const a=t*TAU*4;return [.06+.32*t+.085*sin(a)*t,-.55*t+.2*sin(t*PI),.1*cos(a)*t];}),()=>.03,.14).name='ribbon';s.ticks.push((t,f,w)=>{o.rotation.y=.25*sin(t*.002)+f*.6;});return raise;},
  umbrella(g,it,r,s){const b=group(g,.0,0,.02);b.rotation.set(-.05,0,-.24);const wood=mat('#8d5b3c',.6),n=8,H=1.62;rod(b,wood,[0,-.18,0],[0,H+.18,0],.018);cord(b,wood,[[0,-.18,0],[0,-.27,0],[.045,-.31,0],[.09,-.27,0]],.02);const c=[colour(it),colour(it,1)],rib=q=>1-.08*Math.abs(sin(q*n/2))**.7;
   surface(b,mat('#ffffff',.5),96,14,(u,v)=>{const a=u*TAU,q=.72*sin(v*PI*.47)*(1-(1-rib(a))*v),y=H+.09-.42*(1-cos(v*PI*.47))-.035*v**4*Math.abs(sin(a*n/2));return [q*sin(a),y,q*cos(a),new T.Color(c[Math.floor(u*n)%2])];}).name='canopy';for(let i=0;i<n;i++){const a=i/n*TAU;rod(b,mat('#efe7ee',.4),[0,H-.28,0],[.62*sin(a),H-.2,.62*cos(a)],.006);oval(b,gold(),.715*sin(a),H-.292,.715*cos(a),.018);}oval(b,gold(),0,H+.2,0,.022,.035,.022);return {elbow:-1.25,armZ:.74,wave:.25};},
  guitar(g,it,r,s){const [,d]=r.outline(1.4),b=group(r.body,.0,1.4,d+.12);b.rotation.set(-.06,0,-1.02);const m=mat(colour(it),.2),w=mat('#fff6ea',.4),n=mat(colour(it,1),.5),q=new T.Shape();q.moveTo(0,-.24);q.bezierCurveTo(.25,-.25,.25,-.02,.135,.02);q.bezierCurveTo(.1,.06,.2,.1,.16,.2);q.bezierCurveTo(.1,.25,.06,.18,0,.17);q.bezierCurveTo(-.06,.18,-.12,.28,-.19,.19);q.bezierCurveTo(-.2,.1,-.1,.06,-.135,.02);q.bezierCurveTo(-.25,-.02,-.25,-.25,0,-.24);plate(b,m,q,.05,0,0,0,.018);const p=plate(b,w,q,.01,0,-.01,.042,.003);p.scale.set(.62,.66,1);box(b,n,0,.4,.045,.06,.56,.035,.012);for(let i=0;i<7;i++)rod(b,mat('#e8e2ea',.2,.5),[-.028,.2+i*.065,.066],[.028,.2+i*.065,.066],.003);box(b,m,0,.73,.04,.1,.15,.035,.02);for(let i=0;i<4;i++){rod(b,mat('#f4eef5',.2,.5),[-.018+i*.012,-.13,.072],[-.018+i*.012,.7,.07],.0022);oval(b,gold(),(i%2?1:-1)*.065,.69+.05*(i>1),.04,.02);}box(b,ink(),0,-.05,.056,.1,.03,.015,.006);box(b,ink(),0,.04,.056,.1,.03,.015,.006);
   cord(r.body,mat('#5b4353',.7),[[.36,1.6,d*.7],[.2,1.86,.08],[.1,1.88,-.1],[-.18,1.6,-d-.03],[-.32,1.4,-.05],[-.2,1.32,d+.05]],.022);s.hold[-1]={armX:-.25,armZ:.2,elbow:-1.0,wave:.35};return {armX:-.55,armZ:.55,elbow:-.95,wave:.35};},
  wand(g,it,r,s){rod(g,mat('#5d3f72',.4),[0,-.12,-.02],[.04,.34,.07],.017);const o=star(g,mat(colour(it),.25,.2),.045,.4,.08,.105);star(g,mat(colour(it,1),.3),.045,.4,.1,.055);const dust=[];for(let i=0;i<5;i++)dust.push(star(g,mat(i%2?colour(it):colour(it,1),.3),0,0,0,.024));s.ticks.push((t,f)=>{o.rotation.y=f*.8+.3*sin(t*.002);dust.forEach((d,i)=>{const a=t*.0014+i*TAU/5;d.position.set(.045+.2*cos(a),.4+.15*sin(a*1.3),.08+.1*sin(a));d.rotation.z=a;});});return raise;},
  pumpkin(g,it){const b=group(g,.05,.14,.07),m=mat(colour(it),.5);surface(b,m,80,24,(u,v)=>{const a=u*TAU,q=v*PI,k=1-.1*Math.abs(cos(a*4))**3;return [.215*sin(q)**.85*sin(a)*k,.17*cos(q)*(1-.12*sin(q)*0)-.02*exp1(q),.205*sin(q)**.85*cos(a)*k];});strand(b,mat('#5d9950',.7),[[0,.13,0],[.01,.2,0],[.05,.24,0]],v=>.03*(1-.3*v));const d=mat('#3a1c1c',.6),tri=x=>{const q=new T.Shape();q.moveTo(-.036,-.03);q.lineTo(.036,-.03);q.lineTo(0,.04);const o=plate(b,d,q,.012,x,.035,.185,.003);o.rotation.y=x*2.6;};tri(-.072);tri(.072);cord(b,d,[[-.105,-.035,.175],[-.05,-.07,.2],[0,-.08,.206],[.05,-.07,.2],[.105,-.035,.175]],.018);return carry;},
  telescope(g,it){const b=group(g,.02,.06,.05);b.rotation.set(-.35,.3,-.95);const m=mat(colour(it),.35),q=mat(colour(it,1),.25,.4);rod(b,m,[0,-.2,0],[0,.02,0],.045);rod(b,m,[0,.02,0],[0,.24,0],.06);rod(b,m,[0,.24,0],[0,.44,0],.078);for(const [y,w] of [[-.2,.052],[.02,.066],[.24,.084],[.44,.086]])ring(b,q,0,y,0,w,.012).rotation.x=PI/2;const o=oval(b,mat('#a9e1ff',.08),0,.44,0,.075,.02,.075);o.name='lens';return raise;},
  gift(g,it){const b=group(g,.05,.14,.07);b.rotation.y=-.35;const m=cloth(it,1,1),q=mat(colour(it,1),.35);box(b,m,0,0,0,.31,.27,.31,.03);box(b,mat(tint(colour(it),-.06),.6),0,.14,0,.34,.075,.34,.02);box(b,q,0,.0,0,.055,.285,.33,.01);box(b,q,0,.0,0,.33,.285,.055,.01);box(b,q,0,.145,0,.06,.085,.355,.01);box(b,q,0,.145,0,.355,.085,.06,.01);bow(b,q,null,0,.24,0,.75);return carry;},
  balloons(g,it,r,s){const b=group(g);[[-.12,1.0,0],[.17,1.12,.05],[.07,.78,.15]].forEach(([x,y,z],i)=>{const c=mat(colour(it,i),.16),o=group(b);oval(o,c,x,y,z,.165,.2,.165);cone(o,c,x,y-.205,z,.026,.045,10);const h=oval(o,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.65}),x-.065,y+.08,z+.12,.028,.05,.02);h.rotation.z=-.4;cord(o,mat('#8c7a91'),[[0,-.03,0],[x*.3,y*.35,z],[x,y-.22,z]],.0045);s.ticks.push((t,f)=>{o.rotation.z=.04*sin(t*.0014+i*2)-f*.2;});});return {elbow:-1.0,armZ:.78,wave:.3};},
  sword(g,it){const b=group(g);b.rotation.set(.1,0,-.35);const m=mat(colour(it),.2,.35),q=new T.Shape();[[-.045,0],[.045,0],[.04,.46],[0,.56],[-.04,.46]].forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x,y));plate(b,m,q,.014,0,.08,0,.01);rod(b,mat(colour(it,1),.7),[0,-.1,0],[0,.06,0],.024);cord(b,gold(),[[-.13,.1,0],[-.06,.065,0],[0,.06,0],[.06,.065,0],[.13,.1,0]],.022);oval(b,gold(),0,-.12,0,.034);for(const side of sides)oval(b,mat('#e84a68',.2),side*.13,.1,.01,.027);return raise;},
  mic(g,it){const b=group(g);b.rotation.set(-.35,0,.12);rod(b,mat(colour(it),.35),[0,-.14,0],[0,.12,0],.024,.038);const m=mat(colour(it,1),.3,.4);oval(b,m,0,.18,0,.07,.075,.07);for(let i=-1;i<2;i++)ring(b,mat(tint(colour(it,1),-.25),.4),0,.18+i*.032,0,.069*sqrt(1-(i*.42)**2),.004).rotation.x=PI/2;ring(b,mat(colour(it)),0,.13,0,.052,.013).rotation.x=PI/2;return {...raise,elbow:-1.55,armZ:.42};},
  bouquet(g,it){const b=group(g,0,.02,.02);b.rotation.z=-.16;const p=mat(tint(colour(it),0),.7);surface(b,mat('#bfe6c0',.7),40,10,(u,v)=>{const a=u*TAU,q=mix(.17,.03,v)*(1+.06*sin(a*7)*(1-v));return [q*sin(a),.12-.27*v,q*cos(a)];});bow(b,mat(colour(it,1),.4),null,0,-.04,.075,.5);const f=[[0,.28,.03,.095],[-.11,.24,.05,.075],[.11,.24,.05,.08],[-.06,.27,-.08,.08],[.08,.29,-.07,.075],[0,.2,.13,.07],[-.13,.2,-.02,.06],[.14,.19,-.03,.06]];f.forEach(([x,y,z,q],i)=>{const o=flower(b,i%3===0?mat(colour(it,1),.6):i%3===1?p:mat('#ffc6dc',.6),mat('#ffce4a'),x,y,z,q);o.rotation.x=-.35;});for(let i=0;i<8;i++){const a=i/8*TAU,l=oval(b,mat('#5fae67',.7),.15*sin(a),.13,.15*cos(a),.035,.065,.015);l.rotation.y=a;}return raise;},
  carrot(g,it){const b=group(g,0,.03,.03);b.rotation.z=-.35;const m=mat(colour(it),.55);profile(b,m,[[.17,.02],[.155,.07],[.05,.075],[-.14,.035],[-.24,.004]],28);for(let i=0;i<4;i++)cord(b,mat(tint(colour(it),-.15)),spread(5,t=>{const a=-.5+t,y=.1-i*.07,q=.077-.015*i;return [q*sin(a+i),y,q*cos(a+i)];}),.005);for(let i=0;i<6;i++){const a=i/6*TAU;strand(b,mat(colour(it,1),.7),[[0,.15,0],[.05*sin(a),.26,.05*cos(a)],[.1*sin(a),.34,.1*cos(a)]],v=>.026*sin(PI*v)**.6+.004);}return raise;},
  camera(g,it){const b=group(g,.02,.1,.08),m=mat(colour(it),.5),d=mat('#322d3d',.4);box(b,m,0,0,0,.34,.2,.12,.03);box(b,mat('#d9d3df',.3,.2),0,.085,0,.34,.055,.122,.015);box(b,m,0,.125,0,.13,.07,.1,.02);const l=group(b,0,-.01,.07);rod(l,d,[0,0,0],[0,0,.09],.08);ring(l,mat('#e6e0ea',.25,.3),0,0,.09,.072,.012);oval(l,mat('#7fb5df',.06),0,0,.088,.058,.058,.02);oval(l,white(),-.02,.022,.106,.012);oval(b,mat('#ff5d6a',.3),.12,.125,0,.022,.016,.022);return carry;},
  paintbrush(g,it){const b=group(g);b.rotation.z=-.3;const m=mat(colour(it),.4);strand(b,m,[[0,-.2,0],[0,.05,0],[0,.24,0]],v=>.012+.014*sin(PI*v));rod(b,mat('#d9dbe4',.2,.5),[0,.22,0],[0,.31,0],.026,.032);strand(b,mat('#ff7d5c',.6),[[0,.3,0],[0,.38,0],[.015,.47,0]],v=>.04*sin(PI*Math.min(1,v*.75+.3))+.002);return raise;},
  lollipop(g,it){rod(g,white(),[0,-.16,0],[0,.2,0],.013);const b=group(g,0,.33,0);b.rotation.y=-.25;const c=[new T.Color(colour(it)),new T.Color('#fff4fa')];surface(b,mat('#ffffff',.14),60,16,(u,v)=>{const a=u*TAU,q=.15*sin(v*PI/2),k=c[Math.floor((u*8+v*2.2)%8)%2];return [q*sin(a),q*cos(a),.048*cos(v*PI/2),k];});surface(b,mat('#ffffff',.14),40,8,(u,v)=>{const a=u*TAU,q=.15*sin(v*PI/2);return [q*sin(a),q*cos(a),-.048*cos(v*PI/2),c[Math.floor((u*8+v*2.2)%8)%2]];});bow(g,mat(colour(it),.4),null,0,.16,.03,.4);return raise;},
  fan(g,it){const b=group(g,0,.02,.03);b.rotation.z=-.25;const m=mat(colour(it),.5),d=mat(tint(colour(it),-.3),.4);surface(b,m,80,4,(u,v)=>{const a=-1.15+u*2.3,q=.12+.24*v;return [q*sin(a),q*cos(a),.012*(2*Math.abs((u*18)%2-1)-1)];},false);for(let i=0;i<10;i++){const a=-1.15+i*2.3/9;rod(b,d,[0,0,.012],[.355*sin(a),.355*cos(a),.014],.007);}cord(b,mat(tint(colour(it),.5)),spread(18,t=>{const a=-1.15+t*2.3;return [.36*sin(a),.36*cos(a),.008];}),.011);oval(b,gold(),0,0,.02,.022);cord(b,d,[[0,-.01,.01],[.02,-.1,.02],[.015,-.16,.02]],.005);strand(b,m,[[.015,-.15,.02],[.015,-.19,.02],[.015,-.25,.02]],v=>.01+.018*v);return raise;},
  lantern(g,it,r,s){const b=group(g,0,-.02,.0),m=mat(colour(it),.6);m.emissive=new T.Color(colour(it));m.emissiveIntensity=.35;cord(b,mat('#7a4b3a'),[[0,.02,0],[0,-.06,0],[0,-.12,0]],.008);surface(b,m,48,30,(u,v)=>{const a=u*TAU,q=.045+.12*sin(PI*v)**.5+.006*cos(v*PI*14);return [q*sin(a),-.14-.3*v,q*cos(a)];});for(const y of [-.13,-.45])profile(b,mat('#8a4b34',.5),[[y+.018,.045],[y+.014,.062],[y-.014,.062],[y-.018,.045]]);strand(b,mat('#e8584a',.7),[[0,-.46,0],[0,-.52,0],[0,-.62,0]],v=>.012+.016*v);s.ticks.push((t,f,w)=>{b.rotation.z=f*.35+w*.05;});return {elbow:-.85,armZ:.72};},
 };
 const exp1=q=>Math.exp(-((q/.45)**2));

 /* ---------- back ---------- */
 const BACK={
  fairywings(g,it,r,s){const m=glass(tint(colour(it),.1),.62),edge=mat(tint(colour(it),-.12),.25),leaf=(sx,h,w,y)=>{const q=new T.Shape();q.moveTo(0,0);q.bezierCurveTo(w*.2*sx,h*.9,w*.9*sx,h*1.15,w*sx,h*.62);q.bezierCurveTo(w*1.05*sx,h*.2,w*.5*sx,y,0,0);return q;};
   for(const side of sides){const w=group(g,side*.03,0,0);for(const q of [leaf(side,.72,.95,-.12),leaf(side*.72,-.72,.85,.12)]){const o=mesh(w,new T.ShapeGeometry(q,26),m);o.renderOrder=1;cord(w,edge,q.getPoints(26).slice(0,-1).map(p=>[p.x,p.y,0]),.013,true);for(const k of [.35,.6,.82]){const p=q.getPointAt(k*.75);cord(w,edge,[[0,0,0],[p.x*.5,p.y*.62,.004],[p.x*.93,p.y*.93,0]],.005);}}for(let i=0;i<5;i++)star(w,mat('#fffdf0',.2),side*(.3+.13*i),.22+.17*sin(i*2.2),.012,.022);s.ticks.push((t,f)=>{w.rotation.y=side*(.3+.13*sin(t*.004)+.35*Math.abs(f));});}},
  butterfly(g,it,r,s){const b=group(g,0,.02,0);b.scale.setScalar(1.05);butterflyWings(b,colour(it),colour(it,1),s,.7);},
  angelwings(g,it,r,s){const c=new T.Color(colour(it)),geo=()=>{const e=new T.SphereGeometry(1,12,8);e.scale(.075,.27,.022);e.translate(0,-.2,0);return e;};for(const side of sides){const w=group(g,side*.06,.1,0),places=[];for(let row=0;row<3;row++)for(let i=0;i<9;i++){const t=i/8,x=side*(.05+t*(.72-row*.1)),y=.16+.3*sin(t*PI*.62)-row*.085,ang=side*(.18+t*.72);places.push({at:[x,y,-.035+row*.028],turn:[0,0,ang],size:(1.45-row*.33)*(1-.22*t),color:c.clone().multiplyScalar(row===0?.9:row===1?.96:1)});}many(w,mat('#ffffff',.85),geo(),places);strand(w,mat(colour(it),.8),[[0,.12,.03],[side*.28,.38,.03],[side*.6,.5,.02],[side*.8,.38,0]],v=>.07*(1-.6*v)+.012,.8);s.ticks.push((t,f)=>{w.rotation.y=side*(.32+.1*sin(t*.0026)+.35*Math.abs(f));});}
   const h=group(r.head);const o=ring(h,mat(colour(it,1),.2,.3),0,1.02,-.05,.3,.024);o.rotation.x=PI/2-.12;s.ticks.push(t=>{o.position.y=1.02+.015*sin(t*.002);});},
  cape(g,it,r,s){const m=mat(colour(it),.55),lining=mat(colour(it,1),.55),d=r.outline(1.5)[1];const point=(u,v,off=0)=>{const a=PI+(u-.5)*mix(2.5,2.9,v),y=1.875-1.36*v,q=.23+.42*v**.75+.028*v*sin(u*34);return [(q-off)*sin(a),y+.015*sin(u*34)*v,(q*.82-off)*cos(a)-.05*v];};
   for(const [mm,off] of [[m,0],[lining,.012]]){const o=surface(r.body,mm,72,30,(u,v)=>point(u,v,off),false);o.name='cape';s.hems.push({mesh:o,rest:o.geometry.attributes.position.array.slice()});}cord(r.body,lining,spread(20,t=>{const a=t*TAU;return [.2*sin(a),1.88+.005*cos(a),.165*cos(a)];}).slice(0,-1),.035,true);oval(r.body,gold(),0,1.87,.195,.04);},
  jetpack(g,it,r,s){const m=mat(colour(it),.25,.3),o=mat(colour(it,1),.4),d=mat('#5e6270',.5);box(g,d,0,-.03,.02,.22,.4,.1,.03);for(const side of sides){const c=group(g,side*.17,0,-.05);profile(c,m,[[.32,.004],[.3,.07],[.2,.125],[-.22,.125],[-.3,.09]],36);profile(c,o,[[.34,.004],[.31,.06],[.23,.119],[.215,.128]],36);profile(c,d,[[-.28,.07],[-.31,.085],[-.38,.1],[-.39,.07]]);ring(c,o,0,-.12,0,.126,.014).rotation.x=PI/2;const f=group(c,0,-.4,0),fire=new T.MeshBasicMaterial({color:'#ffb02e'}),core=new T.MeshBasicMaterial({color:'#fff2a8'});const a=cone(f,fire,0,-.11,0,.075,.24);a.rotation.x=PI;const b=cone(f,core,0,-.07,.015,.045,.15);b.rotation.x=PI;s.ticks.push(t=>{f.scale.y=1+.16*sin(t*.021+side)+.08*sin(t*.037);});}
   for(const side of sides)cord(r.body,d,[[side*.13,1.68,-r.outline(1.68)[1]-.03],[side*.2,1.88,-.03],[side*.2,1.8,.17],[side*.25,1.55,r.outline(1.55)[1]*.8+.03],[side*.29,1.42,-.05],[side*.13,1.4,-r.outline(1.4)[1]-.03]],.024);},
 };

 /* ---------- public ---------- */
 for(const shape in DressingSki.SKIS)HAND[shape]=(g,it)=>DressingSki.carried(g,it);
 function supports(it){const s=it.shape;if(it.bril)return !!ClothingDesigns.GLASSES[s];if(it.knit)return !!ClothingDesigns.KNITS[s];return ({hat:HAT[s],ears:EARS.includes(s),glasses:GLASSES.includes(s),neck:NECK.includes(s),bag:!!it.bag||BAG.includes(s),hand:HAND[s]||PLUSH[s],back:BACK[s],pet:PET[s],waist:WAIST.includes(s),apron:s==='apron'})[it.cat]?true:false;}
 const ON_TOP=['bowband','bigbow','hairband','catears','bunnyears','unicorn','starclips','daisyclip','butterflyclip'];
 function build(r,s,parent,it){
  if(it.knit){DressingKnit.build(r,s,parent,it);return;}
  if(it.bril){DressingGlasses.build(r,s,parent,it);return;}
  if(it.cat==='hat'){const k=DressingDoll.HAT_COVERS.includes(it.shape)?1:1+((r.volume||1)-1)*(ON_TOP.includes(it.shape)?1.75:1),g=group(parent,0,CY*(1-k),CZ*(1-k));g.scale.setScalar(k);HAT[it.shape](r,s,g,it);}else if(it.cat==='ears')earrings(r,s,parent,it);else if(it.cat==='glasses')glasses(r,s,parent,it);
  else if(it.cat==='neck')necklace(r,s,it);else if(it.cat==='waist')waist(r,s,it);else if(it.cat==='apron')apron(r,s,it);else if(it.cat==='bag')bag(r,s,it);
  else if(it.cat==='back'){const d=r.outline(1.6)[1],g=group(r.body,0,1.58,-d-(parent==='behind'?.4:.05));BACK[it.shape](g,it,r,s);}
  else if(it.cat==='pet'){const w=Math.max(.92,r.outline(.7)[0]+.42),g=group(r.root,Math.min(1.12,w),0,.3);PET[it.shape](g,it,s);}
  else if(it.cat==='hand'){const g=group(r.holders[1],0,-.02,.05);if(PLUSH[it.shape]){const k=critter(group(g,.05,-.04,.09),{...PLUSH[it.shape](it),plush:1});k.g.scale.setScalar(.78);k.g.rotation.y=-.2;s.hold[1]=carry;}else s.hold[1]=HAND[it.shape](g,it,r,s)||carry;}
 }
 return {supports,build};
})();
