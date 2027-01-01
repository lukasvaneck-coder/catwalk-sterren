// node tools/test-family-walk.js
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const context=vm.createContext({Math});
for(const file of ['town-rules','family-walk'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+file+'.js'),'utf8'),context);
const {R,W}=vm.runInContext('({R:TownRules,W:FamilyWalk})',context);
let pos=R.START;
const dt=1/25,walk=W.create(pos,6);
assert.equal(W.create(pos,0).walkers.length,0);
const crossed=new Set();
function tick(moving){
  const before=walk.walkers.map(w=>w.pos);
  walk.update(pos,moving,dt);
  walk.walkers.forEach((w,i)=>{
    assert(R.walkable(w.pos.x,w.pos.y),'Gezinslid staat in een obstakel');
    assert(R.dist(before[i],w.pos)<=R.SPEED*1.6*dt+.001,'Gezinslid verspringt');
    if(Math.abs(w.pos.x-R.POND.x)<10&&Math.abs(w.pos.y-R.BRIDGE_Y)<41)crossed.add(i);
  });
}
function go(target){
  const route=R.route(pos,target);
  assert(route.length);
  for(const end of route){
    while(R.dist(pos,end)>0){
      const d=R.dist(pos,end),step=dt*R.SPEED;
      pos=d<=step?end:{x:pos.x+(end.x-pos.x)*step/d,y:pos.y+(end.y-pos.y)*step/d};
      tick(true);
    }
  }
  for(let i=0;i<80;i++)tick(false);
  const spots=[pos];
  for(const w of walk.walkers){
    assert(!w.moving&&R.dist(pos,w.pos)<260,'Achtergebleven bij '+target.id);
    assert(spots.every(p=>R.dist(p,w.pos)>55),'Wandelaars over elkaar bij '+target.id);
    spots.push(w.pos);
  }
}
go({x:1970,y:R.BRIDGE_Y});go({x:2580,y:R.BRIDGE_Y});
assert.equal(crossed.size,6,'Niet iedereen is over de brug gelopen');
for(const house of R.HOUSES)go(house);
console.log('Samen wandelen OK met zes gezinsleden, de brug en alle dorpsdeuren.');
