/* The fitting room around the star: mirror, lights, rotating, posing and zooming. It only shows the look and outfit it is given; it never saves. */
const DressingRoom=(()=>{
 const K=DressingKit,{T,PI,TAU,sides,mix,clamp,mat,group,mesh,profile}=K,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const paths={
  star:'<path fill="#ffc740" stroke="#fff" stroke-width="2" d="M10 3Q12 -1 14 3L16 7L21 8Q25 9 22 12L19 15L19.6 20Q20 24 16 22L12 20L8 22Q4 24 4.4 20L5 15L2 12Q-1 9 3 8L8 7Z"/><path d="M8 10L10 9L12 5" stroke="#fff69b"/>',
  spin:'<path d="M6 9C-2 11 -1 18 12 18C26 18 26 9 16 9H11M15 5L11 9L15 13"/>',drag:'<path d="M7 6L2 12L7 18M17 6L22 12L17 18M2 12H22"/>',
  pose:'<path d="M10 2Q11 11 19 12Q11 13 10 22Q9 13 1 12Q9 11 10 2ZM20 2V8M17 5H23M19 17V21M17 19H21"/>',
  zoom:'<path d="M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22M7 10H13M10 7V13"/>',out:'<path d="M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22M7 10H13"/>',
 };
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+paths[k]+'</svg>';
 let view=null;

 /* ---------- room and buttons ---------- */
 function furnish(host){
  const room=document.createElement('div');room.id='dressing-room';room.setAttribute('aria-hidden','true');
  room.innerHTML='<div class="dr-wall"></div>'+[[6,30,6],[16,18,4],[87,25,5],[94,43,4]].map(([x,y,w])=>`<div class="dr-charm" style="left:${x}%;top:${y}%;width:${w}%">${icon('star')}</div>`).join('')
   +'<div class="dr-mirror"><canvas class="dr-decor"></canvas><div class="dr-shine"></div><div class="dr-bulbs"></div></div>'
   +[[10,60,35],[15,55,14],[25,44,28],[69,34,32],[77,65,21],[70,62,38],[35,70,20],[39,25,18],[88,58,32],[12,75,16],[91,72,17]].map(([x,y,s])=>`<svg class="dr-spark" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px" viewBox="0 0 40 40"><path d="M20 0Q21 19 37 20Q21 21 20 40Q19 21 3 20Q19 19 20 0"/></svg>`).join('')
   +'<div class="dr-pedestal"></div>';
  host.before(room);
  const controls=document.createElement('div');controls.id='dressing-controls';
  controls.innerHTML=`<div class="dr-notice" role="status" hidden></div><p class="dr-hint">${icon('drag')}Sleep om te draaien</p>
   <div class="dr-actions"><button type="button" data-do="spin" aria-label="Draai rond">${icon('spin')}<span>Draai rond</span></button><button type="button" data-do="pose" aria-label="Poseer">${icon('pose')}<span>Poseer</span></button><button type="button" data-do="zoom" class="dr-round"></button></div>`;
  host.after(controls);return {room,controls};
 }
 function pedestalModel(scene){
  const stand=group(scene),contact=group(scene);
  profile(stand,mat('#fff5ee'),[[.001,0],[.001,1.14],[0,1.16],[-.038,1.188],[-.15,1.186],[-.18,1.14]],96);
  profile(stand,mat('#ffca68',.29,.21),[[-.038,1.188],[-.045,1.192],[-.072,1.192],[-.078,1.187]],96);
  profile(stand,mat('#ffafcd'),[[-.081,1.187],[-.13,1.19],[-.162,1.184],[-.185,1.133]],96);
  const el=document.createElement('canvas');el.width=el.height=128;const g=el.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#69275f');r.addColorStop(.52,'#69275f66');r.addColorStop(1,'#69275f00');g.fillStyle=r;g.fillRect(0,0,128,128);
  const shade=(parent,x,y,z,w,d,a)=>{const o=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,opacity:a,depthWrite:false}),x,y,z);o.rotation.x=-PI/2;};
  shade(stand,0,-.2,0,3.54,3.41,.4);shade(contact,.04,.008,0,1.74,1.44,.32);for(const s of sides)shade(contact,s*.183,.013,.082,.66,.85,.58);
  return {stand,contact};
 }

 /* ---------- one fitting room ---------- */
 function create(host){
  const {room,controls}=furnish(host),$=s=>controls.querySelector(s),mirror=room.querySelector('.dr-mirror'),decor=room.querySelector('.dr-decor'),bulbs=room.querySelector('.dr-bulbs');
  const v={host,profile:null,items:{},lost:false,failed:false,dead:false};
  let renderer=null,doll=null,scene,camera,stage3,standing,ratio=1,W=0,H=0,rect=null,fit=null,frame=0,last=0,drawn=0,dirty=true;
  let angle=-.12,previous=angle,velocity=0,drag=null,spin=null,closeUp=false,zoom=0,decorKey='',decorReady=false,decorTry=0,slow=0,posedUntil=0,error='';

  function start3d(){
   if(renderer||v.failed)return !!renderer;
   try{
    renderer=Render3D.open({alpha:true});ratio=Math.min(devicePixelRatio||1,2);
    scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);scene.add(new T.HemisphereLight('#fff8fa','#ffe3e8',1.44));
    for(const [color,power,x,y,z] of [['#fff1da',1.79,-4,5,6],['#fff2eb',2.43,2,4,-4],['#dfedff',.65,4,0,3],['#ffe9e8',.44,0,-2,4]]){const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);}
    stage3=K.record(()=>{standing=pedestalModel(scene);});doll=DressingDoll.create();scene.add(doll.root);const c=renderer.domElement;
    c.dataset.preview='3d';c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','Je ster in 3D. Sleep of gebruik de pijltjestoetsen om te draaien.');
    c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);for(const n of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,up);c.addEventListener('keydown',key);
    c.addEventListener('webglcontextlost',()=>{if(v.dead)return;v.lost=true;show();});c.addEventListener('webglcontextrestored',()=>{if(v.dead)return;v.lost=false;show();});
    return true;
   }catch(e){console.warn('3D-paskamer',e);v.failed=true;error=String(e.message||e);stop3d();return false;}
  }
  function stop3d(){
   doll?.dispose();doll=null;K.release(stage3);stage3=null;if(renderer)Render3D.sluit(renderer);renderer=null;
  }

  /* ---------- turning ---------- */
  function down(e){if(e.button)return;renderer.domElement.setPointerCapture(e.pointerId);spin=null;velocity=0;drag={id:e.pointerId,x:e.clientX,time:e.timeStamp};}
  function move(e){if(e.pointerId!==drag?.id)return;const dx=(e.clientX-drag.x)*6/Math.max(260,Math.min(W,H));velocity=Math.max(-7,Math.min(7,dx/Math.max(.013,(e.timeStamp-drag.time)/1000)));angle+=dx;drag.x=e.clientX;drag.time=e.timeStamp;dirty=true;if(Math.abs(dx)>.01)controls.classList.add('dr-turned');}
  function up(e){if(drag?.id===e.pointerId){if(reduced.matches||e.timeStamp-drag.time>90)velocity=0;drag=null;}}
  function key(e){if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();spin=null;velocity=0;angle=e.key==='Home'?0:angle+(e.key==='ArrowRight'?.2:-.2);dirty=true;}
  controls.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.do==='again'){v.failed=false;show();}
   if(!renderer||v.lost)return;
   if(b.dataset.do==='zoom'){closeUp=!closeUp;labels();layout();}
   if(b.dataset.do==='spin'){if(reduced.matches)angle+=PI/2;else spin={start:performance.now(),from:angle};velocity=0;dirty=true;}
   if(b.dataset.do==='pose'){const now=performance.now();doll.play(now);posedUntil=now+2750;spin=null;velocity=0;angle=0;dirty=true;}
  });

  /* ---------- layout: the star, mirror and buttons share one free rectangle ---------- */
  function layout(){
   W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;
   const o=host.getBoundingClientRect(),panel=document.querySelector('#wardrobe-panel'),dock=document.querySelector('#wardrobe-dock');
   let left=12,right=W-12,top=62,bottom=(dock?.getClientRects().length?dock.getBoundingClientRect().top-o.top:H)-10;
   const beside=dock?.getClientRects().length?dock.getBoundingClientRect().right-o.left+12:W;
   // On a phone held sideways the free side next to the buttons gives a much larger star.
   if(!panel?.getClientRects().length&&W>H&&H<520&&W-beside>290){left=beside;bottom=H-8;}
   if(panel?.getClientRects().length){const b=panel.getBoundingClientRect();if(W>H||W>760)right=b.left-o.left-14;else bottom=b.top-o.top-8;}
   const column=bottom-top<330||W>H&&H<520;
   controls.classList.toggle('dr-column',column);const a=$('.dr-actions').style;
   if(column){a.left=left+'px';a.top=top+'px';a.width='';left+=54;}else{a.left=left+'px';a.width=right-left+'px';a.top=bottom-48+'px';bottom-=58;}
   for(const n of ['.dr-hint','.dr-notice']){const x=$(n).style;x.left=(left+right)/2+'px';x.maxWidth=right-left+'px';x.top=(n==='.dr-hint'?bottom-20:top)+'px';}
   $('.dr-hint').hidden=column||!active()||closeUp;if(!column&&!closeUp)bottom-=18;
   rect={left,right,top,bottom};
   const size=doll?.debug().ready?doll.bounds():{top:3.32,side:1.2},high=Math.max(3.32,size.top)+.1,wide=2*Math.min(1.36,Math.max(1.24,size.side))+.06;
   const unit=Math.max((high+.34)/Math.max(90,bottom-top),wide/Math.max(90,right-left)),x=(left+right)/2,floor=(top+bottom+(high-.34)*Math.cos(TILT)/unit)/2;
   // unit = world size of one pixel; floor = screen height of the feet.
   fit={unit,x,floor,high};
   const mw=Math.min(3.02/unit,right-left-46),mt=Math.max(top+4,floor-3.76/unit),mb=floor-.05/unit;
   Object.assign(mirror.style,{left:x-mw/2+'px',top:mt+'px',width:mw+'px',height:mb-mt+'px'});mirror.style.setProperty('--f',clamp((mw-90)/260)*.6+.4);
   room.style.setProperty('--floor',floor-.55/unit+'px');Object.assign(room.querySelector('.dr-pedestal').style,{left:x-1.19/unit+'px',width:2.38/unit+'px',top:floor-.1/unit+'px',height:.38/unit+'px'});
   light(mw,mb-mt);paintDecor();dirty=true;
  }
  const TILT=Math.atan(1.04/12);
  function light(w,h){
   const f=.4+.6*clamp((w-90)/260),r=w/2+17*f,L=Math.max(0,h-w/2),D=2*L+PI*r,n=Math.max(7,Math.round(D/Math.max(30,h*.108))),key=[w|0,h|0].join();if(bulbs.dataset.key===key)return;bulbs.dataset.key=key;bulbs.replaceChildren();
   for(let i=0;i<n;i++){const t=(i+.5)*D/n,a=Math.max(0,Math.min(PI,(t-L)/r)),b=document.createElement('span');b.style.left=w/2-r*Math.cos(a)+'px';b.style.top=w/2-r*Math.sin(a)+Math.max(0,L-t,t-D+L)+'px';bulbs.append(b);}
  }
  function paintDecor(){
   const id=v.profile?.outfit?.bg||'kamer',d=Math.min(devicePixelRatio||1,2),w=mirror.clientWidth,h=mirror.clientHeight,key=[id,w,h,d].join();if(!w||!h||key===decorKey&&decorReady)return;
   decorKey=key;decor.width=Math.round(w*d);decor.height=Math.round(h*d);const g=decor.getContext('2d'),k=Math.max(w/480,h/720)*d;
   g.setTransform(k,0,0,k,(decor.width-480*k)/2,(decor.height-720*k)*.7);decorReady=Backgrounds.draw(g,id,480,720);mirror.dataset.decor=id;
  }

  /* ---------- showing the star ---------- */
  const active=()=>!!renderer&&!v.lost;
  function labels(){
   const z=$('[data-do=zoom]');z.innerHTML=icon(closeUp?'out':'zoom');z.title=closeUp?'Uitzoomen':'Inzoomen';z.setAttribute('aria-label',z.title);z.setAttribute('aria-pressed',closeUp);
   $('.dr-actions').hidden=!active();Render3D.bericht($('.dr-notice'),v);
  }
  const closeUnit=()=>Math.min(fit.unit,Math.max(1.62/(rect.bottom-rect.top),1.5/(rect.right-rect.left)));
  const floorAt=z=>mix(fit.floor,(rect.top+rect.bottom)/2+2.42/closeUnit(),z);
  function show(){
   if(!v.profile||v.dead)return;start3d();if(renderer)doll.update(v.profile,v.items);else{spin=drag=null;velocity=0;}
   if(renderer&&renderer.domElement.parentElement!==host)host.replaceChildren(renderer.domElement);
   // Without the star an empty pedestal keeps the room complete.
   room.classList.toggle('dr-flat',!active());labels();layout();dirty=true;render(performance.now(),0);
  }

  /* ---------- drawing ---------- */
  function aim(){
   const u=mix(fit.unit,closeUnit(),zoom),w=W*u,h=H*u,feet=floorAt(zoom),cy=(feet-H/2)*u/Math.cos(TILT);
   camera.left=(W/2-fit.x)*u-w/2;camera.right=camera.left+w;camera.top=h/2;camera.bottom=-h/2;camera.position.set(0,cy+1.04,12);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();
  }
  function render(t,dt){
   if(!renderer||v.lost||!fit||!W||!H||renderer.getContext().isContextLost())return;const c=renderer.domElement,pw=Math.round(W*ratio),ph=Math.round(H*ratio);if(c.width!==pw||c.height!==ph)renderer.setSize(pw,ph,false);
   {const speed=(angle-previous)/Math.max(.007,dt||1);previous=angle;doll.animate(t,dt,speed,reduced.matches&&t>posedUntil);doll.root.rotation.y=standing.contact.rotation.y=angle;}
   aim();renderer.render(scene,camera);dirty=false;
  }
  function tick(t){
   frame=requestAnimationFrame(tick);if(document.hidden||!host.isConnected||!host.getClientRects().length||document.querySelector('#overlay:not([hidden])')){last=t;return;}
   const raw=(t-last)*.001,dt=Math.min(.05,raw),target=closeUp?1:0,posing=t<posedUntil;
   if(!decorReady&&t>decorTry){decorTry=t+180;paintDecor();}
   if(zoom!==target){zoom=reduced.matches||Math.abs(zoom-target)<.004?target:mix(zoom,target,1-Math.exp(-13*dt));dirty=true;}
   if(spin){const f=clamp((t-spin.start)/2100);angle=mix(spin.from,TAU*(Math.round(spin.from/TAU)+1),.5-.5*Math.cos(PI*f));if(f===1)spin=null;dirty=true;}
   else if(!drag&&velocity){angle+=velocity*dt;velocity*=Math.exp(-10*dt);if(Math.abs(velocity)<.01)velocity=0;dirty=true;}
   const lively=active()&&!reduced.matches;if(!dirty&&!posing&&!lively){last=t;return;}
   // Resting star: 30 frames per second is plenty and saves the battery.
   if(!dirty&&!posing&&!drag&&t-drawn<31)return;
   last=t;drawn=t;render(t,dt);
   if(spin||drag||posing){slow=raw>.034?slow+1:Math.max(0,slow-1);if(slow>24&&ratio>1){ratio=Math.max(1,ratio*.75);slow=0;}}
  }
  const observer=new ResizeObserver(layout);observer.observe(host);
  v.mount=(p,items)=>{v.profile=p;v.items=items;show();cancelAnimationFrame(frame);last=performance.now();frame=requestAnimationFrame(tick);};
  v.layout=layout;
  // The phone threw the picture away: begin again with a fresh one, in the same outfit.
  v.restart=()=>{if(!renderer||!v.lost&&!renderer.getContext().isContextLost())return;stop3d();v.lost=false;show();};
  /* Portrait photo: chosen look on the chosen backdrop, exactly as the star stands now. */
  v.snapshot=(profile,bg)=>{
   if(!active()||renderer.getContext().isContextLost())return null;
   const w=720,h=1080,out=document.createElement('canvas');out.width=w;out.height=h;const g=out.getContext('2d');g.save();g.scale(1.5,1.5);Backgrounds.draw(g,bg,480,720);g.restore();
   doll.update(profile,v.items);const b=doll.bounds(),unit=Math.max((Math.max(3.25,b.top)+.62)/h,2*b.side/w*1.04,.0042),cy=(h-70-h/2)*unit;
   standing.stand.visible=false;renderer.setSize(w,h,false);camera.left=-w*unit/2;camera.right=w*unit/2;camera.top=h*unit/2;camera.bottom=-h*unit/2;camera.position.set(0,cy+1.04,12);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();
   try{renderer.render(scene,camera);g.drawImage(renderer.domElement,0,0);}finally{standing.stand.visible=true;dirty=true;render(performance.now(),0);}
   return out;
  };
  v.destroy=()=>{v.dead=true;cancelAnimationFrame(frame);observer.disconnect();stop3d();host.replaceChildren();room.remove();controls.remove();};
  v.debug=()=>({id:'stage',mode:v.failed?'geen':'3d',angle,zoom,closeUp,bounds:fit&&{x:rect.left,y:rect.top,width:rect.right-rect.left,height:rect.bottom-rect.top},fit,decor:{id:mirror.dataset.decor,ready:decorReady},lost:v.lost,failed:v.failed,error,ratio,avatar:doll?.debug()||{ready:false},memory:renderer?{...renderer.info.memory,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}:null});
  return v;
 }

 function mount(host,profile,{items={}}={}){if(view&&(view.host!==host||view.dead)){view.destroy();view=null;}view=view||create(host);view.mount(profile,items);return view;}
 // Leaving the room frees the 3D context, geometry, textures and listeners.
 function dispose(){view?.destroy();view=null;}
 return {mount,dispose,restart:()=>view?.restart(),layout:()=>view?.layout(),snapshot:(profile,bg)=>view?.snapshot(profile,bg)||null,debug:()=>view?[view.debug()]:[]};
})();
