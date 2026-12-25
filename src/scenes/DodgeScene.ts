import Phaser from 'phaser';
import { burst, praise } from '../fx';
import { finishTask } from '../reward';
import { BLEED, FULL_W, RES } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { closeButton, hud, label, panel, skipButton } from '../ui';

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
    for (let i = -4; i < 11; i++) {
      const tree = i % 2 === 0;
      this.add.image(60 + i * 190, 165, tree ? 'tree' : 'bush').setDisplaySize(90, tree ? 112 : 63).setAlpha(0.9);
    }
    this.add.rectangle(640, 450, FULL_W, 450, 0x8d8a99);
    this.add.rectangle(640, 222, FULL_W, 14, 0xd9d5e6);
    this.add.rectangle(640, 682, FULL_W, 14, 0xd9d5e6);
    for (const y of [375, 525]) {
      for (let x = -BLEED; x < 2800 - BLEED; x += 140) this.stripes.push(this.add.rectangle(x, y, 70, 10, 0xf2f2f2));
    }

    this.refreshHud = hud(this);
    closeButton(this);
    skipButton(this);
    panel(this, 800, 50, 240, 80);
    this.add.image(735, 50, 'star').setDisplaySize(56, 56);
    this.counter = label(this, 840, 50, `0/${session.player.difficulty.dodgeGoal}`, 40);
    label(this, 640, 122, 'Dotknij drogi, żeby zmienić pas', 30);

    const look = session.look();
    const k = look.size ?? 1;
    const head = avatar(this, -6, -55 + 62 * (1 - k), look, 'head', 135 * k, 124 * k);
    const body = this.add.image(0, 12, session.save.vehicle ?? 'carBody').setDisplaySize(200, 100);
    this.car = this.add.container(CAR_X, LANES[this.lane], [head, body]).setDepth(10);

    this.tweens.add({ targets: [head, body], y: '-=6', duration: 130, yoyo: true, repeat: -1 });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const py = this.cameras.main.getWorldPoint(p.x, p.y).y;
      if (py < 200) return; // górny pasek to przyciski
      const lane = LANES.reduce((best, y, i) => (Math.abs(py - y) < Math.abs(py - LANES[best]) ? i : best), 0);
      if (lane === this.lane) return;
      this.lane = lane;
      play('swoosh');
      this.tweens.add({ targets: this.car, y: LANES[lane], duration: 180, ease: 'Sine.out' });
    });
  }

  update(_time: number, delta: number) {
    const { dodgeGoal, dodgeSpeed, dodgeEveryMs, dodgePenalty } = session.player.difficulty;
    if (this.passed >= dodgeGoal) return;
    const dt = Math.min(delta, 50);
    const step = (dodgeSpeed * dt) / 1000;

    for (const stripe of this.stripes) stripe.x = stripe.x < -BLEED ? stripe.x + 2800 - step : stripe.x - step;

    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = dodgeEveryMs;
      const lane = Phaser.Math.Between(0, 2);
      const key = Phaser.Utils.Array.GetRandom(['cone', 'rock', 'box']);
      this.obstacles.push({ image: this.add.image(Math.max(1360, 640 + this.scale.width / RES / 2 + 60), LANES[lane], key).setDisplaySize(100, 100), lane, done: false });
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
        play('pop', 1.4);
        burst(this, CAR_X, this.car.y - 40, 7, 90);
        praise(this, this.passed + 1);
        this.passed++;
      }
      this.counter.setText(`${this.passed}/${dodgeGoal}`);
      if (this.passed >= dodgeGoal) {
        finishTask(this, this.refreshHud);
        break;
      }
    }

    this.obstacles = this.obstacles.filter((o) => {
      if (o.image.x > 640 - this.scale.width / RES / 2 - 100) return true;
      o.image.destroy();
      return false;
    });
  }
}
