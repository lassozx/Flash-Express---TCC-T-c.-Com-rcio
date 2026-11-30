import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
@Component({
  selector: "fe-home",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./home.component.html",
})
export class HomePage {
  readonly categoryCards = [
    { id: "impressoes", name: "Impressões", image: "/images/impressos.webp" },
    {
      id: "adesivos",
      name: "Adesivos e etiquetas",
      image: "/images/adesivos.webp",
    },
    { id: "vestuario", name: "Vestuário", image: "/images/camisetas.webp" },
    {
      id: "presentes",
      name: "Brindes e presentes",
      image: "/images/canecas.webp",
    },
    { id: "empresarial", name: "Para empresas", image: "/images/cartoes.webp" },
    { id: "divulgacao", name: "Divulgação", image: "/images/panfletos.webp" },
  ];
}
