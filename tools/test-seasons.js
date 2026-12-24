const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({URLSearchParams});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/seasons.js'),'utf8'),ctx);
const S=vm.runInContext('Seasons',ctx),op=(m,d)=>S.kies(new Date(2026,m-1,d));
for(const [m,d,wat] of [[1,1,'winter'],[2,28,'winter'],[3,1,'lente'],[5,31,'lente'],[6,1,'zomer'],[8,31,'zomer'],[9,1,'herfst'],[11,30,'herfst'],[12,1,'winter'],[12,31,'winter']])assert.equal(op(m,d),wat,`${d}-${m}`);
assert.equal(S.kies(new Date(2026,11,24),'?seizoen=zomer'),'zomer');
for(const fout of ['?seizoen=','?seizoen=moesson','?seizoen=toString',''])assert.equal(S.kies(new Date(2026,11,24),fout),'winter');
const vorm=o=>Object.keys(o).sort().join();for(const s of Object.values(S.LIJST)){assert.equal(vorm(s),vorm(S.LIJST.winter),s.id);assert.equal(s.perken.length,6);for(const b of s.bomen)assert.equal(b.length,3);}
console.log('Seizoenen OK: maandgrenzen, voorproefje via het adres en volledige kleurenlijsten.');
