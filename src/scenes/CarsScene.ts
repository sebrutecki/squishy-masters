import Phaser from 'phaser';
import { VEHICLES, type Vehicle } from '../art/vehicles';
import { alive, backdrop, burst, confetti, popIn } from '../fx';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { button, closeButton, hud, label, panel, say, toast } from '../ui';

/** Salon pojazdów: oglądanie, kupowanie i przesiadanie się. */
export class CarsScene extends Phaser.Scene {
  private picked = 'carBody';

  constructor() {
    super('cars');
  }

  init(data: { picked?: string }) {
    this.picked = data?.picked ?? session.save.vehicle ?? 'carBody';
  }

  create() {
    backdrop(this, 0xd9ecff);
    hud(this);
    closeButton(this);
    label(this, 890, 55, 'Salon pojazdów', 48);

    const chosen = VEHICLES.find((v) => v.id === this.picked) ?? VEHICLES[0];
    this.preview(chosen);

    const cards = VEHICLES.map((v, i) => {
      const x = 577 + (i % 4) * 190;
      const y = 210 + Math.floor(i / 4) * 190;
      const mine = this.owns(v);
      const driving = (session.save.vehicle ?? 'carBody') === v.id;
      const card = button(this, x, y, 176, 172, () => this.scene.restart({ picked: v.id }), v.id === chosen.id ? 0xfff3a8 : 0xffffff);
      card.add(this.add.image(0, -24, v.id).setDisplaySize(150, 75));
      if (mine) card.add(label(this, 0, 52, driving ? '✔ jedziesz' : '✔ masz', 28));
      else card.add([this.add.image(-36, 52, 'coin').setDisplaySize(36, 36), label(this, 22, 52, String(v.price), 32)]);
      return card;
    });
    popIn(this, cards, 30);
    say('Wybierz pojazd!');
  }

  private owns(v: Vehicle) {
    return v.price === 0 || session.save.owned.includes(v.id);
  }

  /** Duży podgląd z dziewczynką za kierownicą i przycisk kupna. */
  private preview(v: Vehicle) {
    panel(this, 260, 340, 420, 420);
    label(this, 260, 165, v.name, 40);
    const look = session.look();
    const k = look.size ?? 1;
    const head = avatar(this, -8, -90 + 90 * (1 - k), look, 'head', 210 * k, 193 * k);
    const body = this.add.image(0, 20, v.id).setDisplaySize(340, 170);
    const ride = this.add.container(260, 380, [head, body]);
    alive(this, head, () => look, 'head', 210 * k, 193 * k);
    this.tweens.add({ targets: ride, y: 370, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    if ((session.save.vehicle ?? 'carBody') === v.id) return void label(this, 260, 620, 'Tym jedziesz!', 40);
    const mine = this.owns(v);
    const act = button(this, 260, 620, 320, 100, () => this.take(v), mine ? 0xc8f7b0 : 0xfff3a8);
    if (mine) act.add(label(this, 0, 0, '🚗 Wsiadaj', 40));
    else act.add([label(this, -70, 0, 'Kup', 44), this.add.image(20, 0, 'coin').setDisplaySize(48, 48), label(this, 95, 0, String(v.price), 40)]);
  }

  private take(v: Vehicle) {
    if (!this.owns(v)) {
      if (session.save.coins < v.price) {
        play('bump');
        say('Potrzebujesz więcej monet!');
        return toast(this, `Brakuje ${v.price - session.save.coins} monet`);
      }
      session.save.coins -= v.price;
      session.save.owned.push(v.id);
      play('win');
      confetti(this, 80);
      say('Masz nowy pojazd!');
    } else {
      play('honk');
    }
    session.save.vehicle = v.id;
    session.persist();
    burst(this, 260, 360, 18, 220);
    this.time.delayedCall(900, () => this.scene.restart({ picked: v.id }));
  }
}
