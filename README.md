# Catwalk Sterren 👗✨

Een browser-aankleedspel voor kinderen. Maak je eigen model, loop door het dorp naar het Modehuis, kleed je model aan voor een opdracht, laat de jury oordelen en speel steeds meer kleding, kapsels, make-up, accessoires en decors vrij.

## Spelen

Open `index.html` in een browser, of speel online via GitHub Pages. Vanaf een los bestand werkt alles behalve het opslaan van de foto (daar heeft de browser een website voor nodig).
De voortgang wordt per speler in de browser bewaard (localStorage), dus meerdere kinderen kunnen op hetzelfde apparaat elk hun eigen profiel hebben.

## Spelen op telefoon en tablet

De 3D-ruimtes vullen op mobiel het hele scherm. Bediening zweeft boven het speelveld; recepten, werkplekken en foto-/huisdierkeuzes openen als een sluitbaar paneel. De camera volgt je poppetje van dichtbij. Met de vergrootglasknop wissel je naar het overzicht van de hele ruimte. Keuken en buurtsuper staan naast elkaar aan het open pad ten zuiden van het Modeplein.

Controle: `tools/test-all-rooms-own-avatar.js` toetst alle 14 ruimtes op schermvullend beeld in drie formaten; `tools/test-playfield-menus.js` controleert de menu’s, camerakeuze en zichtbare ingangen. `tools/test-touch-first.js` speelt een volledige maaltijd met tikbediening en controleert de race- en speeltuinknoppen.

De speluitleg gebruikt tikken en vegen, zonder toetsenbordverwijzingen. In dorp en keuken loop je naar de plek die je aantikt. Races hebben een duimstick die tegelijk met de springknop werkt. Speelvelden en bediening passen op kleine telefoons in portret en landschap; de keuken houdt het veld en de acties in hetzelfde scherm. Voorraad en hulp openen als een uitklapbaar paneel. Knoppen en invoervelden zijn aangepast voor aanraken en schermranden met een uitsparing. Browserzoomen blijft beschikbaar.

Aanraaktests: `tools/test-touch-first.js`, `tools/test-mobile-portrait.js` en `tools/test-town-mobile.js`, via een Playwright-sessie met de lokale game geopend. Deze gebruiken aparte testprofielen. Desktopbesturing blijft ondersteund.

## Hoe het spel werkt

- **Model maken**: huidskleur, ogen, postuur (slider van dun naar dik), kapsel (twintig sprites) en twintig haarkleuren.
- **Het dorp**: wandel door vier buurten met veertien gebouwen, parkjes, een fontein en een vijver met brug. Tik op de grond om te lopen of tik op een huisje om erheen te gaan. Via **🗺️ Kaart** kies je een gebouw en loop je er automatisch heen. Bij aankomst ga je naar binnen; wie zelf naar een deur loopt tikt op Naar binnen. **📖 Dorpsboek** bevat opdrachten van bewoners en je dorpspaspoort. Vanuit activiteiten keer je terug bij de deur waar je naar binnen ging.
- **Opdrachten**: elke ronde krijg je een thema (bijv. Dagje Strand, Balletles, Prinsessenthee, Ruimtereis). De stickers bij de opdracht laten zien wat de jury zoekt. De setting hoort bij de opdracht; alleen bij vrij spelen kies je zelf waar je staat.
- **Kast**: je ziet alleen wat je al hebt vrijgespeeld. Wat er op het volgende level bijkomt blijft een verrassing, je ziet alleen de aantallen.
- **Jury**: drie juryleden beoordelen elk met een eigen smaak:
  - Madame Fleur let op kleurharmonie en glamour
  - Meester Ties let op het thema, compleetheid en de setting
  - DJ Luna let op accessoires en fun
- **Sterren en levels**: sterren geven XP. Elk level speelt nieuwe spullen en nieuwe opdrachten vrij. Er zijn 20 levels.
- **Munten en winkel**: elke jurybeurt levert munten op. Bij een level-up krijg je twee cadeautjes, de rest van dat level komt in de winkel. Bij het kopen komt een rekenvraagje (hoeveel houd je over?), goed gerekend geeft bonusmunten.
- **Kleuratelier**: Madame Fleur geeft een kleurdoel: één kleurfamilie, buurkleuren of contrastkleuren. Je kleedt je eigen model aan met je eigen kast. Alleen haalbare kleurdoelen worden aangeboden. De jury beoordeelt de kleuren en een complete outfit en geeft sterren, XP en munten.
- **Kleurenopdrachten**: vier opdrachten (Buurkleurenfeest, Eén-kleur-dag, Knalcombinatie, Kleurenmeester) waarin het kleurenwiel op de kaart laat zien welke kleuren gevraagd worden. De kleuren wisselen per keer.
- **Kleurenlesje**: elke opdracht heeft een kort lesje. Bij kleuropdrachten staat het meteen open; na de jury volgt uitleg over jouw outfit en welke kledingstukken je kunt aanpassen.
- **Vrij spelen**: aankleden zonder jury, met een modeshow als finale.

## Nieuwe vriendjes en zelf kleding en sieraden maken

Bij **Extra → In je hand** vind je **Coco**, een beige knuffelkonijn met lange oren, en de nieuwe knuffels Bibi (beer, level 2), Lila (axolotl, level 3) en Bamboe (panda, level 5). Bij **Extra → Huisdier** komen Pip (hamster), Moos (schildpad, level 2), Ollie (otter, level 4) en Prik (egeltje, level 6). Coco en Pip zijn gratis beschikbaar voor nieuwe én bestaande spelers; de overige vriendjes gebruiken de bestaande cadeaus en winkel. Je kunt tegelijk een knuffel vasthouden en een huisdier meenemen.

Open **✂️ Zelf maken** via het dorpsmenu, het kleedkamermenu of bovenaan een kledingcategorie. Het naaiatelier is gratis vanaf level 1:

- Kies een top, broek of rok, jas, jurk, schoenen of hakjes, iets op je hoofd of oorbellen. Op je hoofd: haarband, grote strik, tiara, kroon, muts, baret, katten- en konijnenoortjes. Oorbellen: knopjes, ringen, hartjes, sterretjes, bloemetjes, parels en hangers.
- Kies een hoofdkleur en patroonkleur, uit de kleurvakjes of met de vrije kleurkiezer. Er zijn tien stofkeuzes, waaronder effen, strepen, bloemen, glitter en regenboog.
- Bij hoofdjes en oorbellen kleurt de tweede kleur de steentjes en versiering. Oorbellen kunnen effen, glitter of regenboog zijn; stickers zijn er alleen voor kleding en schoenen. In de kast staan oorbellen bij **Sieraden → Oorbellen**; Parelknopjes heb je meteen, vier andere komen in de winkel vanaf level 2.
- Voeg maximaal vijf stickers toe. Kies een geplakte sticker om de plaats, grootte en draaiing met schuifjes aan te passen. De stickers blijven op de stof; bij schoenen komen ze op beide schoenen.
- Geef je kleding een naam en kies **Opslaan & aantrekken**. Het ontwerp staat daarna ook in de gewone kledingkast en werkt bij de jury, foto’s en races.
- Bij **Mijn ontwerpen** kun je een ontwerp opnieuw openen en aanpassen, of **Bewaar als nieuw** kiezen voor een variant. Iedere speler heeft een eigen collectie van maximaal 200 ontwerpen. Is de kast vol, dan maakt een nieuw ontwerp automatisch plaats door het ontwerp op te ruimen dat het langst niet gedragen is (wat je nu aanhebt, of papa bij het racen, blijft altijd bewaard). Een onafgemaakt ontwerp blijft als werkversie bewaard bij teruggaan en herladen, zolang browseropslag beschikbaar is.

Het ontwerpscherm heeft een schermvullende 3D-paspop. Onderaan open je één gereedschap tegelijk: kleding, kleur, stickers, naam of collectie. De camera houdt je hele poppetje boven het keuzepaneel zichtbaar (in landschap ernaast); veeg over het poppetje om te draaien. Na bewaren sluit het paneel zodat je het resultaat groot ziet. Ontwerpen veranderen je gedragen outfit pas na opslaan. Een mislukte opslag toont een melding en behoudt je eerdere ontwerp.

### Jassen en lange jurken

