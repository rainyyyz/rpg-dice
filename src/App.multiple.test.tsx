import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { MAX_DICE } from './lib/dice';

afterEach(() => localStorage.clear());

/** Devolve as amostras em sequência e repete a última quando acabam. */
function sequence(...samples: number[]) {
  let index = 0;
  return () => samples[Math.min(index++, samples.length - 1)] ?? 0;
}

async function setQuantity(user: ReturnType<typeof userEvent.setup>, quantity: number) {
  const input = screen.getByRole('spinbutton', { name: 'Quantidade de dados' });
  await user.clear(input);
  await user.type(input, String(quantity));
}

describe('rolagem de múltiplos dados', () => {
  it('começa com um dado e mantém a rolagem individual como antes', async () => {
    const user = userEvent.setup();
    render(<App random={() => 0.999} />);

    expect(screen.getByRole('spinbutton', { name: 'Quantidade de dados' })).toHaveValue(1);
    await user.click(screen.getByRole('button', { name: 'Rolar D20' }));

    expect(screen.getByTestId('roll-value')).toHaveTextContent('20');
    expect(screen.getByRole('status')).toHaveTextContent('D20 · valor máximo');
    expect(screen.queryByRole('list', { name: 'Resultados individuais' })).not.toBeInTheDocument();
  });

  it('usa a notação de RPG no botão ao aumentar a quantidade', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('radio', { name: 'D6' }));
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }));
    await user.click(screen.getByRole('button', { name: 'Aumentar quantidade' }));

    expect(screen.getByRole('button', { name: 'Rolar 3d6' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Diminuir quantidade' }));
    await user.click(screen.getByRole('button', { name: 'Diminuir quantidade' }));

    expect(screen.getByRole('button', { name: 'Rolar D6' })).toBeInTheDocument();
  });

  it('exibe a soma em destaque e cada resultado na ordem da rolagem', async () => {
    const user = userEvent.setup();
    render(<App random={sequence(0, 0.5, 0.999)} />);

    await user.click(screen.getByRole('radio', { name: 'D6' }));
    await setQuantity(user, 3);
    await user.click(screen.getByRole('button', { name: 'Rolar 3d6' }));

    expect(screen.getByTestId('roll-value')).toHaveTextContent('11');
    expect(screen.getByRole('status')).toHaveTextContent('3d6 · soma');

    const values = screen.getByRole('list', { name: 'Resultados individuais' });
    expect(within(values).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['1', '4', '6']);
  });

  it('não marca valor máximo nem mínimo em rolagens múltiplas', async () => {
    const user = userEvent.setup();
    render(<App random={() => 0} />);

    await setQuantity(user, 2);
    await user.click(screen.getByRole('button', { name: 'Rolar 2d20' }));

    expect(screen.getByRole('status')).toHaveTextContent('2d20 · soma');
    expect(screen.getByRole('status')).not.toHaveTextContent('valor');
  });

  it('rola a quantidade máxima digitada e limita valores acima dela', async () => {
    const user = userEvent.setup();
    render(<App random={() => 0.999} />);

    await setQuantity(user, 250);
    expect(screen.getByRole('spinbutton', { name: 'Quantidade de dados' })).toHaveValue(MAX_DICE);
    await user.click(screen.getByRole('button', { name: `Rolar ${MAX_DICE}d20` }));

    expect(screen.getByTestId('roll-value')).toHaveTextContent(String(20 * MAX_DICE));
    const values = screen.getByRole('list', { name: 'Resultados individuais' });
    expect(within(values).getAllByRole('listitem')).toHaveLength(MAX_DICE);
  });

  it('registra quantidade, dado, resultados e soma no histórico', async () => {
    const user = userEvent.setup();
    render(<App random={sequence(0, 0.5, 0.999)} />);

    await user.click(screen.getByRole('radio', { name: 'D6' }));
    await setQuantity(user, 3);
    await user.click(screen.getByRole('button', { name: 'Rolar 3d6' }));

    const history = screen.getByRole('region', { name: 'Histórico' });
    expect(within(history).getByText('1 rolagem')).toBeInTheDocument();
    expect(within(history).getByText('3d6')).toBeInTheDocument();
    expect(within(history).getByText('Soma:', { exact: false }).parentElement).toHaveTextContent('Soma: 11');
    expect(within(history).getByText('Resultados:', { exact: false }).parentElement).toHaveTextContent(
      'Resultados: 1, 4, 6',
    );
  });

  it('recolhe os resultados individuais de rolagens grandes no histórico', async () => {
    const user = userEvent.setup();
    render(<App random={() => 0} />);

    await setQuantity(user, 30);
    await user.click(screen.getByRole('button', { name: 'Rolar 30d20' }));

    const history = screen.getByRole('region', { name: 'Histórico' });
    const summary = within(history).getByText('Ver os 30 resultados');
    expect(summary.closest('details')).toHaveTextContent(Array.from({ length: 30 }, () => '1').join(', '));
  });

  it('restaura rolagens múltiplas e antigas ao reabrir', async () => {
    localStorage.setItem(
      'rpg-dice.history.v1',
      JSON.stringify([{ id: 'old', rolledAt: 1000, sides: 20, value: 17 }]),
    );
    const user = userEvent.setup();
    const first = render(<App random={sequence(0, 0.5, 0.999)} />);

    await user.click(screen.getByRole('radio', { name: 'D6' }));
    await setQuantity(user, 3);
    await user.click(screen.getByRole('button', { name: 'Rolar 3d6' }));
    first.unmount();

    render(<App />);
    const history = screen.getByRole('region', { name: 'Histórico' });
    const items = within(history).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('3d6');
    expect(items[0]).toHaveTextContent('Resultados: 1, 4, 6');
    expect(items[1]).toHaveTextContent('D20');
    expect(items[1]).toHaveTextContent('17');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
