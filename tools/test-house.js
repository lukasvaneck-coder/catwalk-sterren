// node tools/test-house.js : regels, opslag en sfeerwissel van het eigen huis en het Kerstboomhuis.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({THREE:{},Date});for(const f of ['house-kit','house-rules'])vm.runInContext(fs.readFileSync(path.join(__dirname,`../js/${f}.js`),'utf8'),ctx);
const R=vm.runInContext('HouseRules',ctx),M=vm.runInContext('HouseKit.M',ctx),kopie=o=>JSON.parse(JSON.stringify(o));
const geldig=st=>{st.items.forEach(o=>assert(R.past(st.items,o),`${o.t} staat niet vrij`));assert.equal(new Set([...st.items,...st.zolder].map(o=>o.i)).size,st.items.length+st.zolder.length,'Dubbel nummer');};
for(const [id,m] of Object.entries(M)){assert(m.n&&m.v&&m.b>0&&m.d>0,`${id} mist gegevens`);if(m.doe==='iets')assert(m.zeg?.length,`${id} zegt niets`);if(m.doe==='zit')assert(m.zit?.length);assert(R.plek([],{i:1,t:id,x:0,z:0,r:0}),`${id} past nergens`);}
for(const s of R.SFEREN){const st=R.standaard(s);assert.equal(st.sfeer,s);geldig(st);}
const p={coins:5,outfit:{top:'x'}};R.migrate(p,new Date(2026,11,24));assert.equal(p.thuis.sfeer,'kerst');assert.equal(p.coins,5);assert.equal(p.boomhuis.open,1);
const q={};R.migrate(q,new Date(2026,5,1));assert.equal(q.thuis.sfeer,'gewoon');assert(!q.thuis.items.some(o=>M[o.t].kerst));assert(q.thuis.zolder.length);
// Kerst opruimen en terughalen, ook als de oude plek intussen bezet is.
const st=p.thuis,voor=st.items.length,boom=kopie(st.items.find(o=>o.t==='boom'));const uit=R.wissel(st,'gewoon');assert(uit.weg>=3);assert.equal(st.items.length+uit.weg,voor);assert(!st.items.some(o=>o.t==='boom'));
st.items.push({i:R.nieuwNummer(st),t:'kamerplant',x:boom.x,z:boom.z,r:0});geldig(st);const terug=R.wissel(st,'kerst');assert.equal(terug.terug,uit.weg);assert.equal(st.zolder.length,0);geldig(st);
R.wissel(st,'lente');R.wissel(st,'herfst');assert(st.zolder.length>=3,'Zolder raakt niets kwijt');R.wissel(st,'kerst');assert.equal(st.items.filter(o=>o.t==='boom').length,1);assert.deepEqual(kopie(R.wissel(st,'onzin')),{weg:0,terug:0,blijft:0});
const na=kopie(p);R.migrate(na);assert.deepEqual(kopie(na.thuis.items.map(o=>[o.t,o.x,o.z,o.r])),kopie(st.items.map(o=>[o.t,o.x,o.z,o.r])),'Opslaan en laden verandert het huis');
// Kapotte opslag mag het spel nooit stoppen.
for(const t of [null,5,'x',{},{items:[null,{t:'__proto__',x:0,z:0},{t:'bank',x:NaN,z:0},{t:'bank',x:99,z:-99,r:7,c:'rood'}],hangers:[{v:'bal',c:'#ffffff',p:[1,2]},null],zolder:'x',muur:'x',sfeer:'zomer'}]){const k={thuis:t,boomhuis:t};R.migrate(k);geldig(k.thuis);assert(R.SFEREN.includes(k.thuis.sfeer));assert.equal(k.boomhuis.ster.length,6);}
const b={boomhuis:{ster:[1,1,0,1,0,0],open:6}};R.migrate(b);assert.equal(b.boomhuis.open,3);assert.deepEqual(kopie(b.boomhuis.ster),[1,1,0,0,0,0]);
const vol=R.standaard('gewoon');for(let i=0;i<200;i++){const o={i:R.nieuwNummer(vol),t:'kruk',x:0,z:0,r:0},v=R.plek(vol.items,o);if(!v)break;vol.items.push({...o,...v});}geldig(vol);assert.equal(R.plek(vol.items,{i:999,t:'bank',x:0,z:0,r:0}),null);
console.log(`Huis OK: ${Object.keys(M).length} meubels, ${R.SFEREN.length} sferen, zolder, botsingen, opslag en kapotte gegevens.`);
