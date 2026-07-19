# Testes E2E — Cnarios

Suíte de testes end-to-end da aplicação [Cnarios](https://www.cnarios.com), implementada com Playwright e TypeScript. A cobertura atual inclui os challenges de listagem com paginação, filtragem e compra de produtos, seguindo Page Object Model, fixture tipada e dados separados das specs.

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
| Executar os testes de compra | `npm run test:purchasing` |
| Validar o TypeScript sem gerar arquivos | `npx tsc --noEmit` |

Os testes usam Chromium, executam em paralelo fora de CI e geram relatório HTML, conforme `playwright.config.ts`.

Para investigar sensibilidade à concorrência ou estabilidade sem criar novos scripts, os comandos existentes também podem receber argumentos do Playwright:

```bash
npm test -- --workers=1
npm run test:purchasing -- --workers=1 --repeat-each=2
```

## Organização

```text
tests/
├── data/       # Interfaces, tipos, massas e funções para dados esperados
├── pages/      # Page Objects: locators, fluxos de alto nível e assertions
├── specs/      # Cenários independentes, sem detalhes de automação
└── support/    # Fixture tipada que anexa os Page Objects ao objeto page
```

- `tests/pages/product-filtering.page.ts`, `tests/pages/product-listing.page.ts` e `tests/pages/product-purchasing.page.ts` encapsulam a interação com cada challenge.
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

## Status de cobertura, limitações e débitos conhecidos

Esta seção registra o estado conhecido da aplicação e da automação. “Requisito” representa o caso oficial; “observado” descreve a UI ou a execução real. Uma adaptação do teste não deve ser interpretada como atendimento literal ao requisito.

| Área | Requisito | Comportamento observado | Impacto | Status da automação | Ação recomendada |
| --- | --- | --- | --- | --- | --- |
| Product Listing Pagination (`PLP_001`–`PLP_006`) | Cobrir contagem por categoria, produto em página esperada, maiores avaliações, maiores preços, controles de paginação e formato dos cards. | Após as correções, `PLP_003` compara **nome e rating** de todos os produtos com maior avaliação por categoria; `PLP_004` compara **nome e preço** do produto mais caro de cada categoria. | Os oráculos agora detectam resultados incorretos mesmo quando apenas o nome ou apenas o valor coincide. | Os seis casos estão cobertos e a suíte de paginação está saudável. | Manter as massas de `tests/data/products.ts` sincronizadas com mudanças intencionais do catálogo. |
| Product Filtering (`PF_001`–`PF_006`) | `PF_002` pede literalmente o intervalo de **₹5.000 a ₹50.000**; os demais casos cobrem categoria, avaliação mínima, estoque, reset e integridade dos cards. | Os sliders reais têm `min=0`, `max=1000` e `step=10`; o catálogo observado varia de **₹25 a ₹850**. A automação usa **₹100 a ₹500**. | `PF_002` valida a regra geral — todos os resultados ficam no intervalo selecionado —, mas não valida os valores literais do caso oficial. | Os seis casos estão cobertos e a suíte de filtragem está saudável. A adaptação é uma divergência entre requisito e produto, não equivalência literal. | Tornar a adaptação visível na rastreabilidade do próprio teste, por exemplo com uma annotation do Playwright. Revisar em conjunto dados, Page Object e spec se requisito ou UI mudar. Como cobertura opcional, adicionar um intervalo que produza estado realmente vazio/sem resultados. |
| Product Purchasing (`PP_001`–`PP_007`) | Cobrir inclusão no carrinho, quantidade, remoção, endereço obrigatório, pagamento aprovado/cancelado e retorno ao início. | Após remoção ou reset, o badge fica visualmente oculto, porém o texto residual `1` permanece no DOM e no nome acessível do botão do carrinho. | O oráculo funcional verifica a visibilidade do badge: valor visível para carrinho ocupado e badge oculto para carrinho vazio. Separadamente, `A11Y_PP_001` verifica o nome acessível e evidencia o texto residual como defeito da aplicação. | Os fluxos funcionais são aceitos. `A11Y_PP_001` está marcado com `test.fail` esperado e annotation `known-accessibility-issue`; portanto, não deve ser apresentado como teste verde nem como falha inesperada. | Corrigir o produto para limpar o valor oculto no DOM e no nome acessível; depois remover o `test.fail` do cenário de acessibilidade. |
| Texto de retorno ao início | Os Test Cases usam o rótulo `Go Home`. | A UI real expõe `Back to Home`, que é o nome usado pelos locators da automação. | A divergência textual pode confundir rastreabilidade e manutenção, embora o fluxo seja o mesmo. | `PP_005`, `PP_006` e `PP_007` usam o nome real e possuem annotation `requirement-divergence`. | Alinhar requisito e produto; não trocar o locator sem mudança correspondente na UI. |
| Validação do endereço (`PP_004`) | Campos obrigatórios devem bloquear a progressão quando incompletos. | A UI mantém a progressão desabilitada quando nome, sobrenome ou endereço é omitido individualmente. | A regra de obrigatoriedade de cada campo é verificada contra regressão. | Cobertura data-driven para os três campos, além do estado totalmente vazio. | Manter a lista tipada de campos obrigatórios sincronizada com mudanças no formulário. |
| Compra de múltiplos produtos (`PP_001A`) | Validar múltiplos produtos no fluxo de compra. | `Wireless Headphones` e `Smartphone Stand` geram duas linhas, cada uma com quantidade 1, total agregado de `$165` e badge `2`, que representa dois SKUs. Após remover apenas o primeiro produto, permanece a linha do segundo com quantidade 1, total `$45` e badge `1`. | Soma, quantidade por linha, contagem de SKUs e remoção parcial do carrinho têm cobertura conjunta. | Coberto por um cenário independente. | Manter os dois produtos distintos e atualizar preços esperados apenas quando o catálogo mudar intencionalmente. |
| Acessibilidade dos controles do carrinho | Controles interativos devem possuir nomes acessíveis estáveis. | O botão do carrinho não tem nome quando vazio; os botões `+` e `-` não expõem `aria-label`, `title` nem texto. Por isso, os locators de quantidade continuam usando `first()` e `last()` escopados ao item do carrinho, conforme a estrutura inspecionada. | O produto é menos compreensível para tecnologias assistivas e os locators ficam sensíveis à reordenação dos botões. | Dívida dependente de correção na aplicação; o escopo pelo item reduz o risco, mas o fallback posicional continua frágil. | Adicionar nomes acessíveis estáveis ao carrinho e aos controles de aumentar/diminuir. Depois, migrar para `getByRole('button', { name: ... })` e eliminar a dependência de posição. |

### Leitura rápida do estado atual

- **Product Purchasing:** 12 testes aceitos, dos quais 11 passaram e 1 (`A11Y_PP_001`) terminou como falha esperada; houve 0 falhas inesperadas.
- **Product Purchasing com repetição:** `npm run test:purchasing -- --workers=1 --repeat-each=2` produziu 24 testes aceitos, com 22 passagens e 2 falhas esperadas.
- **Suíte completa serial:** `npm test -- --workers=1` produziu 24 testes aceitos, com 23 passagens, 1 falha esperada e 0 falhas inesperadas.
- **Suíte completa paralela:** uma execução apresentou 4 timeouts em cenários de Product Filtering (`PF`) e Product Listing Pagination (`PLP`), enquanto a execução serial passou. Isso indica sensibilidade ou risco de concorrência a acompanhar; os dados disponíveis não permitem afirmar uma causa definitiva.
- **Dívida externa rastreada:** o `test.fail` esperado de `A11Y_PP_001` documenta o texto residual `1` do badge oculto no DOM/nome acessível. Essa dívida não invalida o oráculo funcional visual, mas também não deve ser descrita como resultado simplesmente verde.
