import { Component, inject, signal, computed, OnInit } from "@angular/core";
import {
  RouterLink,
  RouterOutlet,
  Routes,
  ActivatedRoute,
  Router,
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
  template: ` <section class="shell home-top">
      <div class="hero">
        <div class="hero-copy">
          <span class="eyebrow hero-eyebrow">GRÁFICA E PERSONALIZAÇÃO</span>
          <h1>Imprima suas ideias.<br />Transforme sua marca.</h1>
          <p>
            Do cartão de visita ao presente personalizado, encontre soluções
            gráficas para cada necessidade.
          </p>
          <a class="btn hero-button" routerLink="/produtos"
            >Conhecer produtos <span aria-hidden="true">→</span></a
          >
        </div>
        <div class="hero-art" aria-hidden="true">
          <img src="/images/hero.svg" alt="" />
        </div>
      </div>
    </section>
    <section class="shell section">
      <div class="section-head">
        <div>
          <span class="eyebrow">EXPLORE</span>
          <h2>Categorias de produtos</h2>
        </div>
        <a routerLink="/produtos" class="text-link">Ver todos →</a>
      </div>
      <div class="category-grid">
        @for (c of categoryCards; track c.id) {
          <a
            class="category-card"
            routerLink="/produtos"
            [queryParams]="{ categoria: c.id }"
            ><img [src]="c.image" alt="" loading="lazy" /><strong>{{
              c.name
            }}</strong></a
          >
        }
      </div>
    </section>
    <section class="shell section">
      <div class="business-banner">
        <div>
          <span class="eyebrow">PARA PEQUENOS NEGÓCIOS</span>
          <h2>Valorize a sua marca</h2>
          <p>
            Cartões, etiquetas, embalagens e materiais para divulgar o seu
            negócio.
          </p>
          <a
            class="btn primary"
            routerLink="/produtos"
            [queryParams]="{ categoria: 'empresarial' }"
            >Ver produtos empresariais →</a
          >
        </div>
        <img
          src="/images/cartoes.svg"
          alt="Ilustração de cartões de visita"
          loading="lazy"
        />
      </div>
    </section>`,
})
export class HomePage implements OnInit {
  private api = inject(ApiService);
  categoryCards = [
    { id: "impressoes", name: "Impressões", image: "/images/impressos.svg" },
    {
      id: "adesivos",
      name: "Adesivos e etiquetas",
      image: "/images/adesivos.svg",
    },
    { id: "vestuario", name: "Vestuário", image: "/images/camisetas.svg" },
    {
      id: "presentes",
      name: "Brindes e presentes",
      image: "/images/canecas.svg",
    },
    { id: "empresarial", name: "Para empresas", image: "/images/cartoes.svg" },
    { id: "divulgacao", name: "Divulgação", image: "/images/panfletos.svg" },
  ];
  featured = signal<Product[]>([]);
  loading = signal(true);
  error = signal(false);
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading.set(true);
    this.error.set(false);
    this.api.products().subscribe({
      next: (p) => {
        this.featured.set(p.filter((i) => i.priority === "A").slice(0, 4));
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }
}

@Component({
  selector: "fe-products",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `<section class="shell page">
    <div class="breadcrumb">
      <a routerLink="/">Início</a><span>/</span> Produtos
    </div>
    <div class="page-heading">
      <div>
        <span class="eyebrow">CATÁLOGO</span>
        <h1>Todos os produtos</h1>
        <p class="lead">
          Encontre o que precisa e personalize para a sua ocasião.
        </p>
      </div>
    </div>
    <div class="catalog-layout">
      <aside class="filters">
        <h3>Categorias</h3>
        <div class="pills">
          <button
            [class.active]="category() === ''"
            [attr.aria-pressed]="category() === ''"
            (click)="category.set('')"
          >
            Todos os produtos
          </button>
          @for (c of categories(); track c.id) {
            <button
              [class.active]="category() === c.id"
              [attr.aria-pressed]="category() === c.id"
              (click)="category.set(c.id)"
            >
              {{ c.name }}
            </button>
          }
        </div>
      </aside>
      <div class="catalog-main">
        <label class="search catalog-search"
          ><span aria-hidden="true">⌕</span
          ><input
            aria-label="Pesquisar no catálogo"
            placeholder="Buscar no catálogo..."
            [value]="query()"
            (input)="query.set($any($event.target).value)"
        /></label>
        @if (loading()) {
          <p role="status">Carregando catálogo...</p>
        } @else if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
          <button class="btn secondary" (click)="load()">
            Tentar novamente
          </button>
        } @else {
          <p class="muted count" role="status">
            {{ filtered().length }} produto(s) encontrado(s)
          </p>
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
                  <span class="eyebrow">{{ p.category }}</span>
                  <h3>
                    <a [routerLink]="['/produtos', p.id]">{{ p.name }}</a>
                  </h3>
                  <p>{{ p.description }}</p>
                  <div class="product-bottom">
                    <span class="muted small">Sob orçamento</span
                    ><a
                      class="btn secondary small-btn"
                      [routerLink]="['/produtos', p.id]"
                      >Personalizar <span aria-hidden="true">→</span></a
                    >
                  </div>
                </div>
              </article>
            } @empty {
              <div class="panel empty">
                <h2>Nenhum produto encontrado</h2>
                <p>Tente outro termo ou categoria.</p>
                <button
                  class="btn secondary"
                  (click)="query.set(''); category.set('')"
                >
                  Limpar filtros
                </button>
              </div>
            }
          </div>
        }
      </div>
    </div>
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
@Component({
  selector: "fe-detail",
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `<section class="shell page">
    <div class="breadcrumb">
      <a routerLink="/">Início</a><span>/</span
      ><a routerLink="/produtos">Produtos</a><span>/</span> Detalhes
    </div>
    @if (product(); as p) {
      <div class="detail-grid">
        <div class="detail-image">
          <img [src]="p.image" [alt]="p.name" /><span>Imagem ilustrativa</span>
        </div>
        <div class="detail-content">
          <span class="eyebrow">{{ p.category }}</span>
          <h1>{{ p.name }}</h1>
          <p class="lead">{{ p.description }}</p>
          <div class="quote-callout">
            <strong>Orçamento personalizado</strong>
            <p>
              Preço e prazo serão confirmados de acordo com a quantidade, o
              material e os detalhes do seu pedido.
            </p>
          </div>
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
                placeholder="Ex.: tamanhos, cores, dimensões ou material..."
              ></textarea></label
            ><button class="btn primary" [disabled]="form.invalid">
              Adicionar ao orçamento +
            </button>
          </form>
          @if (message()) {
            <p class="notice" role="status">{{ message() }}</p>
            <a class="btn secondary" routerLink="/orcamento"
              >Ver meu orçamento →</a
            >
          }
        </div>
      </div>
    } @else if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
      <a class="btn secondary" routerLink="/produtos">Voltar ao catálogo</a>
    } @else {
      <p role="status">Carregando produto...</p>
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
    <div class="breadcrumb">
      <a routerLink="/">Início</a><span>/</span> Orçamento
    </div>
    <span class="eyebrow">SEU PEDIDO</span>
    <h1>Meu orçamento</h1>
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
            class="btn whatsapp"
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
          <p class="muted small">
            Não inclua dados sensíveis. A solicitação será registrada e a
            mensagem será aberta no WhatsApp. Não há pagamento pelo site.
          </p>
          @if (error()) {
            <p class="error" role="alert">{{ error() }}</p>
          }
          <button class="btn whatsapp" [disabled]="busy()" (click)="submit()">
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
    <h1>Conheça a <span class="accent">Flash Express.</span></h1>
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
      TCC Téc. em Comércio — Etec Milton Gazzetti EMEF Bertoni
    </p>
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
    <h1>Vamos <span class="accent">conversar?</span></h1><br>
    <div class="panel contact">
      <h2>Solicite seu orçamento</h2>
      <p>
        Selecione os produtos, informe os detalhes e envie sua solicitação pelo
        WhatsApp.
      </p>
      <p class="muted">
        Área de atuação: Santo Anastácio — SP e região
      </p>
      <a class="btn primary" routerLink="/produtos">Começar orçamento →</a>
    </div>
  </section>`,
})
export class ContactPage {}
@Component({
  selector: "fe-root",
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  template: `<a class="skip-link" href="#main-content">Pular para o conteúdo</a>
    <header>
      <div class="topbar">
        <div class="shell topbar-inner">
          <span>Gráfica e personalizados · Santo Anastácio – SP</span
          ><a routerLink="/contato"
            >Precisa de ajuda? <strong>Atendimento</strong></a
          >
        </div>
      </div>
      <div class="shell nav">
        <a class="brand" routerLink="/" aria-label="Flash Express início"
          ><span class="brand-icon" aria-hidden="true">ϟ</span
          ><span
            >flash<span class="brand-accent">express</span
            ><small>GRÁFICA & PERSONALIZAÇÃO</small></span
          ></a
        >
        <form class="global-search" (submit)="search($event)">
          <label class="sr-only" for="global-search"
            >Qual produto você procura?</label
          ><input
            id="global-search"
            name="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="Qual produto você procura?"
          /><button type="submit" aria-label="Pesquisar">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
          </button>
        </form>
        <a class="btn nav-quote" routerLink="/orcamento"
          ><svg
            class="bag-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            aria-hidden="true"
          >
            <path d="M5 8h14l2 13H3L5 8Z" />
            <path d="M8 9V6a4 4 0 0 1 8 0v3" />
          </svg>
          <span>Orçamento</span
          ><span class="counter">{{ cart.count() }}</span></a
        ><button
          class="menu-toggle"
          (click)="menu.set(!menu())"
          [attr.aria-expanded]="menu()"
          aria-label="Menu de navegação"
        >
          ☰
        </button>
      </div>
      <div class="category-nav">
        <nav class="shell" [class.open]="menu()" (click)="menu.set(false)">
          <a class="all-products" routerLink="/produtos">☰ Todos os produtos</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'impressoes' }"
            >Impressões</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'adesivos' }"
            >Adesivos e etiquetas</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'vestuario' }"
            >Vestuário</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'presentes' }"
            >Brindes e presentes</a
          ><a
            routerLink="/produtos"
            [queryParams]="{ categoria: 'empresarial' }"
            >Empresarial</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'divulgacao' }"
            >Divulgação</a
          ><a routerLink="/sobre">Sobre nós</a>
        </nav>
      </div>
    </header>
    <main id="main-content"><router-outlet /></main>
    <footer>
      <div class="shell footer">
        <div class="footer-brand">
          <a class="brand" routerLink="/"
            ><span class="brand-icon">ϟ</span
            ><span>flash<span class="brand-accent">express</span></span></a
          >
          <p>
            Soluções gráficas e produtos personalizados em Santo Anastácio e
            região.
          </p>
        </div>
        <div>
          <h3>Produtos</h3>
          <a routerLink="/produtos">Catálogo completo</a
          ><a
            routerLink="/produtos"
            [queryParams]="{ categoria: 'empresarial' }"
            >Para empresas</a
          ><a routerLink="/produtos" [queryParams]="{ categoria: 'presentes' }"
            >Brindes e presentes</a
          >
        </div>
        <div>
          <h3>Flash Express</h3>
          <a routerLink="/sobre">Sobre nós</a
          ><a routerLink="/contato">Atendimento</a
          ><a routerLink="/orcamento">Meu orçamento</a>
        </div>
        <div>
          <h3>Atendimento</h3>
          <p>Solicite valores e prazos pelo nosso orçamento online.</p>
          <a class="text-link" routerLink="/contato">Saiba mais →</a>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="shell">
          © 2026 Flash Express · Trabalho de conclusão de curso
        </div>
      </div>
    </footer>`,
})
export class AppComponent {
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
export const routes: Routes = [
  { path: "", component: HomePage },
  { path: "produtos", component: ProductsPage },
  { path: "produtos/:id", component: DetailPage },
  { path: "orcamento", component: QuotePage },
  { path: "sobre", component: AboutPage },
  { path: "contato", component: ContactPage },
  { path: "**", redirectTo: "" },
];
