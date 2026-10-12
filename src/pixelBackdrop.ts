// Sfondo in pixel art disegnato a runtime su un canvas a bassa risoluzione,
// ingrandito con pixel netti via CSS (image-rendering: pixelated).
// Ispirato all'atmosfera dello stage di Chun-Li in Street Fighter II
// (vicolo cinese al tramonto, Grande Muraglia, lanterne) — scena originale,
// non una riproduzione degli sprite Capcom.

const W = 256;
const H = 144;
const HORIZON = 92;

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
  '#ffce6b',
];

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface Lantern {
  x: number;
  y: number;
  phase: number;
}

interface Flag {
  x: number;
  y: number;
  h: number;
  phase: number;
  color: string;
}

export class PixelBackdrop {
  private ctx: CanvasRenderingContext2D;
  private clock = 0;
  private clouds: Cloud[];
  private lanterns: Lantern[];
  private flags: Flag[];

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Contesto 2D non disponibile per lo sfondo pixel art.');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;

    this.clouds = [
      { x: 20, y: 18, w: 34, speed: 2.2 },
      { x: 120, y: 10, w: 26, speed: 1.6 },
      { x: 200, y: 26, w: 30, speed: 2.8 },
      { x: 70, y: 34, w: 20, speed: 1.2 },
    ];

    this.lanterns = [
      { x: 60, y: 64, phase: 0 },
      { x: 92, y: 60, phase: 1.1 },
      { x: 164, y: 60, phase: 2.3 },
      { x: 196, y: 64, phase: 3.4 },
    ];

    this.flags = [
      { x: 18, y: 50, h: 14, phase: 0, color: '#e8c468' },
      { x: 232, y: 46, h: 16, phase: 1.7, color: '#6fb3ff' },
    ];
  }

  tick(dtSeconds: number) {
    this.clock += dtSeconds;
    this.draw();
  }

  private draw() {
    const ctx = this.ctx;
    this.drawSky();
    this.drawClouds();
    this.drawGreatWall();
    this.drawRooftops();
    this.drawFlags();
    this.drawLanterns();
    this.drawGroundFade();
    void ctx;
  }

  private drawSky() {
    const ctx = this.ctx;
    const bandHeight = HORIZON / SKY_BANDS.length;
    SKY_BANDS.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, Math.floor(i * bandHeight), W, Math.ceil(bandHeight) + 1);
    });

    // sole basso sull'orizzonte
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(W / 2, HORIZON - 4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SKY_BANDS[SKY_BANDS.length - 1];
    ctx.fillRect(W / 2 - 20, HORIZON - 4, 40, 10);
  }

  private drawClouds() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255, 220, 190, 0.35)';
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * (1 / 60);
      if (cloud.x > W + cloud.w) cloud.x = -cloud.w;
      const x = Math.floor(cloud.x);
      const y = Math.floor(cloud.y);
      const w = cloud.w;
      ctx.fillRect(x, y, w, 3);
      ctx.fillRect(x + w * 0.2, y - 3, w * 0.6, 3);
      ctx.fillRect(x + w * 0.1, y + 3, w * 0.8, 2);
    }
  }

  private drawGreatWall() {
    const ctx = this.ctx;
    ctx.fillStyle = '#241a3a';
    const ridgeY = HORIZON - 10;
    ctx.fillRect(0, ridgeY + 6, W, HORIZON - ridgeY);

    const toothW = 8;
    for (let x = 0; x < W; x += toothW) {
      const tall = Math.floor(x / toothW) % 2 === 0;
      ctx.fillRect(x, tall ? ridgeY : ridgeY + 4, toothW - 1, tall ? 10 : 6);
    }

    this.drawWatchtower(44, ridgeY - 14);
    this.drawWatchtower(188, ridgeY - 16);
  }

  private drawWatchtower(x: number, y: number) {
    const ctx = this.ctx;
    ctx.fillStyle = '#1c1430';
    ctx.fillRect(x, y, 14, 24);
    ctx.fillStyle = '#2d2048';
    ctx.fillRect(x - 3, y - 6, 20, 7);
  }

  private drawRooftops() {
    const ctx = this.ctx;
    ctx.fillStyle = '#171029';
    this.pagoda(30, HORIZON - 2, 46);
    this.pagoda(176, HORIZON - 4, 52);
    this.pagoda(104, HORIZON + 2, 40);
    void ctx;
  }

  private pagoda(cx: number, baseY: number, width: number) {
    const ctx = this.ctx;
    const roofH = 10;
    const bodyH = 20;
    // corpo
    ctx.fillRect(cx - width / 2 + 4, baseY - bodyH, width - 8, bodyH);
    // tetto a falde con gronde rialzate (sagoma a gradini, non illustrazione)
    for (let i = 0; i < roofH; i++) {
      const inset = Math.floor((i / roofH) * (width / 2));
      ctx.fillRect(cx - width / 2 + inset, baseY - bodyH - roofH + i, width - inset * 2, 2);
    }
    ctx.fillRect(cx - width / 2 - 4, baseY - bodyH - 2, 6, 3);
    ctx.fillRect(cx + width / 2 - 2, baseY - bodyH - 2, 6, 3);
  }

  private drawFlags() {
    const ctx = this.ctx;
    for (const flag of this.flags) {
      ctx.fillStyle = '#4a3f33';
      ctx.fillRect(flag.x, flag.y - flag.h, 1, flag.h + 6);

      ctx.fillStyle = flag.color;
      const cols = 10;
      const colW = 1.4;
      for (let c = 0; c < cols; c++) {
        const wave = Math.sin(this.clock * 3 + flag.phase + c * 0.6) * 1.6;
        ctx.fillRect(flag.x + 1 + c * colW, flag.y - flag.h + 2 + wave, colW + 0.5, 6);
      }
    }
  }

  private drawLanterns() {
    const ctx = this.ctx;
    for (const lantern of this.lanterns) {
      const sway = Math.sin(this.clock * 1.4 + lantern.phase) * 3;
      const flicker = 0.55 + Math.sin(this.clock * 6 + lantern.phase * 2) * 0.15;
      const x = lantern.x + sway;
      const y = lantern.y;

      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.fillStyle = '#3a2d22';
      ctx.fillRect(x, y - 10, 1, 10);

      ctx.fillStyle = `rgba(255, 138, 61, ${flicker * 0.5})`;
      ctx.fillRect(x - 6, y - 7, 12, 11);

      ctx.fillStyle = '#ff5a5a';
      ctx.fillRect(x - 3, y - 5, 6, 7);
      ctx.fillStyle = '#ff8a3d';
      ctx.fillRect(x - 2, y - 4, 4, 5);
      ctx.fillStyle = '#2a1810';
      ctx.fillRect(x - 1, y - 5, 2, 1);
      ctx.fillRect(x - 1, y + 2, 2, 1);
    }
  }

  private drawGroundFade() {
    const ctx = this.ctx;
    ctx.fillStyle = '#14182a';
    ctx.fillRect(0, HORIZON + 10, W, H - HORIZON - 10);
    ctx.fillStyle = 'rgba(20, 24, 42, 0.6)';
    ctx.fillRect(0, HORIZON, W, 10);
  }
}
