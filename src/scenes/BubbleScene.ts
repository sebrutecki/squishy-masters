import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label, say } from '../ui';

/** Bańki: przebijaj po kolei od 1. */
export class BubbleScene extends MiniGame {
  constructor() {
    super('bubbles');
  }

  create() {
    const { bubbles, bubbleDrift } = session.player.difficulty;
    this.frame('🫧', bubbles, 0x8fd3ff, 0x63cdf5);
    const next = label(this, 640, 135, 'Szukaj: 1', 42);

    // siatka z losowym przesunięciem, żeby bańki się nie nakładały
    const cols = bubbles > 10 ? 7 : 4;
    const rows = Math.ceil(bubbles / cols);
    const cellW = 1180 / cols;
    const cellH = 510 / rows;
    const cells = Phaser.Utils.Array.Shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, bubbles);
    const size = Math.min(150, cellW - 30, cellH - 20);

    cells.forEach((cell, i) => {
      const x = 50 + cellW * ((cell % cols) + 0.5) + Phaser.Math.Between(-10, 10);
      const y = 180 + cellH * (Math.floor(cell / cols) + 0.5) + Phaser.Math.Between(-8, 8);
      const art = this.add.image(0, 0, 'bubble').setDisplaySize(size, size);
      const box = this.add.container(x, y, [art, label(this, 0, 0, String(i + 1), Math.round(size * 0.4))]);
      box.setSize(size, size).setInteractive({ useHandCursor: true });
      this.tweens.add({
        targets: box,
        x: x + Phaser.Math.Between(-bubbleDrift, bubbleDrift),
        y: y + Phaser.Math.Between(-bubbleDrift, bubbleDrift),
        duration: Phaser.Math.Between(1200, 2200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      box.on('pointerdown', () => {
        if (this.finished) return;
        if (i !== this.done) {
          play('bump');
          this.tweens.add({ targets: box, angle: 14, duration: 60, yoyo: true, repeat: 2 });
          return;
        }
        play('pop', 1 + (i % 8) * 0.08);
        box.disableInteractive();
        this.tweens.killTweensOf(box);
        this.tweens.add({ targets: box, scale: 1.4, alpha: 0, duration: 180, onComplete: () => box.destroy() });
        this.score();
        next.setText(this.finished ? '' : `Szukaj: ${this.done + 1}`);
        if (!this.finished) say(String(this.done + 1));
      });
    });
  }
}
