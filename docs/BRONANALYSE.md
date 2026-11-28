# Bronanalyse van het werkblad

Bron: twee foto's van *Faqta 2026 | Nederland op de kaart | Groep 6*, blz. 2.
De originele foto's zitten niet in dit project (auteursrecht en privacy).

## Wat er op het werkblad staat

**Legenda:** Landsgrens (dikke lijn), Provinciegrens (dunne lijn), Zeegrens (blauwe lijn), Provincie (driehoek), Hoofdstad (rood vierkant),
Plaats (stip), Zee (golf), Rivier/meer/kanaal (dunne golf), Eiland (open cirkel), Streek/gebied (speldje).

**Opdracht 1: Benoem de gebieden op de kaart.** "Hoe heten alle gebieden op de lege kaart hiernaast? Vul de tabel in." De tabel is ingevuld (antwoordsleutel):

| Nr | Naam | Soort volgens legenda |
| --- | --- | --- |
| 1 | Eemshaven | Plaats |
| 2 | Veendam | Plaats |
| 3 | Haren | Plaats |
| 4 | Rottumeroog | Eiland |
| 5 | Groningen (stad) | Hoofdstad |
| 6 | Noordzee | Zee |
| 7 | Delfzijl | Plaats |
| 8 | Winschoten | Plaats |
| 9 | Hoogezand-Sappemeer | Plaats |
| 10 | Waddenzee | Zee |
| 11 | Eems | Zee |
| 12 | Stadskanaal | Plaats |
| 13 | Groningen | Provincie |
| 14 | Nationaal Park Lauwersmeer | Streek/gebied |
| 15 | Rottumerplaat | Eiland |

Nummers en spelling in het spel zijn gelijk aan deze tabel (getest in `tests/logic.test.ts`).

## Hoe de kaart is gemaakt

1. De foto is recht getrokken met een perspectiefcorrectie op de vier hoeken van het kader (de foto was scheef genomen).
2. De contouren (kust, landsgrens, provinciegrenzen, meren, eilanden, Lauwersmeer) zijn met de hand overgetrokken op de rechte kaart.
3. Controle: de plaatsen Groningen, Haren, Delfzijl, Veendam, Winschoten, Hoogezand en Stadskanaal liggen op de kaart binnen enkele procenten op de
   juiste afstand van elkaar (vergeleken met hun werkelijke ligging). Eemshaven staat op het werkblad ongeveer 3 km te ver naar het noorden getekend;
   het werkblad is leidend en is overgenomen zoals getekend.

## Wat niet betrouwbaar uit het werkblad volgt

- **Grenzen tussen de zeeën.** Het werkblad tekent geen grens tussen Noordzee, Waddenzee en Eems; alleen het nummer staat op een plek.
  De aanwijsgebieden in het spel zijn een redelijke benadering (Noordzee boven de eilanden, Waddenzee tussen eilanden en kust, Eems en Dollard aan de oostkant).
- **Provinciegrens door het Lauwersmeer.** De lijn loopt in het spel ongeveer door het meer; op de foto is dat stuk niet te zien.
- **Onbenoemde onderdelen** zijn getekend maar niet genummerd: meren (o.a. Leekstermeer, Paterswoldsemeer, Zuidlaardermeer), Schiermonnikoog, Borkum, een zandplaat.
- **Aanvullende informatie (niet van het werkblad):** de teksten bij "Waar ligt het?" en de feitjes, de namen Friesland, Drenthe en Duitsland op de kaart, het kompas,
  de kleuren en de mascotte. Lees de feitjes na voordat je ze als leerstof gebruikt.
- De onderste helft van de foto lag in schaduw; de grenzen daar zijn minder precies gemeten dan in het bovenste deel.
