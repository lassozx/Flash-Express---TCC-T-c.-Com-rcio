import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models';
@Component({
    selector: 'article[fe-product-card]',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './product-card.component.html',
    host: { class: 'product' },
})
export class ProductCardComponent {
    readonly product = input.required<Product>();
}
