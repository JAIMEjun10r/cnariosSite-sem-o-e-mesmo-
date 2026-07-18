# Testes E2E — Cnarios

Suíte de testes end-to-end da aplicação [Cnarios](https://www.cnarios.com), implementada com Playwright e TypeScript. A cobertura atual inclui os challenges de filtragem de produtos e de listagem com paginação, seguindo Page Object Model, fixture tipada e dados separados das specs.

## Pré-requisitos e instalação

- Node.js e npm compatíveis com as dependências registradas no `package-lock.json`.
- Acesso à aplicação configurada em `playwright.config.ts`.

Instale as dependências e o navegador usado pelo projeto:

```bash
npm ci
npx playwright install chromium
```

## Comandos

| Objetivo | Comando |
| --- | --- |
| Executar a suíte completa | `npm test` |
| Executar os testes de paginação | `npm run test:pagination` |
| Executar os testes de filtragem | `npm run test:filtering` |
| Validar o TypeScript sem gerar arquivos | `npx tsc --noEmit` |

Os testes usam Chromium, executam em paralelo fora de CI e geram relatório HTML, conforme `playwright.config.ts`.

## Organização

```text
tests/
├── data/       # Interfaces, tipos, massas e funções para dados esperados
├── pages/      # Page Objects: locators, fluxos de alto nível e assertions
├── specs/      # Cenários independentes, sem detalhes de automação
└── support/    # Fixture tipada que anexa os Page Objects ao objeto page
```

- `tests/pages/product-filtering.page.ts` e `tests/pages/product-listing.page.ts` encapsulam a interação com cada challenge.
- `tests/data/` concentra contratos TypeScript e dados reutilizáveis. Quando houver risco de colisão, novos dados devem ser produzidos por factories dinâmicas, por exemplo com `crypto.randomUUID()` ou timestamp.
- `tests/support/index.ts` registra os Page Objects no fixture `page`; as specs importam `test` desse suporte.
- `tests/specs/` contém apenas a intenção de cada cenário e chama métodos de alto nível dos Page Objects.

## Convenções para novos testes

- Leia integralmente `.claude/skills/playwright-cli/SKILL.md` e inspecione a aplicação real com Playwright CLI antes de planejar ou alterar seletores, interações ou Page Objects. Não invente locators ou estados da UI.
- Prefira seletores semânticos, começando por `getByRole`, `getByLabel`, `getByPlaceholder` e `getByText`.
- Mantenha seletores, interações e assertions nos Page Objects. Specs não devem conter locators, assertions ou detalhes de sincronização.
- Modele dados com interfaces e tipos explícitos; não use `any`. Mantenha dados reutilizáveis em `tests/data/` e use factories dinâmicas quando os valores precisarem ser únicos.
- Anexe novos Page Objects ao fixture `page` em `tests/support/index.ts`.
- Use auto-wait, assertions web-first e esperas funcionais específicas. Não use `waitForTimeout()` nem `networkidle` como solução de sincronização.
- Garanta que cada teste seja independente, seguro para reexecução e não dependa da ordem da suíte.

Consulte `AGENTS.md` para as regras completas de planejamento, implementação, autenticação, isolamento e definição de pronto.

## Limitações conhecidas

### PF_002 — intervalo de preço diferente do caso oficial

O caso oficial define o intervalo de **₹5.000 a ₹50.000**, mas a UI inspecionada expõe sliders de **0 a 1.000**, com incremento de **10**, enquanto o catálogo disponível contém preços de **₹25 a ₹850**. Portanto, os valores literais do caso oficial não podem ser selecionados nem validados nessa interface.

A automação usa o intervalo suportado de **₹100 a ₹500**. O teste continua cobrindo a regra de filtragem — todos os produtos exibidos devem estar dentro dos limites escolhidos —, mas não cobre literalmente os valores ₹5.000 e ₹50.000.

Essa diferença deve ser registrada e acompanhada como uma discrepância entre a especificação do challenge e a aplicação. Se a UI, o catálogo ou o caso oficial mudar, revise em conjunto `tests/data/product-filtering.ts`, o Page Object e a spec de filtragem.

## Checklist para adicionar um challenge

- [ ] Ler `AGENTS.md` e `.claude/skills/playwright-cli/SKILL.md`.
- [ ] Inspecionar e validar o fluxo real com Playwright CLI.
- [ ] Criar tipos, dados reutilizáveis e factories necessárias em `tests/data/`.
- [ ] Criar o Page Object com métodos de alto nível e assertions.
- [ ] Registrar o Page Object no fixture tipado de `tests/support/index.ts`.
- [ ] Criar specs independentes, sem seletores ou assertions.
- [ ] Executar primeiro o teste afetado, depois a suíte relacionada e a validação TypeScript.
