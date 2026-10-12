# overview.md

Un file, una riga su cosa fa.

- `index.html` — shell della pagina: canvas Three.js + overlay HUD/carte.
- `vite.config.ts` — config Vite, porta da env `PORT` per il preview.
- `src/main.ts` — collega scena, stato di gioco e DOM; gestisce il loop di un round.
- `src/scene.ts` — `ArenaScene`: setup Three.js (arena, luci, camera, due capsule) e animazioni (attacco/parata/contrattacco/hit).
- `src/combat.ts` — stato dei combattenti (HP, mazzo, mano), risoluzione del round, IA avversario.
- `src/cards.ts` — definizione delle carte e mazzo base, shuffle.
- `src/style.css` — stile HUD, barre HP, carte.
- `PROJECT.md` — scopo, stack, piano del progetto (modello PROJECT-TEMPLATE).
- `decisions.md` — log delle scelte importanti.
