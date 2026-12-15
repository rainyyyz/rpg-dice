import { afterEach, describe, expect, it } from 'vitest';
import { rollDice } from './dice';
import { addRoll, loadHistory } from './history';

const KEY = 'rpg-dice.history.v1';

afterEach(() => localStorage.clear());

describe('histórico com rolagens múltiplas', () => {
  it('salva os resultados individuais e a soma de uma rolagem múltipla', () => {
    const samples = [0, 0.5, 0.999];
    addRoll([], rollDice(6, 3, () => samples.shift() ?? 0));

    const { entries, error } = loadHistory();
    expect(error).toBeNull();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ sides: 6, value: 11, values: [1, 4, 6] });
  });

  it('salva a rolagem de um único dado no formato original', () => {
    addRoll([], rollDice(20, 1, () => 0.5));

    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    expect(saved).toEqual([expect.objectContaining({ sides: 20, value: 11 })]);
    expect(saved).toEqual([expect.not.objectContaining({ values: expect.anything() })]);
  });

  it('carrega entradas antigas junto com as novas, sem acusar erro', () => {
    const old = { id: 'old', rolledAt: 1000, sides: 20, value: 17 };
    const multiple = { id: 'new', rolledAt: 2000, sides: 6, value: 11, values: [1, 4, 6] };
    localStorage.setItem(KEY, JSON.stringify([multiple, old]));

    expect(loadHistory()).toEqual({ entries: [multiple, old], error: null });
  });

  it('aceita a rolagem máxima de 100 dados', () => {
    addRoll([], rollDice(100, 100, () => 0.999));

    expect(loadHistory().entries[0]?.value).toBe(10000);
    expect(loadHistory().entries[0]?.values).toHaveLength(100);
  });

  it.each([
    ['soma que não confere', { value: 12, values: [1, 4, 6] }],
    ['face fora do dado', { value: 12, values: [1, 4, 7] }],
    ['face não inteira', { value: 11, values: [1.5, 3.5, 6] }],
    ['um único valor', { value: 4, values: [4] }],
    ['lista vazia', { value: 0, values: [] }],
    ['mais de 100 dados', { value: 101, values: Array.from({ length: 101 }, () => 1) }],
    ['valores que não são lista', { value: 3, values: '1,2' }],
  ])('ignora rolagem múltipla inválida: %s', (_name, fields) => {
    const good = { id: 'good', rolledAt: 1000, sides: 6, value: 3 };
    localStorage.setItem(KEY, JSON.stringify([{ id: 'bad', rolledAt: 2000, sides: 6, ...fields }, good]));

    const { entries, error } = loadHistory();
    expect(entries).toEqual([good]);
    expect(error).toBeTruthy();
  });
});
