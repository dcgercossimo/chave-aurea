import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { loadEnvFile } from "node:process";
import { createInterface } from "node:readline";
import { Client } from "pg";
import { afterAll, beforeAll, expect, test } from "vitest";

const nextCli = createRequire(import.meta.url).resolve("next/dist/bin/next");

const servers = [];
let origin;

function startServer(env = {}) {
  const server = spawn(
    process.execPath,
    [nextCli, "start", "--hostname", "127.0.0.1", "--port", "0"],
    {
      env: { ...process.env, NODE_ENV: "production", DATABASE_URL: "", ...env },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  const closed = new Promise((resolve) => {
    server.once("close", (code, signal) => resolve(code ?? signal));
  });

  servers.push({ server, closed });

  return new Promise((resolve, reject) => {
    const output = createInterface({ input: server.stdout });

    server.once("error", reject);
    output.on("line", (line) => {
      const address = line.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (address) {
        resolve(address[0]);
      }
    });
    closed.then((status) => {
      reject(
        new Error(
          `O servidor Next.js encerrou (${status}) antes de informar a porta.`,
        ),
      );
    });
  });
}

beforeAll(async () => {
  if (existsSync(".env.development.local")) {
    loadEnvFile(".env.development.local");
  }
  loadEnvFile(".env.development");
  origin = await startServer();
}, 20_000);

afterAll(async () => {
  await Promise.all(
    servers.map(async ({ server, closed }) => {
      server.kill("SIGTERM");
      const forceStop = setTimeout(() => server.kill("SIGKILL"), 5_000);
      try {
        await closed;
      } finally {
        clearTimeout(forceStop);
      }
    }),
  );
}, 10_000);

test("a home responde 200 e exibe o aviso de desenvolvimento", async () => {
  const response = await fetch(new URL("/", origin), { redirect: "manual" });

  expect(response.status).toBe(200);
  expect(await response.text()).toMatch(
    /<p\b[^>]*>Estamos em desenvolvimento\.<\/p>/,
  );
});

test("uma rota inexistente responde 404", async () => {
  const response = await fetch(new URL("/rota-inexistente", origin), {
    redirect: "manual",
  });

  await response.body?.cancel();
  expect(response.status).toBe(404);
});

test("o status retorna o horário e os dados reais do PostgreSQL", async () => {
  const config = {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    database: process.env.POSTGRES_DB,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    connectionTimeoutMillis: 2_000,
  };
  const probe = new Client(config);
  const extra = new Client(config);
  const statusUrl = new URL("/api/v1/status", origin);

  try {
    await probe.connect();
    const version = await probe.query("SHOW server_version");
    const limit = await probe.query("SHOW max_connections");

    const startedAt = Date.now();
    const response = await fetch(statusUrl, {
      signal: AbortSignal.timeout(6_000),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const status = await response.json();
    expect(status.timestamp).toMatch(
      /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/,
    );
    expect(Date.parse(status.timestamp)).toBeGreaterThanOrEqual(startedAt);
    expect(Date.parse(status.timestamp)).toBeLessThanOrEqual(Date.now());
    expect(status.databaseVersion).toBe(version.rows[0].server_version);
    expect(status.maxConnections).toBe(Number(limit.rows[0].max_connections));

    await extra.connect();
    const updatedResponse = await fetch(statusUrl, {
      signal: AbortSignal.timeout(6_000),
    });
    expect(updatedResponse.status).toBe(200);
    const updatedStatus = await updatedResponse.json();

    const { rows } = await probe.query(`
      SELECT count(*)::int AS total
      FROM pg_catalog.pg_stat_activity
      WHERE backend_type = 'client backend'
    `);
    expect(updatedStatus.openConnections).toBe(rows[0].total);
    expect(status.openConnections).toBe(updatedStatus.openConnections - 1);
  } finally {
    await Promise.all([extra.end(), probe.end()]);
  }
}, 20_000);

test("o status prioriza DATABASE_URL sobre as credenciais separadas", async () => {
  const databaseUrl = new URL("postgresql://127.0.0.1");
  databaseUrl.hostname = process.env.POSTGRES_HOST ?? "127.0.0.1";
  databaseUrl.port = process.env.POSTGRES_PORT ?? "5432";
  databaseUrl.pathname = `/${encodeURIComponent(process.env.POSTGRES_DB)}`;
  databaseUrl.username = encodeURIComponent(process.env.POSTGRES_USER);
  databaseUrl.password = encodeURIComponent(process.env.POSTGRES_PASSWORD);
  databaseUrl.searchParams.set("sslmode", "disable");

  const urlOrigin = await startServer({
    DATABASE_URL: databaseUrl.href,
    POSTGRES_DB: randomUUID(),
    POSTGRES_PASSWORD: randomUUID(),
  });
  const response = await fetch(new URL("/api/v1/status", urlOrigin), {
    signal: AbortSignal.timeout(6_000),
  });

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    databaseVersion: expect.any(String),
  });
}, 20_000);

test.each([
  ["o PostgreSQL rejeita a conexão", { POSTGRES_DB: randomUUID() }],
  [
    "o papel não pode ler as estatísticas",
    { PGOPTIONS: "-c role=pg_database_owner" },
  ],
])(
  "o status responde 503 quando %s",
  async (_, env) => {
    const unavailableOrigin = await startServer(env);
    const response = await fetch(new URL("/api/v1/status", unavailableOrigin), {
      signal: AbortSignal.timeout(6_000),
    });

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      error: "Banco de dados indisponível.",
    });
  },
  20_000,
);
