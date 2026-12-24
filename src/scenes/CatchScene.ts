import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label } from '../ui';

type Falling = { obj: Phaser.GameObjects.Text | Phaser.GameObjects.Image; good: boolean };

/** Łapanie owoców: koszyk jedzie tam, gdzie dotkniesz. */
export class CatchScene extends MiniGame {
  private basket!: Phaser.GameObjects.Image;
  private items: Falling[] = [];
  private targetX = 640;
  private wait = 0;

  constructor() {
    super('catch');
  }

  create() {
    this.items = [];
    this.targetX = 640;
    this.wait = 400;
    this.frame('🍎', session.player.difficulty.catchGoal, 0xaee4ff, 0x9bd672);
    label(this, 640, 140, 'Przesuwaj koszyk palcem', 32);
    this.basket = this.add.image(640, 630, 'basket').setDisplaySize(190, 119).setDepth(5);
    const move = (p: Phaser.Input.Pointer) => (this.targetX = Phaser.Math.Clamp(this.cameras.main.getWorldPoint(p.x, p.y).x, 90, 1190));
    this.input.on('pointerdown', move);
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => p.isDown && move(p));
  }

  protected scoreAt() {
    return new Phaser.Math.Vector2(this.basket.x, this.basket.y - 50);
  }

  update(_t: number, delta: number) {
    if (this.finished) return;
    const { catchSpeed, catchEveryMs, catchRocks } = session.player.difficulty;
    const dt = Math.min(delta, 50);
    this.basket.x += (this.targetX - this.basket.x) * Math.min(1, dt / 90);

    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = catchEveryMs;
      const x = Phaser.Math.Between(110, 1170);
      const good = !catchRocks || Math.random() > 0.25;
      const obj = good
        ? label(this, x, 100, Phaser.Utils.Array.GetRandom(['🍎', '🍌', '🍓', '🍊', '🍐', '🍇']), 76)
        : this.add.image(x, 100, 'rock').setDisplaySize(90, 90);
      this.tweens.add({ targets: obj, angle: { from: -18, to: 18 }, duration: 500, yoyo: true, repeat: -1 });
      this.items.push({ obj, good });
    }

    this.items = this.items.filter(({ obj, good }) => {
      obj.y += (catchSpeed * dt) / 1000;
      if (obj.y > 560 && obj.y < 640 && Math.abs(obj.x - this.basket.x) < 110) {
        obj.destroy();
        if (good) {
          play('pop');
          this.tweens.add({ targets: this.basket, scaleY: this.basket.scaleX * 0.75, duration: 80, yoyo: true });
          this.score();
        } else {
          play('bump');
          this.cameras.main.shake(200, 0.008);
          this.score(-2);
        }
        return false;
      }
      if (obj.y < 760) return true;
      obj.destroy();
      return false;
    });
  }
}
