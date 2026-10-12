// Sfondo in pixel art disegnato a runtime su un canvas a bassa risoluzione,
// ingrandito con pixel netti via CSS (image-rendering: pixelated).
// Composizione originale ispirata alla densità/atmosfera di una via del
// mercato cinese al tramonto (stesso mood dello stage di Chun-Li in SF2:
// facciate di negozi, insegne, oggetti appesi, gente, animali in gabbia) —
// nessun asset Capcom riprodotto: palette, insegne e sprite sono originali.

const W = 320;
const H = 180;
const STREET_Y = 140;

const SKY_BANDS = [
  '#140826',
  '#1d0e35',
  '#2a1544',
  '#3a1e4d',
  '#55254f',
  '#7a2f4f',
  '#a63d4c',
  '#d1553f',
  '#ef7a3c',
  '#f9a94a',
];
const SKY_H = 118;

interface ShopConfig {
  x: number;
  width: number;
  roofTop: number;
  wall: string;
  wallDark: string;
  roof: string;
  awningA: string;
  awningB: string;
  sign: string;
  kind: 'butcher' | 'teahouse' | 'general' | 'barber';
  litWindow: 0 | 1 | 2;
}

const SHOPS: ShopConfig[] = [
  { x: -12, width: 94, roofTop: 66, wall: '#3a2230', wallDark: '#2a1824', roof: '#140b1e', awningA: '#c23b3b', awningB: '#e8d9b0', sign: '#c23b3b', kind: 'butcher', litWindow: 1 },
  { x: 76, width: 88, roofTop: 78, wall: '#1f2f36', wallDark: '#152025', roof: '#0f1a1e', awningA: '#2f8f8a', awningB: '#e8d9b0', sign: '#2f8f8a', kind: 'teahouse', litWindow: 0 },
  { x: 158, width: 82, roofTop: 70, wall: '#241f33', wallDark: '#191526', roof: '#120f1e', awningA: '#c9962f', awningB: '#e8d9b0', sign: '#c9962f', kind: 'general', litWindow: 2 },
  { x: 234, width: 98, roofTop: 80, wall: '#2a2a1c', wallDark: '#1c1c12', roof: '#141408', awningA: '#2a4fa0', awningB: '#e8d9b0', sign: '#b5342f', kind: 'barber', litWindow: 1 },
];

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface Bulb {
  x: number;
  y: number;
  phase: number;
}

interface Pebble {
  x: number;
  y: number;
  w: number;
  tone: string;
}

interface Bird {
  x: number;
  y: number;
  speed: number;
  phase: number;
}

export class PixelBackdrop {
  private ctx: CanvasRenderingContext2D;
  private clock = 0;
  private clouds: Cloud[];
  private bulbs: Bulb[];
  private pebbles: Pebble[];
  private stains: { x: number; y: number; w: number; h: number }[];
  private birds: Bird[];

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contesto 2D non disponibile per lo sfondo pixel art.');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;

    this.clouds = [
      { x: 20, y: 14, w: 30, speed: 1.8 },
      { x: 140, y: 8, w: 24, speed: 1.3 },
      { x: 230, y: 20, w: 26, speed: 2.1 },
    ];

    this.bulbs = Array.from({ length: 9 }, (_, i) => ({
      x: 40 + i * 30,
      y: 54 + Math.sin(i * 1.3) * 4,
      phase: i * 0.9,
    }));

    this.pebbles = Array.from({ length: 26 }, (_, i) => {
      const seed = i * 37.13;
      return {
        x: (seed * 13) % W,
        y: STREET_Y + 6 + ((seed * 7) % (H - STREET_Y - 10)),
        w: 1 + Math.floor((seed * 3) % 3),
        tone: i % 3 === 0 ? '#8a7560' : i % 3 === 1 ? '#5c4a3c' : '#a68a6c',
      };
    });

    this.stains = [
      { x: 30, y: STREET_Y + 18, w: 26, h: 6 },
      { x: 140, y: STREET_Y + 24, w: 34, h: 7 },
      { x: 250, y: STREET_Y + 16, w: 22, h: 5 },
    ];

