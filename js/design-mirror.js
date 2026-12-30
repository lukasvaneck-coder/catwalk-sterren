/* The mirror in the design screens: decides where the 3D star stands and which unsaved design she wears.
   design-doll.js draws her; the wardrobe has its own fitting room (dressing-room.js). */
const DesignMirror=(()=>{
 const views=new Map();
 function mount(host,profile,{items={},head=false,beside=null,focus='',close=false}={}){
  let v=views.get(host.id);if(v&&v.host!==host){v.dispose();v=null;}
  if(v){if(v.solid.controls.parentElement!==host)host.replaceChildren(v.solid.controls);v.profile=profile;v.items=items;v.beside=beside;v.solid.setFocus(focus,head||close);v.start();v.layout();return v;}
  v={host,profile,items,beside,frame:0,ready:false,bounds:null};views.set(host.id,v);host.classList.add('design-mirror');
  v.solid=DesignDoll.attach(host,{changed:()=>{v.solid.labels();draw();}});host.replaceChildren(v.solid.controls);v.solid.setFocus(focus,head||close);
  // A new player gets an ordinary card in the page instead of a full-screen mirror.
  const card=()=>host.id==='create-preview'&&!host.closest('.salon-editor');
  // The free part of the screen; the round buttons keep a strip of 54 pixels.
  const area=()=>{const w=host.clientWidth,h=host.clientHeight,strip=54;if(card())return {w,h,left:12+strip,right:w-12-strip,top:16,bottom:h-10};const r=host.getBoundingClientRect(),salon=host.id==='create-preview',hair=host.id==='hair-3d';const panel=document.querySelector(hair?'.hair-studio .salon-tray':salon?'#screen-create .options':'#design-workspace'),dock=document.querySelector(hair?'.hair-studio .salon-dock':salon?'#screen-create .salon-dock':'.design-dock');let left=12+strip,right=w-12,top=64,bottom=dock?dock.getBoundingClientRect().top-r.top-10:h-12;
   if(panel&&!panel.hidden&&(!salon||panel.classList.contains('salon-tray-open'))){const b=panel.getBoundingClientRect();if(w>h||w>760)right=b.left-r.left-12;else bottom=b.top-r.top-10;}
   // Een tas staat groot naast het poppetje; de ontwerper verdeelt de vrije ruimte.
   const free={w,h,left,right,top,bottom};return v.beside?v.beside(free):free;};
  let away=0;
  function draw(t=performance.now()){
   // Behind another dialog or on a hidden screen the star rests; after a second its memory is freed.
   if(!host.getClientRects().length||[...document.querySelectorAll('dialog[open]')].some(d=>!d.contains(host))){if(!away)away=t;else if(t-away>1000)v.solid.stop();return;}
   away=0;if(!Avatar.isReady()||!host.clientWidth||!host.clientHeight)return;
   const s=v.solid,p=typeof v.profile==='function'?v.profile():v.profile,box=area();if(!s.controls.isConnected)host.append(s.controls);s.place(box);
   if(!s.active()){v.ready=false;return;}
   if(s.canvas.parentElement!==host){host.prepend(s.canvas);s.labels();}
   s.dress(p,v.items,t);const seen=s.frame(box,t);if(seen){v.bounds=seen;v.ready=true;}
  }
  const loop=()=>{v.frame=requestAnimationFrame(loop);if(!document.hidden)draw(performance.now());};v.start=()=>{cancelAnimationFrame(v.frame);v.frame=requestAnimationFrame(loop);};v.layout=()=>draw();v.dispose=()=>{cancelAnimationFrame(v.frame);v.solid.stop();v.solid.controls.remove();v.observer.disconnect();views.delete(host.id);};v.observer=new ResizeObserver(v.layout);v.observer.observe(host);v.start();v.layout();return v;
 }
 function pause(){for(const v of views.values()){cancelAnimationFrame(v.frame);v.solid.stop();}}
 function dispose(){for(const v of [...views.values()])v.dispose();}
 return {mount,pause,dispose,restart:()=>{for(const v of views.values())v.solid.restart();},release:id=>views.get(id)?.dispose(),layout:id=>views.get(id)?.layout(),debug:()=>[...views].map(([id,v])=>{const solid=v.solid.debug();return {id,mode:solid.failed?'geen':'3d',bounds:v.bounds,avatar:{ready:v.ready},solid};})};
})();
