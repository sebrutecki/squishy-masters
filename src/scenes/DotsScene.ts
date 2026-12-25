import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label, say } from '../ui';

// obrysy w układzie -1..1, obchodzone w kółko
const OUTLINES: [number, number][][] = [
  [[0, -1], [0.3, -0.3], [1, -0.25], [0.45, 0.2], [0.65, 1], [0, 0.55], [-0.65, 1], [-0.45, 0.2], [-1, -0.25], [-0.3, -0.3]],
  [[0, -0.45], [0.5, -0.95], [1, -0.45], [0.8, 0.2], [0, 1], [-0.8, 0.2], [-1, -0.45], [-0.5, -0.95]],
  [[0, -1], [1, -0.2], [0.7, -0.2], [0.7, 1], [-0.7, 1], [-0.7, -0.2], [-1, -0.2]],
];

/** Łączenie kropek po numerach; na końcu pokazuje się squishy. */
export class DotsScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private next = 0;

  constructor() {
    super('dots');
  }

  create() {
    const { dots, dotPictures } = session.player.difficulty;
    this.frame('✏️', dots * dotPictures, 0xfdf0ff, 0xe2c6f2);
    label(this, 640, 135, 'Łącz kropki po kolei', 34);
    this.board = this.add.container(0, 0);
    this.round();
  }

  /** Równo rozłożone punkty na obwodzie. */
  private along(outline: [number, number][], count: number) {
    const path = new Phaser.Curves.Path(outline[0][0] * 250 + 640, outline[0][1] * 250 + 430);
    for (const [x, y] of [...outline.slice(1), outline[0]]) path.lineTo(x * 250 + 640, y * 250 + 430);
    return Array.from({ length: count }, (_, i) => path.getPoint(i / count));
  }

  private round() {
    const { dots } = session.player.difficulty;
    this.board.removeAll(true);
    this.next = 0;
    const points = this.along(Phaser.Utils.Array.GetRandom(OUTLINES), dots);
    const lines = this.add.graphics().lineStyle(8, 0x7a4fd0);
    this.board.add(lines);
    const size = dots > 10 ? 27 : 44;

    points.forEach((p, i) => {
      const circle = this.add.circle(0, 0, size, 0xffffff).setStrokeStyle(5, 0x4a3350);
      const dot = this.add.container(p.x, p.y, [circle, label(this, 0, 0, String(i + 1), size)]);
      dot.setSize(size * 2.2, size * 2.2).setInteractive({ useHandCursor: true });
      this.board.add(dot);
      dot.on('pointerdown', () => {
        if (this.finished || i < this.next) return;
        if (i !== this.next) {
          play('bump');
          return this.wobble(dot);
        }
        this.next++;
        circle.setFillStyle(0xc8f7b0);
        if (i) lines.lineBetween(points[i - 1].x, points[i - 1].y, p.x, p.y);
        play('pop', 1 + (i % 8) * 0.08);
        say(String(i + 1));
        const last = this.next === points.length;
        if (last) {
          lines.lineBetween(p.x, p.y, points[0].x, points[0].y);
          this.reveal();
        }
        this.score();
        if (last && !this.finished) this.time.delayedCall(1800, () => this.round());
      });
    });
  }

  private reveal() {
    const prize = this.add.image(640, 440, Phaser.Utils.Array.GetRandom(SQUISHY_LIST).id).setDisplaySize(230, 230);
    const { scaleX, scaleY } = prize;
    prize.setScale(0);
    this.tweens.add({ targets: prize, scaleX, scaleY, duration: 420, ease: 'Back.out' });
    this.board.add(prize);
  }
}
