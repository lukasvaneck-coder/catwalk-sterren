// Spelregels van de skipiste zonder browser: afdalen, bochten, poortjes, straftijd, sterren en grenzen.
const assert=require('node:assert/strict'),R=require('../js/ski-rules.js');
const run=(id,pilot,limit=260)=>{const s=R.create(id);let t=0;while(!s.done&&t<limit){R.step(s,1/60,pilot(s,t));t+=1/60;assert(Number.isFinite(s.x+s.z+s.v+s.heading),'Geen getal');assert(Math.abs(s.x-R.centre(s.z))<=R.HALF+R.EDGE+.01,'Van de berg af');}assert(s.done,id+' komt niet beneden');return s;};
const aim=s=>{const g=s.gates[s.next];return {x:g?Math.max(-1,Math.min(1,Math.atan2(g.x-s.x,Math.max(3,g.z-s.z))*1.25)):0};};
const wait=R.create('vrij');R.step(wait,.05,{x:1});assert(wait.z===0&&wait.time===0&&wait.countdown>0,'Voor de start sta je stil');
const straight=run('vrij',()=>({})),tuck=run('vrij',()=>({tuck:1})),turns=run('vrij',(s,t)=>({x:Math.sin(t*1.4)>0?1:-1})),slow=run('vrij',()=>({brake:1}),400);
assert(tuck.time<straight.time&&tuck.top>straight.top,'Hurken is sneller');assert(turns.time>straight.time&&turns.turns>=12,'Bochtjes remmen af en tellen');assert(slow.time>straight.time*2,'Remmen helpt');
assert.equal(R.stars(tuck),3);assert.equal(R.stars(turns),3);assert(R.stars(slow)>=1,'Beneden komen is altijd een ster');assert.equal(tuck.missed,0);
const clean=run('slalom',aim),keys=run('slalom',s=>{const x=aim(s).x;return {x:Math.abs(x)<.2?0:Math.sign(x)};}),lazy=run('slalom',()=>({}));
for(const s of [clean,keys]){assert.equal(s.passed,17);assert.equal(s.missed,0);assert(R.stars(s)>=2,'Netjes slalommen loont');}
assert(lazy.missed>=8&&lazy.penalty===lazy.missed*R.PENALTY&&R.total(lazy)>R.total(clean),'Rechtdoor langs de poortjes mag niet winnen');
assert.deepEqual([42,42.01,55,75,75.1].map(t=>R.starsFor(t,R.RUNS.slalom)),[3,2,2,1,0]);
const edge=run('vrij',(s,t)=>({x:t<30?1:0}));assert(edge.finished,'Naast de piste loop je niet vast');
const odd=R.create('bestaat-niet');assert.equal(odd.run.id,'vrij');odd.countdown=0;R.step(odd,NaN,{x:NaN});R.step(odd,.02,{x:'x'});assert(Number.isFinite(odd.x+odd.z));
const done=clean.time;R.step(clean,.05,{x:1});assert.equal(clean.time,done,'De klok staat stil na de finish');
const kinds=[];const e=R.create('slalom');while(!e.done){R.step(e,1/60,aim(e));kinds.push(...e.events.splice(0).map(v=>v.kind));}
assert.equal(kinds.filter(k=>k==='gate').length,17);assert.equal(kinds[0],'start');assert.equal(kinds.at(-1),'finish');
console.log(`Skiregels OK: rechtdoor ${straight.time.toFixed(1)} s, hurken ${tuck.time.toFixed(1)} s (${R.kmh(tuck.top)} km/u), bochtjes ${turns.turns}, slalom ${R.total(clean).toFixed(1)} s, rechtdoor langs de poortjes ${R.total(lazy).toFixed(1)} s.`);
