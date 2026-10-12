# PROJECT.md — modello per ogni nuovo progetto

Copia questo file nella radice del progetto e compilalo dall'alto verso il basso.
Regola: non scrivere codice finché i passi 1-5 non sono compilati.

---

## 0. Esiste già? (10 min)

Cerca "[idea] open source" e "[idea] app". Se qualcosa fa già l'80%, usalo o parti da lì.

- **Trovato:** Yomi (card game di Sirlin che simula un picchiaduro a turni), Fights in Tight Spaces (tattico a carte stile action-movie). Nessuno dei due ha una scena 3D stile arena picchiaduro.
- **Perché lo costruisco comunque:** l'angolo "arena 3D stile picchiaduro + carte" non esiste già pronto; qui l'obiettivo è anche imparare Three.js.

## 1. Scopo (10 min)

- **Nome:** da definire (working title: "Card Fighter 3D")
- **Cosa fa, in una frase:** Un picchiaduro a turni in cui due combattenti si affrontano in un'arena 3D usando carte per eseguire mosse, combo e difese.
- **Nicchia (per chi, quale settore):** giocatori a cui piacciono i deckbuilder/roguelike (Slay the Spire) e vogliono quella sensazione mischiata all'estetica di un picchiaduro 1v1.
- **Finito quando** (massimo 3 criteri verificabili):
  1. Un combattimento 1v1 completo e giocabile: mano di carte, risoluzione del turno, animazioni base in arena, vittoria/sconfitta.
  2. Almeno 2 personaggi/mazzi con mosse distinte.
  3. Loop minimo roguelite: sequenza di 3 combattimenti con una scelta/potenziamento tra l'uno e l'altro.
- **Non include (v1):** multiplayer online, editor di mazzi, più di 1 arena, motion capture/animazioni avanzate.

## 2. Tipo di progetto (5 min)

Scegli uno: [ ] sito web  [ ] web app  [ ] app desktop  [ ] app mobile  [ ] script/automazione  [x] gioco  [ ] CLI  [ ] dati/AI

## 3. Stack (15 min)

Se conosci già uno strumento che risolve il problema, usa quello. Altrimenti parti dal default.

**Scelta:** Vite + TypeScript + Three.js, UI carte in HTML/CSS overlay, GSAP per animazioni carte/UI
**Motivo (una riga):** setup minimo e veloce per un gioco 3D nel browser; TS evita bug stupidi nella logica di combattimento a turni; HTML/CSS per le carte è più semplice di farle in 3D e si anima bene con GSAP.

**Librerie già pronte da riusare** (non farle inventare all'AI):
- UI: shadcn/ui
- Animazioni: GSAP (scroll, reveal, hover, click)
- 3D: Three.js
- Onboarding/tour: driver.js
- Componenti web (slider, tab, navigazione): Osmo Vault (osmo.supply)

## 4. Stile (solo se c'è un'interfaccia) (20 min)

1. Scegli 1-3 siti di riferimento (godly.design, Osmo, deck.gallery per presentazioni).
2. Crea `DESIGN.md` con: colori, font, spaziature, layout, cosa fare e cosa evitare.
   Prompt: "Leggi DESIGN.md e costruisci il frontend con i suoi colori, font, spaziature e layout."
3. Copia le decisioni (spaziature, dimensione testo, un colore di accento), non l'intero sito.

**Skill utili per Claude Code:** Impeccable, UI/UX Pro Max, Design DNA (estrae lo stile da un sito), Taste Skill, Stop Slop.
**Skill per movimento e profondità:** GSAP, Motion Design, Three.js, Genjutsu.

**Riferimento:**
**File DESIGN.md creato:** [ ] sì

## 5. Piano (30 min)

Flusso: **Prompt → Piano → Costruzione**. Il passo di mezzo è quello che conta.

1. Attiva la modalità piano (Shift+Tab), anche per modifiche piccole.
2. Chiedi un piano `plan.md` con sotto-passi e caselle da spuntare.
3. Un passo alla volta. Finito un passo: spunta la casella, azzera il contesto, continua.
4. Per un progetto nuovo: brainstorm → specifica → piano di implementazione → costruzione.

**Versione 1 (3-5 funzioni indispensabili):**
- [ ] Arena 3D con due personaggi placeholder (capsule/mesh semplici) e camera stile picchiaduro (laterale/3-4)
- [ ] Sistema a turni: mano di carte, gioco carta → esecuzione mossa → risoluzione danno/effetti
- [ ] IA avversario base (scelta carte semplice, non random puro)
- [ ] UI carte in overlay (mano, HP/energia, click per giocare)
- [ ] Game over/vittoria + riavvio combattimento

**Dopo (non ora):**
- Loop roguelite (mappa/scelte tra combattimenti), più personaggi/mazzi, animazioni/modelli migliori, multiplayer

## 6. Cartella e sicurezza del lavoro (5 min)

- [ ] Cartella in `D:\AI\Projects\NomeProgetto`
- [ ] `git init` e repo GitHub **privato** subito. Push dopo ogni passo.
- [ ] `README.md`
- [ ] `CLAUDE.md` (regole per l'AI in questo progetto)
- [ ] `overview.md`: elenco di ogni file con una riga su cosa fa. Collegalo dal `CLAUDE.md`.
- [ ] Commento di intestazione in ogni file (risparmia contesto)
- [ ] **Online dal primo giorno:** pubblica subito una versione vuota (Vercel o Netlify per i siti, gratis). I problemi emergono quando sono piccoli.
- [ ] `decisions.md`: una riga per ogni scelta importante (data, cosa, perché). Collegalo dal `CLAUDE.md`.

Esempio di `decisions.md`:
```
2026-09-26 — Next.js invece di Astro — serve login utenti
```

## 7. Prima del lancio

- [ ] Revisione di sicurezza prima di ogni pubblicazione, poi un secondo controllo.
- [ ] Chiedi esplicitamente **rate limiting** (senza, un abuso può costare migliaia).
- [ ] Chiedi se la **row level security** è attiva (senza, il database è aperto).
- [ ] Secondo modello che attacca il codice "come un hacker", puntato su pagamenti e chiavi API.
- [ ] Nessuna chiave o password nel repo.

## 8. Regole di lavoro con l'AI

- Non lasciare che l'AI reinventi ciò che esiste: riusa librerie mature e personalizzale.
- Spegni "ultrathink": più pensiero costa più token e allucina di più.
- Costruisci per una nicchia che conosci, non uno strumento generico.
- Un solo progetto attivo alla volta.

---

## Stato

- **Passo attuale:** 6 completato (scaffold + git locale fatti); manca solo il repo GitHub remoto, in attesa di conferma utente.
- **Prossima azione (meno di 2 minuti):** decidere se creare il repo GitHub privato e pusharlo, poi iniziare a iterare sul bilanciamento delle carte.
