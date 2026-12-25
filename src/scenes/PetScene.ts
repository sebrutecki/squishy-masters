import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { backdrop, burst, confetti, popIn } from '../fx';
import { CARE, EGG_TAPS, hatched, LOVE, needsNow, newEgg, STAGES, stageOf, WANTS_BELOW, type Pet } from '../pet';
import { FULL_H, FULL_W } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { button, hud, label, panel, say, toast } from '../ui';

const X = 640;
const FLOOR = 540;

/** Pupil squishy: karmienie, kąpiel, zabawa i sen; od dbania rośnie. */
export class PetScene extends Phaser.Scene {
  private body!: Phaser.GameObjects.Container;
  private bars!: Phaser.GameObjects.Graphics;
  private bubble!: Phaser.GameObjects.Container;
  private wish!: Phaser.GameObjects.Text;
  private busy = false;
  private refresh = () => {};

  private from?: number; // etap sprzed miziania

  constructor() {
    super('pet');
  }

  init(data: { from?: number }) {
    this.from = data?.from;
    delete data?.from; // silnik pamięta dane ekranu: bez tego nagroda wypłacałaby się w kółko
  }

  private get pet(): Pet {
    return (session.save.pet ??= newEgg());
  }

  create() {
    this.busy = false;
    backdrop(this, 0xe6f7df);
    this.refresh = hud(this);
    button(this, 1225, 48, 80, 72, () => this.scene.start('home')).add(label(this, 0, 0, '✕', 44));
    this.add.ellipse(X, FLOOR + 10, 520, 90, 0xf2b8d0).setStrokeStyle(6, 0x4a3350);
    if (!hatched(this.pet)) return this.showEgg();
    this.showPet();
    if (this.from !== undefined && stageOf(this.pet) > this.from) this.grow();
  }

