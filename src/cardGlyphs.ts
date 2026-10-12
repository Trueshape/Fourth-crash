import type { CardEffect } from './cards';

const SHELL_OPEN =
  '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">';
const SHELL_CLOSE = '</svg>';

const GLYPHS: Record<CardEffect, string> = {
  jab: `${SHELL_OPEN}<path d="M8 20 L27 20" /><circle cx="31" cy="20" r="4" fill="currentColor" stroke="none" />${SHELL_CLOSE}`,
  sweep: `${SHELL_OPEN}<path d="M6 27 Q20 35 34 23" /><path d="M28 24 L34 23 L32 29" />${SHELL_CLOSE}`,
  projectile: `${SHELL_OPEN}<circle cx="25" cy="20" r="6" /><path d="M4 14 L13 17 M3 20 L12 20 M4 26 L13 23" />${SHELL_CLOSE}`,
  shoryuken: `${SHELL_OPEN}<path d="M12 33 L27 9" /><path d="M27 9 L20 11 M27 9 L29 16" /><path d="M31 5 L34 2 M30 9 L36 9" />${SHELL_CLOSE}`,
  block: `${SHELL_OPEN}<path d="M20 6 L32 11 V19 C32 27 27 32 20 35 C13 32 8 27 8 19 V11 Z" />${SHELL_CLOSE}`,
};

export function cardGlyph(effect: CardEffect): string {
  return GLYPHS[effect];
}
