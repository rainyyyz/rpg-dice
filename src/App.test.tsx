import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('mostra todos os dados e começa com o D20 selecionado', () => {
    render(<App />);

    for (const label of ['D4', 'D6', 'D8', 'D10', 'D12', 'D20', 'D100']) {
      expect(screen.getByRole('radio', { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole('radio', { name: 'D20' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Rolar D20' })).toBeInTheDocument();
  });

  it('começa sem resultado', () => {
    render(<App />);

    expect(screen.getByText('Nenhuma rolagem ainda.')).toBeInTheDocument();
    expect(screen.queryByTestId('roll-value')).not.toBeInTheDocument();
  });

  it('troca o dado selecionado', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'D6' }));

    expect(screen.getByRole('radio', { name: 'D6' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'D20' })).not.toBeChecked();
    expect(screen.getByRole('button', { name: 'Rolar D6' })).toBeInTheDocument();
  });

  it('rola o dado selecionado e exibe o resultado', async () => {
    const user = userEvent.setup();
    render(<App random={() => 0.5} />);

    await user.click(screen.getByRole('radio', { name: 'D100' }));
    await user.click(screen.getByRole('button', { name: 'Rolar D100' }));

    expect(screen.getByTestId('roll-value')).toHaveTextContent('51');
    expect(screen.getByRole('status')).toHaveTextContent('D100');
  });

  it('sinaliza o valor máximo e o valor mínimo', async () => {
    const user = userEvent.setup();
    const samples = [0.999, 0];
    render(<App random={() => samples.shift() ?? 0} />);

    await user.click(screen.getByRole('button', { name: 'Rolar D20' }));
    expect(screen.getByRole('status')).toHaveTextContent('valor máximo');

    await user.click(screen.getByRole('button', { name: 'Rolar D20' }));
    expect(screen.getByRole('status')).toHaveTextContent('valor mínimo');
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

it('restaura o histórico em ordem e mantém a limpeza ao reabrir', async () => {
  const user = userEvent.setup();
  const first = render(<App random={() => 0} />);
  await user.click(screen.getByText('Rolar D20'));
  await user.click(screen.getByRole('radio', { name: 'D6' }));
  await user.click(screen.getByText('Rolar D6'));
  first.unmount();
  const next = render(<App />);
  const items = screen.getAllByRole('listitem');
  expect(items[0]).toHaveTextContent('D6');
  expect(items[1]).toHaveTextContent('D20');
  await user.click(screen.getByText('Limpar'));
  next.unmount();
  render(<App />);
  expect(screen.getByText('Limpar')).toBeDisabled();
});

it('continua rolando sem espaço e preserva o histórico se a limpeza falhar', async () => {
  const user = userEvent.setup();
  render(<App />);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error(); });
  await user.click(screen.getByText('Rolar D20'));
  expect(screen.getByRole('alert')).toHaveTextContent('não salvo');
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error(); });
  await user.click(screen.getByText('Limpar'));
  expect(screen.getByRole('alert')).toHaveTextContent('limpar');
  expect(screen.getByText('1 rolagem')).toBeInTheDocument();
});
