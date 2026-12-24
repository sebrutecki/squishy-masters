import Phaser from 'phaser';
import { burst, praise } from '../fx';
import { finishTask } from '../reward';
import { play } from '../sound';
import { session } from '../state';
import { closeButton, hud, label, panel, skipButton } from '../ui';

/** Sprzątanie po piesku: dotknij każdej kupy. Nie da się przegrać. */
export class PoopScene extends Phaser.Scene {
  private collected = 0;
  private counter!: Phaser.GameObjects.Text;
  private refreshHud = () => {};
  private dog!: Phaser.GameObjects.Image;

  constructor() {
    super('poop');
  }

  create() {
    this.collected = 0;
    this.cameras.main.setBackgroundColor('#bdeaa0');
    this.refreshHud = hud(this);
    for (const [x, y] of [[80, 190], [430, 140], [1090, 170], [1230, 330]]) this.add.image(x, y, 'appletree').setDisplaySize(120, 150);
    for (let i = 0; i < 26; i++) label(this, Phaser.Math.Between(20, 1260), Phaser.Math.Between(260, 700), i % 2 ? '🌼' : '🌱', 24);
    closeButton(this);
    skipButton(this);
    panel(this, 800, 50, 240, 80);
    this.add.image(735, 50, 'poop').setDisplaySize(60, 60);
    this.counter = label(this, 840, 50, '', 40);
    this.showCount();

    this.dog = this.add.image(120, 180, 'dog').setDisplaySize(180, 135);
    this.tweens.add({
      targets: this.dog,
      x: 1160,
      duration: 3800,
      yoyo: true,
      repeat: -1,
      onYoyo: () => this.dog.setFlipX(true),
      onRepeat: () => this.dog.setFlipX(false),
    });

    const { poopLifeMs, poopGoal } = session.player.difficulty;
    if (poopLifeMs) {
      // trudniej: kupy pojawiają się i znikają
      this.time.addEvent({ delay: 750, loop: true, callback: () => this.collected < poopGoal && this.drop() });
      this.drop();
    } else {
      // łatwiej: wszystkie leżą i czekają
      for (let i = 0; i < poopGoal; i++) this.drop(i);
    }
  }

  private showCount() {
    this.counter.setText(`${this.collected}/${session.player.difficulty.poopGoal}`);
  }

  private drop(slot?: number) {
    const { poopLifeMs, poopGoal } = session.player.difficulty;
    // w wersji łatwej rozkładamy równo, żeby nic się nie nakładało
    const x = slot === undefined ? Phaser.Math.Between(100, 1180) : 160 + (slot * 960) / Math.max(1, poopGoal - 1);
    const y = slot === undefined ? Phaser.Math.Between(330, 640) : 380 + (slot % 2) * 200;
    const poop = this.add.image(x, y, 'poop').setDisplaySize(110, 110);
    const full = poop.scale;
    poop.setScale(0);
    this.tweens.add({ targets: poop, scale: full, duration: 180, ease: 'Back.out' });

    const zone = this.add.zone(x, y, 140, 140).setInteractive({ useHandCursor: true });
    const remove = () => {
      zone.destroy();
      poop.destroy();
    };
    if (poopLifeMs) this.time.delayedCall(poopLifeMs, remove);

    this.tweens.add({ targets: poop, angle: { from: -6, to: 6 }, duration: 600, yoyo: true, repeat: -1 });
    zone.on('pointerdown', () => {
      if (this.collected >= poopGoal) return;
      remove();
      play('pop');
      burst(this, x, y, 10, 90);
      praise(this, this.collected + 1);
      const spark = this.add.image(x, y, 'sparkle').setDisplaySize(90, 90);
      this.tweens.add({ targets: spark, alpha: 0, angle: 90, duration: 450, onComplete: () => spark.destroy() });
      this.collected++;
      this.showCount();
      if (this.collected === poopGoal) finishTask(this, this.refreshHud);
    });
  }
}
