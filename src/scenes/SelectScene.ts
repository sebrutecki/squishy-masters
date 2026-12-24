import Phaser from 'phaser';
import { PLAYERS, type PlayerId } from '../config';
import { muted, toggleMuted } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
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
      // na kartach widać aktualne ubranie każdej z dziewczynek
      session.load(id);
      card.add(avatar(this, 0, -35, session.look(), 'full', 240, 360));
      card.add(label(this, 0, 185, PLAYERS[id].name, 48));
    });

    ['sq-cat', 'sq-berry', 'sq-cloud'].forEach((key, i) => {
      const x = [120, 1160, 640][i];
      const y = [150, 150, 640][i];
      const sq = this.add.image(x, y, key).setDisplaySize(110, 110);
      this.tweens.add({ targets: sq, y: y - 16, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    const sound = () => (muted() ? '🔇' : '🔊');
    const mute = button(this, 1215, 660, 90, 80, () => {
      toggleMuted();
      icon.setText(sound());
    });
    const icon = label(this, 0, 0, sound(), 40);
    mute.add(icon);
  }
}
