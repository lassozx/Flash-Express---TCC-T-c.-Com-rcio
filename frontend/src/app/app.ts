import { Component, inject, signal, computed, OnInit } from "@angular/core";
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  Routes,
  ActivatedRoute,
} from "@angular/router";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  Validators,
} from "@angular/forms";
import { ApiService, CartService } from "./services";
import { Product, Category, QuoteResult } from "./models";

@Component({
  selector: "fe-home",
  standalone: true,
  imports: [RouterLink],
  template: ` <section class="hero shell">
      <div class="hero-copy">
        <h1>Suas ideias.<br /><span class="gold">Nossa impressão.</span></h1>
        <p>
          Soluções gráficas e produtos personalizados para sua empresa, seus
          eventos e os momentos que importam.
        </p>
        <div class="flex flex-wrap gap-3">
          <a class="btn primary" routerLink="/produtos"
            >Explorar catálogo <span aria-hidden="true">↗</span></a
          ><a class="btn secondary" routerLink="/orcamento"
            >Solicitar orçamento</a
          >
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="art-grid">
          <img src="/images/camisetas.svg" alt="" /><img
            src="/images/canecas.svg"
            alt=""
          /><img src="/images/cartoes.svg" alt="" /><img
            src="/images/adesivos.svg"
            alt=""
          />
        </div>
        <div class="art-label">
          FLASH <b>EXPRESS</b><span>GRÁFICA & PERSONALIZAÇÃO</span>
        </div>
      </div>
    </section>
    <section class="shell feature-section">
      <div class="section-head">
        <div>
          <span class="eyebrow">CONFIRA</span>
          <h2>Veja nosso catálogo</h2>
        </div>
        <a routerLink="/produtos" class="text-link">Ver todos os produtos →</a>
      </div>
      <div class="feature-grid">
        <a routerLink="/produtos" [queryParams]="{ categoria: 'vestuario' }"
          ><img src="/images/camisetas.svg" alt="" />
          <h3>Vestuário</h3>
          <p>Camisetas para equipes e eventos.</p></a
        ><a routerLink="/produtos" [queryParams]="{ categoria: 'presentes' }"
          ><img src="/images/canecas.svg" alt="" />
          <h3>Presentes</h3>
          <p>Personalize momentos especiais.</p></a
        ><a routerLink="/produtos" [queryParams]="{ categoria: 'empresarial' }"
          ><img src="/images/cartoes.svg" alt="" />
          <h3>Para sua empresa</h3>
          <p>Identidade e materiais gráficos.</p></a
        >
      </div>
    </section>`,
})
export class HomePage {}

