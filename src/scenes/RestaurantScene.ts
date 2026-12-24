import Phaser from 'phaser';
import { alive, backdrop, burst, popIn } from '../fx';
import { BLEED, FULL_W } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { button, closeButton, hud, label, panel, say, toast } from '../ui';

// jabłko jest zawsze za darmo, żeby nie dało się utknąć bez monet
const MENU = [
  { id: 'apple', name: 'Jabłko', price: 0, food: 35 },
  { id: 'sandwich', name: 'Kanapka', price: 5, food: 60 },
  { id: 'cupcake', name: 'Babeczka', price: 8, food: 80 },
  { id: 'pizza', name: 'Pizza', price: 10, food: 100 },
];

export class RestaurantScene extends Phaser.Scene {
  private eating = false;

  constructor() {
    super('restaurant');
  }

  create() {
    this.eating = false;
    backdrop(this, 0xf3e8ff);
    const refresh = hud(this);
    for (let i = -9; i < 25; i++) {
      // kafelki sięgają też poniżej układu
      this.add.rectangle(i * 80 + 40, 690, 80, 60, i % 2 ? 0xffffff : 0xd9c2f5);
    }
    this.add.rectangle(640, 720 + BLEED / 2, FULL_W, BLEED, 0xd9c2f5);
    closeButton(this);
    label(this, 890, 55, 'Pyszności', 48);
    const girl = avatar(this, 240, 400, session.look(), 'full', 280, 420);
    alive(this, girl, () => session.look(), 'full', 280, 420);
    panel(this, 240, 640, 420, 60, 0xc98b5a); // stolik

    MENU.forEach((meal, i) => {
      const x = 620 + (i % 2) * 320;
      const y = 250 + Math.floor(i / 2) * 270;
      const card = button(this, x, y, 290, 240, () => {
        if (this.eating) return;
        if (session.save.food >= 100) return toast(this, 'Nie jestem głodna.');
        if (session.save.coins < meal.price) return toast(this, 'Potrzebujesz więcej monet!');
        this.eating = true;
        session.save.coins -= meal.price;
        session.save.food = Math.min(100, session.save.food + meal.food);
        session.persist();
        play('swoosh');

        const bite = this.add.image(x, y, meal.id).setDisplaySize(150, 150);
        this.tweens.add({
          targets: bite,
          x: 240,
          y: 340,
          scale: bite.scale * 0.2,
          duration: 700,
          onComplete: () => {
            bite.destroy();
            this.eating = false;
            refresh();
            play('eat');
            burst(this, 240, 320, 12, 140, ['p-heart']);
            this.tweens.add({ targets: girl, angle: { from: -6, to: 6 }, duration: 140, yoyo: true, repeat: 2, onComplete: () => girl.setAngle(0) });
            say('Mniam, pyszne!');
            const yum = label(this, 240, 160, 'Mniam!', 56);
            this.tweens.add({ targets: yum, y: 120, alpha: 0, duration: 1100, onComplete: () => yum.destroy() });
          },
        });
      });
      popIn(this, [card], 0);
      card.add(this.add.image(0, -35, meal.id).setDisplaySize(130, 130));
      card.add(label(this, 0, 50, meal.name, 30));
      if (meal.price) {
        card.add(this.add.image(-28, 92, 'coin').setDisplaySize(36, 36));
        card.add(label(this, 18, 92, String(meal.price), 32));
      } else {
        card.add(label(this, 0, 92, 'za darmo', 28));
      }
    });

    if (session.save.food < 50) say('Co chcesz zjeść?');
  }
}
