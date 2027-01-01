/* De ster wijst de weg. Alle afstanden en botsingen gebruiken de dorpskaart. */
const FamilyWalk=(()=>{
  const R=TownRules;
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function clear(a,b){
    const steps=Math.ceil(R.dist(a,b)/8);
    for(let i=steps;i>0;i--){
      const p=mix(a,b,i/steps);
      if(!R.walkable(p.x,p.y))return false;
    }
    return true;
  }

  // Bij vertrek en na het stoppen staat het gezin in een boog naar de camera.
  // Schuif langs de boog als er een gevel, een boom of een andere wandelaar staat.
  function gather(pos,count){
    const places=[pos],view=Math.atan2(7,14);
    // Houd ook rekening met wat er in het schuine camerabeeld vóór iemand staat.
    const overlap=(p,q)=>{
      const dx=p.x-q.x,dy=p.y-q.y;
      return Math.abs(2*dx-dy)<130&&Math.abs(dx+2*dy)<300;
    };
    for(let i=0;i<count;i++){
      const side=i%2?1:-1,row=Math.floor(i/2);
      let best=pos,score=Infinity;
      for(const radius of [92+row*80,92,166,235,65]){
        for(let j=0;j<24;j++){
          const angle=view+side*(1.85+row*.12+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/12);
          const q={x:pos.x+Math.sin(angle)*radius,y:pos.y+Math.cos(angle)*radius};
          let cost=Math.abs(radius-92-row*80)+Math.ceil(j/2)*18;
          if(cost>=score||places.some(p=>R.dist(p,q)<64))continue;
          if(places.some(p=>overlap(p,q)))cost+=240;
          if(R.NPCS.some(n=>overlap(n,q))||R.SEIZOENSPLEKKEN.some(n=>overlap(n,q)))cost+=105;
          if(cost>=score||R.NODES.some(n=>n.kind==='garden'&&R.dist(n,q)<42)||!clear(pos,q))continue;
          best=q;score=cost;
        }
        if(!score)break;
      }
      places.push(best);
    }
    return places.slice(1);
  }

  function create(start,count){
    const walkers=gather(start,count).map(pos=>({pos,moving:false,resting:true,route:[],retry:0}));
    // Bewaar een kort spoor op afstand, onafhankelijk van de beeldsnelheid.
    const trail=[{...start,s:0}];
    let rest=walkers.map(w=>w.pos),idle=1;
    function behind(distance){
      const end=trail.at(-1),s=end.s-distance;
      for(let j=trail.length-1;j>0;j--){
        const a=trail[j-1],b=trail[j];
        if(a.s<=s)return mix(a,b,(s-a.s)/(b.s-a.s));
      }
      return trail[0];
    }
    function follow(i){
      // Twee aan twee in de straat, achter elkaar op de brug en in smalle doorgangen.
      const lag=56+i*45,at=behind(lag),front=behind(lag-32);
      const side=(i%2?1:-1)*59/Math.max(1,R.dist(at,front));
      const q={x:at.x+(front.y-at.y)*side,y:at.y-(front.x-at.x)*side};
      return clear(at,q)?q:at;
    }
    function step(w,goal,dt){
      w.moving=false;
      const dist=R.dist(w.pos,goal);
      if(dist<2)return;
      let to=goal;
      w.retry-=dt;
      if(clear(w.pos,goal))w.route=[];
      else{
        // De ster kan al om de hoek zijn. Gebruik dan dezelfde routezoeker als voor de kaart.
        if(w.retry<=0){
          w.route=R.route(w.pos,goal,clear);
          w.retry=.35;
        }
        while(w.route.length>1&&clear(w.pos,w.route[1]))w.route.shift();
        if(!w.route.length)return;
        to=w.route[0];
        if(!clear(w.pos,to))return;
      }
      const d=R.dist(w.pos,to),travel=Math.min(d,dt*Math.min(R.SPEED*1.6,Math.max(70,dist*6)));
      if(travel>=d&&w.route.length)w.route.shift();
      if(travel>0){
        const next=travel===d?to:mix(w.pos,to,travel/d);
        if(R.walkable(next.x,next.y)){w.pos=next;w.moving=true;}
        else w.retry=0;
      }
    }
    function update(pos,moving,dt){
      if(!count||!dt)return;
      const last=trail.at(-1),d=R.dist(last,pos);
      if(d>=5){
        trail.push({...pos,s:last.s+d});
        while(trail.length>2&&last.s-trail[1].s>360)trail.shift();
      }
      idle=moving?0:idle+dt;
      if(moving)rest=null;
      if(!rest&&idle>.55){
        rest=gather(pos,count);
        trail.splice(0,trail.length,{...pos,s:0});
      }
      walkers.forEach((w,i)=>{
        w.resting=!!rest;
        const lag=56+i*45;
        // Laat de achterste wandelaars pas vertrekken als er genoeg pad ligt.
        if(!rest&&last.s<lag-20&&R.dist(w.pos,pos)<265){w.moving=false;return;}
        step(w,rest?rest[i]:follow(i),dt);
      });
    }
    return {walkers,update};
  }
  return {create};
})();
