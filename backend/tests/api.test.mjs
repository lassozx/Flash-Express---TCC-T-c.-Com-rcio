import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
const dir = mkdtempSync(join(tmpdir(), "flash-express-test-"));
const database = join(dir, "test.db");
const port = 18793;
const base = `http://127.0.0.1:${port}`;
const child = spawn(
  process.execPath,
  ["--experimental-strip-types", "src/server.ts"],
  {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: "127.0.0.1",
      DB_PATH: database,
      WHATSAPP_NUMBER: "5511999999999",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
before(async () => {
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("API não iniciou")), 10000);
    child.stdout.on("data", (d) => {
      if (d.toString().includes("Flash Express API")) {
        clearTimeout(t);
        resolve();
      }
    });
    child.once("exit", () => {
      clearTimeout(t);
      reject(new Error("API encerrou antes de iniciar"));
    });
  });
});
after(async () => {
  if (child.exitCode === null) {
    const ended = once(child, "exit");
    child.kill();
    await ended;
  }
  rmSync(dir, { recursive: true, force: true });
});
const post = (data) =>
  fetch(base + "/api/quotes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
test("health e catálogo com 10 produtos e 6 categorias", async () => {
  assert.equal(
    (await (await fetch(base + "/api/health")).json()).status,
    "online",
  );
  assert.equal((await (await fetch(base + "/api/products")).json()).length, 10);
  assert.equal(
    (await (await fetch(base + "/api/categories")).json()).length,
    6,
  );
});
test("detalhe e 404", async () => {
  const res = await fetch(base + "/api/products/camisetas");
  assert.equal(res.status, 200);
  assert.equal((await res.json()).priceCents, 4490);
  assert.equal((await fetch(base + "/api/products/inexistente")).status, 404);
});
test("registra dois itens e monta URL codificada", async () => {
  const res = await post({
    items: [
      { productId: "camisetas", quantity: 10, details: "5 M e 5 G" },
      { productId: "canecas", quantity: 5, details: "Arte & cor" },
    ],
    notes: "Para evento",
  });
  assert.equal(res.status, 201);
  const r = await res.json();
  assert.equal(r.reference, "FE-00001");
  assert.equal(r.status, "registered");
  const u = new URL(r.whatsappUrl);
  assert.equal(u.hostname, "wa.me");
  assert.equal(u.pathname, "/5511999999999");
  assert.ok(u.searchParams.get("text").includes("Arte & cor"));
  const db = new DatabaseSync(database);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM quotes").get().n, 1);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM quote_items").get().n, 2);
  db.close();
});
test("rejeita quantidade inválida, lista vazia, produto desconhecido e texto excessivo", async () => {
  for (const payload of [
    { items: [] },
    { items: [{ productId: "camisetas", quantity: 0 }] },
    { items: [{ productId: "desconhecido", quantity: 1 }] },
    { items: [{ productId: "camisetas", quantity: 1.5 }] },
    {
      items: [{ productId: "canecas", quantity: 2, details: "a".repeat(301) }],
    },
  ])
    assert.equal((await post(payload)).status, 400);
  const db = new DatabaseSync(database);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM quotes").get().n, 1);
  db.close();
});
test("orçamentos não podem ser consultados publicamente", async () => {
  assert.equal((await fetch(base + "/api/quotes")).status, 404);
});
test("rejeita JSON inválido e formato incorreto", async () => {
  assert.equal(
    (
      await fetch(base + "/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{",
      })
    ).status,
    400,
  );
  assert.equal(
    (await fetch(base + "/api/quotes", { method: "POST", body: "abc" })).status,
    415,
  );
});