Een **Jas** draag je over je andere kleding. Er zijn dertien modellen: dikke winterjas, parka, wollen mantel, houtje-touwtjejas, teddyjas, regenjas, trenchcoat, spijkerjas, motorjas, bomberjack, zomerjasje, strandjas en koninklijke mantel. Elk model kan kort, middellang of lang zijn, en open of dicht. In de kast staan ze bij **Jassen**. Een **Jurk** kan kort zijn, op de knie, over de knie of extra lang tot de enkels. De **Strakke jurk** volgt het lijf en heeft drie eigen lengtes: net boven de knie, net over de knie en heel lang; het riempje en het randje krijgen de tweede kleur. Ontwerp je iets dat onder een jas zit, dan gaat de jas in het atelier even uit. Kies je een ander soort kleding, dan begin je altijd een nieuw ontwerp.

Winterjassen tellen als warme kleding bij de weeropdrachten, een regenjas bij regen. De modellen en lengtes staan in `js/clothing-designs.js` (`COATS`, `COAT_LENGTHS`, `DRESS_LENGTHS`, `FITTED_LENGTHS`), de 2D-tekening in `js/avatar.js` en het 3D-model in `js/dressing-coat.js`. `tools/test-jassen-jurken.js` controleert alle varianten in 2D, of er een 3D-model is, en ontwerpen, bewaren, samen dragen en herladen.

### Mutsen en sjaals breien

Kies in het atelier bij **Kleding** voor **Muts** of **Sjaal**. Er zijn acht mutsen (ronde muts, slobbermuts, vissersmuts, oorflapmuts, bontmuts, puntmuts, knuffelkap en gehaakt hoedje) en acht sjaals (omslagsjaal, losse sjaal, lussjaal, colsjaal, omslagdoek, zomersjaaltje, pluiskraag en vossensjaal). Je kiest het breisel, wat er bovenop zit, een versiering, de lengte, de uiteinden, drie kleuren en een ingebreid patroon. Kies je een ander model, dan blijft staan wat je zelf koos. Onder de **knuffelkap** past al je haar: alleen je pony is te zien, en een sjaal ligt over de kap heen.

Alle mutsen behalve het gehaakte hoedje tellen als warme muts bij sneeuw; het gehaakte hoedje telt als zonnehoed. De modellen en keuzes staan in `js/clothing-designs.js` (`KNITS`, `KNIT_PARTS`), de 2D-tekening in `js/knit-art.js` en het 3D-model in `js/dressing-knit.js`. Lopende poppetjes krijgen een lichtere versie met minder steken. `tools/test-mutsen-sjaals.js` controleert alle modellen en keuzes, het haar onder de kap, en ontwerpen, bewaren, dragen en herladen.

### Eigen (zonne)brillen maken

Kies in het atelier bij **Kleding** voor **Bril**. Er zijn twaalf vormen (rond, stoer, ovaal, kattenogen, piloot, zeshoek, sport, hart, ster, bloem, wolk en vlinder). In **Bouw je bril** kies je het glas (doorzichtig, gekleurd, donker, verlopend, spiegel of regenboog), een print op het glas, het montuur, de maat en een versiering zoals steentjes, strikjes of kattenoren. Bij **Kleur** kies je vier kleuren (montuur, print, glas en versiering) en een print op het montuur; panter en zebra zijn er alleen voor brillen. In de kledingkast staat je bril bij **Sieraden**.

De keuzes staan in `js/clothing-designs.js` (`GLASSES`, `GLASSES_PARTS`), de vormen, het glas en de 2D-tekening in `js/glasses-art.js` en het 3D-model, dat dezelfde lijnen gebruikt, in `js/dressing-glasses.js`. Controleer met `tools/test-brillen-modellen.js` (alle vormen, keuzes en prints) en `tools/test-brillen.js` (ontwerpen, bewaren, dragen, herladen en de kast).

### Skikleding ontwerpen

Kies in het atelier bij **Kleding** voor **⛷️ Skispullen**, of tik in het skihuis op **✂️ Zelf maken**. Je ontwerpt vier helmen, drie ski-jassen, twee skibroeken, drie skipakken uit één stuk, drie paar skischoenen en vier paar ski's met stokken. Een skipak vervangt je jas en broek. Kleding die je vanuit het skihuis maakt, draag je alleen op de piste.

De ontwerpen staan in `js/clothing-designs.js`, het 3D-model in `js/dressing-ski.js` en de plaatjes voor de kast in `js/ski-art.js`. Controleer met `tools/test-ski-kleding.js`.

### Eigen tassen ontwerpen

Kies in het atelier bij **Kleding** voor **Tas**. Het paneel **Bouw je tas** toont elke keuze als plaatje van je eigen tas:

- Twaalf vormen, vier maten en zeven soorten hengsels. Het hengsel bepaalt hoe je de tas draagt: in je hand, over je schouder of op je rug.
- Voorvakken, sluitingen, randjes, stoffen, hangers, iets dat uit de tas kijkt en een eigen letter. **🎲 Verras me** maakt een willekeurige tas.
- Vier kleuren (tas, patroon, vakjes en hengsel), alle patronen en maximaal vijf stickers.

De tas staat groot naast je poppetje en loopt na het opslaan mee in het 3D-dorp en de paskamer. `js/bag-art.js` tekent de tas in 2D en levert dezelfde tekening als stof voor het 3D-model in `js/bag-model.js`. Controleer met `tools/test-eigen-tassen.js` (ontwerpen op vijf schermformaten) en `tools/test-eigen-tassen-3d.js` (zestig varianten in 3D).

De ontwerpregels staan in `js/clothing-designs.js`, het atelier in `js/designer.js` en `css/designer.css`. Controleer regels en migratie met `node tools/test-designs.js`. Met een lokale server: `playwright-cli -s=atelier open http://127.0.0.1:4173 --browser=chrome`, daarna `playwright-cli -s=atelier run-code --filename=tools/test-designer-browser.js`. Deze test gebruikt een afzonderlijke browsercontext. `tools/preview-designs.html` toont alle nieuwe vriendjes en kledingvormen voor visuele controle; `tools/preview-accessories.html` toont de hoofdjes, oorbellen en hakjes op verschillende kapsels.

## Een gezellig dorp om te ontdekken

In de Thuisbuurt, onderin het dorp, staan twee huizen. **Mijn huis** is per speler zelf in te richten (meubels, behang, vloer, buitenkant) in vijf sferen: gewoon, kerst, lente, herfst en feest. Kerstspullen gaan buiten de kerstsfeer naar zolder en komen later terug. Het **Kerstboomhuis** heeft zes kamers die een voor een opengaan. De voortgang staat in `P.thuis` en `P.boomhuis`; tests: `tools/test-house.js`, `tools/test-own-house.js` en `tools/test-tree-house.js`.

De grotere wereld is 3348 × 3350 wereldpixels. De camera volgt je model; huizen en de vijver blokkeren de doorgang, de brug is begaanbaar. Je kunt ook over het gras wandelen. Gebouwen, bewoners en zoekvoorwerpen hebben een eigen plek. Tikken op een verre plek laat je erheen lopen. Kaart, dorpsboek en menu pauzeren het wandelen; een nieuwe tik kiest een andere route. De wandelpositie wordt per speler bewaard. Posities van de vorige 3D-kaart worden meegeschaald; kleding, munten, stempels en opdrachten blijven behouden. Onveilige posities worden op het Modeplein hersteld.

| Gebouw | Wat je er doet |
| --- | --- |
| Thuiskeuken | Zonder tijdsdruk het avondeten of een toetje maken |
| Buurtsuper | Ingrediënten uitzoeken en gratis bij de kassa afrekenen |
| Modehuis | Aankleden, modeopdrachten, jury en vrij spelen |
| Naaiatelier | Eigen kleding, hakjes, hoofdjes en oorbellen ontwerpen, dragen en aanpassen |
| Sterrenwinkel | Spullen kopen met een rekenvraag |
| Kleurenhuis | Kleurcombinaties oefenen met de jury |
| Spiegelsalon | Je model, kapsel en uiterlijk aanpassen |
| Weer & Winkelhuis | Aankleden voor het weer en slim winkelen met een beetje geld |
| Raceclub | De vijf bestaande raceparcoursen |
| Skipiste | Vrij afdalen of slalommen op tijd, in je eigen skikleding |
| Binnenspeeltuin | De bestaande springbaan en trampoline |
| Fotostudio | Een decor kiezen en je outfit als foto bewaren |
| Knuffelhuis | Huisdier en knuffel kiezen; aaien, water geven en spelen |
| Sterrenclub | Twaalf pijlen op het ritme aantikken |
| Rozenzaal | Vier steeds langere reeksen danspassen onthouden en nadoen |

