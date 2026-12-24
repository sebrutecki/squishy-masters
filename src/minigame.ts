import Phaser from 'phaser';
import { burst, praise, shout } from './fx';
import { finishTask } from './reward';
import { BLEED, FULL_W } from './res';
import { play } from './sound';
import { closeButton, hud, label, panel, skipButton } from './ui';

/** Wspólna rama minigier: tło, paski, przycisk wyjścia, licznik i nagroda. */
export abstract class MiniGame extends Phaser.Scene {
  protected done = 0;
  protected goal = 1;
  protected finished = false;
  private streak = 0; // trafienia z rzędu
  private counter!: Phaser.GameObjects.Text;
  private refreshHud = () => {};

  protected frame(icon: string, goal: number, sky: number, land: number) {
    this.done = 0;
    this.goal = goal;
    this.finished = false;
    this.streak = 0;
    const g = this.add.graphics();
    g.fillStyle(sky).fillRect(-BLEED, -BLEED, FULL_W, BLEED);
    g.fillGradientStyle(sky, sky, 0xffffff, 0xffffff, 1).fillRect(-BLEED, 0, FULL_W, 520);
    g.fillStyle(land).fillEllipse(260, 640, 900, 320).fillEllipse(1060, 660, 900, 300).fillRect(-BLEED, 520, FULL_W, 200 + BLEED);
    const sun = this.add.circle(1150, 190, 52, 0xffe36b);
    this.tweens.add({ targets: sun, scale: 1.14, duration: 1400, yoyo: true, repeat: -1 });
    for (let i = 0; i < 4; i++) {
      const cloud = this.add.container(Phaser.Math.Between(0, 1280), 150 + i * 75).setAlpha(0.85);
      for (const [dx, dy, r] of [[0, 0, 34], [32, 8, 25], [-32, 9, 22]]) cloud.add(this.add.circle(dx, dy, r, 0xffffff));
      this.tweens.add({ targets: cloud, x: cloud.x + Phaser.Math.Between(80, 200), duration: 9000 + i * 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.refreshHud = hud(this);
    closeButton(this);
    skipButton(this);
    panel(this, 800, 50, 250, 80);
    label(this, 735, 50, icon, 44);
    this.counter = label(this, 850, 50, `0/${goal}`, 40);
  }

  protected score(delta = 1) {
    if (this.finished) return;
    this.done = Math.max(0, this.done + delta);
    this.counter.setText(`${this.done}/${this.goal}`);
    this.tweens.add({ targets: this.counter, scale: { from: 1.6, to: 1 }, duration: 260, ease: 'Back.out' });
    if (delta > 0) {
      const at = this.scoreAt();
      burst(this, at.x, at.y, 12, 110);
      shout(this, at.x, at.y - 40, `+${delta}`);
      play('coin', 1 + Math.min(this.streak, 10) * 0.07); // seria gra coraz wyżej
      if (this.done < this.goal) praise(this, ++this.streak);
    } else if (delta < 0) {
      this.streak = 0;
      this.cameras.main.shake(220, 0.01);
      this.cameras.main.flash(180, 255, 120, 120);
    }
    if (this.done >= this.goal) {
      this.finished = true;
      finishTask(this, this.refreshHud);
    }
  }

  /** Gdzie sypnąć iskierkami: domyślnie tam, gdzie był palec. */
  protected scoreAt() {
    const p = this.input.activePointer;
    return this.cameras.main.getWorldPoint(p.x, p.y);
  }

  protected wobble(target: Phaser.GameObjects.Components.Transform) {
    const x = target.x;
    this.tweens.add({ targets: target, x: x + 10, duration: 60, yoyo: true, repeat: 2, onComplete: () => (target.x = x) });
  }
}
