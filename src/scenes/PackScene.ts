import Phaser from 'phaser';
import { SQUISHY_LIST } from '../art/squishy';
import { backdrop, burst, confetti, popIn, sunburst } from '../fx';
import { hires } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { button, label, panel, say } from '../ui';

export const PACKS = {
  normal: { price: 30, name: 'Paczka niespodzianka' },
  gold: { price: 60, name: 'Złota paczka' },
};
export type PackKind = keyof typeof PACKS | 'gift';

const rare = (q: (typeof SQUISHY_LIST)[number]) => q.price === 'task';
export const missing = () => SQUISHY_LIST.filter((q) => !session.save.squishies.includes(q.id));

/** Losuje squishy, którego jeszcze nie ma: złota paczka daje rzadkie. */
function draw(kind: PackKind) {
  const pool = missing();
  if (!pool.length) return undefined;
  const best = pool.filter(rare);
  if (kind === 'gold' && best.length) return Phaser.Utils.Array.GetRandom(best);
  // zwykłe wypadają cztery razy częściej niż rzadkie
  const weighted = pool.flatMap((q) => (rare(q) ? [q] : [q, q, q, q]));
  return Phaser.Utils.Array.GetRandom(weighted);
}

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

interface Data {
  kind: PackKind;
  back: string;
  backData?: object;
}

/** Otwieranie paczki albo codziennego prezentu: trzy dotknięcia i niespodzianka. */
export class PackScene extends Phaser.Scene {
  private info!: Data;

  constructor() {
    super('pack');
  }

  init(data: Data) {
    this.info = data;
  }

  create() {
    const { kind } = this.info;
    const save = session.save;
    hires(this);
    backdrop(this, kind === 'gold' ? 0xffe9a8 : kind === 'gift' ? 0xffd0e4 : 0xe5d1ff);

    // nagrodę przyznajemy od razu, żeby nie przepadła przy zamknięciu gry
    let coins = 0;
    let toy: (typeof SQUISHY_LIST)[number] | undefined;
    if (kind === 'gift') {
      save.streak = save.giftDay === yesterday() ? save.streak + 1 : 1;
      save.giftDay = today();
      coins = Math.min(50, 20 + save.streak * 5);
      if (save.streak % 3 === 1) toy = draw('normal'); // dzień 1, 4, 7…
    } else {
      toy = draw(kind);
    }
    if (toy) save.squishies.push(toy.id);
    else if (kind !== 'gift') coins = PACKS[kind].price; // wszystko zebrane: zwrot
    save.coins += coins;
    session.persist();

    const title = kind === 'gift' ? 'Prezent na dziś!' : PACKS[kind].name;
    label(this, 640, 80, title, 60).setStroke('#ffffff', 12);
    const hint = label(this, 640, 650, '👆 Dotknij 3 razy!', 40);

    const box = this.add.image(640, 380, 'sq-gift').setDisplaySize(340, 340);
    if (kind === 'gold') box.setTint(0xffd34d);
    const base = box.scaleX;
    const idle = this.tweens.add({ targets: box, angle: { from: -6, to: 6 }, duration: 400, yoyo: true, repeat: -1 });
    say(kind === 'gift' ? 'Masz prezent! Otwórz go!' : 'Otwórz paczkę!');

    let taps = 0;
    box.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      taps++;
      play('squish', 1 + taps * 0.2);
      play('bump', 1 + taps * 0.5);
      burst(this, box.x, box.y, 8 + taps * 6, 160 + taps * 50);
      this.cameras.main.shake(120 + taps * 60, 0.004 * taps);
      this.tweens.add({ targets: box, scaleX: { from: base * 1.3, to: base * (1 + taps * 0.06) }, scaleY: { from: base * 0.75, to: base * (1 + taps * 0.06) }, duration: 320, ease: 'Elastic.out' });
      if (taps < 3) return;
      box.disableInteractive();
      idle.stop();
      hint.destroy();
      this.tweens.add({ targets: box, scale: base * 2, alpha: 0, angle: 180, duration: 320, onComplete: () => this.reveal(toy, coins) });
    });
  }

  private reveal(toy: (typeof SQUISHY_LIST)[number] | undefined, coins: number) {
    this.cameras.main.flash(350, 255, 255, 255);
    play('win');
    play('sparkle');
    confetti(this, 140);
    sunburst(this, 640, 340, 700, 0xffffff, 0.6).setDepth(-5);

    if (toy) {
      const prize = this.add.image(640, 320, toy.id).setDisplaySize(330, 330);
      const s = prize.scaleX;
      prize.setScale(0);
      this.tweens.add({ targets: prize, scale: s, angle: { from: -200, to: 0 }, duration: 600, ease: 'Back.out' });
      this.tweens.add({ targets: prize, scaleY: s * 0.88, scaleX: s * 1.1, delay: 600, duration: 450, yoyo: true, repeat: -1 });
      panel(this, 640, 520, 620, 80);
      label(this, 640, 520, `${rare(toy) ? '⭐ Rzadki: ' : 'Nowy: '}${toy.name}!`, 40);
      say(`${rare(toy) ? 'Wow, rzadki' : 'Masz nowego'} squishy: ${toy.name}!`);
    } else {
      this.add.image(640, 320, 'coin').setDisplaySize(240, 240);
      say('Dostajesz monety!');
    }
    if (coins) {
      this.add.image(590, toy ? 140 : 500, 'coin').setDisplaySize(64, 64);
      label(this, 700, toy ? 140 : 500, `+${coins}`, 56);
    }

    const { kind, back, backData } = this.info;
    const buttons: Phaser.GameObjects.Container[] = [];
    const add = (x: number, text: string, run: () => void) => {
      const b = button(this, x, 640, 280, 100, run);
      b.add(label(this, 0, 0, text, 32));
      buttons.push(b);
    };
    const again = kind !== 'gift' && session.save.coins >= PACKS[kind].price && missing().length > 0;
    const xs = [toy, again].filter(Boolean).length === 2 ? [320, 640, 960] : toy || again ? [480, 800] : [640];
    let i = 0;
    if (again) {
      add(xs[i++], `🎁 Jeszcze (${PACKS[kind as keyof typeof PACKS].price})`, () => {
        session.save.coins -= PACKS[kind as keyof typeof PACKS].price;
        session.persist();
        this.scene.restart(this.info);
      });
    }
    if (toy) add(xs[i++], '🤗 Pobaw się', () => this.scene.start('squish', { id: toy.id }));
    add(xs[i], '✔ Dalej', () => this.scene.start(back, backData));
    popIn(this, buttons, 120);
  }
}
