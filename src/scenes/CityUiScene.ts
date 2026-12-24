import Phaser from 'phaser';
import { session } from '../state';
import { button, hud, label, toast } from '../ui';
import { spotById, type CityScene } from './CityScene';

/** Przyciski i paski nad miastem (nie przesuwają się razem z mapą). */
export class CityUiScene extends Phaser.Scene {
  private arrow!: Phaser.GameObjects.Container;
  private pointer!: Phaser.GameObjects.Text;
  private mapText!: Phaser.GameObjects.Text;
  refresh = () => {};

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

    // strzałka do zadania, które jest poza ekranem
    this.arrow = button(this, 0, 0, 120, 110, () => {
      if (session.save.task) this.city.driveTo(spotById(session.save.task));
    }, 0xfff3a8);
    this.arrow.add(this.add.image(0, -8, 'star').setDisplaySize(64, 64));
    this.pointer = label(this, 0, 34, '➤', 30);
    this.arrow.add(this.pointer);
    this.arrow.setVisible(false);
  }

  toast(text: string) {
    toast(this, text);
  }

  update() {
    const mapLabel = this.city.mapOpen ? '🚗 Wróć' : '🗺️ Mapa';
    if (this.mapText.text !== mapLabel) this.mapText.setText(mapLabel);

    const task = session.save.task;
    const view = this.city.cameras.main.worldView;
    const spot = task ? spotById(task) : undefined;
    const hidden = !!spot && !this.city.mapOpen && view.width > 0 && !Phaser.Geom.Rectangle.Contains(view, spot.x, spot.y);
    this.arrow.setVisible(hidden);
    if (!hidden || !spot) return;
    const sx = ((spot.x - view.x) / view.width) * 1280;
    const sy = ((spot.y - view.y) / view.height) * 720;
    this.arrow.setPosition(Phaser.Math.Clamp(sx, 75, 1205), Phaser.Math.Clamp(sy, 165, 650));
    this.pointer.setRotation(Math.atan2(sy - this.arrow.y, sx - this.arrow.x));
  }
}
