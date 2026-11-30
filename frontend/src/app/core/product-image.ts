import { Product } from "./models";
const photographedProducts = new Set([
  "impressos",
  "adesivos",
  "camisetas",
  "canecas",
  "copos",
  "chaveiros",
  "cartoes",
  "panfletos",
  "banners",
  "embalagens",
]);
/** Adapt only bundled catalog assets; preserve any custom images from the API. */
export function withProductImage(product: Product): Product {
  if (
    photographedProducts.has(product.id) &&
    product.image === `/images/${product.id}.svg`
  ) {
    return { ...product, image: `/images/${product.id}.webp` };
  }
  return product;
}
