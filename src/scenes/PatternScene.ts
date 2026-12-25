import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label, panel } from '../ui';

const SYMBOLS = ['🍓', '🍌', '🍇', '⭐', '❤️', '🌸', '🐸', '🐱', '⚽', '🎈'];
const EASY = ['AB'];
const HARD = ['ABC', 'AABB', 'ABB', 'AAB', 'ABCB'];

/** Wzorki: co będzie następne? */
export class PatternScene extends MiniGame {
  private items: Phaser.GameObjects.GameObject[] = [];
  private locked = false;

  constructor() {
    super('pattern');
  }

  create() {
    this.frame('🔁', session.player.difficulty.patternRounds, 0xd8f4e8, 0x9be0c4);
    label(this, 640, 150, 'Co będzie następne?', 44);
    this.items = [];
    this.round();
  }

  private round() {
    const { easy } = session.player.difficulty;
    this.items.forEach((i) => i.destroy());
    this.locked = false;
    const pattern = Phaser.Utils.Array.GetRandom(easy ? EASY : HARD);
    const picks = Phaser.Utils.Array.Shuffle([...SYMBOLS]);
    const at = (i: number) => picks['ABC'.indexOf(pattern[i % pattern.length])];
    const length = easy ? 5 : Phaser.Math.Between(7, 9);
    const step = Math.min(160, 1160 / (length + 1));
    const x = (i: number) => 640 + (i - length / 2) * step;

    this.items = [panel(this, 640, 320, step * (length + 1) + 50, 190)];
    for (let i = 0; i <= length; i++) {
      const thing = label(this, x(i), 320, i < length ? at(i) : '❓', Math.round(step * 0.55)).setPadding(10);
      this.tweens.add({ targets: thing, scale: { from: 0, to: 1 }, delay: i * 90, duration: 220, ease: 'Back.out' });
      this.items.push(thing);
    }
    const hole = this.items[this.items.length - 1] as Phaser.GameObjects.Text;

    const answer = at(length);
    // w odpowiedziach są symbole ze wzoru, dopełnione innymi do trzech
    const choices = [answer];
    for (const s of [...new Set(pattern)].map((c) => picks['ABC'.indexOf(c)]).concat(picks.slice(3))) {
      if (choices.length < 3 && !choices.includes(s)) choices.push(s);
    }
    Phaser.Utils.Array.Shuffle(choices).forEach((symbol, i) => {
      const cx = 640 + (i - 1) * 250;
      const back = panel(this, cx, 560, 190, 170);
      const face = label(this, cx, 560, symbol, 96).setPadding(10);
      const zone = this.add.zone(cx, 560, 200, 180).setInteractive({ useHandCursor: true });
      this.items.push(back, face, zone);
      zone.on('pointerdown', () => {
        if (this.locked || this.finished) return;
        if (symbol !== answer) {
          play('bump');
          this.wobble(face);
          // trudniej: po pomyłce nowy wzór, żeby nie zgadywać po kolei
          if (easy) return;
          this.locked = true;
          this.time.delayedCall(600, () => this.round());
          return;
        }
        this.locked = true;
        hole.setText(answer);
        this.tweens.add({ targets: hole, scale: { from: 1.8, to: 1 }, duration: 320, ease: 'Back.out' });
        play('good');
        this.score();
        if (!this.finished) this.time.delayedCall(1100, () => this.round());
      });
    });
  }
}
