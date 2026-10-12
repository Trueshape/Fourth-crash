import { Card, makeDeck, shuffle } from './cards';

export interface Fighter {
  hp: number;
  maxHp: number;
  deck: Card[];
  discard: Card[];
  hand: Card[];
}

const MAX_HP = 100;
const HAND_SIZE = 4;

export function createFighter(): Fighter {
  const fighter: Fighter = { hp: MAX_HP, maxHp: MAX_HP, deck: shuffle(makeDeck()), discard: [], hand: [] };
  drawHand(fighter);
  return fighter;
}

function drawOne(fighter: Fighter): Card {
  if (fighter.deck.length === 0) {
    fighter.deck = shuffle(fighter.discard);
    fighter.discard = [];
  }
  return fighter.deck.pop()!;
}

export function drawHand(fighter: Fighter) {
  while (fighter.hand.length < HAND_SIZE) {
    fighter.hand.push(drawOne(fighter));
  }
}

// IA semplice: si difende più spesso quando è sotto il 35% di HP, altrimenti attacca.
export function chooseAiCard(fighter: Fighter): Card {
  const lowHp = fighter.hp < fighter.maxHp * 0.35;
  const defensive = fighter.hand.filter((c) => c.effect === 'block' || c.effect === 'shoryuken');
  if (lowHp && defensive.length > 0 && Math.random() < 0.7) {
    return defensive[Math.floor(Math.random() * defensive.length)];
  }
  return fighter.hand[Math.floor(Math.random() * fighter.hand.length)];
}

interface CardResult {
  toThem: number;
  recoil: number;
  note: string;
}

// Danno inflitto dalla carta `mine` all'avversario che ha giocato `theirs`,
// più l'eventuale autodanno (`recoil`, es. uno Shoryuken a vuoto). Chiamata
// due volte (una per direzione) per risolvere un round simultaneo — vedi
// lo schema delle 5 carte in decisions.md per il perché di ogni caso.
function resolveCard(mine: Card, theirs: Card): CardResult {
  switch (mine.effect) {
    case 'jab':
      if (theirs.effect === 'shoryuken') return { toThem: 0, recoil: 0, note: 'Il pugno viene interrotto.' };
      if (theirs.effect === 'block') return { toThem: Math.round(mine.value * 0.25), recoil: 0, note: '' };
      return { toThem: mine.value, recoil: 0, note: '' };

    case 'projectile':
      if (theirs.effect === 'shoryuken') {
        return { toThem: mine.value, recoil: 0, note: 'Il proiettile ignora lo Shoryuken.' };
      }
      if (theirs.effect === 'block') return { toThem: Math.round(mine.value * 0.25), recoil: 0, note: '' };
      return { toThem: mine.value, recoil: 0, note: '' };

    case 'sweep':
      if (theirs.effect === 'shoryuken') return { toThem: 0, recoil: 0, note: 'La spazzata viene interrotta.' };
      if (theirs.effect === 'block') {
        return { toThem: mine.value, recoil: 0, note: 'La spazzata passa sotto la parata.' };
      }
      return { toThem: mine.value, recoil: 0, note: '' };

    case 'shoryuken':
      if (theirs.effect === 'jab' || theirs.effect === 'sweep') {
        return { toThem: mine.value, recoil: 0, note: 'Shoryuken! Interrompe e punisce.' };
      }
      if (theirs.effect === 'shoryuken') return { toThem: Math.round(mine.value / 2), recoil: 0, note: '' };
      return { toThem: 0, recoil: 6, note: 'Lo Shoryuken fallisce e si autoinfligge danno.' };

    case 'block':
      return { toThem: 0, recoil: 0, note: '' };
  }
}

export interface RoundResult {
  playerDamageTaken: number;
  enemyDamageTaken: number;
  log: string;
}

export function resolveRound(player: Fighter, enemy: Fighter, playerCard: Card, enemyCard: Card): RoundResult {
  const fromPlayer = resolveCard(playerCard, enemyCard);
  const fromEnemy = resolveCard(enemyCard, playerCard);

  const totalEnemyDamage = fromPlayer.toThem + fromEnemy.recoil;
  const totalPlayerDamage = fromEnemy.toThem + fromPlayer.recoil;

  player.hp = Math.max(0, player.hp - totalPlayerDamage);
  enemy.hp = Math.max(0, enemy.hp - totalEnemyDamage);

  const log = [fromPlayer.note, fromEnemy.note].filter(Boolean).join(' ') || 'Nessun colpo va a segno.';

  return { playerDamageTaken: totalPlayerDamage, enemyDamageTaken: totalEnemyDamage, log };
}
