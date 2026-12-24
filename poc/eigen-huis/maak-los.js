/* Maakt van iedere POC één los HTML-bestand dat zonder server werkt.  Gebruik: node poc/eigen-huis/maak-los.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),lees=f=>fs.readFileSync(path.join(root,f),'utf8'),b64=f=>'data:image/png;base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
const uit=path.join(__dirname,'los');fs.mkdirSync(uit,{recursive:true});
for(const f of ['1-kersthuisje','2-poppenhuis','3-kerstboomhuis']){
 let h=lees(`poc/eigen-huis/${f}.html`).replace('<base href="../../">','').replace(/<a class="kn" href="[^"]*index\.html"[^>]*>←<\/a>/,'');
 h=h.replace(/<link rel="icon" href="([^"]+)">/,(_,p)=>`<link rel="icon" href="${b64(p)}">`).replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>`<style>${lees(p)}</style>`);
 h=h.replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>`<script>${lees(p).replace("atlas.src = 'assets/doll.png'",()=>`atlas.src = '${b64('assets/doll.png')}'`).replace('im.src = `assets/bg/${id}.jpg`;','') /* achtergronden zijn hier niet nodig */.replace(/<\/script/gi,'<\\/script')}</script>`);
 fs.writeFileSync(path.join(uit,f+'.html'),h);console.log(f,(h.length/1e6).toFixed(1)+' MB');}