De Sterrenclub beloont 10–12 goede passen met drie sterren, 6–9 met twee en 1–5 met één. Je hebt ongeveer 0,43 seconde aan elke kant van de tel; per tel telt maximaal één poging. De Rozenzaal heeft reeksen van drie tot zes passen, met onbeperkt opnieuw kijken. Na alle vier reeksen krijg je drie sterren bij maximaal twee vergissingen, twee bij maximaal vijf, anders één. Dansen pauzeert bij tab- of vensterwissel, met de pauzeknop. Je kunt beide spellen opnieuw spelen; records blijven per speler bewaard. Het Knuffelhuis geeft één verzorgingsbeloning per huisdier; daarna kun je je vriendje blijven verzorgen.

Fleur vraagt om drie bloembakken water te geven. Noor wil feestlintjes laten bezorgen bij het Naaiatelier, de Sterrenclub en de Rozenzaal. Bo zoekt vijf gouden knopen in het dorp. Neem een opdracht aan via de bewoner of het dorpsboek. Je paspoort verzamelt automatisch veertien stempels door gebouwen te bezoeken. Met **Wijs de weg** krijg je hulp bij je volgende bestemming. Iedere dorpsopdracht beloont één keer sterren, XP en munten; herladen geeft geen tweede beloning. Er zijn geen tijdslimieten of dagelijkse verplichtingen.

`js/town-rules.js` bevat kaart, routes, opdrachten en dansregels. `js/village-art.js` tekent het dorp; `js/world.js` regelt lopen en interacties. `js/town-activities.js` verzorgt de nieuwe binnenactiviteiten. `node tools/test-town.js` controleert alle deuren, routes, de brug, opslag, opdrachten en dansregels. De browsertest is `playwright-cli -s=town run-code --filename=tools/test-town-browser.js` met het spel in die browsersessie geopend; deze test gebruikt een eigen context.

## De skipiste

De Skipiste staat rechts in de Thuisbuurt en in het menu. In het skihuis kies je je kleding en je afdaling. Heb je nog niets ontworpen? Dan leen je een helm, jas, broek, schoenen en ski's. Je ziet je skiër van achteren.

- **Vrij skiën**: rechtdoor en hard, of met bochtjes. Vallen kan niet. Eén ster voor de finish, twee bij 6 bochtjes of 62 km/u, drie bij 12 bochtjes of 80 km/u.
- **Slalom op tijd**: zeventien poortjes. Een gemist poortje kost 3 seconden. Drie sterren binnen 42 s, twee binnen 55 s, één binnen 75 s. Je snelste tijd wordt per speler bewaard.

Sturen gaat met de stuurknop of ← →, hurken met de knop, ↑ of spatie, remmen met de knop of ↓ en pauzeren met P of Escape. `js/ski-rules.js` bevat de regels, `js/ski-3d.js` de berg en de camera, `js/ski-gear.js` de skioutfit en `js/ski.js` het skihuis en de bediening. Controleer met `node tools/test-ski-rules.js`, `tools/test-ski.js`, `tools/test-ski-kleding.js` en `tools/test-ski-formaten.js`.

## Het magische dorp

De kaart heeft 82% meer oppervlakte, bredere paden en vier gekleurde tuinzones. Elk van de veertien huizen heeft een eigen palet en een groot 3D-herkenningspunt: koksmuts, boodschappenmand, kroon, naaimachine met garen, sterren, weerwolk, raceauto en vlaggen, spiegel, verfpalet, speeltorens, camera, berenhoofd, discobal of rozenboog. Bloesembomen, bloemen, warme entreelampen, lichtslingers en rustige lichtpuntjes maken de straten levendig. Bij verminderde beweging blijven de lichtpuntjes stil.

De modellen staan in `js/village-landmarks.js`; `world-3d.js` bundelt herhaalde vormen voor mobiel. Bankjes en lantaarnpalen delen hun posities met de botsingsregels. `node tools/test-town.js` controleert alle routes en de versie-2-migratie; `tools/test-magic-village.js` controleert alle veertien ingangen met mobiele screenshots en echte tikken.

## Seizoenen en weer

Het dorp volgt de datum van het apparaat: winter vanaf 1 december, lente vanaf 1 maart, zomer vanaf 1 juni en herfst vanaf 1 september. Het seizoen wordt bepaald bij het laden van het spel.

| Seizoen | Dorp | Weer |
| --- | --- | --- |
| Winter | Dik pak sneeuw, ijspegels, bevroren vijver, sneeuwpoppen, verlichte ramen en buren met mutsen | Vallende sneeuw |
| Lente | Frisgroen gras, bloesem, tulpen en plassen | Buitjes met droge momenten ertussen |
| Zomer | Warm licht, zonnebloemen en parasols | Zon en vlinders |
| Herfst | Oranje, gele en donkerrode bomen, pompoenen en bladerhopen | Vallende blaadjes |

Een ander seizoen bekijken kan met `?seizoen=winter`, `lente`, `zomer` of `herfst` achter het adres. Bij verminderde beweging blijft de aankleding staan, maar valt er niets uit de lucht.

In de winter en de lente staat er bovenin het dorp een weerknop (op de telefoon alleen het wolkje) die vallende sneeuw of regen uit- en aanzet. Het pak sneeuw en de plassen blijven liggen. De keuze wordt per apparaat onthouden.

Kleuren en datumregels staan in `js/seasons.js`, het sneeuwdek, de aankleding en het weer in `js/village-seasons.js`. Controle: `node tools/test-seasons.js` en in de browser `tools/test-seizoenen-3d.js`.

## Thuis koken en boodschappen doen

Via de dorpskaart ga je naar **Thuiskeuken** of **Buurtsuper**. Kies Snackbar (frietjes met salade), Italiaans (pizza of pasta), Indisch (groentenasi) of IJssalon (fruitijs als toetje). Je loopt met je eigen aangeklede poppetje tussen de aanrechten en om het centrale keukeneiland. De keuken is een echte WebGL-ruimte met een vaste orthografische camera schuin van boven, 3D-aanrechten, apparaten, ingrediënten, borden, belichting en schaduwen. Werkplekken hebben geen zichtbare tekstlabels; hun vormen en de receptpictogrammen geven aan wat je kunt doen.

- **Dragen:** haal een schaaltje bij de voorraad. Je draagt één schaaltje of bord tegelijk. Op de twee vrije aanrechten kun je iets tijdelijk neerzetten.
- **Bereiden:** breng de benodigde ingrediënten naar een werkplek en begin met lege handen. Snijden, mengen en opdienen duren even; lopen onderbreekt je werk en bewaart de voortgang.
- **Tegelijk werken:** pannen, oven en ijsmachine werken zelfstandig na aanzetten. Je kunt ondertussen andere ingrediënten snijden of een bord halen. Receptonderdelen mogen in verschillende volgordes, zolang de benodigde ingrediënten klaar zijn.
- **Borden en afwas:** er zijn twee herbruikbare borden. Breng een schoon bord naar Opdienen, maak het gerecht af en draag het naar de eettafel. Na het eten ligt daar een vuil bord. Breng het naar de spoelbak, was af en pak het schone bord op voor de volgende maaltijd.
- **Rustig spelen:** geen deadlines, verbranden of strafpunten. Bij tab- of vensterwissel stoppen de bereiding en beweging; buiten de keuken loopt de kooktijd niet door.

De buurtsuper is een echte 3D-winkel met schuin bovenaanzicht. Tik op de vloer om te lopen of op een schap om er met je eigen aangeklede poppetje naartoe te gaan. Bij het schap kies je producten met grote tikknoppen. Je draagt een mandje en loopt naar de kassa om af te rekenen; daar kun je ook producten terugleggen. Het mandje blijft behouden wanneer je tussen keuken en winkel wisselt, maar wordt niet opgeslagen na het verlaten van de activiteit. De winkel past zich aan staand en liggend mobiel aan.

