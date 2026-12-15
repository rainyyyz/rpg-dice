import { dieLabel, type Roll } from '../lib/dice';

interface RollResultProps {
  roll: Roll | null;
}

export function RollResult({ roll }: RollResultProps) {
  return (
    <section className="result" aria-labelledby="result-heading">
      <h2 id="result-heading" className="section-label">
        Resultado
      </h2>
      <div className="result-box" role="status" aria-live="polite">
        {roll === null ? (
          <p className="result-empty">Nenhuma rolagem ainda.</p>
        ) : (
          <>
            <p className="result-value" data-testid="roll-value">
              {roll.value}
            </p>
            <p className="result-detail">
              {dieLabel(roll.sides)}
              {roll.value === roll.sides && ' · valor máximo'}
              {roll.value === 1 && ' · valor mínimo'}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
