import { afterEach, expect, it } from 'vitest';
import { addRoll, loadHistory } from './history';

afterEach(() => localStorage.clear());

it('mantém as 100 mais recentes', () => {
  let entries = loadHistory().entries;
  for (let i = 0; i <= 100; i++) {
    entries = addRoll(entries, { sides: 100, value: i || 1 }).entries;
  }
  const saved = loadHistory().entries;
  expect(saved).toHaveLength(100);
  expect(saved[0]?.value).toBe(100);
});

it('recupera entradas válidas e ignora valores, datas e IDs inválidos', () => {
  const item = { id: 'a', rolledAt: 1000, sides: 4, value: 3 };
  localStorage.setItem('rpg-dice.history.v1', JSON.stringify([
    item, item, null, { ...item, id: 'b', value: 5 }, { ...item, id: 'c', rolledAt: 9e15 },
  ]));
  expect(loadHistory().entries).toEqual([item]);
  expect(loadHistory().error).toBeTruthy();
});

it('permite recomeçar após JSON corrompido', () => {
  localStorage.setItem('rpg-dice.history.v1', '{');
  expect(loadHistory().error).toBeTruthy();
  addRoll([], { sides: 6, value: 5 });
  expect(loadHistory().error).toBeNull();
});
