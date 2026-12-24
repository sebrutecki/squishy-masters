import Phaser from 'phaser';
import { finishTask } from '../reward';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { closeButton, hud, label, panel } from '../ui';

const LANES = [300, 450, 600];
const CAR_X = 230;

interface Obstacle {
  image: Phaser.GameObjects.Image;
  lane: number;
  done: boolean;
}

/** Omijanie przeszkód: dotknij pasa, na który ma wjechać auto. */
export class DodgeScene extends Phaser.Scene {
  private car!: Phaser.GameObjects.Container;
  private lane = 1;
  private obstacles: Obstacle[] = [];
  private stripes: Phaser.GameObjects.Rectangle[] = [];
  private passed = 0;
  private wait = 0;
  private counter!: Phaser.GameObjects.Text;
  private refreshHud = () => {};

  constructor() {
    super('dodge');
  }

  create() {
    this.lane = 1;
    this.passed = 0;
    this.wait = 800;
    this.obstacles = [];
    this.stripes = [];
    this.cameras.main.setBackgroundColor('#a8e08a');
    this.add.rectangle(640, 450, 1280, 450, 0x8d8a99);
    for (const y of [375, 525]) {
      for (let x = 0; x < 1400; x += 140) this.stripes.push(this.add.rectangle(x, y, 70, 10, 0xf2f2f2));
    }

    this.refreshHud = hud(this);
    closeButton(this);
    panel(this, 800, 50, 240, 80);
    this.add.image(735, 50, 'star').setDisplaySize(56, 56);
    this.counter = label(this, 840, 50, `0/${session.player.difficulty.dodgeGoal}`, 40);
    label(this, 640, 160, 'Dotknij drogi, żeby zmienić pas', 32);

    const look = session.look();
    const k = look.size ?? 1;
    const head = avatar(this, -6, -55 + 62 * (1 - k), look, 'head', 135 * k, 124 * k);
    const body = this.add.image(0, 12, 'carBody').setDisplaySize(200, 100);
    this.car = this.add.container(CAR_X, LANES[this.lane], [head, body]).setDepth(10);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < 200) return; // górny pasek to przyciski
      const lane = LANES.reduce((best, y, i) => (Math.abs(p.y - y) < Math.abs(p.y - LANES[best]) ? i : best), 0);
      if (lane === this.lane) return;
      this.lane = lane;
      play('tap');
      this.tweens.add({ targets: this.car, y: LANES[lane], duration: 180, ease: 'Sine.out' });
    });
  }

  update(_time: number, delta: number) {
    const { dodgeGoal, dodgeSpeed, dodgeEveryMs, dodgePenalty } = session.player.difficulty;
    if (this.passed >= dodgeGoal) return;
    const dt = Math.min(delta, 50);
    const step = (dodgeSpeed * dt) / 1000;

    for (const stripe of this.stripes) stripe.x = stripe.x < -60 ? stripe.x + 1400 - step : stripe.x - step;

    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = dodgeEveryMs;
      const lane = Phaser.Math.Between(0, 2);
      const key = Phaser.Utils.Array.GetRandom(['cone', 'rock', 'box']);
      this.obstacles.push({ image: this.add.image(1360, LANES[lane], key).setDisplaySize(100, 100), lane, done: false });
    }

    for (const o of this.obstacles) {
      o.image.x -= step;
      if (o.done) continue;
      if (o.lane === this.lane && Math.abs(o.image.x - CAR_X) < 110) {
        o.done = true;
        o.image.setAlpha(0.35);
        play('bump');
        this.cameras.main.shake(200, 0.008);
        this.passed = Math.max(0, this.passed - dodgePenalty);
      } else if (o.image.x < CAR_X - 130) {
        o.done = true;
        play('good');
        this.passed++;
      }
      this.counter.setText(`${this.passed}/${dodgeGoal}`);
      if (this.passed >= dodgeGoal) {
        finishTask(this, this.refreshHud);
        break;
      }
    }

    this.obstacles = this.obstacles.filter((o) => {
      if (o.image.x > -100) return true;
      o.image.destroy();
      return false;
    });
  }
}
