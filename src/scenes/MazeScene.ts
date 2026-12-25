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
  private locked = false;

  constructor() {
    super('maze');
  }

  create() {
    this.frame('🗝️', session.player.difficulty.mazeRounds, 0xe4dcff, 0xbfb0ee);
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
    const size = this.cell;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.92).fillRoundedRect(this.left, this.top, cols * size, rows * size, 16);
    g.lineStyle(10, 0x6a4f9c);
    g.strokeRect(this.left, this.top, cols * size, rows * size);
    for (let i = 0; i < cols * rows; i++) {
      const x = this.left + (i % cols) * size;
      const y = this.top + Math.floor(i / cols) * size;
      if (i % cols < cols - 1 && !this.open[i].has(i + 1)) g.lineBetween(x + size, y, x + size, y + size);
      if (i + cols < cols * rows && !this.open[i].has(i + cols)) g.lineBetween(x, y + size, x + size, y + size);
    }
    this.board.add(g);

    const goal = this.centre(cols * rows - 1);
    this.board.add(label(this, goal.x, goal.y, '🎁', Math.round(size * 0.55)).setPadding(8));
    const start = this.centre(0);
    this.hero = avatar(this, start.x, start.y, session.look(), 'head', size * 0.85, size * 0.78);
    this.board.add(this.hero);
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
