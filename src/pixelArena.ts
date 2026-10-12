// Arena in pixel art disegnata a runtime su un canvas a bassa risoluzione,
// ingrandita con pixel netti via CSS (image-rendering: pixelated).
// Sfondo e combattenti sono asset pixel art gratuiti (CC0), non generati:
// sfondo "Dojo Stage" di YPalmer (public/sprites/dojo/LICENSE.txt),
// combattente "Martial Hero" di LuizMelo (public/sprites/martial-hero/LICENSE.txt).
// Niente Three.js: per un gioco a turni con carte non serve una vera scena 3D.

import gsap from 'gsap';

const W = 320;
const H = 180;

// Sfondo "Dojo Stage" (YPalmer, CC0): due livelli dello stesso foglio
// sovrapposti come un vero parallax — il cielo notturno riempie tutto il
// canvas, la parete del dojo sta sopra, ancorata in basso; gli spazi
// trasparenti tra i pannelli scorrevoli lasciano intravedere il cielo
// dietro (così erano pensati i due livelli, non impilati in due bande).
const BG_SRC = '/sprites/dojo/dojo_stage_layers.png';
const BG_SKY_RECT = { x: 0, y: 0, w: 1280, h: 340 };
const BG_WALL_RECT = { x: 0, y: 400, w: 1280, h: 380 };

// cielo: scala "cover" per riempire l'intero canvas, ritagliato al centro
const BG_SKY_SCALE = H / BG_SKY_RECT.h;
const BG_SKY_DRAW_W = BG_SKY_RECT.w * BG_SKY_SCALE;
const BG_SKY_SRC_W = BG_SKY_RECT.w * (W / BG_SKY_DRAW_W);
const BG_SKY_SRC_X = BG_SKY_RECT.x + (BG_SKY_RECT.w - BG_SKY_SRC_W) / 2;

// parete: ancorata in basso, alta quanto la fascia inferiore del canvas
const BG_WALL_DRAW_H = 112;
const BG_WALL_SCALE = BG_WALL_DRAW_H / BG_WALL_RECT.h;
const BG_WALL_DRAW_W = BG_WALL_RECT.w * BG_WALL_SCALE;
const BG_WALL_SRC_W = BG_WALL_RECT.w * (W / BG_WALL_DRAW_W);
const BG_WALL_SRC_X = BG_WALL_RECT.x + (BG_WALL_RECT.w - BG_WALL_SRC_W) / 2;
const BG_WALL_TOP = H - BG_WALL_DRAW_H;

// frazione della parete dove inizia il pavimento (tarata a occhio) — ci si
// poggiano i piedi dei combattenti.
const BG_FLOOR_FRACTION = 0.87;
const FIGHTER_GROUND_Y = BG_WALL_TOP + BG_WALL_DRAW_H * BG_FLOOR_FRACTION;

// Sprite del combattente: "Martial Hero" di LuizMelo (CC0, gratuito),
// vedi public/sprites/martial-hero/LICENSE.txt. Ogni foglio è una riga di
// fotogrammi 200x200. Il nemico usa i colori originali, il giocatore una
// variante ricolorata via filtro canvas (stesso sprite, nessun asset extra).
const SPRITE_FRAME = 200;
// frazione dell'altezza del fotogramma dove poggiano i piedi del personaggio
// (il foglio ha margine extra sopra/sotto per le pose di salto/attacco);
// tarato a occhio confrontando il render con la linea della strada.
const SPRITE_FOOT_ANCHOR = 0.78;

type SpriteAnimName = 'idle' | 'attack1' | 'attack2' | 'hit';

interface SpriteAnimDef {
  src: string;
  frames: number;
  fps: number;
  loop: boolean;
}

