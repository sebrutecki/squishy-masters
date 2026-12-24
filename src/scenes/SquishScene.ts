import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { backdrop, burst, sunburst } from '../fx';
import { hires } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { addSvg } from '../texture';
import { button, label, panel, say } from '../ui';

const ART = 560; // rozmiar rysunku
const PAD = 130; // zapas wokół na rozciąganie
const SIZE = ART + PAD * 2;
const N = 10; // gęstość siatki
const SHOWN = 700; // rozmiar płótna na ekranie
const CX = 640;
const CY = 390;

interface Vertex {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}
interface Grab {
  x: number; // punkt chwytu na płótnie
  y: number;
  dx: number; // jak daleko pociągnięto
  dy: number;
  held: number; // ms
  last: number; // rozciągnięcie przy ostatnim dźwięku
}

/** Zabawa squishy: ściskanie, ciągnięcie i merdanie, także kilkoma palcami. */
export class SquishScene extends Phaser.Scene {
  private id = '';
  private verts: Vertex[] = [];
  private grabs = new Map<number, Grab>();
  private canvas!: Phaser.Textures.CanvasTexture;
  private toy!: Phaser.GameObjects.Image;
  private source?: HTMLImageElement;
  private faces: HTMLImageElement[] = [];
  private moving = true;

  constructor() {
    super('squish');
  }

  init(data: { id: string }) {
    this.id = data.id;
  }

  create() {
    hires(this);
    this.grabs.clear();
    this.source = undefined;
    this.moving = true;
    const q = SQUISHY_LIST.find((s) => s.id === this.id) ?? SQUISHY_LIST[0];

    backdrop(this, 0xffd9ec);
    sunburst(this, CX, CY, 520, 0xffffff, 0.4);
    panel(this, 640, 60, 560, 84);
    label(this, 640, 60, q.name, 48);
    button(this, 1210, 60, 90, 84, () => this.scene.start('cabinet', { id: this.id })).add(label(this, 0, 0, '✕', 44));
    label(this, 640, 690, 'Ściskaj, ciągnij i merdaj!', 30);

    const owned = SQUISHY_LIST.filter((s) => session.save.squishies.includes(s.id)).map((s) => s.id);
    if (owned.length > 1) {
      [-1, 1].forEach((dir) =>
        button(this, 640 + dir * 510, 390, 130, 150, () => {
          const next = owned[(owned.indexOf(this.id) + dir + owned.length) % owned.length];
          this.scene.restart({ id: next });
        }).add(label(this, 0, 0, dir < 0 ? '◀' : '▶', 60)),
      );
    }

    this.verts = [];
    for (let j = 0; j <= N; j++) {
      for (let i = 0; i <= N; i++) this.verts.push({ x: (i * ART) / N, y: (j * ART) / N, ox: 0, oy: 0, vx: 0, vy: 0 });
    }

    if (this.textures.exists('squish-canvas')) this.textures.remove('squish-canvas');
    this.canvas = this.textures.createCanvas('squish-canvas', SIZE, SIZE)!;
    this.toy = this.add.image(CX, CY, 'squish-canvas').setDisplaySize(SHOWN, SHOWN);
    void this.loadFaces(q.svg, q.wink);

    this.input.addPointer(3);
    this.input.on('pointerdown', this.grab, this);
    this.input.on('pointermove', this.drag, this);
    this.input.on('pointerup', this.release, this);
    this.input.on('pointerupoutside', this.release, this);
    say(`Squishy ${q.name}! Ściśnij mnie!`);
  }

  private async loadFaces(...svgs: string[]) {
    const id = this.id;
    this.faces = [];
    for (const [i, svg] of svgs.entries()) {
      const key = `${id}-big${i}`;
      if (!this.textures.exists(key)) {
        await addSvg(this.textures, key, svg.replace(/width="\d+" height="\d+"/, `width="${ART}" height="${ART}"`));
      }
      this.faces[i] = this.textures.get(key).getSourceImage() as HTMLImageElement;
    }
    if (id !== this.id || !this.sys.isActive()) return;
    this.source = this.faces[0];
    this.moving = true;
  }

  private toCanvas(p: Phaser.Input.Pointer) {
    const at = this.cameras.main.getWorldPoint(p.x, p.y);
    const k = SIZE / SHOWN;
    return { x: (at.x - (CX - SHOWN / 2)) * k - PAD, y: (at.y - (CY - SHOWN / 2)) * k - PAD };
  }

  private grab(p: Phaser.Input.Pointer) {
    const { x, y } = this.toCanvas(p);
    if (Phaser.Math.Distance.Between(x, y, ART / 2, ART / 2) > ART * 0.52) return;
    this.grabs.set(p.id, { x, y, dx: 0, dy: 0, held: 0, last: 0 });
    this.source = this.faces[1] ?? this.source; // mruga, gdy go dotykasz
    play(Math.random() > 0.5 ? 'squish' : 'squeak', 0.85 + Math.random() * 0.4);
    burst(this, this.cameras.main.getWorldPoint(p.x, p.y).x, this.cameras.main.getWorldPoint(p.x, p.y).y, 6, 80, ['p-heart']);
  }

