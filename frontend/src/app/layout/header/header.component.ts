import { Component, inject, signal } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { CartService } from "../../core/services/cart.service";
@Component({
  selector: "fe-header",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./header.component.html",
  styles: [":host { display: block; }"],
})
export class HeaderComponent {
  cart = inject(CartService);
  private router = inject(Router);
  menu = signal(false);
  query = signal("");
  search(event: Event) {
    event.preventDefault();
    this.menu.set(false);
    void this.router.navigate(["/produtos"], {
      queryParams: { q: this.query().trim() || null },
    });
  }
}
