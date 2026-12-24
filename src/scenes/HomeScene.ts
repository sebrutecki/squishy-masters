import Phaser from 'phaser';
import { session } from '../state';
import { button, hud, label, say } from '../ui';

export class HomeScene extends Phaser.Scene {
  private sleeping = false;

  constructor() {
    super('home');
  }

  create() {
    this.sleeping = false;
    this.add.image(640, 360, 'room');
    label(this, 1000, 85, 'Moje Squishy', 34);
    const girl = this.add.image(690, 500, `avatar-${session.id}`).setDisplaySize(180, 270);
    const refresh = hud(this);

    const exit = button(this, 1150, 640, 200, 90, () => !this.sleeping && this.scene.start('city'));
    exit.add(label(this, 0, 0, 'Miasto ➜', 36));

    const hint = label(this, 365, 390, '💤 Śpij', 44);
    this.tweens.add({ targets: hint, scale: 1.12, duration: 600, yoyo: true, repeat: -1 });

    this.add
      .zone(365, 500, 520, 240)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.sleep(girl, refresh));

    if (session.save.energy < 50) say('Dotknij łóżka, żeby się wyspać.');
  }

  private sleep(girl: Phaser.GameObjects.Image, refresh: () => void) {
    if (this.sleeping) return;
    this.sleeping = true;
    say('Dobranoc!');
    girl.setPosition(290, 440).setAngle(-90).setDisplaySize(140, 210);

    const night = this.add.rectangle(640, 360, 1280, 720, 0x1d1847, 0).setDepth(50);
    const zzz = label(this, 640, 300, '🌙  Z z z…', 90).setColor('#ffffff').setDepth(51).setAlpha(0);
    this.tweens.add({
      targets: [night, zzz],
      alpha: 0.9,
      duration: 900,
      hold: 1500,
      yoyo: true,
      onYoyo: () => {
        session.save.energy = 100;
        session.persist();
        refresh();
      },
      onComplete: () => {
        night.destroy();
        zzz.destroy();
        girl.setPosition(690, 500).setAngle(0).setDisplaySize(180, 270);
        this.sleeping = false;
        say('Dzień dobry!');
      },
    });
  }
}
