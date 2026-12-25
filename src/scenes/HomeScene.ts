import Phaser from 'phaser';
import { pickDecor, showRoom } from '../art/room';
import { SQUISHY_LIST } from '../art/squishy';
import { alive, burst } from '../fx';
import { hatched, petWaits } from '../pet';
import { BLEED, FULL_H, FULL_W } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { button, hud, label, panel, say } from '../ui';

export class HomeScene extends Phaser.Scene {
  private sleeping = false;
  private life!: ReturnType<typeof alive>;

  constructor() {
    super('home');
  }

  create() {
    this.sleeping = false;
    // ściana i podłoga ciągną się poza obrazek pokoju
    const tone = (slot: 'wall' | 'floor') => Phaser.Display.Color.HexStringToColor(pickDecor(session.save.room, slot).value).color;
    this.add.rectangle(640, 520 - FULL_H / 2, FULL_W, FULL_H, tone('wall'));
    this.add.rectangle(640, 520 + BLEED / 2 + 100, FULL_W, BLEED + 200, tone('floor'));
    showRoom(this.add.image(640, 360, '__DEFAULT').setVisible(false), session.save.room);
    this.drawCabinet();
    const girl = avatar(this, 690, 500, session.look(), 'full', 180, 270);
    this.life = alive(this, girl, () => session.look(), 'full', 180, 270);
    const refresh = hud(this);
    this.drawFavorite();

    const decor = button(this, 700, 50, 210, 80, () => !this.sleeping && this.scene.start('decor'), 0xfff3a8);
    decor.add(label(this, 0, 0, '🛋️ Urządź', 34));

    const exit = button(this, 1150, 640, 200, 90, () => !this.sleeping && this.scene.start('city'));
    exit.add(label(this, 0, 0, 'Miasto ➜', 36));

    const pet = button(this, 915, 640, 220, 100, () => !this.sleeping && this.scene.start('pet'), 0xfff3a8);
    const born = session.save.pet && hatched(session.save.pet);
    pet.add(
      born
        ? [this.add.image(-55, 0, session.save.pet!.id).setDisplaySize(80, 80), label(this, 45, 0, 'Pupil', 34)]
        : [label(this, 0, 0, '🥚 Pupil', 38)],
    );
    if (petWaits()) {
      const mark = label(this, 1015, 585, '❗', 56).setPadding(8);
      this.tweens.add({ targets: mark, y: 565, duration: 360, yoyo: true, repeat: -1 });
    }

    // plakietki, żeby napisy było widać na każdej ścianie
    const hint = this.add.container(365, 390, [panel(this, 0, 0, 200, 72), label(this, 0, 0, '💤 Śpij', 44)]);
    this.tweens.add({ targets: hint, scale: 1.12, duration: 600, yoyo: true, repeat: -1 });

    // gdy brakuje energii, rączka pokazuje łóżko
    if (session.save.energy < session.player.difficulty.energyCost) {
      const hand = label(this, 365, 300, '👇', 80).setPadding(8);
      this.tweens.add({ targets: hand, y: 325, duration: 360, yoyo: true, repeat: -1 });
      this.events.once('sleep-start', () => hand.destroy());
    }

    this.add
      .zone(365, 500, 520, 240)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.sleep(girl, refresh));

    if (session.save.energy < 50) say('Dotknij łóżka, żeby się wyspać.');
  }

  /** Ulubiony squishy skacze obok; dotknięty zaczyna zabawę. */
  private drawFavorite() {
    const id = session.save.favorite;
    if (!id) return;
    const buddy = this.add.image(820, 575, id).setDisplaySize(130, 130);
    this.tweens.add({ targets: buddy, y: 540, scaleX: buddy.scaleX * 0.92, scaleY: buddy.scaleY * 1.1, duration: 420, yoyo: true, repeat: -1, ease: 'Quad.out' });
    buddy.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      if (this.sleeping) return;
      play('squeak');
      this.scene.start('squish', { id });
    });
  }

  private drawCabinet() {
    const owned = SQUISHY_LIST.filter((q) => session.save.squishies.includes(q.id));
    panel(this, 1000, 85, 360, 56);
    label(this, 1000, 85, `Moje Squishy ${owned.length}/${SQUISHY_LIST.length}`, 34);
    // ostatnio zdobyte na półkach; reszta po otwarciu gabloty
    session.save.squishies.slice(-12).forEach((id, i) => {
      const toy = this.add.image(866 + (i % 4) * 89, 201 + Math.floor(i / 4) * 119, id).setDisplaySize(84, 84);
      this.tweens.add({ targets: toy, scaleY: toy.scaleY * 0.9, scaleX: toy.scaleX * 1.08, duration: 700, delay: i * 120, yoyo: true, repeat: -1 });
    });
    this.add
      .zone(1000, 320, 400, 400)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (this.sleeping) return;
        play('tap');
        this.scene.start('cabinet');
      });
    panel(this, 1000, 515, 250, 56);
    label(this, 1000, 515, '👆 Otwórz', 30);
  }

  private sleep(girl: Phaser.GameObjects.Image, refresh: () => void) {
    if (this.sleeping) return;
    this.sleeping = true;
    this.events.emit('sleep-start');
    say('Dobranoc!');
    this.life.stop();
    play('snore');
    girl.setPosition(290, 440).setAngle(-90).setDisplaySize(140, 210);

    const night = this.add.rectangle(640, 360, FULL_W, FULL_H, 0x1d1847, 0).setDepth(50);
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
        this.life.start();
        play('win');
        burst(this, 690, 420, 20, 220);
        say('Dzień dobry!');
      },
    });
  }
}
