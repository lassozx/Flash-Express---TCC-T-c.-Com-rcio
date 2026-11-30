import { Component, inject, signal, computed, OnInit } from "@angular/core";
import { RouterLink, ActivatedRoute } from "@angular/router";
import { ApiService } from "../../core/services/api.service";
import { Product, Category } from "../../core/models";
import { ProductCardComponent } from "../../shared/components/product-card/product-card.component";
@Component({
  selector: "fe-products",
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  templateUrl: "./products.component.html",
})
export class ProductsPage implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  query = signal("");
  category = signal("");
  loading = signal(true);
  error = signal("");
  filtered = computed(() => {
    const norm = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const q = norm(this.query().trim());
    return this.products().filter(
      (p) =>
        (!this.category() || p.categoryId === this.category()) &&
        norm(p.name + " " + p.description + " " + p.category).includes(q),
    );
  });
  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      this.category.set(params.get("categoria") || "");
      this.query.set(params.get("q") || "");
    });
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set("");
    this.api
      .categories()
      .subscribe({ next: (c) => this.categories.set(c), error: () => {} });
    this.api.products().subscribe({
      next: (p) => {
        this.products.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(
          "Não foi possível carregar o catálogo. Verifique se a API está online.",
        );
        this.loading.set(false);
      },
    });
  }
}
