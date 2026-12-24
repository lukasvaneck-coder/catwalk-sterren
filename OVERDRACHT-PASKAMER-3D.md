# Claude Code — integreer de 3D-paskamer in Catwalk Sterren

Werk in `C:\Users\Lukas\Downloads\catwalk-sterren`. De speler wil de mooie, statische sterren uit de kleedkamer in 3D kunnen aankleden. De visuele richting van de werkende proef `paskamer-3d.html` is goedgekeurd. **Bouw deze ervaring in het bestaande Modehuis in.** Lever werkende code, tests en screenshots op. Een tweede demo of alleen een plan is onvoldoende.

## Begin met de lokale proef

1. Bekijk `git status` en de actuele broncode. De proef is lokaal gemaakt op basis van `main` bij `e1e72fe` en kan nog buiten Git staan. Bewaar het HTML-bestand en laat ander werk, waaronder `poc/eigen-huis/`, ongemoeid. Werk lokaal zonder push of publicatie.
2. Open `paskamer-3d.html` in Chrome. Vergelijk 2D en 3D met de paarse baljurk, draai de ster, probeer een pose, wissel naar een hoodie met jeans en hoge laarzen en verander het postuur. Bekijk ook de achterkant en de telefoonindeling. Leg referentiebeelden vast.
3. Lees in de HTML het gedeelte **vóór** `<!-- Bundled game dependencies for offline use -->` (ongeveer de eerste 712 regels). Daar staan de opmaak en `paskamer()` met onder meer `headModel`, `hairModel`, `makeDoll`, `skirt`, `trousers`, `shoes` en `animate`. Daarna volgen gebundelde bibliotheken, speldata en een grote ingesloten afbeelding. Gebruik in de game de bestaande bronbestanden voor die afhankelijkheden.

## Wat de speler moet ervaren

- De eigen ster staat groot in de verlichte paskamer. Behoud de zachte verhoudingen, glanzende ogen, haarlokken en herkenbare kledingdetails uit de proef. Zorg dat het gekozen of verplichte opdrachtdecor zichtbaar blijft.
- Kleding heeft rondom volume. Mouwen volgen de armen, een geplooide rok zwaait na bij draaien en een broek valt goed in laarzen. Patronen en stickers blijven op de stof. De proef gebruikt geanimeerde geometrie voor de stofbeweging. Een volledige stoffensimulatie is hiervoor niet nodig.
- Sleep of veeg om te draaien. Bied ook draaien, poseren, zoomen en een directe 2D/3D-wissel aan. Behoud outfit, opdracht en profiel bij het wisselen. Laat aanrakingen op de kast en menu’s geen draai veroorzaken.
- Behoud de huidige spelregels voor eigendom, vrijspelen, combineren, kleuren en opslaan. De proef heeft 30 voorbeeldkeuzes en vrije kleurknoppen. Gebruik de echte kast en het bestaande naaiatelier. Houd kleurproeven tijdelijk tot de speler bewust een ontwerp opslaat. Een verrassingsknop mag alleen beschikbare combinaties kiezen.

## Integratie in de huidige code

- `js/game.js` geeft via `outfitForStage()` de outfit met achtergrond door aan `FashionPreview.mount` voor `#stage`. Volg de bestaande `wear(it)`-route. Gebruik `P.look`, `P.outfit`, `ITEM_BY_ID` en de eigen ontwerpen van de actieve speler. Verwijder afhankelijkheden van de demo-variabelen `rack`, `worn`, `look` en `tints` uit de productiecode.
- `js/fashion-preview.js` stuurt `stage`, `design-model` en `create-preview` nu direct naar `DesignMirror`. **Alleen die doorverwijzing verwijderen is onvoldoende.** De jury en de wereld gebruiken al een eenvoudiger `Avatar3D`. Maak de gedetailleerde weergave uit de proef herbruikbaar en activeer die eerst voor `#stage`. Behoud de bestaande interfaces voor layout, pauzeren, opruimen en debuggen.
- Gebruik de lokale Three.js-versie en laad nieuwe scripts in de juiste volgorde via `index.html`. Isoleer CSS binnen de kleedkamer. Behoud de schermvullende spiegel, de aanvankelijk gesloten kast, opdrachten, jury, vrij spelen en terugnavigatie. Laat de game ook lokaal starten.
- Maak een overzicht van alle categorieën en unieke vormen uit `js/data.js` en `js/clothing-designs.js`. Modelleer per vorm en hergebruik kleuren en patronen via de bestaande materiaalgegevens en `Avatar.fabric`. Ondersteun ook eigen ontwerpen, modulaire kapsels, gezichtskeuzes, make-up, sieraden, hoeden, tassen, handvoorwerpen, rugaccessoires en huisdieren. Houd rekening met lege slots en kleding die meerdere slots vervangt.
- Koppel de pasvorm aan postuur en houding. Controleer vooral grote kapsels met hoeden, lange rokken, brede broeken, blote schouders en accessoires tijdens poses. Voorkom dat vaste demo-versieringen echte spelerskeuzes overschrijven.
- Gebruik `js/design-mirror.js` en `js/avatar.js` voor de originele 2D-weergave en als terugval bij ontbrekende WebGL-ondersteuning, contextverlies of nog onvolledige 3D-dekking. Toon bij een ontbrekend kledingstuk duidelijk de complete 2D-outfit. Laat geen gedragen item stilzwijgend verdwijnen. Rapporteer per vorm wat nog terugvalt.
- Hergebruik de renderer en laad alleen wat verandert. Ruim geometrie, materialen, textures, observers, events en animatielussen op bij wisselen of verlaten. Meet herhaald omkleden op mobiel. Respecteer verminderde beweging.
- Controleer de overgang naar jury, modeshow en foto. `makePhoto()` in `js/game.js` gebruikt standaard `Avatar.stage` in 2D. Laat een 3D-foto de gekozen look en achtergrond tonen, zonder bediening. Behoud de route voor reeds aangeleverde foto’s. Houd de aparte 2D-editors voor haar en ontwerpen intact. Voorkom regressies in de wereld, races en andere kamers.

## Test en lever op

Gebruik geïsoleerde browserprofielen. Controleer met een nieuw én bestaand testprofiel dat voortgang, munten, ontgrendelingen, eigen ontwerpen en outfit na herladen kloppen. Test op 320×568, 390×844, 844×390 en 1280×900, met de kast open en dicht. Controleer voor-, zij- en achterkant, minimale en maximale bouw, draaien, poses, zoom, profielwissel, foto, jury en terugkeer naar het dorp.

Voer `node tools/test-designs.js` uit. Gebruik de bestaande Playwright-workflow voor `tools/test-wardrobe-fullscreen.js`, `tools/test-fashion-rooms.js`, `tools/test-avatar-3d.js` en `tools/test-avatar-fit.js`. Deze browserbestanden zijn functies van de vorm `async page => …` en verwachten een server op poort 4173. Controleer per extra test de gebruikte poort. `tools/test-2d-design-world.js` gebruikt bijvoorbeeld 4175. Behoud de controles op de originele editors en voeg echte 3D-controles toe, want alleen `avatar.ready` bewijst niet dat de paskamer in 3D draait.

Bekijk de screenshots zelf en herstel zichtbare fouten. Sluit af met een korte Nederlandse samenvatting, gewijzigde bestanden, testresultaten, screenshots van dezelfde outfit in 2D en 3D, eventuele beperkingen en de precieze stappen om de geïntegreerde paskamer te openen.
