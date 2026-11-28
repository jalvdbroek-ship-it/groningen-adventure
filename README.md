# Groningen Adventure

Aardrijkskundespel voor groep 6 over de provincie Groningen. Gebouwd op het werkblad
*Faqta 2026, Nederland op de kaart, groep 6, blz. 2* (Opdracht 1: Benoem de gebieden op de kaart).
Mobile-first webapp, geen account nodig, voortgang blijft op het apparaat (localStorage).

## Starten

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests voor de spelregels (31 tests)
npm run build      # productiebuild in dist/
npm run preview    # build lokaal bekijken
```

Open Graph (WhatsApp-preview) heeft een volledig webadres nodig. Dat staat standaard op de GitHub Pages-link; voor een ander
adres: `SITE_URL=https://jouw-adres/ npm run build`.

## De spelonderdelen

| Missie | Wat | Bestand |
| --- | --- | --- |
| 1 Ontdek Groningen | Tik op de kaart, lees uitleg, ontdek alle 15 plekken | `src/screens/Discover.tsx` |
| 2 Vind de locatie | "Kun jij Eemshaven vinden?" Tik op de kaart. Hoe beter je bent, hoe minder hulp | `src/screens/QuestionViews.tsx` (FindView) |
| 3 Wat hoort bij welk nummer? | Typ de naam, spelling wordt gecontroleerd | `QuestionViews.tsx` (WriteView), `src/lib/normalize.ts` |
| 4 Slepen en koppelen | Namen naar de kaart, nummers naar namen, daarna herhaling van fouten | `src/screens/DragMission.tsx` |
| 5 De Grote Groningen Challenge | 15 vragen, 6 soorten, strenger beoordeeld, diploma | `src/lib/questions.ts` (buildChallenge) |
| Extra oefenen | Rondes met je zwakste plekken | `buildTraining` |

Beloningen: XP (100 per goed antwoord), combo-bonus, 5 levels, maximaal 3 sterren per missie, 9 badges, confetti en geluid
(WebAudio, geen bestanden). Foute antwoorden komen later in dezelfde ronde terug en tellen mee in de beheersing per plek.

## Structuur

```
src/
  data/       leerstof en kaartvormen (los van de spelregels)
    worksheet.groningen.ts   de 15 plekken: nummer, naam, soort, uitleg
    mapShapes.ts             contouren van de kaart (kaartcoördinaten)
    levels.ts, badges.ts, missions.ts
  lib/        spelregels zonder React: antwoord controleren, scoring, rondes, adaptieve selectie, klikgebieden
  state/      opslag per speler, voortgang, navigatie
  components/ kaart (MapView/MapArt), mascotte, knoppen, slepen
  screens/    schermen
tests/        vitest
tools/        og.html en icon.html om de preview-afbeelding en iconen te renderen
docs/         BRONANALYSE.md: wat uit het werkblad komt en wat niet
```

## Een nieuw werkblad toevoegen

1. Kopieer `src/data/worksheet.groningen.ts` en vul nummers, namen, soorten en teksten in.
2. Maak de kaart in `src/data/mapShapes.ts` (of een tweede kaartbestand) en zet de `anchor` van elke plek op de goede plek.
3. Verwijs in `src/data/index.ts` en `src/lib/hitTest.ts` naar de nieuwe bestanden.

De vragen en antwoorden staan alleen in de databestanden; de spelmechanismen hoeven niet te veranderen.

## Spelers en opslag

Elke speler heeft een eigen opslagsleutel (`groningen-adventure:v1:save:<id>`). Kapotte of oude data wordt bij het laden
opgeschoond (`sanitizeSave`). Werkt opslaan niet (privémodus), dan blijft het spel draaien en onthoudt het alleen tijdens het spelen.