const SPRITE_ANIMS: Record<SpriteAnimName, SpriteAnimDef> = {
  idle: { src: '/sprites/martial-hero/Idle.png', frames: 8, fps: 8, loop: true },
  attack1: { src: '/sprites/martial-hero/Attack1.png', frames: 6, fps: 16, loop: false },
  attack2: { src: '/sprites/martial-hero/Attack2.png', frames: 6, fps: 16, loop: false },
  hit: { src: '/sprites/martial-hero/TakeHit.png', frames: 4, fps: 14, loop: false },
};

function loadSpriteImages(): Record<SpriteAnimName, HTMLImageElement> {
  const images = {} as Record<SpriteAnimName, HTMLImageElement>;
  for (const name of Object.keys(SPRITE_ANIMS) as SpriteAnimName[]) {
    const img = new Image();
    img.src = SPRITE_ANIMS[name].src;
    images[name] = img;
  }
  return images;
}

interface FighterTheme {
  cx: number;
  facing: 1 | -1;
  hueRotateDeg: number;
  bobPhase: number;
}

interface FighterPose {
  lean: number;
  knock: number;
  crouch: number;
  flash: number;
}

interface SpriteState {
  anim: SpriteAnimName;
  frame: number;
  timer: number;
}

export type FighterSide = 'player' | 'enemy';
export type AnimKind = 'attack' | 'block' | 'counter' | 'hit';

const PLAYER_THEME: FighterTheme = { cx: 104, facing: 1, hueRotateDeg: 222, bobPhase: 0 };
const ENEMY_THEME: FighterTheme = { cx: 216, facing: -1, hueRotateDeg: 0, bobPhase: Math.PI };

