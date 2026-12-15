/** Quantidade de faces de cada dado disponível, em ordem crescente. */
export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

export type DieSides = number;
export const MAX_SIDES = 1_000_000;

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
  return Number.isInteger(value) && value >= 2 && value <= MAX_SIDES;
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

export const MAX_DICE = 100;

/** Rola dados de mesmo tipo e mantém a ordem dos resultados para exibição. */
export function rollDice(sides: DieSides, count: number, random: RandomSource = Math.random) {
  if (!Number.isInteger(count) || count < 1 || count > MAX_DICE) {
    throw new RangeError(`Escolha entre 1 e ${MAX_DICE} dados.`);
  }

  const values = Array.from({ length: count }, () => rollDie(sides, random).value);
  return { sides, values, total: values.reduce((sum, value) => sum + value, 0) };
}

/** Resultado de `rollDice`: faces, valores individuais na ordem da rolagem e soma. */
export type DiceRoll = ReturnType<typeof rollDice>;

/**
 * Nome da rolagem para exibição: `D20` para um dado e a notação
 * convencional de RPG (`3d6`) para vários.
 */
export function rollNotation(sides: DieSides, count: number): string {
  return count === 1 ? dieLabel(sides) : `${count}d${sides}`;
}
