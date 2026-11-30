import { Component, inject, signal, OnInit } from "@angular/core";
import { RouterLink, ActivatedRoute } from "@angular/router";
import { ReactiveFormsModule, FormBuilder, Validators } from "@angular/forms";
import { ApiService } from "../../core/services/api.service";
import { CartService } from "../../core/services/cart.service";
import { Product } from "../../core/models";
@Component({
  selector: "fe-detail",
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: "./product-detail.component.html",
})
export class DetailPage implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private cart = inject(CartService);
  private fb = inject(FormBuilder);
  product = signal<Product | null>(null);
  error = signal("");
  message = signal("");
  form = this.fb.nonNullable.group({
    quantity: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(100000),
        Validators.pattern(/^[0-9]+$/),
      ],
    ],
    details: ["", [Validators.maxLength(300)]],
  });
  ngOnInit() {
    this.api
      .product(this.route.snapshot.paramMap.get("id") || "")
      .subscribe({
        next: (p) => this.product.set(p),
        error: () =>
          this.error.set(
            "Produto indisponível. Volte ao catálogo e tente novamente.",
          ),
      });
  }
  add() {
    const p = this.product();
    if (!p || this.form.invalid) return;
    const v = this.form.getRawValue();
    this.message.set(
      this.cart.add(p, v.quantity, v.details.trim())
        ? "Produto adicionado ao orçamento."
        : "Limite de 20 itens atingido.",
    );
  }
}
