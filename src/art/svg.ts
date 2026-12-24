import { RES } from '../res';

export const INK = '#4a3350';
export const s = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
export const thin = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

export function svg(w: number, h: number, inner: string, scale = 1) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * scale * RES)}" height="${Math.round(h * scale * RES)}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
}

/** Połysk i cień nakładane na kolorowy kształt. */
export const shine = (id = 'shine') =>
  `<defs><radialGradient id="${id}" cx="35%" cy="28%" r="80%">
     <stop offset="0" stop-color="#fff" stop-opacity="0.8"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
     <stop offset="1" stop-color="#3a1040" stop-opacity="0.22"/></radialGradient></defs>`;

export const emoji = (char: string, x: number, y: number, size: number) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="Apple Color Emoji, Noto Color Emoji, Segoe UI Emoji, sans-serif">${char}</text>`;
