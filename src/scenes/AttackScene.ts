import Phaser from 'phaser';
import { FULL_H, FULL_W } from '../res';
import { SQUISHY_LIST } from '../art/squishy';
import { alive, burst, confetti, popIn, sunburst } from '../fx';
import { hires } from '../res';
import { play } from '../sound';
import { session } from '../state';
import { avatar } from '../texture';
import { button, label, panel, say } from '../ui';

const CX = 640;
const CY = 430;
const REWARD = 20;

interface Walker {
  toy: Phaser.GameObjects.Image;
  x: number;
  y: number;
  size: number;
  phase: number;
  hugging: boolean; // doszedł do dziewczynki i się tuli
}

/** Squishy idą ze wszystkich stron i trzeba je przytulić (dotknąć). Nie da się przegrać. */
export class AttackScene extends Phaser.Scene {
  private resume: string[] = [];
  private walkers: Walker[] = [];
  private toSpawn = 0;
  private total = 0;
  private hugged = 0;
  private boss?: Walker;
  private bossHits = 0;
  private counter!: Phaser.GameObjects.Text;

  constructor() {
    super('attack');
  }

  init(data: { resume?: string[] }) {
    this.resume = data.resume ?? [];
  }

  create() {
    const easy = session.player.difficulty.easy;
    this.walkers = [];
    this.boss = undefined;
    this.total = this.toSpawn = easy ? 12 : 22;
    this.hugged = 0;
    hires(this);
    this.input.addPointer(3); // można tulić kilkoma palcami naraz

    this.add.rectangle(CX, 360, FULL_W, FULL_H, 0xff9fd0, 0.85).setInteractive();
    sunburst(this, CX, CY, 800, 0xffffff, 0.3);
    const title = label(this, CX, 70, 'ATAK SQUISHY!', 84).setColor('#ffffff').setStroke('#4a3350', 14).setDepth(900);
    this.tweens.add({ targets: title, scale: { from: 0.2, to: 1 }, duration: 500, ease: 'Back.out' });
    this.tweens.add({ targets: title, angle: { from: -3, to: 3 }, duration: 180, yoyo: true, repeat: -1 });
    label(this, CX, 150, '👆 Dotknij, żeby przytulić!', 36).setDepth(900);
    this.counter = label(this, 1150, 70, `💗 0/${this.total}`, 48).setDepth(900);

    const look = session.look();
    const girl = avatar(this, CX, CY, look, 'full', 170, 255).setDepth(CY);
    alive(this, girl, () => look, 'full', 170, 255);

    play('honk');
    this.time.delayedCall(250, () => play('honk'));
    this.cameras.main.shake(400, 0.008);
    say('Atak squishy! Chcą się przytulać! Dotykaj je szybko!');
    this.time.addEvent({ delay: easy ? 900 : 550, repeat: this.total - 1, startAt: 0, callback: () => this.spawn() });
  }

  private spawn() {
    const owned = session.save.squishies;
    const pool = SQUISHY_LIST.filter((q) => owned.includes(q.id) || Math.random() < 0.15).map((q) => q.id);
    const id = Phaser.Utils.Array.GetRandom(pool.length > 3 ? pool : SQUISHY_LIST.map((q) => q.id)) as string;
    this.toSpawn--;
    this.walkers.push(this.walker(id, session.player.difficulty.easy ? 160 : 130));
  }

  /** Nowy squishy wchodzi zza losowej krawędzi. */
  private walker(id: string, size: number): Walker {
    const side = Phaser.Math.Between(0, 3);
    const x = side === 0 ? -80 : side === 1 ? 1360 : Phaser.Math.Between(80, 1200);
    const y = side === 2 ? 800 : side === 3 ? -80 : Phaser.Math.Between(220, 660);
    const toy = this.add.image(x, y, id).setDisplaySize(size, size);
    const w: Walker = { toy, x, y, size, phase: Math.random() * 6, hugging: false };
    toy.setInteractive({ useHandCursor: true }).on('pointerdown', () => (w === this.boss ? this.hitBoss() : this.hug(w)));
    play('squeak', 0.8 + Math.random() * 0.6);
    return w;
  }

