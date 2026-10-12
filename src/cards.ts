export type CardEffect = 'attack' | 'heavy' | 'block' | 'counter';

export interface Card {
  uid: string;
  name: string;
  description: string;
  effect: CardEffect;
  value: number;
}

type CardBlueprint = Omit<Card, 'uid'>;

const BLUEPRINTS: CardBlueprint[] = [
  { name: 'Colpo', description: 'Infligge 10 danni.', effect: 'attack', value: 10 },
  { name: 'Colpo', description: 'Infligge 10 danni.', effect: 'attack', value: 10 },
  { name: 'Colpo', description: 'Infligge 10 danni.', effect: 'attack', value: 10 },
  { name: 'Colpo pesante', description: 'Infligge 18 danni, ma se parato ne subisci 6.', effect: 'heavy', value: 18 },
  { name: 'Colpo pesante', description: 'Infligge 18 danni, ma se parato ne subisci 6.', effect: 'heavy', value: 18 },
  { name: 'Parata', description: 'Riduce il danno subito al 25%.', effect: 'block', value: 0 },
  { name: 'Parata', description: 'Riduce il danno subito al 25%.', effect: 'block', value: 0 },
  { name: 'Parata', description: 'Riduce il danno subito al 25%.', effect: 'block', value: 0 },
  { name: 'Contrattacco', description: "Se l'avversario attacca, annulli il danno e rispondi con 14.", effect: 'counter', value: 14 },
  { name: 'Contrattacco', description: "Se l'avversario attacca, annulli il danno e rispondi con 14.", effect: 'counter', value: 14 },
];

let uidCounter = 0;

export function makeDeck(): Card[] {
  return BLUEPRINTS.map((bp) => ({ ...bp, uid: `card-${uidCounter++}` }));
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