    this.birds = [
      { x: -10, y: 26, speed: 9, phase: 0 },
      { x: -40, y: 34, speed: 8, phase: 1.4 },
    ];
  }

  tick(dtSeconds: number) {
    this.clock += dtSeconds;
    this.draw();
  }

  private draw() {
    this.drawSky();
    this.drawMountains();
    this.drawBirds();
    this.drawClouds();
    for (const shop of SHOPS) this.drawShop(shop);
    this.drawUtilityLines();
    this.drawStreetLamp();
    this.drawGround();
    this.drawForegroundProps();
    this.drawSmoke();
  }

  // ---------- cielo e sfondo lontano ----------

  private drawSky() {
    const ctx = this.ctx;
    const bandHeight = SKY_H / SKY_BANDS.length;
    SKY_BANDS.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, Math.floor(i * bandHeight), W, Math.ceil(bandHeight) + 1);
    });

    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(W / 2, 64, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawMountains() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(70, 45, 70, 0.55)';
    const points = [0, 10, 30, 14, 20, 60, 8, 100, 18, 180, 12];
    let x = 0;
    ctx.beginPath();
    ctx.moveTo(0, 100);
    for (let i = 0; i < points.length; i += 2) {
      x = points[i + 1] !== undefined ? (i / points.length) * W : W;
    }
    // profilo di colline sfumate, a gradini (niente curve morbide: resta pixel art)
    const ridgeY = 96;
    const step = 20;
    let rising = true;
    for (let px = 0; px <= W; px += step) {
      const h = rising ? 8 : 4;
      ctx.fillRect(px, ridgeY - h, step + 1, h + 24);
      rising = !rising;
    }
  }

  private drawBirds() {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(20, 10, 20, 0.55)';
    ctx.lineWidth = 1;
    for (const bird of this.birds) {
      bird.x += bird.speed * (1 / 60);
      if (bird.x > W + 10) bird.x = -10;
      const flap = Math.sin(this.clock * 8 + bird.phase) * 2;
      const x = Math.floor(bird.x);
      const y = Math.floor(bird.y);
      ctx.beginPath();
      ctx.moveTo(x - 3, y + flap);
      ctx.lineTo(x, y - 2);
      ctx.lineTo(x + 3, y + flap);
      ctx.stroke();
    }
  }

  private drawClouds() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255, 220, 190, 0.3)';
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * (1 / 60);
      if (cloud.x > W + cloud.w) cloud.x = -cloud.w;
      const x = Math.floor(cloud.x);
      const y = Math.floor(cloud.y);
      ctx.fillRect(x, y, cloud.w, 3);
      ctx.fillRect(x + cloud.w * 0.2, y - 3, cloud.w * 0.6, 3);
    }
  }

  // ---------- facciate dei negozi ----------

  private drawShop(cfg: ShopConfig) {
    const ctx = this.ctx;
    const { x, width, roofTop, wall, wallDark, roof } = cfg;
    const eaveY = roofTop + 9;
    const upperH = 30;
    const groundTopY = eaveY + upperH;

    // tetto a gradini
    ctx.fillStyle = roof;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const inset = Math.floor((i / steps) * (width / 2.2));
      ctx.fillRect(x + inset, roofTop + i * 1.6, width - inset * 2, 3);
    }
    ctx.fillRect(x - 5, eaveY - 2, width + 10, 3);

    // piano superiore
    ctx.fillStyle = wall;
    ctx.fillRect(x, eaveY, width, upperH);
    this.drawWindows(cfg, eaveY, upperH);

    // piano terra
    ctx.fillStyle = wallDark;
    ctx.fillRect(x, groundTopY, width, STREET_Y - groundTopY);

    this.drawAwning(cfg, groundTopY);
    this.drawSign(cfg, groundTopY);
    this.drawDoorway(cfg, groundTopY);
    this.drawShopDecor(cfg, groundTopY);
  }

  private drawWindows(cfg: ShopConfig, eaveY: number, upperH: number) {
    const ctx = this.ctx;
    const slots = 3;
    const slotW = cfg.width / slots;
    for (let i = 0; i < slots; i++) {
      const wx = cfg.x + i * slotW + slotW / 2 - 7;
      const wy = eaveY + upperH / 2 - 7;
      const lit = cfg.litWindow === i;
      ctx.fillStyle = '#4a3a2a';
      ctx.fillRect(wx - 2, wy - 2, 18, 18);
      ctx.fillStyle = lit ? '#f3b35c' : '#141022';
      ctx.fillRect(wx, wy, 14, 14);
      if (lit) {
        ctx.fillStyle = 'rgba(243, 179, 92, 0.25)';
        ctx.fillRect(wx - 4, wy - 4, 22, 22);
      }
      ctx.fillStyle = '#4a3a2a';
      ctx.fillRect(wx + 6, wy, 2, 14);
    }
  }

  private drawAwning(cfg: ShopConfig, groundTopY: number) {
    const ctx = this.ctx;
    const y = groundTopY;
    const stripeW = 8;
    for (let sx = 0; sx < cfg.width; sx += stripeW) {
      ctx.fillStyle = Math.floor(sx / stripeW) % 2 === 0 ? cfg.awningA : cfg.awningB;
      ctx.fillRect(cfg.x + sx, y, Math.min(stripeW, cfg.width - sx), 5);
    }
    // bordo a denti di sega
    for (let sx = 0; sx < cfg.width; sx += 6) {
      ctx.fillStyle = Math.floor(sx / 6) % 2 === 0 ? cfg.awningA : cfg.awningB;
      ctx.fillRect(cfg.x + sx, y + 5, 4, 3);
    }
  }

  private drawSign(cfg: ShopConfig, groundTopY: number) {
    const ctx = this.ctx;
    const signW = Math.min(36, cfg.width - 10);
    const sx = cfg.x + cfg.width / 2 - signW / 2;
    const sy = groundTopY - 14;
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(sx - 2, sy - 2, signW + 4, 14);
    ctx.fillStyle = cfg.sign;
    ctx.fillRect(sx, sy, signW, 10);
    // marchio astratto (non testo leggibile): un paio di tratti decisi
    ctx.fillStyle = '#f3e7c8';
    ctx.fillRect(sx + 4, sy + 3, signW - 8, 2);
    ctx.fillRect(sx + signW / 2 - 1, sy + 1, 2, 8);
  }

  private drawDoorway(cfg: ShopConfig, groundTopY: number) {
    const ctx = this.ctx;
    const doorW = 18;
    const dx = cfg.x + cfg.width / 2 - doorW / 2;
    ctx.fillStyle = '#0d0810';
    ctx.fillRect(dx, groundTopY + 8, doorW, STREET_Y - groundTopY - 8);
    ctx.fillStyle = 'rgba(243, 179, 92, 0.18)';
    ctx.fillRect(dx, groundTopY + 8, doorW, 4);
  }

  private drawShopDecor(cfg: ShopConfig, groundTopY: number) {
    const ctx = this.ctx;
    const hookY = groundTopY + 7;

    if (cfg.kind === 'butcher') {
      const spots = [cfg.x + 10, cfg.x + 22, cfg.x + cfg.width - 16];
      for (const hx of spots) {
        const sway = Math.sin(this.clock * 1.6 + hx) * 1;
        ctx.fillStyle = '#5a3a28';
        ctx.fillRect(hx, hookY - 4, 1, 4);
        ctx.fillStyle = '#8a2a24';
        ctx.fillRect(hx - 2 + sway, hookY, 5, 10);
        ctx.fillStyle = '#b5493a';
        ctx.fillRect(hx - 1 + sway, hookY + 1, 3, 6);
      }
    }

    if (cfg.kind === 'teahouse') {
      const spots = [cfg.x + 14, cfg.x + cfg.width - 18];
      for (const hx of spots) this.drawLantern(hx, hookY + 10, hx);
    }

    if (cfg.kind === 'general') {
      let bx = cfg.x + 6;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#6b4a2e';
        ctx.fillRect(bx, STREET_Y - 12, 12, 12);
        ctx.strokeStyle = '#3a2718';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, STREET_Y - 11.5, 11, 11);
        bx += 15;
      }
    }

    if (cfg.kind === 'barber') {
      const px = cfg.x + cfg.width - 14;
      ctx.fillStyle = '#1c1a28';
      ctx.fillRect(px - 2, groundTopY - 6, 6, STREET_Y - groundTopY + 6);
      const stripeH = 4;
      const offset = Math.floor((this.clock * 14) % stripeH);
      for (let sy = groundTopY - 4 - stripeH; sy < STREET_Y - 4; sy += stripeH) {
        const t = ((sy + offset) / stripeH) % 3;
        ctx.fillStyle = t < 1 ? '#c23b3b' : t < 2 ? '#e8e2d4' : '#2a4fa0';
        ctx.fillRect(px - 1, sy, 4, stripeH - 1);
      }
      ctx.fillStyle = '#e8e2d4';
      ctx.fillRect(px - 3, groundTopY - 8, 8, 3);
    }
  }

  private drawLantern(x: number, y: number, phaseSeed: number) {
    const ctx = this.ctx;
    const sway = Math.sin(this.clock * 1.4 + phaseSeed) * 2.4;
    const flicker = 0.5 + Math.sin(this.clock * 6 + phaseSeed) * 0.15;
    const lx = x + sway;

    ctx.fillStyle = `rgba(255, 138, 61, ${flicker * 0.45})`;
    ctx.fillRect(lx - 6, y - 7, 12, 11);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillRect(lx - 3, y - 5, 6, 7);
    ctx.fillStyle = '#ff8a3d';
    ctx.fillRect(lx - 2, y - 4, 4, 5);
    ctx.fillStyle = '#2a1810';
    ctx.fillRect(lx - 1, y - 5, 2, 1);
    ctx.fillRect(lx - 1, y + 2, 2, 1);
  }

  // ---------- impianto elettrico di strada ----------

  private drawUtilityLines() {
    const ctx = this.ctx;
    const poleXs = [36, 282];
    const poleTop = 44;
    for (const px of poleXs) {
      ctx.fillStyle = '#1c1420';
      ctx.fillRect(px, poleTop, 3, STREET_Y - poleTop);
      ctx.fillRect(px - 7, poleTop + 4, 17, 2);
    }

    ctx.strokeStyle = '#1c1420';
    ctx.lineWidth = 1;
    const sag = 10;
    const segments = 16;
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = poleXs[0] + t * (poleXs[1] - poleXs[0]);
      const y = poleTop + 5 + Math.sin(t * Math.PI) * sag;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    for (const bulb of this.bulbs) {
      const t = (bulb.x - 40) / ((9 - 1) * 30);
      const y = poleTop + 5 + Math.sin(Math.min(Math.max(t, 0), 1) * Math.PI) * sag + 4;
      const flicker = 0.5 + Math.sin(this.clock * 5 + bulb.phase) * 0.3;
      ctx.fillStyle = `rgba(255, 221, 136, ${0.5 + flicker * 0.4})`;
      ctx.fillRect(bulb.x - 1, y, 3, 3);
    }
  }

  private drawStreetLamp() {
    const ctx = this.ctx;
    const x = 304;
    const baseY = STREET_Y;
    const topY = 86;
    const flicker = 0.6 + Math.sin(this.clock * 4.5) * 0.2;

    ctx.fillStyle = `rgba(255, 207, 122, ${flicker * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, topY + 4, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1c1a28';
    ctx.fillRect(x - 1, topY, 2, baseY - topY);
    ctx.fillRect(x - 5, topY - 4, 10, 4);
    ctx.fillStyle = `rgba(255, 207, 122, ${0.7 + flicker * 0.3})`;
    ctx.fillRect(x - 3, topY - 2, 6, 4);
  }

  // ---------- strada e primo piano ----------

  private drawGround() {
    const ctx = this.ctx;
    ctx.fillStyle = '#3a2f26';
    ctx.fillRect(0, STREET_Y, W, H - STREET_Y);
    ctx.fillStyle = '#332922';
    for (const s of this.stains) ctx.fillRect(s.x, s.y, s.w, s.h);
    for (const p of this.pebbles) {
      ctx.fillStyle = p.tone;
      ctx.fillRect(p.x, p.y, p.w, 1.5);
    }
    // sfuma verso il colore del pavimento 3D nelle ultime righe
    const fade = ctx.createLinearGradient(0, H - 18, 0, H);
    fade.addColorStop(0, 'rgba(58, 47, 38, 0)');
    fade.addColorStop(1, 'rgba(42, 34, 28, 0.95)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, H - 18, W, 18);
  }

  private drawForegroundProps() {
    const ctx = this.ctx;

    // gabbia con piccolo animale (dondolio lieve)
    const cageX = 212;
    const bob = Math.sin(this.clock * 2.2) * 1;
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 1;
    ctx.strokeRect(cageX, STREET_Y - 11, 14, 11);
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cageX + i * 3.5, STREET_Y - 11);
      ctx.lineTo(cageX + i * 3.5, STREET_Y);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a6a52';
    ctx.fillRect(cageX + 4, STREET_Y - 6 + bob, 6, 5);

    // venditore dietro il bancone (macelleria) con braccio animato
    const vx = 30;
    const chop = Math.floor(this.clock * 2) % 2 === 0 ? 0 : 2;
    ctx.fillStyle = '#2a4a5a';
    ctx.fillRect(vx, STREET_Y - 20, 8, 14);
    ctx.fillStyle = '#e0b48c';
    ctx.fillRect(vx + 1, STREET_Y - 24, 6, 5);
    ctx.fillStyle = '#2a4a5a';
    ctx.fillRect(vx + 6, STREET_Y - 18 - chop, 5, 3);

    // cliente seduto (teahouse)
    const cx = 108;
    ctx.fillStyle = '#5a3a2e';
    ctx.fillRect(cx, STREET_Y - 6, 10, 6);
    ctx.fillStyle = '#7a5a46';
    ctx.fillRect(cx + 1, STREET_Y - 14, 8, 9);
    ctx.fillStyle = '#e0b48c';
    ctx.fillRect(cx + 2, STREET_Y - 18, 6, 5);

    // bambino con leggero dondolio (general store)
    const kx = 196;
    const kidBob = Math.sin(this.clock * 2.6) * 1.2;
    ctx.fillStyle = '#b5493a';
    ctx.fillRect(kx, STREET_Y - 12 + kidBob, 6, 9);
    ctx.fillStyle = '#e0b48c';
    ctx.fillRect(kx + 1, STREET_Y - 16 + kidBob, 4, 4);

    // stendino con panni che sventolano, tra due facciate
    const lineX1 = 118;
    const lineX2 = 150;
    const lineY = 58;
    ctx.strokeStyle = '#3a2f26';
    ctx.beginPath();
    ctx.moveTo(lineX1, lineY);
    ctx.lineTo(lineX2, lineY + 2);
    ctx.stroke();
    this.drawCloth(lineX1 + 8, lineY, '#9ab6c9');
    this.drawCloth(lineX1 + 18, lineY + 1, '#d9c27a');
  }

  private drawCloth(x: number, y: number, color: string) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    const sway = Math.sin(this.clock * 2.4 + x) * 1.4;
    ctx.fillRect(x + sway, y, 7, 10);
  }

  private drawSmoke() {
    const ctx = this.ctx;
    const originX = 44;
    const originY = STREET_Y - 2;
    for (let i = 0; i < 4; i++) {
      const t = ((this.clock * 0.6 + i * 0.27) % 1);
      const y = originY - t * 26;
      const x = originX + Math.sin(this.clock * 1.5 + i) * 3;
      const alpha = 0.3 * (1 - t);
      ctx.fillStyle = `rgba(200, 190, 185, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 2 + t * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
