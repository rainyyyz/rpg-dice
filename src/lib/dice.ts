/** Quantidade de faces de cada dado disponível, em ordem crescente. */
export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

export type DieSides = (typeof DICE_SIDES)[number];

/** Fonte de aleatoriedade: devolve um número em [0, 1), como `Math.random`. */
export type RandomSource = () => number;

export interface Roll {
  sides: DieSides;
  value: number;
}

export function dieLabel(sides: DieSides): string {
  return `D${sides}`;
}

export function isDieSides(value: number): value is DieSides {
  return (DICE_SIDES as readonly number[]).includes(value);
}

/**
 * Rola um dado e devolve um inteiro entre 1 e `sides`, inclusive.
 * A fonte de aleatoriedade é injetável para permitir testes determinísticos.
 */
export function rollDie(sides: DieSides, random: RandomSource = Math.random): Roll {
  if (!isDieSides(sides)) {
    throw new RangeError(`Dado não suportado: D${String(sides)}`);
  }

  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError('A fonte de aleatoriedade deve devolver um número em [0, 1).');
  }

  return { sides, value: Math.floor(sample * sides) + 1 };
}
