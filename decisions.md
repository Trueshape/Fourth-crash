# decisions.md

Una riga per ogni scelta importante (data, cosa, perché).

```
2026-10-12 — Vite + TypeScript + Three.js, niente framework UI — setup minimo per un gioco 3D nel browser, carte gestite in HTML/CSS overlay invece che in 3D (più semplice, si anima bene con GSAP).
2026-10-12 — Combattimento a rivelazione simultanea (non a turni sequenziali) — richiesto esplicitamente: deve sentirsi come un picchiaduro (clash), non come un JRPG a turni.
2026-10-12 — IA avversario: euristica semplice (difensiva sotto il 35% HP, altrimenti casuale) invece di un vero motore decisionale — sufficiente per il prototipo v1, da migliorare dopo se il gioco regge.
2026-10-12 — Sfondo pixel art ridisegnato molto più denso (negozi, insegne, gente, gabbia, fili della luce, fumo) dopo che la prima versione (solo cielo/muraglia/pagode silhouette) è risultata troppo spoglia rispetto al riferimento SF2/Chun-Li fornito dall'utente — resta arte originale, nessun asset Capcom riprodotto.
2026-10-12 — Canvas di sfondo con `object-fit: cover` invece di stretch 100%/100% — lo stretch deformava le forme (es. il sole diventava un'ellisse) su viewport con aspect ratio diverso da 16:9.
```
