import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.component';
import { ProductsPage } from './pages/products/products.component';
import { DetailPage } from './pages/product-detail/product-detail.component';
import { QuotePage } from './pages/quote/quote.component';
import { AboutPage } from './pages/about/about.component';
import { ContactPage } from './pages/contact/contact.component';
export const routes: Routes = [
    { path: '', component: HomePage },
    { path: 'produtos', component: ProductsPage },
    { path: 'produtos/:id', component: DetailPage },
    { path: 'orcamento', component: QuotePage },
    { path: 'sobre', component: AboutPage },
    { path: 'contato', component: ContactPage },
    { path: '**', redirectTo: '' },
];
