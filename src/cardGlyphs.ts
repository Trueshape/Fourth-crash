import type { CardEffect } from './cards';

const SHELL_OPEN =
  '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">';
const SHELL_CLOSE = '</svg>';

const GLYPHS: Record<CardEffect, string> = {
  attack: `${SHELL_OPEN}<path d="M9 31 L29 11" /><path d="M29 11 L20 11 M29 11 L29 20" />${SHELL_CLOSE}`,
  heavy: `${SHELL_OPEN}<path d="M7 25 L23 9" /><path d="M17 31 L33 15" /><path d="M23 9 L15 9 M23 9 L23 17" />${SHELL_CLOSE}`,
  block: `${SHELL_OPEN}<path d="M20 6 L32 11 V19 C32 27 27 32 20 35 C13 32 8 27 8 19 V11 Z" />${SHELL_CLOSE}`,
  counter: `${SHELL_OPEN}<path d="M12 13 A12 12 0 1 1 9 24" /><path d="M9 24 L5 20 M9 24 L14 22" />${SHELL_CLOSE}`,
};

export function cardGlyph(effect: CardEffect): string {
  return GLYPHS[effect];
}
