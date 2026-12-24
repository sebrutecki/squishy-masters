import Phaser from 'phaser';
import { avatarSvg, type Look, type Part } from './art/avatar';

export async function addSvg(textures: Phaser.Textures.TextureManager, key: string, svg: string) {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  if (!textures.exists(key)) textures.addImage(key, img);
}

/** Ustawia na obrazku awatara w danym wyglądzie (rysunek powstaje przy pierwszym użyciu). */
export function dressUp(image: Phaser.GameObjects.Image, look: Look, part: Part, w: number, h: number) {
  const textures = image.scene.textures;
  const key = `av-${part}-${JSON.stringify(look)}`;
  image.setData('look', key);
  const show = () => {
    // obrazek mógł już zniknąć albo dostać nowszy wygląd
    if (image.scene && image.getData('look') === key) image.setTexture(key).setDisplaySize(w, h).setVisible(true);
  };
  if (textures.exists(key)) show();
  else void addSvg(textures, key, avatarSvg(look, part)).then(show);
  return image;
}

export function avatar(scene: Phaser.Scene, x: number, y: number, look: Look, part: Part, w: number, h: number) {
  return dressUp(scene.add.image(x, y, '__DEFAULT').setVisible(false), look, part, w, h);
}
