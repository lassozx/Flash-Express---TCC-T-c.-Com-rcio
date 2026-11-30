import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { map } from "rxjs";
import { Category, Product, QuoteItem, QuoteResult } from "../models";
import { withProductImage } from "../product-image";
@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  products() {
    return this.http
      .get<Product[]>("/api/products")
      .pipe(map((products) => products.map(withProductImage)));
  }
  categories() {
    return this.http.get<Category[]>("/api/categories");
  }
  product(id: string) {
    return this.http
      .get<Product>("/api/products/" + encodeURIComponent(id))
      .pipe(map(withProductImage));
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
