# CLAUDE.md — regole per questo progetto

Vedi [PROJECT.md](PROJECT.md) per scopo e stato, [overview.md](overview.md) per la mappa dei file, [decisions.md](decisions.md) per le scelte passate.

- Non aggiungere framework UI (React/Vue) finché la UI a carte in HTML/CSS non diventa davvero un collo di bottiglia.
- Niente motore 3D (Three.js incluso): il gioco è 2D puro, arena+combattenti disegnati su canvas 2D in `src/pixelArena.ts`. Deciso dopo che mischiare mesh 3D placeholder con uno sfondo pixel art dettagliato creava uno scontro di stile (vedi `decisions.md`).
- La logica di combattimento vive solo in `src/combat.ts`, pura (nessun accesso al DOM o al canvas). `src/main.ts` fa da collante.
- Nuovi tipi di carta/effetto vanno aggiunti sia in `src/cards.ts` (dati) sia nella funzione `resolveCard` in `src/combat.ts` (regole) sia in `src/cardGlyphs.ts` (icona) sia nelle regole `.card--<effect>` in `src/style.css` (colore).
- Gli archetipi sono un roster chiuso a 4: Shoto (equilibrato) + il triangolo validato Rushdown→Zoner→Grappler→Rushdown (Puppet scartato: nessun consensus reale lo sosteneva). Nuovi archetipi vanno verificati contro la teoria FGC reale prima di inventare meccaniche, non dedotti a tavolino.
- Non introdurre il loop roguelite (mappa, scelte tra combattimenti) finché il singolo combattimento 1v1 non è divertente.
