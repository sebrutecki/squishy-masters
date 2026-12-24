import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { button, hud, label, say } from '../ui';

export class HomeScene extends Phaser.Scene {
  private sleeping = false;

  constructor() {
    super('home');
  }

  create() {
    this.sleeping = false;
    this.add.image(640, 360, 'room');
    this.drawCabinet();
    const girl = avatar(this, 690, 500, session.look(), 'full', 180, 270);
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

  private drawCabinet() {
    const have = SQUISHY_LIST.filter((q) => session.save.squishies.includes(q.id)).length;
    label(this, 1000, 85, `Moje Squishy ${have}/${SQUISHY_LIST.length}`, 34);

    SQUISHY_LIST.forEach((q, i) => {
      const x = 866 + (i % 4) * 89;
      const y = 201 + Math.floor(i / 4) * 119;
      const toy = this.add.image(x, y, q.id).setDisplaySize(82, 82);
      if (!session.save.squishies.includes(q.id)) {
        // cień: podpowiada, co jeszcze można zdobyć
        toy.setTint(0x8a86a8).setAlpha(0.25);
        if (q.price === 'task') label(this, x, y, '★', 34).setColor('#e8a800');
        return;
      }
      const size = toy.scaleX;
      toy.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        play('squish');
        this.tweens.killTweensOf(toy);
        toy.setScale(size);
        this.tweens.add({ targets: toy, scaleX: size * 1.35, scaleY: size * 0.65, duration: 120, yoyo: true, repeat: 1 });
      });
    });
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
        play('good');
        say('Dzień dobry!');
      },
    });
  }
}
