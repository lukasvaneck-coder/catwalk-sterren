// playwright-cli -s=beeld run-code --filename=tools/test-render-3d.js (open eerst de game op een lokale server)
// Bewaakt het witte scherm op de iPhone: veel kamers achter elkaar ZONDER herladen mag geen nieuwe 3D-beelden blijven
// maken, en een beeld dat de telefoon weggooit moet vanzelf terugkomen. Eigen browsercontext: echte spelers blijven intact.
async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 const check=(v,m)=>{if(!v)throw Error(m);},op=id=>p.waitForFunction(id=>document.body.dataset.screen===id,id),beeld=()=>p.evaluate(()=>{const {renderers,...d}=Render3D.debug();return {...d,levend:renderers.length>0&&renderers.every(r=>!r.getContext().isContextLost())};});
 const KAMERS={thuis:['#btn-world-thuis','screen-thuis','#thuis .th-terug'],boomhuis:['#btn-world-boomhuis','screen-boomhuis','#boomhuis .th-terug'],race:['#btn-world-parkour','screen-fashion-room','#fashion-exit'],speeltuin:['#btn-world-speeltuin','screen-fashion-room','#fashion-exit']};
 const klik=s=>p.evaluate(s=>document.querySelector(s).click(),s),erin=async k=>{await klik(KAMERS[k][0]);await op(KAMERS[k][1]);await p.waitForTimeout(150);},eruit=async k=>{await klik(KAMERS[k][2]);await op('screen-world');await p.waitForTimeout(80);};
 const weg=async()=>{await p.evaluate(()=>Render3D.debug().renderers.forEach(r=>r.getContext().getExtension('WEBGL_lose_context').loseContext()));await p.waitForTimeout(300);check(!(await beeld()).levend,'Verlies niet nagebootst');await p.waitForTimeout(2200);};
 try{
  await p.goto(page.url().startsWith('http')?page.url():'http://127.0.0.1:4173');await p.locator('#profiles .new').tap();await p.locator('#name-input').fill('Beeld');await p.locator('#create-done').tap();await p.waitForFunction(()=>World3D.debug().avatarReady);
  // Tien rondes langs vier kamers: 40 bezoeken in één sessie.
  let eerst;for(let i=0;i<10;i++){for(const k of Object.keys(KAMERS)){await erin(k);check((await beeld()).levend,'Beeld weg in '+k+' ronde '+i);await eruit(k);check((await beeld()).levend,'Beeld weg in het dorp na '+k);}if(i===2)eerst=await beeld();}
  const eind=await beeld();check(eind.gemaakt<=3,'Te veel 3D-beelden: '+eind.gemaakt);check(eind.gebruikt===1,'Beeld niet teruggegeven');
  for(const [i,g] of eind.geheugen.entries())check(g.geometries<=eerst.geheugen[i].geometries+4&&g.textures<=eerst.geheugen[i].textures+4,'Geheugen loopt op '+JSON.stringify([eerst.geheugen,eind.geheugen]));
  // Het beeld verdwijnt en komt niet uit zichzelf terug: in het dorp, in een huis, in een kamer en tijdens een race.
  await weg();check((await beeld()).levend,'Dorp herstelt niet');
  for(const k of ['thuis','boomhuis']){await erin(k);await weg();check(await p.evaluate(()=>document.body.dataset.screen)===KAMERS[k][1]&&(await beeld()).levend,k+' herstelt niet');await eruit(k);}
  await erin('race');await weg();await op('screen-world');check((await beeld()).levend&&await p.locator('#toast').isVisible(),'Kamer gaat niet terug naar het dorp');
  await erin('race');await p.evaluate(()=>FashionRoom.visit('race_school'));await op('screen-parkour');await klik('#pk-start');await p.waitForFunction(()=>Parkour3D.debug().ready);check((await p.locator('#pk-canvas').getAttribute('aria-label')).startsWith('Raceveld'),'Raceveld zonder kenmerken');await weg();await op('screen-world');check((await beeld()).levend,'Race gaat niet terug naar het dorp');
  // Weggegooid terwijl niemand keek: het volgende bezoek krijgt een nieuw beeld.
  await p.evaluate(()=>{const r=Render3D.open({alpha:true});r.getContext().getExtension('WEBGL_lose_context').loseContext();Render3D.sluit(r);window.dood=r;});check(await p.evaluate(()=>{const r=Render3D.open({alpha:true}),ok=r!==window.dood&&!r.getContext().isContextLost();Render3D.sluit(r);return ok;}),'Verloren beeld opnieuw uitgeleend');
  // Ook de gezinsportretjes lenen hun beeld: na verlies (tussendoor of tijdens het tekenen) staat er weer een gezicht op.
  const portret=await p.evaluate(()=>{
   const lid=GezinsRegels.nieuw({id:'test',look:{skin:'s2',eyes:'e1',hairColor:'bruin'},outfit:{},gezin:{leden:[]}},'papa'),vol=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>200)n++;return n;},teken=(lengte)=>vol(Familie.portret({...lid,lengte}));
   const teller=()=>Render3D.debug().gemaakt,ext=c=>c.getExtension('WEBGL_lose_context'),eerst=teken(10),basis=teller();for(let i=11;i<31;i++)teken(i);const na20=teller()-basis;
   const r=Render3D.open({alpha:true});ext(r.getContext()).loseContext();Render3D.sluit(r);const tussendoor=teken(40);
   const open=Render3D.open;let keer=0;Render3D.open=o=>{const r=open(o);if(!keer++)ext(r.getContext()).loseContext();return r;};const tijdens=teken(41);Render3D.open=open;
   return {eerst,na20,tussendoor,tijdens,keer,gebruikt:Render3D.debug().gebruikt};});
  check(portret.eerst>2000&&portret.tussendoor>2000&&portret.tijdens>2000&&portret.keer===2,'Gezinsportret leeg na verlies '+JSON.stringify(portret));check(portret.na20===0&&portret.gebruikt===1,'Portretjes maken te veel beelden '+JSON.stringify(portret));
  // Helemaal geen 3D: uitleg met een knop, en je kunt weer weg.
  await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...x){return /webgl/.test(k)?null:get.call(this,k,...x);};});
  await p.reload();await p.locator('#profiles .profile').first().tap();await p.locator('#village-3d .geen-3d button').waitFor();await erin('thuis');await p.locator('#thuis .geen-3d button').waitFor();await p.locator('#thuis .th-terug').tap();await op('screen-world');
  check(!errors.length,errors.join('; '));return {ok:true,bezoeken:40,beelden:eind.gemaakt,geheugen:eind.geheugen};
 }finally{await ctx.close();}
}