@Component({
  selector: "fe-products",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `<section class="shell page">
    <span class="eyebrow">NOSSO CATÁLOGO</span>
    <h1>Encontre seu <span class="gold">produto.</span></h1>
    <p class="lead">
      Escolha, personalize e solicite um orçamento. Os valores são confirmados
      no atendimento.
    </p>
    <div class="filters">
      <label class="search"
        ><span>⌕</span
        ><input
          aria-label="Pesquisar produtos"
          placeholder="Pesquisar produtos..."
          [value]="query()"
          (input)="query.set($any($event.target).value)"
      /></label>
      <div class="pills">
        <button [class.active]="category() === ''" (click)="category.set('')">
          Todos
        </button>
        @for (c of categories(); track c.id) {
          <button
            [class.active]="category() === c.id"
            (click)="category.set(c.id)"
          >
            {{ c.name }}
          </button>
        }
      </div>
    </div>
    @if (loading()) {
      <p role="status">Carregando catálogo...</p>
    } @else if (error()) {
      <p class="error">{{ error() }}</p>
      <button class="btn secondary" (click)="load()">Tentar novamente</button>
    } @else {
      <p class="muted count">{{ filtered().length }} produto(s)</p>
      <div class="product-grid">
        @for (p of filtered(); track p.id) {
          <article class="product">
            <a [routerLink]="['/produtos', p.id]" class="product-image"
              ><img [src]="p.image" [alt]="p.name" loading="lazy" />
              @if (p.priority === "A") {
                <span class="badge">Em destaque</span>
              }
            </a>
            <div class="product-info">
              <span class="eyebrow small">{{ p.category }}</span>
              <h3>{{ p.name }}</h3>
              <p>{{ p.description }}</p>
              <div class="product-bottom">
                <span class="muted">Sob orçamento</span
                ><a class="text-link" [routerLink]="['/produtos', p.id]"
                  >Personalizar →</a
                >
              </div>
            </div>
          </article>
        } @empty {
          <p>Nenhum produto encontrado.</p>
        }
      </div>
    }
  </section>`,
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
    this.category.set(this.route.snapshot.queryParamMap.get("categoria") || "");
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
@Component({
  selector: "fe-detail",
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `<section class="shell page">
    <a class="text-link" routerLink="/produtos">← Voltar ao catálogo</a>
    @if (product(); as p) {
      <div class="detail-grid">
        <div class="detail-image">
          <img [src]="p.image" [alt]="p.name" /><span>Imagem ilustrativa</span>
        </div>
        <div>
          <span class="eyebrow">{{ p.category }}</span>
          <h1>{{ p.name }}</h1>
          <p class="lead">{{ p.description }}</p>
          <p class="muted">
            Preço e prazo serão confirmados conforme quantidade, material e
            personalização.
          </p>
          <form [formGroup]="form" (ngSubmit)="add()" class="form">
            <label
              >Quantidade<input
                type="number"
                min="1"
                max="100000"
                step="1"
                formControlName="quantity" /></label
            ><label
              >Detalhes da personalização<textarea
                formControlName="details"
                maxlength="300"
                rows="4"
                placeholder="Ex.: tamanhos, cores, dimensões, tipo de material..."
              ></textarea></label
            ><button class="btn primary" [disabled]="form.invalid">
              Adicionar ao orçamento +
            </button>
          </form>
          @if (message()) {
            <p class="notice" role="status">{{ message() }}</p>
            <a class="btn secondary" routerLink="/orcamento">Ver orçamento</a>
          }
        </div>
      </div>
    } @else if (error()) {
      <p class="error">{{ error() }}</p>
    } @else {
      <p>Carregando produto...</p>
    }
  </section>`,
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
@Component({
  selector: "fe-quote",
  standalone: true,
  imports: [RouterLink, FormsModule],
  template: `<section class="shell page">
    <span class="eyebrow">SEU PEDIDO</span>
    <h1>Meu <span class="gold">orçamento.</span></h1>
    <p class="lead">
      Revise seus produtos e envie a solicitação para atendimento.
    </p>
    @if (result(); as r) {
      <div class="panel success">
        <span class="eyebrow">SOLICITAÇÃO REGISTRADA</span>
        <h2>{{ r.reference }}</h2>
        <p>
          Seu orçamento foi registrado. Para iniciar o atendimento, confirme o
          envio da mensagem no WhatsApp.
        </p>
        @if (r.whatsappUrl) {
          <a
            class="btn primary"
            [href]="r.whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            >Abrir WhatsApp ↗</a
          >
        } @else {
          <p class="muted">
            WhatsApp ainda não configurado. Copie sua solicitação.
          </p>
        }
        <button class="btn secondary" (click)="copy()">Copiar mensagem</button>
        <p role="status">{{ copyStatus() }}</p>
        <textarea
          readonly
          rows="9"
          [value]="r.message"
          aria-label="Mensagem de orçamento"
        ></textarea
        ><a class="text-link" routerLink="/produtos">Voltar ao catálogo →</a>
      </div>
    } @else if (cart.count() === 0) {
      <div class="panel empty">
        <h2>Seu orçamento está vazio.</h2>
        <p>Escolha produtos no catálogo para começar.</p>
        <a class="btn primary" routerLink="/produtos">Explorar catálogo</a>
      </div>
    } @else {
      <div class="quote-grid">
        <div class="quote-items">
          @for (i of cart.items(); track $index; let idx = $index) {
            <article class="quote-item">
              <img [src]="i.product.image" [alt]="i.product.name" />
              <div>
                <h3>{{ i.product.name }}</h3>
                <p class="muted">
                  {{ i.details || "Sem detalhes adicionais" }}
                </p>
                <label
                  >Quantidade
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    step="1"
                    [ngModel]="i.quantity"
                    (ngModelChange)="changeQty(idx, $event)"
                    [disabled]="busy()"
                /></label>
              </div>
              <button
                class="remove"
                (click)="cart.remove(idx)"
                [disabled]="busy()"
                aria-label="Remover produto"
              >
                Remover
              </button>
            </article>
          }
          <a routerLink="/produtos" class="text-link"
            >+ Adicionar mais produtos</a
          >
        </div>
        <aside class="panel summary">
          <h2>Resumo</h2>
          <p>{{ cart.count() }} item(ns) no orçamento</p>
          <label
            >Observações gerais<textarea
              [(ngModel)]="notes"
              maxlength="500"
              rows="4"
              placeholder="Prazo desejado, finalidade..."
              [disabled]="busy()"
            ></textarea>
          </label>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button class="btn primary" [disabled]="busy()" (click)="submit()">
            {{ busy() ? "Registrando..." : "Registrar e abrir WhatsApp ↗" }}
          </button>
        </aside>
      </div>
    }
  </section>`,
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
@Component({
  selector: "fe-about",
  standalone: true,
  imports: [RouterLink],
  template: `<section class="shell page">
    <span class="eyebrow">SOBRE NÓS</span>
    <h1>Conheça a <span class="gold">Flash Express.</span></h1>
    <p class="lead">
      Uma proposta de soluções gráficas e personalizadas em Santo Anastácio e
      região, reunindo diferentes produtos em um único lugar.
    </p>
    <div class="steps">
      <article>
        <h3>Missão</h3>
        <p>
          Oferecer soluções gráficas com qualidade, atendimento próximo e
          praticidade.
        </p>
      </article>
      <article>
        <h3>Visão</h3>
        <p>
          Ser referência local em personalização, qualidade e confiabilidade nos
          prazos.
        </p>
      </article>
      <article>
        <h3>Valores</h3>
        <p>
          Qualidade, compromisso, transparência, foco no cliente,
          responsabilidade e melhoria contínua.
        </p>
      </article>
    </div>
    <p class="muted">
      TCC Técnico em Comércio — ETEC Milton Gazzetti 2026
    </p><br>
    <a class="btn primary" routerLink="/produtos">Conheça o catálogo</a>
  </section>`,
})
export class AboutPage {}
@Component({
  selector: "fe-contact",
  standalone: true,
  imports: [RouterLink],
  template: `<section class="shell page">
    <span class="eyebrow">ATENDIMENTO</span>
    <h1>Vamos <span class="gold">conversar?</span></h1><br>
    <div class="panel contact">
      <h2>Solicite seu orçamento</h2>
      <p>
        Selecione os produtos, informe os detalhes e envie sua solicitação pelo
        WhatsApp.
      </p>
      <p class="muted">
        Área de atuação prevista: Santo Anastácio — SP e região
      </p>
      <a class="btn primary" routerLink="/produtos">Começar orçamento →</a>
    </div>
  </section>`,
})
export class ContactPage {}
@Component({
  selector: "fe-root",
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `<header>
      <div class="shell nav">
        <a class="brand" routerLink="/" aria-label="Flash Express início"
          ><span class="brand-icon">ϟ</span
          ><span
            >FLASH <b>EXPRESS</b><small>GRÁFICA & PERSONALIZAÇÃO</small></span
          ></a
        ><button
          class="menu-toggle"
          (click)="menu.set(!menu())"
          [attr.aria-expanded]="menu()"
          aria-label="Abrir menu"
        >
          ☰
        </button>
        <nav [class.open]="menu()" (click)="menu.set(false)">
          <a
            routerLink="/"
            routerLinkActive="selected"
            [routerLinkActiveOptions]="{ exact: true }"
            >Início</a
          ><a routerLink="/produtos" routerLinkActive="selected">Produtos</a
          ><a routerLink="/sobre" routerLinkActive="selected">Sobre</a
          ><a routerLink="/contato" routerLinkActive="selected">Contato</a>
        </nav>
        <a class="btn nav-quote" routerLink="/orcamento"
          >Orçamento <span class="counter">{{ cart.count() }}</span></a
        >
      </div>
    </header>
    <main><router-outlet /></main>
    <footer>
      <div class="shell footer">
        <div>
          <span class="brand">FLASH <b>EXPRESS</b></span>
          <p>Soluções gráficas e personalizados</p>
        </div>
        <div>
          <p>Santo Anastácio · SP</p>
          <p>Telefone: (18) 99171-0761</p>
          <p>Email: contato@flashexpress.com.br</p>
        </div>
        <a routerLink="/contato" class="text-link">Atendimento →</a>
      </div>
    </footer>`,
})
export class AppComponent {
  cart = inject(CartService);
  menu = signal(false);
}
export const routes: Routes = [
  { path: "", component: HomePage },
  { path: "produtos", component: ProductsPage },
  { path: "produtos/:id", component: DetailPage },
  { path: "orcamento", component: QuotePage },
  { path: "sobre", component: AboutPage },
  { path: "contato", component: ContactPage },
  { path: "**", redirectTo: "" },
];
