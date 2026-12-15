import './RollHistory.css';
import { rollNotation } from '../lib/dice';
import type { RollHistoryEntry } from '../lib/history';

interface RollHistoryProps {
  /** Entradas em ordem decrescente: a mais recente primeiro. */
  entries: readonly RollHistoryEntry[];
  onClear?: () => void;
  error?: string | null;
}

/** Acima deste número de dados, os resultados individuais ficam recolhidos. */
const INLINE_VALUES_LIMIT = 12;

function HistoryValues({ values }: { values: readonly number[] }) {
  const list = values.join(', ');

  if (values.length <= INLINE_VALUES_LIMIT) {
    return (
      <p className="history-values">
        <span className="history-values-label">Resultados:</span> {list}
      </p>
    );
  }

  return (
    <details className="history-values">
      <summary>Ver os {values.length} resultados</summary>
      <p>{list}</p>
    </details>
  );
}

function entryCountLabel(count: number): string {
  return count === 1 ? '1 rolagem' : `${count} rolagens`;
}

export function RollHistory({ entries, onClear, error }: RollHistoryProps) {
  const isEmpty = entries.length === 0;

  return (
    <section className="history" aria-labelledby="history-heading">
      <div className="history-header">
        <h2 id="history-heading" className="section-label">
          Histórico
        </h2>
        <p className="history-count">{entryCountLabel(entries.length)}</p>
        <button
          type="button"
          className="history-clear"
          onClick={onClear}
          disabled={onClear === undefined || isEmpty}
        >
          Limpar
        </button>
      </div>

      {error != null && error !== '' && (
        <p role="alert" className="history-error">
          {error}
        </p>
      )}

      {isEmpty ? (
        <p className="history-empty">Nenhuma rolagem no histórico.</p>
      ) : (
        <ol className="history-list">
          {entries.map((entry) => {
            const rolledAt = new Date(entry.rolledAt);
            const values = entry.values;

            return (
              <li key={entry.id} className="history-item">
                <span className={values ? 'history-die history-notation' : 'history-die'}>
                  {rollNotation(entry.sides, values?.length ?? 1)}
                </span>
                <strong className="history-value">
                  {values && <span className="visually-hidden">Soma: </span>}
                  {entry.value}
                </strong>
                <time className="history-time" dateTime={rolledAt.toISOString()}>
                  {rolledAt.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </time>
                {values && <HistoryValues values={values} />}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
