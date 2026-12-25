import Phaser from 'phaser';
import { session } from '../state';
import { petWaits } from '../pet';
import { RES } from '../res';
import { button, hud, label, say, toast } from '../ui';
import type { SpotId } from '../state';
import { spotById, type CityScene } from './CityScene';

/** Przyciski i paski nad miastem (nie przesuwają się razem z mapą). */
export class CityUiScene extends Phaser.Scene {
  private arrow!: Phaser.GameObjects.Container;
  private pointer!: Phaser.GameObjects.Text;
  private mapText!: Phaser.GameObjects.Text;
  private skip!: Phaser.GameObjects.Container;
  refresh = () => {};
  private petBadge!: Phaser.GameObjects.Text;
  private needs: { lacking: () => boolean; box: Phaser.GameObjects.Container; hand: Phaser.GameObjects.Text }[] = [];

  constructor() {
    super('cityui');
  }

  private get city() {
    return this.scene.get('city') as CityScene;
  }

  create() {
    this.refresh = hud(this, true);
    button(this, 1225, 48, 80, 72, () => this.city.scene.start('select')).add(
      this.add.image(0, 0, 'people').setDisplaySize(56, 56),
    );
    const map = button(this, 1070, 48, 190, 72, () => this.city.toggleMap());
    this.mapText = label(this, 0, 0, '🗺️ Mapa', 32);
    map.add(this.mapText);

    this.skip = button(this, 750, 48, 210, 72, () => this.city.skipTask());
    this.skip.add(label(this, 0, 0, '⏭️ Inne', 32).setPadding(6));

    // strzałka do zadania, które jest poza ekranem
    this.arrow = button(this, 0, 0, 120, 110, () => {
      if (session.save.task) this.city.driveTo(spotById(session.save.task));
    }, 0xfff3a8);
    this.arrow.add(this.add.image(0, -8, 'star').setDisplaySize(64, 64));
    this.pointer = label(this, 0, 34, '➤', 30);
    this.arrow.add(this.pointer);
    this.arrow.setVisible(false);

    this.needs = [];
    const tired = () => session.save.energy < session.player.difficulty.energyCost;
    const hungry = () => session.save.food < session.player.difficulty.foodCost;
    this.shortcut(90, '🏠', 'Dom', 'home', tired);
    this.petBadge = label(this, 145, 582, '🐣', 40).setPadding(6).setDepth(5);
    // znacznik na mapie bywa niewidoczny, więc do zadania prowadzi też przycisk
    const task = button(this, 390, 638, 140, 134, () => this.city.goToTask(), 0xfff3a8);
    task.add([this.add.image(0, -18, 'star').setDisplaySize(72, 72), label(this, 0, 42, 'Zadanie', 26)]);
    this.shortcut(245, '🍕', 'Jedzenie', 'restaurant', hungry);
    if (tired() || hungry()) {
      this.time.delayedCall(900, () => say(tired() ? 'Jestem śpiąca. Dotknij domku!' : 'Jestem głodna. Dotknij pizzy!'));
    }
  }

  /** Duży przycisk "jedź tam"; gdy czegoś brakuje, pulsuje i pokazuje go rączka. */
  private shortcut(x: number, icon: string, name: string, spot: SpotId, lacking: () => boolean) {
    const box = button(this, x, 638, 140, 134, () => this.city.driveTo(spotById(spot)));
    box.add([label(this, 0, -18, icon, 68).setPadding(8), label(this, 0, 42, name, 26)]);
    const hand = label(this, x, 525, '👇', 64).setPadding(8).setVisible(false);
    this.tweens.add({ targets: hand, y: 548, duration: 360, yoyo: true, repeat: -1 });
    this.needs.push({ lacking, box, hand });
  }

  toast(text: string) {
    toast(this, text);
  }

  update(time: number) {
    for (const { lacking, box, hand } of this.needs) {
      const on = lacking();
      hand.setVisible(on);
      if (on) box.setScale(1 + Math.abs(Math.sin(time / 260)) * 0.14);
      else if (!this.tweens.isTweening(box)) box.setScale(1);
    }
    this.petBadge.setVisible(petWaits());
    const mapLabel = this.city.mapOpen ? '🚗 Wróć' : '🗺️ Mapa';
    if (this.mapText.text !== mapLabel) this.mapText.setText(mapLabel);

    const task = session.save.task;
    this.skip.setVisible(!!task);
    const view = this.city.cameras.main.worldView;
    const spot = task ? spotById(task) : undefined;
    const hidden = !!spot && !this.city.mapOpen && view.width > 0 && !Phaser.Geom.Rectangle.Contains(view, spot.x, spot.y);
    this.arrow.setVisible(hidden);
    if (!hidden || !spot) return;
    // ekran może pokazywać więcej niż 1280x720, równo po obu stronach
    const w = this.scale.width / RES;
    const h = this.scale.height / RES;
    const sx = (1280 - w) / 2 + ((spot.x - view.x) / view.width) * w;
    const sy = (720 - h) / 2 + ((spot.y - view.y) / view.height) * h;
    const ax = Phaser.Math.Clamp(sx, 75, 1205);
    this.arrow.setPosition(ax, Phaser.Math.Clamp(sy, 165, ax < 540 ? 420 : 650));
    this.pointer.setRotation(Math.atan2(sy - this.arrow.y, sx - this.arrow.x));
  }
}
