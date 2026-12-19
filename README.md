# Chave Áurea

Sistema para registro de sessão.

## Executar localmente

Requer Node.js 20.9 ou superior.

```sh
npm ci
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

Para executar a versão de produção, use `npm run build` e depois `npm start`.

Para executar o lint, os testes e o hook de pre-commit, use Node.js 20.19+ na série 20, 22.13+ na série 22 ou 24+.

## Banco de dados local

O Docker Compose 2.24 ou superior executa o PostgreSQL 19.0 em `127.0.0.1:5432`
e mantém os dados em um volume gerenciado pelo Docker. O arquivo
`.env.development` já vem no repositório com os valores padrão para o banco local.

```sh
docker compose up -d --wait
```

Use os valores de `POSTGRES_DB`, `POSTGRES_USER` e `POSTGRES_PASSWORD` do arquivo
para conectar seu cliente. Para personalizar esses valores, coloque as variáveis
que quer substituir em `.env.development.local`, ignorado pelo Git. O PostgreSQL
usa essas variáveis na inicialização de um volume novo. Para alterar a senha de
um banco já inicializado, altere-a também no PostgreSQL.

Para parar o banco e manter os dados, use `docker compose stop`.

`GET /api/v1/status` retorna `timestamp` em UTC no formato ISO 8601,
`databaseVersion`, `maxConnections` e `openConnections`. A contagem considera
as conexões de clientes de toda a instância PostgreSQL, inclusive as ociosas e
a usada pela própria consulta. Quando a consulta falha ou o usuário do banco
não tem acesso às estatísticas de todas as sessões, a rota retorna HTTP 503.
No Preview da Vercel, configure `DATABASE_URL` com a URL do PostgreSQL para um
usuário com acesso ao papel `pg_read_all_stats`. Quando definida, a URL substitui
as variáveis `POSTGRES_*` e usa TLS por padrão. As opções TLS explícitas da URL
são respeitadas pelo driver.

## Formatação

- `npm run format` formata os arquivos do projeto com Prettier.
- `npm run format:check` verifica a formatação.

## Testes

Com o PostgreSQL iniciado via `docker compose up -d --wait`, execute `npm test`.
O comando compila a aplicação e usa o Vitest para testar por HTTP a home, uma
rota inexistente e `/api/v1/status`. Os testes de status se conectam ao
PostgreSQL real via TCP e verificam os dados retornados, a mudança na contagem
de conexões e o HTTP 503 quando o banco rejeita a conexão ou restringe o acesso
às estatísticas. O Vitest inicia e encerra os servidores Next.js em portas
locais livres. Os testes carregam os arquivos de ambiente de desenvolvimento
descritos acima.

## Pre-commit

`npm ci` instala o hook do Husky. A cada commit, o lint-staged roda o ESLint nos
arquivos JavaScript e TypeScript adicionados com `git add` e verifica a formatação
dos arquivos preparados que o Prettier suporta.

Se alguma verificação falhar, corrija os arquivos, execute `git add` novamente
e refaça o commit. Use `npm run format` para aplicar a formatação.
