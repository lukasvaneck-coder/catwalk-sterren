/* Coats of the 3D star, worn over a top or a dress. ClothingDesigns.COATS says which parts a model
   has; the shell measures the clothes underneath, so every coat fits over every outfit. */
const DressingCoat=(()=>{
 const K=DressingKit,{T,sin,cos,PI,TAU,sides,mix,clamp,tint,mat,group,oval,surface,profile,cord,rod,cloth,plain,colour}=K;
 const NECK=1.868,HEM={short:1.225,mid:.84,long:.4};
 // Own shape of a coat: height, half width and half depth; it flares from the waist.
 const CUT=[[1.868,.212,.172],[1.845,.266,.194],[1.792,.324,.22],[1.665,.34,.232],[1.47,.344,.26],[1.386,.364,.278],[1.2,.41,.322],[1,.442,.356],[.84,.462,.376],[.4,.535,.446]];
 const plan=it=>it?{closed:it.front!=='open',long:ClothingDesigns.COATS[it.shape].sleeve!=='short',len:it.len,hem:HEM[it.len]||HEM.mid,shell:null}:null;

 function build(r,s,it){
  const def=ClothingDesigns.COATS[it.shape],{closed,hem}=r.coat,body=r.body,tall=NECK-hem,thick=def.quilt?.03:def.fluffy?.02:0;
  const rough=def.shine?.2:def.fluffy?.96:def.quilt?.42:.7,main=cloth(it,2,.85*tall,{rough}),base=colour(it),trim=mat(tint(base,-.2),rough),accent=mat(colour(it,1,'#fff1c9'),.4),gold=mat('#ffca55',.3,.22),metal=mat('#dfe2ea',.25,.55);
  const line=o=>{s.hems.push({mesh:o,rest:o.geometry.attributes.position.array.slice()});return o;};

  // A layered skirt is widest where each of its tiers ends.
  const under=(sk,y)=>{let W=0,D=0;for(let i=0;i<(sk?.tiers||0)+(sk?.tiers?0:1);i++){const q=sk&&r.skirtAt({...sk,len:sk.len*(1-i*.225),rad:sk.rad-i*.05},y);if(q){W=Math.max(W,q[0]);D=Math.max(D,q[1]);}}return [W,D];};
  // Below the waist the shell never gets narrower again, so it hangs free of a skirt or trousers.
  const rows=[];let w0=0,d0=0;
  for(let i=0;i<=44;i++){
   const y=mix(NECK,hem,i/44),[w,d]=r.at(CUT,y),low=r.rows[r.rows.length-1][0],worn=y>1.84?[0,0]:y>=low?r.at(r.rows,y):[0,0],skirt=under(r.skirt,y);
   let W=Math.max(w+thick*clamp((NECK-y)*8),worn[0]+.024,skirt[0]&&skirt[0]+.024),D=Math.max(d+thick*clamp((NECK-y)*8),worn[1]+.026,skirt[1]&&skirt[1]+.024);if(y<1.4){W=Math.max(W,w0);D=Math.max(D,d0);}rows.push([y,w0=W,d0=D]);
  }
  r.coat.shell=y=>y>NECK||y<hem?null:r.at(rows,y);
  const gap=y=>!closed?mix(.3,.46,clamp((NECK-y)/1.1)):def.lapels?.42*clamp((y-1.6)/.268):0;
  const at=(a,y,off=0)=>{
   const [w,d]=r.at(rows,y),t=clamp((1.36-y)*1.6),v=(NECK-y)/tall,puff=def.quilt?1+.05*Math.abs(sin(PI*(NECK-y)/.135))*clamp(v*9)-.02:1,fold=def.quilt||def.fluffy?0:.013*t*sin(9*a),wool=def.fluffy?.012*sin(20*a+5*sin(9*y))*sin(52*y+4*sin(7*a)):0,k=off+fold+wool;
   return [(w*puff+k)*sin(a),y,(d*puff+k)*cos(a)];
  };
  const shell=surface(body,main,84,Math.round(20+tall*26),(u,v)=>{const y=mix(NECK,hem,v),g=gap(y);return at(g+u*(TAU-2*g),y);},closed);shell.name='coat';line(shell);
  // Stickers and patterns run around from the middle of the front, as in the drawing.
  const uv=shell.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const g=gap(mix(NECK,hem,1-uv.getY(i)));uv.setX(i,.5+(g+uv.getX(i)*(TAU-2*g))/TAU);}

  const spread=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
  // A soft roll of fur: a thick cord with an uneven surface.
  function fur(parent,pts,rr,loop=false,sway=true){
   const o=cord(parent,mat(colour(it,1,'#fff6e6'),.98),pts,rr,loop),p=o.geometry.attributes.position,n=o.geometry.attributes.normal;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=rr*.34*sin(x*83+z*61)*sin(y*97+x*37);p.setXYZ(i,x+n.getX(i)*k,y+n.getY(i)*k,z+n.getZ(i)*k);}
   o.geometry.computeVertexNormals();o.name='fur';return sway?line(o):o;
  }

  if(def.ski)DressingSki.coat(r,it,def,at,line);

  /* ---------- edges and closing ---------- */
  const edge=side=>spread(26,t=>{const y=mix(NECK,hem,t);return at(side*gap(y),y,.004);});
  if(def.band)for(const side of sides)line(surface(body,accent,5,34,(u,v)=>{const y=mix(NECK,hem,v);return at(side*(gap(y)+u*.075/r.at(rows,y)[1]),y,.01);},false));
  else if(def.fur==='all'){for(const side of closed?[1]:sides)fur(body,edge(closed?0:side),.045);}
  else if(!closed)for(const side of sides)line(cord(body,trim,edge(side),.012));
  if(closed&&def.fur!=='all'&&!def.halfzip){
   const top=def.lapels?1.6:NECK-.012,strip=(m,wide,off,name)=>{const o=surface(body,m,4,34,(u,v)=>{const y=mix(top,hem+.004,v);return at((u-.5)*wide/r.at(rows,y)[1],y,off);},false);o.name=name;return line(o);};
   strip(def.zip?trim:mat(tint(base,-.1),rough),def.zip?.06:.085,.008,'placket');
   if(def.zip){strip(def.shine?metal:accent,.022,.016,'zip');rod(body,metal,at(0,top-.05,.026),at(0,top-.13,.028),.013,.009);}
  }
  const round=(off,y=hem)=>spread(44,t=>{const g=closed?0:gap(y);return at(g+t*(TAU-2*g),y,off);});
  if(def.rib)line(surface(body,trim,60,5,(u,v)=>{const y=hem+.085-.1*v,g=closed?0:gap(y),q=at(g+u*(TAU-2*g),Math.max(hem,y),.012-.03*v*v);q[1]=y;return q;},closed));
  else if(def.fur==='all')fur(body,round(.004),.05);
  else if(def.band)line(surface(body,accent,60,3,(u,v)=>{const y=hem+.06*(1-v),g=gap(y);return at(g+u*(TAU-2*g),y,.01);},closed));
  else line(cord(body,trim,round(.002,hem+.004),.013));

  const first=def.lapels?1.55:1.74,last=Math.max(hem+.1,.98),front=(y,x)=>at(closed?x:gap(y)+.1,y,.018);
  if(def.buttons)for(let y=first;y>=last;y-=.165)for(const x of closed&&def.buttons===2?[-.26,.26]:[0]){const b=group(body,...front(y,x));b.rotation.y=closed?x:gap(y)+.1;oval(b,accent,0,0,0,.028,.028,.012);oval(b,trim,0,0,.01,.007,.007,.006);}
  if(def.toggles)for(let y=1.7;y>=Math.max(hem+.08,1.0);y-=.19){
   const wood=mat('#b98148',.5),x=closed?0:gap(y)+.1;if(closed)for(const side of sides)cord(body,accent,[at(side*.05,y,.022),at(side*.22,y+.018,.016),at(side*.27,y,.014),at(side*.22,y-.018,.016),at(side*.05,y,.022)],.008);
   const [a,b]=[at(x-.12,y,.03),at(x+.12,y,.03)];rod(body,wood,a,b,.017,.012);oval(body,wood,...a,.018);oval(body,wood,...b,.014);
  }

  /* ---------- neck ---------- */
  const back=(wide,m,off=0)=>surface(body,m,44,8,(u,v)=>{const a=mix(wide,TAU-wide,u),e=sin(PI*clamp(v*1.1)),q=mix(.17,.315,v)+off;return [q*sin(a),1.915+.03*e-.1*v,mix(.165,.245,v)*cos(a)+off*cos(a)-.004];},false);
  if(def.lapels){
   const m=def.shine||def.fluffy?trim:mat(tint(base,-.1),rough);back(.55,m);
   for(const side of sides)surface(body,m,10,18,(u,v)=>{const y=mix(1.885,closed?1.6:1.46,v),w=.01+.15*sin(PI*clamp(v*.98+.05))**.75;return at(side*(gap(Math.min(NECK,y))+u*w/.26),Math.min(NECK,y+u*.035*(1-v)),.018+.02*sin(PI*u));},false).name='lapel';
  }
  if(def.collar){const m=mat(tint(base,-.1),rough);back(.3,m);for(const side of sides)surface(body,m,8,8,(u,v)=>{const a=side*mix(.12,.62,u),q=mix(.17,.29+.03*(1-u),v);return [q*sin(a),1.915+.02*sin(PI*v)-(.1+.045*(1-u))*v,mix(.172,.262,v)*cos(a)];},false);}
  if(def.stand)profile(body,def.quilt?cloth(plain(it),2,.15,{rough}):trim,def.quilt?[[1.975,.165,.165],[1.965,.2,.2],[1.915,.226,.222],[1.86,.25,.215],[1.835,.235,.19]]:[[1.96,.16,.16],[1.95,.184,.184],[1.9,.2,.196],[1.85,.232,.196]]);
  if(def.band||def.fur==='all'){const pts=spread(18,t=>{const a=mix(gap(NECK),TAU-gap(NECK),t);return [.2*sin(a),1.875+.025*Math.abs(sin(a/2)),.17*cos(a)];});def.band?cord(body,accent,pts,.03):fur(body,pts,.075,false,false);}
  if(def.hood){
   const m=cloth(plain(it),1,.4,{rough});oval(body,m,0,1.745,-.215,.33,.235,.18).name='hood';oval(body,mat(tint(base,-.42),.9),0,1.885,-.2,.215,.085,.115);
   const pts=spread(17,t=>{const a=mix(.42,TAU-.42,t),b=sin(a/2);return [(.2+.06*b)*sin(a),1.865+.07*b,.19*cos(a)-.1*b*b];});def.fur?fur(body,pts,.062,false,false):cord(body,trim,pts,.022);
   if(!def.fur&&!def.stand)for(const side of sides){cord(body,accent,[at(side*.32,1.83,.03),at(side*.3,1.74,.03),at(side*.33,1.64,.026)],.009);oval(body,gold,...at(side*.33,1.63,.028),.014,.024,.014);}
  }
  if(def.clasp){const y=1.7,g=closed?.24:gap(y);for(const side of sides)K.star(body,gold,...at(side*(g+.08),y,.05),.05).rotation.y=side*g;cord(body,gold,spread(9,t=>{const q=at((t*2-1)*g,y-.05*sin(PI*t),closed?.05:.03);return q;}),.011);}

  /* ---------- details ---------- */
  const patch=(m,a,y,w,h,off)=>{const d=r.at(rows,y)[1]*1.15;return surface(body,m,8,6,(u,v)=>at(a+(u-.5)*w/d,y-h*v,off+.006*sin(PI*u)),false);};
  if(def.pockets)for(const side of sides){const y=it.len==='short'?1.42:1.17,h=it.len==='short'?.13:.17;line(patch(mat(tint(base,-.07),rough),side*.72,y,.19,h,.016));line(patch(trim,side*.72,y+.012,.205,.055,.026));}
  if(def.stitch){
   const thread=mat(tint(base,.5),.6);for(const side of sides){patch(mat(tint(base,-.07),rough),side*.62,1.66,.14,.13,.014);patch(trim,side*.62,1.67,.15,.045,.022);K.oval(body,accent,...at(side*.62,1.64,.034),.013);line(cord(body,thread,spread(14,t=>{const y=mix(1.5,hem+.02,t);return at(side*(.5+.1*(1-t)),y,.004);}),.004));}
   line(cord(body,thread,round(.004,hem+.05),.004));
  }
  if(def.shine&&def.zip)for(const side of sides)cord(body,metal,[at(side*.6,1.5,.012),at(side*.92,1.39,.012)],.012);
  if(def.belt&&!r.taken.waist){
   const m=mat(tint(base,-.3),.55),g=closed?0:gap(1.38);surface(body,m,60,5,(u,v)=>at(g+u*(TAU-2*g),1.425-.085*v,.02+.01*sin(PI*v)),closed).name='coat-belt';
   if(closed){const q=at(0,1.383,.042);for(const [x,y,w,h] of [[0,.05,.13,.02],[0,-.05,.13,.02],[-.058,0,.02,.12],[.058,0,.02,.12]])K.box(body,accent,q[0]+x,q[1]+y,q[2],w,h,.016,.006);line(surface(body,m,4,8,(u,v)=>at(.2+.07*v+(u-.5)*.15,1.4-.2*v,.034),false));}
  }

  /* ---------- sleeves ---------- */
  const stuff=cloth(plain(it),.8,.66,{rough}),wide=def.sleeve==='wide';
  sides.forEach((side,i)=>{
   const arm=r.arms[i],elbow=r.elbows[i];
   if(!r.coat.long){profile(arm,stuff,[[.137,0],[.108,.1],[.02,.146],[-.11,.15],[-.172,.158],[-.176,.13]]).name='coat-sleeve';profile(arm,trim,[[-.15,.156],[-.168,.166],[-.19,.162],[-.194,.13]]);return;}
   if(def.quilt){for(let k=0;k<4;k++)profile(arm,stuff,[[.125-k*.125,.06],[.09-k*.125,.142],[.03-k*.125,.154],[-.035-k*.125,.1]]);for(let k=0;k<3;k++)profile(elbow,stuff,[[.06-k*.1,.08],[.025-k*.1,.146],[-.035-k*.1,.146],[-.065-k*.1,.1]]);}
   else{
    profile(arm,stuff,[[.137,0],[.108,.102],[.025,.14],[-.19,.132],[-.318,.137],[-.39,.117],[-.429,.05]]).name='coat-sleeve';
    profile(elbow,stuff,wide?[[.074,.05],[.021,.132],[-.1,.158],[-.2,.196],[-.268,.225],[-.272,.2]]:[[.074,.05],[.021,.132],[-.134,.139],[-.25,.14],[-.275,.11]]);
   }
   if(def.fur==='all')fur(elbow,Array.from({length:14},(_,k)=>{const a=k/14*TAU;return [.125*sin(a),-.262,.125*cos(a)];}),.048,true,false);
   else if(wide)profile(elbow,accent,[[-.225,.212],[-.24,.222],[-.27,.234],[-.276,.205]]);
   else profile(elbow,trim,def.rib||def.quilt?[[-.241,.12],[-.255,.124],[-.312,.108],[-.318,.082]]:[[-.215,.138],[-.225,.148],[-.29,.146],[-.297,.115]]);
  });
 }
 return {plan,build};
})();
