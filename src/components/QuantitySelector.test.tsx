import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MAX_DICE } from '../lib/dice';
import { QuantitySelector } from './QuantitySelector';

function ControlledSelector({
  initial = 1,
  onChange,
}: {
  initial?: number;
  onChange: (count: number) => void;
}) {
  const [value, setValue] = useState(initial);

  return (
    <QuantitySelector
      value={value}
      onChange={(count) => {
        setValue(count);
        onChange(count);
      }}
    />
  );
}

function getInput() {
  return screen.getByRole('spinbutton', { name: 'Quantidade de dados' });
}

describe('QuantitySelector', () => {
  it('começa com a quantidade recebida e mostra o limite', () => {
    const onChange = vi.fn();
    render(<ControlledSelector onChange={onChange} />);

    expect(getInput()).toHaveValue(1);
    expect(screen.getByText(`De 1 a ${MAX_DICE} dados.`)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('aumenta a quantidade em um', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }));

    expect(onChange).toHaveBeenCalledWith(2);
    expect(getInput()).toHaveValue(2);
  });

  it('diminui a quantidade em um', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector initial={5} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: 'Diminuir quantidade' }));

    expect(onChange).toHaveBeenCalledWith(4);
    expect(getInput()).toHaveValue(4);
  });

  it('não diminui abaixo do mínimo', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector onChange={onChange} />);

    const decrement = screen.getByRole('button', { name: 'Diminuir quantidade' });
    expect(decrement).toHaveAttribute('aria-disabled', 'true');
    expect(decrement).not.toBeDisabled();

    await user.click(decrement);

    expect(onChange).not.toHaveBeenCalled();
    expect(getInput()).toHaveValue(1);
  });

  it('não aumenta acima do máximo', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector initial={MAX_DICE} onChange={onChange} />);

    const increment = screen.getByRole('button', { name: 'Aumentar quantidade' });
    expect(increment).toHaveAttribute('aria-disabled', 'true');
    expect(increment).not.toBeDisabled();

    await user.click(increment);

    expect(onChange).not.toHaveBeenCalled();
    expect(getInput()).toHaveValue(MAX_DICE);
  });

  it('aceita a quantidade digitada', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector onChange={onChange} />);

    const input = getInput();
    await user.clear(input);
    await user.type(input, '12');

    expect(onChange).toHaveBeenLastCalledWith(12);
    expect(input).toHaveValue(12);
  });

  it('limita a quantidade digitada ao máximo', () => {
    const onChange = vi.fn();
    render(<ControlledSelector onChange={onChange} />);

    // No jsdom, digitar dígito a dígito em um input type=number reescreve o
    // rascunho após o clamp; fireEvent.change entrega o texto completo de uma vez.
    fireEvent.change(getInput(), { target: { value: String(MAX_DICE + 150) } });

    expect(onChange).toHaveBeenLastCalledWith(MAX_DICE);
    expect(getInput()).toHaveValue(MAX_DICE);
  });

  it('limita a quantidade digitada ao mínimo', () => {
    const onChange = vi.fn();
    render(<ControlledSelector initial={5} onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: '0' } });

    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(getInput()).toHaveValue(1);
  });

  it('mantém a última quantidade válida quando o campo fica vazio', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ControlledSelector initial={7} onChange={onChange} />);

    const input = getInput();
    await user.clear(input);

    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue(null);

    fireEvent.blur(input);

    expect(input).toHaveValue(7);
  });

  it('ignora texto decimal', () => {
    const onChange = vi.fn();
    render(<ControlledSelector initial={3} onChange={onChange} />);

    fireEvent.change(getInput(), { target: { value: '1.5' } });

    expect(onChange).not.toHaveBeenCalled();

    fireEvent.blur(getInput());

    expect(getInput()).toHaveValue(3);
  });
});
