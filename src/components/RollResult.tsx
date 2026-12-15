import { rollNotation, type DiceRoll } from '../lib/dice';

interface RollResultProps {
  roll: DiceRoll | null;
}

export function RollResult({ roll }: RollResultProps) {
  const count = roll?.values.length ?? 0;
  const isMultiple = count > 1;

  return (
    <section className="result" aria-labelledby="result-heading">
      <h2 id="result-heading" className="section-label">
        Resultado
      </h2>
      <div className={isMultiple ? 'result-box result-box-multiple' : 'result-box'}>
        {/* Só o resumo é anunciado: a lista de valores pode ter até 100 itens. */}
        <div className="result-summary" role="status" aria-live="polite">
          {roll === null ? (
            <p className="result-empty">Nenhuma rolagem ainda.</p>
          ) : (
            <>
              <p className="result-value" data-testid="roll-value">
                {roll.total}
              </p>
              <p className="result-detail">
                {rollNotation(roll.sides, count)}
                {isMultiple && ' · soma'}
                {!isMultiple && roll.total === roll.sides && ' · valor máximo'}
                {!isMultiple && roll.total === 1 && ' · valor mínimo'}
              </p>
            </>
          )}
        </div>

        {roll !== null && isMultiple && (
          <ol className="result-values" aria-label="Resultados individuais" tabIndex={0}>
            {roll.values.map((value, index) => (
              <li key={index}>{value}</li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