  private showEgg() {
    label(this, X, 150, 'Stuknij w jajko!', 48);
    const g = this.add.graphics().fillStyle(0xfff6e0).lineStyle(7, 0x4a3350);
    g.fillEllipse(0, -150, 230, 300).strokeEllipse(0, -150, 230, 300);
    g.fillStyle(0xffb3cf);
    for (const [x, y, r] of [[-50, -200, 22], [44, -140, 30], [-30, -70, 18], [30, -245, 14]]) g.fillCircle(x, y, r);
    this.body = this.add.container(X, FLOOR, [g]);
    const crack = this.add.graphics();
    this.body.add(crack);
    const paint = () => {
      crack.clear().lineStyle(6, 0x4a3350);
      for (let i = 0; i < this.pet.taps; i++) {
        const x = -96 + i * 40;
        crack.lineBetween(x, -150, x + 20, -150 + (i % 2 ? 26 : -26)).lineBetween(x + 20, -150 + (i % 2 ? 26 : -26), x + 40, -150);
      }
    };
    paint();
    say('Stuknij w jajko!');
    this.add
      .zone(X, FLOOR - 150, 260, 320)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (hatched(this.pet) || this.busy) return;
        this.pet.taps++;
        this.pet.at = Date.now();
        session.persist();
        paint();
        play('pop', 0.7 + this.pet.taps * 0.15);
        this.tweens.add({ targets: this.body, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => this.body.setAngle(0) });
        if (this.pet.taps < EGG_TAPS) return;
        this.busy = true;
        play('win');
        confetti(this, 90);
        say('Wykluł się!');
        this.time.delayedCall(700, () => this.scene.restart());
      });
  }

  private showPet() {
    const stage = stageOf(this.pet);
    const { size, hat, name } = STAGES[stage];
    const toy = SQUISHY_LIST.find((q) => q.id === this.pet.id) ?? SQUISHY_LIST[0];
    panel(this, 830, 55, 500, 80);
    label(this, 830, 55, `${toy.name[0].toUpperCase()}${toy.name.slice(1)} · ${name}`, 38);

    const image = this.add.image(0, -size / 2, toy.id).setDisplaySize(size, size);
    const top = label(this, size * 0.28, -size * 0.86, hat, Math.round(size * 0.26)).setPadding(10);
    this.body = this.add.container(X, FLOOR, [image, top]);
    this.tweens.add({ targets: this.body, scaleY: 0.95, scaleX: 1.04, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add
      .zone(X, FLOOR - size / 2, size, size)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.cuddle());

    // dymek z tym, czego chce
    const cloud = this.add.circle(0, 0, 62, 0xffffff).setStrokeStyle(6, 0x4a3350);
    this.wish = label(this, 0, 0, '', 64).setPadding(8);
    this.bubble = this.add.container(X - size / 2 - 40, FLOOR - size * 0.85, [cloud, this.wish]);

    // ile brakuje do kolejnego etapu
    const next = STAGES[stage + 1];
    panel(this, X, 140, 520, 56);
    if (next) {
      const part = (this.pet.xp - STAGES[stage].xp) / (next.xp - STAGES[stage].xp);
      label(this, X - 205, 140, '🌱', 34).setPadding(6);
      this.add.graphics().fillStyle(0xf0e4ee).fillRoundedRect(X - 170, 128, 400, 24, 12)
        .fillStyle(0xff6fa5).fillRoundedRect(X - 170, 128, Math.max(24, 400 * part), 24, 12);
    } else {
      label(this, X, 140, 'Wyrósł! Jest w twojej gablocie', 30);
      const egg = button(this, 1120, 470, 230, 110, () => {
        session.save.pet = newEgg();
        session.persist();
        this.scene.restart();
      }, 0xfff3a8);
      egg.add(label(this, 0, 0, '🥚 Nowe jajko', 30));
    }

    this.bars = this.add.graphics().setDepth(21);
    const buttons = CARE.map((care, i) => {
      const box = button(this, 240 + i * 200, 650, 180, 128, () => (i === LOVE ? this.cuddle() : this.care(i)), 0xfff7fb).setDepth(20);
      box.add([label(this, 0, -26, care.icon, 52).setPadding(6), label(this, 0, 22, care.name, 26)]);
      return box;
    });
    popIn(this, buttons, 60);
    this.update();
  }

  /** Mizianie: ta sama galaretka co przy squishy. */
  private cuddle() {
    if (this.busy) return;
    play('squeak');
    this.scene.start('squish', { id: this.pet.id, petFrom: stageOf(this.pet) });
  }

  private hop(height: number) {
    this.tweens.add({ targets: this.body, y: FLOOR - height, duration: 140, yoyo: true, ease: 'Quad.out' });
  }

  private emoji(x: number, y: number, char: string, size: number) {
    return label(this, x, y, char, size).setPadding(8).setDepth(30);
  }

  private care(i: number) {
    if (this.busy) return;
    const needs = needsNow(this.pet);
    if (needs[i] >= WANTS_BELOW) {
      play('bump');
      this.tweens.add({ targets: this.body, x: X + 24, duration: 80, yoyo: true, repeat: 2 });
      say('Nie chcę teraz!');
      return toast(this, 'Nie chcę teraz!');
    }
    this.busy = true;
    const before = stageOf(this.pet);
    needs[i] = 100;
    Object.assign(this.pet, { needs, at: Date.now(), xp: this.pet.xp + 1 });
    session.persist();
    const middle = FLOOR - STAGES[before].size / 2;
    [() => this.feed(middle), () => this.bath(middle), () => this.playBall(), () => this.sleep()][i]();
    this.time.delayedCall(1700, () => {
      burst(this, X, middle, 14, 220, ['p-heart']);
      play('sparkle');
      say(CARE[i].line);
      this.busy = false;
      if (stageOf(this.pet) > before) this.grow();
    });
  }

  private feed(middle: number) {
    const food = this.emoji(X + 330, 620, '🍓', 90);
    this.tweens.add({ targets: food, x: X, y: middle + 30, duration: 700, ease: 'Back.out', onComplete: () => {
      play('eat');
      this.tweens.add({ targets: food, scale: 0, duration: 600, onComplete: () => food.destroy() });
    } });
  }

  private bath(middle: number) {
    this.time.addEvent({ delay: 70, repeat: 20, callback: () => {
      const b = this.add.circle(X + Phaser.Math.Between(-170, 170), middle + Phaser.Math.Between(-60, 150), Phaser.Math.Between(14, 40), 0xffffff, 0.8)
        .setStrokeStyle(3, 0x8fd3ff).setDepth(30);
      play('pop', 1.3 + Math.random());
      this.tweens.add({ targets: b, y: b.y - 200, alpha: 0, duration: 900, onComplete: () => b.destroy() });
    } });
  }

  private playBall() {
    const ball = this.emoji(X - 320, 500, '🎾', 80);
    this.tweens.add({ targets: ball, x: X + 320, duration: 800, yoyo: true, onComplete: () => ball.destroy() });
    this.tweens.add({ targets: ball, y: 240, duration: 400, yoyo: true, repeat: 3, ease: 'Quad.out' });
    this.time.addEvent({ delay: 400, repeat: 3, callback: () => (play('boing', 1.2), this.hop(110)) });
  }

  private sleep() {
    play('snore');
    const night = this.add.rectangle(X, 360, FULL_W, FULL_H, 0x1d1847, 0).setDepth(25);
    const zzz = this.emoji(X + 200, 260, '💤', 110).setAlpha(0);
    this.tweens.add({ targets: [night, zzz], alpha: 0.75, duration: 500, hold: 600, yoyo: true, onComplete: () => {
      night.destroy();
      zzz.destroy();
    } });
  }

  /** Nowy etap: konfetti i monety; dorosły trafia do gabloty. */
  private grow() {
    const grown = stageOf(this.pet) === STAGES.length - 1;
    session.save.coins += grown ? 100 : 30;
    if (grown && !session.save.squishies.includes(this.pet.id)) session.save.squishies.push(this.pet.id);
    session.persist();
    this.refresh();
    this.busy = true;
    play('win');
    confetti(this, 120);
    say(grown ? 'Jestem już duży!' : 'Urosłem!');
    toast(this, grown ? '+100 monet i nowy squishy!' : '+30 monet!');
    this.time.delayedCall(1800, () => this.scene.restart());
  }

  update() {
    if (!this.bars?.scene || !hatched(this.pet)) return;
    const needs = needsNow(this.pet);
    this.bars.clear();
    needs.forEach((v, i) => {
      const x = 240 + i * 200 - 70;
      this.bars.fillStyle(0xf0e4ee).fillRoundedRect(x, 692, 140, 14, 7);
      this.bars.fillStyle(v < 30 ? 0xff5d6c : v < WANTS_BELOW ? 0xffc53d : 0x6fd66f).fillRoundedRect(x, 692, Math.max(14, 1.4 * v), 14, 7);
    });
    const low = needs.indexOf(Math.min(...needs));
    const wants = needs[low] < WANTS_BELOW;
    this.bubble.setVisible(wants);
    if (wants && this.wish.text !== CARE[low].icon) this.wish.setText(CARE[low].icon);
  }
}
