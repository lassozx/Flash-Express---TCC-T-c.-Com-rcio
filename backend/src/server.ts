import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { openDatabase } from "./database.ts";
import { createQuote, HttpError } from "./quotes.ts";
const db = openDatabase();
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const publicDir = fileURLToPath(
  new URL("../../frontend/dist/flash-express/browser/", import.meta.url),
);
const productQuery = `SELECT p.id, p.name, p.description, p.priority, p.image, p.price_cents AS priceCents, p.price_unit AS priceUnit, c.id AS categoryId, c.name AS category FROM products p JOIN categories c ON c.id = p.category_id`;
function json(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}
async function body(req: IncomingMessage) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers["content-type"] || ""))
    throw new HttpError(415, "Envie JSON.");
  const chunks: Buffer[] = [];
  let size = 0;
  if (Number(req.headers["content-length"]) > 32768)
    throw new HttpError(413, "Solicitação muito grande.");
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 32768) {
      req.resume();
      throw new HttpError(413, "Solicitação muito grande.");
    }
    chunks.push(Buffer.from(chunk));
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "JSON inválido.");
  }
}
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};
function staticFile(
  pathname: string,
  req: IncomingMessage,
  res: ServerResponse,
) {
  let path = resolve(publicDir, "." + decodeURIComponent(pathname));
  const root = resolve(publicDir);
  if (path !== root && !path.startsWith(root + sep))
    throw new HttpError(403, "Acesso negado.");
  try {
    if (!statSync(path).isFile()) throw new Error();
  } catch {
    if (extname(pathname)) throw new HttpError(404, "Arquivo não encontrado.");
    path = resolve(root, "index.html");
  }
  try {
    if (!statSync(path).isFile()) throw new Error();
  } catch {
    throw new HttpError(
      404,
      "Frontend ainda não compilado. Use npm run dev:web ou npm run build.",
    );
  }
  res.writeHead(200, {
    "Content-Type": mime[extname(path)] || "application/octet-stream",
    "Cache-Control":
      extname(path) === ".html" ? "no-cache" : "public, max-age=3600",
  });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(path);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  try {
    const url = new URL(req.url || "/", "http://localhost");
    const path = url.pathname;
    if (req.method === "GET" && path === "/api/health")
      return json(res, 200, { status: "online" });
    if (req.method === "GET" && path === "/api/categories")
      return json(
        res,
        200,
        db.prepare("SELECT id, name FROM categories ORDER BY name").all(),
      );
    if (req.method === "GET" && path === "/api/products")
      return json(
        res,
        200,
        db.prepare(productQuery + " ORDER BY p.priority, p.rowid").all(),
      );
    if (req.method === "GET" && /^\/api\/products\/[^/]+$/.test(path)) {
      const p = db
        .prepare(productQuery + " WHERE p.id = ?")
        .get(decodeURIComponent(path.split("/").pop()!));
      if (!p) throw new HttpError(404, "Produto não encontrado.");
      return json(res, 200, p);
    }
    if (req.method === "POST" && path === "/api/quotes")
      return json(
        res,
        201,
        createQuote(db, await body(req), process.env.WHATSAPP_NUMBER || ""),
      );
    if (path.startsWith("/api/"))
      throw new HttpError(404, "Rota não encontrada.");
    if (req.method === "GET" || req.method === "HEAD")
      return staticFile(path, req, res);
    throw new HttpError(405, "Método não permitido.");
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (e instanceof HttpError)
      return json(res, e.status, { error: e.message });
    if (e instanceof URIError)
      return json(res, 400, { error: "URL inválida." });
    console.error(e);
    return json(res, 500, { error: "Erro interno. Tente novamente." });
  }
});
server.requestTimeout = 15000;
server.headersTimeout = 10000;
server.listen(port, host, () =>
  console.log(`Flash Express API: http://${host}:${port}`),
);
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () =>
    server.close(() => {
      db.close();
      process.exit(0);
    }),
  );
