// Pełny ekran: na iPadzie, Androidzie i komputerze przyciskiem, na iPhonie tylko z ikony na ekranie.
type Root = HTMLElement & { webkitRequestFullscreen?: () => void };
type Doc = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };

/** Gra uruchomiona z ikony na telefonie lub tablecie zajmuje już cały ekran. */
export function installed() {
  if ((navigator as Navigator & { standalone?: boolean }).standalone) return true;
  // na Windowsie zainstalowana aplikacja ma okno z paskiem, więc przycisk zostaje
  return matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement;
}

/** Włącza lub wyłącza pełny ekran; false, gdy przeglądarka tego nie umie. */
export function toggleFullscreen() {
  const root = document.documentElement as Root;
  const doc = document as Doc;
  if (doc.fullscreenElement ?? doc.webkitFullscreenElement) {
    if (doc.exitFullscreen) void doc.exitFullscreen();
    else doc.webkitExitFullscreen?.();
    return true;
  }
  if (root.requestFullscreen) void root.requestFullscreen().catch(() => {});
  else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
  else return false;
  return true;
}
