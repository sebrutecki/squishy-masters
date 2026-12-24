import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { button, label, panel } from '../ui';

const FLAVOURS = [0xff8fb3, 0x9a6a4a, 0xfff0a0, 0x9fe8b0, 0xb79cf2];

/** Lodziarnia: ułóż gałki tak jak na wzorze, od dołu. */
export class IceCreamScene extends MiniGame {
  private order: number[] = [];
  private built: Phaser.GameObjects.Image[] = [];
  private sample!: Phaser.GameObjects.Container;
  private locked = false;
  private hideTimer?: Phaser.Time.TimerEvent;

  constructor() {
    super('icecream');
  }

  create() {
    const { orders, orderShownMs } = session.player.difficulty;
    this.built = [];
    this.locked = false;
    this.frame('🍦', orders, 0xffe3f0, 0xffc2dc);
    panel(this, 260, 370, 300, 470);
    label(this, 260, 165, 'Wzór', 36);
    this.sample = this.add.container(260, 540);
    this.add.image(680, 540, 'wafer').setDisplaySize(130, 169);

    FLAVOURS.forEach((color, i) => {
      const b = button(this, 420 + i * 195, 665, 170, 100, () => this.addScoop(i));
      b.add(this.add.image(0, 0, 'scoop').setDisplaySize(105, 84).setTint(color));
    });

    if (orderShownMs) {
      button(this, 1110, 330, 190, 110, () => this.showSample()).add(label(this, 0, 0, '👀 Wzór', 36));
    }
    this.newOrder();
  }

  private scoopAt(x: number, y: number, level: number, flavour: number) {
    return this.add.image(x, y - 75 - level * 58, 'scoop').setDisplaySize(130, 104).setTint(FLAVOURS[flavour]);
  }

  private newOrder() {
    const { scoops } = session.player.difficulty;
    this.built.forEach((i) => i.destroy());
    this.built = [];
    this.locked = false;
    this.order = Array.from({ length: scoops }, () => Phaser.Math.Between(0, FLAVOURS.length - 1));
    this.sample.removeAll(true);
    this.sample.add(this.add.image(0, 0, 'wafer').setDisplaySize(110, 143));
    this.order.forEach((f, level) => this.sample.add(this.scoopAt(0, 10, level, f).setDisplaySize(115, 92)));
    this.showSample();
  }

  private showSample() {
    const { orderShownMs } = session.player.difficulty;
    this.sample.setVisible(true);
    this.hideTimer?.remove();
    if (orderShownMs) this.hideTimer = this.time.delayedCall(orderShownMs, () => this.sample.setVisible(false));
  }

  private addScoop(flavour: number) {
    if (this.locked || this.finished) return;
    const level = this.built.length;
    if (flavour !== this.order[level]) {
      play('bump');
      this.built.forEach((i) => this.wobble(i));
      this.cameras.main.shake(150, 0.004);
      return;
    }
    play('squish');
    const scoop = this.scoopAt(680, 540, level, flavour);
    this.built.push(scoop);
    this.tweens.add({ targets: scoop, y: { from: scoop.y - 90, to: scoop.y }, duration: 220, ease: 'Bounce.out' });
    if (this.built.length < this.order.length) return;
    this.locked = true;
    play('good');
    this.score();
    if (!this.finished) this.time.delayedCall(1000, () => this.newOrder());
  }
}
