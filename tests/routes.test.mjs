import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { afterAll, beforeAll, expect, test } from "vitest";

const nextCli = createRequire(import.meta.url).resolve("next/dist/bin/next");

let server;
let serverClosed;
let origin;

beforeAll(async () => {
  server = spawn(
    process.execPath,
    [nextCli, "start", "--hostname", "127.0.0.1", "--port", "0"],
    {
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  serverClosed = new Promise((resolve) => {
    server.once("close", (code, signal) => resolve(code ?? signal));
  });

  origin = await new Promise((resolve, reject) => {
    const output = createInterface({ input: server.stdout });

    server.once("error", reject);
    output.on("line", (line) => {
      const address = line.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (address) {
        resolve(address[0]);
      }
    });
    serverClosed.then((status) => {
      reject(
        new Error(
          `O servidor Next.js encerrou (${status}) antes de informar a porta.`,
        ),
      );
    });
  });
}, 20_000);

afterAll(async () => {
  server.kill("SIGTERM");
  const forceStop = setTimeout(() => server.kill("SIGKILL"), 5_000);
  try {
    await serverClosed;
  } finally {
    clearTimeout(forceStop);
  }
});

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
