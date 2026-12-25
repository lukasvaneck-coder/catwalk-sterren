/* The 3D star inside the design screens: the same doll as in the fitting room, wearing the
   unsaved design. DesignMirror decides which profile to show and keeps the 2D drawing as fallback. */
const DesignDoll=(()=>{
 const K=DressingKit,{T,PI,TAU,mix,clamp,mesh}=K,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Which part of the star to show up close: [lowest, highest (null = top of the hat), half width].
 const CLOSE={head:[1.5,null,.95],hat:[1.7,null,.9],ears:[1.75,null,.85],neck:[.6,2.5,.85],top:[1,2.1,.8],dress:[.35,2.1,.95],coat:[.35,2.15,.95],apron:[.45,2.05,.85],bottom:[-.05,1.6,.75],waist:[.75,1.7,.65],shoes:[-.08,.75,.62]};
 let wanted='3d';
 const svg=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
 const ICON={spin:svg('M6 9C-2 11 -1 18 12 18C26 18 26 9 16 9H11M15 5L11 9L15 13'),in:svg('M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22M7 10H13M10 7V13'),out:svg('M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22M7 10H13')};

 function attach(host,{changed}){
  const controls=document.createElement('div');controls.className='design-view';
  controls.innerHTML=`<div class="dv-switch" role="group" aria-label="Weergave"><button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button></div><div class="dv-actions"><button type="button" data-do="spin" aria-label="Draai rond" title="Draai rond">${ICON.spin}</button><button type="button" data-do="zoom"></button></div><div class="dv-notice" role="status" hidden></div>`;
  const $=s=>controls.querySelector(s);
  let renderer=null,scene,camera,doll,shade,bag=null,bagKey='',ratio=1,failed=false,lost=false,missing=[],key='',box=null,W=0,H=0,updated=0,drawn=0,last=0,dirty=true;
  let angle=-.12,previous=angle,base=0,goal=null,velocity=0,drag=null,spin=null,closeUp=null,zoom=0,focus='',bounds=null;
  const blocked=()=>failed?'3D werkt niet in deze browser. Je ziet je ontwerp in 2D.':lost?'3D is even gestopt. Je ziet je ontwerp in 2D.':missing.length?'Dit kledingstuk is er alleen in 2D.':'';
  const active=()=>wanted==='3d'&&!blocked()&&start();

  function start(){
   if(renderer)return true;if(failed)return false;
   try{
    renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.outputColorSpace=T.SRGBColorSpace;ratio=Math.min(devicePixelRatio||1,2);
    scene=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);scene.add(new T.HemisphereLight('#fff8fa','#ffe3e8',1.44));
    for(const [color,power,x,y,z] of [['#fff1da',1.79,-4,5,6],['#fff2eb',2.43,2,4,-4],['#dfedff',.65,4,0,3],['#ffe9e8',.44,0,-2,4]]){const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);}
    shade=K.record(()=>{
     const el=document.createElement('canvas');el.width=el.height=128;const g=el.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#69404f');r.addColorStop(.5,'#69404f66');r.addColorStop(1,'#69404f00');g.fillStyle=r;g.fillRect(0,0,128,128);
     mesh(scene,new T.PlaneGeometry(1.9,1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,opacity:.4,depthWrite:false}),0,-.01,0).rotation.x=-PI/2;});
    doll=DressingDoll.create();scene.add(doll.root);const c=renderer.domElement;c.dataset.preview='3d';c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','Je ontwerp in 3D. Veeg of gebruik de pijltjestoetsen om te draaien.');
    c.addEventListener('pointerdown',e=>{if(e.button)return;c.setPointerCapture(e.pointerId);spin=goal=null;velocity=0;drag={id:e.pointerId,x:e.clientX,time:e.timeStamp};});
    c.addEventListener('pointermove',e=>{if(e.pointerId!==drag?.id)return;const dx=(e.clientX-drag.x)*6/Math.max(260,Math.min(W,H));velocity=Math.max(-7,Math.min(7,dx/Math.max(.013,(e.timeStamp-drag.time)/1000)));angle+=dx;drag.x=e.clientX;drag.time=e.timeStamp;dirty=true;});
    for(const n of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(n,e=>{if(drag?.id===e.pointerId){if(reduced.matches||e.timeStamp-drag.time>90)velocity=0;drag=null;}});
    c.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();spin=goal=null;velocity=0;angle=e.key==='Home'?base:angle+(e.key==='ArrowRight'?.2:-.2);dirty=true;});
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(renderer?.domElement!==c)return;lost=true;changed();});c.addEventListener('webglcontextrestored',()=>{if(renderer?.domElement!==c)return;lost=false;changed();});
    key=bagKey='';dirty=true;return true;
   }catch(e){console.warn('3D-ontwerp',e);failed=true;stop();return false;}
  }
  // Leaving the screen frees the 3D context, geometry and textures.
  function stop(){
   if(!renderer)return;const old=renderer;renderer=null;doll?.dispose();doll=null;K.release(bag?.part);bag=null;K.release(shade);shade=null;key=bagKey='';drag=spin=null;velocity=0;old.domElement.remove();
   old.renderLists.dispose();old.dispose();try{old.forceContextLoss();}catch(e){/* already gone */}
  }
  controls.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.dataset.view){wanted=b.dataset.view;changed();}
   if(b.dataset.do==='zoom'){closeUp=!closeUp;labels();}
   if(b.dataset.do==='spin'){goal=null;velocity=0;if(reduced.matches)angle+=PI/2;else spin={start:performance.now(),from:angle};}
   dirty=true;
  });
  function labels(){
   const on=active(),why=blocked(),z=$('[data-do=zoom]');for(const b of controls.querySelectorAll('[data-view]')){b.setAttribute('aria-pressed',String(b.dataset.view===(on?'3d':'2d')));if(b.dataset.view==='3d'){b.disabled=!!why;b.title=why;}}
   $('.dv-actions').hidden=!on;z.hidden=!CLOSE[focus];z.innerHTML=closeUp?ICON.out:ICON.in;z.title=closeUp?'Uitzoomen':'Inzoomen';z.setAttribute('aria-label',z.title);z.setAttribute('aria-pressed',String(!!closeUp));
   const note=$('.dv-notice');note.textContent=why;note.hidden=!why;
  }
  /* The switch sits between the two header buttons, the round buttons in a strip beside the star. */
  function place(area,header){
   W=area.w;H=area.h;const o=host.getBoundingClientRect(),[a,b]=header.map(s=>s&&document.querySelector(s)?.getBoundingClientRect()),from=(a?.width?a.right-o.left:0)+6,to=(b?.width?b.left-o.left:W)-6;
   const s=$('.dv-switch').style,mid=clamp((W/2-52-from)/Math.max(1,to-from-104))*Math.max(0,to-from-104)+from;s.left=mid+'px';s.top=(a?.height?a.top-o.top+(a.height-44)/2:8)+'px';
   const n=$('.dv-actions').style;n.left=Math.max(8,area.left-54)+'px';n.top=area.top+'px';const q=$('.dv-notice').style;q.top=area.top+'px';q.left=area.left+'px';q.width=area.right-area.left+'px';
  }
  // Small knitted things start close up; the next garment then shows the whole star again.
  let started=false;
  function setFocus(name,start){if(name===focus&&!!start===started)return;const first=!focus;focus=name;closeUp=first||start||started?!!start:closeUp&&!!CLOSE[name];started=!!start;if(first)zoom=closeUp?1:0;labels();}
  function dress(p,items,t){
   const next=JSON.stringify([p.look,p.outfit,items]);if(next===key)return true;if(key&&t-updated<90)return false;key=next;updated=t;
   missing=DressingDoll.missing(p.outfit,items);if(missing.length){changed();return false;}
   doll.update(p,items);bounds=doll.bounds();dirty=true;
   const it=Object.values(items).find(i=>i.bag),turn=it&&BagArt.carry(it)==='back'?PI-.55:0;
   if(turn!==base){base=turn;spin=null;velocity=0;goal=turn-.12+TAU*Math.round((angle-turn)/TAU);if(reduced.matches){angle=goal;goal=null;}}
   const k=it?JSON.stringify(it):'';
   if(k!==bagKey){bagKey=k;K.release(bag?.part);bag=null;if(it){const root=new T.Group();root.name='loose-bag';scene.add(root);const part=K.record(s=>BagModel.build({body:root},s,it,true));root.updateMatrixWorld(true);bag={root,part,box:new T.Box3().setFromObject(root)};part.objects.push(root);}}
   return true;
  }
  /* Returns the star's rectangle on screen. */
  function render(area,t,dt){
   const c=renderer.domElement,pw=Math.round(W*ratio),ph=Math.round(H*ratio);if(c.width!==pw||c.height!==ph)renderer.setSize(pw,ph,false);
   const speed=(angle-previous)/Math.max(.007,dt||1);previous=angle;doll.animate(t,dt,speed,reduced.matches);doll.root.rotation.y=angle;
   const top=Math.max(3.2,bounds.top)+.08,near=CLOSE[focus]||[-.12,null,1.2],z=zoom*zoom*(3-2*zoom),y0=mix(-.12,near[0],z),y1=mix(top,near[1]??top,z),side=mix(Math.min(1.36,Math.max(.95,bounds.side)),near[2],z);
   const l=area.left,r=area.right,h=Math.max(60,area.bottom-area.top),w=Math.max(60,r-l),u=Math.max((y1-y0)/h,2*side/w),x=(l+r)/2,y=(area.top+area.bottom)/2,yc=(y0+y1)/2,cy=yc+(y-H/2)*u;
   camera.left=-x*u;camera.right=(W-x)*u;camera.top=H*u/2;camera.bottom=-H*u/2;camera.position.set(0,cy+1.04,12);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();
   if(bag){
    const spot=area.bag,b=bag.box,size=Math.max(b.max.x-b.min.x,b.max.y-b.min.y),k=spot?spot.size*u*.86/size:1,g=bag.root;g.visible=!!spot;
    if(spot){g.scale.setScalar(k);g.rotation.y=angle-base-.2;g.position.set((spot.left+spot.size/2-x)*u,yc-(spot.top+spot.size/2-y)*u-(b.max.y+b.min.y)/2*k,0);for(const tick of bag.part.ticks)tick(reduced.matches?0:t,Math.max(-.6,Math.min(.6,speed*.1)),0);}
   }
   renderer.render(scene,camera);c.dataset.ok='true';dirty=false;
   return {x:x-side/u,y:y-h/2,width:2*side/u,height:h};
  }
  function frame(area,t){
   const raw=Math.max(0,(t-last)*.001),dt=Math.min(.05,raw),target=closeUp?1:0;last=t;const place=JSON.stringify(area);if(place!==box){box=place;dirty=true;}
   if(zoom!==target){zoom=reduced.matches||Math.abs(zoom-target)<.004?target:mix(zoom,target,1-Math.exp(-13*dt));dirty=true;}
   if(spin){const f=clamp((t-spin.start)/2100);angle=spin.from+TAU*(.5-.5*Math.cos(PI*f));if(f===1){spin=null;angle-=TAU;previous-=TAU;}dirty=true;}
   else if(goal!==null){angle=mix(angle,goal,1-Math.exp(-6*dt));if(Math.abs(angle-goal)<.01)goal=null;dirty=true;}
   else if(!drag&&velocity){angle+=velocity*dt;velocity*=Math.exp(-10*dt);if(Math.abs(velocity)<.01)velocity=0;dirty=true;}
   // A resting star needs no more than 30 frames per second.
   if(!dirty&&(reduced.matches||t-drawn<31)||lost||renderer.getContext().isContextLost())return null;
   const step=Math.min(.05,(t-drawn)*.001);drawn=t;return render(area,t,step);
  }
  return {controls,active,labels,place,setFocus,dress,frame,stop,get canvas(){return renderer?.domElement;},check(p,items){missing=DressingDoll.missing(p.outfit,items);},
   debug:()=>({wanted,running:!!renderer,lost,failed,angle,base,closeUp:!!closeUp,zoom,bag:!!bag,missing:missing.map(i=>i.id),avatar:doll?.debug()||{ready:false},memory:renderer?{...renderer.info.memory}:null})};
 }
 return {attach};
})();