export class PixelArena {
  private ctx: CanvasRenderingContext2D;
  private clock = 0;
  private bgImage = new Image();
  private playerPose: FighterPose = { lean: 0, knock: 0, crouch: 0, flash: 0 };
  private enemyPose: FighterPose = { lean: 0, knock: 0, crouch: 0, flash: 0 };
  private playerSprite: SpriteState = { anim: 'idle', frame: 0, timer: 0 };
  private enemySprite: SpriteState = { anim: 'idle', frame: 0, timer: 0 };
  private playerImages = loadSpriteImages();
  private enemyImages = loadSpriteImages();

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contesto 2D non disponibile per l\'arena pixel art.');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.bgImage.src = BG_SRC;
  }

  tick(dtSeconds: number) {
    this.clock += dtSeconds;
    this.advanceSprite(this.playerSprite, dtSeconds);
    this.advanceSprite(this.enemySprite, dtSeconds);
    this.draw();
  }

  private advanceSprite(sprite: SpriteState, dt: number) {
    const def = SPRITE_ANIMS[sprite.anim];
    sprite.timer += dt;
    const frameDuration = 1 / def.fps;
    while (sprite.timer >= frameDuration) {
      sprite.timer -= frameDuration;
      sprite.frame += 1;
      if (sprite.frame >= def.frames) {
        if (def.loop) {
          sprite.frame = 0;
        } else {
          sprite.frame = def.frames - 1;
          if (sprite.anim !== 'idle') {
            sprite.anim = 'idle';
            sprite.frame = 0;
          }
        }
      }
    }
  }

  playAnimation(side: FighterSide, kind: AnimKind) {
    const pose = side === 'player' ? this.playerPose : this.enemyPose;
    const sprite = side === 'player' ? this.playerSprite : this.enemySprite;

    if (kind === 'attack' || kind === 'counter') {
      sprite.anim = kind === 'counter' ? 'attack2' : 'attack1';
      sprite.frame = 0;
      sprite.timer = 0;
      gsap
        .timeline()
        .to(pose, { lean: 16, duration: 0.16, ease: 'power2.in' })
        .to(pose, { lean: 0, duration: 0.26, ease: 'power2.out' });
    } else if (kind === 'block') {
      gsap
        .timeline()
        .to(pose, { crouch: 1, duration: 0.12 })
        .to(pose, { crouch: 0, duration: 0.3 }, '+=0.15');
    } else if (kind === 'hit') {
      sprite.anim = 'hit';
      sprite.frame = 0;
      sprite.timer = 0;
      gsap
        .timeline()
        .to(pose, { knock: 10, flash: 1, duration: 0.08 })
        .to(pose, { knock: 0, duration: 0.32, ease: 'power2.out' }, '<')
        .to(pose, { flash: 0, duration: 0.32 }, '<');
    }
  }

  private draw() {
    this.drawBackground();
    this.drawFighter(PLAYER_THEME, this.playerPose, this.playerSprite, this.playerImages);
    this.drawFighter(ENEMY_THEME, this.enemyPose, this.enemySprite, this.enemyImages);
  }

  // ---------- sfondo ("Dojo Stage" di YPalmer, CC0) ----------

  private drawBackground() {
    const ctx = this.ctx;
    if (!this.bgImage.complete || this.bgImage.naturalWidth === 0) {
      ctx.fillStyle = '#10141f';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    ctx.drawImage(this.bgImage, BG_SKY_SRC_X, BG_SKY_RECT.y, BG_SKY_SRC_W, BG_SKY_RECT.h, 0, 0, W, H);

    ctx.drawImage(
      this.bgImage,
      BG_WALL_SRC_X,
      BG_WALL_RECT.y,
      BG_WALL_SRC_W,
      BG_WALL_RECT.h,
      0,
      BG_WALL_TOP,
      W,
      BG_WALL_DRAW_H,
    );

    // leggero scurimento verso il bordo inferiore, per dare profondità al
    // pavimento dove si muovono i combattenti
    const shade = ctx.createLinearGradient(0, H - 16, 0, H);
    shade.addColorStop(0, 'rgba(8, 6, 4, 0)');
    shade.addColorStop(1, 'rgba(8, 6, 4, 0.35)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, H - 16, W, 16);
  }

  // ---------- combattenti ----------

  private drawFighter(
    theme: FighterTheme,
    pose: FighterPose,
    sprite: SpriteState,
    images: Record<SpriteAnimName, HTMLImageElement>,
  ) {
    const ctx = this.ctx;
    const img = images[sprite.anim];
    if (!img.complete || img.naturalWidth === 0) return;

    const bob = Math.sin(this.clock * 2 + theme.bobPhase) * 1.2;
    const groundY = FIGHTER_GROUND_Y + bob;
    const x = theme.cx + theme.facing * (pose.lean + pose.knock);
    const squash = 1 - pose.crouch * 0.12;

    const drawH = 96 * squash;
    const drawW = 96;
    const srcX = sprite.frame * SPRITE_FRAME;

    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(theme.facing * (drawW / SPRITE_FRAME), drawH / SPRITE_FRAME);
    if (theme.hueRotateDeg !== 0) ctx.filter = `hue-rotate(${theme.hueRotateDeg}deg) saturate(1.15)`;
    ctx.drawImage(img, srcX, 0, SPRITE_FRAME, SPRITE_FRAME, -SPRITE_FRAME / 2, -SPRITE_FRAME * SPRITE_FOOT_ANCHOR, SPRITE_FRAME, SPRITE_FRAME);
    ctx.restore();

    if (pose.flash > 0.02) {
      ctx.save();
      ctx.translate(x, groundY);
      ctx.scale(theme.facing * (drawW / SPRITE_FRAME), drawH / SPRITE_FRAME);
      ctx.globalAlpha = pose.flash;
      ctx.globalCompositeOperation = 'source-atop';
      ctx.drawImage(img, srcX, 0, SPRITE_FRAME, SPRITE_FRAME, -SPRITE_FRAME / 2, -SPRITE_FRAME * SPRITE_FOOT_ANCHOR, SPRITE_FRAME, SPRITE_FRAME);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-SPRITE_FRAME / 2, -SPRITE_FRAME * SPRITE_FOOT_ANCHOR, SPRITE_FRAME, SPRITE_FRAME);
      ctx.restore();
    }
  }
}
