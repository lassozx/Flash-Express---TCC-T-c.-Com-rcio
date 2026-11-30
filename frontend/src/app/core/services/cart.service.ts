import { Injectable, signal, computed } from "@angular/core";
import { Product, QuoteItem } from "../models";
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
