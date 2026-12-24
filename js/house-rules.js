/* Regels en opslag van het eigen huis (P.thuis) en het Kerstboomhuis (P.boomhuis). Zonder tekenen, dus los te testen. */
const HouseRules=(()=>{
 const M=HouseKit.M,X0=-5,X1=5,Z0=-3.5,Z1=3.5,MAX=70,MUURTJE={x0:1.1,x1:1.3,z0:-3.5,z1:-1.05};
 const SFEREN=['gewoon','kerst','lente','herfst','feest'],KLEUREN={muur:10,vloer:8,patroon:3,gevel:7,dak:6,deur:6};
 const HANGERS=['bal','ster','strik','hart','stok'],HEX=/^#[0-9a-f]{6}$/i;
 const maten=o=>{const q=M[o.t];return o.r%2?{b:q.d,d:q.b}:{b:q.b,d:q.d};};
 const kist=o=>{const m=maten(o);return {x0:o.x-m.b/2,x1:o.x+m.b/2,z0:o.z-m.d/2,z1:o.z+m.d/2};};
 const raakt=(a,b,q=.02)=>a.x0<b.x1-q&&a.x1>b.x0+q&&a.z0<b.z1-q&&a.z1>b.z0+q;
 function past(items,o){const k=kist(o);if(k.x0<X0-.01||k.x1>X1+.01||k.z0<Z0-.01||k.z1>Z1+.01||raakt(k,MUURTJE))return false;return !!M[o.t].plat||!items.some(p=>p.i!==o.i&&!M[p.t].plat&&raakt(k,kist(p)));}
 // Dichtstbijzijnde vrije plek rond (x,z), of null als het huis vol staat.
 function plek(items,o,x=0,z=0){const m=maten(o),t={...o};let best=null;for(let a=X0+m.b/2;a<=X1-m.b/2+.001;a+=.25)for(let b=Z0+m.d/2;b<=Z1-m.d/2+.001;b+=.25){t.x=a;t.z=b;const d=Math.hypot(a-x,b-z);if((!best||d<best.d)&&past(items,t))best={x:+a.toFixed(3),z:+b.toFixed(3),d};}return best;}
 const nieuwNummer=st=>Math.max(0,...st.items.map(o=>o.i),...st.zolder.map(o=>o.i))+1;
 const BASIS=[['boom',-4.15,-2.6,0],['haard',-2.3,-3.1,0],['bank',-4.5,.1,1],['kleed',-2.5,-.7,0],['stoel',-.45,-.9,3],['tafel',-2.4,2.2,0],['kruk',-3.8,2.2,1],['kruk',-1,2.2,3],['tv',-.2,-3.15,0],
  ['bed',4.25,-2.35,0],['kast',2.1,-3.1,0],['lamp',3.2,-3.15,0],['mand',2,-.6,0],['kleed',3.1,1.1,0,'#8e6cc9'],['paard',4.4,.9,3],['trein',2.6,2.5,0],['plant',.6,3.1,0],['cadeaus',-2.95,-1.95,0]];
 function standaard(sfeer='gewoon'){const st={v:1,sfeer:'kerst',muur:[0,0],vloer:[0,0],patroon:0,gevel:0,dak:0,deur:0,kaal:false,hangers:[],zolder:[],items:BASIS.map(([t,x,z,r,c],i)=>({i:i+1,t,x,z,r,...(c?{c}:{})}))};
  if(sfeer!=='kerst'){wissel(st,sfeer);st.items.push({i:nieuwNummer(st),t:'kamerplant',x:-4.5,z:-3,r:0},{i:nieuwNummer(st)+1,t:'bloemen',x:.6,z:3.1,r:0});}return st;}
 // Kerstspullen gaan naar zolder zodra kerst voorbij is en komen met kerst terug, het liefst op hun oude plek.
 function wissel(st,sfeer){if(!SFEREN.includes(sfeer)||st.sfeer===sfeer)return {weg:0,terug:0,blijft:0};const was=st.sfeer;st.sfeer=sfeer;let weg=0,terug=0;
  if(was==='kerst'){const op=st.items.filter(o=>M[o.t].kerst);st.items=st.items.filter(o=>!M[o.t].kerst);st.zolder.push(...op);weg=op.length;}
  if(sfeer==='kerst'){const rest=[];for(const o of st.zolder){if(!past(st.items,o)){const p=st.items.length<MAX&&plek(st.items,o,o.x,o.z);if(!p){rest.push(o);continue;}o.x=p.x;o.z=p.z;}st.items.push(o);terug++;}st.zolder=rest;}
  return {weg,terug,blijft:st.zolder.length};}
 const heel=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:0,getal=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)?Math.min(b,Math.max(a,v)):null;
 function schoonItem(o,i){if(!o||typeof o.t!=='string'||!Object.hasOwn(M,o.t))return null;const x=getal(o.x,X0,X1),z=getal(o.z,Z0,Z1);if(x===null||z===null)return null;return {i,t:o.t,x,z,r:heel(o.r,4),...(HEX.test(o.c)?{c:o.c}:{}),...(o.uit===true?{uit:true}:{})};}
 const kerstTijd=d=>d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6);
 function migrate(p,nu=new Date()){
  const o=p.thuis;if(!o||typeof o!=='object'||!Array.isArray(o.items)){p.thuis=standaard(kerstTijd(nu)?'kerst':'gewoon');}
  else{const twee=(v,n)=>[heel(v?.[0],n),heel(v?.[1],n)],st={v:1,sfeer:SFEREN.includes(o.sfeer)?o.sfeer:'gewoon',muur:twee(o.muur,KLEUREN.muur),vloer:twee(o.vloer,KLEUREN.vloer),patroon:heel(o.patroon,KLEUREN.patroon),gevel:heel(o.gevel,KLEUREN.gevel),dak:heel(o.dak,KLEUREN.dak),deur:heel(o.deur,KLEUREN.deur),kaal:o.kaal===true,items:[],zolder:[],
    hangers:(Array.isArray(o.hangers)?o.hangers:[]).filter(h=>h&&HANGERS.includes(h.v)&&HEX.test(h.c)&&Array.isArray(h.p)&&h.p.length===3&&h.p.every(n=>getal(n,-4,4)!==null)).slice(0,150).map(h=>({v:h.v,c:h.c,p:[...h.p]}))};
   let n=1;for(const it of o.items.slice(0,MAX)){const q=schoonItem(it,n);if(!q)continue;if(!past(st.items,q)){const v=plek(st.items,q,q.x,q.z);if(!v)continue;q.x=v.x;q.z=v.z;}st.items.push(q);n++;}
   for(const it of (Array.isArray(o.zolder)?o.zolder:[]).slice(0,MAX)){const q=schoonItem(it,n);if(q){st.zolder.push(q);n++;}}p.thuis=st;}
  const b=p.boomhuis&&typeof p.boomhuis==='object'?p.boomhuis:{},ster=Array.from({length:6},(_,i)=>b.ster?.[i]?1:0);let open=1;while(open<6&&ster[open-1])open++;
  p.boomhuis={ster:ster.map((s,i)=>i<open?s:0),open,kl:Array.from({length:6},(_,i)=>Number.isInteger(b.kl?.[i])&&b.kl[i]>=0&&b.kl[i]<6?b.kl[i]:[0,1,5,3,2,4][i]),beloond:b.beloond===true};
  return p.thuis;}
 return {X0,X1,Z0,Z1,MAX,MUURTJE,SFEREN,KLEUREN,maten,kist,raakt,past,plek,nieuwNummer,standaard,wissel,migrate,kerstTijd};
})();
