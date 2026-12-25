import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { label } from '../ui';

const SIDES = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

/** Labirynt: prowadź palcem do skarbu. */
export class MazeScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private open: Set<number>[] = []; // otwarte przejścia z każdego pola
  private at = 0;
  private cell = 100;
  private left = 0;
  private top = 0;
  private hero!: Phaser.GameObjects.Image;
  private trail!: Phaser.GameObjects.Graphics;
  private locked = false;

  constructor() {
    super('maze');
  }

  create() {
    this.frame('🗝️', session.player.difficulty.mazeRounds, 0xcdeeff, 0xa8e08a);
    label(this, 640, 135, 'Prowadź palcem do skarbu', 34);
    this.board = this.add.container(0, 0);
    this.input.on('pointerdown', this.follow, this);
    this.input.on('pointermove', this.follow, this);
    this.round();
  }

  /** Nowy labirynt: korytarze drążone od startu, więc zawsze jest droga. */
  private round() {
    const { mazeCols: cols, mazeRows: rows } = session.player.difficulty;
    this.board.removeAll(true);
    this.locked = false;
    this.at = 0;
    this.open = Array.from({ length: cols * rows }, () => new Set<number>());
    const seen = new Set([0]);
    const path = [0];
    while (path.length) {
      const here = path[path.length - 1];
      const next = SIDES.map(([dx, dy]) => [(here % cols) + dx, Math.floor(here / cols) + dy])
        .filter(([x, y]) => x >= 0 && x < cols && y >= 0 && y < rows)
        .map(([x, y]) => y * cols + x)
        .filter((n) => !seen.has(n));
      if (!next.length) {
        path.pop();
        continue;
      }
      const n = Phaser.Utils.Array.GetRandom(next);
      this.open[here].add(n);
      this.open[n].add(here);
      seen.add(n);
      path.push(n);
    }

    this.cell = Math.floor(Math.min(1100 / cols, 500 / rows));
    this.left = 640 - (cols * this.cell) / 2;
    this.top = 430 - (rows * this.cell) / 2;
    this.drawGarden(cols, rows);

    // meta: skrzynia skarbów w złotej poświacie
    const size = this.cell;
    const goal = this.centre(cols * rows - 1);
    const glow = this.add.circle(goal.x, goal.y, size * 0.34, 0xfff3a8, 0.9);
    this.tweens.add({ targets: glow, scale: 1.35, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
    const prize = label(this, goal.x, goal.y, '🎁', Math.round(size * 0.55)).setPadding(8);
    this.tweens.add({ targets: prize, angle: { from: -9, to: 9 }, duration: 480, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.trail = this.add.graphics();
    const start = this.centre(0);
    this.hero = avatar(this, start.x, start.y, session.look(), 'head', size * 0.85, size * 0.78);
    this.board.add([glow, prize, this.trail, this.hero]);
  }

  /** Ogród: piaskowe ścieżki w kratkę i grube żywopłoty z kwiatkami. */
  private drawGarden(cols: number, rows: number) {
    const size = this.cell;
    const w = cols * size;
    const h = rows * size;
    const thick = Math.max(20, size * 0.23);
    const g = this.add.graphics();
    g.fillStyle(0x3f7d3a, 0.25).fillRoundedRect(this.left - 14, this.top - 2, w + 28, h + 30, 30);
    g.fillStyle(0x8fd06a).fillRoundedRect(this.left - 18, this.top - 18, w + 36, h + 36, 30);
    for (let i = 0; i < cols * rows; i++) {
      const x = this.left + (i % cols) * size;
      const y = this.top + Math.floor(i / cols) * size;
      g.fillStyle(((i % cols) + Math.floor(i / cols)) % 2 ? 0xffedc2 : 0xfff5da).fillRect(x, y, size, size);
      const pebble = this.centre(i);
      g.fillStyle(0xe8cf98, 0.7).fillCircle(pebble.x - size * 0.22, pebble.y + size * 0.2, 4).fillCircle(pebble.x + size * 0.18, pebble.y - size * 0.24, 3);
    }

    const walls: [number, number, number, number][] = [
      [0, 0, w, 0],
      [0, h, w, h],
      [0, 0, 0, h],
      [w, 0, w, h],
    ];
    for (let i = 0; i < cols * rows; i++) {
      const x = (i % cols) * size;
      const y = Math.floor(i / cols) * size;
      if (i % cols < cols - 1 && !this.open[i].has(i + 1)) walls.push([x + size, y, x + size, y + size]);
      if (i + cols < cols * rows && !this.open[i].has(i + cols)) walls.push([x, y + size, x + size, y + size]);
    }
    // warstwami: cień, ciemna zieleń, jasny grzbiet
    const layer = (color: number, width: number, dy: number, alpha = 1) => {
      g.fillStyle(color, alpha);
      for (const [x1, y1, x2, y2] of walls) {
        const r = width / 2;
        g.fillRoundedRect(this.left + x1 - r, this.top + y1 - r + dy, x2 - x1 + width, y2 - y1 + width, r);
      }
    };
    layer(0x6a4a20, thick, 8, 0.18);
    layer(0x2f7d3f, thick, 0);
    layer(0x52ad55, thick * 0.6, -3);
    const rnd = new Phaser.Math.RandomDataGenerator([String(Math.random())]);
    for (const [x1, y1, x2, y2] of walls) {
      for (let k = 0.2; k < 1; k += 0.3) {
        const x = this.left + x1 + (x2 - x1) * k + rnd.between(-3, 3);
        const y = this.top + y1 + (y2 - y1) * k + rnd.between(-4, 2);
        g.fillStyle(0x7fd06f).fillCircle(x, y - 2, thick * 0.17);
        if (rnd.frac() < 0.22) {
          g.fillStyle(rnd.pick([0xff8fc0, 0xffffff, 0xffd34d, 0xc9a6f0])).fillCircle(x, y - 3, thick * 0.24);
          g.fillStyle(0xf5a623).fillCircle(x, y - 3, thick * 0.09);
        }
      }
    }
    this.board.add(g);
  }

  private centre(i: number) {
    const cols = session.player.difficulty.mazeCols;
    return { x: this.left + ((i % cols) + 0.5) * this.cell, y: this.top + (Math.floor(i / cols) + 0.5) * this.cell };
  }

  /** Idzie w stronę palca, ale tylko prosto i tylko tam, gdzie nie ma ściany. */
  private follow(p: Phaser.Input.Pointer) {
    if (!p.isDown || this.locked || this.finished) return;
    const { mazeCols: cols, mazeRows: rows } = session.player.difficulty;
    const point = this.cameras.main.getWorldPoint(p.x, p.y);
    const x = Math.floor((point.x - this.left) / this.cell);
    const y = Math.floor((point.y - this.top) / this.cell);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const hx = this.at % cols;
    const hy = Math.floor(this.at / cols);
    if (x !== hx && y !== hy) return;
    const step = x !== hx ? Math.sign(x - hx) : Math.sign(y - hy) * cols;
    let here = this.at;
    while (here !== y * cols + x && this.open[here].has(here + step)) here += step;
    if (here === this.at) return;
    // ślady w postaci serduszkowych kropek na przebytej drodze
    for (let i = this.at; i !== here; i += step) {
      const from = this.centre(i);
      const to = this.centre(i + step);
      for (const k of [0, 0.5]) this.trail.fillStyle(0xff8fc0, 0.75).fillCircle(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, this.cell * 0.07);
    }
    this.at = here;
    play('pop', 1.3);
    this.tweens.add({ targets: this.hero, ...this.centre(here), duration: 110 });
    if (here !== cols * rows - 1) return;
    this.locked = true;
    play('good');
    this.score();
    if (!this.finished) this.time.delayedCall(900, () => this.round());
  }

  protected scoreAt() {
    const { x, y } = this.centre(this.at);
    return new Phaser.Math.Vector2(x, y);
  }
}