Je begint met een lege voorraad. **Maak mijn boodschappenlijst** neemt de ontbrekende hoeveelheden mee naar de supermarkt. Pak producten uit het schap, leg eventueel iets terug en reken gratis af bij de kassa. Je spelmunten blijven behouden, ook als je nul munten hebt. Alleen afgerekende boodschappen worden voorraad. Bij de start van een gerecht worden de ingrediënten één keer gereserveerd. Voorraad, munten, voorbereide onderdelen, resterende kooktijd, borden, looppositie en de plek van ieder schaaltje worden per speler bewaard, ook na herladen. Oudere kookvoortgang wordt overgenomen.

Besturing: tik op de vloer om te lopen of op een werkplek om erheen te gaan. Met de grote actieknoppen pak je iets, leg je iets neer of werk je aan je gerecht. Liggen meerdere dingen bij elkaar, dan kies je uit grote vakken. Tik op 💨 voor een korte sprint. Automatische routes respecteren het keukeneiland en de werkbladen.

De inspiratie voor het tegelijk voorbereiden, zelfstandig koken en de vaatcyclus komt uit het [ontwerpverhaal van Overcooked-ontwerper Phil Duncan](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-) en [Nintendo’s beschrijving van de oorspronkelijke game met uitbreidingen](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-download-software/Overcooked-Special-Edition-1206975.html). De keukenmodellen zijn eigen procedurele 3D-geometrie in `js/kitchen-3d.js`. Dorp, keuken en supermarkt delen een echt geleed 3D-poppetje uit `js/avatar-3d.js`: volume voor hoofd, lijf, kapsel en kleding, draaiing naar de looprichting en bewegende armen en benen. Huidskleur, ogen, haarkleur, postuur en gedragen items komen uit het bestaande profiel. De kleding gebruikt dezelfde stofschilder en ontwerpstickers als de kledingkast. Kledingvormen zijn vereenvoudigde 3D-interpretaties; veel hoofddeksels bestaan uit ronde 3D-onderdelen, overige accessoires uit gesloten silhouetten met dikte en hun bestaande illustratie. De kledingkast en foto’s blijven de oorspronkelijke 2D-weergave gebruiken. Three.js 0.160.1 is lokaal meegeleverd in `js/vendor` met MIT-licentie; er is tijdens het spelen geen CDN nodig. De spelregels blijven in `js/kitchen-rules.js`; de 3D-weergave projecteert muisklikken naar dezelfde vloercoördinaten. WebGL-contextverlies pauzeert de keuken tot de weergave is hersteld.

Regeltests: `node tools/test-kitchen.js`. Browsertest met een lokale server en een geopende Playwright-sessie: `playwright-cli -s=kitchen run-code --filename=tools/test-kitchen-browser.js`. Deze gebruikt een eigen testprofiel in een afzonderlijke browsercontext.

## Raceparkours

Het kleuratelier vervangt de losse quiz en bonusvraag. Kies het via het Kleurenhuis of de knop **🎨 Kleuratelier**. Met **Volgende opdracht** blijf je bij hetzelfde soort kleurdoel; **Gewone opdrachten** brengt je terug naar de gewone modeshows. De hoofdkleur per item telt, neutrale kleuren mogen erbij, en minstens één top, broek, rok of jurk moet een doelkleur hebben. De kleurregels en haalbaarheid staan in `js/color-challenges.js`; controleer ze met `node tools/test-colors.js`.

Open **🏁 Raceparkours** in het dorp, of **🏁 Parkours** in de kleedkamer. Kies een baan en pas in de racekast je outfit aan; je gebruikt de kleding die je bezit. Papa heeft bij zijn race een eigen outfit uit dezelfde kast.

| Baan | 3 sterren | 2 sterren | 1 ster | Uitdaging |
| --- | --- | --- | --- | --- |
| Te laat voor school | 20 s | 29 s | 42 s | Twee oversteekplaatsen; een auto raken geeft 5 seconden stilstand |
| Samen naar de gym | 11 s | 16 s | 25 s | Doolhof, verkeerde afslagen en twee rennende vriendinnen |
| Sneller dan papa | 13 s | 18 s | 27 s | Automatisch lopen, herhaald tikken voor sprintenergie |
| Voor de bui thuis | 21 s | 30 s | 44 s | Over plassen en lage hekjes springen; geraakt worden geeft 2 seconden stilstand |
| Tikkertje op het gras | 14 s | 22 s | 34 s | Vijf vlaggen op volgorde, bewegende vriendinnen ontwijken en finishen |

De grenzen zijn inclusief. Na de 1-sterlimiet stopt de poging zonder beloning. Een finish geeft XP, munten en sterren via de bestaande levelcurve; records en papa’s outfit worden per speler bewaard. De plaats in een race wordt apart vermeld: de eigen tijd bepaalt de sterren.

De snelheidsbonus is maximaal 40%: bovenkleding weegt 25%, onderkleding 25%, schoenen 35% en accessoires 15%. Een jurk telt voor boven en onder. Sneakers scoren beter dan hakjes, sportkleding helpt en zware accessoires remmen af. Accessoires worden gemiddeld; zonder accessoires is de score 6/10. Huidskleur, kapsel en postuur veranderen de snelheid niet.

Besturing: sleep de duimstick om te sturen en tik met je andere vinger op Spring. Tik bij papa steeds opnieuw op Sprint. Ingedrukt houden telt niet als extra tikken. De pauzeknop pauzeert; bij venster- of tabwissel pauzeert de race automatisch. Sprongen hebben een korte hersteltijd en werken niet over auto's of heggen.

`js/parkour-rules.js` bevat parcoursen, scores en simulatie. `js/parkour.js` verzorgt de schermen, bediening en canvas. Controleer regels en beloningen met `node tools/test-parkour.js`. `tools/preview-parkour.html` is een aparte speeltest met een profiel in geheugen, zonder echte opslag te wijzigen.

## Binnenspeeltuin

Open **🛝 Binnenspeeltuin** in het dorp. Er zijn vier spelletjes in een speelhal met een ballenbak, regenboog, klimmuur en klimrek met glijbaan:

| Spel | Hoe het werkt | Sterren |
| --- | --- | --- |
| 🧱 Springbaan | Je rent vanzelf. Spring over schuimblokken, pionnen en rollende strandballen; bij een hoge toren spring je in de lucht nog een keer (dubbele sprong). Drie hartjes; elke botsing kost er één. Onderweg hangen boogjes sterren op springhoogte. Elke ronde is een nieuwe, willekeurige baan van ongeveer 21 seconden. | 1 voor de finish, +1 als je niets raakt, +1 voor minstens 60% van de sterren |
| 🧗 Klimrek-doolhof | Elk potje een nieuw doolhof in een klimrek; om de 14 s (woordpuzzel: 11 s) schuiven er een paar muurtjes, maar alles blijft bereikbaar en rond je poppetje verandert niets. Pak de letters: **Makkelijk** = alle letters in elke volgorde openen de extra lange glijbaan; **Woordpuzzel** = bovenaan leg je zelf het woord (drie pogingen, met een plaatje als hint). Zonder alle letters kies je bij de uitgang: verder zoeken of de gewone glijbaan. Op de golvende glijbaan spring je over jongetjes die naar boven klimmen; raak je er een, dan vliegt hij weg en ga jij trager. | 1 voor beneden komen, +1 voor de extra lange glijbaan, +1 voor hoogstens één jongetje geraakt |
| 🎯 Ballenbak-mikken | 45 seconden ballen gooien door omhoog te vegen . Een snelle veeg gaat verder. In de drijvende bak = 1 punt, op het hoofd van papa of mama (kies je in de lobby) = 2 punten. Drie keer achter elkaar mis = ballenregen: 3 seconden niet gooien. | 30 / 16 / 6 punten |
| 🤸 Trampolinesterren | 40 seconden stuiteren. Druk op Spring als je de mat raakt (vlak ervoor of tijdens het indeuken), dan ga je een niveau hoger (max. 5); niet of te vroeg drukken laat je zakken. Stuur met links/rechts naar de sterren. Een ster die 7 seconden niet gepakt wordt, verschijnt ergens anders. De springknop licht geel op op het goede moment. | 25 / 15 / 6 gevangen sterren |

