// node tools/test-family-rules.js : opslag en regels van het gezin, ook met kapotte gegevens.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const niets=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:niets,apply:()=>niets,construct:()=>niets}),ctx=vm.createContext({THREE:niets,DressingKit:niets,DressingDoll:{HAT_COVERS:[],supports:()=>true},console,Math,JSON});
for(const f of ['data','face-features','hair-parts','family-wardrobe','family-figure','family-rules'])vm.runInContext(fs.readFileSync(path.join(__dirname,`../js/${f}.js`),'utf8'),ctx);
const G=vm.runInContext('GezinsRegels',ctx),K=vm.runInContext('GezinsKast',ctx),kopie=o=>JSON.parse(JSON.stringify(o)),speler=o=>({id:'p1',name:'Ster',look:{skin:'s4',eyes:'e3',hairColor:'rood'},outfit:{},customDesigns:[],...o});
const p=speler();G.migrate(p);assert.deepEqual(kopie(p.gezin),{v:1,leden:[]});
for(const rol of ['papa','mama','broer','zus','baby','opa']){const l=G.nieuw(p,rol);assert(l,rol);assert.equal(l.look.skin,'s4');p.gezin.leden.push(l);}
assert.equal(new Set(p.gezin.leden.map(l=>l.id)).size,6);assert.equal(p.gezin.leden[0].look.hairColor,'rood');assert.equal(p.gezin.leden[5].look.hairColor,'zilver');assert.equal(G.nieuw(p,'papa').name,'Papa 2');
const voor=kopie(p.gezin);G.migrate(p);assert.deepEqual(kopie(p.gezin),voor,'Opslaan en laden verandert het gezin');
const ontwerp={id:'vlecht',color:'blond',parts:{front:'curtain',left:'braid',right:'tail',top:'buns',back:'high',crown:true,colors:{left:'rood'},layers:{left:'long'}}};
p.look.hairCollection=[ontwerp];
p.gezin.leden=p.gezin.leden.map(l=>G.metKapsel(l,ontwerp));
const gedragen=kopie(ontwerp.parts);
p.gezin.leden[0].look.hairColor='zwart';
ontwerp.parts.colors.left='bruin';ontwerp.parts.layers.left='bob';p.look.hairCollection=[];
G.migrate(p);
for(const l of p.gezin.leden){
 assert.deepEqual(kopie(l.look.hairParts),gedragen,'Eigen kopie kwijt bij '+l.rol);
 assert.equal(l.look.hairColor,l.rol==='papa'?'zwart':'blond');
 assert.equal(l.look.activeHairId,'vlecht');
 assert(!l.look.hairCollection);
}
assert.deepEqual(kopie(G.metKapsel(p.gezin.leden[0],'kuif').look),{...voor.leden[0].look,hairColor:'zwart'});
const z=speler();G.migrate(z);
for(const rol of ['papa','zus','zus'])z.gezin.leden.push(G.nieuw(z,rol));
assert.equal(z.gezin.leden[0].kapsel,'kort');z.gezin.leden[0].kapsel='millimeter';
assert.equal(z.gezin.leden[2].name,'Zusje 2');
z.gezin.leden.splice(1,1);z.gezin.leden.push(G.nieuw(z,'zus'));G.migrate(z);
assert.equal(z.gezin.leden[0].kapsel,'millimeter');
assert.equal(new Set(z.gezin.leden.map(l=>l.name)).size,3,'Twee zusjes met dezelfde standaardnaam');
z.gezin.leden[1].wandelt=true;z.gezin.leden.push({rol:'speler',speler:'p2',wandelt:true});
z.gezin.leden.shift();G.migrate(z);
assert.deepEqual(kopie(z.gezin.leden.filter(l=>l.wandelt).map(l=>l.name||l.speler)),['Zusje 2','p2'],'Wandelkeuze verschoven na verwijderen');
for(const s of K.SETS)for(const v of Object.values(s.outfit))assert(K.stuk(v),`${s.naam}: ${v} bestaat niet`);for(const d of Object.values(K.KEUS))for(const v of [d.hij,d.zij].join(' ').split(' '))assert(K.stuk(v),v+' bestaat niet');
const kapot=l=>{const q=speler({gezin:{leden:[l]}});G.migrate(q);return q.gezin.leden[0];};
for(const hairParts of [true,'haar',{},[],{left:'onbekend'}]){
 const l=kapot({rol:'papa',look:{hairParts,activeHairId:'fout'}});
 assert(!l.look.hairParts&&!l.look.activeHairId);
}
for(const l of [null,5,'papa',{},{rol:'__proto__'},{rol:'toString'},{rol:'speler'},{rol:'speler',speler:'p1'}])assert.equal(kapot(l),undefined,JSON.stringify(l));
const q=kapot({rol:'papa',name:'  '.repeat(9),leeftijd:'baby',lengte:900,kapsel:'x',baard:'y',look:{skin:'zz'},outfit:{top:{id:'gz_polo_groen',kleur:'rood'},bottom:'bot_bestaatniet',shoes:'top_hartjes'}});
assert.equal(q.name,'Papa');assert.equal(q.leeftijd,'groot');assert.equal(q.lengte,100);assert.equal(q.look.skin,'s2');assert.deepEqual(kopie(q.outfit),{top:'gz_polo_groen',bottom:'bot_jeans'});
assert(kapot({rol:'mama',outfit:{}}).outfit.top||kapot({rol:'mama',outfit:{}}).outfit.dress,'Zonder kleding komt er een setje');assert.equal(kapot({rol:'broer',leeftijd:'kind',baard:'vol'}).baard,'geen');
const vol=speler({gezin:{leden:Array(20).fill({rol:'zus'}),foto:'javascript:alert(1)'}});G.migrate(vol);assert.equal(vol.gezin.leden.length,6);assert(!vol.gezin.foto);
for(const g of [null,5,'x',[],{leden:'x'}]){const k=speler({gezin:g});G.migrate(k);assert.equal(k.gezin.leden.length,0);}
console.log(`Gezin OK: ${K.SETS.length} setjes, ${Object.keys(K.NIEUW).length} eigen kledingstukken, opslag en kapotte gegevens.`);
