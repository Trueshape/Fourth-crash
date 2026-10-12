// Mazzo di Shoto: fondamentali da picchiaduro (pugno/spazzata/proiettile/
// anti-aereo/parata), l'archetipo equilibrato senza matchup netti contro
// il triangolo Rushdown/Zoner/Grappler. Vedi combat.ts per la tabella
// di risoluzione completa (clash per tipo di carta).
export type CardEffect = 'jab' | 'sweep' | 'projectile' | 'shoryuken' | 'block';

export interface Card {
  uid: string;
  name: string;
  description: string;
  effect: CardEffect;
  value: number;
}

type CardBlueprint = Omit<Card, 'uid'>;

const BLUEPRINTS: CardBlueprint[] = [
  { name: 'Pugno', description: 'Infligge 10 danni. Un Shoryuken lo interrompe.', effect: 'jab', value: 10 },
  { name: 'Pugno', description: 'Infligge 10 danni. Un Shoryuken lo interrompe.', effect: 'jab', value: 10 },
  { name: 'Spazzata', description: 'Infligge 8 danni, passa sotto la Parata.', effect: 'sweep', value: 8 },
  { name: 'Spazzata', description: 'Infligge 8 danni, passa sotto la Parata.', effect: 'sweep', value: 8 },
  { name: 'Proiettile', description: 'Infligge 6 danni, ignora lo Shoryuken.', effect: 'projectile', value: 6 },
  { name: 'Proiettile', description: 'Infligge 6 danni, ignora lo Shoryuken.', effect: 'projectile', value: 6 },
  { name: 'Shoryuken', description: "Se l'avversario attacca: interrompe e infligge 20. Se para o lancia un proiettile: fallisce e ti costa 6.", effect: 'shoryuken', value: 20 },
  { name: 'Shoryuken', description: "Se l'avversario attacca: interrompe e infligge 20. Se para o lancia un proiettile: fallisce e ti costa 6.", effect: 'shoryuken', value: 20 },
  { name: 'Parata', description: 'Riduce Pugno/Proiettile al 25%. Non ferma la Spazzata.', effect: 'block', value: 0 },
  { name: 'Parata', description: 'Riduce Pugno/Proiettile al 25%. Non ferma la Spazzata.', effect: 'block', value: 0 },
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
