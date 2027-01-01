/* Regels en opslag van het gezin (P.gezin). Zonder tekenen, dus los te testen. De speler zelf hoort er altijd bij en staat niet in de lijst. */
const GezinsRegels=(()=>{
 const MAX=6,NAAM=14,OUD=['papa','mama','opa','oma'],SLOTS=['top','bottom','dress','shoes','hat','glasses','apron','mk_face'],HEX=/^#[0-9a-f]{6}$/i;
 const getal=(v,n)=>typeof v==='number'&&Number.isFinite(v)?Math.min(100,Math.max(0,Math.round(v))):n,uit=(lijst,v,n)=>lijst.some(o=>o.id===v)?v:n,kopie=o=>JSON.parse(JSON.stringify(o));
 const nieuwId=leden=>{let n=1;while(leden.some(l=>l.id==='g'+n))n++;return 'g'+n;};
 const setje=(soort,man)=>kopie(GezinsKast.SETS.find(s=>s.voor===soort).outfit);
 /* Een kledingstuk is een naam of {id, kleur}; zelfgemaakte kleding moet van deze speler zijn. */
 function schoonOutfit(o,l,p){const r={};
  for(const slot of SLOTS){const v=o?.[slot],id=typeof v==='string'?v:v?.id,it=typeof id==='string'&&GezinsKast.stuk(id);if(!it||it.cat!==slot||(it.custom&&it.ownerId!==p.id))continue;r[slot]=typeof v==='object'&&HEX.test(v.kleur)?{id,kleur:v.kleur}:id;}
  if(r.dress){delete r.top;delete r.bottom;}else if(!r.top&&!r.bottom){const s=setje(GezinsKast.soort(l));for(const k of ['top','bottom','dress'])if(s[k])r[k]=s[k];}else{r.top=r.top||(l.man?'gz_streep_groen':'top_tshirt_wit');r.bottom=r.bottom||'bot_jeans';}
  return r;}
 function schoonLid(l,p,leden){
  if(!l||typeof l!=='object')return null;
  const mee=l.wandelt===true?{wandelt:true}:{};
  if(l.rol==='speler')return typeof l.speler==='string'&&l.speler!==p.id&&!leden.some(q=>q.speler===l.speler)?{id:nieuwId(leden),rol:'speler',speler:l.speler,...mee}:null;
  const rol=typeof l.rol==='string'&&Object.hasOwn(GezinsKast.ROLLEN,l.rol)?GezinsKast.ROLLEN[l.rol]:null;if(!rol)return null;
  const q={id:nieuwId(leden),rol:l.rol,name:(typeof l.name==='string'?l.name.trim().slice(0,NAAM):'')||rol.naam,man:l.rol==='baby'?l.man===true:rol.man,leeftijd:OUD.includes(l.rol)?'groot':['baby','peuter','kind','tiener'].includes(l.leeftijd)?l.leeftijd:rol.leeftijd,lengte:getal(l.lengte,50)};
  q.kapsel=Familie.KAPSELS.some(([id])=>id===l.kapsel)||ITEM_BY_ID[l.kapsel]?.cat==='hair'?l.kapsel:rol.kapsel;q.baard=q.man&&['groot','tiener'].includes(q.leeftijd)&&Familie.BAARDEN.some(([id])=>id===l.baard)?l.baard:'geen';if(l.speen===false)q.speen=false;
  const k=l.look||{};q.look={...FaceFeatures.normalize(k),skin:uit(SKINS,k.skin,'s2'),eyes:uit(EYES,k.eyes,'e2'),hairColor:uit(HAIR_COLORS,k.hairColor,'bruin'),build:getal(k.build,40)};
  // Het gedragen kapsel blijft bestaan als de speler het ontwerp later wijzigt of verwijdert.
  if(k.hairParts && HairParts.sections.some(s=>s.options.some(([id])=>k.hairParts[s.id]===id))){
   q.look.hairParts=HairParts.normalize(k.hairParts);
   if(typeof k.activeHairId==='string')q.look.activeHairId=k.activeHairId;
  }
  q.outfit=schoonOutfit(l.outfit,q,p);return Object.assign(q,mee);}
 // Geef elk gezinslid een eigen kopie. Ook de voorbeeldplaatjes gebruiken deze keuze.
 function metKapsel(l,keuze){
  const {hairParts,activeHairId,...look}=l.look;
  if(typeof keuze==='string')return {...l,kapsel:keuze,look};
  return {...l,look:{...look,hairParts:HairParts.normalize(keuze.parts),activeHairId:keuze.id,hairColor:keuze.color||look.hairColor}};
 }
 function migrate(p){const g=p.gezin&&typeof p.gezin==='object'?p.gezin:{},leden=[];for(const l of (Array.isArray(g.leden)?g.leden:[])){if(leden.length>=MAX)break;const q=schoonLid(l,p,leden);if(q)leden.push(q);}
  p.gezin={v:1,leden,...(typeof g.foto==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(g.foto)&&g.foto.length<150000?{foto:g.foto}:{})};return p.gezin;}
 /* Een nieuw gezinslid lijkt op de speler: zelfde huid, ogen en haarkleur. */
 const NATUUR=['blond','platina','honing','lichtbruin','bruin','donker','zwart','rood','koper','zilver'];
 function nieuw(p,rol){
  const r=GezinsKast.ROLLEN[rol],leden=p.gezin.leden;
  let name=r.naam,n=1;
  while(leden.some(l=>l.name===name))name=r.naam+' '+(++n);
  return schoonLid({rol,name,man:r.man,leeftijd:r.leeftijd,lengte:r.lengte,kapsel:r.kapsel,baard:r.baard,look:{skin:p.look.skin,eyes:p.look.eyes,hairColor:r.haar||(NATUUR.includes(p.look.hairColor)?p.look.hairColor:'bruin'),...r.look},outfit:r.outfit||setje(r.kleding)},p,leden);
 }
 /* Een speler uit het spel als figuur in het gezin: alleen lezen, altijd zoals die nu is. */
 const alsLid=(p,id)=>({id,rol:'ster',speler:p.id,name:p.name,leeftijd:'ster',man:false,kapsel:p.outfit.hair||'hair_lang',baard:'geen',lengte:50,look:p.look,outfit:Object.fromEntries(Object.entries(p.outfit).filter(([k,v])=>{const it=ITEM_BY_ID[v];return it&&k!=='hair'&&k!=='pet'&&(k.startsWith('mk_')||DressingDoll.supports(it));}))});
 return {MAX,NAAM,OUD,NATUUR,migrate,schoonLid,nieuw,alsLid,setje,metKapsel};
})();
