import { Component, inject, signal } from "@angular/core";
import { RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../core/services/api.service";
import { CartService } from "../../core/services/cart.service";
import { QuoteResult } from "../../core/models";
@Component({
  selector: "fe-quote",
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: "./quote.component.html",
})
export class QuotePage {
  cart = inject(CartService);
  private api = inject(ApiService);
  busy = signal(false);
  error = signal("");
  result = signal<QuoteResult | null>(null);
  copyStatus = signal("");
  notes = "";
  changeQty(index: number, value: unknown) {
    this.cart.update(index, typeof value === "number" ? value : 0);
  }
  submit() {
    if (this.busy()) return;
    if (
      this.cart
        .items()
        .some(
          (i) =>
            !Number.isSafeInteger(i.quantity) ||
            i.quantity < 1 ||
            i.quantity > 100000,
        )
    ) {
      this.error.set("Informe quantidades inteiras entre 1 e 100.000.");
      return;
    }
    this.busy.set(true);
    this.error.set("");
    this.api.quote(this.cart.items(), this.notes).subscribe({
      next: (r) => {
        this.result.set(r);
        this.cart.clear();
        this.busy.set(false);
        if (r.whatsappUrl) window.location.assign(r.whatsappUrl);
      },
      error: (e) => {
        this.error.set(
          e.error?.error || "Não foi possível registrar. Tente novamente.",
        );
        this.busy.set(false);
      },
    });
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.result()!.message);
      this.copyStatus.set("Mensagem copiada.");
    } catch {
      this.copyStatus.set("Selecione e copie a mensagem abaixo.");
    }
  }
}
