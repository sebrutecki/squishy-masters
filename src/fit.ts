import type Phaser from 'phaser';

/**
 * iPhone potrafi zgłosić zły rozmiar ekranu po obróceniu albo przy paskach Safari i ucinać górę i dół.
 * Dlatego ramkę ustawiamy według tego, co naprawdę widać, i mierzymy jeszcze raz po chwili.
 */
export function fitToScreen(game: Phaser.Game) {
  const frame = document.getElementById('frame')!;
  const fit = () => {
    const view = window.visualViewport;
    frame.style.width = `${view?.width ?? window.innerWidth}px`;
    frame.style.height = `${view?.height ?? window.innerHeight}px`;
    window.scrollTo(0, 0);
    if (game.isBooted) game.scale.refresh();
  };
  const later = () => [0, 150, 500, 1200].forEach((ms) => setTimeout(fit, ms));
  for (const type of ['resize', 'orientationchange', 'pageshow']) window.addEventListener(type, later);
  window.visualViewport?.addEventListener('resize', later);
  document.addEventListener('visibilitychange', later);
  later();
}
