import { useState } from 'react';
import { DiceSelector } from './components/DiceSelector';
import { RollHistory } from './components/RollHistory';
import { RollResult } from './components/RollResult';
import { dieLabel, rollDie, type DieSides, type RandomSource, type Roll } from './lib/dice';
import { loadHistory, addRoll, clearHistory } from './lib/history';

interface AppProps {
  /** Fonte de aleatoriedade; substituível em testes. */
  random?: RandomSource;
}

export function App({ random }: AppProps) {
  const [selected, setSelected] = useState<DieSides>(20);
  const [roll, setRoll] = useState<Roll | null>(null);
  const [history, setHistory] = useState(loadHistory);

  function handleRoll() {
    const result = rollDie(selected, random);
    setRoll(result);
    setHistory(addRoll(history.entries, result));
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

        <div className="panel panel-wide">
          <RollHistory {...history} onClear={() => setHistory(clearHistory(history.entries))} />
        </div>
      </main>
    </div>
  );
}
