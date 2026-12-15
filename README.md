# RPG Dice

Simulador de dados para RPG de mesa, feito em React e TypeScript.

## Funcionalidades

- Seleção entre os dados D4, D6, D8, D10, D12, D20 e D100.
- Em **Outro**, digite de 2 a 1.000.000 de faces para rolar dados personalizados, inclusive em grupos como 3d7.
- Rolagem de 1 a 100 dados do mesmo tipo de uma vez. A quantidade é escolhida com os botões de mais e de menos ou digitada no campo; valores fora do intervalo são ajustados para o limite.
- Botão de rolagem que nomeia a rolagem escolhida: "Rolar D20" para um dado e a notação de RPG, como "Rolar 3d6", para vários.
- Exibição do resultado. Com um dado, indica o valor máximo e o valor mínimo. Com vários, destaca a soma e lista cada resultado na ordem da rolagem, em uma área que rola dentro do painel para não deslocar o restante da página.
- Histórico das últimas 100 rolagens, da mais recente à mais antiga. Rolagens múltiplas mostram a notação (3d6), a soma e os resultados individuais, que ficam recolhidos quando passam de 12 dados. Históricos salvos por versões anteriores continuam sendo carregados. Fica neste navegador e pode ser apagado em **Limpar**. Se o armazenamento estiver bloqueado, as rolagens continuam disponíveis na aba até recarregar.
- Layout responsivo, em coluna única no celular e em duas colunas a partir de 720 px.
- Tema claro e escuro automático, seguindo `prefers-color-scheme`.
- Seleção do dado acessível pelo teclado, com `fieldset`, `legend` e um grupo de botões de rádio, além de estilos de foco visíveis. O resultado é anunciado por leitores de tela através de uma região `role="status"` com `aria-live="polite"`; em rolagens múltiplas, só a soma é anunciada, e a lista de resultados individuais pode ser percorrida em seguida.

## Tecnologias

- React 19
- TypeScript 7 em modo estrito
- Vite 8
- Vitest 5, Testing Library e jsdom

## Como começar

Requisitos: Node.js 20.19+ ou 22.12+ e npm.

```bash
git clone https://github.com/rainyyyz/rpg-dice.git
cd rpg-dice
npm install
npm run dev
```

O servidor de desenvolvimento imprime no terminal o endereço local onde a aplicação fica disponível.

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento do Vite. |
| `npm run build` | Verifica os tipos e gera a build de produção em `dist/`. |
| `npm run preview` | Serve localmente a build de produção já gerada. |
| `npm run typecheck` | Executa a verificação de tipos sem emitir arquivos. |
| `npm test` | Executa a suíte de testes uma vez. |
| `npm run test:watch` | Executa os testes em modo de observação. |

## Estrutura do projeto

```
rpg-dice/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── favicon.svg
└── src/
    ├── App.tsx
    ├── App.test.tsx
    ├── App.multiple.test.tsx
    ├── main.tsx
    ├── styles.css
    ├── components/
    │   ├── DiceSelector.tsx
    │   ├── QuantitySelector.css
    │   ├── QuantitySelector.test.tsx
    │   ├── QuantitySelector.tsx
    │   ├── RollHistory.css
    │   ├── RollHistory.tsx
    │   └── RollResult.tsx
    ├── lib/
    │   ├── dice.ts
    │   ├── dice.test.ts
    │   ├── history.multiple.test.ts
    │   ├── history.test.ts
    │   ├── history.ts
    │   └── multipleDice.test.ts
    └── test/
        └── setup.ts
```

A lógica de rolagem fica isolada em `src/lib/dice.ts`, enquanto os componentes cuidam apenas da interface.

## Testes

Os testes usam Vitest com Testing Library e ambiente jsdom, configurados em `vite.config.ts`. O arquivo `src/test/setup.ts` carrega os matchers do `jest-dom` e limpa o DOM após cada teste.

Para permitir testes determinísticos, `rollDie` aceita uma fonte de aleatoriedade injetável (qualquer função que devolva um número em `[0, 1)`, com `Math.random` como padrão) e o componente `App` aceita a prop `random`, repassada a cada rolagem.

```tsx
render(<App random={() => 0.5} />);
await user.click(screen.getByRole('button', { name: 'Rolar D20' }));
expect(screen.getByTestId('roll-value')).toHaveTextContent('11');
```

Execute a suíte com:

```bash
npm test
```

## Roteiro

- Rolagem de múltiplos dados de uma vez (por exemplo, 3d6): concluído, com lógica, interface e histórico.
- Modificadores aplicados ao resultado (por exemplo, 1d20+5): não iniciado.

## Como contribuir

1. Crie um branch a partir de `main` usando o padrão `feature/...`.
2. Antes de abrir o Pull Request, execute `npm run typecheck`, `npm test` e `npm run build`.
3. Abra o Pull Request descrevendo a mudança. Todo Pull Request passa por revisão antes do merge.

## Licença

Ainda não foi escolhida uma licença para o projeto. Até que isso aconteça, todos os direitos permanecem reservados.
