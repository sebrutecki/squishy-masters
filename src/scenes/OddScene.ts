import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label } from '../ui';

/** Znajdź inne: jedno squishy różni się od reszty. */
export class OddScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private locked = false;

  constructor() {
    super('odd');
  }

  create() {
    this.frame('🔍', session.player.difficulty.oddRounds, 0xe6f7d0, 0xb5d98a);
    label(this, 640, 135, 'Które jest inne?', 40);
    this.board = this.add.container(0, 0);
    this.round();
  }

  private round() {
    const { oddItems, oddSubtle } = session.player.difficulty;
    this.locked = false;
    this.board.removeAll(true);
    const [same, other] = Phaser.Utils.Array.Shuffle(SQUISHY_LIST.map((q) => q.id));
    const odd = Phaser.Math.Between(0, oddItems - 1);
    const cols = oddItems > 10 ? 8 : 4;
    const rows = Math.ceil(oddItems / cols);
    const gapX = cols > 4 ? 145 : 210;
    const gapY = rows > 2 ? 165 : 210;
    const size = cols > 4 ? 120 : 165;

    for (let i = 0; i < oddItems; i++) {
      const x = 640 + ((i % cols) - (cols - 1) / 2) * gapX;
      const y = 430 + (Math.floor(i / cols) - (rows - 1) / 2) * gapY;
      const key = i !== odd ? same : oddSubtle ? `${same}-w` : other;
      const toy = this.add.image(x, y, key).setDisplaySize(size, size);
      toy.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        if (this.locked || this.finished) return;
        if (i !== odd) {
          play('bump');
          return this.wobble(toy);
        }
        this.locked = true;
        play('good');
        this.tweens.add({ targets: toy, scale: toy.scale * 1.4, angle: 360, duration: 500 });
        this.score();
        if (!this.finished) this.time.delayedCall(800, () => this.round());
      });
      this.board.add(toy);
    }
  }
}
