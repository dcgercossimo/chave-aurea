# Memória do projeto Chave Áurea

Última atualização: 2026-12-18. Esta memória é um ponto de partida para futuras sessões; confirme o estado atual no código e no Git antes de agir.

## Objetivo e estado atual

- O `README.md` descreve o projeto como um sistema para registro de sessão, sem detalhar requisitos ou comportamento.
- A aplicação inicial possui uma página estática com o nome, a descrição do projeto e um aviso de que está em desenvolvimento. O registro de sessão ainda não foi implementado.
- `npm ci` instala as dependências; `npm run dev` inicia o servidor de desenvolvimento; `npm run build` compila a aplicação; `npm start` inicia a versão de produção.
- `npm run lint` executa o ESLint pela CLI. `npm test` faz o build de produção e executa com Vitest os testes HTTP da home, de uma rota inexistente e do status da API. A suíte requer um PostgreSQL real, iniciado no CI com Docker Compose.
- `npm run format` aplica a formatação do Prettier e `npm run format:check` verifica a formatação.
- `npm ci` instala o hook de pre-commit por meio do script `prepare`. O hook é executado nos commits locais e verifica os arquivos preparados com `git add`.
- O workflow de GitHub Actions da `main` executa `npm run lint`, `npm run format:check` e `npm test` em jobs independentes nos pull requests. Os jobs de ESLint e Prettier entraram pelo [PR #1](https://github.com/dcgercossimo/chave-aurea/pull/1), e o de Vitest pelo [PR #2](https://github.com/dcgercossimo/chave-aurea/pull/2).
- O banco local usa PostgreSQL 19.0 no Docker Compose, acessível em `127.0.0.1:5432`. A rota `GET /api/v1/status` retorna a data e hora da consulta em UTC, a versão do servidor, o limite de conexões e a contagem de conexões de clientes da instância, incluindo as ociosas.

## Arquitetura e decisões

- Next.js 16.5.3 (LTS ativa), React e React DOM 19.3.1, com App Router, componentes de servidor e JavaScript. O projeto exige Node.js 20.9 ou superior; a validação foi feita com Node.js 24.22.2.
- Lint com configuração plana e o preset oficial `eslint-config-next/core-web-vitals` na versão 16.5.3. O projeto usa ESLint 9.39.5, pois `eslint-plugin-import`, `eslint-plugin-jsx-a11y` e `eslint-plugin-react` instalados pelo preset ainda declaram suporte até a versão 9. Essa linha do ESLint está fora de manutenção. As dependências de lint exigem Node.js 20.19+ na série 20, 22.13+ na série 22 ou 24+.
- O preset recomendado de `@vitest/eslint-plugin` 1.6.27 é aplicado aos arquivos `*.test.*` e `*.spec.*` em JavaScript e TypeScript. A versão foi fixada para preservar a compatibilidade do lint com Node.js 20, pois a 1.6.28 declara Node.js 22 ou superior.
- Prettier 3.10.3 usa as opções padrão. A configuração `eslint-config-prettier/flat` é aplicada após o preset do Next.js para evitar conflitos de regras de estilo. A formatação exclui saídas geradas e conteúdo das skills instaladas.
- Vitest 4.1.12 é uma dependência de desenvolvimento. A suíte inicia servidores Next.js de produção em portas dinâmicas no loopback e encerra os subprocessos no `afterAll`. As verificações do status usam HTTP e conexões TCP reais ao PostgreSQL, sem mocks. O `AGENTS.md` exige essa cobertura E2E para toda rota da API.
- O Husky 9.1.7 configura `core.hooksPath` como `.husky/_` e executa `.husky/pre-commit` nos commits. O lint-staged 16.4.0 aplica o ESLint aos arquivos JavaScript e TypeScript preparados e o Prettier em modo `--check` aos formatos suportados. As duas verificações chegam ao fim mesmo se uma falhar e bloqueiam o commit quando há erro.
- O Compose usa a imagem oficial `postgres:19.0`, o volume `postgres_data` e a verificação de saúde com `pg_isready`. O `.env.development` é versionado com valores padrão para desenvolvimento. O `.env.development.local` é opcional, ignorado pelo Git e tem precedência para valores específicos da máquina. O arquivo local deste checkout tem permissão `600`.
- A rota de status usa um pool do `pg` e consulta o banco a cada requisição. Fora do desenvolvimento, usa `DATABASE_URL`. A contagem de toda a instância requer acesso ao papel `pg_read_all_stats`. Falhas de consulta ou falta desse acesso resultam em HTTP 503.
- O projeto possui licença MIT em `LICENSE`.
- A memória persistente fica neste arquivo. `AGENTS.md` orienta sua consulta no início das tarefas e sua atualização ao final, além de exigir a verificação do código e do histórico Git. Essa atualização depende do agente seguir as instruções; não há hook ou serviço automático configurado.

## Arquivos principais

- `README.md`: nome e descrição breve do projeto.
- `compose.yaml`: serviço PostgreSQL, publicação da porta no loopback e volume de dados.
- `.env.development`: valores padrão que permitem iniciar o banco após clonar o repositório com `docker compose up -d --wait`.
- `package.json` e `package-lock.json`: dependências, comandos npm e configuração do lint-staged no manifesto.
- `.husky/install.mjs` e `.husky/pre-commit`: instalação do hook via `prepare` e execução do lint-staged. A instalação do hook é pulada quando `NODE_ENV=production`.
- `eslint.config.mjs`: presets de lint do Next.js e do Vitest, integração com Prettier e exclusões para arquivos e diretórios gerados.
- `.prettierrc.json` e `.prettierignore`: configuração de formatação e suas exclusões.
- `.github/workflows/quality.yml`: jobs `eslint`, `prettier` e `vitest` em pull requests, cada um com Node.js 24, `npm ci`, `actions/checkout@v7.0.1` e `actions/setup-node@v7.2.0`.
- `app/layout.js` e `app/page.js`: layout raiz, metadados e página inicial.
- `app/api/v1/status/route.js`: consulta e resposta do status do PostgreSQL.
- `tests/routes.test.mjs`: testes HTTP de produção da home, do 404 e do status da API, com verificação direta dos valores e conexões do PostgreSQL.
- `.gitignore`: padrões para dependências, builds, caches, arquivos de ambiente e outras saídas locais.
- `LICENSE`: licença MIT.
- `AGENTS.md`: instruções permanentes para desenvolvimento e manutenção da memória.
- `.agents/skills/vercel-react-best-practices/`, `.claude/skills/vercel-react-best-practices` e `skills-lock.json`: arquivos da skill Vercel React Best Practices, link simbólico para Claude e registro da versão instalada.
- `PROJECT_MEMORY.md`: estado, decisões, pendências e histórico resumido do projeto.

## Bugs e limitações conhecidos

- Nenhum bug de aplicação foi confirmado; a ausência de bugs não foi demonstrada.
- Funcionalidades, regras de negócio e critérios de aceitação para o registro de sessão ainda precisam ser definidos.

## Próximos passos

- Definir requisitos, fluxo de uso e critérios de aceitação do sistema com base nas necessidades do projeto.
- Definir persistência e verificações conforme os requisitos antes de implementar o registro de sessão.

## Histórico resumido

- 2026-12-17 — Commit inicial `7f2fcab` (`Initial commit`): adicionou `.gitignore`, `LICENSE` e `README.md`.
- 2026-12-18 — Configurada a memória inicial com `AGENTS.md` e `PROJECT_MEMORY.md`; analisados os arquivos e o histórico existentes. Nenhum código de aplicação foi encontrado. Os dois arquivos de memória foram criados na cópia de trabalho; consulte o Git para seu estado de versionamento atual.
- 2026-12-18 — Revisados os arquivos de memória e o estado do Git para seu versionamento na branch `main`; consulte o histórico Git para o resultado do commit e da publicação.
- 2026-12-18 — Criada a estrutura mínima Next.js com App Router em `app/`, dependências e comandos em `package.json` e `package-lock.json`, e instruções no `README.md`. Build de produção passou; a página respondeu HTTP 200 com idioma, título e conteúdo esperados; `npm audit --omit=dev` não apontou vulnerabilidades. Não há testes automatizados ou lint configurados.
- 2026-12-18 — Servidor de desenvolvimento iniciado em `http://127.0.0.1:3000/`; solicitada a abertura no navegador padrão do Windows e confirmada resposta HTTP 200. O `next dev` acrescentou blocos automáticos ao `AGENTS.md`, removidos após a inicialização para preservar o arquivo anterior; podem reaparecer em futuras inicializações.
- 2026-12-18 — Adicionado aviso de desenvolvimento em `app/page.js`; resposta HTTP 200 do servidor de desenvolvimento confirmou o texto na página.
- 2026-12-18 — Revisados os arquivos da aplicação e executado novamente o build de produção antes do commit na `main`; consulte o histórico Git para o resultado do commit e da publicação.
- 2026-12-18 — Carregada a skill Vercel React Best Practices com `npx skills use` e consultadas as regras aplicáveis a `app/layout.js` e `app/page.js` no diretório temporário de suporte. A revisão do código não identificou gargalos que justificassem mudanças. `npm run build` passou e confirmou que a rota `/` é pré-renderizada como conteúdo estático.
- 2026-12-18 — Configurado o ESLint conforme a documentação do Next.js em `eslint.config.mjs`, `package.json` e `package-lock.json`, com instruções no `README.md`. `npm ci` em cópia temporária e `npm run lint` passaram no Node.js 24.22.2, com zero erros e avisos de lint. Um trecho enviado pela entrada padrão confirmou a aplicação da regra `@next/next/no-html-link-for-pages`. O código de aplicação foi preservado.
- 2026-12-18 — Configurado o Prettier em `.prettierrc.json` e `.prettierignore`, com scripts npm, instruções no `README.md` e integração em `eslint.config.mjs`. `npm run format` verificou os arquivos e não precisou reescrevê-los. `npm run format:check` e `npm run lint` passaram, e o verificador de configuração do `eslint-config-prettier` não encontrou regras conflitantes.
- 2026-12-18 — Revisadas as configurações de ESLint e Prettier para publicação na `main`. Reexecutados `npm run lint`, `npm run format:check` e `git diff --check`, todos com sucesso. As versões das dependências já presentes no lockfile foram preservadas.
- 2027-01-04 — Revisados para publicação na `main` os arquivos da skill instalada e a atualização da memória. O `skills-lock.json` foi validado e o link simbólico em `.claude/skills/` resolveu para o `SKILL.md` em `.agents/skills/`. A verificação do Git apontou espaços finais nos arquivos Markdown distribuídos com a skill, preservados como instalados. O build da aplicação não foi repetido para essa alteração de documentação e configuração.
- 2027-01-04 — Configurado o pre-commit com Husky e lint-staged em `.husky/`, `package.json` e `package-lock.json`, com instruções no `README.md`. Em clone temporário com Node.js 24.22.2, o Git bloqueou commits com formatação incorreta em JavaScript ou Markdown e com violação de `react-hooks/rules-of-hooks`. Os erros preservaram o índice e a referência `HEAD`. Após corrigir os arquivos, o commit passou nas duas verificações e uma alteração fora do índice foi preservada. O primeiro teste dentro do sandbox omitiu a saída dos subprocessos, recuperada na execução autorizada fora do sandbox. Passaram `npm ci --omit=dev` em clone separado, `npm run lint`, `npm run format:check` e `git diff --check`.
- 2027-01-04 — Revisadas para publicação na `main` a configuração do pre-commit, as dependências e a documentação. Reexecutadas as verificações de lint, formatação e diff antes do commit.
- 2026-12-18 — Criado `.github/workflows/quality.yml` para executar ESLint e Prettier em pull requests. Validados o YAML, o gatilho e os scripts. Em cópia temporária com Node.js 24.22.2, passaram `npm ci` com o cache local, `npm run lint` e `npm run format:check`. A execução no GitHub Actions ainda está pendente.
- 2026-12-18 — Aberto o PR de teste #1 como rascunho, a partir de `test/ci-lint-format` para `main`. A branch inclui o workflow e dois arquivos de teste isolados em `ci-test/`. Localmente, o ESLint reportou `no-undef` em `eslint.js` e o Prettier reportou formatação incorreta em `prettier.json`. No GitHub Actions, a instalação passou e as duas etapas de verificação terminaram com falha, como esperado.
- 2026-12-18 — Separados os jobs de ESLint e Prettier em `.github/workflows/quality.yml` e atualizado o PR de teste #1. O YAML, o lint e a formatação passaram localmente na cópia sem os arquivos de teste. No GitHub Actions, a instalação passou em ambos os jobs e cada verificação reportou sua falha intencional. [Execução com dois jobs](https://github.com/dcgercossimo/chave-aurea/actions/runs/50390340166)
- 2026-12-18 — Removido da branch `test/ci-lint-format` o commit que adicionava `ci-test/eslint.js` e `ci-test/prettier.json`. O PR #1 contém apenas `.github/workflows/quality.yml` e segue aberto como rascunho. A formatação e o lint passaram localmente e nos dois jobs do GitHub Actions. [Execução após a remoção](https://github.com/dcgercossimo/chave-aurea/actions/runs/50393066970)
- 2026-12-18 — Sincronizada a `main` local com `origin/main` por fast-forward após o merge do PR #1. Confirmado que a branch remota de teste foi excluída e que o workflow versionado é idêntico à cópia local anterior. Passaram `npm run lint`, `npm run format:check` e `git diff --check`. As anotações de memória foram mantidas localmente.
- 2026-12-18 — Adicionado `npm test` com build de produção e Vitest em `package.json`, `package-lock.json` e `tests/routes.test.mjs`, com instruções no `README.md`. O sandbox bloqueou a abertura da porta local. Na execução autorizada, os dois testes passaram e foi confirmado o encerramento do servidor. Também passaram o lint, a formatação e `git diff --check`.
- 2026-12-18 — Adicionado o job Vitest em `.github/workflows/quality.yml` no PR de teste #2, aberto como rascunho na branch `test/ci-broken-home`. O aviso de desenvolvimento foi removido de `app/page.js` em um commit isolado dessa branch. Os dois testes passaram na cópia local intacta. No CI do PR, ESLint, Prettier e o build passaram, e o Vitest detectou a ausência intencional do aviso. [Execução do GitHub Actions](https://github.com/dcgercossimo/chave-aurea/actions/runs/50412784243)
- 2026-12-18 — Removido da branch `test/ci-broken-home` o commit que retirava o aviso de `app/page.js`. O PR #2 foi atualizado com o título e a descrição da integração com Vitest e segue aberto para revisão. Os dois testes passaram localmente, e ESLint, Prettier e Vitest passaram no CI. [Execução após a remoção](https://github.com/dcgercossimo/chave-aurea/actions/runs/50414276289)
- 2026-12-18 — Mesclado o PR #2 e sincronizada a `main` local com `origin/main` por fast-forward. O conteúdo local do workflow, README, dependências e testes correspondia ao do merge. Passaram `npm test`, `npm run lint`, `npm run format:check` e `git diff --check`. A branch remota `test/ci-broken-home` permanece disponível e a memória segue com alterações locais.
- 2026-12-18 — Consolidadas neste arquivo as anotações sobre os workflows, os testes e a sincronização da `main`. Antes da publicação, foi confirmado que a branch de teste remanescente já estava integrada à `main` e que não havia pull requests abertos.
- 2026-12-18 — Configurado e iniciado o PostgreSQL 19.0 em `compose.yaml`, documentado no `README.md` e adicionado `.env.development` ao `.gitignore`. O Compose reportou o serviço saudável e criou o volume de dados. O `psql` confirmou a versão, o acesso com as credenciais locais e a rejeição de uma senha incorreta em `127.0.0.1:5432`. Validados a configuração do Compose, a formatação dos arquivos alterados e `git diff --check`. A suíte da aplicação não foi executada, pois a mudança se limita ao banco local e à documentação.
- 2026-12-18 — Preparado `.env.development` para versionamento com valores padrão de desenvolvimento. O Compose passou a carregar também `.env.development.local` quando presente. A senha gerada anteriormente foi preservada nesse arquivo local. A conexão com o banco existente passou, e uma instância temporária com volume novo confirmou o funcionamento com apenas os arquivos compartilhados. O volume temporário foi removido após o teste.
- 2026-12-18 — Implementado `GET /api/v1/status` com PostgreSQL real, registrados os requisitos E2E no `AGENTS.md` e configurado o PostgreSQL no job Vitest do CI. A suíte passou com cinco testes em uma instância PostgreSQL 19.0 descartável com limite de 37 conexões, incluindo o aumento na contagem e os dois casos de HTTP 503. O volume temporário foi removido após a validação. ESLint, Prettier e `git diff --check` passaram localmente.
- 2026-12-18 — Adicionado `@vitest/eslint-plugin` ao `package.json`, ao lockfile e à configuração plana do ESLint. Passaram lint, checagem de formatação, `git diff --check` e os cinco testes E2E com PostgreSQL. Uma amostra em memória confirmou `vitest/no-focused-tests` em um `.test.mjs` e a ausência do plugin na configuração de `app/page.js`.
