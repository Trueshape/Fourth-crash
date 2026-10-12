# CLAUDE.md — regole per questo progetto

Vedi [PROJECT.md](PROJECT.md) per scopo e stato, [overview.md](overview.md) per la mappa dei file, [decisions.md](decisions.md) per le scelte passate.

- Non aggiungere framework UI (React/Vue) finché la UI a carte in HTML/CSS non diventa davvero un collo di bottiglia.
- La logica di combattimento vive solo in `src/combat.ts`, pura (nessun accesso al DOM o a Three.js). `src/main.ts` fa da collante.
- Nuovi tipi di carta/effetto vanno aggiunti sia in `src/cards.ts` (dati) sia nella funzione `clash` in `src/combat.ts` (regole).
- Non introdurre il loop roguelite (mappa, scelte tra combattimenti) finché il singolo combattimento 1v1 non è divertente.
