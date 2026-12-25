import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { button, label, say } from '../ui';

const THINGS = [
  { char: '🍌', name: 'bananów' },
  { char: '🥕', name: 'marchewek' },
  { char: '🐟', name: 'rybek' },
  { char: '🍎', name: 'jabłek' },
];

/** Zoo: policz smakołyki (starsza dodaje i odejmuje). */
export class CountScene extends MiniGame {
  private board!: Phaser.GameObjects.Container;
  private locked = false;

  constructor() {
    super('count');
  }

  create() {
    this.frame('🦁', session.player.difficulty.countRounds, 0xfff0c2, 0xd8c070);
    label(this, 120, 470, '🦒', 160);
    label(this, 1165, 480, '🐘', 150);
    this.board = this.add.container(0, 0);
    this.round();
  }

  private round() {
    const { countMax, countMath } = session.player.difficulty;
    this.locked = false;
    this.board.removeAll(true);
    const thing = Phaser.Utils.Array.GetRandom(THINGS);
    let answer: number;

    if (countMath) {
      const plus = Math.random() > 0.4;
      const a = plus ? Phaser.Math.Between(3, countMax - 3) : Phaser.Math.Between(8, countMax);
      const b = plus ? Phaser.Math.Between(2, countMax - a) : Phaser.Math.Between(2, a - 1);
      answer = plus ? a + b : a - b;
      this.board.add(label(this, 640, 280, `${a} ${plus ? '+' : '−'} ${b} = ?`, 130));
      this.board.add(label(this, 640, 150, `Ile będzie ${thing.char}?`, 40));
    } else {
      answer = Phaser.Math.Between(1, countMax);
      this.board.add(label(this, 640, 140, `Ile jest ${thing.name}?`, 40));
      for (let i = 0; i < answer; i++) {
        const inRow = Math.min(answer - Math.floor(i / 4) * 4, 4);
        const x = 640 + ((i % 4) - (inRow - 1) / 2) * 150;
        this.board.add(label(this, x, 260 + Math.floor(i / 4) * 150, thing.char, 100));
      }
      say(`Ile jest ${thing.name}?`);
    }

    const choices = new Set([answer]);
    const count = countMath ? 4 : 3;
    while (choices.size < count) {
      const n = answer + Phaser.Math.Between(-3, 3);
      if (n >= (countMath ? 0 : 1) && n <= countMax) choices.add(n);
    }
    [...choices]
      .sort((a, b) => a - b)
      .forEach((n, i) => {
        const x = 640 + (i - (count - 1) / 2) * 200;
        const choice = button(this, x, 610, 160, 130, () => {
          if (this.locked || this.finished) return;
          if (n !== answer) {
            play('bump');
            this.wobble(choice);
            if (!countMath) return;
            // starsza nie może zgadywać po kolei: po błędzie dostaje nowe zadanie
            this.locked = true;
            this.cameras.main.flash(250, 255, 130, 130);
            say('Nie tym razem. Nowe zadanie!');
            this.time.delayedCall(1100, () => this.round());
            return;
          }
          this.locked = true;
          play('good');
          say(String(n));
          this.score();
          if (!this.finished) this.time.delayedCall(900, () => this.round());
        });
        choice.add(label(this, 0, 0, String(n), 72));
        this.board.add(choice);
      });
  }
}
