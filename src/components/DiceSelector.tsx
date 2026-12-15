import { DICE_SIDES, dieLabel, type DieSides } from '../lib/dice';

interface DiceSelectorProps {
  selected: DieSides;
  onSelect: (sides: DieSides) => void;
}

export function DiceSelector({ selected, onSelect }: DiceSelectorProps) {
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
              checked={selected === sides}
              onChange={() => onSelect(sides)}
            />
            <span>{dieLabel(sides)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
