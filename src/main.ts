import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { CityScene } from './scenes/CityScene';
import { DodgeScene } from './scenes/DodgeScene';
import { HomeScene } from './scenes/HomeScene';
import { MemoryScene } from './scenes/MemoryScene';
import { PoopScene } from './scenes/PoopScene';
import { RestaurantScene } from './scenes/RestaurantScene';
import { SelectScene } from './scenes/SelectScene';
import { ShopScene } from './scenes/ShopScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#ffd6e8',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [
    BootScene,
    SelectScene,
    CityScene,
    HomeScene,
    ShopScene,
    RestaurantScene,
    MemoryScene,
    PoopScene,
    DodgeScene,
  ],
});

if (import.meta.env.DEV) Object.assign(window, { game });
