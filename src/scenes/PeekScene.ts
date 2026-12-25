import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label } from '../ui';

/** A kuku: squishy wyskakują z norek; w trudniejszej wersji pszczółki lepiej zostawić. */
export class PeekScene extends MiniGame {
  private holes: { x: number; y: number; busy: boolean }[] = [];

  constructor() {
    super('peek');
  }

  create() {
    const { peekGoal, peekEveryMs, peekTraps } = session.player.difficulty;
    this.frame('🕳️', peekGoal, 0xcdeeff, 0x9bd874);
    label(this, 640, 140, peekTraps ? 'Łap squishy, nie dotykaj pszczółek!' : 'Łap squishy!', 36);
    const cols = peekTraps ? 4 : 3;
    this.holes = Array.from({ length: cols * 2 }, (_, i) => ({
      x: 640 + ((i % cols) - (cols - 1) / 2) * 260,
      y: 370 + Math.floor(i / cols) * 220,
      busy: false,
    }));
    for (const h of this.holes) {
      this.add.ellipse(h.x, h.y + 10, 200, 62, 0xa9744a).setStrokeStyle(6, 0x4a3350);
      this.add.ellipse(h.x, h.y + 8, 160, 40, 0x5c3b28);
    }
    this.time.addEvent({ delay: peekEveryMs, loop: true, callback: () => this.pop() });
    this.pop();
  }

  private pop() {
    const free = this.holes.filter((h) => !h.busy);
    if (this.finished || !free.length) return;
    const { peekShowMs, peekTraps } = session.player.difficulty;
    const hole = Phaser.Utils.Array.GetRandom(free);
    hole.busy = true;
    const bee = peekTraps && Math.random() < 0.25;
    const thing = bee
      ? label(this, hole.x, hole.y + 12, '🐝', 100).setPadding(10)
      : this.add.image(hole.x, hole.y + 12, Phaser.Utils.Array.GetRandom(SQUISHY_LIST).id).setDisplaySize(150, 150);
    thing.setOrigin(0.5, 1);
    const full = thing.scaleY;
    thing.scaleY = 0;
    this.tweens.add({ targets: thing, scaleY: full, duration: 180, ease: 'Back.out' });
    const hide = () => {
      this.tweens.add({ targets: thing, scaleY: 0, duration: 160, onComplete: () => {
        thing.destroy();
        hole.busy = false;
      } });
    };
    const timer = this.time.delayedCall(peekShowMs, hide);
    thing.setInteractive({ useHandCursor: true }).once('pointerdown', () => {
      if (this.finished) return;
      timer.remove();
      play(bee ? 'bump' : 'pop', 1.2);
      this.score(bee ? -1 : 1);
      hide();
    });
  }
}
