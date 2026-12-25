/* The original illustration is the design source; the world reads the same look/outfit data. */
const DesignMirror=(()=>{
 const views=new Map();
 function mount(host,profile,{items={},head=false,area:custom=null,beside=null,focus='',close=false}={}){
  let v=views.get(host.id);if(v&&v.host!==host){v.dispose();v=null;}if(v){if((v.solid?v.solid.controls:v.canvas).parentElement!==host)host.replaceChildren(v.canvas,...(v.solid?[v.solid.controls]:[]));v.profile=profile;v.items=items;v.head=head;v.custom=custom;v.beside=beside;v.solid?.setFocus(focus,head||close);v.signature='';v.start();v.layout();return v;}
  const canvas=document.createElement('canvas');canvas.dataset.preview='2d';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',head?'Je kapsel in de oorspronkelijke tekenstijl':'Je poppetje in de oorspronkelijke tekenstijl');host.replaceChildren(canvas);host.classList.add('design-mirror');
  v={host,canvas,profile,items,head,custom,beside,signature:'',frame:0,ready:false,bounds:null};views.set(host.id,v);
  // The wardrobe has its own fitting room; every other design screen shows the star in 3D here.
  if(host.id!=='stage'){v.solid=DesignDoll.attach(host,{changed:()=>{v.signature='';v.solid.labels();draw();}});host.append(v.solid.controls);v.solid.setFocus(focus,head||close);}
  // A new player gets an ordinary card in the page instead of a full-screen mirror.
  const card=()=>host.id==='create-preview'&&!host.closest('.salon-editor');
  const area=(strip=0)=>{if(v.custom)return v.custom();const w=host.clientWidth,h=host.clientHeight;if(card())return {w,h,left:12+strip,right:w-12-strip,top:strip?60:64,bottom:h-10};const r=host.getBoundingClientRect(),salon=host.id==='create-preview',hair=host.id==='hair-3d',wardrobe=host.id==='stage';const panel=document.querySelector(hair?'.hair-studio .salon-tray':wardrobe?'#wardrobe-panel':salon?'#screen-create .options':'#design-workspace'),dock=document.querySelector(hair?'.hair-studio .salon-dock':wardrobe?'#wardrobe-dock':salon?'#screen-create .salon-dock':'.design-dock');let left=12+strip,right=w-12,top=64,bottom=dock?dock.getBoundingClientRect().top-r.top-10:h-12;
   if(panel&&!panel.hidden&&(!salon||panel.classList.contains('salon-tray-open'))){const b=panel.getBoundingClientRect();if(w>h||w>760)right=b.left-r.left-12;else bottom=b.top-r.top-10;}
   // Een tas staat groot naast het poppetje; de ontwerper verdeelt de vrije ruimte.
   const free={w,h,left,right,top,bottom};return v.beside?v.beside(free):free;};
  const HEADER={'design-model':['#design-back','#design-save'],'hair-3d':['.hair-studio [data-close]','.hair-studio [data-apply]'],'create-preview':['#create-cancel','#create-done']}[host.id]||[];
  function solid(t){
   const s=v.solid;if(!s)return false;const p=typeof v.profile==='function'?v.profile():v.profile;s.check(p,v.items);const on=s.active(),mode=on?'3d':'2d';
   if(host.dataset.view!==mode||!s.controls.isConnected){host.dataset.view=mode;host.parentElement.dataset.view=mode;host.replaceChildren(...(on?[s.canvas]:[canvas]),s.controls);v.signature='';s.labels();}
   else if(on&&s.canvas.parentElement!==host)host.prepend(s.canvas);
   const box=area(on?54:0);s.place(box,card()?[]:HEADER);if(!on)return false;
   if(!s.dress(p,v.items,t)&&!s.debug().avatar.ready)return true;const seen=s.frame(box,t);if(seen){v.bounds=seen;v.ready=true;}return true;
  }
  let away=0;
  function draw(t=performance.now()){
   // Behind another dialog or on a hidden screen the 3D star rests; after a second its memory is freed.
   if(v.solid){if(!host.getClientRects().length||[...document.querySelectorAll('dialog[open]')].some(d=>!d.contains(host))){if(!away)away=t;else if(t-away>1000)v.solid.stop();return;}away=0;if(!Avatar.isReady()||!host.clientWidth||!host.clientHeight)return;if(solid(t))return;}
   if(!Avatar.isReady()||!host.getClientRects().length)return;
   const p=typeof v.profile==='function'?v.profile():v.profile,{w,h,left,right,top,bottom,standing=false}=area();if(!w||!h)return;
   const signature=JSON.stringify([p.look,p.outfit,v.items,w,h,left,right,top,bottom]);if(signature===v.signature)return;v.signature=signature;
   const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
   if(host.id==='stage'&&p.outfit.bg&&!standing)Backgrounds.draw(g,p.outfit.bg,w,h);
   const source=Avatar.compose(p.look,p.outfit,{items:v.items}),pixels=source.getContext('2d').getImageData(0,0,source.width,source.height);let x0=source.width,y0=source.height,x1=0,y1=0;const limit=v.head?Math.min(source.height,Avatar.TOP+250):source.height;
   for(let y=0;y<limit;y++)for(let x=0;x<source.width;x++)if(pixels.data[(y*source.width+x)*4+3]>16){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
   if(x1<=x0||y1<=y0)return;const sw=x1-x0+9,sh=y1-y0+9,scale=Math.min(Math.max(50,right-left)/sw,Math.max(50,bottom-top)/sh),dw=sw*scale,dh=sh*scale,dx=(left+right-dw)/2,dy=standing?bottom-dh:(top+bottom-dh)/2;
   g.drawImage(source,x0-4,y0-4,sw,sh,dx,dy,dw,dh);v.bounds={x:dx,y:dy,width:dw,height:dh};v.ready=true;canvas.dataset.ok='true';
  }
  const loop=()=>{v.frame=requestAnimationFrame(loop);if(!document.hidden)draw(performance.now());};v.start=()=>{cancelAnimationFrame(v.frame);v.frame=requestAnimationFrame(loop);};v.layout=()=>{v.signature='';draw();};v.dispose=()=>{cancelAnimationFrame(v.frame);v.solid?.stop();v.solid?.controls.remove();v.observer.disconnect();views.delete(host.id);};v.observer=new ResizeObserver(v.layout);v.observer.observe(host);v.start();v.layout();return v;
 }
 function pause(){for(const v of views.values()){cancelAnimationFrame(v.frame);v.solid?.stop();}}
 function dispose(){for(const v of [...views.values()])v.dispose();}
 return {mount,pause,dispose,release:id=>views.get(id)?.dispose(),layout:id=>views.get(id)?.layout(),debug:()=>[...views].map(([id,v])=>({id,mode:v.host.dataset.view||'2d',bounds:v.bounds,avatar:{ready:v.ready},solid:v.solid?.debug()}))};
})();
