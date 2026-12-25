import Phaser from 'phaser';
import { MiniGame } from '../minigame';
import { play } from '../sound';
import { session } from '../state';
import { label, say } from '../ui';

const FISH = [
  { color: 0xff5d6c, ask: 'Złów czerwoną rybkę!' },
  { color: 0x3f8fe0, ask: 'Złów niebieską rybkę!' },
  { color: 0xffd34d, ask: 'Złów żółtą rybkę!' },
  { color: 0x4cc45a, ask: 'Złów zieloną rybkę!' },
  { color: 0xa678e2, ask: 'Złów fioletową rybkę!' },
  { color: 0xff9f43, ask: 'Złów pomarańczową rybkę!' },
];

interface Swimmer {
  box: Phaser.GameObjects.Container;
  kind: number;
  speed: number;
}

/** Łowienie: kotek prosi o rybkę w danym kolorze. */
export class FishScene extends MiniGame {
  private fish: Swimmer[] = [];
  private wanted = 0;
  private sign!: Phaser.GameObjects.Text;
  private swatch!: Phaser.GameObjects.Arc;

  constructor() {
    super('fishing');
  }

  create() {
    const { fishGoal, fishKinds, fishSpeed } = session.player.difficulty;
    this.frame('🎣', fishGoal, 0xcdeeff, 0x7fd0f5);
    this.add.rectangle(640, 700, 2800, 940, 0x63c4f0).setOrigin(0.5, 0).setPosition(640, 230);
    label(this, 150, 165, '🐱', 90).setPadding(10);
    this.sign = label(this, 640, 150, '', 40);
    this.swatch = this.add.circle(1000, 150, 36).setStrokeStyle(6, 0x4a3350);

    // po dwie rybki z każdego koloru, na trzech głębokościach
    this.fish = Array.from({ length: fishKinds * 2 }, (_, i) => {
      const kind = i % fishKinds;
      const dir = i % 2 ? -1 : 1;
      const g = this.add.graphics().fillStyle(FISH[kind].color).lineStyle(6, 0x4a3350);
      g.fillTriangle(-40, 0, -82, -34, -82, 34).strokeTriangle(-40, 0, -82, -34, -82, 34);
      g.fillEllipse(0, 0, 120, 78).strokeEllipse(0, 0, 120, 78);
      g.fillStyle(0xffffff).fillCircle(28, -10, 13).fillStyle(0x4a3350).fillCircle(32, -10, 6);
      const box = this.add.container((i * 1280) / (fishKinds * 2), 300 + ((i * 7) % 4) * 112, [g]);
      box.setScale(dir, 1).setSize(170, 100).setInteractive({ useHandCursor: true });
      const swimmer = { box, kind, speed: dir * fishSpeed * Phaser.Math.FloatBetween(0.75, 1.25) };
      box.on('pointerdown', () => this.catch(swimmer));
      return swimmer;
    });
    this.ask();
  }

  private ask() {
    const { fishKinds } = session.player.difficulty;
    this.wanted = (this.wanted + Phaser.Math.Between(1, fishKinds - 1)) % fishKinds;
    this.sign.setText(FISH[this.wanted].ask);
    this.swatch.setFillStyle(FISH[this.wanted].color);
    say(FISH[this.wanted].ask);
  }

  private catch(f: Swimmer) {
    if (this.finished) return;
    if (f.kind !== this.wanted) {
      play('bump');
      this.tweens.add({ targets: f.box, angle: 20, duration: 70, yoyo: true, repeat: 2 });
      if (session.player.difficulty.dodgePenalty) this.score(-1);
      return;
    }
    play('pop');
    this.score();
    // złowiona wypływa od nowa z boku
    f.box.x = f.speed > 0 ? -160 : 1440;
    if (!this.finished) this.ask();
  }

  update(_time: number, delta: number) {
    for (const f of this.fish) {
      f.box.x += (f.speed * Math.min(delta, 50)) / 1000;
      if (f.box.x > 1460) f.box.x = -170;
      if (f.box.x < -180) f.box.x = 1450;
    }
  }
}
