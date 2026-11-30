import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
    selector: 'fe-footer',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './footer.component.html',
    styles: [':host { display: block; }'],
})
export class FooterComponent {
}
