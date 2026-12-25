import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label } from '../ui';

const COLORS = [0xff5d6c, 0x5bb8f5, 0x6fd66f, 0xffd34d, 0xa678e2, 0xff9f43];

/** Pranie: przeciągnij każdą skarpetkę do kosza w tym samym kolorze. */
export class LaundryScene extends MiniGame {
  constructor() {
    super('laundry');
  }

  create() {
    const { socks, sockColors } = session.player.difficulty;
    this.frame('🧦', socks, 0xd9f2ff, 0xa9d8f0);
    label(this, 640, 135, 'Wrzuć skarpetki do koszy', 34);
    const colors = Phaser.Utils.Array.Shuffle([...COLORS]).slice(0, sockColors);
    const step = 1200 / sockColors;
    const baskets = colors.map((color, i) => {
      const x = 640 + (i - (sockColors - 1) / 2) * step;
      const w = Math.min(230, step - 20);
      const g = this.add.graphics({ x, y: 610 }).fillStyle(color).lineStyle(6, 0x4a3350);
      g.fillRoundedRect(-w / 2, -60, w, 130, { tl: 8, tr: 8, bl: 40, br: 40 }).strokeRoundedRect(-w / 2, -60, w, 130, { tl: 8, tr: 8, bl: 40, br: 40 });
      g.lineStyle(5, 0xffffff, 0.6).lineBetween(-w / 2 + 14, -20, w / 2 - 14, -20).lineBetween(-w / 2 + 20, 20, w / 2 - 20, 20);
      return { x, w, color };
    });

    const cols = socks > 8 ? 8 : socks;
    const rows = Math.ceil(socks / cols);
    const list = Phaser.Utils.Array.Shuffle(Array.from({ length: socks }, (_, i) => colors[i % sockColors]));
    list.forEach((color, i) => {
      const home = {
        x: 640 + ((i % cols) - (cols - 1) / 2) * 140 + Phaser.Math.Between(-14, 14),
        y: (rows > 1 ? 240 : 320) + Math.floor(i / cols) * 160 + Phaser.Math.Between(-12, 12),
      };
      const g = this.add.graphics().fillStyle(color).lineStyle(6, 0x4a3350);
      const shape = [[-28, -60], [20, -60], [20, 8], [50, 30], [34, 60], [-4, 50], [-28, 24]].map(([x, y]) => new Phaser.Math.Vector2(x, y));
      g.fillPoints(shape, true).strokePoints(shape, true, true);
      g.lineStyle(8, 0xffffff, 0.8).lineBetween(-25, -42, 17, -42);
      const sock = this.add.container(home.x, home.y, [g]).setSize(120, 130).setAngle(Phaser.Math.Between(-20, 20)).setDepth(5);
      sock.setInteractive({ useHandCursor: true, draggable: true });
      sock.on('dragstart', () => {
        play('tap');
        sock.setDepth(20).setScale(1.15);
      });
      sock.on('drag', (_p: Phaser.Input.Pointer, x: number, y: number) => sock.setPosition(x, y));
      sock.on('dragend', () => {
        sock.setDepth(5).setScale(1);
        const basket = baskets.find((b) => Math.abs(sock.x - b.x) < b.w / 2 && sock.y > 500);
        if (basket?.color === color) {
          sock.disableInteractive();
          this.tweens.add({ targets: sock, x: basket.x, y: 590, scale: 0.3, alpha: 0, duration: 220 });
          play('good');
          return this.score();
        }
        play('bump');
        this.tweens.add({ targets: sock, x: home.x, y: home.y, duration: 260, ease: 'Back.out' });
      });
    });
  }
}
