import { useState } from 'react';
import { DiceSelector } from './components/DiceSelector';
import { RollResult } from './components/RollResult';
import { dieLabel, rollDie, type DieSides, type RandomSource, type Roll } from './lib/dice';

interface AppProps {
  /** Fonte de aleatoriedade; substituível em testes. */
  random?: RandomSource;
}

export function App({ random }: AppProps) {
  const [selected, setSelected] = useState<DieSides>(20);
  const [roll, setRoll] = useState<Roll | null>(null);

  function handleRoll() {
    setRoll(rollDie(selected, random));
  }

  return (
    <div className="page">
      <header className="header">
        <h1>RPG Dice</h1>
        <p>Simulador de dados para RPG de mesa.</p>
      </header>

      <main className="layout">
        <div className="panel controls">
          <DiceSelector selected={selected} onSelect={setSelected} />
          <button type="button" className="roll-button" onClick={handleRoll}>
            Rolar {dieLabel(selected)}
          </button>
        </div>

        <div className="panel">
          <RollResult roll={roll} />
        </div>
      </main>
    </div>
  );
}
