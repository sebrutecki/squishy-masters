import Phaser from 'phaser';
import { SQUISHY_LIST } from './art/squishy';
import { play } from './sound';
import { session } from './state';
import { button, label, panel, say } from './ui';

/** Kończy zadanie: nagroda, zmęczenie, czasem nowe squishy i ekran "Brawo". */
export function finishTask(scene: Phaser.Scene, refreshHud: () => void) {
  const { reward, energyCost, foodCost, squishyEvery } = session.player.difficulty;
  const save = session.save;
  save.coins += reward;
  save.energy = Math.max(0, save.energy - energyCost);
  save.food = Math.max(0, save.food - foodCost);
  save.task = null;
  save.tasksDone++;

  let prize: string | undefined;
  if (save.tasksDone % squishyEvery === 0) {
    prize = SQUISHY_LIST.find((q) => q.price === 'task' && !save.squishies.includes(q.id))?.id;
    if (prize) save.squishies.push(prize);
  }
  session.persist();
  refreshHud();

  scene.time.delayedCall(500, () => {
    play('win');
    scene.add.rectangle(640, 360, 1280, 720, 0x4a3350, 0.55).setInteractive().setDepth(200);
    const box = scene.add.container(0, 0).setDepth(201);
    box.add(panel(scene, 640, 370, 560, 480));
    box.add(label(scene, 640, 185, 'Brawo!', 72));
    const picture = scene.add.image(640, 335, prize ?? 'star').setDisplaySize(180, 180);
    box.add(picture);
    scene.tweens.add({ targets: picture, y: 315, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (prize) box.add(label(scene, 640, 432, 'Nowe squishy!', 34));
    box.add(scene.add.image(590, 480, 'coin').setDisplaySize(56, 56));
    box.add(label(scene, 675, 480, `+${reward}`, 48));
    box.add(
      button(scene, 640, 558, 220, 76, () => scene.scene.start('city')).add(label(scene, 0, 0, '✔ Dalej', 40)),
    );
    say(prize ? 'Brawo! Masz nowe squishy!' : 'Brawo! Świetna robota!');
  });
}
