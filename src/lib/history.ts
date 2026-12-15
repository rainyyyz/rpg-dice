import { DICE_SIDES, type DieSides, type Roll } from './dice';

/**
 * Entrada do histórico de rolagens.
 */
export interface RollHistoryEntry {
  id: string;
  sides: DieSides;
  value: number;
  /** Momento da rolagem em milissegundos desde a época (epoch ms). */
  rolledAt: number;
}

const KEY = 'rpg-dice.history.v1';
const LIMIT = 100;

interface HistoryState {
  entries: RollHistoryEntry[];
  error: string | null;
}

function valid(item: unknown): item is RollHistoryEntry {
  if (!item || typeof item !== 'object') return false;
  const { id, sides, value, rolledAt } = item as RollHistoryEntry;
  return typeof id === 'string' && id.length > 0 && DICE_SIDES.includes(sides)
    && Number.isInteger(value) && value >= 1 && value <= sides
    && Number.isSafeInteger(rolledAt) && rolledAt >= 0 && rolledAt <= 8.64e15;
}

export function loadHistory(): HistoryState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return { entries: [], error: null };
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error();
    const unique = new Map<string, RollHistoryEntry>();
    for (const item of data) {
      if (valid(item) && !unique.has(item.id)) unique.set(item.id, item);
    }
    return {
      entries: [...unique.values()].slice(0, LIMIT),
      error: unique.size === data.length ? null : 'Algumas rolagens inválidas foram ignoradas.',
    };
  } catch {
    return { entries: [], error: 'Não foi possível carregar o histórico deste navegador.' };
  }
}

export function addRoll(previous: RollHistoryEntry[], roll: Roll): HistoryState {
  const rolledAt = Date.now();
  const id = crypto.randomUUID?.() ?? String(rolledAt) + '-' + Math.random();
  const entries = [{ ...roll, rolledAt, id }, ...previous].slice(0, LIMIT);
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
    return { entries, error: null };
  } catch {
    return { entries, error: 'Histórico não salvo. As novas rolagens ficam apenas nesta aba.' };
  }
}

export function clearHistory(entries: RollHistoryEntry[]): HistoryState {
  try {
    localStorage.removeItem(KEY);
    return { entries: [], error: null };
  } catch {
    return { entries, error: 'Não foi possível limpar o histórico. Tente novamente.' };
  }
}
