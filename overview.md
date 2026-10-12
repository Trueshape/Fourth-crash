# overview.md

Un file, una riga su cosa fa.

- `index.html` — shell della pagina: canvas unico `#stage` + overlay HUD/carte.
- `vite.config.ts` — config Vite, porta da env `PORT` per il preview.
- `src/main.ts` — collega arena, stato di gioco e DOM; gestisce il loop di un round.
- `src/pixelArena.ts` — `PixelArena`: disegna su canvas 2D (bassa risoluzione, pixel netti) lo sfondo "Dojo Stage" (asset CC0) e i due combattenti "Martial Hero" (sprite sheet CC0, il giocatore è una variante ricolorata via filtro canvas); `playAnimation` per attacco/parata/contrattacco/hit (via GSAP su stato numerico, non DOM).
- `src/combat.ts` — stato dei combattenti (HP, mazzo, mano), `resolveCard` (tabella di risoluzione a 5 vie tra le carte), IA avversario.
- `src/cards.ts` — mazzo di Shoto (Pugno/Spazzata/Proiettile/Shoryuken/Parata), shuffle.
- `src/cardGlyphs.ts` — icone SVG astratte per tipo di carta.
- `src/style.css` — stile HUD, barre HP, carte, canvas.
- `public/sprites/martial-hero/` — sprite sheet del combattente (CC0, LuizMelo); `LICENSE.txt` nella cartella.
- `public/sprites/dojo/` — sfondo del dojo (CC0, YPalmer); `LICENSE.txt` nella cartella.
- `PROJECT.md` — scopo, stack, piano del progetto (modello PROJECT-TEMPLATE).
- `decisions.md` — log delle scelte importanti.
