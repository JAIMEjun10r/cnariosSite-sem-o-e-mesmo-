export const filterCategories = ['Electronics', 'Sports', 'Clothing'] as const;

export type FilterCategory = (typeof filterCategories)[number];

export interface FilterProduct {
  name: string;
  category: FilterCategory;
  price: number;
  rating: number;
  inStock: boolean;
}

export interface ProductFilters {
  category?: FilterCategory;
  minimumPrice?: number;
  maximumPrice?: number;
  minimumRating?: number;
  inStockOnly?: boolean;
}

export interface PriceRange {
  minimum: number;
  maximum: number;
}

export const defaultFilterProducts: readonly FilterProduct[] = [
  { name: 'Wireless Mouse', category: 'Electronics', price: 251, rating: 4, inStock: true },
  { name: 'Bluetooth Keyboard', category: 'Electronics', price: 450, rating: 5, inStock: false },
  { name: 'USB-C Charger', category: 'Electronics', price: 200, rating: 3, inStock: true },
  { name: 'Running Shoes', category: 'Sports', price: 600, rating: 2, inStock: true },
  { name: 'Tennis Racket', category: 'Sports', price: 120, rating: 5, inStock: false },
  { name: 'Water Bottle', category: 'Sports', price: 150, rating: 1, inStock: true },
  { name: 'Cotton T-Shirt', category: 'Clothing', price: 180, rating: 4, inStock: true },
  { name: 'Jeans', category: 'Clothing', price: 400, rating: 3, inStock: false },
  { name: 'Jacket', category: 'Clothing', price: 850, rating: 2, inStock: true },
  { name: 'Smartphone', category: 'Electronics', price: 699, rating: 5, inStock: true },
  { name: 'Tablet', category: 'Electronics', price: 499, rating: 4, inStock: false },
  { name: 'Gaming Console', category: 'Electronics', price: 399, rating: 3, inStock: true },
  { name: 'Yoga Mat', category: 'Sports', price: 25, rating: 4, inStock: true },
  { name: 'Soccer Ball', category: 'Sports', price: 380, rating: 1, inStock: false },
  { name: 'Formal Shirt', category: 'Clothing', price: 350, rating: 5, inStock: true },
];

export const electronicsCategory: FilterCategory = 'Electronics';

// O caso oficial cita ₹5.000–₹50.000, mas a UI real limita os sliders a 0–1.000.
// Este intervalo preserva a regra de negócio do caso dentro dos limites inspecionados.
export const supportedPriceRange: PriceRange = {
  minimum: 100,
  maximum: 500,
};

export const minimumRating = 4;

export const combinedFilters: Required<Pick<
  ProductFilters,
  'category' | 'minimumPrice' | 'maximumPrice' | 'inStockOnly'
>> = {
  category: 'Sports',
  minimumPrice: supportedPriceRange.minimum,
  maximumPrice: supportedPriceRange.maximum,
  inStockOnly: true,
};

export function createExpectedProducts(filters: ProductFilters): readonly FilterProduct[] {
  return defaultFilterProducts.filter((product) => (
    (filters.category === undefined || product.category === filters.category)
    && (filters.minimumPrice === undefined || product.price >= filters.minimumPrice)
    && (filters.maximumPrice === undefined || product.price <= filters.maximumPrice)
    && (filters.minimumRating === undefined || product.rating >= filters.minimumRating)
    && (!filters.inStockOnly || product.inStock)
  ));
}
