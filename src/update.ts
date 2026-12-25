// Nowa wersja gry sama się wczytuje: pobiera się w tle i przeładowuje stronę na ekranie wyboru dziewczynki.
// Postępy są w localStorage i przeładowanie ich nie rusza.
import Phaser from 'phaser';
import { registerSW } from 'virtual:pwa-register';

const CHECK_EVERY = 15 * 60_000;

export function autoRefresh(game: Phaser.Game) {
  registerSW({
    immediate: true,
    onNeedReload() {
      // nigdy w środku zabawy: czekamy, aż na ekranie będzie "Kto gra?"
      const reload = () => {
        if (!game.scene.isActive('select')) return;
        game.events.off(Phaser.Core.Events.STEP, reload);
        location.reload();
      };
      game.events.on(Phaser.Core.Events.STEP, reload);
    },
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // gra z ikony często tylko wraca z tła, więc sami pytamy o nową wersję
      const check = () => {
        if (navigator.onLine && document.visibilityState === 'visible') void registration.update().catch(() => {});
      };
      setInterval(check, CHECK_EVERY);
      document.addEventListener('visibilitychange', check);
    },
  });
}
