import './QuantitySelector.css';
import { useId, useState } from 'react';
import { MAX_DICE } from '../lib/dice';

interface QuantitySelectorProps {
  value: number;
  onChange: (count: number) => void;
  min?: number;
  max?: number;
}

function clamp(count: number, min: number, max: number): number {
  return Math.min(Math.max(count, min), max);
}

function parseCount(draft: string): number | null {
  const trimmed = draft.trim();
  if (trimmed === '') {
    return null;
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed)) {
    return null;
  }

  return parsed;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_DICE,
}: QuantitySelectorProps) {
  const inputId = useId();
  const hintId = useId();
  const [draft, setDraft] = useState(() => String(value));
  const [lastValue, setLastValue] = useState(value);

  // Padrão recomendado pela documentação do React: ajustar o estado durante a
  // renderização em vez de usar um efeito, evitando renderizações em cascata.
  if (lastValue !== value) {
    setLastValue(value);
    setDraft(String(value));
  }

  const canDecrement = value > min;
  const canIncrement = value < max;

  function commit(count: number) {
    setDraft(String(count));
    setLastValue(count);
    if (count !== value) {
      onChange(count);
    }
  }

  function handleStep(delta: number) {
    const next = clamp(value + delta, min, max);
    commit(next);
  }

  function handleChange(nextDraft: string) {
    setDraft(nextDraft);

    const parsed = parseCount(nextDraft);
    if (parsed === null) {
      return;
    }

    const clamped = clamp(parsed, min, max);
    if (clamped !== parsed) {
      setDraft(String(clamped));
    }
    if (clamped !== value) {
      setLastValue(clamped);
      onChange(clamped);
    }
  }

  function handleBlur() {
    setDraft(String(value));
  }

  return (
    <div className="quantity-selector">
      <label className="section-label" htmlFor={inputId}>
        Quantidade de dados
      </label>
      <div className="quantity-controls">
        <button
          type="button"
          aria-label="Diminuir quantidade"
          aria-disabled={canDecrement ? undefined : 'true'}
          onClick={() => {
            if (canDecrement) {
              handleStep(-1);
            }
          }}
        >
          −
        </button>
        <input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          className="quantity-input"
          aria-describedby={hintId}
          value={draft}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
        />
        <button
          type="button"
          aria-label="Aumentar quantidade"
          aria-disabled={canIncrement ? undefined : 'true'}
          onClick={() => {
            if (canIncrement) {
              handleStep(1);
            }
          }}
        >
          +
        </button>
      </div>
      <p className="quantity-hint" id={hintId}>
        De {min} a {max} dados.
      </p>
    </div>
  );
}
