/* Validated modular hair data, shared by the salon and the 3D models. */
const HairParts=(()=>{
 const loose=[['bob','Bob'],['long','Lang'],['wavy','Golvend'],['curls','Krullen']];
 const sides=[['none','Geen'],['short','Kort'],...loose,['braid','Vlecht'],['tail','Staartje'],['bun','Knotje'],['lowTail','Lage staart'],['sideBraid','Zijvlecht'],['puff','Pluim']];
 const sections=[
  {id:'front',name:'Voorkant',options:[['open','Vrij voorhoofd'],['fringe','Rechte pony'],['swept','Lok naar rechts'],['reverse','Lok naar links'],['curls','Krullenpony'],['curtain','Gordijnpony']]},
  {id:'left',name:'Linkerkant',options:sides},
  {id:'right',name:'Rechterkant',options:sides},
  {id:'top',name:'Bovenkant',options:[['smooth','Glad'],['bun','Hoge knot'],['buns','Twee knotjes'],['puffs','Afro puffs'],['curls','Krullen'],['crop','Kort en stoer'],['afro','Afro'],['half','Half opgestoken']]},
  {id:'back',name:'Achterkant',options:[['short','Kort'],...loose,['tail','Paardenstaart'],['high','Hoge staart'],['braid','Vlecht'],['bun','Lage knot'],['twist','Opgestoken']]}
 ];
 const canLayer=id=>['tail','high','lowTail','braid','sideBraid','bun','puff','twist'].includes(id);
 const defaults={front:'open',left:'long',right:'long',top:'smooth',back:'long'};
 const validColor=id=>typeof id==='string'&&HAIR_COLORS.some(c=>c.id===id);
 function normalize(raw={}){
  const parts={},colors={},layers={};
  for(const s of sections){
   const k=s.id;
   parts[k]=s.options.some(([id])=>id===raw?.[k])?raw[k]:defaults[k];
   if(validColor(raw?.colors?.[k]))colors[k]=raw.colors[k];
   if(['left','right','back'].includes(k)&&canLayer(parts[k])&&loose.some(([id])=>id===raw?.layers?.[k]))layers[k]=raw.layers[k];
  }
  if(raw?.crown===true)parts.crown=true;
  if(Object.keys(colors).length)parts.colors=colors;
  if(Object.keys(layers).length)parts.layers=layers;
  return parts;
 }
 // Haal een kapsel uit de kast uit elkaar, zodat je steeds één stukje kunt veranderen.
 function fromStyle(style){
  const pair=(side,back='short')=>({left:side,right:side,back});
  const up=pair('none'),waves=pair('wavy','wavy'),bob=pair('bob','bob');
  const recipes={
   kort:{...up,top:'crop'},bob,bob_pony:{...bob,front:'fringe'},lang:defaults,lang_pony:{front:'fringe'},
   golvend:waves,halfop:{...waves,top:'half'},staart:{...up,back:'high'},staartjes:pair('tail'),
   zijstaart:{...up,right:'lowTail'},vlechten:pair('braid'),zijvlecht:{...up,right:'sideBraid'},
   knot:{...waves,top:'bun'},spacebuns:{...up,top:'buns'},afro_puffs:{...up,top:'puffs'},
   opgestoken:{...up,back:'twist'},kroonvlecht:{...up,crown:true},
   kort_krul:{...up,top:'curls'},krullen:{...pair('curls','curls'),top:'curls'},afro:{...up,top:'afro'}
  };
  return normalize(recipes[String(style).replace(/^hair_/,'')]);
 }
 function collection(look={}){
  const seen=new Set(),items=[];
  for(const raw of Array.isArray(look.hairCollection)?look.hairCollection:[]){
   if(!raw||typeof raw.id!=='string'||seen.has(raw.id))continue;
   seen.add(raw.id);items.push({id:raw.id,name:String(raw.name||'Mijn kapsel').trim().slice(0,32)||'Mijn kapsel',parts:normalize(raw.parts),...(validColor(raw.color)?{color:raw.color}:{})});
  }
  if(!Array.isArray(look.hairCollection)&&(look.customHair||look.hairParts))items.push({id:'hair_legacy',name:'Mijn eerste kapsel',parts:normalize(look.customHair||look.hairParts)});
  return items;
 }
 return {sections,defaults,normalize,collection,fromStyle,loose,canLayer};
})();
