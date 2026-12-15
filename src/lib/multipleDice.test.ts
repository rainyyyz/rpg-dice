import { expect, it, vi } from 'vitest';
import { MAX_DICE, rollDice } from './dice';

it('preserva cada resultado de 3d6 e calcula a soma', () => {
  const samples = [0, 0.5, 0.999];
  expect(rollDice(6, 3, () => samples.shift()!)).toEqual({
    sides: 6, values: [1, 4, 6], total: 11,
  });
});

it('aceita uma rolagem simples e a quantidade máxima', () => {
  expect(rollDice(20, 1, () => 0).values).toEqual([1]);
  expect(rollDice(100, MAX_DICE, () => 0.999).total).toBe(100 * MAX_DICE);
});

it.each([0, -1, 1.5, NaN, Infinity, MAX_DICE + 1])('recusa %s antes de rolar', (count) => {
  const random = vi.fn(() => 0);
  expect(() => rollDice(6, count, random)).toThrow(RangeError);
  expect(random).not.toHaveBeenCalled();
});
