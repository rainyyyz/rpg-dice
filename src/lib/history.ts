import { DICE_SIDES, MAX_DICE, type DiceRoll, type DieSides, type Roll } from './dice';

/**
 * Entrada do histórico de rolagens.
 */
export interface RollHistoryEntry {
  id: string;
  sides: DieSides;
  /** Resultado da rolagem. Em rolagens de vários dados, a soma. */
  value: number;
  /**
   * Resultados individuais, na ordem da rolagem. Presente apenas em rolagens
   * de mais de um dado; entradas antigas e rolagens simples não têm o campo.
   */
  values?: number[];
  /** Momento da rolagem em milissegundos desde a época (epoch ms). */
  rolledAt: number;
}

const KEY = 'rpg-dice.history.v1';
const LIMIT = 100;

interface HistoryState {
  entries: RollHistoryEntry[];
  error: string | null;
}

function validFace(value: unknown, sides: DieSides): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= sides;
}

/** Rolagem múltipla: de 2 a MAX_DICE faces válidas cuja soma confere com `total`. */
function validValues(values: unknown, total: unknown, sides: DieSides): boolean {
  return Array.isArray(values) && values.length >= 2 && values.length <= MAX_DICE
    && values.every((value) => validFace(value, sides))
    && total === values.reduce((sum: number, value: number) => sum + value, 0);
}

function valid(item: unknown): item is RollHistoryEntry {
  if (!item || typeof item !== 'object') return false;
  const { id, sides, value, values, rolledAt } = item as RollHistoryEntry;
  return typeof id === 'string' && id.length > 0 && DICE_SIDES.includes(sides)
    && (values === undefined ? validFace(value, sides) : validValues(values, value, sides))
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

/**
 * Converte o resultado para o formato salvo. Um único dado mantém o formato
 * original (`value`), para continuar compatível com os históricos antigos.
 */
function toStored(roll: Roll | DiceRoll): Pick<RollHistoryEntry, 'sides' | 'value' | 'values'> {
  if (!('values' in roll)) return { sides: roll.sides, value: roll.value };
  const [first] = roll.values;
  if (roll.values.length === 1 && first !== undefined) return { sides: roll.sides, value: first };
  return { sides: roll.sides, value: roll.total, values: [...roll.values] };
}

export function addRoll(previous: RollHistoryEntry[], roll: Roll | DiceRoll): HistoryState {
  const rolledAt = Date.now();
  const id = crypto.randomUUID?.() ?? String(rolledAt) + '-' + Math.random();
  const entries = [{ ...toStored(roll), rolledAt, id }, ...previous].slice(0, LIMIT);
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
