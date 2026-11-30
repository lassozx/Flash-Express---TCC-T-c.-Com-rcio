import type { DatabaseSync } from "node:sqlite";
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
type Item = { productId: string; quantity: number; details: string };
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function clean(value: unknown, limit: number): string {
  if (value === undefined) return "";
  if (typeof value !== "string" || value.length > limit)
    throw new HttpError(400, `Texto inválido (máximo ${limit} caracteres).`);
  return value.trim();
}
export function createQuote(db: DatabaseSync, input: unknown, number: string) {
  if (
    !record(input) ||
    !Array.isArray(input.items) ||
    input.items.length < 1 ||
    input.items.length > 20
  )
    throw new HttpError(400, "Adicione de 1 a 20 itens ao orçamento.");
  const notes = clean(input.notes, 500);
  const items = input.items.map((value: unknown): Item => {
    if (
      !record(value) ||
      typeof value.productId !== "string" ||
      value.productId.length > 80 ||
      typeof value.quantity !== "number" ||
      !Number.isSafeInteger(value.quantity) ||
      value.quantity < 1 ||
      value.quantity > 100000
    )
      throw new HttpError(400, "Produto ou quantidade inválida.");
    return {
      productId: value.productId,
      quantity: value.quantity,
      details: clean(value.details, 300),
    };
  });
  const full = items.map((item) => {
    const product = db
      .prepare("SELECT name FROM products WHERE id = ?")
      .get(item.productId);
    if (!product || typeof product.name !== "string")
      throw new HttpError(400, "Produto não encontrado no catálogo.");
    return { ...item, name: product.name };
  });
  db.exec("BEGIN IMMEDIATE");
  let id: number;
  try {
    id = Number(
      db.prepare("INSERT INTO quotes(notes) VALUES (?)").run(notes)
        .lastInsertRowid,
    );
    const insert = db.prepare(
      "INSERT INTO quote_items(quote_id, product_id, product_name, quantity, details) VALUES (?, ?, ?, ?, ?)",
    );
    for (const item of full)
      insert.run(id, item.productId, item.name, item.quantity, item.details);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  const reference = `FE-${String(id).padStart(5, "0")}`;
  const message = [
    `Olá! Gostaria de solicitar um orçamento na Flash Express.`,
    `Protocolo: ${reference}`,
    "",
    ...full.map(
      (i, n) =>
        `${n + 1}. ${i.name}\nQuantidade: ${i.quantity}${i.details ? `\nDetalhes: ${i.details}` : ""}`,
    ),
    ...(notes ? ["", `Observações: ${notes}`] : []),
    "",
    "Podem confirmar os valores e o prazo?",
  ].join("\n");
  const whatsappUrl = /^55\d{10,11}$/.test(number)
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : null;
  return { id, reference, message, whatsappUrl, status: "registered" };
}
