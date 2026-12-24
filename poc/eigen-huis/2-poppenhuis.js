/* POC 2: opengewerkt 2D-poppenhuis. Alles in één beeld; slepen, neerzetten en ontdekken. Geen opdrachten. */
Poc.klaar(()=>{
 const {$,hint}=Poc,cv=$('#doek'),c=cv.getContext('2d'),TAU=Math.PI*2,A=400,BV=720,C=1040;
 const dakY=x=>-30+Math.abs(x-500)*.79;
 const kamers={zolder:{n:'Slaapzolder',x:20,y:-30,b:960,v:A,l:[500,40]},bad:{n:'Badkamer',x:16,y:416,b:476,v:BV,l:[270,416]},kleed:{n:'Kleedkamer',x:508,y:416,b:476,v:BV,l:[690,416]},keuken:{n:'Keuken',x:16,y:736,b:476,v:C,l:[330,736]},woon:{n:'Woonkamer',x:508,y:736,b:476,v:C,l:[745,736]}};
 const behang=['#e9c9d4','#a9c4b0','#c5b3dc','#a9bfdc','#efdcae','#e0a99b','#f3ead8'];
 const spelers=Poc.spelers(),papa=Poc.papa(),mensen=[...spelers,papa];
 const start=()=>({open:false,nacht:true,muur:{zolder:2,bad:3,kleed:0,keuken:4,woon:5},lamp:{zolder:1,bad:1,kleed:1,keuken:1,woon:1},vuur:1,boom:1,water:0,noot:0,n:20,d:[
  {i:1,k:'pop',w:0,x:640,y:C-6},{i:2,k:'pop',w:1,x:400,y:C-6},{i:3,k:'pop',w:mensen.length-1,x:565,y:BV-6},{i:4,k:'dier',e:'🐈',x:690,y:C-6},{i:5,k:'dier',e:'🐇',x:500,y:A-6},
  {i:6,k:'pak',c:0,x:845,y:C-4},{i:7,k:'pak',c:1,x:950,y:C-3},{i:8,k:'pak',c:2,x:905,y:C-1},{i:9,k:'ding',e:'🍪',x:345,y:0},{i:10,k:'ding',e:'☕',x:430,y:0},{i:11,k:'ding',e:'🧸',x:585,y:A-6},{i:12,k:'ding',e:'🦆',x:330,y:BV-6},{i:13,k:'deco',v:'krans',x:745,y:835},{i:14,k:'deco',v:'slinger',x:250,y:445},{i:15,k:'deco',v:'slinger',x:745,y:448},{i:16,k:'deco',v:'lampjes',x:250,y:768},{i:17,k:'ding',e:'🛷',x:1180,y:1130}]});
 let st=Poc.haal('2')||start();const bewaar=()=>Poc.bewaar('2',{...st,d:st.d.map(({vy,hop,hart,eet,...o})=>o)});

 // --- tekenhulp ---
 const licht=(k,f)=>{if(k.length===4)k='#'+[...k.slice(1)].map(q=>q+q).join('');const n=parseInt(k.slice(1),16),m=v=>Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f))));return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`;};
 function rr(g,x,y,b,h,r,f){g.beginPath();g.roundRect(x,y,b,h,r);if(f){g.fillStyle=f;g.fill();}}
 function vak(g,x,y,b,h,r,k){const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,licht(k,.14));q.addColorStop(1,licht(k,-.13));rr(g,x,y,b,h,r,q);g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.beginPath();g.moveTo(x+Math.min(12,b/3),y+2);g.lineTo(x+b-Math.min(12,b/3),y+2);g.stroke();}
 function bol(g,x,y,r,k,ry=r){const q=g.createRadialGradient(x-r*.35,y-ry*.4,r*.1,x,y,r*1.1);q.addColorStop(0,licht(k,.4));q.addColorStop(.6,k);q.addColorStop(1,licht(k,-.22));g.fillStyle=q;g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.fill();}
 function schaduw(g,x,y,b,a=.22){g.fillStyle=`rgba(50,25,50,${a})`;g.beginPath();g.ellipse(x,y,b/2,Math.max(3,b*.055),0,0,TAU);g.fill();}
 const emo=new Map();function emoji(g,e,x,y,s){const k=e;if(!emo.has(k)){const q=document.createElement('canvas');q.width=q.height=160;const h=q.getContext('2d');h.font='118px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';h.textAlign='center';h.textBaseline='middle';h.fillText(e,80,86);emo.set(k,q);}g.drawImage(emo.get(k),x-s/2*1.25,y-s/2*1.25,s*1.25,s*1.25);}
 function tak(g,x1,x2,y,zak=22){const n=Math.max(8,Math.round((x2-x1)/9));for(let i=0;i<=n;i++){const t=i/n,x=x1+(x2-x1)*t,yy=y+Math.sin(t*Math.PI)*zak;g.strokeStyle=i%2?'#2f6b4a':'#4b9166';g.lineWidth=4;g.lineCap='round';for(const d of [-1,1]){g.beginPath();g.moveTo(x,yy);g.lineTo(x+7*d,yy+(i%3-1)*6+4);g.stroke();}}for(let i=1;i<n;i+=3){const t=i/n;bol(g,x1+(x2-x1)*t,y+Math.sin(t*Math.PI)*zak+3,4,['#d8434f','#efc04f','#f4f0ff'][i%3]);}strik(g,x1,y,.7);strik(g,x2,y,.7);}
 function strik(g,x,y,s=1,k='#c2304a'){g.fillStyle=k;for(const d of [-1,1]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+d*20*s,y-17*s,x+d*19*s,y+1*s);g.quadraticCurveTo(x+d*18*s,y+12*s,x,y);g.fill();g.beginPath();g.moveTo(x,y);g.lineTo(x+d*13*s,y+24*s);g.lineTo(x+d*4*s,y+20*s);g.fill();}bol(g,x,y,5*s,k);}
 function krans(g,x,y,r=30){for(let i=0;i<34;i++){const a=i/34*TAU;bol(g,x+Math.cos(a)*r+Math.sin(i*3)*3,y+Math.sin(a)*r+Math.cos(i*5)*3,r*.23,i%2?'#3a7756':'#4f9169');}for(let i=0;i<8;i++){const a=i/8*TAU;bol(g,x+Math.cos(a)*r,y+Math.sin(a)*r,r*.12,i%2?'#d8434f':'#efc04f');}strik(g,x,y+r,r/28);}
 function snoer(g,p,now,aan=true,r=5){g.strokeStyle='#34543f';g.lineWidth=2;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke();p.forEach(([x,y],i)=>{if(i%2)return;const k=['#ffd45e','#ff6d62','#7be08f','#77b6ff'][i/2%4],f=aan?.55+.45*Math.sin(now/420+i*1.3):0;if(f>.1){g.globalAlpha=f*.4;g.fillStyle=k;g.beginPath();g.arc(x,y+5,r*2.7,0,TAU);g.fill();g.globalAlpha=1;}g.fillStyle=aan?k:licht(k,-.45);g.beginPath();g.ellipse(x,y+5,r*.8,r*1.15,0,0,TAU);g.fill();});}
 const boog=(x1,x2,y,n,z=14,per=1)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return[x1+(x2-x1)*t,y+Math.abs(Math.sin(t*Math.PI*per))*z];});
 function raam(g,x,y,b,h){rr(g,x-9,y-9,b+18,h+18,8,'#fff6e6');const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#26346b');q.addColorStop(1,'#5b74b5');rr(g,x,y,b,h,3,q);g.fillStyle='#fff';for(let i=0;i<13;i++){g.globalAlpha=.8;g.beginPath();g.arc(x+(i*.37%1)*b,y+(i*.61%1)*h,1.6+i%2,0,TAU);g.fill();}g.globalAlpha=1;g.fillStyle='#e9efff';g.beginPath();g.ellipse(x+b/2,y+h,b/2,8,0,Math.PI,0);g.fill();rr(g,x+b/2-3,y,6,h,0,'#fff6e6');rr(g,x,y+h/2-3,b,6,0,'#fff6e6');vak(g,x-16,y+h+7,b+32,10,4,'#fff1da');}
 function gordijn(g,x,y,b,h,k){for(const d of [0,1]){const a=d?x+b+10:x-10,s=d?-1:1;g.fillStyle=k;g.beginPath();g.moveTo(a-s*8,y-16);g.lineTo(a+s*32,y-16);g.quadraticCurveTo(a+s*28,y+h*.5,a+s*4,y+h*.62);g.lineTo(a+s*12,y+h+8);g.lineTo(a-s*10,y+h+8);g.fill();g.strokeStyle='rgba(0,0,0,.1)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.moveTo(a+s*(i*9),y-14);g.quadraticCurveTo(a+s*(i*8),y+h*.4,a+s*2,y+h*.6);g.stroke();}rr(g,a+(d?-10:0),y+h*.6,10,7,3,'#efc04f');}rr(g,x-24,y-21,b+48,7,4,'#a8704a');}

 // --- poppen ---
 const pop=new Map();
 function beeld(t){if(!t.outfit)t.outfit={...mensen[t.w].outfit};const sleutel=t.w+JSON.stringify(t.outfit);if(pop.get(t.i)?.sleutel===sleutel)return pop.get(t.i);const b={bron:Avatar.compose(mensen[t.w].look,{...t.outfit,pet:undefined}),sleutel};
  b.voet=DOLL_MANIFEST.feet+Avatar.TOP;b.s=(t.w===mensen.length-1?238:206)/DOLL_MANIFEST.feet;pop.set(t.i,b);return b;}
 const HEUP=275; // hoogte heup in het poppenbeeld (zonder TOP)
 function tekenPop(g,t,now){const b=beeld(t),s=b.s,W=b.bron.width,hy=HEUP+Avatar.TOP,H=b.voet,p=t.plek!=null&&plekken[t.plek];const danst=Poc.speelt()&&!p,wieg=sleep?.t===t?Math.sin(now/110)*.09:danst?Math.sin(now/240+t.i)*.07:0,hop=(t.hop>0?-Math.sin((1-t.hop)*Math.PI)*46:0)-(danst?Math.abs(Math.sin(now/240+t.i))*10:0);
  g.save();g.translate(t.x,t.y+hop);
  if(p?.s==='lig'){g.translate(p.d*4,-14);g.rotate(-p.d*Math.PI/2);g.translate(0,b.voet*s*.5);g.drawImage(b.bron,-W*s/2,-H*s,W*s,b.bron.height*s);g.restore();return;}
  if(p?.s==='zit'){const boven=hy*s,been=(H-hy)*s*.52;g.drawImage(b.bron,0,hy-4,W,H-hy+6,-W*s/2,-4,W*s,been);g.drawImage(b.bron,0,0,W,hy,-W*s/2,-boven,W*s,boven);g.restore();return;}
  if(!sleep||sleep.t!==t)schaduw(g,0,-hop,70,.2);g.rotate(wieg);g.drawImage(b.bron,-W*s/2,-H*s,W*s,b.bron.height*s);g.restore();}
 function pakje(g,t,s=1){const [k,l]=[['#c2304a','#f5d27a'],['#3f7d5a','#fff3df'],['#8e6cc9','#f5d27a'],['#5f93c9','#fff'],['#e79ab8','#c2304a']][t.c%5],b=(42+t.c%3*8)*s,h=(38+t.c%2*12)*s;schaduw(g,t.x,t.y,b);vak(g,t.x-b/2,t.y-h,b,h,4,k);g.fillStyle=l;g.fillRect(t.x-4*s,t.y-h,8*s,h);g.fillRect(t.x-b/2,t.y-h*.58,b,7*s);strik(g,t.x,t.y-h-2,.72*s,l);}
 function deco(g,t,now){const {x,y}=t;if(t.v==='slinger')tak(g,x-120,x+120,y);else if(t.v==='krans')krans(g,x,y,32);else if(t.v==='lampjes')snoer(g,boog(x-140,x+140,y,29,20,2),now);else if(t.v==='sok'){vak(g,x-15,y-32,30,46,5,'#c2304a');vak(g,x-15,y+4,42,22,11,'#c2304a');rr(g,x-19,y-38,38,14,6,'#fff6ea');}else if(t.v==='bal'){g.strokeStyle='#d9b45a';g.lineWidth=2;g.beginPath();g.moveTo(x,y-40);g.lineTo(x,y-18);g.stroke();bol(g,x,y,18,t.kl||'#8e6cc9');rr(g,x-5,y-22,10,7,2,'#efc04f');}else if(t.v==='strik')strik(g,x,y,1.5);else emoji(g,t.v,x,y,52);}
 const maatVan=t=>t.k==='pop'?[88,t.w===mensen.length-1?225:195]:t.k==='dier'?[70,62]:t.k==='pak'?[58,64]:t.k==='ding'?[54,50]:t.v==='slinger'?[240,50]:t.v==='lampjes'?[280,52]:[66,66];

 // --- vaste plekken en oppervlakken ---
 const plekken=[{x:722,y:978,s:'zit',n:'bank'},{x:796,y:978,s:'zit',n:'bank'},{x:350,y:1000,s:'zit',n:'tafel'},{x:432,y:1000,s:'zit',n:'tafel'},{x:228,y:342,s:'lig',d:1,n:'bed'},{x:772,y:342,s:'lig',d:-1,n:'bed'},{x:150,y:712,s:'bad',n:'bad'},{x:436,y:672,s:'zit',n:'wc'},{x:800,y:674,s:'zit',n:'piano'}];
 const vlakken=[[320,472,962],[116,284,934],[524,668,868],[534,656,505],[446,554,340],[305,372,640]];
 const spullen={
  // achterlaag: vast getekend
  achter(g){
   for(const [id,k] of Object.entries(kamers)){const kl=behang[st.muur[id]];g.save();g.beginPath();if(id==='zolder'){g.moveTo(-10,A);g.lineTo(500,-20);g.lineTo(1010,A);}else g.rect(k.x,k.y,k.b,k.v-k.y);g.clip();
     const q=g.createLinearGradient(0,k.y,0,k.v);q.addColorStop(0,licht(kl,.1));q.addColorStop(1,licht(kl,-.1));g.fillStyle=q;g.fillRect(-10,k.y-10,1020,k.v-k.y+10);
     g.fillStyle='rgba(255,255,255,.2)';if(id==='bad'){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;for(let x=k.x;x<k.x+k.b;x+=34){g.beginPath();g.moveTo(x,560);g.lineTo(x,k.v);g.stroke();}for(let y=560;y<k.v;y+=34){g.beginPath();g.moveTo(k.x,y);g.lineTo(k.x+k.b,y);g.stroke();}vak(g,k.x,552,k.b,10,2,'#ffffff');}
     else if(id==='woon'||id==='kleed')for(let x=k.x;x<k.x+k.b;x+=44)g.fillRect(x,k.y,20,k.v);else if(id==='zolder')for(let i=0;i<60;i++){g.beginPath();const x=30+i*97%950,y=i*53%400;for(let j=0;j<10;j++){const a=j*.628-1.57,r=j%2?3:7;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}g.fill();}else for(let i=0;i<50;i++){g.beginPath();g.arc(k.x+(i*71%k.b),k.y+(i*43%300),4,0,TAU);g.fill();}
     g.fillStyle='rgba(60,30,60,.1)';g.fillRect(k.x-30,k.y,k.b+60,id==='zolder'?0:16);
     const f=g.createLinearGradient(0,k.v-26,0,k.v);f.addColorStop(0,id==='bad'?'#dfe9f2':'#c98f63');f.addColorStop(1,id==='bad'?'#b9cad9':'#a26a45');g.fillStyle=f;g.fillRect(-10,k.v-26,1020,26);g.strokeStyle='rgba(80,40,30,.18)';g.lineWidth=2;for(let x=k.x+20;x<k.x+k.b;x+=62){g.beginPath();g.moveTo(x,k.v-26);g.lineTo(x-9,k.v);g.stroke();}vak(g,k.x-30,k.v-38,k.b+60,13,1,'#fff3e0');g.restore();}
   // zolder
   rr(g,444,96,112,112,60,'#fff6e6');g.save();g.beginPath();g.arc(500,152,46,0,TAU);g.clip();g.fillStyle='#34468a';g.fillRect(440,90,130,130);g.fillStyle='#fff';for(let i=0;i<9;i++){g.beginPath();g.arc(458+i*37%86,110+i*23%84,2,0,TAU);g.fill();}g.fillStyle='#fff1c4';g.beginPath();g.arc(516,138,13,0,TAU);g.fill();g.restore();rr(g,497,106,6,92,0,'#fff6e6');rr(g,454,149,92,6,0,'#fff6e6');
   for(const [x,k,d] of [[128,'#8e6cc9',1],[668,'#e08aa8',-1]]){const hx=d>0?x:x+192;schaduw(g,x+102,A-6,220);vak(g,hx,292,14,102,6,'#a8704a');vak(g,d>0?x+190:x,322,14,72,6,'#a8704a');vak(g,x+6,352,192,28,5,'#b98058');vak(g,x+10,334,184,24,9,'#fffaf0');rr(g,d>0?x+16:x+136,320,52,24,11,'#fff');}
   vak(g,446,340,108,52,7,'#c98a5e');vak(g,442,333,116,14,6,'#a8704a');rr(g,492,346,16,14,3,'#efc04f');emoji(g,'⭐',474,370,20);emoji(g,'❤️',528,370,18);
   g.fillStyle='#b8455a';g.beginPath();g.ellipse(612,A-10,58,8,0,0,TAU);g.fill();g.strokeStyle='#fff0d8';g.lineWidth=3;g.stroke();
   // badkamer
   raam(g,60,462,96,72);rr(g,298,458,82,92,40,'#fff6e6');rr(g,305,465,68,78,34,'#cfe4f0');g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=5;g.beginPath();g.moveTo(322,520);g.lineTo(350,484);g.stroke();
   vak(g,326,650,26,60,6,'#fff');vak(g,300,634,78,24,11,'#fff');rr(g,334,612,8,22,3,'#9fb0c0');rr(g,334,610,22,7,3,'#9fb0c0');vak(g,404,585,64,56,8,'#fff');vak(g,412,668,48,44,12,'#fff');vak(g,402,656,68,18,9,'#f2f5fa');rr(g,430,594,14,6,3,'#9fb0c0');vak(g,216,470,60,8,3,'#a8704a');['#d8434f','#4d9d6b','#efc04f'].forEach((k,i)=>vak(g,222+i*17,448,12,22,3,k));
   // kleedkamer
   vak(g,524,506,144,206,8,'#b77fa0');for(const x of [532,598]){vak(g,x,518,62,180,6,'#e9bfd2');bol(g,x===532?588:604,612,4,'#efc04f');}krans(g,596,572,22);schaduw(g,596,BV-6,150);
   raam(g,712,474,76,80);gordijn(g,712,474,76,80,'#c2304a');vak(g,730,600,140,44,6,'#5a3d4e');vak(g,722,640,158,18,4,'#6d4a5e');for(let i=0;i<14;i++)rr(g,728+i*10.4,644,9,11,1,'#fff8ec');for(let i=0;i<13;i++)if(i%7!==2&&i%7!==6)rr(g,735+i*10.4,643,5,7,1,'#2c2733');for(const x of [728,862])vak(g,x,656,12,56,3,'#5a3d4e');rr(g,775,606,50,32,2,'#fffaf0');emoji(g,'🎵',800,622,20);
   rr(g,902,520,66,178,33,'#efc04f');const s=g.createLinearGradient(905,520,968,700);s.addColorStop(0,'#e3f1f8');s.addColorStop(1,'#a9c6d9');rr(g,909,527,52,164,26,s);vak(g,892,694,86,14,6,'#a8704a');
   // keuken
   raam(g,150,782,100,74);gordijn(g,150,782,100,74,'#4d9d6b');vak(g,28,816,82,216,10,'#9cc7bd');rr(g,28,892,82,3,0,'rgba(0,0,0,.15)');rr(g,98,846,5,34,3,'#fff');rr(g,98,904,5,50,3,'#fff');emoji(g,'🎄',58,866,26);emoji(g,'⛄',68,930,26);
   vak(g,116,942,168,90,5,'#e8d3b4');vak(g,112,932,176,13,4,'#a8704a');vak(g,204,954,74,70,5,'#d8bd96');bol(g,268,985,3.5,'#a8704a');rr(g,128,928,64,5,2,'#4a4657');emoji(g,'🫖',160,914,34);
   vak(g,300,800,170,9,3,'#a8704a');['🍯','🫙','🍎','🥧'].forEach((e,i)=>emoji(g,e,322+i*42,784,32));for(const x of [350,432]){vak(g,x-22,998,44,10,5,'#c2304a');for(const d of [-14,10])vak(g,x+d,1006,6,26,2,'#8a5a3c');}
   // woonkamer
   vak(g,532,880,128,152,5,'#b86a5a');g.fillStyle='#c97c69';for(let r=0;r<7;r++)for(let k=0;k<4;k++)rr(g,536+k*31+(r%2?6:0),886+r*21,26,16,3,(r+k)%2?'#c97c69':'#a95a4d');vak(g,520,866,152,16,5,'#8a5a3c');rr(g,558,914,78,118,[38,38,0,0],'#33222c');vak(g,526,1026,142,10,3,'#8d5a4c');vak(g,574,740,44,126,0,'#b86a5a');
   raam(g,700,790,92,82);gordijn(g,700,790,92,82,'#3f7d5a');rr(g,540,870,112,2,0,'#6a4030');
   g.fillStyle='#8e4356';g.beginPath();g.ellipse(752,C-9,108,9,0,0,TAU);g.fill();g.strokeStyle='#f6dfa8';g.lineWidth=3;g.stroke();
   schaduw(g,758,C-5,180);vak(g,676,906,166,84,20,'#a9314a');for(const x of [682,828])vak(g,x,1018,8,14,2,'#8a5a3c');vak(g,672,974,174,44,14,'#c2304a');for(const x of [668,828])vak(g,x,940,24,78,11,'#b52b45');
   // boom
   vak(g,889,1008,34,24,4,'#a34a4a');vak(g,900,990,12,22,2,'#7a5138');for(let i=0;i<5;i++){const b=74-i*12,y=1002-i*40;const q=g.createLinearGradient(906-b,0,906+b,0);q.addColorStop(0,'#2f6b4a');q.addColorStop(.45,'#4f9a6c');q.addColorStop(1,'#2c6245');g.fillStyle=q;g.beginPath();g.moveTo(906,y-74);g.quadraticCurveTo(906+b*.45,y-22,906+b,y);for(let j=0;j<6;j++)g.quadraticCurveTo(906+b-(j+.5)*b/3,y+11,906+b-(j+1)*b/3,y);g.quadraticCurveTo(906-b*.45,y-22,906,y-74);g.fill();}
   for(let i=0;i<16;i++){const y=812+i*12,b=(y-770)*.27;bol(g,906+Math.sin(i*2.4)*b,y,6,['#d8434f','#efc04f','#a98be0','#f4f0ff'][i%4]);}
   vak(g,916+22,C-6-0,1,1,0,'#a26a45');},
  // voorlaag: hoort vóór de poppen
  voor(g){
   for(const [i,x,k,d] of [[4,128,'#8e6cc9',1],[5,668,'#e08aa8',-1]]){const vol=st.d.some(t=>t.plek===i),h=vol?58:26,bx=d>0?x+(vol?86:64):x+6;vak(g,bx,360-h,vol?112:134,h+14,13,k);rr(g,d>0?bx:bx+(vol?96:118),360-h,16,h+14,8,'#fff6ea');g.fillStyle='rgba(255,236,170,.9)';for(let j=0;j<4;j++){g.beginPath();g.arc(bx+30+j*21,372-h*(j%2?.35:.75),4,0,TAU);g.fill();}}
   vak(g,40,636,214,72,[10,10,34,34],'#fdfdff');vak(g,34,630,226,14,7,'#fff');for(const x of [66,214])vak(g,x,704,16,12,4,'#efc04f');rr(g,46,606,8,26,3,'#9fb0c0');rr(g,46,602,26,8,4,'#9fb0c0');
   if(st.water)for(let i=0;i<15;i++)bol(g,56+i*13.5,628-Math.abs(Math.sin(i*2.1+performance.now()/900))*9,10+i%3*4,'#f4fbff');
   vak(g,316,960,160,13,5,'#a8704a');rr(g,366,960,60,30,[0,0,6,6],'#c2304a');for(const x of [326,458])vak(g,x,972,9,62,3,'#8a5a3c');
  }
 };
 let cacheA;function teken2(){cacheA=cacheA||Object.assign(document.createElement('canvas'),{width:2060,height:2200});const g=cacheA.getContext('2d');g.setTransform(2,0,0,2,30,80);g.clearRect(-20,-50,1040,1110);spullen.achter(g);}
 function romp(g){ // wanden, vloeren, dak
  for(const y of [A,BV])vak(g,0,y,1000,16,0,'#efe0cb');for(const x of [0,984])vak(g,x,A,16,C-A,0,'#efe0cb');vak(g,492,BV-304,16,C-BV+304,0,'#efe0cb');vak(g,-14,C,1028,20,4,'#9c8a93');}
 function dak(g,now){for(const d of [-1,1]){g.save();g.lineCap='round';g.strokeStyle='#8f3f4e';g.lineWidth=30;g.beginPath();g.moveTo(500,-36);g.lineTo(500+d*560,406);g.stroke();g.strokeStyle='#f2f6ff';g.lineWidth=24;g.beginPath();g.moveTo(500,-56);g.lineTo(500+d*556,383);g.stroke();for(let i=1;i<11;i++)bol(g,500+d*i*52,-46+i*41+8,17+i%3*4,'#e6edff',12);g.restore();
   const p=Array.from({length:33},(_,i)=>[500+d*(10+i*17),-14+i*13.4+(i%4===2?9:0)+4]);snoer(g,p,now,true,6);}
  }
 function schoorsteen(g,now){vak(g,712,-20,74,170,3,'#b86a5a');vak(g,704,-34,90,22,4,'#8d5a4c');rr(g,702,-48,94,19,9,'#f2f6ff');if(st.vuur)for(let i=0;i<5;i++){const t=(now/4200+i/5)%1;g.globalAlpha=.35*(1-t);bol(g,749+Math.sin(t*5+i)*14,-56-t*130,10+t*24,'#dfe4f5');}g.globalAlpha=1;}
 function gevel(g,t){if(t>=.99)return;for(const d of [0,1]){g.save();const h=d?1000:0;g.translate(h,0);g.transform(1-t*1.06,(d?1:-1)*t*-.05,0,1,0,0);g.translate(-h,0);g.beginPath();g.rect(d?500:-60,-60,560,1130);g.clip();
   g.fillStyle=(()=>{const q=g.createLinearGradient(0,0,0,C);q.addColorStop(0,'#cf8b7c');q.addColorStop(1,'#b86a5e');return q;})();g.beginPath();g.moveTo(-10,A+14);g.lineTo(500,-20);g.lineTo(1010,A+14);g.lineTo(1000,A+14);g.lineTo(1000,C);g.lineTo(0,C);g.lineTo(0,A+14);g.closePath();g.fill();g.save();g.clip();
   g.fillStyle='rgba(255,255,255,.1)';for(let r=0;r<30;r++)for(let k=0;k<14;k++){const x=k*74+(r%2?37:0),y=60+r*33;if(y>dakY(x+20)+24&&(r*7+k*3)%5<2)rr(g,x,y,56,18,4,'rgba(255,255,255,.1)');}g.restore();
   const w=(x,y,b,h)=>{rr(g,x-10,y-10,b+20,h+20,8,'#fff6e6');const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#ffd98a');q.addColorStop(1,'#ffb765');rr(g,x,y,b,h,4,q);rr(g,x+b/2-4,y,8,h,0,'#fff6e6');rr(g,x,y+h/2-4,b,8,0,'#fff6e6');rr(g,x-20,y+h+7,b+40,14,7,'#eef3ff');tak(g,x-8,x+b+8,y-12,14);};
   w(90,500,110,130);w(290,500,110,130);w(600,500,110,130);w(800,500,110,130);w(90,810,140,120);w(770,810,140,120);rr(g,430,130,140,140,70,'#fff6e6');rr(g,442,142,116,116,58,'#ffd07a');rr(g,496,142,8,116,0,'#fff6e6');rr(g,442,196,116,8,0,'#fff6e6');
   rr(g,384,776,232,264,[60,60,0,0],'#fff6e6');vak(g,398,792,102,248,[48,0,0,0],'#3f7d5a');vak(g,500,792,102,248,[0,48,0,0],'#3f7d5a');for(const x of [416,520]){vak(g,x,930,66,84,5,'#4f9169');krans(g,x+33,872,24);}bol(g,490,928,6,'#efc04f');bol(g,510,928,6,'#efc04f');tak(g,384,616,772,20);tak(g,20,490,430,30);tak(g,510,980,430,30);
   g.fillStyle=`rgba(30,20,50,${t*.5})`;g.fillRect(-60,-60,1120,1130);g.restore();}
  if(t<.02){rr(g,380,318,240,46,16,'#fff6e6');g.fillStyle='#5b4281';g.font='900 24px "Trebuchet MS",sans-serif';g.textAlign='center';g.fillText(spelers.map(p=>p.name).join(' & ').slice(0,22),500,349,220);}}
 function tuin(g,now,v){const nacht=st.nacht,q=g.createLinearGradient(0,v.y0,0,C+40);q.addColorStop(0,nacht?'#1d2754':'#8fc3ec');q.addColorStop(1,nacht?'#5c6fb0':'#e3f1fb');g.fillStyle=q;g.fillRect(v.x0,v.y0,v.b,v.h);
  if(nacht){g.fillStyle='#fff';for(let i=0;i<90;i++){g.globalAlpha=.35+.5*Math.abs(Math.sin(now/1300+i));g.beginPath();g.arc(-900+i*173%2800,-900+i*97%1500,1.5+i%3*.7,0,TAU);g.fill();}g.globalAlpha=1;}
  const mx=maan[0],my=maan[1];g.globalAlpha=.25;bol(g,mx,my,80,nacht?'#fff1c4':'#ffe27a');g.globalAlpha=1;bol(g,mx,my,50,nacht?'#fff1cf':'#ffd34f');
  const s1=nacht?'#8495cf':'#d6e6f5',s2=nacht?'#b9c6f0':'#ffffff';g.fillStyle=s1;g.beginPath();g.moveTo(v.x0,C-60);for(let x=-1400;x<=2400;x+=200)g.quadraticCurveTo(x+100,C-190+Math.sin(x)*60,x+200,C-80);g.lineTo(v.x0+v.b,v.y0+v.h);g.lineTo(v.x0,v.y0+v.h);g.fill();
  const boom=(x,y,s)=>{for(let i=0;i<4;i++){const b=(70-i*13)*s,yy=y-i*44*s;g.fillStyle=nacht?'#2c5a5a':'#4c8f70';g.beginPath();g.moveTo(x,yy-90*s);g.lineTo(x+b,yy);g.lineTo(x-b,yy);g.fill();g.fillStyle=s2;g.beginPath();g.moveTo(x,yy-90*s);g.lineTo(x+b*.55,yy-41*s);g.quadraticCurveTo(x+b*.2,yy-52*s,x,yy-36*s);g.quadraticCurveTo(x-b*.25,yy-52*s,x-b*.55,yy-41*s);g.fill();}};
  for(const [x,s] of [[-520,1.5],[-330,1.1],[-110,1.35],[1120,1.4],[1330,1.05],[1520,1.6],[-800,1.3],[1800,1.3]])boom(x,C-10,s);
  g.fillStyle=s2;g.beginPath();g.moveTo(v.x0,C);g.quadraticCurveTo(-300,C-34,0,C+8);g.lineTo(1000,C+8);g.quadraticCurveTo(1300,C-34,v.x0+v.b,C);g.lineTo(v.x0+v.b,v.y0+v.h+9);g.lineTo(v.x0,v.y0+v.h+9);g.fill();g.fillStyle=nacht?'#a3b2e2':'#e8f1fa';for(let i=0;i<14;i++){g.beginPath();g.ellipse(-700+i*197,C+90+i*61%260,90,11,0,0,TAU);g.fill();}
  // sneeuwpop
  const x=-150,y=C+66,w=nieskop>0?Math.sin(now/40)*4:0;schaduw(g,x,y,130);bol(g,x,y-48,54,'#f4f7ff',50);bol(g,x+w*.5,y-125,40,'#f4f7ff',37);bol(g,x+w,y-184,31,'#f8faff');vak(g,x-34+w,y-215,68,8,3,'#3b3550');vak(g,x-21+w,y-254,42,42,4,'#3b3550');rr(g,x-21+w,y-226,42,9,0,'#c2304a');for(const d of [-11,11])bol(g,x+d+w,y-190,4,'#2c2733');g.fillStyle='#f08a3c';g.beginPath();g.moveTo(x+w,y-184);g.lineTo(x+32+w,y-178);g.lineTo(x+w,y-174);g.fill();rr(g,x-30+w*.7,y-161,60,13,6,'#c2304a');rr(g,x+8+w*.7,y-158,14,40,5,'#c2304a');for(const d of [-112,-132])bol(g,x+w*.5,y+d,4,'#2c2733');g.strokeStyle='#7a5138';g.lineWidth=6;for(const d of [-1,1]){g.beginPath();g.moveTo(x+d*36,y-128);g.lineTo(x+d*80,y-160+w*d);g.stroke();}
 }
 let maan=[1010,-210],nieskop=0;

 // --- beeld ---
 let sch=1,ox=0,oy=0,pan={x:0,y:0},dicht=false,openT=st.open?1:0,dpr=1;
 function uitsnede(){const w=innerWidth,h=innerHeight,staand=w/h<.85;let s=staand?w/1090:Math.min((h-84)/1150,w/1100);if(dicht)s*=staand?2.05:1.7;sch=s;const lade=$('#lade').hidden?0:Math.min(170,h*.24);
  const cx=500+(dicht?pan.x:0),cy=(staand?500:480)+(dicht?pan.y:0);ox=w/2-cx*s;oy=(h-lade-(staand?20:0))/2+20-cy*s;if(!staand&&!dicht)oy=h-lade*.6-80-1062*s;maan=staand?[1010,-210]:[1270,60];}
 const wereld=e=>({x:(e.clientX-ox)/sch,y:(e.clientY-oy)/sch});
 function maat(){dpr=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;}addEventListener('resize',maat);
 const inHuis=(x,y)=>x>0&&x<1000&&y<C+4&&y>dakY(x);

 // --- losse regels ---
 const vloerOnder=(x,y)=>{if(x>4&&x<996){for(const v of [A,BV,C])if(y<=v+14&&(v!==A||y>dakY(x)-60))return v-6;return Math.min(1290,Math.max(C+34,y));}return Math.min(1290,Math.max(C+18,y));};
 function landing(t){let v=vloerOnder(t.x,t.k==='pop'&&inHuis(t.x,t.y-80)?t.y-80:t.y);if(t.k==='ding'||t.k==='dier'||t.k==='pak')for(const [a,b,y] of vlakken)if(t.x>a&&t.x<b&&t.y<=y+16&&y<v)v=y;return v;}
 function losLaten(t){delete t.plek;if(t.k==='deco')return;if(inHuis(t.x,t.y)){t.x=Math.max(46,Math.min(954,t.x));if(t.y>416&&Math.abs(t.x-500)<44)t.x=t.x<500?456:544;}
  if(t.k==='pop'){let b=null;plekken.forEach((p,i)=>{const my=t.y-(p.s==='lig'?70:40),d=Math.hypot(t.x-p.x,(my-(p.y-40))*.8);if(d<(p.s==='lig'?92:66)&&!st.d.some(o=>o!==t&&o.plek===i)&&(!b||d<b.d))b={i,d};});
   if(b){const p=plekken[b.i];t.plek=b.i;t.x=p.x;t.y=p.y;Sound.play('pop');hint({bank:'Gezellig op de bank.',tafel:'Aan tafel! Geef eens iets lekkers.',bed:'Ssst, lekker slapen.',bad:st.water?'Heerlijk warm badderen!':'Tik op het bad voor water en schuim.',wc:'Even privacy, alsjeblieft!',piano:'Tik op de piano om te spelen.'}[p.n]);return;}
   if(t.x>524&&t.x<668&&t.y-80>430&&t.y-80<BV)omkleden(t);}
  if(t.k==='ding'){const o=st.d.find(o=>o.k==='pop'&&Math.abs(o.x-t.x)<62&&t.y>o.y-215&&t.y<o.y+10);if(o){const muts={'🎅':'hat_kerstmuts','👑':'hat_kroon'}[t.e];
    if(muts){const id=ITEM_BY_ID[muts]?muts:ITEMS.find(i=>i.cat==='hat'&&/kroon|tiara/.test(i.id))?.id;o.outfit.hat=o.outfit.hat===id?undefined:id;if(!o.outfit.hat)delete o.outfit.hat;weg(t);o.hop=1;o.hart=1;Sound.play('ster');return hint(mensen[o.w].name+' heeft iets nieuws op!');}
    if('🍪☕🍎🥧🎂🍬🥛🍞🧁🍊'.includes(t.e)){t.x=o.x+24;weg(t);o.eet=1.6;o.eetE=t.e;Sound.play('pop');setTimeout(()=>Sound.play('pop'),350);setTimeout(()=>Sound.play('ster'),800);return hint('Mmm! '+mensen[o.w].name+' vindt het heerlijk.');}
    o.hart=1;Sound.play('ster');}}
  t.vy=0;}
 const weg=t=>{st.d=st.d.filter(o=>o!==t);pop.delete(t.i);};
 const erbij=o=>{const t={i:++st.n,...o};st.d.push(t);if(st.d.length>90)st.d.splice(st.d.findIndex(o=>o.k!=='pop'),1);return t;};
 function omkleden(t){t.kl=(t.kl??t.w)+1;const q={outfit:{...t.outfit}};Poc.kerstkleding(q,t.kl);t.outfit=q.outfit;t.hop=1;Sound.play('tada');const [x,y]=[t.x*sch+ox,(t.y-110)*sch+oy];Poc.feest(x,y,26);hint('Tadaa! Een nieuwe kerstoutfit.');}
 const eten=['🍎','🥛','🧁','🍊','🎂'],speelgoed=['🧸','🚂','🪀','🎨','⚽','🪁','🎺','🪆'];let oven=0,kerstman=-1,gegooid=0;
 // Tikplekken in huis: [x,y,b,h,actie]
 const tikken=[
  [520,866,152,174,()=>{st.vuur^=1;Sound.play(st.vuur?'ding':'klik');hint(st.vuur?'Het vuur knettert weer.':'Het vuur is uit.');}],
  [838,770,140,262,()=>{st.boom^=1;Sound.play(st.boom?'ding':'klik');hint(st.boom?'De boom straalt!':'De lampjes zijn uit.');}],
  [28,816,82,216,()=>{erbij({k:'ding',e:eten[Math.random()*eten.length|0],x:128+Math.random()*20,y:900,vy:-3});Sound.play('pop');hint('Iets lekkers uit de koelkast! Sleep het naar een poppetje.');}],
  [112,932,176,100,()=>{if(oven>0)return hint('De koekjes zijn nog aan het bakken…');oven=3;Sound.play('klik');hint('De koekjes gaan de oven in…');}],
  [34,596,226,120,()=>{st.water^=1;Sound.play('pop');hint(st.water?'Het bad loopt vol met schuim!':'Het bad loopt leeg.');}],
  [524,506,144,206,()=>{const t=st.d.filter(t=>t.k==='pop'&&t.plek==null&&t.y>416&&t.y<BV+5&&t.x>500).sort((a,b)=>Math.abs(a.x-596)-Math.abs(b.x-596))[0];t?omkleden(t):hint('Sleep een poppetje naar de kast voor een kerstoutfit.');}],
  [722,600,158,60,()=>{const [f,l]=Poc.lied[st.noot++%Poc.lied.length];Poc.noot(f,0,.7,.13);noten.push({x:760+Math.random()*80,y:596,l:1});if(st.noot===1)hint('Blijf tikken: je speelt Jingle Bells!');if(st.noot%Poc.lied.length===0){Poc.feest(800*sch+ox,600*sch+oy,40);hint('Bravo! Het hele liedje!');}}],
  [402,585,68,130,()=>{Sound.play('fout');hint('Spoelen maar! 🚽');}],[892,520,86,190,()=>{Sound.play('ster');hint('Spiegeltje, spiegeltje… wat zie je er mooi uit!');}],
  [444,96,112,112,()=>{st.nacht=!st.nacht;Sound.play('ding');}],[442,333,116,60,()=>{erbij({k:'ding',e:speelgoed[Math.random()*speelgoed.length|0],x:500+Math.random()*60-30,y:300,vy:-5});Sound.play('pop');hint('Speelgoed uit de kist!');}]];
 const noten=[];
 function santa(){if(kerstman>=0)return;kerstman=0;gegooid=0;Sound.play('tada');hint('Ho ho ho! Daar is de kerstman!');}
 function kamerBij(x,y){return Object.keys(kamers).find(id=>{const k=kamers[id];return x>k.x&&x<k.x+k.b&&y>k.y&&y<k.v&&(id!=='zolder'||y>dakY(x));});}
 let kamer='woon';
 function tikOp(p,e){if(!st.open){st.open=true;Sound.play('tada');hint('Sleep de poppetjes door het huis, en tik op alles om te ontdekken.');knoppen();return bewaar();}
  if(tab==='muur'&&!$('#lade').hidden){const k=kamerBij(p.x,p.y);if(k){kamer=k;Sound.play('klik');return lade();}}
  if(Math.hypot(p.x-maan[0],p.y-maan[1])<75||(p.x>700&&p.x<800&&p.y<120&&p.y<dakY(p.x)))return santa();
  if(Math.abs(p.x+150)<75&&p.y>C-190&&p.y<C+70){nieskop=.8;Sound.play('fout');return hint('Hatsjoe! De sneeuwpop heeft het koud.');}
  for(const [id,k] of Object.entries(kamers)){const [lx,ly]=k.l;if(Math.abs(p.x-lx)<38&&p.y>ly&&p.y<ly+92){st.lamp[id]^=1;Sound.play('klik');return bewaar();}}
  for(const [x,y,b,h,f] of tikken)if(p.x>x&&p.x<x+b&&p.y>y&&p.y<y+h){f();return bewaar();}}
 function tikDing(t,e){if(t.k==='pak'){Poc.feest(e.clientX,e.clientY,40);Sound.play('tada');const n=speelgoed[Math.random()*speelgoed.length|0];t.k='ding';t.e=n;t.vy=-6;hint('Uitgepakt: '+n+'!');}else if(t.k==='pop'){t.hart=1;if(t.plek==null)t.hop=1;Sound.play('pop');}else if(t.k==='dier'){t.hart=1;t.hop=1;Sound.play('ster');}else if(t.k==='ding'){t.vy=-5;Sound.play('klik');}bewaar();}

 // --- aanwijzer: tegelijk door twee kinderen te gebruiken ---
 let sleep=null;const grepen=new Map();let kijk=null;
 function raak(p){for(let i=st.d.length;i--;){const t=st.d[i],[b,h]=maatVan(t),q=t.plek!=null&&plekken[t.plek],cy=t.k==='deco'?t.y:t.y-h/2;if(q?.s==='lig'){if(Math.abs(p.x-t.x)<105&&Math.abs(p.y-t.y+16)<48)return t;continue;}if(q?.s==='bad'&&p.y>632)continue;if(Math.abs(p.x-t.x)<b/2+5&&Math.abs(p.y-cy-(q?.s==='zit'?-10:0))<h/2+6)return t;}return null;}
 function pak(t,e){const p=wereld(e);if(t.plek!=null){const q=plekken[t.plek];delete t.plek;if(q.s==='lig')t.y+=70;}const g={t,dx:t.x-p.x,dy:t.y-p.y,sx:e.clientX,sy:e.clientY,ver:false};if(Math.abs(g.dy)>240)g.dy=100;grepen.set(e.pointerId,g);st.d.splice(st.d.indexOf(t),1);st.d.push(t);t.vast=true;return g;}
 cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(x){/* al los */}const p=wereld(e),t=st.open&&openT>.8?raak(p):null;if(t&&!t.vast)grepen.set(e.pointerId,{kandidaat:t,sx:e.clientX,sy:e.clientY});else kijk={id:e.pointerId,sx:e.clientX,sy:e.clientY,px:pan.x,py:pan.y};});
 function beweeg(e){let g=grepen.get(e.pointerId);if(g){if(g.kandidaat){if(Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<8)return;const start={clientX:g.sx,clientY:g.sy,pointerId:e.pointerId};g=pak(g.kandidaat,start);Sound.play('klik');}const p=wereld(e);g.t.x=p.x+g.dx;g.t.y=p.y+g.dy;sleep=g;return;}
  if(kijk?.id===e.pointerId){if(Math.hypot(e.clientX-kijk.sx,e.clientY-kijk.sy)>8)kijk.ver=true;if(kijk.ver&&dicht){pan.x=Math.max(-520,Math.min(520,kijk.px-(e.clientX-kijk.sx)/sch));pan.y=Math.max(-520,Math.min(560,kijk.py-(e.clientY-kijk.sy)/sch));}}}
 function los(e){const g=grepen.get(e.pointerId);if(g){grepen.delete(e.pointerId);if(g.kandidaat){if(e.type==='pointerup')tikDing(g.kandidaat,e);return;}delete g.t.vast;sleep=[...grepen.values()].find(q=>q.t)||null;const l=$('#lade');if(!l.hidden&&e.clientY>l.getBoundingClientRect().top&&g.t.k!=='pop'){weg(g.t);Sound.play('pop');hint('Opgeruimd.');}else losLaten(g.t);bewaar();return;}
  if(kijk?.id===e.pointerId){const tik=!kijk.ver&&e.type==='pointerup';kijk=null;if(tik)tikOp(wereld(e),e);}}
 addEventListener('pointermove',beweeg);addEventListener('pointerup',los);addEventListener('pointercancel',los);

 // --- laden ---
 let tab=null;const knop=(h,f,k='')=>{const b=document.createElement('button');b.type='button';b.className='kn '+k;b.innerHTML=h;b.onclick=f;return b;};
 function knoppen(){const b=$('#balk');b.replaceChildren();if(!st.open){b.append(knop('🚪 Open het huis',()=>tikOp({x:0,y:0}),'aan'));return;}
  for(const [id,h] of [['versier','<i>🎀</i> Versieren'],['spul','<i>🎁</i> Spullen'],['muur','<i>🎨</i> Behang']])b.append(knop(h,()=>{tab=tab===id?null:id;knoppen();lade();},tab===id?'aan':''));
  b.append(knop(Poc.speelt()?'<i>⏸️</i> Stil':'<i>🎵</i> Muziek',()=>{Poc.speel(!Poc.speelt());knoppen();},Poc.speelt()?'aan':''),knop('<i>🏠</i> Dicht',()=>{st.open=false;tab=null;$('#lade').hidden=true;Sound.play('klik');knoppen();bewaar();}));}
 function lade(){const l=$('#lade');l.hidden=!tab;l.replaceChildren();if(!tab)return;const h=document.createElement('h2'),r=document.createElement('div');r.className='rij';l.append(h,r);
  if(tab==='muur'){h.textContent=kamers[kamer].n+' · tik op een andere kamer om te wisselen';behang.forEach((k,i)=>{const s=document.createElement('button');s.className='staal'+(st.muur[kamer]===i?' aan':'');s.style.background=k;s.setAttribute('aria-label','Behang '+(i+1));s.onclick=()=>{st.muur[kamer]=i;teken2();Sound.play('pop');bewaar();lade();};r.append(s);});r.append(knop('↺ Opnieuw',()=>{if(confirm('Wil je het poppenhuis weer zoals in het begin?')){st={...start(),open:true};pop.clear();teken2();zetNeer();bewaar();lade();}}));return;}
  h.textContent='Sleep naar het huis. Terugslepen naar deze la is opruimen.';
  const lijst=tab==='versier'?[['slinger','Slinger'],['lampjes','Lampjes'],['krans','Krans'],['bal','Kerstbal'],['sok','Sok'],['strik','Strik'],['⭐','Ster'],['❄️','Sneeuwvlok'],['🔔','Bel'],['🕯️','Kaars'],['🦌','Rendier']].map(([v,n])=>[n,{k:'deco',v}]):[['Cadeau',{k:'pak'}],['Kerstmuts',{k:'ding',e:'🎅'}],['Kroon',{k:'ding',e:'👑'}],['Koekje',{k:'ding',e:'🍪'}],['Choco',{k:'ding',e:'☕'}],['Taart',{k:'ding',e:'🎂'}],['Zuurstok',{k:'ding',e:'🍬'}],['Knuffel',{k:'ding',e:'🧸'}],['Poes',{k:'dier',e:'🐈'}],['Hond',{k:'dier',e:'🐕'}],['Konijn',{k:'dier',e:'🐇'}],['Pinguïn',{k:'dier',e:'🐧'}],['Boekje',{k:'ding',e:'📖'}],['Plant',{k:'ding',e:'🪴'}]];
  for(const [n,o] of lijst){const b=document.createElement('button');b.type='button';b.className='tegel';const q=document.createElement('canvas');q.width=q.height=92;const g=q.getContext('2d');const klein={slinger:.36,lampjes:.31}[o.v]||1.3;g.translate(46,o.k==='pak'?80:46);g.scale(klein,klein);const m={i:0,x:0,y:0,c:0,...o};if(o.k==='deco')deco(g,m,0);else if(o.k==='pak')pakje(g,m);else emoji(g,o.e,0,0,52);b.append(q,n);
   let d=null;b.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,id:e.pointerId};};b.onpointermove=e=>{if(!d||d.id!==e.pointerId||d.y-e.clientY<14)return;d=null;const p=wereld(e),t=erbij({...o,c:Math.random()*5|0,kl:['#d8434f','#efc04f','#8e6cc9','#5f93c9','#4d9d6b'][Math.random()*5|0],x:p.x,y:p.y});if(b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);const gr=pak(t,e);gr.dx=0;gr.dy=t.k==='deco'?0:24;Sound.play('pop');};
   b.onpointercancel=()=>d=null;b.onclick=()=>{if(!d)return;d=null;const x=(innerWidth/2-ox)/sch+Math.random()*120-60,y=(innerHeight*.38-oy)/sch;losLaten(erbij({...o,c:Math.random()*5|0,x,y}));Sound.play('pop');bewaar();};r.append(b);}}
 $('#zoom').onclick=()=>{dicht=!dicht;pan={x:240,y:380};$('#zoom').textContent=dicht?'🔎':'🔍';$('#zoom').setAttribute('aria-label',dicht?'Hele huis bekijken':'Dichterbij kijken');if(dicht)hint('Sleep de achtergrond om rond te kijken.');};Poc.geluidknop($('#geluid'));$('#titel').textContent='Poppenhuis van '+spelers.map(p=>p.name).join(' & ');

 // --- lus ---
 function gloed(g,x,y,r,k,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,k);q.addColorStop(1,'rgba(255,180,80,0)');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1;}
 function kamervorm(g,id){const k=kamers[id];g.beginPath();if(id==='zolder'){g.moveTo(-6,A);g.lineTo(500,-20);g.lineTo(1006,A);g.closePath();}else g.rect(k.x,k.y,k.b,k.v-k.y);}
 let last=performance.now();
 function tick(now){requestAnimationFrame(tick);if(document.hidden){last=now;return;}const dt=Math.min(.05,(now-last)/1000);last=now;uitsnede();openT+=((st.open?1:0)-openT)*(Poc.rustig?1:1-Math.pow(.03,dt));
  oven=oven>0?oven-dt:oven;if(oven<0&&oven!==0){oven=0;for(let i=0;i<2;i++)erbij({k:'ding',e:'🍪',x:215+i*36,y:880,vy:-3-i});Sound.play('ding');hint('Ping! De koekjes zijn klaar.');bewaar();}nieskop=Math.max(0,nieskop-dt);
  for(const t of st.d){t.hop=Math.max(0,(t.hop||0)-dt*2.2);t.hart=Math.max(0,(t.hart||0)-dt*.8);t.eet=Math.max(0,(t.eet||0)-dt);if(t.vast||t.k==='deco'||t.plek!=null)continue;if(t.vy!=null){const doel=t.doel??landing(t);t.vy+=dt*42;t.y+=t.vy*dt*60*.5;if(t.vy>0&&t.y>=doel){t.y=doel;t.vy=t.vy>8?-t.vy*.22:null;if(t.vy==null){delete t.vy;delete t.doel;}}else if(t.vy>0)t.doel=Math.max(doel,t.y);}}
  const g=c;g.setTransform(dpr*sch,0,0,dpr*sch,ox*dpr,oy*dpr);const v={x0:-ox/sch,y0:-oy/sch,b:innerWidth/sch,h:innerHeight/sch};tuin(g,now,v);
  if(kerstman>=0){kerstman+=dt*.16;const x=v.x0-260+(v.b+520)*kerstman,y=Math.max(v.y0+230,-190)+Math.sin(kerstman*9)*26;['🦌','🦌','🛷'].forEach((e,i)=>{g.save();g.translate(x-i*74,y+Math.sin(now/160+i)*7);g.scale(-1,1);emoji(g,e,0,0,78);g.restore();});emoji(g,'🎅',x-150,y-36+Math.sin(now/160+2)*7,58);if(gegooid<4&&kerstman>.25+gegooid*.14){gegooid++;const px=Math.max(-190,Math.min(1190,x-150));erbij({k:'pak',c:Math.random()*5|0,x:gegooid%2?-60-Math.random()*90:1060+Math.random()*110,y:y+40,vy:0,doel:C+40+Math.random()*70});}if(kerstman>1.05){kerstman=-1;bewaar();}}
  schoorsteen(g,now);g.fillStyle='#efe0cb';g.beginPath();g.moveTo(-14,A+4);g.lineTo(500,-34);g.lineTo(1014,A+4);g.fill();g.drawImage(cacheA,-15,-40,1030,1100);romp(g);
  if(openT>.02){
   if(st.vuur){for(const [d,h,k] of [[-17,44,'#ff7a3a'],[17,48,'#ff7a3a'],[0,66,'#ff9a3d'],[0,38,'#ffe27a']]){const s=1+.2*Math.sin(now/90+h),x=597+d;g.fillStyle=k;g.beginPath();g.moveTo(x,1026-h*s);g.quadraticCurveTo(x+22,1010,x+12,1026);g.lineTo(x-12,1026);g.quadraticCurveTo(x-22,1008,x,1026-h*s);g.fill();}}for(const r of [-.12,.12]){g.save();g.translate(597,1024);g.rotate(r);rr(g,-30,-5,60,10,5,'#6e4631');g.restore();}
   ['#c2304a','#3f7d5a','#8e6cc9'].forEach((k,i)=>{const x=552+i*42;rr(g,x-9,884,18,28,3,k);rr(g,x-9,904,25,13,6,k);rr(g,x-11,880,22,9,4,'#fff6ea');});tak(g,526,666,872,12);
   const p=[];for(let i=0;i<=44;i++){const t=i/44,y=800+t*196,b=(y-778)*.29;p.push([906+Math.sin(t*22)*b,y]);}snoer(g,p,now,!!st.boom,4.5);emoji(g,'⭐',906,772,46);
   rr(g,124,954,72,70,5,'#6b6072');rr(g,132,964,56,40,4,oven>0?`rgb(255,${150+40*Math.sin(now/120)|0},80)`:'#3a3342');if(oven>0){emoji(g,'🍪',150,986,18);emoji(g,'🍪',172,986,18);}rr(g,134,1010,52,4,2,'#d9cfe0');
   snoer(g,boog(130,870,0,45,0).map(([x])=>[x,Math.max(70,dakY(x)+38)+(Math.sin(x/19)*5)]),now,true,4);
   if(st.water){g.fillStyle='rgba(140,205,235,.8)';g.fillRect(52,626,192,20);}
   for(const [id,k] of Object.entries(kamers)){const [x,y]=k.l;g.strokeStyle='#6b5163';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+40);g.stroke();g.fillStyle=st.lamp[id]?'#ffdf94':'#a593a8';g.beginPath();g.moveTo(x-14,y+38);g.lineTo(x+14,y+38);g.lineTo(x+32,y+68);g.lineTo(x-32,y+68);g.fill();if(st.lamp[id])bol(g,x,y+70,9,'#fff3c4');}
   const buiten=t=>!inHuis(t.x,t.y-10)&&!t.vast,rij=st.d.filter(t=>!t.vast),een=t=>{if(t.k==='pop'){g.save();if(t.plek!=null&&plekken[t.plek].s==='bad'){tekenPop(g,t,now);}else tekenPop(g,t,now);g.restore();}else if(t.k==='pak')pakje(g,t);else if(t.k==='deco')deco(g,t,now);else{const dier=t.k==='dier',s=dier?70:50,h=-(t.hop>0?Math.sin(t.hop*Math.PI)*30:0)-(dier&&Poc.speelt()?Math.abs(Math.sin(now/240+t.i))*8:0);if(!t.vast)schaduw(g,t.x,t.y,s*.7,.18);emoji(g,t.e,t.x,t.y-s*.44+h,s);}};
   rij.filter(t=>t.k==='deco').forEach(een);rij.filter(t=>t.plek!=null).forEach(een);spullen.voor(g);rij.filter(t=>t.k!=='deco'&&t.plek==null&&!buiten(t)).forEach(een);
   for(const t of st.d)if(t.plek!=null&&plekken[t.plek].s==='lig'){const z=now/900%3;g.fillStyle='#fff';g.font='900 24px "Trebuchet MS"';for(let i=0;i<=z;i++)g.fillText('z',t.x-plekken[t.plek].d*60+i*13,t.y-64-i*17);}
   for(const id of Object.keys(kamers)){const k=kamers[id],[x,y]=k.l;g.save();kamervorm(g,id);g.clip();if(!st.lamp[id]){g.fillStyle='rgba(22,17,58,.6)';g.fillRect(-10,k.y-10,1020,k.v-k.y+14);}g.globalCompositeOperation='lighter';if(st.lamp[id])gloed(g,x,y+80,260,'rgba(255,190,100,.55)',.38);if(id==='woon'){if(st.vuur)gloed(g,597,1000,210+Math.sin(now/90)*9,'rgba(255,140,50,.9)',st.lamp.woon?.3:.62);if(st.boom)gloed(g,906,890,190,'rgba(255,205,110,.8)',st.lamp.woon?.2:.5);}if(id==='zolder'&&!st.lamp.zolder)gloed(g,500,150,320,'rgba(150,170,255,.6)',.35);g.restore();}
   for(let i=noten.length;i--;){const n=noten[i];n.l-=dt*.8;n.y-=dt*70;if(n.l<=0){noten.splice(i,1);continue;}g.globalAlpha=n.l;emoji(g,'🎵',n.x+Math.sin(n.y/14)*9,n.y,28);g.globalAlpha=1;}
   if(tab==='muur'){g.save();kamervorm(g,kamer);g.strokeStyle='#fff';g.lineWidth=7;g.setLineDash([20,14]);g.lineDashOffset=-now/40;g.stroke();g.restore();}
   dak(g,now);gevel(g,openT);rij.filter(t=>t.k!=='deco'&&t.plek==null&&buiten(t)).sort((a,b)=>a.y-b.y).forEach(een);st.d.filter(t=>t.vast).forEach(een);
   for(const t of st.d){const q=t.plek!=null&&plekken[t.plek].s,h=t.k==='pop'?(q==='lig'?60:q==='zit'?170:215):70;if(t.hart>0){g.globalAlpha=t.hart;emoji(g,'❤️',t.x+Math.sin(t.hart*9)*8,t.y-h-(1-t.hart)*46,34);g.globalAlpha=1;}if(t.eet>0)emoji(g,t.eetE,t.x+16,t.y-(q==='zit'?85:115)+Math.sin(now/70)*5,34*Math.max(.35,t.eet/1.6));}
  }else{dak(g,now);gevel(g,openT);}}
 function zetNeer(){st.d.forEach(t=>{if(t.k==='ding'&&t.y===0){t.y=900;t.y=landing(t);}});}
 zetNeer();teken2();maat();uitsnede();knoppen();Poc.sneeuw(45);hint(st.open?'Welkom terug in jullie poppenhuis!':'Tik op het poppenhuis om het open te klappen.');requestAnimationFrame(tick);
 window.pocTest={st:()=>st,op:(x,y)=>[x*sch+ox,y*sch+oy],plekken,openT:()=>openT};
});