Besturing: tik op Spring of op het speelveld. Stuur de trampoline met de schermknoppen, veeg of tik door het klimrek en veeg de bal omhoog in de ballenbak. De pauzeknop pauzeert; bij tab- of vensterwissel pauzeert het spel vanzelf. Sterren geven XP, munten en sterren via de bestaande levelcurve (`speeltuin_springbaan`, `speeltuin_trampoline`, `speeltuin_klimrek` en `speeltuin_ballenbak`); het record (meeste gevangen sterren, bij de glijbaan de glijsterren, bij de ballenbak de punten) wordt per speler bewaard. Bij de springbaan telt een record alleen als je de finish haalt.

`js/speeltuin-rules.js` bevat de regels en simulatie, `js/speeltuin.js` de schermen, bediening en canvas. Het klimrek en de ballenbak hebben eigen regels in `js/klimrek-rules.js` en `js/ballenbak-rules.js`; `js/speeltuin-extra.js` tekent ze en regelt hun bediening. Papa, mama en de jongetjes zijn gewone poppetjes uit het spel. Optionele plaatjes (`klimrek.png`, `doelbak.png`, `ballenbak.jpg` in `assets/speeltuin/`) worden pas gebruikt als hun naam in `ASSETS` bovenin `speeltuin-extra.js` staat; tot die tijd tekent het spel alles zelf. `node tools/test-speeltuin.js` controleert sprongen, hartjes, timing, doolhoven (altijd bereikbaar, ook na het veranderen), de woordpuzzel, de glijbaan, de ballenregen en de sterrengrenzen met bots (een perfecte speler, een kind met slordige timing, alleen sturen en alleen rammelen: rammelen of alleen sturen levert hooguit één ster op). `tools/test-speeltuin-browser.js` speelt alle vier spelletjes echt uit in de browser en controleert beloning, opslag, de telefoonindeling, aanraken en pauze:

```powershell
playwright-cli -s=speeltuin open http://127.0.0.1:4173 --browser=chrome
playwright-cli -s=speeltuin run-code --filename=tools/test-speeltuin-browser.js
playwright-cli -s=speeltuin close
```

## Kleden voor het weer en winkelen met een budget

Via **🌦️ Weer & budget** in het dorp of de kleedkamer kies je gericht een scenario. Elk scenario heeft een lesje, concrete kledingcriteria en een kleurentip. Alle criteria gehaald met een complete outfit geeft drie sterren. De bestaande jury deelt XP en munten uit; persoonlijke scores blijven bewaard.

| Weerscenario | Vanaf level | Wat je oefent |
| --- | --- | --- |
| Frisse schoolochtend, 9 °C | 1 | Warme bovenkant, lange broek, dichte schoenen |
| Picknick in de zon, 27 °C | 2 | Luchtige kleding, lichte schoenen, pet of zonnehoed |
| Uitwaaien op het strand, 13 °C | 3 | Bedekkende kleding; geen losse hoed of paraplu |
| Sneeuwpret | 4 | Warme kleding, lange broek, laarzen en muts |
| Regen naar de bibliotheek | 6 | Regenjas of paraplu, lange broek en regenlaarzen |

| Budgetscenario | Bestedingsgrens | Maximaal nieuwe spullen |
| --- | --- | --- |
| Terug naar school | 30 munten | 2 |
| Verjaardagsfeest | 40 munten | 2 |
| Sportdag | 35 munten | 2 |
| Zomeruitje (vanaf level 2) | 45 munten | 3 |
| Eén nieuwe blikvanger | 25 munten | 1 |

De bestedingsgrens is geen extra geld: aankopen gebruiken de eigen spelmunten. Hergebruik is gratis en niets kopen mag. Alle aankopen tijdens de opdracht tellen mee, ook als je ze niet draagt. Rekenbonussen vergroten de bestedingsgrens niet. De winkel blokkeert aankopen boven het bedrag of aantal. De kassabon blijft bij herladen en opnieuw openen van dezelfde opdracht bewaard; een volgende opdracht begint met een nieuwe kassabon. Eerdere aankopen blijven eigendom, zonder terugbetaling.

Controle: `node tools/test-learning.js` (weercriteria, haalbaarheid per level, budgetgrenzen, hergebruik en opslag). De regels staan in `js/learning-challenges.js` en de tien scenario’s in `js/data.js`.

## Illustraties van het spel

Het poppetje, het dorp en de decors komen uit de illustraties van *Sterreneiland* (`styling inspo.zip`). Het poppetje is een 3D-achtige pop die uit losse lagen wordt opgebouwd: elke laag is een grijze uitsnede uit `assets/doll.png` die in het spel met een kleur wordt vermenigvuldigd. Zo krijgen huid, ogen, haar en elk kledingstuk hun eigen kleur, met de schaduwen van de illustratie erin. Hoedjes, brillen, sieraden, tassen, spulletjes, vleugels en huisdieren zijn emoji (in de gekozen kleur) of kleine getekende vormpjes, geplaatst op de ogen-, mond- en handposities uit het manifest.

De decors zijn uitsneden uit de wereldillustraties (`assets/bg/`), soms met een sfeerlaag (nacht, regen, slingers), of worden in dezelfde zachte stijl getekend (`js/bg.js`). Het grotere dorp heeft een eigen SVG-illustratie met winkelpanden, bomen, paden, parkjes en een vijver. De illustratie en het loopraster gebruiken dezelfde gebouwcoördinaten; de oude kaart in `assets/village.jpg` blijft als oorspronkelijke referentie aanwezig.

Het ijspaleis, de balzaal en de disco en alle plaatjes van de binnenspeeltuin (`assets/speeltuin/`: de speelhal en de blokken, bal, pion, ster en trampoline) zijn in Blender gebouwd en gerenderd, in een zachte speelgoedstijl die bij de illustraties past. Zie *Blender-decors* hieronder.

## Mobiele portrettest

