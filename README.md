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

## Formatação

- `npm run format` formata os arquivos do projeto com Prettier.
- `npm run format:check` verifica a formatação.

## Testes

`npm test` faz o build de produção e usa o Vitest para verificar se a home
responde com HTTP 200 e exibe “Estamos em desenvolvimento.” e se uma rota
inexistente responde com HTTP 404. O comando inicia um servidor local em uma
porta livre e o encerra ao terminar.

## Pre-commit

`npm ci` instala o hook do Husky. A cada commit, o lint-staged roda o ESLint nos
arquivos JavaScript e TypeScript adicionados com `git add` e verifica a formatação
dos arquivos preparados que o Prettier suporta.

Se alguma verificação falhar, corrija os arquivos, execute `git add` novamente
e refaça o commit. Use `npm run format` para aplicar a formatação.
