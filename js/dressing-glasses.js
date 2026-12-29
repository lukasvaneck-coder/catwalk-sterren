/* Home-made (sun)glasses in 3D. The outlines, the lens and the print come from GlassesArt, so
   the drawing and the model always match. Everything is laid over one gently curved visor. */
const DressingGlasses=(()=>{
 const K=DressingKit,A=GlassesArt,{T,sin,cos,PI,TAU,V,sides,tint,mat,group,mesh,oval,surface,cord,strand,plate,star,heart,flower,bow,seg}=K;
 const R=.172,Y=-.075,wrap=x=>.642-.9*x*x;
 const texture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 const power=(v,p)=>Math.sign(v)*Math.abs(v)**p;

 function build(r,s,h,it){
  const b=it.bril,sp=A.spec(it),walking=seg(100)<100,q=walking?56:120,root=group(h,0,Y,0);root.name='bril';
  // Flat over the whole pair, exactly like the drawing.
  const flat=o=>{const p=o.geometry.attributes.position,uv=o.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)/R+sp.W)/(2*sp.W),(p.getY(i)/R+sp.H)/(2*sp.H));return o;};
  const base=it.pattern==='rainbow'?'#5ba7e0':it.c[0],plain=mat(base,.28,.04),trim=mat(b.trim,.35);let frame=plain;
  if(it.pattern!=='plain'){frame=mat('#ffffff',it.pattern==='glitter'?.22:.32,it.pattern==='glitter'?.12:0);frame.map=texture(A.fabric(it,sp,q));}
  const lens=mat('#ffffff',b.lens==='mirror'?.16:.3);Object.assign(lens,{map:texture(A.glass(it,sp,q)),transparent:true,depthWrite:false});
  const deep=({thin:.013,normal:.02,thick:.03,half:.017})[b.rim],at=(x,y,z=0)=>[x*R,y*R,wrap(x*R)+z],step=walking?2:1,n=A.N/step;
  for(const l of sp.lenses){
   const pick=(list,u)=>list[Math.round(u*n)*step%A.N],mid=sp.single?.12:0;
   flat(surface(root,lens,n,walking?4:7,(u,v)=>{const p=pick(l.inner,u);return at(l.cx+(p[0]-l.cx)*v,mid+(p[1]-mid)*v,.012*(1-v*v)-.003);},true,true)).renderOrder=2;
   // A rounded bar around the lens; its seam lies at the back.
   flat(surface(root,frame,n,walking?6:12,(u,v)=>{const i=pick(l.inner,u),o=pick(l.outer,u),a=v*TAU-PI/2,k=.5+.5*power(cos(a),.6)*1.08;return at(i[0]+(o[0]-i[0])*k,i[1]+(o[1]-i[1])*k,deep*power(sin(a),.6));},true,true));
  }
  if(!sp.single){
   const i=sp.inside+.05,bar=(pts,w)=>cord(root,plain,pts.map(p=>at(...p)),w),w=Math.max(.011,Math.min(.02,sp.rim*R*.42));
   bar([[-i,.16],[-i*.45,.29],[0,.33],[i*.45,.29],[i,.16]],w);
   if(it.shape==='pilot'){const x=sp.mid-.45*sp.size,y=.72*sp.size+.04;bar([[-x,y],[0,y+.02],[x,y]],w*.8);}
   if(it.shape==='butterfly'){const z=wrap(0)+.012;oval(root,trim,0,.01,z,.024,.088,.024);for(const d of sides){cord(root,plain,[[0,.07,z],[d*.02,.14,z+.015],[d*.06,.175,z+.02]],.006);oval(root,trim,d*.06,.175,z+.02,.016);}}
  }
  // The arms go from the outer edge over the ears.
  const [hx,hy]=sp.hinge,thick=({thin:.011,normal:.016,thick:.022,half:.015})[b.rim];
  for(const d of sides){const x=hx*R-.012,out=Math.max(.585,x-.004),o=cord(root,frame,[[d*x,hy*R,wrap(x)-.012],[d*(x+(out-x)*.7),hy*R*.8+.01,Math.min(.3,wrap(x)-.1)],[d*out,.045,.14],[d*Math.max(.6,out-.03),.02,-.02]],thick),uv=o.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.3,.5+uv.getY(i)*.12);}

  const size=Math.sqrt(sp.size),spot=(d,p,z)=>{const g=group(root,...at(d*p[0],p[1],z));g.rotation.y=Math.atan(1.8*d*p[0]*R);g.scale.setScalar(size);return g;};
  for(const d of sides){
   if(b.deco==='gems')for(const {p,o} of sp.brow(6,-.7,1.5)){const g=spot(d,[(p[0]+o[0])/2,(p[1]+o[1])/2],deep+.004);oval(g,trim,0,0,0,.0165,.0165,.012);}
   if(b.deco==='heart'){const g=spot(d,sp.corner,deep+.012);g.rotation.z=-d*.2;heart(g,trim,0,0,0,.05);}
   if(b.deco==='star'){const g=spot(d,sp.corner,deep+.012);g.rotation.z=-d*.2;star(g,trim,0,0,0,.065);}
   if(b.deco==='flower')flower(spot(d,sp.corner,deep+.012),trim,mat(b.trim==='#f5d568'?'#ffffff':'#ffd95e',.5),0,0,0,.062);
   if(b.deco==='bow'){const g=spot(d,sp.corner,deep+.008);g.rotation.z=-d*.25;bow(g,trim,null,0,0,0,.4);}
   if(b.deco==='lashes')for(const {o,n:[nx,ny]} of sp.brow(4,.25,1.25)){const l=.062,g=spot(d,o,-.004);strand(g,trim,[[0,-.006,0],[d*nx*l*.4,ny*l*.6,.022],[d*(nx*l+.012),ny*l,.05]],v=>.0085*(1-v*.8));}
   if(b.deco==='cat'||b.deco==='bunny'){
    const g=spot(d,sp.top,-.004),cat=b.deco==='cat',shape=k=>{const e=new T.Shape();if(cat){e.moveTo(-.068*k,0);e.quadraticCurveTo(-.034*k,.085*k,0,.14*k);e.quadraticCurveTo(.034*k,.085*k,.068*k,0);}else{e.moveTo(-.024*k,0);e.bezierCurveTo(-.07*k,.12*k,-.038*k,.23*k,0,.23*k);e.bezierCurveTo(.038*k,.23*k,.07*k,.12*k,.024*k,0);}e.closePath();return e;};
    g.rotation.z=-d*(cat?.18:.12);plate(g,plain,shape(1),.012,0,-.022,0,.006);plate(g,trim,shape(.62),.01,0,-.008,.012,.004);
   }
  }
 }
 return {build};
})();