De Playwright-CLI is te installeren met `npm install -g @playwright/cli@latest` ([officiële installatie](https://playwright.dev/docs/getting-started-cli)). Start de game lokaal in een aparte terminal:

```powershell
py -3 -m http.server 4173 --bind 127.0.0.1
```

Voer daarna de mobiele regressietest uit:

```powershell
playwright-cli -s=portrait open http://127.0.0.1:4173 --device="Pixel 7" --browser=chrome
playwright-cli -s=portrait run-code --filename=tools/test-mobile-portrait.js
playwright-cli -s=portrait close
```

Voor WebKit: `playwright-cli install-browser webkit`, open daarna met `--device="iPhone SE" --browser=webkit` en voer hetzelfde testbestand uit. De test gebruikt een eigen browsercontext met touch, zonder bestaande spelers te wijzigen. Hij controleert 320 × 568, 375 × 667 en 412 × 839: het model blijft in beeld bij scrollen door de kast, de juryknop heeft eigen ruimte, menu en opdrachtuitleg zijn bereikbaar en de racebediening past onder het vergrote speelveld. Ook hoge vensters, terugkeer naar het dorp, achtergronden, springen en pauzeren worden gecontroleerd. In Chromium wordt springen met twee gelijktijdige vingers getest; WebKit controleert een gewone aanraking.

De uitgebreide speeltest van 26 september 2026 staat lokaal in `test-results/mobile-portrait/report.md`, met screenshots en JSON-resultaten. Testuitvoer en tijdelijke CLI-bestanden worden niet door Git bijgehouden.

De daaropvolgende mobiele indeling staat beschreven in `test-results/mobile-ui/report.md`. In portretstand scroll je alleen door de kledingkast. Tik op **Uitleg** voor de volledige opdracht, kleurenles en andere spelkeuzes; **Menu** bevat de winkel, spelmodi, voortgang en instellingen. Races gebruiken een camera die aan de schermverhouding wordt aangepast; doolhof en tikkertje hebben een kleine overzichtskaart.

## Projectstructuur

| Bestand | Wat erin zit |
| --- | --- |
| `index.html` | De pagina en de schermen |
| `css/style.css` | Stijl |
| `js/data.js` | Alle items, thema's, jury en levelcurve. Hier voeg je nieuwe spullen toe |
| `js/avatar.js` | Het model samenstellen uit de sprite-lagen; accessoires en make-up; gedeelde stoftexturen |
| `js/world-doll.js` | De paskamerpop als lichte, lopende figuur voor dorp, kamers, huizen, speeltuin, races en jury (`Avatar3D.create`). Test: `tools/test-wereld-poppen.js` |
| `js/avatar-3d.js` | Eenvoudig 3D-personage; alleen nog reserve (`Avatar3D.simple`) als een kledingstuk geen 3D-model heeft |
| `js/render-3d.js` | Leent 3D-beelden (WebGL) uit aan dorp, huizen en kamers. Maak nooit zelf een `WebGLRenderer`: een iPhone staat er maar een beperkt aantal toe en laat daarna een wit scherm zien. Test: `tools/test-render-3d.js` |
| `js/bg.js` | De decors (settings) |
| `js/world.js` | Het dorp: lopen, deuren, bewoners, kaart en dorpsboek |
| `js/town-rules.js`, `js/village-art.js` | Dorpskaart, botsingen, routes, opdrachten, dansregels en illustraties |
| `js/town-activities.js` | Disco, balzaal, Knuffelhuis en Fotostudio |
| `js/speeltuin-rules.js`, `js/speeltuin.js` | Binnenspeeltuin: regels en scherm van de Springbaan en de Trampoline |
| `js/game.js` | Spellogica: profielen, kleedkamer, beoordeling, voortgang |
| `assets/` | Gegenereerd: sprite-atlas, manifest, dorpskaart, decors |
| `tools/build-assets.py` | Maakt `assets/` uit de illustraties van de zip |
| `tools/blender/` | Blender-scripts voor de gerenderde decors en de speeltuinplaatjes |
| `build-artifact.js` | Maakt `dist/artifact.html` (zonder assets; alleen voor een snelle preview) |

## Een nieuw item toevoegen

De uitgebreide collectie bevat 6 extra haarkleuren, 72 kledingstukken in 12 combineerbare collecties, 6 wijde pijpenbroeken, 6 paar hakjes en 25 accessoires. Ze gebruiken de bestaande levels (1–20), cadeaus en winkel. Bestaande spelers vinden beschikbare nieuwe items in de Sterrenwinkel; nieuwe spelers beginnen ook met de nieuwe level-1-items. De losse haarverlengingen zijn verwijderd; opgeslagen outfits gebruiken automatisch weer het bijbehorende oorspronkelijke kapsel. `tools/preview-tailoring.html` toont de wijde broeken en hakjes op volledige modellen bij verschillende posturen. `tools/preview-expansion.html` toont alle nieuwe miniaturen en controleert het samenstellen van de modellen; voeg `?accessories` toe voor alleen accessoires.

1. Voeg in `js/data.js` een regel toe bij de juiste categorie met `id`, `shape`, `name`, kleuren `c`, `tags`, `glam`, `hue` en `lvl`.
2. Kleding: kies een bestaande `shape` (bijv. `tshirt`, `sweater`, `hoodie`, `pants`, `skirt`, `tutu`, `aline`, `ballgown`, `sneaker`, `boot`). Elke shape is in `js/avatar.js` gekoppeld aan een of meer sprite-lagen (`TOP_RECIPES`, `BOTTOM_KEY`, `DRESS_RECIPES`, `SHOE_KEY`). Patronen (`stripes`, `dots`, `hearts`, `stars`, `checks`, `scales`, `flowers`, `glitter`, `rainbow`) worden over de stof gelegd.
3. Accessoires: bestaat de `shape` nog niet? Voeg dan een tekenfunctie toe in `js/avatar.js` bij `HATS`, `GLASSES`, `NECKS`, `BAGS`, `HAND`, `BACK`, `PETS` of `MAKEUP`. Een emoji plaatsen kan met `E('🎩', x, y, grootte, { tint: 0 })`.
4. Herlaad de pagina. Klaar.

## Assets opnieuw bouwen

Pak `styling inspo.zip` uit en draai:

```bash
python tools/build-assets.py <map>/public --preview <map-voor-controlebladen>
```

Nodig: Python 3 met Pillow, NumPy en SciPy. Het script splitst de sprites in lagen (stof, huid, haar, ogen, vaste details), bouwt de atlas en het manifest, maakt de dorpskaart met loopraster en de decor-uitsneden.

### Blender-decors

De gerenderde plaatjes worden door scripts in `tools/blender/` opgebouwd (gedeelde vormen, materialen, licht en renderinstellingen in `lib.py`). Ze draaien in een losse Blender-instantie, dus een geopend Blender-bestand blijft onaangeroerd:

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --factory-startup --python tools/blender/disco.py -- render
```

| Script | Maakt | Kopieer naar |
| --- | --- | --- |
| `ijspaleis.py`, `balzaal.py`, `disco.py` | `<naam>.jpg` (480 × 720) | `assets/bg/` |
| `speeltuin-hal.py` | `speeltuin-hal.jpg`: naadloos herhalende strook van de speelhal | `assets/speeltuin/hal.jpg` |
| `speeltuin-sprites.py` | `<naam>-klein.png` met doorzichtige achtergrond | `assets/speeltuin/<naam>.png` |

Elk script schrijft ook een `.blend` en een grote PNG in de uitvoermap, om in Blender verder te kijken. Getest met Blender 5.1 (Eevee).

Het dorp gebruikt nu ook echte 3D-geometrie (`js/world-3d.js`) met een schuin volgende camera. Tik op grond om te wandelen of op een gebouw om via de bestaande routes naar binnen te gaan. De eigen aangeklede pop, bewoners, opdrachten, vijverbrug, veertien bestemmingen en opgeslagen looppositie blijven gekoppeld aan `TownRules`. Gebouwen in de zichtlijn worden tijdelijk verlaagd zodat het poppetje zichtbaar blijft. De kaart en het dorpsboek werken in staand en liggend mobiel. Statische geometrie wordt gebundeld voor minder tekenaanroepen; de renderer wordt hergebruikt bij terugkeer naar het dorp.

### Modehuis en Naaiatelier in 3D

De deuren van het Modehuis en Naaiatelier openen nu een loopbare 3D-binnenruimte. Tik op de vloer of op meubels; het eigen poppetje loopt via vrije routes naar de werkplek. De knoppen onder het beeld bieden dezelfde acties en blijven bruikbaar als WebGL niet beschikbaar is.

- Modehuis: kledingrek voor aankleden, spiegel voor uiterlijk, catwalk voor de jury en doorgang naar het atelier.
- Naaiatelier: naaimachine, stoffenrek, paspop voor schort/koksmuts en rek voor de eigen collectie. Terug vanuit de editor brengt je weer naar het atelier.
- De kledingkamer en ontwerptafel tonen een 3D-paspop die met een veeg draait. Niet-opgeslagen kleding gebruikt lokale rendergegevens, zonder de collectie te veranderen. Bestaande fotodecors en kledingminiaturen blijven beschikbaar.

`js/fashion-room.js` beheert de binnenruimtes en looproutes; `js/fashion-preview.js` beheert de 3D-pasmodellen. `tools/test-fashion-rooms.js` controleert de dorpsdeuren, tikken, obstakelroutes, vier schermformaten, ontwerpen/aantrekken, jury en WebGL-herstel.

De Spiegelsalon is eveneens een loopbare 3D-binnenruimte: de verlichte spiegel opent het uiterlijk, de kappersstoel opent de modulaire kapselmaker, de kleurentafel opent de haarkleuren en het kapselrek opent de eigen collectie. Opslaan of annuleren brengt je terug naar de salon; het opgeslagen uiterlijk verschijnt direct op het lopende 3D-poppetje. De paspop bij de spiegel is draaibaar in 3D. `tools/test-salon-3d.js` controleert vier schermformaten, vloer- en meubeltikken, vrije looproutes, opslaan, collectie, annuleren, terugkeer en herstel van WebGL.

### Raceclub en vijf 3D-parcoursen

De Raceclub heeft vijf startpoorten in een loopbare binnenruimte. Iedere poort opent de bijbehorende baan en race-outfitkeuze. De eigen speler, papa en vriendinnen zijn echte 3D-poppetjes; de race-outfitvoorbeelden zijn draaibaar. Alle bestaande racegegevens blijven bewaard.

`js/parkour-3d.js` tekent de bestaande `ParkourRules`-toestand met een volgende schuine camera: de schoolroute met bewegende auto's en zebrapaden, het gymdoolhof met lage heggen, de sprint tegen papa, de regenbaan met plassen en hekjes, en tikkertje met vijf opeenvolgende vlaggen. Besturing: mobiele stuurknop plus springen; tegen papa herhaald tikken op Sprint. Tijdslimieten, botsingen, sprintenergie, kledingbonus, beloningen en records blijven door dezelfde spelregels bepaald. Bij beeldverlies pauzeert de race en moet de speler na herstel zelf hervatten.

Vaste decors zijn per materiaal gebundeld. Minikaarten blijven beschikbaar bij doolhof en tikkertje. `node tools/test-parkour.js` controleert alle spelregels, haalbaarheid en beloningen; `tools/test-race-3d.js` controleert alle vijf banen op drie schermformaten, echte multitouch, pauzeren, beeldherstel en een volledige sprint met recordopslag. `tools/test-race-render.js` maakt een overzicht van alle vijf 3D-banen.


De binnenspeeltuin heeft een beloopbare 3D-speelhal met vier speelplekken. Springbaan, trampoline, beide klimrekdoolhoven met woordpuzzel, de korte en lange glijbaan en de ballenbak worden door `js/speeltuin-3d.js` in echte 3D getekend. Het eigen poppetje behoudt kleding en kapsel; op de glijbaan zit het daadwerkelijk. Tik op speelplekken, stuur met de duimstick, spring met de springknop en mik in de ballenbak door te tikken of te vegen. Spelregels, records en beloningen blijven in de bestaande regelsystemen. Bij beeldverlies pauzeert het spel. `node tools/test-speeltuin.js` controleert de regels; `tools/test-speeltuin-browser.js` speelt alle activiteiten uit en controleert opslag. `tools/test-playground-3d.js` controleert drie schermformaten, aanraking en multitouch; `tools/test-playground-hall.js` controleert alle looproutes; `tools/test-ballpit-3d.js` controleert tikken, vegen, ballenregen en beeldherstel. `tools/test-playground-render.js` maakt een visueel overzicht.


Knuffelhuis en Sterrenclub gebruiken `js/activity-room-3d.js`: beloopbare 3D-interieurs met tikroutes rondom meubels en de eigen aangeklede avatar. In het Knuffelhuis volgt het gekozen 3D-huisdier de speler naar het kussen, de waterbak en de speelbal. Verzorging telt na de animatie; wisselen van huisdier annuleert de lopende actie. De 17 bestaande huisdiervarianten behouden soort en kleur. De Sterrenclub heeft een dansvloer, draaitafels, luidsprekers en discobal; de vier tikknoppen laten buigen, draaien, stappen en zwaaien zien. Bestaande ritmeregels, records en eenmalige verzorgingsbeloningen blijven behouden. Beeldverlies pauzeert de activiteit; middelen worden bij vertrek opgeruimd. `tools/test-activity-3d.js` test echte verzorgingsrondes, wisselen, beloningen, een volledige dans en schermformaten. `tools/test-activity-touch.js` test rechtstreeks aantikken van 3D-plekken, alle huisdieren, kleine schermen en WebGL-beeldherstel.


Ook Rozenzaal en Fotostudio zijn beloopbare 3D-ruimtes in `activity-room-3d.js`. De Rozenzaal heeft een piano, rozen, kroonluchter en ronde dansvloer; de eigen avatar doet de geheugenreeks voor en voert de aangetikte passen uit. Opnieuw kijken, pauze, vier rondes en opgeslagen beloningen blijven behouden. De Fotostudio heeft tikbare camera en poseplek, vier echte 3D-decors (park, studio, disco en balzaal) en drie houdingen. De foto wordt rechtstreeks uit de 3D-scène gerenderd op 900 × 1200 pixels en via het bestaande fotovenster als PNG aangeboden, met eigen kleding, kapsel en accessoires. De sluiter blijft zichtbaar op kleine telefoons en liggende schermen. `tools/test-rose-photo-3d.js` test de volledige feestdans inclusief een fout/herhaling, records en alle fotodecors; `tools/test-photo-touch.js` controleert 3D-aanraakpunten, PNG-download, houdingen, mobiele indeling en beeldherstel in beide ruimtes.


Sterrenwinkel en Weer & Winkelhuis zijn beloopbare 3D-interieurs in `fashion-room.js`. In de winkel openen kledingrekken, schoenen, accessoires en haar/make-up hun assortiment; alle categorieën blijven via de tabbladen beschikbaar. Na een artikelkeuze loopt de avatar naar de kassa voor het bestaande rekenvraagje. Annuleren kost niets en kopen behoudt muntenbonus, eigendom en budgetbon. De pasplek toont de eigen 3D-avatar en keert terug naar de winkel. Het leerhuis heeft een weerbord, spaarvarkentafel, kledingrek en juryplek voor de vijf weer- en vijf budgetopdrachten, met bestaande levelgrenzen en voortgang. Opnieuw openen van dezelfde budgetopdracht behoudt de kassabon. `node tools/test-learning.js` controleert leerregels en budgetgrenzen; `tools/test-shop-learning-3d.js` doorloopt de winkel, aankoop/annulering, opdrachten, bonbehoud en jury; `tools/test-shop-learning-touch.js` controleert tien rechtstreeks aantikbare plekken, obstakelroutes en beeldherstel zonder oude kassa-acties alsnog uit te voeren.


Het Kleurenhuis is een beloopbare 3D-kamer met drie kleurenwielen: één kleurfamilie, buurkleuren en tegenoverliggende kleuren. Tik op een wiel om de bijbehorende opdracht te kiezen, op het kledingrek om de eigen 3D-outfit aan te passen en op de juryplek voor de beoordeling. Terugkeren behoudt de lopende kleurkeuze. Het Duelhuis en de duelmodus zijn verwijderd uit dorp, kaart en startscherm. Het dorpspaspoort telt nu 14 gebouwen; oude bezoeklijsten worden gefilterd en eerder verdiende beloningen blijven bewaard. `tools/test-colors-house-3d.js` controleert drie opdrachten via echte tikken, outfit/jury, mobiele schermen, twee oude spelers en het paspoort zonder Duelhuis. `node tools/test-colors.js` en `node tools/test-town.js` controleren de kleurregels, alle dorpsroutes en de eenmalige paspoortbeloning.

De schermvullende ontwerpinterface wordt getest met `tools/test-designer-fullscreen.js`: vier schermformaten, vijf panelen, draaien met aanraking, kleuren, stickers, opslaan, collectie na herladen en koksmutsen. `tools/test-clothing-delete.js` controleert bevestiging, annuleren en herstel bij mislukte opslag.

### Spiegelsalon: groot voorbeeld en eigen gezicht
Het kapselatelier vult nu het scherm met een draaibaar 3D-poppetje. Haarstukken, kleur en kapselnaam staan in inklapbare bedieningspanelen boven het voorbeeld. Op telefoons staan de acht knoppen in twee rijen; in liggende stand schuiven de keuzes naast het hoofd. Ook het algemene uiterlijk-scherm heeft een schermvullende spiegel met overlayknoppen.

Bij **Gezicht** zijn vijf hoofdvormen, vier oogvormen, vier neuzen, vier mondjes en vier wenkbrauwvormen beschikbaar, plus oog- en wenkbrauwkleur. De hoofdvorm schaalt haar en hoofdaccessoires mee. Gezichtskeuzes worden per speler bewaard en door de gedeelde avatar gebruikt in alle 3D-ruimtes. **Gebruik** neemt wijzigingen over in het voorbeeld; **Opslaan** in de salon bewaart ze. Terug/annuleren bewaart de wijzigingen niet. Gezicht aanpassen maakt geen extra kapsel in de collectie.

Mobiele regressie: `tools/test-salon-fullscreen.js` controleert drie schermformaten, tikken, veegrotatie, kapselcollectie, gezicht opslaan/herladen en annuleren.

### Haarlijn en schermvullend aankleden
De gezichtskenmerken staan iets lager op het hoofd, inclusief neus, make-up en brillen. De haarbasis laat meer ruimte boven de wenkbrauwen en bij de slapen. In de salon zijn onder **Gezicht → Haarlijn** een ronde, hoge en puntige haarlijn te kiezen; deze keuze wordt met het uiterlijk bewaard. De rechte en schuine pony volgen nu als gebogen haarstukken het voorhoofd; de krullenpony sluit daarop aan. Ook bestaande standaardkapsels met een pony gebruiken de nieuwe vorm.

Het aankleden in het modehuis gebruikt nu een schermvullende 3D-paspop met een inklapbare kledingkast. De camera houdt het hele poppetje zichtbaar boven het paneel of ernaast in liggende stand. Alle kleding- en accessoirecategorieën blijven beschikbaar; foto, verrassen en uitkleden staan in het menu. Opdracht en jury blijven bereikbaar onderin. `tools/test-wardrobe-fullscreen.js` controleert vier schermformaten, haarlijnopslag, ponyvoorbeelden, kleding/accessoires en menu's.

### Blote schouders en heupaccessoires ontwerpen
In het naaiatelier hebben **Top** en **Jurk** elk drie extra vormen: linkerschouder bloot, rechterschouder bloot en beide schouders bloot. Links/rechts is vanuit het poppetje gezien. De 3D-kleding heeft een aangepaste halslijn en alleen een mouw op de bedekte schouder; de 2D-miniaturen en foto's gebruiken dezelfde silhouetten.

**Rond je heupen** bevat een heupriem, heuptasje en opgerolde hondenlijn aan de riem. Beide kleuren en stofpatronen zijn aanpasbaar; deze kleine accessoires hebben geen stickers. Ze gebruiken een eigen outfitplek, zodat ze kleding en handaccessoires niet vervangen, en staan in de kledingkast onder **Heupen**. De hondenlijn is een opgerold accessoire, geen nieuwe hond-uitlaatactiviteit.

Controles: `tools/test-shoulder-waist-designs.js` bewaart en herlaadt alle negen varianten en controleert de 3D-geometrie en heupbevestiging tijdens lopen. `tools/review-shoulder-waist.js` maakt een overzicht van alle varianten van voren en opzij in een loopstand. Beide gebruiken de lokale testserver op poort 4175.

### 3D-paskamer in het Modehuis

De kledingkast in het Modehuis opent een verlichte 3D-paskamer. Je ster staat voor een spiegel met het decor van de opdracht en draagt je echte outfit, eigen ontwerpen, stickers en kapsel. Sleep over de ster of gebruik **Draai rond**, **Poseer** en het vergrootglas. Met **2D / 3D** wissel je direct naar de oorspronkelijke tekening; outfit, opdracht en voortgang blijven gelijk. De foto volgt de weergave die je op dat moment ziet.

`js/dressing-room.js` beheert kamer, bediening, wisselen en opruimen; `js/dressing-doll.js` maakt lichaam, gezicht, haar en kleding; `js/dressing-props.js` de hoeden, tassen, sieraden, handspullen, rugspullen en huisdieren; `js/dressing-kit.js` de gedeelde vormen en stoffen. De opmaak staat in `css/dressing-room.css`. Werkt 3D niet, of heeft een kledingstuk nog geen 3D-vorm, dan toont de paskamer de volledige outfit in 2D met een melding. Voeg voor een nieuwe `shape` in `data.js` of `clothing-designs.js` ook een 3D-vorm toe; `tools/test-paskamer-3d.js` meldt welke ontbreekt en controleert ook schermformaten, draaien, houdingen, verkleden, profielen, foto, jury en herstel.

### Ontwerpen op het 3D-poppetje
Het naaiatelier, de salon, het kapsel- en gezichtsontwerp en **Maak je model** voor een nieuwe speler tonen je ster in 3D, met dezelfde pop als in de paskamer. Kleuren, patronen, stickers en kapsels zijn meteen op de pop te zien. Veeg om te draaien of gebruik de knoppen voor een rondje en inzoomen op het onderdeel dat je maakt. Bij een tas staat er ook een grote losse 3D-tas naast; draag je die op je rug, dan draait je ster zich om. Met **2D / 3D** wissel je naar de oorspronkelijke tekening. Werkt 3D niet, of heeft een kledingstuk nog geen 3D-vorm, dan verschijnt die tekening vanzelf met een melding.

`js/design-doll.js` tekent de 3D-weergave en geeft het 3D-geheugen vrij als je het scherm verlaat; `js/design-mirror.js` kiest tussen 3D en 2D. `tools/test-ontwerp-3d.js` controleert vijf schermformaten, kleuren, draaien, zoomen, tassen, salon, nieuwe speler, geheugen en terugval.

### De 2D-weergave bij het ontwerpen
De 2D-weergave gebruikt de oorspronkelijke illustraties van `Avatar`. De schermvullende mobiele spiegel en inklapbare bediening blijven behouden. Het kapselvoorbeeld toont hoofd en bovenlijf; de kledingvoorbeelden tonen de volledige outfit en passen zich aan open panelen aan.

`DesignMirror` tekent de 2D-voorbeelden rechtstreeks uit dezelfde `look`, `outfit` en ontwerpgegevens die `Avatar3D` in de wereld gebruikt. Er is geen dubbele collectie of nieuwe opslagindeling. Haarstukken, gezichtskeuzes, kleuren, kledingvormen, patronen, stickers en heupaccessoires behouden hun gegevens. De wereld gebruikt de bijbehorende 3D-vormen en gedeelde stofschildering; dit is een gestileerde vertaling, geen identieke platte afbeelding op een 3D-model. De ontwerpers hebben daarom geen veegrotatie meer; lopen, draaien en de catwalk in de 3D-wereld blijven behouden.

`tools/test-2d-design-world.js` controleert drie mobiele schermformaten, vrij zicht bij open panelen, bewaren van kapsels en ontwerpen, en toepassing van die gegevens op het 3D-model. De test schakelt daarvoor eerst naar 2D.

### Duidelijker snijden en controle van kapsels
Tijdens een snijtaak toont de keuken één korte, aanklikbare aanwijzing: pak het benodigde ingrediënt, breng het naar de snijplank en wacht terwijl het poppetje snijdt. De hulpknop laat het poppetje zelf naar de juiste plek lopen. Zodra alle benodigde ingrediënten op de snijplank liggen begint het snijden automatisch, met een voortgangsbalk. Weglopen onderbreekt het werk; de bewaarde voortgang kan via de hulpknop weer worden hervat. Er is geen tijdsdruk en herhaald tikken is niet nodig.

Alle 29 modulaire haaropties zijn gecontroleerd op behoud in de 3D-avatar. Golvend achterhaar heeft nu ook een eigen golvende 2D-vorm; een staart, vlecht of knot achterop staat centraal achter het hoofd in beide weergaven. De 2D-huid wordt onder modulaire kapsels aangevuld waar de atlas uitsparingen voor de oude pony had. Achterhaar kan van voren grotendeels achter hoofd en lijf verdwijnen, zoals in 3D.

Tests: `tools/test-easy-cutting.js` (mobiele pak/neerleg/snijd-route, voortgang en herladen) en `tools/test-hair-translation.js` (29 opties plus 2D/3D-voor-/achteraanzichten).

### Hulpknop voor het hele kookproces
De hulpknop volgt nu alle receptstappen: ingrediënten pakken, snijden, mengen, koken, bakken, oven/ijsmachine, een schoon bord pakken, opdienen en serveren. Elke tik laat het poppetje naar de juiste plek lopen en daar de aangegeven handeling uitvoeren. Zodra alle benodigdheden klaarliggen begint de bereiding vanzelf. Tijdens lopen of bereiden vertelt de knop wat er gebeurt; werk en warme pannen tonen voortgang zonder tijdsdruk. Na het eten helpt de knop ook met afwassen, en als er geen schoon bord is begeleidt hij eerst het schoonmaken.

De keuze van de volgende handeling staat in `KitchenRules.guide`, zodat handmatige verplaatsingen en opgeslagen voortgang worden meegenomen. Tests: `tools/test-cooking-guide.js` voltooit alle vijf recepten en de afwas, inclusief herladen van warme pannen en starten met vuile borden; `tools/test-guided-cooking-browser.js` voltooit nasi met alleen tikken op de hulpknop, van voorraad tot schone afwas.
