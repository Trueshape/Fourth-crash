import './style.css';
import { ArenaScene } from './scene';
import { createFighter, resolveRound, chooseAiCard, drawHand, type Fighter } from './combat';
import type { Card } from './cards';

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const handEl = document.querySelector<HTMLDivElement>('#hand')!;
const bannerEl = document.querySelector<HTMLDivElement>('#turn-banner')!;
const playerHpEl = document.querySelector<HTMLDivElement>('#player-hp')!;
const enemyHpEl = document.querySelector<HTMLDivElement>('#enemy-hp')!;

const scene = new ArenaScene(canvas);

let player: Fighter;
let enemy: Fighter;
let locked = false;

function animKindFor(effect: Card['effect']): 'attack' | 'block' | 'counter' {
  if (effect === 'block') return 'block';
  if (effect === 'counter') return 'counter';
  return 'attack';
}

function renderHp() {
  playerHpEl.style.width = `${(player.hp / player.maxHp) * 100}%`;
  enemyHpEl.style.width = `${(enemy.hp / enemy.maxHp) * 100}%`;
}

function renderHand() {
  handEl.innerHTML = '';
  for (const card of player.hand) {
    const el = document.createElement('button');
    el.className = `card card--${card.effect}`;
    el.disabled = locked;
    el.innerHTML = `<span class="card-name">${card.name}</span><span class="card-desc">${card.description}</span>`;
    el.addEventListener('click', () => playCard(card));
    handEl.appendChild(el);
  }
}

function playCard(card: Card) {
  if (locked) return;
  locked = true;
  renderHand();

  const enemyCard = chooseAiCard(enemy);
  const result = resolveRound(player, enemy, card, enemyCard);

  player.hand = player.hand.filter((c) => c.uid !== card.uid);
  player.discard.push(card);
  enemy.hand = enemy.hand.filter((c) => c.uid !== enemyCard.uid);
  enemy.discard.push(enemyCard);

  scene.playAnimation('player', animKindFor(card.effect));
  scene.playAnimation('enemy', animKindFor(enemyCard.effect));
  bannerEl.textContent = result.log;

  setTimeout(() => {
    if (result.playerDamageTaken > 0) scene.playAnimation('player', 'hit');
    if (result.enemyDamageTaken > 0) scene.playAnimation('enemy', 'hit');
    renderHp();
  }, 180);

  setTimeout(() => {
    if (player.hp <= 0 || enemy.hp <= 0) {
      endMatch();
      return;
    }
    drawHand(player);
    drawHand(enemy);
    locked = false;
    bannerEl.textContent = 'Scegli una carta.';
    renderHand();
  }, 700);
}

function endMatch() {
  locked = true;
  renderHand();
  const won = enemy.hp <= 0 && player.hp > 0;
  const lost = player.hp <= 0 && enemy.hp > 0;
  const headline = won ? 'Hai vinto!' : lost ? 'Hai perso.' : 'Pareggio.';
  bannerEl.innerHTML = `<div>${headline}</div><button id="restart">Rivincita</button>`;
  document.querySelector<HTMLButtonElement>('#restart')!.addEventListener('click', newMatch);
}

function newMatch() {
  player = createFighter();
  enemy = createFighter();
  locked = false;
  bannerEl.textContent = 'Scegli una carta.';
  renderHp();
  renderHand();
}

newMatch();
