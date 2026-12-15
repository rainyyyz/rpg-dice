import { describe, expect, it } from 'vitest';
import { DICE_SIDES, dieLabel, isDieSides, rollDie, type DieSides } from './dice';

describe('DICE_SIDES', () => {
  it('lista os dados suportados em ordem crescente', () => {
    expect(DICE_SIDES).toEqual([4, 6, 8, 10, 12, 20, 100]);
  });
});

describe('dieLabel', () => {
  it('formata o nome do dado', () => {
    expect(dieLabel(20)).toBe('D20');
    expect(dieLabel(100)).toBe('D100');
  });
});

describe('isDieSides', () => {
  it('reconhece apenas os dados suportados', () => {
    expect(isDieSides(12)).toBe(true);
    expect(isDieSides(7)).toBe(false);
  });
});

describe('rollDie', () => {
  it.each(DICE_SIDES)('D%i devolve 1 no menor valor da fonte', (sides) => {
    expect(rollDie(sides, () => 0)).toEqual({ sides, value: 1 });
  });

  it.each(DICE_SIDES)('D%i devolve o número de faces no maior valor da fonte', (sides) => {
    expect(rollDie(sides, () => 0.999999)).toEqual({ sides, value: sides });
  });

  it('mapeia a fonte de aleatoriedade para a face correspondente', () => {
    expect(rollDie(20, () => 0.5).value).toBe(11);
    expect(rollDie(6, () => 0.34).value).toBe(3);
  });

  it.each(DICE_SIDES)('D%i fica sempre dentro do intervalo com Math.random', (sides) => {
    for (let i = 0; i < 500; i += 1) {
      const { value } = rollDie(sides);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(sides);
    }
  });

  it('rejeita um dado não suportado', () => {
    expect(() => rollDie(7 as DieSides)).toThrow(RangeError);
  });

  it.each([1, -0.1, Number.NaN])('rejeita uma fonte fora de [0, 1): %s', (sample) => {
    expect(() => rollDie(6, () => sample)).toThrow(RangeError);
  });
});
