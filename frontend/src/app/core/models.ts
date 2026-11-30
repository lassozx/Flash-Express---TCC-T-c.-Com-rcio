export interface Product {
    id: string;
    name: string;
    description: string;
    category: string;
    categoryId: string;
    priority: string;
    image: string;
    priceCents: number | null;
    priceUnit: string | null;
}
export interface Category {
    id: string;
    name: string;
}
export interface QuoteItem {
    product: Product;
    quantity: number;
    details: string;
}
export interface QuoteResult {
    id: number;
    reference: string;
    message: string;
    whatsappUrl: string | null;
    status: string;
}
