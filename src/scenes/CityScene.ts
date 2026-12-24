import Phaser from 'phaser';
import { play } from '../sound';
import { session, type SpotId } from '../state';
import { avatar } from '../texture';
import { button, hud, label, panel, say, toast } from '../ui';

const ROAD_Y = 430;

interface Spot {
  id: SpotId;
  name: string;
  x: number;
  y: number; // środek rysunku
  w: number;
  h: number;
  stopY: number; // gdzie parkuje auto
}

const top = (id: SpotId, name: string, x: number): Spot => ({ id, name, x, y: 240, w: 200, h: 220, stopY: 365 });
const bottom = (id: SpotId, name: string, x: number, w = 240): Spot => ({ id, name, x, y: 605, w, h: 180, stopY: 505 });

const SPOTS: Spot[] = [
  top('home', 'Dom', 140),
  top('squishyShop', 'Squishy', 390),
  top('hairdresser', 'Fryzjer', 640),
  top('jeweller', 'Jubiler', 890),
  top('restaurant', 'Pyszności', 1140),
  bottom('park', 'Park', 165),
  bottom('playground', 'Plac zabaw', 480),
  bottom('school', 'Szkoła', 800),
  bottom('boutique', 'Butik', 1115, 170),
];

// gdzie pojawiają się zadania i jaka to minigra
const GAMES: Partial<Record<SpotId, { scene: string; prompt: string }>> = {
  park: { scene: 'poop', prompt: 'Posprzątaj po piesku!' },
  playground: { scene: 'dodge', prompt: 'Omijaj przeszkody!' },
  school: { scene: 'memory', prompt: 'Znajdź takie same obrazki!' },
};

const spotById = (id: SpotId) => SPOTS.find((s) => s.id === id)!;

export class CityScene extends Phaser.Scene {
  private car!: Phaser.GameObjects.Container;
  private driving = false;

  constructor() {
    super('city');
  }

  create() {
    this.driving = false;
    this.cameras.main.setBackgroundColor('#a8e08a');
    this.drawRoad();

    for (const spot of SPOTS) {
      this.add.image(spot.x, spot.y, spot.id).setDisplaySize(spot.w, spot.h);
      const nameY = spot.y < ROAD_Y ? 112 : 698;
      panel(this, spot.x, nameY, 190, 40);
      label(this, spot.x, nameY, spot.name, 26);
      this.add
        .zone(spot.x, spot.y, 230, 220)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.driveTo(spot));
    }

    const at = spotById(session.save.spot);
    const look = session.look();
    const k = look.size ?? 1;
    const head = avatar(this, -4, -36 + 41 * (1 - k), look, 'head', 90 * k, 83 * k);
    const body = this.add.image(0, 8, 'carBody').setDisplaySize(130, 65);
    this.car = this.add.container(at.x, at.stopY, [head, body]).setDepth(10);

    hud(this);
    button(this, 1225, 48, 80, 72, () => this.scene.start('select')).add(
      this.add.image(0, 0, 'people').setDisplaySize(56, 56),
    );

    if (session.save.task) this.showTask(session.save.task, false);
    else this.planTask();
  }

  private drawRoad() {
    const g = this.add.graphics();
    g.fillStyle(0x8d8a99).fillRect(0, ROAD_Y - 45, 1280, 90);
    g.fillStyle(0xf2f2f2);
    for (let x = 20; x < 1280; x += 90) g.fillRect(x, ROAD_Y - 4, 45, 8);
    g.fillStyle(0x8d8a99);
    for (const s of SPOTS) {
      const [from, to] = s.y < ROAD_Y ? [s.stopY - 20, ROAD_Y] : [ROAD_Y, s.stopY + 30];
      g.fillRect(s.x - 32, from, 64, to - from);
    }
  }

  private planTask() {
    const [min, max] = session.player.difficulty.taskDelayMs;
    this.time.delayedCall(Phaser.Math.Between(min, max), () => {
      const choices = (Object.keys(GAMES) as SpotId[]).filter((id) => id !== session.save.spot);
      session.save.task = Phaser.Utils.Array.GetRandom(choices);
      session.persist();
      this.showTask(session.save.task, true);
    });
  }

  private showTask(id: SpotId, announce: boolean) {
    const spot = spotById(id);
    const marker = this.add.image(spot.x + 70, spot.y - 75, 'star').setDisplaySize(90, 90).setDepth(20);
    this.tweens.add({ targets: marker, y: marker.y - 22, duration: 450, yoyo: true, repeat: -1 });
    if (announce) {
      play('good');
      toast(this, 'Nowe zadanie!');
    }
  }

  private driveTo(spot: Spot) {
    if (this.driving) return;
    play('tap');
    if (spot.id === session.save.spot) return this.arrive(spot);
    this.driving = true;

    const points = [
      { x: this.car.x, y: ROAD_Y - 10 },
      { x: spot.x, y: ROAD_Y - 10 },
      { x: spot.x, y: spot.stopY },
    ];
    let prev = { x: this.car.x, y: this.car.y };
    const tweens = points.map((p) => {
      const dir = p.x < prev.x ? -1 : p.x > prev.x ? 1 : 0;
      const duration = Math.max(120, Phaser.Math.Distance.Between(prev.x, prev.y, p.x, p.y) * 1.8);
      prev = p;
      return {
        x: p.x,
        y: p.y,
        duration,
        onStart: () => {
          if (dir) this.car.setScale(dir, 1);
        },
      };
    });
    this.tweens.chain({
      targets: this.car,
      tweens,
      onComplete: () => {
        this.driving = false;
        session.save.spot = spot.id;
        session.persist();
        this.arrive(spot);
      },
    });
  }

  private arrive(spot: Spot) {
    switch (spot.id) {
      case 'home':
        return void this.scene.start('home');
      case 'restaurant':
        return void this.scene.start('restaurant');
      case 'squishyShop':
      case 'hairdresser':
      case 'jeweller':
      case 'boutique':
        return void this.scene.start('shop', { shop: spot.id });
    }

    const game = GAMES[spot.id];
    if (!game || session.save.task !== spot.id) return toast(this, 'Poczekaj na gwiazdkę!');

    const { energyCost, foodCost } = session.player.difficulty;
    if (session.save.energy < energyCost) return toast(this, 'Jestem śpiąca. Jedźmy do domu!');
    if (session.save.food < foodCost) return toast(this, 'Jestem głodna. Chodźmy coś zjeść!');

    say(game.prompt);
    this.scene.start(game.scene);
  }
}
