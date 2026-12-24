import Phaser from 'phaser';
import type { PlayerId } from '../config';
import { PLAYERS } from '../config';
import { session } from '../state';
import { button, label, say } from '../ui';

export class SelectScene extends Phaser.Scene {
  constructor() {
    super('select');
  }

  create() {
    this.cameras.main.setBackgroundColor('#ffd6e8');
    label(this, 640, 80, 'Squishy Masters', 72);
    label(this, 640, 160, 'Kto gra?', 40);

    (Object.keys(PLAYERS) as PlayerId[]).forEach((id, i) => {
      const card = button(this, 390 + i * 500, 440, 360, 460, () => {
        session.load(id);
        say(`Cześć ${session.player.name}!`);
        this.scene.start('city');
      });
      card.add(this.add.image(0, -35, `avatar-${id}`).setDisplaySize(240, 360));
      card.add(label(this, 0, 185, PLAYERS[id].name, 48));
    });

    ['sq-cat', 'sq-berry', 'sq-cloud'].forEach((key, i) => {
      const x = [120, 1160, 640][i];
      const y = [150, 150, 640][i];
      const sq = this.add.image(x, y, key).setDisplaySize(110, 110);
      this.tweens.add({ targets: sq, y: y - 16, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
  }
}
