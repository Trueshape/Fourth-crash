import * as THREE from 'three';
import gsap from 'gsap';

export type FighterSide = 'player' | 'enemy';
export type AnimKind = 'attack' | 'block' | 'counter' | 'hit';

export class ArenaScene {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private player: THREE.Mesh;
  private enemy: THREE.Mesh;
  private clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    // sfondo trasparente: lo sfondo pixel art (#backdrop) si vede dietro la scena;
    // la nebbia riprende il colore caldo dell'orizzonte dipinto per fondersi con esso.
    this.scene.fog = new THREE.Fog(0x7a3f3a, 8, 19);

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 2.2, 7);
    this.camera.lookAt(0, 1.1, 0);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ color: 0x14182a, roughness: 0.9 }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(14, 28, 0x2a3050, 0x1a1e30);
    grid.position.y = 0.01;
    this.scene.add(grid);

    this.scene.add(new THREE.AmbientLight(0x404060, 1.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 6, 4);
    this.scene.add(key);
    const rim = new THREE.PointLight(0x5566ff, 2, 12);
    rim.position.set(0, 3, -3);
    this.scene.add(rim);

    this.player = this.makeFighter(0x4da3ff);
    this.player.position.set(-2.2, 1.0, 0);
    this.scene.add(this.player);

    this.enemy = this.makeFighter(0xff5a5a);
    this.enemy.position.set(2.2, 1.0, 0);
    this.enemy.rotation.y = Math.PI;
    this.scene.add(this.enemy);

    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  private makeFighter(color: number): THREE.Mesh {
    return new THREE.Mesh(
      new THREE.CapsuleGeometry(0.5, 1.1, 4, 12),
      new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.1, emissive: color, emissiveIntensity: 0.15 }),
    );
  }

  private resize() {
    const canvas = this.renderer.domElement;
    const parent = canvas.parentElement ?? document.body;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private tick() {
    const t = this.clock.getElapsedTime();
    this.player.position.y = 1.0 + Math.sin(t * 2) * 0.03;
    this.enemy.position.y = 1.0 + Math.sin(t * 2 + Math.PI) * 0.03;
    this.renderer.render(this.scene, this.camera);
  }

  playAnimation(side: FighterSide, kind: AnimKind) {
    const mesh = side === 'player' ? this.player : this.enemy;
    const dir = side === 'player' ? 1 : -1;
    const baseX = side === 'player' ? -2.2 : 2.2;

    if (kind === 'attack' || kind === 'counter') {
      gsap
        .timeline()
        .to(mesh.position, { x: baseX + dir * 1.1, duration: 0.18, ease: 'power2.in' })
        .to(mesh.position, { x: baseX, duration: 0.25, ease: 'power2.out' });
    } else if (kind === 'block') {
      gsap
        .timeline()
        .to(mesh.scale, { x: 1.12, y: 0.92, duration: 0.12 })
        .to(mesh.scale, { x: 1, y: 1, duration: 0.25 });
    } else if (kind === 'hit') {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      gsap
        .timeline()
        .to(mesh.position, { x: baseX - dir * 0.35, duration: 0.1 })
        .to(mat, { emissiveIntensity: 1, duration: 0.08 }, '<')
        .to(mesh.position, { x: baseX, duration: 0.3, ease: 'power2.out' })
        .to(mat, { emissiveIntensity: 0.15, duration: 0.3 }, '<');
    }
  }
}
