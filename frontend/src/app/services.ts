import { Injectable, inject, signal, computed } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Category, Product, QuoteItem, QuoteResult } from "./models";
@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  products() {
    return this.http.get<Product[]>("/api/products");
  }
  categories() {
    return this.http.get<Category[]>("/api/categories");
  }
  product(id: string) {
    return this.http.get<Product>("/api/products/" + encodeURIComponent(id));
  }
  quote(items: QuoteItem[], notes: string) {
    return this.http.post<QuoteResult>("/api/quotes", {
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        details: i.details,
      })),
      notes,
    });
  }
}
@Injectable({ providedIn: "root" })
export class CartService {
  readonly items = signal<QuoteItem[]>([]);
  readonly count = computed(() => this.items().length);
  add(product: Product, quantity: number, details: string) {
    if (this.count() >= 20) return false;
    this.items.update((a) => [...a, { product, quantity, details }]);
    return true;
  }
  update(index: number, quantity: number) {
    this.items.update((a) =>
      a.map((i, n) => (n === index ? { ...i, quantity } : i)),
    );
  }
  remove(index: number) {
    this.items.update((a) => a.filter((_, n) => n !== index));
  }
  clear() {
    this.items.set([]);
  }
}