  private hug(w: Walker) {
    const at = this.walkers.indexOf(w);
    if (at < 0) return;
    this.walkers.splice(at, 1);
    this.hugged++;
    w.toy.disableInteractive();
    this.counter.setText(`💗 ${this.hugged}/${this.total}`);
    this.tweens.add({ targets: this.counter, scale: { from: 1.5, to: 1 }, duration: 220 });
    play('pop', 0.9 + (this.hugged % 8) * 0.09);
    play('squish', 1 + Math.random() * 0.4);
    burst(this, w.toy.x, w.toy.y, 12, 120, ['p-heart', 'p-star']);
    // uścisk i hop do góry
    this.tweens.add({ targets: w.toy, scaleX: w.toy.scaleX * 1.45, scaleY: w.toy.scaleY * 0.7, duration: 90, yoyo: true });
    this.tweens.add({ targets: w.toy, y: w.toy.y - 160, alpha: 0, angle: 360, delay: 160, duration: 420, ease: 'Cubic.in', onComplete: () => w.toy.destroy() });
    if (!this.walkers.length && !this.toSpawn) this.time.delayedCall(600, () => this.bringBoss());
  }

  /** Na koniec przychodzi wielki squishy, który potrzebuje wielu przytulasów. */
  private bringBoss() {
    this.bossHits = session.player.difficulty.easy ? 5 : 10;
    this.boss = this.walker('sq-goldstar', 330);
    this.boss.toy.setDepth(800);
    play('boing', 0.6);
    this.cameras.main.shake(500, 0.012);
    say('Wielki squishy! Przytulaj go mocno!');
  }

  private hitBoss() {
    const boss = this.boss;
    if (!boss) return;
    this.bossHits--;
    play('squish', 0.6 + Math.random() * 0.3);
    play('pop', 1.5 - this.bossHits * 0.08);
    burst(this, boss.toy.x, boss.toy.y, 14, 220, ['p-heart']);
    this.cameras.main.shake(120, 0.006);
    boss.size = Math.max(200, boss.size - 14);
    boss.phase += 2;
    if (this.bossHits > 0) return;
    this.boss = undefined;
    boss.toy.disableInteractive();
    this.tweens.add({ targets: boss.toy, scale: 0, angle: 720, duration: 700, ease: 'Back.in', onComplete: () => this.win() });
  }

  private win() {
    session.save.coins += REWARD;
    session.persist();
    play('win');
    confetti(this, 160);
    const card = this.add.container(CX, 390).setDepth(950);
    card.add(panel(this, 0, 0, 700, 330));
    card.add(label(this, 0, -100, 'Wszyscy przytuleni! 🥰', 50));
    card.add(this.add.image(-60, 0, 'coin').setDisplaySize(64, 64));
    card.add(label(this, 45, 0, `+${REWARD}`, 56));
    card.add(button(this, 0, 100, 240, 84, () => this.finish()).add(label(this, 0, 0, '✔ Dalej', 42)));
    popIn(this, [card], 0);
    say('Hurra! Wszyscy przytuleni!');
  }

  private finish() {
    this.resume.forEach((key) => this.scene.resume(key));
    this.scene.stop();
  }

  update(time: number, delta: number) {
    // gra pod spodem ma stać, nawet jeśli coś właśnie się włączyło
    for (const s of this.game.scene.getScenes(true)) {
      const key = s.sys.settings.key;
      if (key === 'attack') continue;
      this.scene.pause(key);
      if (!this.resume.includes(key)) this.resume.push(key);
    }

    const speed = ((session.player.difficulty.easy ? 90 : 165) * delta) / 1000;
    const all = this.boss ? [...this.walkers, this.boss] : this.walkers;
    for (const w of all) {
      const dx = CX - w.x;
      const dy = CY - w.y;
      const dist = Math.hypot(dx, dy) || 1;
      const stop = w.size * 0.45 + (w === this.boss ? 40 : 45);
      w.hugging = dist <= stop;
      if (!w.hugging) {
        w.x += (dx / dist) * speed * (w === this.boss ? 0.6 : 1);
        w.y += (dy / dist) * speed * (w === this.boss ? 0.6 : 1);
      }
      // kaczy chód: podskok i kiwanie
      const t = time / (w.hugging ? 260 : 110) + w.phase;
      const hop = Math.abs(Math.sin(t));
      w.toy.setPosition(w.x, w.y - hop * (w.hugging ? 8 : 26));
      w.toy.setDisplaySize(w.size * (1 + (1 - hop) * 0.1), w.size * (1 - (1 - hop) * 0.1));
      w.toy.setAngle(Math.sin(t) * 9);
      if (w !== this.boss) w.toy.setDepth(w.y);
      if (w.hugging && Math.random() < 0.012) burst(this, w.x, w.y - 60, 1, 50, ['p-heart']);
    }
  }
}
