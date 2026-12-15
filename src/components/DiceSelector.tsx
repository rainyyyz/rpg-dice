import { useState } from 'react';
import { DICE_SIDES, isDieSides, MAX_SIDES, dieLabel, type DieSides } from '../lib/dice';

interface DiceSelectorProps {
  selected: DieSides | null;
  onSelect: (sides: DieSides | null) => void;
}

export function DiceSelector({ selected, onSelect }: DiceSelectorProps) {
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState('');
  function selectCustom(text: string) {
    setCustom(true);
    setDraft(text);
    const sides = Number(text);
    onSelect(/^\d+$/.test(text) && isDieSides(sides) ? sides : null);
  }

  return (
    <fieldset className="dice-selector">
      <legend className="section-label">Escolha o dado</legend>
      <div className="dice-options">
        {DICE_SIDES.map((sides) => (
          <label key={sides} className="die-option">
            <input
              type="radio"
              name="die"
              value={sides}
              checked={!custom && selected === sides}
              onChange={() => { setCustom(false); onSelect(sides); }}
            />
            <span>{dieLabel(sides)}</span>
          </label>
        ))}
        <label className="die-option">
          <input type="radio" name="die" checked={custom} onChange={() => selectCustom(draft)} />
          <span>Outro</span>
        </label>
      </div>
      {custom && (
        <div className="custom-sides">
          <label htmlFor="sides">Número de faces</label>
          <input id="sides" inputMode="numeric" placeholder="Ex. 7" value={draft}
            aria-describedby="sides-help" aria-invalid={draft !== '' && selected === null}
            onChange={(event) => selectCustom(event.target.value)} />
          <small id="sides-help" role="note">
            {selected === null && draft !== '' ? 'Valor inválido. ' : ''}
            Digite um inteiro de 2 a {MAX_SIDES.toLocaleString('pt-BR')}.
          </small>
        </div>
      )}
    </fieldset>
  );
}
