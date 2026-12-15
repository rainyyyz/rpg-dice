import { useState } from 'react';
import { DiceSelector } from './components/DiceSelector';
import { QuantitySelector } from './components/QuantitySelector';
import { RollHistory } from './components/RollHistory';
import { RollResult } from './components/RollResult';
import { rollDice, rollNotation, type DiceRoll, type DieSides, type RandomSource } from './lib/dice';
import { loadHistory, addRoll, clearHistory } from './lib/history';

interface AppProps {
  /** Fonte de aleatoriedade; substituível em testes. */
  random?: RandomSource;
}

export function App({ random }: AppProps) {
  const [selected, setSelected] = useState<DieSides>(20);
  const [count, setCount] = useState(1);
  const [roll, setRoll] = useState<DiceRoll | null>(null);
  const [history, setHistory] = useState(loadHistory);

  function handleRoll() {
    const result = rollDice(selected, count, random);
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
          <QuantitySelector value={count} onChange={setCount} />
          <button type="button" className="roll-button" onClick={handleRoll}>
            Rolar {rollNotation(selected, count)}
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
