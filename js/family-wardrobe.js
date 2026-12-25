/* Kledingkast van het gezin: eigen kleding voor papa's, mama's, broertjes en zusjes, complete setjes en de rollen. */
const GezinsKast=(()=>{
 /* Nieuwe kledingstukken. Ze gebruiken de vormen van de game, met eigen kleuren en extra's (das, zakken, veters). */
 const NIEUW={
  gz_ruit_rood:{cat:'top',shape:'blouse',c:['#c8443c','#f7efe6'],pattern:'checks',extra:'borstzak',name:'Ruitjesblouse'},
  gz_ruit_blauw:{cat:'top',shape:'blouse',c:['#3f6aa0','#e8eef4'],pattern:'checks',extra:'borstzak',name:'Blauwe ruit'},
  gz_spijkerblouse:{cat:'top',shape:'blouse',c:['#5b83ad','#f2f4f7'],extra:'borstzak',name:'Spijkerblouse'},
  gz_overhemd:{cat:'top',shape:'blouse',c:['#dbe8f5','#ffffff'],extra:'borstzak',name:'Net overhemd'},
  gz_strandhemd:{cat:'top',shape:'polo',c:['#2f9d94','#ffe08a'],pattern:'flowers',name:'Vakantiehemd'},
  gz_pak_blauw:{cat:'top',shape:'tuxedo',c:['#33415e','#ffffff'],extra:'das',das:['#a5283c','#e8b04a'],name:'Pak met stropdas'},
  gz_pak_grijs:{cat:'top',shape:'tuxedo',c:['#6d7480','#ffffff'],extra:'das',das:['#2f6f8f','#dfeaf0'],name:'Grijs pak'},
  gz_colbert:{cat:'top',shape:'tuxedo',c:['#d8b7a4','#fffaf4'],name:'Blazer'},
  gz_polo_groen:{cat:'top',shape:'polo',c:['#3f7f6b','#ffffff'],name:'Groene polo'},
  gz_polo_blauw:{cat:'top',shape:'polo',c:['#4a7fb8','#ffffff'],pattern:'stripes',name:'Streepjespolo'},
  gz_trui_grijs:{cat:'top',shape:'sweater',c:['#7f93a6','#ffffff'],deco:'nordic',name:'Papatrui'},
  gz_coltrui:{cat:'top',shape:'turtleneck',c:['#38506b'],name:'Coltrui'},
  gz_tshirt_navy:{cat:'top',shape:'tshirt',c:['#31425e','#ffffff'],name:'Donker T-shirt'},
  gz_streep_groen:{cat:'top',shape:'tshirt',c:['#f8f4e8','#3f8f6f'],pattern:'stripes',name:'Streepshirt'},
  gz_bliksem:{cat:'top',shape:'tshirt',c:['#3b4a6b','#ffd23f'],deco:'bolt',name:'Bliksemshirt'},
  gz_hoodie_groen:{cat:'top',shape:'hoodie',c:['#5b9a6b','#ffffff'],name:'Groene hoodie'},
  gz_hoodie_ster:{cat:'top',shape:'hoodie',c:['#e0853f','#ffffff'],pattern:'stars',name:'Sterrenhoodie'},
  gz_blouse_bloem:{cat:'top',shape:'blouse',c:['#fbeef0','#d66f8c'],pattern:'flowers',name:'Bloemenblouse'},
  gz_vest_zand:{cat:'top',shape:'cardigan',c:['#c99b72','#fff8ee'],name:'Zacht vest'},
  gz_pakbroek:{cat:'bottom',shape:'pants',c:['#33415e','#253049'],name:'Pakbroek'},
  gz_pakbroek_grijs:{cat:'bottom',shape:'pants',c:['#6d7480','#565c67'],name:'Grijze broek'},
  gz_jeans_donker:{cat:'bottom',shape:'pants',c:['#34486b','#263552'],name:'Donkere jeans'},
  gz_chino:{cat:'bottom',shape:'pants',c:['#c0a376','#a5895e'],name:'Chino'},
  gz_cargo:{cat:'bottom',shape:'pants',c:['#7a8060','#5f654a'],extra:'zakken',name:'Cargobroek'},
  gz_cargoshort:{cat:'bottom',shape:'shorts',c:['#a8926a'],extra:'zakken',name:'Korte cargobroek'},
  gz_short_blauw:{cat:'bottom',shape:'shorts',c:['#3f5f8d'],name:'Blauwe korte broek'},
  gz_rok:{cat:'bottom',shape:'skirt',c:['#8a5470','#f3dfe6'],name:'Zwierrok'},
  gz_klusoverall:{cat:'dress',shape:'overall',c:['#4c5f7a','#d9553f'],name:'Klusoverall'},
  gz_jurk_groen:{cat:'dress',shape:'sundress',c:['#4f8f78','#fff3dc'],pattern:'dots',name:'Stippenjurk'},
  gz_jurk_avond:{cat:'dress',shape:'aline',c:['#4a3b78','#e9c46a'],pattern:'stars',name:'Sterrenjurk'},
  gz_beer:{cat:'dress',shape:'onesie',c:['#b98658','#f3dcc0'],name:'Berenpakje'},
  gz_romper_geel:{cat:'dress',shape:'onesie',c:['#ffdf8a','#ffffff'],pattern:'stars',name:'Slaappakje'},
  gz_romper_mint:{cat:'dress',shape:'onesie',c:['#a9dccb','#ffffff'],pattern:'dots',name:'Stippenpakje'},
  gz_veters:{cat:'shoes',c:['#7a4a2a'],extra:'veters',name:'Veterschoenen'},
  gz_veters_zwart:{cat:'shoes',c:['#2b2a33'],extra:'veters',name:'Zwarte veters'},
  gz_werkschoen:{cat:'shoes',shape:'boot',c:['#c08a45','#6b4a28'],name:'Werkschoenen'},
  gz_bbqschort:{cat:'apron',shape:'apron',c:['#c8443c','#ffffff'],pattern:'checks',name:'BBQ-schort'},
  gz_schort:{cat:'apron',shape:'apron',c:['#f2c6cf','#ffffff'],pattern:'dots',name:'Bakschort'},
  gz_pet:{cat:'hat',shape:'cap',c:['#3a5a80'],name:'Pet'}
 };
 for(const [id,it] of Object.entries(NIEUW))it.id=id;

 const s=(naam,emoji,voor,outfit)=>({naam,emoji,voor,outfit});
 const SETS=[
  s('Vrije dag','🧺','papa',{top:'gz_ruit_rood',bottom:'gz_jeans_donker',shoes:'sh_sneakers'}),
  s('Netjes','👔','papa',{top:'gz_pak_blauw',bottom:'gz_pakbroek',shoes:'gz_veters'}),
  s('Klussen','🔨','papa',{dress:'gz_klusoverall',shoes:'gz_werkschoen',hat:'gz_pet'}),
  s('Barbecue','🍔','papa',{top:'gz_polo_groen',bottom:'gz_cargoshort',shoes:'sh_slippers',apron:'gz_bbqschort'}),
  s('Sporten','🏃','papa',{top:'top_trainings',bottom:'bot_jogging_zwart',shoes:'sh_sport'}),
  s('Vakantie','🌴','papa',{top:'gz_strandhemd',bottom:'gz_short_blauw',shoes:'sh_sandalen',glasses:'gl_zonnebril'}),
  s('Kerst','🎄','papa',{top:'top_kersttrui',bottom:'gz_jeans_donker',shoes:'gz_veters',hat:'hat_kerstmuts'}),
  s('Superpapa','🦸','papa',{top:'top_held',bottom:'bot_held',shoes:'sh_held'}),
  s('Vrije dag','🌼','mama',{top:'gz_vest_zand',bottom:'bot_wide_denim',shoes:'sh_sneakers'}),
  s('Zomerjurk','☀️','mama',{dress:'gz_jurk_groen',shoes:'sh_sandalen'}),
  s('Naar het werk','💼','mama',{top:'gz_colbert',bottom:'gz_pakbroek_grijs',shoes:'sh_pumps_black'}),
  s('Bakken','🧁','mama',{top:'gz_streep_groen',bottom:'gz_jeans_donker',shoes:'sh_ballet',apron:'gz_schort'}),
  s('Sporten','🏃‍♀️','mama',{top:'top_hemd_mint',bottom:'bot_legging',shoes:'sh_sport'}),
  s('Uitgaan','✨','mama',{dress:'gz_jurk_avond',shoes:'sh_pumps_gold'}),
  s('Kerst','🎄','mama',{dress:'dr_kerst',shoes:'sh_laarsjes_zwart',hat:'hat_kerstmuts'}),
  s('Supermama','🦸‍♀️','mama',{top:'top_held_roze',bottom:'bot_legging_roze',shoes:'sh_held'}),
  s('Buiten spelen','🛝','jongen',{top:'gz_streep_groen',bottom:'gz_short_blauw',shoes:'sh_sneakers'}),
  s('Voetbal','⚽','jongen',{top:'top_voetbal',bottom:'bot_voetbal',shoes:'sh_voetbal'}),
  s('Stoer','🛹','jongen',{top:'gz_hoodie_groen',bottom:'gz_cargo',shoes:'sh_hightops',hat:'gz_pet'}),
  s('Naar school','🎒','jongen',{top:'gz_bliksem',bottom:'bot_jeans',shoes:'sh_sneakers_zwart'}),
  s('Tuinbroek','🚜','jongen',{dress:'dr_overall',shoes:'sh_regen_geel'}),
  s('Netjes','👔','jongen',{top:'gz_overhemd',bottom:'gz_chino',shoes:'gz_veters'}),
  s('Kerst','🎄','jongen',{top:'top_kersttrui',bottom:'bot_jeans',shoes:'sh_elf',hat:'hat_kerstmuts'}),
  s('Piraat','🏴‍☠️','jongen',{top:'top_piraat',bottom:'bot_piraat',shoes:'sh_piraat',hat:'hat_piraat'}),
  s('Buiten spelen','🌷','meisje',{dress:'dr_bloemen',shoes:'sh_sneakers_roze'}),
  s('Naar school','🎒','meisje',{top:'top_streep_rood',bottom:'bot_rok_spijker',shoes:'sh_ballet'}),
  s('Voetbal','⚽','meisje',{top:'top_sport',bottom:'bot_sport',shoes:'sh_voetbal'}),
  s('Ballet','🩰','meisje',{top:'top_ballet_roze',bottom:'bot_tutu',shoes:'sh_ballet'}),
  s('Lekker warm','🧶','meisje',{top:'top_trui_geel',bottom:'bot_legging',shoes:'sh_laarsjes'}),
  s('Tuinbroek','🐞','meisje',{dress:'dr_overall_roze',shoes:'sh_regen'}),
  s('Kerst','🎄','meisje',{dress:'dr_kerst',shoes:'sh_elf',hat:'hat_kerstmuts'}),
  s('Prinses','👑','meisje',{dress:'dr_prinses',shoes:'sh_goud',hat:'hat_kroon'}),
  s('Slaappakje','🌙','baby',{dress:'gz_romper_geel'}),
  s('Beertje','🧸','baby',{dress:'gz_beer'}),
  s('Dino','🦖','baby',{dress:'dr_onesie_dino'}),
  s('Konijntje','🐰','baby',{dress:'dr_onesie_konijn'}),
  s('Stippen','🍼','baby',{dress:'gz_romper_mint'}),
  s('Kruipbroek','🧩','baby',{dress:'dr_overall'})
 ];

 /* Kast per kledingsoort: eerst een korte keus, met "Alles" komt de hele kast van de game erbij. */
 const KEUS={
  top:{hij:'gz_ruit_rood gz_ruit_blauw gz_spijkerblouse gz_overhemd gz_pak_blauw gz_pak_grijs gz_polo_groen gz_polo_blauw gz_strandhemd gz_trui_grijs gz_coltrui gz_tshirt_navy gz_streep_groen gz_bliksem gz_hoodie_groen gz_hoodie_ster top_voetbal top_trainings top_leerjack top_kersttrui',
       zij:'gz_blouse_bloem gz_vest_zand gz_colbert gz_streep_groen gz_overhemd top_hemd_mint top_trui_roze top_parijs top_hartjes top_vestje_blauw top_hoodie_roze top_coltrui top_spijkerjack top_sport top_kersttrui'},
  bottom:{hij:'bot_jeans gz_jeans_donker gz_chino gz_cargo gz_cargoshort gz_short_blauw gz_pakbroek gz_pakbroek_grijs bot_jogging_zwart bot_jogging_grijs bot_voetbal bot_zwembroek_haai bot_pyjama',
          zij:'bot_jeans bot_wide_denim bot_wide_cream gz_jeans_donker gz_pakbroek_grijs bot_legging gz_rok bot_rok_spijker bot_plooirok bot_bloemenrok bot_tutu bot_sport bot_pyjama_hart'},
  dress:{hij:'gz_klusoverall dr_overall dr_onesie_dino gz_beer gz_romper_geel gz_romper_mint dr_onesie_konijn dr_jumpsuit',
         zij:'gz_jurk_groen gz_jurk_avond dr_bloemen dr_zomer dr_kerst dr_overall_roze dr_prinses gz_beer gz_romper_geel gz_romper_mint dr_onesie_eenhoorn dr_onesie_konijn dr_jumpsuit'},
  shoes:{hij:'gz_veters gz_veters_zwart gz_werkschoen sh_sneakers sh_sneakers_zwart sh_hightops sh_sport sh_voetbal sh_boots sh_sandalen sh_slippers sh_regen_geel sh_konijn',
         zij:'sh_sneakers sh_sneakers_roze sh_sport sh_ballet sh_sandalen sh_pumps_black sh_pumps_red sh_laarsjes sh_laarsjes_zwart sh_regen sh_loafers sh_konijn gz_veters'},
  hat:{hij:'gz_pet hat_pet hat_muts hat_muts_blauw hat_bucket hat_kerstmuts hat_piraat hat_feesthoed hat_koptelefoon',
       zij:'hat_strik hat_muts_roze hat_zonnehoed hat_baret hat_bloemenkrans hat_tiara hat_kerstmuts hat_feesthoed gz_pet'},
  glasses:{hij:'gl_rond gl_zonnebril gl_sterren gl_ooglapje',zij:'gl_rond gl_rond_roze gl_zonnebril gl_zonnebril_wit gl_hartjes'},
  apron:{hij:'gz_bbqschort gz_schort',zij:'gz_schort gz_bbqschort'}
 };

 const ROLLEN={
  papa:{naam:'Papa',kaart:'Papa',man:true,leeftijd:'groot',lengte:58,kapsel:'kort',baard:'stoppels',look:{build:52,brows:'bold',nose:'round',mouth:'smile',face:'ovaal'},kleding:'papa'},
  mama:{naam:'Mama',kaart:'Mama',man:false,leeftijd:'groot',lengte:46,kapsel:'hair_golvend',baard:'geen',look:{build:42,brows:'soft',mouth:'smile',face:'ovaal'},kleding:'mama'},
  broer:{naam:'Broertje',kaart:'Broertje',man:true,leeftijd:'kind',kapsel:'warrig',baard:'geen',look:{build:34,brows:'soft',mouth:'wide'},kleding:'jongen'},
  zus:{naam:'Zusje',kaart:'Zusje',man:false,leeftijd:'kind',kapsel:'hair_bob_pony',baard:'geen',look:{build:34,brows:'soft',mouth:'wide'},kleding:'meisje',outfit:{dress:'dr_overall_roze',shoes:'sh_regen'}},
  baby:{naam:'Baby',kaart:'Baby',man:false,leeftijd:'baby',kapsel:'millimeter',baard:'geen',look:{build:50,brows:'soft',nose:'small',mouth:'small'},kleding:'baby'},
  opa:{naam:'Opa',kaart:'Opa',man:true,leeftijd:'groot',lengte:40,kapsel:'kaalrand',baard:'snor',look:{build:66,brows:'bold',nose:'round',mouth:'smile',face:'rond'},haar:'zilver',kleding:'papa',outfit:{top:'gz_trui_grijs',bottom:'gz_chino',shoes:'gz_veters',glasses:'gl_rond'}},
  oma:{naam:'Oma',kaart:'Oma',man:false,leeftijd:'groot',lengte:32,kapsel:'hair_knot',baard:'geen',look:{build:55,brows:'soft',mouth:'smile',face:'rond'},haar:'zilver',kleding:'mama',outfit:{top:'gz_vest_zand',bottom:'gz_rok',shoes:'sh_loafers',glasses:'gl_rond_roze'}}
 };

 /* Zet een outfit met namen, nieuwe stukken en eigen kleuren om naar wat het poppetje begrijpt. */
 const stuk=v=>{const id=typeof v==='object'&&v?v.id:v,b=NIEUW[id]||(ITEM_BY_ID[id]);if(!b)return null;return v.kleur?{...b,c:[v.kleur,...(b.c||[]).slice(1)]}:b;};
 const aankleden=o=>Object.fromEntries(Object.entries(o).flatMap(([slot,v])=>{const it=v&&stuk(v);if(!it)return [];return [[slot,typeof v==='string'&&!NIEUW[v]?v:{...it,id:undefined}]];}));
 const soort=l=>l.leeftijd==='baby'?'baby':l.leeftijd==='groot'?(l.man?'papa':'mama'):l.man?'jongen':'meisje';
 /* Waar de kledingkast in het eigen huis doorheen bladert. */
 const huiskleren=(l,kerst)=>SETS.filter(s=>s.voor===soort(l)&&(s.naam==='Kerst')===!!kerst||s.voor===soort(l)&&l.leeftijd==='baby').map(s=>s.outfit);
 return {NIEUW,SETS,KEUS,ROLLEN,stuk,aankleden,soort,huiskleren};
})();
