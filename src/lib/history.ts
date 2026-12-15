import type { DieSides } from './dice';

/**
 * Entrada do histórico de rolagens.
 * A lógica de armazenamento e persistência ainda não está implementada aqui.
 */
export interface RollHistoryEntry {
  id: string;
  sides: DieSides;
  value: number;
  /** Momento da rolagem em milissegundos desde a época (epoch ms). */
  rolledAt: number;
}
