/* Validated modular hair data, shared by the salon and the 3D models. */
const HairParts=(()=>{
 const SIDES=[['none','Geen'],['short','Kort'],['long','Lang'],['wavy','Golvend'],['braid','Vlecht'],['tail','Staartje'],['bun','Knotje']];
 const sections=[{id:'front',name:'Voorkant',options:[['open','Vrij voorhoofd'],['fringe','Rechte pony'],['swept','Schuine lok'],['curls','Krullenpony']]},{id:'left',name:'Linkerkant',options:SIDES},{id:'right',name:'Rechterkant',options:SIDES},{id:'top',name:'Bovenkant',options:[['smooth','Glad'],['bun','Hoge knot'],['buns','Twee knotjes'],['puffs','Afro puffs'],['curls','Krullen']]},{id:'back',name:'Achterkant',options:[['short','Kort'],['long','Lang'],['wavy','Golvend'],['tail','Paardenstaart'],['braid','Vlecht'],['bun','Lage knot']]}];
 const defaults={front:'open',left:'long',right:'long',top:'smooth',back:'long'};
 function normalize(raw={}){return Object.fromEntries(sections.map(s=>[s.id,s.options.some(([id])=>id===raw?.[s.id])?raw[s.id]:defaults[s.id]]));}
 function collection(look={}){
  const seen=new Set(),items=[];
  for(const raw of Array.isArray(look.hairCollection)?look.hairCollection:[]){
   if(!raw||typeof raw.id!=='string'||seen.has(raw.id))continue;
   seen.add(raw.id);items.push({id:raw.id,name:String(raw.name||'Mijn kapsel').trim().slice(0,32)||'Mijn kapsel',parts:normalize(raw.parts)});
  }
  if(!Array.isArray(look.hairCollection)&&(look.customHair||look.hairParts))items.push({id:'hair_legacy',name:'Mijn eerste kapsel',parts:normalize(look.customHair||look.hairParts)});
  return items;
 }
 return {sections,defaults,normalize,collection};
})();
