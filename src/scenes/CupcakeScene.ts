import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { button, label } from '../ui';

const FROSTING = [0xff8fc0, 0x8a5a3c, 0xfff3b0, 0x8fe0c0, 0xc9a6f0];
const CUPS = [0x5bb8f5, 0xff5d6c, 0xffd34d, 0x6fd66f, 0xa678e2];
const TOPPINGS = ['🍓', '🍒', '⭐', '🍭', '🫐'];

type Order = number[]; // [krem, posypka, papilotka]

/** Babeczki: ozdób tak, jak na zamówieniu. */
export class CupcakeScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private order: Order = [];
  private mine: (number | undefined)[] = [];
  private locked = false;

  constructor() {
    super('cupcake');
  }

  create() {
    this.frame('🧁', session.player.difficulty.cupcakeOrders, 0xffe9d6, 0xf2c9a0);
    this.board = this.add.container(0, 0);
    this.round();
  }

  private cupcake(x: number, y: number, k: number, parts: (number | undefined)[]) {
    const [frosting, topping, cup] = parts;
    const g = this.add.graphics().lineStyle(6, 0x4a3350);
    const shape = [[-90, 20], [90, 20], [66, 130], [-66, 130]].map(([a, b]) => new Phaser.Math.Vector2(a, b));
    g.fillStyle(cup === undefined ? 0xffffff : CUPS[cup]).fillPoints(shape, true).strokePoints(shape, true, true);
    for (const dx of [-36, 0, 36]) g.lineBetween(dx * 1.2, 26, dx, 124);
    g.fillStyle(frosting === undefined ? 0xf4e2c8 : FROSTING[frosting]);
    for (const [dx, dy, r] of [[-56, 4, 44], [56, 4, 44], [0, -6, 56], [0, -46, 42]]) g.fillCircle(dx, dy, r);
    const box = this.add.container(x, y, [g]).setScale(k);
    if (topping !== undefined) box.add(label(this, 0, -90, TOPPINGS[topping], 70).setPadding(8));
    return box;
  }

  private round() {
    const { cupcakeParts, cupcakeChoices, orderShownMs } = session.player.difficulty;
    this.board.removeAll(true);
    this.locked = false;
    this.order = Array.from({ length: cupcakeParts }, () => Phaser.Math.Between(0, cupcakeChoices - 1));
    this.mine = Array.from({ length: cupcakeParts }, () => undefined);

    this.board.add(label(this, 300, 140, 'Zamówienie', 36));
    const wanted = this.cupcake(300, 300, 0.95, this.order);
    this.board.add(wanted);
    if (orderShownMs) {
      this.time.delayedCall(orderShownMs, () => {
        if (!wanted.scene) return;
        wanted.setVisible(false);
        this.board.add(label(this, 300, 300, '❓', 120).setPadding(10));
      });
    }

    let preview = this.cupcake(920, 300, 0.95, this.mine);
    this.board.add(preview);
    const redraw = () => {
      preview.destroy();
      preview = this.cupcake(920, 300, 0.95, this.mine);
      this.board.add(preview);
    };

    for (let part = 0; part < cupcakeParts; part++) {
      const y = 495 + part * 82;
      for (let i = 0; i < cupcakeChoices; i++) {
        const x = 640 + (i - (cupcakeChoices - 1) / 2) * 130;
        const choice = button(this, x, y, 116, 72, () => {
          if (this.locked || this.finished) return;
          this.mine[part] = i;
          play('pop', 1 + part * 0.15);
          redraw();
          this.check();
        });
        if (part === 1) choice.add(label(this, 0, 0, TOPPINGS[i], 40).setPadding(6));
        else choice.add(this.add.circle(0, 0, 24, part ? CUPS[i] : FROSTING[i]).setStrokeStyle(4, 0x4a3350));
        this.board.add(choice);
      }
    }
  }

  private check() {
    if (this.mine.some((v) => v === undefined)) return;
    if (this.mine.some((v, i) => v !== this.order[i])) return void play('bump');
    this.locked = true;
    play('good');
    this.score();
    if (!this.finished) this.time.delayedCall(1100, () => this.round());
  }

  protected scoreAt() {
    return new Phaser.Math.Vector2(920, 280);
  }
}
