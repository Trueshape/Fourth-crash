# decisions.md

Una riga per ogni scelta importante (data, cosa, perché).

## Riferimenti dai picchiaduro

Stato: **dentro** = nel primo rilascio · **dopo** = previsto, non ora · **scartata** = non la useremo.

| Gioco | Elemento | Nostra idea | Stato |
|---|---|---|---|
| Street Fighter | Pugno/Calcio light, medium, heavy (LP/MP/HP, LK/MK/HK) | Tre intensità di colpo con costo/velocità/danno diversi. Shoto ha già Pugno e Spazzata, le intensità arriverebbero dopo | dopo |
| Street Fighter | Archetipi (Shoto, Grappler, Rushdown, Zoner) | Roster a 4 con triangolo validato | dentro (Shoto) / dopo (gli altri) |
| Street Fighter | Shoryuken (anti-aereo), Hadoken (proiettile) | Shoryuken e Proiettile del mazzo di Shoto | dentro |
| Tekken | Colpi high / middle / low | Pugno = alto/medio, Spazzata = basso, Parata non ferma la Spazzata | dentro |
| Tekken | Juggle | Catena di colpi in aria dopo un colpo che solleva | dopo |
| Killer Instinct | Combo breaker | Carta che interrompe una sequenza avversaria | dopo |
| Killer Instinct | Ultra combo | Mossa finale caricata da barra | dopo |
| Guilty Gear | Roman cancel | Spendere una risorsa per annullare un'azione | dopo |
| Mortal Kombat | Fatality (overkill) | Colpo finale quando l'avversario è a pochi HP | dopo |
| Smash | Knockback e ring-out | Colpo che spinge verso il bordo, collegato al ring-out contro il muro | dopo |
| KOF | Squadra da 3 e barra di potenza | Tre combattenti per squadra, barra che si carica per una mossa speciale (da verificare nei dettagli) | dopo |
| Rival Schools | Mosse di squadra | Attacchi combinati tra due personaggi (da verificare nei dettagli) | dopo |
| Darkstalkers | Combo a catena | Sequenza di colpi che si concatenano (da verificare nei dettagli) | dopo |
| DOA | Interazione con gli ambienti | Ambiente con effetto (es. muro che rimbalza) | dopo |
| Evil Zone | Cinematiche | Animazione finale del colpo decisivo | dopo |
| Soulcalibur | Ring-out, Guard Impact, Soul Charge | Cadere fuori perde il round; parata a tempo che rompe la guardia; barra che sblocca una mossa forte | dopo (da verificare nei dettagli) |

Nota: nei giochi elencati, Light/Medium/Heavy è la convenzione di Street Fighter. Tekken usa High/Mid/Low. Le due convenzioni non sono intercambiabili, quindi le teniamo separate.

```
2026-10-12 — Vite + TypeScript + Three.js, niente framework UI — setup minimo per un gioco 3D nel browser, carte gestite in HTML/CSS overlay invece che in 3D (più semplice, si anima bene con GSAP).
2026-10-12 — Combattimento a rivelazione simultanea (non a turni sequenziali) — richiesto esplicitamente: deve sentirsi come un picchiaduro (clash), non come un JRPG a turni.
2026-10-12 — IA avversario: euristica semplice (difensiva sotto il 35% HP, altrimenti casuale) invece di un vero motore decisionale — sufficiente per il prototipo v1, da migliorare dopo se il gioco regge.
2026-10-12 — Sfondo pixel art ridisegnato molto più denso (negozi, insegne, gente, gabbia, fili della luce, fumo) dopo che la prima versione (solo cielo/muraglia/pagode silhouette) è risultata troppo spoglia rispetto al riferimento SF2/Chun-Li fornito dall'utente — resta arte originale, nessun asset Capcom riprodotto.
2026-10-12 — Canvas di sfondo con `object-fit: cover` invece di stretch 100%/100% — lo stretch deformava le forme (es. il sole diventava un'ellisse) su viewport con aspect ratio diverso da 16:9.
2026-10-12 — Sostituiti sfondo e personaggi generati via codice con asset pixel art gratuiti esistenti (CC0): combattente "Martial Hero" di LuizMelo e sfondo "Dojo Stage" di YPalmer, entrambi da itch.io. Richiesta esplicita dell'utente: la pixel art procedurale sembrava "obsoleta"/di qualità inferiore a uno sprite disegnato a mano. Il giocatore usa lo stesso sprite del nemico ricolorato via filtro canvas (hue-rotate), non un asset diverso.
2026-10-12 — I due livelli dello sfondo "Dojo Stage" vanno sovrapposti (cielo a copertura intera, parete sopra con aperture trasparenti che lasciano intravedere il cielo), non impilati in due bande — errore iniziale che lasciava un vuoto nero dove la parete aveva pannelli trasparenti.
2026-10-12 — Messo in pausa il lavoro visivo su richiesta esplicita per concentrarsi sul gameplay. Roster fissato a 4 archetipi (Shoto + Rushdown/Zoner/Grappler), Puppet scartato dopo aver verificato su internet che il "ciclo a 5" proposto a tavolino non aveva alcun riscontro nella teoria FGC reale — il triangolo Rushdown→Zoner→Grappler→Rushdown invece è confermato da più fonti (vedi chat). Lezione: verificare la teoria di game design consolidata prima di inventare relazioni di bilanciamento.
2026-10-12 — Mazzo di Shoto ridisegnato da 4 carte generiche (Colpo/Pesante/Parata/Contrattacco) a 5 mosse a tema picchiaduro (Pugno/Spazzata/Proiettile/Shoryuken/Parata) con una tabella di risoluzione a 5 vie (`resolveCard` in combat.ts): lo Shoryuken è un vero reversal (punisce forte chi attacca, fallisce e si autodanneggia contro chi para o lancia proiettili), la Spazzata ignora la Parata, il Proiettile ignora lo Shoryuken.
```
