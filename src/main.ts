import '@fontsource/rajdhani/500.css';
import '@fontsource/rajdhani/700.css';
import './style.css';
import { ArenaScene } from './scene';
import { PixelBackdrop } from './pixelBackdrop';
import { createFighter, resolveRound, chooseAiCard, drawHand, type Fighter } from './combat';
import type { Card } from './cards';
import { cardGlyph } from './cardGlyphs';

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const backdropCanvas = document.querySelector<HTMLCanvasElement>('#backdrop')!;
const handEl = document.querySelector<HTMLDivElement>('#hand')!;
const bannerEl = document.querySelector<HTMLDivElement>('#turn-banner')!;
const playerHpEl = document.querySelector<HTMLDivElement>('#player-hp')!;
const enemyHpEl = document.querySelector<HTMLDivElement>('#enemy-hp')!;

const scene = new ArenaScene(canvas);

const backdrop = new PixelBackdrop(backdropCanvas);
let lastFrame = performance.now();
function animateBackdrop(now: number) {
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;
  backdrop.tick(dt);
  requestAnimationFrame(animateBackdrop);
}
requestAnimationFrame(animateBackdrop);

let player: Fighter;
let enemy: Fighter;
let locked = false;

function animKindFor(effect: Card['effect']): 'attack' | 'block' | 'counter' {
  if (effect === 'block') return 'block';
  if (effect === 'counter') return 'counter';
  return 'attack';
}

function renderHp() {
  playerHpEl.style.transform = `scaleX(${player.hp / player.maxHp})`;
  enemyHpEl.style.transform = `scaleX(${enemy.hp / enemy.maxHp})`;
}

const FAN_ROTATION_STEP = 8; // deg per card away from the hand's centre
const FAN_X_STEP = 86; // px horizontal spacing per card (kept wide so neighbours stay clickable)
const FAN_Y_CURVE = 7; // px the fan dips per step away from centre

function renderHand() {
  handEl.innerHTML = '';
  const count = player.hand.length;
  const centre = (count - 1) / 2;

  player.hand.forEach((card, i) => {
    const offset = i - centre;
    const rot = offset * FAN_ROTATION_STEP;
    const tx = offset * FAN_X_STEP;
    const ty = Math.pow(Math.abs(offset), 1.5) * FAN_Y_CURVE;
    const z = Math.round(100 - Math.abs(offset) * 10);

    const el = document.createElement('button');
    el.className = `card card--${card.effect}`;
    el.disabled = locked;
    el.style.setProperty('--rot', `${rot}deg`);
    el.style.setProperty('--tx', `${tx}px`);
    el.style.setProperty('--ty', `${ty}px`);
    el.style.setProperty('--z', `${z}`);

    const valueBadge = card.value > 0 ? `<span class="card-value">${card.value}</span>` : '<span></span>';

    el.innerHTML = `
      <div class="card-header">
        <span></span>
        ${valueBadge}
      </div>
      <div class="card-glyph">${cardGlyph(card.effect)}</div>
      <div class="card-footer">
        <div class="card-name">${card.name}</div>
        <div class="card-desc">${card.description}</div>
      </div>
    `;
    el.addEventListener('click', () => playCard(card));
    handEl.appendChild(el);
  });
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
