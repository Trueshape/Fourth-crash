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
  const defensive = fighter.hand.filter((c) => c.effect === 'block' || c.effect === 'counter');
  if (lowHp && defensive.length > 0 && Math.random() < 0.7) {
    return defensive[Math.floor(Math.random() * defensive.length)];
  }
  return fighter.hand[Math.floor(Math.random() * fighter.hand.length)];
}

interface Clash {
  toDefender: number;
  toAttacker: number;
  note: string;
}

// Danno infetto da `attacker` verso `defender`, sapendo solo le due carte giocate.
// Chiamata due volte (una per direzione) per risolvere un round simultaneo.
function clash(attacker: Card, defender: Card, attackerName: string, defenderName: string): Clash {
  const attacking = attacker.effect === 'attack' || attacker.effect === 'heavy';
  if (!attacking) return { toDefender: 0, toAttacker: 0, note: '' };

  if (defender.effect === 'block') {
    const chip = Math.round(attacker.value * 0.25);
    const punish = attacker.effect === 'heavy' ? 6 : 0;
    return { toDefender: chip, toAttacker: punish, note: `${defenderName} para ${attackerName}.` };
  }
  if (defender.effect === 'counter') {
    return { toDefender: 0, toAttacker: defender.value, note: `${defenderName} contrattacca!` };
  }
  return { toDefender: attacker.value, toAttacker: 0, note: `${attackerName} colpisce con ${attacker.name}.` };
}

export interface RoundResult {
  playerDamageTaken: number;
  enemyDamageTaken: number;
  log: string;
}

export function resolveRound(player: Fighter, enemy: Fighter, playerCard: Card, enemyCard: Card): RoundResult {
  const fromPlayer = clash(playerCard, enemyCard, 'Giocatore', 'Nemico');
  const fromEnemy = clash(enemyCard, playerCard, 'Nemico', 'Giocatore');

  const totalEnemyDamage = fromPlayer.toDefender + fromEnemy.toAttacker;
  const totalPlayerDamage = fromEnemy.toDefender + fromPlayer.toAttacker;

  player.hp = Math.max(0, player.hp - totalPlayerDamage);
  enemy.hp = Math.max(0, enemy.hp - totalEnemyDamage);

  const log = [fromPlayer.note, fromEnemy.note].filter(Boolean).join(' ') || 'Nessun colpo va a segno.';

  return { playerDamageTaken: totalPlayerDamage, enemyDamageTaken: totalEnemyDamage, log };
}
