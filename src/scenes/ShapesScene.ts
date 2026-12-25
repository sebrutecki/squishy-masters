import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label } from '../ui';

type Draw = (g: Phaser.GameObjects.Graphics, r: number) => void;

const poly = (points: [number, number][]): Draw => (g, r) => {
  const p = points.map(([x, y]) => new Phaser.Math.Vector2(x * r, y * r));
  g.fillPoints(p, true).strokePoints(p, true, true);
};
const ring = (n: number, turn = -Math.PI / 2, inner = 1): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i * Math.PI * 2) / n;
    const d = i % 2 ? inner : 1;
    return [Math.cos(a) * d, Math.sin(a) * d];
  });

const SIMPLE: Draw[] = [
  (g, r) => g.fillCircle(0, 0, r).strokeCircle(0, 0, r),
  poly([[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]),
  poly(ring(3)),
  poly(ring(10, -Math.PI / 2, 0.45)),
  poly([[-1, -0.55], [1, -0.55], [1, 0.55], [-1, 0.55]]),
];
// podobne do siebie: trzeba liczyć rogi i patrzeć, w którą stronę są zwrócone
const TRICKY: Draw[] = [
  poly(ring(5)),
  poly(ring(6)),
  poly(ring(8)),
  poly(ring(8, -Math.PI / 2, 0.5)),
  poly(ring(10, -Math.PI / 2, 0.45)),
  poly(ring(12, -Math.PI / 2, 0.65)),
  poly([[-1, -0.35], [0.1, -0.35], [0.1, -0.85], [1, 0], [0.1, 0.85], [0.1, 0.35], [-1, 0.35]]),
  poly([[1, -0.35], [-0.1, -0.35], [-0.1, -0.85], [-1, 0], [-0.1, 0.85], [-0.1, 0.35], [1, 0.35]]),
  poly([[-0.8, -0.9], [-0.2, -0.9], [-0.2, 0.3], [0.8, 0.3], [0.8, 0.9], [-0.8, 0.9]]),
  poly([[0.8, -0.9], [0.2, -0.9], [0.2, 0.3], [-0.8, 0.3], [-0.8, 0.9], [0.8, 0.9]]),
];
const COLORS = [0xff6fa5, 0xffd34d, 0x6fd66f, 0x5bb8f5, 0xa678e2, 0xff9f43];

/** Kształty: przeciągnij klocek na pasujący cień. */
export class ShapesScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private left = 0;

  constructor() {
    super('shapes');
  }

  create() {
    const { shapes, shapeRounds } = session.player.difficulty;
    this.frame('🔷', shapes * shapeRounds, 0xffe3f1, 0xf3b6d4);
    label(this, 640, 135, 'Przeciągnij klocek na jego cień', 34);
    this.board = this.add.container(0, 0);
    this.round();
  }

  private round() {
    const { shapes, shapeTricky } = session.player.difficulty;
    this.board.removeAll(true);
    this.left = shapes;
    const picked = Phaser.Utils.Array.Shuffle([...(shapeTricky ? TRICKY : SIMPLE)]).slice(0, shapes);
    const r = shapes > 4 ? 76 : 105;
    const at = (i: number) => 640 + (i - (shapes - 1) / 2) * Math.min(300, 1200 / shapes);

    const holes = picked.map((draw, i) => {
      const g = this.add.graphics({ x: at(i), y: 280 }).fillStyle(0x4a3350, 0.28).lineStyle(5, 0x4a3350, 0.6);
      draw(g, r + 6);
      this.board.add(g);
      return g;
    });

    const order = Phaser.Utils.Array.Shuffle(picked.map((_, i) => i));
    order.forEach((shape, slot) => {
      const home = { x: at(slot), y: 560 };
      const g = this.add.graphics().fillStyle(COLORS[shape % COLORS.length]).lineStyle(6, 0x4a3350);
      picked[shape](g, r);
      const piece = this.add.container(home.x, home.y, [g]).setSize(r * 2, r * 2).setInteractive({ useHandCursor: true, draggable: true });
      this.board.add(piece);
      piece.on('dragstart', () => {
        play('tap');
        this.board.bringToTop(piece);
        piece.setScale(1.1);
      });
      piece.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => piece.setPosition(x, y));
      piece.on('dragend', () => {
        piece.setScale(1);
        const hole = holes[shape];
        if (Phaser.Math.Distance.Between(piece.x, piece.y, hole.x, hole.y) < r) {
          piece.disableInteractive().setPosition(hole.x, hole.y);
          play('good');
          this.score();
          if (--this.left === 0 && !this.finished) this.time.delayedCall(900, () => this.round());
          return;
        }
        play('bump');
        this.tweens.add({ targets: piece, x: home.x, y: home.y, duration: 260, ease: 'Back.out' });
      });
    });
  }
}
