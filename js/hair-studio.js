/* De kapselspiegel werkt met een eigen ontwerp tot de speler op Gebruik tikt. */
const HairStudio=(()=>{
 const turns={front:0,left:1.04,right:-1.04,top:-.32,back:Math.PI-.32};
 const tabs=[['front','💇','Voor'],['left','⬅️','Links'],['right','➡️','Rechts'],['top','👑','Boven'],['back','🎀','Achter'],['face','🙂','Gezicht'],['color','🎨','Kleur'],['name','🏷️','Naam']];
 let dialog,mirror,draft,appearance;
 function close(){mirror?.dispose();mirror=null;dialog?.remove();dialog=null;}
 function open(look,outfit,onApply,entry=null,mode='hair'){
  close();
  const faceOnly=mode==='face',history=[];
  draft=HairParts.normalize(entry?.parts||look.hairParts||HairParts.fromStyle(outfit.hair));
  appearance={...look,...FaceFeatures.normalize(look),hairColor:entry?.color||look.hairColor};
  const hairColors=HAIR_COLORS.filter(c=>c.id===appearance.hairColor||c.lvl<=(look._level||1));
  dialog=document.createElement('dialog');dialog.className='hair-studio salon-fullscreen';
  dialog.setAttribute('aria-label',faceOnly?'Maak je gezicht':'Ontwerp je kapsel');
  const $=s=>dialog.querySelector(s),all=s=>dialog.querySelectorAll(s);
  const choices=(id,options,value)=>options.map(([v,name])=>`<button type="button" class="btn ghost" data-feature="${id}" data-value="${v}" aria-pressed="${value===v}">${name}</button>`).join('');
  const features=FaceFeatures.sections.map(s=>`<fieldset><legend>${s.name}</legend><div>${choices(s.id,s.options,appearance[s.id])}</div></fieldset>`).join('');
  const swatches=(id,list,value)=>list.map(c=>`<button type="button" class="salon-swatch" style="--swatch:${c.c==='rainbow'?'conic-gradient(#ef6f9b,#f5a34f,#f2d14c,#6cc58c,#5ba7e0,#9a78d8,#ef6f9b)':c.c}" data-feature="${id}" data-value="${c.id}" aria-label="${c.name||c.id}" title="${c.name||c.id}" aria-pressed="${value===c.id}"></button>`).join('');
  dialog.innerHTML=`<header>
   <button class="btn ghost" type="button" data-close aria-label="Annuleren">← Terug</button>
   ${faceOnly?'':'<button class="btn ghost" type="button" data-undo aria-label="Ongedaan maken" title="Ongedaan maken" disabled>↶</button><button class="btn ghost" type="button" data-mix title="Probeer een verrassingskapsel">🎲 Mix</button>'}
   <button class="btn" type="button" data-apply>💾 Gebruik</button></header>
   <div id="hair-3d" aria-label="Voorbeeld van je kapsel"></div>
   <section class="salon-tray hair-options" hidden>
    <div class="hair-bar"><strong></strong><button type="button" class="btn ghost" data-extras>🎨 Meer ↓</button><button type="button" class="btn ghost" data-tray-close aria-label="Keuzes sluiten">✕</button></div>
    ${HairParts.sections.map(s=>`<div data-hair-panel="${s.id}"></div>`).join('')}
    <div data-hair-panel="face">${features}
     <fieldset><legend>Oogkleur</legend><div>${swatches('eyes',EYES,appearance.eyes)}</div></fieldset>
     <fieldset><legend>Wenkbrauwkleur</legend><div>${choices('browColor',[['auto','Bij mijn haar']],appearance.browColor)}${swatches('browColor',HAIR_COLORS,appearance.browColor)}</div></fieldset>
    </div>
    <div data-hair-panel="color"><div class="salon-swatches">${swatches('hairColor',hairColors,appearance.hairColor)}</div>
     <button type="button" class="btn ghost" data-one-color>Alles in deze kleur</button></div>
    <div data-hair-panel="name"><label class="hair-name">Naam van je kapsel<input id="hair-design-name" maxlength="32" placeholder="Mijn feestkapsel"></label>
     <p>Tik op Gebruik en sla daarna je uiterlijk op.</p>${entry?'<button type="button" class="btn ghost" data-hair-copy>Bewaar als nieuw</button>':''}</div>
   </section>
   <nav class="salon-dock" aria-label="Kapsel en gezicht">${tabs.filter(([id])=>!faceOnly||id==='face').map(([id,icon,name])=>`<button type="button" data-hair-tab="${id}" aria-pressed="false"><span>${icon}</span>${name}</button>`).join('')}</nav>`;
  const name=$('#hair-design-name'),tray=$('.salon-tray');
  name.value=entry?.name||'';
  const apply=copy=>{
   const parts=HairParts.normalize(draft),info={id:copy?null:entry?.id,name:name.value.trim()||'Mijn kapsel',faceOnly,look:{...FaceFeatures.normalize(appearance),eyes:appearance.eyes,hairColor:appearance.hairColor}};
   close();onApply(parts,info);
  };
  function remember(){
   if(faceOnly)return;
   history.push({draft,appearance});if(history.length>40)history.shift();
   $('[data-undo]').disabled=false;
  }
  function change(patch){
   remember();
   const before=draft;
   draft=HairParts.normalize({...draft,...patch});
   refresh(false,'colors' in patch||'crown' in patch||JSON.stringify(before.layers)!==JSON.stringify(draft.layers));
  }
  // Maak alleen voorbeeldjes voor het geopende vak met dezelfde pop als in de spiegel.
  function preview(id,value){
   const {hairCollection,customHair,activeHairId,...model}=appearance;
   const hairParts=HairParts.normalize({...draft,[id]:value});
   return SterFoto.html({look:{...model,hairParts},outfit:{hair:outfit.hair,top:'top_tshirt_blauw'}},{stand:'haar',turn:turns[id],w:136,h:136});
  }
  function showParts(section){
   const {id,options}=section,host=$(`[data-hair-panel="${id}"]`);
   const other=id==='left'?'right':id==='right'?'left':null;
   const cards=options.map(([value,label])=>{
    const image=preview(id,value);
    return `<button type="button" class="hair-piece" data-part="${id}" data-value="${value}" aria-pressed="${draft[id]===value}">${image}<span>${label}</span></button>`;
   });
   host.innerHTML=`<div class="hair-pieces">${cards.join('')}</div>
    ${id==='top'?'<button type="button" class="btn ghost" data-crown>+ Kroonvlecht</button>':''}
    ${other?'<button type="button" class="btn ghost" data-match>Maak beide kanten gelijk</button>':''}
    ${other||id==='back'?`<fieldset data-layers><legend>Los haar eronder</legend><div>${[['none','Geen'],...HairParts.loose].map(([value,label])=>`<button type="button" class="btn ghost" data-layer="${value}">${label}</button>`).join('')}</div></fieldset>`:''}
    <fieldset data-dye><legend>Kleur van dit deel</legend><div><button type="button" class="btn ghost" data-feature="dye" data-value="">Basiskleur</button>${swatches('dye',hairColors,draft.colors?.[id])}</div></fieldset>`;
   host.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>change({[id]:b.dataset.value}));
   host.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>change({layers:{...draft.layers,[id]:b.dataset.layer}}));
   if(other)host.querySelector('[data-match]').onclick=()=>change({[other]:draft[id],colors:{...draft.colors,[other]:draft.colors?.[id]},layers:{...draft.layers,[other]:draft.layers?.[id]}});
   if(id==='top')host.querySelector('[data-crown]').onclick=()=>change({crown:!draft.crown});
  }
  function refresh(rebuild=false,redraw=false){
   const id=dialog.dataset.panel,section=HairParts.sections.find(s=>s.id===id);
   $('[data-extras]').hidden=!section;
   if(section){
    if(rebuild)showParts(section);
    const host=$(`[data-hair-panel="${id}"]`),layer=host.querySelector('[data-layers]');
    if(layer)layer.hidden=!HairParts.canLayer(draft[id]);
    const empty=draft[id]==='open'||draft[id]==='none'||(id==='back'&&draft.back==='short');
    host.querySelector('[data-dye]').hidden=empty;
    $('[data-extras]').hidden=empty&&!host.querySelector('[data-match]');
    host.querySelectorAll('[data-part]').forEach(b=>{
     b.setAttribute('aria-pressed',String(draft[id]===b.dataset.value));
     if(redraw)b.querySelector('canvas').outerHTML=preview(id,b.dataset.value);
    });
    host.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String((draft.layers?.[id]||'none')===b.dataset.layer)));
    host.querySelector('[data-crown]')?.setAttribute('aria-pressed',String(!!draft.crown));
   }
   all('[data-feature]').forEach(b=>{
    const feature=b.dataset.feature,value=feature==='dye'?draft.colors?.[id]||'':appearance[feature];
    b.setAttribute('aria-pressed',String(value===b.dataset.value));
   });
   $('[data-one-color]').hidden=!draft.colors;
   mirror?.layout();
  }
  function panel(id){
   dialog.dataset.panel=id;tray.hidden=!id;
   $('.hair-bar strong').textContent=HairParts.sections.find(s=>s.id===id)?.name||({face:'Gezicht',color:'Basiskleur',name:'Mijn kapsel'})[id]||'';
   all('[data-hair-panel]').forEach(el=>{el.hidden=el.dataset.hairPanel!==id;});
   all('[data-hair-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.hairTab===id)));
   tray.scrollTop=0;mirror.solid.turnTo(turns[id]??-.12);refresh(true);
  }
  tray.addEventListener('click',e=>{
   const b=e.target.closest('[data-feature]');if(!b)return;
   const {feature,value}=b.dataset;
   if(feature==='dye'){change({colors:{...draft.colors,[dialog.dataset.panel]:value}});return;}
   remember();appearance={...appearance,[feature]:value};refresh();
  });
  $('[data-one-color]').onclick=()=>change({colors:null});
  if(!faceOnly){
   $('[data-undo]').onclick=()=>{
    ({draft,appearance}=history.pop());$('[data-undo]').disabled=!history.length;refresh(true);
   };
   $('[data-mix]').onclick=()=>{
    const pick=list=>list[Math.floor(Math.random()*list.length)];
    const parts=Object.fromEntries(HairParts.sections.map(s=>[s.id,pick(s.options)[0]]));
    if(Math.random()<.6)parts.right=parts.left;
    change({...parts,layers:null,crown:Math.random()<.2});panel('');
   };
  }
  all('[data-hair-tab]').forEach(b=>b.onclick=()=>panel(dialog.dataset.panel===b.dataset.hairTab?'':b.dataset.hairTab));
  $('[data-extras]').onclick=()=>{
   const grid=$('[data-hair-panel]:not([hidden]) .hair-pieces');
   tray.scrollTop=grid.getBoundingClientRect().bottom-$('.hair-bar').getBoundingClientRect().bottom+tray.scrollTop;
  };
  $('[data-tray-close]').onclick=()=>panel('');
  document.body.append(dialog);dialog.showModal();dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  $('[data-close]').onclick=close;$('[data-apply]').onclick=()=>apply(false);$('[data-hair-copy]')?.addEventListener('click',()=>apply(true));
  mirror=DesignMirror.mount($('#hair-3d'),()=>({look:{...appearance,hairParts:faceOnly?look.hairParts:draft},outfit:{...outfit,hat:null}}),{head:true,focus:faceOnly?'head':'hair'});
  panel('');
 }
 return {open,close,debug:()=>({open:!!dialog,look:appearance,draft,avatar:{ready:!!mirror?.ready}})};
})();
