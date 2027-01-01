/* Het grote dorp: wandelen, echte deuren, bewoners, parkopdrachten en een volgcamera. */
const World = (() => {
  const R=TownRules, S=Seasons.nu, HOUSES=R.HOUSES, $=s=>document.querySelector(s);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let P,cb={},pos={...R.START},path=[],goal=null,frame=0,last=0,lastSave=0,active=false,facing=1,els={},actionKey='';
  const keys=new Set();
  let family=[],walk=null;
  function show(profile,callbacks){
    if(active)hide();P=profile;cb=callbacks||{};R.migrate(P);pos={...P.town.pos};path=[];goal=null;keys.clear();actionKey='';active=true;
    const players=cb.spelers?.()||[];
    family=GezinsRegels.migrate(P).leden.flatMap(member=>{
      if(member.rol!=='speler')return [{member,person:HouseUI.lid(member),portrait:member}];
      const other=players.find(p=>p.id===member.speler);
      return other?[{member,person:HouseUI.bewoner(other),portrait:GezinsRegels.alsLid(other,member.id)}]:[];
    });
    document.body.classList.add('in-world');build();startWalk();
    window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKeyUp);window.addEventListener('blur',clearKeys);window.addEventListener('resize',layout);window.addEventListener('pagehide',savePosition);
    last=performance.now();layout();updateHud();frame=requestAnimationFrame(tick);
  }
  function hide(){
    active=false;World3D.detach();walk=null;family=[];cancelAnimationFrame(frame);frame=0;keys.clear();path=[];goal=null;
    window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',onKeyUp);window.removeEventListener('blur',clearKeys);window.removeEventListener('resize',layout);window.removeEventListener('pagehide',savePosition);
    document.querySelectorAll('.town-dialog[open]').forEach(d=>d.close());document.body.classList.remove('in-world');
    if(P){P.town.pos={...pos};cb.save?.();}
  }
  const clearKeys=()=>keys.clear();
  function savePosition(){if(P){P.town.pos={...pos};cb.save?.();}}
  const blocked=()=>World3D.debug().contextLost||document.hidden||!$('#overlay').hidden||!!document.querySelector('.town-dialog[open]')||$('#world-menu').classList.contains('is-open');
  function build(){
    const menu=$('#world-menu');menu.classList.remove('is-open');$('#world-menu-toggle').setAttribute('aria-expanded','false');
    const setMenu=open=>{menu.classList.toggle('is-open',open);$('#world-menu-toggle').setAttribute('aria-expanded',String(open));if(open)keys.clear();};
    $('#world-menu-toggle').onclick=()=>setMenu(!menu.classList.contains('is-open'));
    $('#btn-world-walk').onclick=openWalk;
    menu.onclick=e=>{if(e.target.closest('.world-top button'))setMenu(false);};
    $('#world').innerHTML=`<div class="village-viewport" id="village-viewport">
      <div class="village-hud"><div><small>${S.icoon} ${S.naam.toUpperCase()} IN HET DORP</small><strong id="village-region">Modeplein</strong></div><div class="town-hud-buttons"><button class="btn ghost sm" id="village-weather" type="button" hidden></button><button class="btn ghost sm" id="village-journal" type="button">📖 Dorpsboek</button><button class="btn ghost sm" id="village-overview" type="button">🗺️ Kaart</button></div></div>
      <div id="village-3d" class="village-3d"></div>
      <div class="village-plane village-targets" id="village-plane">
        ${HOUSES.map(h=>`<button class="village-door" data-house="${h.id}" type="button" aria-label="Loop naar ${h.name}"></button>`).join('')}
        ${R.NPCS.map(n=>`<button class="town-npc" data-npc="${n.id}" type="button" aria-label="Praat met ${n.name}"><span class="npc-bubble" hidden></span></button>`).join('')}
        ${R.NODES.map(n=>`<button class="town-node ${n.kind}" data-node="${n.id}" type="button" aria-label="${n.name}"><span hidden></span></button>`).join('')}
      </div><div class="village-status" id="village-status" role="status">Tik op het pad om te wandelen</div>
    </div><div class="world-bottom"><div class="world-controls" aria-label="Loopknoppen">${[['ArrowLeft','←','Links'],['ArrowUp','↑','Omhoog'],['ArrowDown','↓','Omlaag'],['ArrowRight','→','Rechts']].map(([k,icon,name])=>`<button class="walk-key" data-key="${k}" type="button" aria-label="${name}">${icon}</button>`).join('')}</div><div class="world-action" id="world-action"></div><span class="keyboard-hint">Tik op de grond om te wandelen.<br>Tik op een huisje om naar binnen te gaan.</span></div>
    <dialog class="town-dialog" id="town-dialog" aria-labelledby="town-dialog-title"></dialog>`;
    els={viewport:$('#village-viewport'),plane:$('#village-plane'),status:$('#village-status'),region:$('#village-region'),action:$('#world-action')};
    document.querySelectorAll('[data-house]').forEach(b=>b.onclick=()=>goTo('house',b.dataset.house));
    document.querySelectorAll('[data-npc]').forEach(b=>b.onclick=()=>goTo('npc',b.dataset.npc));
    document.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>goTo('node',b.dataset.node));
    weatherButton();$('#village-overview').onclick=openMap;$('#village-journal').onclick=()=>openJournal();
    $('#village-3d').onclick=e=>{if(blocked())return;const hit=World3D.hitTest(e.clientX,e.clientY);if(hit){goTo(hit.kind,hit.id);return;}const point=World3D.floorPoint(e.clientX,e.clientY);if(point&&R.walkable(point.x,point.y))go(point);};
    document.querySelectorAll('.walk-key').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);cancelRoute();keys.add(b.dataset.key);};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(b.dataset.key)));});
    $('#town-dialog').addEventListener('close',()=>keys.clear());refreshNodes();World3D.attach($('#village-3d'));
  }
  function weatherButton(){
    const b=$('#village-weather'),toon=n=>{b.hidden=!n;if(!n)return;b.innerHTML=`${n.aan?n.icoon:'⛅'}<span> ${n.naam} ${n.aan?'aan':'uit'}</span>`;b.setAttribute('aria-label',`${n.naam} ${n.aan?'uitzetten':'aanzetten'}`);b.title=b.getAttribute('aria-label');};
    toon(VillageSeasons.neerslag());b.onclick=()=>{const n=VillageSeasons.wisselNeerslag();toon(n);Sound.play('klik');if(n)cb.toast?.(n.aan?n.begint:n.stopt);};
  }
  function refreshNodes(){
    R.NODES.forEach(n=>{const b=$(`[data-node="${n.id}"]`),done=P.town.collected.includes(n.id);b.classList.toggle('done',done);b.hidden=done&&n.kind==='buttons';b.querySelector('span').textContent=done?'🌸':n.icon;});
    R.NPCS.forEach(n=>{$(`[data-npc="${n.id}"] .npc-bubble`).textContent=P.town.completed.includes(n.quest)?'♥':R.progress(P.town,n.quest).ready?'✓':P.town.accepted.includes(n.quest)?'…':'!';});
  }
  const target=(kind,id)=>(kind==='house'?HOUSES:kind==='npc'?R.NPCS:R.NODES).find(x=>x.id===id);
  function goTo(kind,id){const t=target(kind,id);if(!t)return;Sound.play('klik');if(R.dist(pos,t)<72){activate({kind,id});return;}go(t,{kind,id});}
  function cancelRoute(){path=[];goal=null;}
  function go(p,destination=null){keys.clear();path=R.route(pos,p);goal=path.length?destination:null;updateHud();}
  function activate(t){
    cancelRoute();if(t.kind==='house'){R.visit(P.town,t.id);P.town.pos={...pos};cb.save?.();Sound.play('pop');cb.enter?.(t.id);}
    else if(t.kind==='npc'){const n=target(t.kind,t.id);openJournal(n.quest);}
    else {const n=target(t.kind,t.id);if(!P.town.accepted.includes(n.kind)){openJournal(n.kind);return;}
      const changed=R.collect(P.town,n.id);cb.save?.();refreshNodes();Sound.play(changed?'ding':'klik');
      cb.toast?.(changed?(n.kind==='garden'?'Je geeft water. De bloemen bloeien weer! 🌸':'Een gouden knoop gevonden! 🧵'):'Deze bloemen staan er al prachtig bij.');
      actionKey='';updateHud();}
  }
  function nearby(){
    const choices=[...HOUSES.map(h=>({...h,kind:'house'})),...R.NPCS.map(n=>({...n,kind:'npc'})),...R.NODES.filter(n=>n.kind==='garden'||!P.town.collected.includes(n.id)).map(n=>({...n,kind:'node'}))];
    return choices.filter(t=>R.dist(pos,t)<76).sort((a,b)=>R.dist(pos,a)-R.dist(pos,b))[0];
  }
  const keyMap={arrowleft:'ArrowLeft',a:'ArrowLeft',arrowright:'ArrowRight',d:'ArrowRight',arrowup:'ArrowUp',w:'ArrowUp',arrowdown:'ArrowDown',s:'ArrowDown'};
  function onKey(e){if(blocked()||e.target.closest?.('input,textarea,select'))return;const k=e.key.toLowerCase();if(keyMap[k]){e.preventDefault();e.target.closest?.('button')?.blur();cancelRoute();keys.add(keyMap[k]);}if((k==='enter'||k==='e')&&!e.repeat&&(!e.target.closest?.('button')||k==='e')){const t=nearby();if(t){e.preventDefault();activate(t);}}}
  function onKeyUp(e){keys.delete(keyMap[e.key.toLowerCase()]);}
  function tick(now){
    if(!active)return;const dt=Math.min(Math.max((now-last)/1000,0),.05);last=now;
    let next={...pos},arrived=null;
    const paused=blocked();
    if(!paused){
      const direction=World3D.direction(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))),dx=direction.x,dy=direction.y;
      if(dx||dy){const len=Math.hypot(dx,dy),x=pos.x+dx/len*dt*R.SPEED,y=pos.y+dy/len*dt*R.SPEED;
        if(R.walkable(x,y))next={x,y};else if(R.walkable(x,pos.y))next.x=x;else if(R.walkable(pos.x,y))next.y=y;
      }else if(path.length){const t=path[0],d=R.dist(pos,t),step=dt*R.SPEED;if(d<=step){next={...t};path.shift();if(!path.length){arrived=goal;goal=null;}}else next={x:pos.x+(t.x-pos.x)/d*step,y:pos.y+(t.y-pos.y)/d*step};}
    }
    const moving=R.dist(pos,next)>.01;if(moving&&Math.abs(next.x-pos.x)>.01)facing=next.x>pos.x?1:-1;pos=next;
    if(moving){P.town.pos={...pos};if(now-lastSave>5000){lastSave=now;cb.save?.();}}
    if(!paused)walk.update(pos,moving,dt);
    World3D.update(P,{pos,moving,facing,path,walkers:walk.walkers,paused});updateHud();if(arrived)activate(arrived);if(active)frame=requestAnimationFrame(tick);
  }
  function updateHud(){
    const t=nearby(),weer=VillageSeasons.neerslag(),key=t?`${t.kind}_${t.id}_${P.town.collected.includes(t.id)}`:`none_${weer?.aan}`;
    if(key!==actionKey){actionKey=key;const label=t&&(t.kind==='house'?`${t.icon} Naar binnen`:t.kind==='npc'?`💬 Praat met ${t.name}`:t.id.startsWith('garden')?'💧 Bloemen water geven':'🧵 Knoop oprapen');els.action.innerHTML=t?`<button class="btn" id="world-enter" type="button">${label}<small>${t.kind==='house'?t.name:''}</small></button>`:`<p>${weer&&!weer.aan?weer.droog:S.groet}</p>`;if(t)$('#world-enter').onclick=()=>activate(t);document.querySelectorAll('.village-door').forEach(b=>b.classList.toggle('nearby',t?.id===b.dataset.house));}
    const destination=goal&&target(goal.kind,goal.id);
    const status=destination?`👣 Onderweg naar ${destination.name}`:t?t.name:'Tik op een pad · of kies een plek op de kaart';
    const region=pos.y>2330?'Thuisbuurt':pos.y>1190*R.SCALE?(pos.x>1330*R.SCALE?'Feestbuurt':'Wandelpark'):pos.x>1370*R.SCALE?'Speelbuurt':'Modeplein';
    if(els.status.textContent!==status)els.status.textContent=status;if(els.region.textContent!==region)els.region.textContent=region;
  }
  function layout(){if(active)World3D.resize();}
  function dialog(title,html){keys.clear();const d=$('#town-dialog');d.innerHTML=`<header><h2 class="h" id="town-dialog-title">${title}</h2><button class="btn ghost sm" id="town-dialog-close" type="button" aria-label="Sluiten">✕</button></header>${html}`;$('#town-dialog-close').onclick=()=>d.close();if(!d.open)d.showModal();return d;}
  function miniMap(){return `<svg viewBox="0 0 ${R.WIDTH} ${R.HEIGHT}" class="town-minimap" aria-label="Plattegrond van het dorp"><rect width="${R.WIDTH}" height="${R.HEIGHT}" rx="80" fill="${S.kaart.gras}"/><g fill="none" stroke="${S.kaart.pad}" stroke-width="70" stroke-linecap="round">${R.PATHS.map(p=>`<polyline points="${p.map(v=>v.join(',')).join(' ')}"/>`).join('')}</g><ellipse cx="${R.POND.x}" cy="${R.POND.y}" rx="${R.POND.rx}" ry="${R.POND.ry}" fill="${S.kaart.water}"/>${HOUSES.map((h,i)=>`<g><rect x="${h.x-h.w/2}" y="${h.y-h.h}" width="${h.w}" height="${h.h}" rx="30" fill="${h.color}" stroke="#fff2d1" stroke-width="8"/><text x="${h.x}" y="${h.y-h.h/2+22}" text-anchor="middle" fill="white" font-family="sans-serif" font-size="70" font-weight="bold">${i+1}</text></g>`).join('')}<circle cx="${pos.x}" cy="${pos.y}" r="38" fill="#6744bb" stroke="white" stroke-width="13"/></svg>`;}
  function openMap(){dialog('🗺️ Welkom in het grote dorp',`<p class="town-dialog-intro">Vijf buurten, ${HOUSES.length} deuren. Kies een plek en je wandelt er vanzelf heen. Het paarse stipje ben jij.</p><div class="town-map-layout">${miniMap()}<nav class="village-destinations" aria-label="Kies een huisje">${HOUSES.map((h,i)=>`<button class="destination-button" data-destination="${h.id}" type="button"><span class="town-map-number">${i+1}</span><span>${h.icon} ${h.name}<small>${h.zone} · ${h.sub}${P.town.visited.includes(h.id)?' · ✓ bezocht':''}</small></span></button>`).join('')}</nav></div>`);
    document.querySelectorAll('[data-destination]').forEach(b=>b.onclick=()=>{$('#town-dialog').close();goTo('house',b.dataset.destination);});}
  function openJournal(only){
    const quests=only?R.QUESTS.filter(q=>q.id===only):R.QUESTS;
    dialog(only?`💬 ${quests[0].who}`:'📖 Mijn dorpsboek',`<p class="town-dialog-intro">Help je buren en ontdek het dorp op je eigen tempo. Er is geen tijdslimiet.</p><div class="town-quests">${quests.map(q=>{
      const pr=R.progress(P.town,q.id),accepted=P.town.accepted.includes(q.id),done=P.town.completed.includes(q.id);
      return `<article class="town-quest"><h3>${q.icon} ${q.name}</h3><p>${q.desc}</p><div class="town-quest-progress"><progress max="${pr.total}" value="${pr.done}"></progress><b>${pr.done}/${pr.total}</b></div><small>${done?'✓ Bedankt! Je hebt deze buur al geholpen.':`${q.stars} sterren + XP en munten als beloning`}</small><div class="row wrap">${done?'':!accepted?`<button class="btn" data-accept="${q.id}" type="button">Ik help mee!</button>`:pr.ready?`<button class="btn gold" data-claim="${q.id}" type="button">🎁 Beloning ophalen</button>`:`<button class="btn ghost sm" data-guide="${q.id}" type="button">👣 Wijs de weg</button>`}</div></article>`;}).join('')}</div><div id="town-quest-result" role="status"></div>`);
    document.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>{R.accept(P.town,b.dataset.accept);cb.save?.();refreshNodes();openJournal(only);Sound.play('ding');});
    document.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const id=b.dataset.claim,stars=R.claim(P.town,id);if(!stars)return;const gain=cb.reward?.(stars,id);cb.save?.();refreshNodes();openJournal(only);$('#town-quest-result').innerHTML=`<p class="town-earned">${'⭐'.repeat(stars)} Dank je wel! ${gain?`+${gain.xp} XP · +${gain.coins} munten`:''}</p>${gain?.extra||''}`;Sound.play('tada');});
    document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{const t=R.nextTarget(P.town,b.dataset.guide);if(!t)return;$('#town-dialog').close();goTo(HOUSES.some(h=>h.id===t.id)?'house':R.NPCS.some(n=>n.id===t.id)?'npc':'node',t.id);});
  }
  function startWalk(){
    const group=family.filter(f=>f.member.wandelt).map(f=>f.person);
    walk=FamilyWalk.create(pos,group.length);
    World3D.setFamily(group);
    $('#btn-world-walk').textContent='👣 Samen wandelen'+(group.length?' ('+group.length+')':'');
  }
  function openWalk(){
    if(!active)return;
    if(!family.length){
      const d=dialog('👣 Samen wandelen','<p>Kies eerst wie er bij je gezin hoort. Daarna kun je samen op pad.</p><button class="btn" id="walk-create">Mijn gezin maken</button>');
      $('#walk-create').onclick=()=>{d.close();cb.gezin?.();};
      return;
    }
    const selected=family.map(f=>!!f.member.wandelt);
    if(!selected.some(Boolean))selected.fill(true);
    const d=dialog('Wie loopt er mee?',`
      <p class="town-dialog-intro">Tik op de gezinsleden die je mee wilt nemen.</p>
      <div class="walk-group">${family.map(({person})=>`<button class="walk-person" type="button"><canvas width="160" height="160" aria-hidden="true"></canvas><span>${esc(person.name)}</span></button>`).join('')}</div>
      <div class="walk-actions"><button class="btn ghost sm" id="walk-all">Iedereen</button><button class="btn ghost sm" id="walk-alone">Niemand</button><button class="btn" id="walk-start">Wandelen</button></div>`);
    const cards=[...d.querySelectorAll('.walk-person')];
    function refresh(){
      cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(selected[i])));
      $('#walk-start').textContent=selected.some(Boolean)?'Samen op pad':'Alleen lopen';
    }
    cards.forEach((card,i)=>{
      card.onclick=()=>{selected[i]=!selected[i];refresh();Sound.play('klik');};
      card.querySelector('canvas').getContext('2d').drawImage(Familie.portret(family[i].portrait),0,0);
    });
    $('#walk-all').onclick=()=>{selected.fill(true);refresh();};
    $('#walk-alone').onclick=()=>{selected.fill(false);refresh();};
    $('#walk-start').onclick=()=>{
      family.forEach(({member},i)=>{if(selected[i])member.wandelt=true;else delete member.wandelt;});
      d.close();startWalk();Sound.play('ding');
      if(cb.save?.()===false)cb.toast?.('Je wandelkeuze kon niet worden bewaard.');
    };
    refresh();
  }
  return {show,hide,openWalk,HOUSES,_tick:tick,_state:()=>({active,pos:{...pos},path:[...path],goal,walkers:walk?.walkers.map(w=>({...w.pos,moving:w.moving}))||[]})};
})();
