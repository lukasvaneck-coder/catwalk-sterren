/* Welk seizoen is het? De datum van het apparaat bepaalt de kleuren en het weer in het dorp.
   Een ander seizoen bekijken kan met ?seizoen=lente (of zomer, herfst, winter) achter het adres. */
const Seasons=(()=>{
 const LIJST={
  winter:{naam:'Winter',icoon:'❄️',groet:'Het sneeuwt! Trek je warme sjaal maar aan ⛄',
   lucht:'#cbd9ea',hemel:['#f3f7ff','#93a1c6',2.05],zon:['#fff3e6',1.55],
   gras:'#eef4fc',perken:['#f8fbff','#e6eef9','#f6faff','#e9eefa','#f8fbff','#e6eff8'],pad:'#d3dbe9',rand:'#bcc8dc',plein:'#c9d3e4',water:'#c3e0f0',
   struik:'#7f9f8c',bloem:['#c2304a','#d8434f'],bakjes:['#c2304a','#4d8a6c','#c2304a'],
   bomen:[['#8aa89c','#a5bcb2','#7d9a90'],['#7e9ea0','#9ab4b6','#6f8f92']],
   kaart:{gras:'#eaf1fa',pad:'#c7d2e4',water:'#b5dbef'}},
  lente:{naam:'Lente',icoon:'🌷',groet:'Af en toe een buitje, daar groeit alles van 🌷',
   lucht:'#bfdcd2',hemel:['#f6fbea','#6f9f6c',2],zon:['#fff6da',1.9],
   gras:'#a3cf83',perken:['#b9dd92','#93cb8c','#a9d784','#bcd9a0','#b4dc88','#98ce92'],pad:'#e6d6b9',rand:'#c6b08c',plein:'#e2d2c4',water:'#83c6d2',
   struik:'#6fae69',bloem:['#f59abf','#ffe07a'],bakjes:['#f59abf','#ffe07a','#b59be6'],
   bomen:[['#f0b4cf','#f8d0e0','#e59cbf'],['#7cc06b','#a2d684','#64ab5b'],['#8fcc70','#b6df8d','#74b75e'],['#fbe3ec','#fff2f5','#f2c6d8']],
   kaart:{gras:'#a8d488',pad:'#efe0b9',water:'#83c6d2'}},
  zomer:{naam:'Zomer',icoon:'☀️',groet:'Heerlijk warm! Tijd voor zonnebloemen en ijsjes ☀️',
   lucht:'#c9e2c4',hemel:['#fff8e2','#83a062',2.05],zon:['#ffebc0',2.15],
   gras:'#a0c668',perken:['#bdd477','#8dbf66','#aecb6b','#c2d381','#b3cf6e','#93c069'],pad:'#f3e2c2',rand:'#d8bd92',plein:'#ecd6bc',water:'#5fc3d6',
   struik:'#6d9c50',bloem:['#ff8a5c','#ffd23f'],bakjes:['#e8505b','#ffd23f','#ff8a5c'],
   bomen:[['#5f9a4c','#86b85e','#4c8541'],['#74a74e','#9cc265','#5c9145'],['#4f9058','#76ae6b','#437d4c']],
   kaart:{gras:'#b9cf7a',pad:'#f6e6bd',water:'#6cc7d8'}},
  herfst:{naam:'Herfst',icoon:'🍂',groet:'De blaadjes vallen. Hoor je ze ritselen? 🍂',
   lucht:'#dccdb4',hemel:['#fff1de','#967c62',1.9],zon:['#ffddb0',1.95],
   gras:'#b1b36f',perken:['#c4b56e','#a3a862','#c2ab67','#b9ac78','#c8b76b','#a8ab66'],pad:'#e6d5b8',rand:'#bb9468',plein:'#dcc0a0',water:'#7fb0b4',
   struik:'#a8713a',bloem:['#9c2f2f','#e8a13a'],bakjes:['#d9762b','#9c2f2f','#e8b23c'],
   bomen:[['#d9762b','#eba046','#c05c1f'],['#9c2f2f','#bd4a38','#7c2230'],['#e0ab35','#f0c860','#c78a28'],['#b5502a','#d5713a','#963a22']],
   kaart:{gras:'#cbb877',pad:'#ecd9b0',water:'#84b4b6'}},
 };
 for(const id in LIJST)LIJST[id].id=id;
 // Hele maanden, net als op het weerbericht: 1 december winter, 1 maart lente, 1 juni zomer, 1 september herfst.
 const van=datum=>['winter','lente','zomer','herfst'][Math.floor((datum.getMonth()+1)%12/3)];
 function kies(datum,zoek=''){const wens=new URLSearchParams(zoek).get('seizoen');return Object.hasOwn(LIJST,wens)?wens:van(datum);}
 return {LIJST,van,kies,nu:LIJST[kies(new Date(),typeof location==='undefined'?'':location.search)]};
})();
