async page=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const check=(ok,message)=>{if(!ok)throw Error(message);};
 const tap=s=>p.locator(s).tap(),tab=id=>tap('[data-hair-tab='+id+']');
 const choice=async (id,value)=>{await tab(id);await tap('[data-part='+id+'][data-value='+value+']');};
 const panel=s=>'.hair-studio [data-hair-panel]:not([hidden]) '+s;
 const draft=()=>p.evaluate(()=>HairStudio.debug().draft);
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('catwalk-sterren-v1')).profiles[0].look);
 try{
  await p.goto('http://127.0.0.1:4173');
  const styles=await p.evaluate(()=>{
   const recipes=ITEMS.filter(i=>i.cat==='hair').map(i=>HairParts.fromStyle(i.id));
   const clean=HairParts.normalize({colors:{left:'no',top:'rood'},layers:{top:'long',left:'long'},crown:'true'});
   return {total:recipes.length,distinct:new Set(recipes.map(r=>JSON.stringify(r))).size,clean};
  });
  check(styles.total>=20&&styles.distinct===styles.total,'Missing style '+JSON.stringify(styles));
  check(!styles.clean.layers&&!styles.clean.crown&&!styles.clean.colors.left&&styles.clean.colors.top==='rood','Invalid parts stored');
  await tap('#profiles .new');await p.fill('#name-input','Ella');await tap('#create-done');
  await tap('#world-menu-toggle');await tap('#btn-world-hair');
  await choice('front','curtain');
  await choice('left','braid');
  await tap('[data-extras]');
  await tap(panel('[data-layer=wavy]'));await tap(panel('[data-feature=dye][data-value=rood]'));
  const left=await draft();
  await tap(panel('[data-match]'));
  const pair=await draft();
  check(pair.right==='braid'&&pair.colors.right==='rood'&&pair.layers.right==='wavy','Mirroring incomplete');
  await tap('[data-undo]');check(JSON.stringify(await draft())===JSON.stringify(left),'Undo lost changes');
  await choice('right','tail');
  await choice('top','buns');await tap('[data-crown]');
  await choice('back','braid');await tap(panel('[data-layer=long]'));
  await p.waitForTimeout(600);await p.screenshot({path:'test-results/hair-layers.png'});
  await tab('color');await tap('[data-feature=hairColor][data-value=blond]');
  const final=await draft();
  check(final.crown&&final.top==='buns'&&final.right==='tail'&&final.layers.back==='long'&&final.colors.left==='rood','Lost mix');
  await tap('[data-one-color]');check(!(await draft()).colors,'Color reset failed');await tap('[data-undo]');
  await tap('[data-mix]');await tap('[data-undo]');check(JSON.stringify(await draft())===JSON.stringify(final),'Undo mix failed');
  await tab('name');await p.fill('#hair-design-name','Mijn sterrenvlecht');await tap('[data-apply]');
  check(!(await saved()).hairCollection.length,'Draft leaked');
  await tap('#create-done');await p.reload();await tap('#profiles .profile:not(.new)');
  await p.waitForFunction(()=>World3D.debug().avatarReady);
  const look=await saved(),worn=await p.evaluate(()=>World3D.debug().avatar.appearance[0]);
  check(look.hairCollection[0].color==='blond'&&look.hairCollection[0].name==='Mijn sterrenvlecht','Missing color or name');
  check(JSON.stringify(worn.hairParts)===JSON.stringify(final)&&worn.hairColor==='blond','Village hairstyle changed');
  await tap('#world-menu-toggle');await tap('#btn-world-hair');await tab('front');
  await p.waitForFunction(()=>document.querySelectorAll('[data-part=front] canvas[data-ok="1"]').length===6);
  await p.screenshot({path:'test-results/hair-modular.png'});
  check(!errors.length,errors.join('; '));return {ok:true,styles:styles.total,final};
 }finally{await ctx.close();}
}