  private drag(p: Phaser.Input.Pointer) {
    const g = this.grabs.get(p.id);
    if (!g) return;
    const { x, y } = this.toCanvas(p);
    let dx = x - g.x;
    let dy = y - g.y;
    const len = Math.hypot(dx, dy);
    if (len > 230) {
      dx *= 230 / len;
      dy *= 230 / len;
    }
    g.dx = dx;
    g.dy = dy;
    const stretch = Math.hypot(dx, dy);
    if (Math.abs(stretch - g.last) > 55) {
      g.last = stretch;
      play('squeak', 0.6 + stretch / 260);
    }
  }

  private release(p: Phaser.Input.Pointer) {
    const g = this.grabs.get(p.id);
    if (!g) return;
    this.grabs.delete(p.id);
    if (!this.grabs.size) this.source = this.faces[0] ?? this.source;
    const stretch = Math.hypot(g.dx, g.dy);
    if (stretch > 70) {
      play('boing', 0.8 + stretch / 400);
      burst(this, CX, CY, 16, 340);
      if (Math.random() > 0.6) say(Phaser.Utils.Array.GetRandom(['Hihi, to łaskocze!', 'Juhuuu!', 'Jeszcze raz!']));
    } else {
      play('pop');
    }
    this.moving = true;
  }

  update(time: number, delta: number) {
    // oddycha, gdy nikt go nie dotyka
    const breath = this.grabs.size ? 0 : Math.sin(time / 420) * 0.015;
    const base = SHOWN / SIZE;
    this.toy.setScale(base * (1 - breath), base * (1 + breath));

    if (!this.source || !(this.moving || this.grabs.size)) return;
    const held = this.grabs.size > 0;
    for (const g of this.grabs.values()) g.held += delta;
    const stiffness = held ? 0.24 : 0.11;
    const damping = held ? 0.3 : 0.085; // puszczony długo się trzęsie
    let energy = 0;

    for (const v of this.verts) {
      let tx = 0;
      let ty = 0;
      for (const g of this.grabs.values()) {
        const rx = v.x - g.x;
        const ry = v.y - g.y;
        const dist = Math.hypot(rx, ry) || 1;
        const near = Math.exp(-(dist * dist) / (2 * 130 * 130));
        const press = Math.min(1, g.held / 120) * 85 * (dist / 130) * near; // wgniecenie pod palcem
        tx += g.dx * near + (rx / dist) * press;
        ty += g.dy * near + (ry / dist) * press;
      }
      v.vx += (tx - v.ox) * stiffness - v.vx * damping;
      v.vy += (ty - v.oy) * stiffness - v.vy * damping;
      v.ox += v.vx;
      v.oy += v.vy;
      energy += Math.abs(v.vx) + Math.abs(v.vy);
    }
    this.moving = held || energy > 1;
    if (!this.moving) for (const v of this.verts) v.ox = v.oy = v.vx = v.vy = 0;
    this.draw();
  }

  private draw() {
    const ctx = this.canvas.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    const at = (i: number, j: number) => this.verts[j * (N + 1) + i];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        this.triangle(ctx, at(i, j), at(i + 1, j), at(i, j + 1));
        this.triangle(ctx, at(i + 1, j + 1), at(i, j + 1), at(i + 1, j));
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.canvas.refresh();
  }

  /** Rysuje jeden trójkąt rysunku rozciągnięty do nowych wierzchołków. */
  private triangle(ctx: CanvasRenderingContext2D, a: Vertex, b: Vertex, c: Vertex) {
    const u = [a, b, c].map((p) => p.x + p.ox + PAD);
    const w = [a, b, c].map((p) => p.y + p.oy + PAD);
    const den = a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y);
    const solve = (p: number[]) => [
      (p[0] * (b.y - c.y) + p[1] * (c.y - a.y) + p[2] * (a.y - b.y)) / den,
      (p[0] * (c.x - b.x) + p[1] * (a.x - c.x) + p[2] * (b.x - a.x)) / den,
      (p[0] * (b.x * c.y - c.x * b.y) + p[1] * (c.x * a.y - a.x * c.y) + p[2] * (a.x * b.y - b.x * a.y)) / den,
    ];
    const [m11, m21, dx] = solve(u);
    const [m12, m22, dy] = solve(w);
    const mx = (u[0] + u[1] + u[2]) / 3;
    const my = (w[0] + w[1] + w[2]) / 3;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      // minimalnie większy trójkąt zakrywa szwy
      const len = Math.hypot(u[i] - mx, w[i] - my) || 1;
      ctx.lineTo(u[i] + ((u[i] - mx) / len) * 1.2, w[i] + ((w[i] - my) / len) * 1.2);
    }
    ctx.closePath();
    ctx.clip();
    ctx.setTransform(m11, m12, m21, m22, dx, dy);
    ctx.drawImage(this.source!, 0, 0, ART, ART);
    ctx.restore();
  }
}
