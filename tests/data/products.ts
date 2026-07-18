export const categories = [
  'Books',
  'Sports',
  'Home',
  'Clothing',
  'Electronics',
] as const;

export type ProductCategory = (typeof categories)[number];

export interface Product {
  name: string;
  category: ProductCategory;
  price: number;
  rating: number;
  page: number;
}

export interface ExpectedProduct extends Omit<Product, 'page'> {
  page: number;
}

export type ExpectedRatedProduct = Pick<Product, 'name' | 'rating'>;

export type HighestRatedProductsByCategory = Record<
  ProductCategory,
  readonly ExpectedRatedProduct[]
>;

export type ExpectedPricedProduct = Pick<Product, 'name' | 'price'>;

export type MostExpensiveProductsByCategory = Record<
  ProductCategory,
  ExpectedPricedProduct
>;

export const products: readonly Product[] = [
  { name: 'The Pragmatic Programmer', category: 'Books', price: 29.99, rating: 5, page: 1 },
  { name: 'Wilson Pro Staff Tennis Racket', category: 'Sports', price: 249.99, rating: 5, page: 1 },
  { name: 'Samsung Smart Refrigerator', category: 'Home', price: 1799.99, rating: 5, page: 1 },
  { name: "Levi's 511 Slim Jeans", category: 'Clothing', price: 59.99, rating: 4, page: 1 },
  { name: 'KitchenAid Stand Mixer', category: 'Home', price: 349.99, rating: 5, page: 1 },
  { name: 'The 48 Laws of Power', category: 'Books', price: 23.99, rating: 4, page: 1 },
  { name: 'Sony PlayStation 5', category: 'Electronics', price: 499.99, rating: 5, page: 1 },
  { name: 'Columbia Hiking Pants', category: 'Clothing', price: 69.99, rating: 4, page: 1 },
  { name: 'Callaway Golf Set', category: 'Sports', price: 499.99, rating: 5, page: 1 },
  { name: 'Dell XPS 13 Laptop', category: 'Electronics', price: 1199.99, rating: 4, page: 1 },
  { name: 'Nike Air Force 1 Sneakers', category: 'Clothing', price: 89.99, rating: 5, page: 2 },
  { name: 'Patagonia Fleece Sweater', category: 'Clothing', price: 89.99, rating: 5, page: 2 },
  { name: 'Adidas Predator Football', category: 'Sports', price: 34.99, rating: 5, page: 2 },
  { name: 'Sapiens: A Brief History of Humankind', category: 'Books', price: 18.99, rating: 5, page: 2 },
  { name: 'Breville Barista Express', category: 'Home', price: 599.99, rating: 5, page: 2 },
  { name: 'Atomic Habits', category: 'Books', price: 15.99, rating: 5, page: 2 },
  { name: 'LG Front Load Washing Machine', category: 'Home', price: 799.99, rating: 4, page: 2 },
  { name: 'GoPro HERO11 Black', category: 'Electronics', price: 399.99, rating: 5, page: 2 },
  { name: 'Samsung Galaxy S23 Ultra', category: 'Electronics', price: 949.99, rating: 4, page: 2 },
  { name: 'Speedo Swim Goggles', category: 'Sports', price: 14.99, rating: 4, page: 2 },
  { name: 'The North Face Jacket', category: 'Clothing', price: 129.99, rating: 5, page: 3 },
  { name: 'Zero to One', category: 'Books', price: 21.99, rating: 4, page: 3 },
  { name: 'Haier 1.5 Ton Split AC', category: 'Home', price: 499.99, rating: 4, page: 3 },
  { name: 'Instant Pot Duo', category: 'Home', price: 129.99, rating: 5, page: 3 },
  { name: 'Apple Watch Series 9', category: 'Electronics', price: 499.99, rating: 4, page: 3 },
  { name: 'Microsoft Xbox Series X', category: 'Electronics', price: 499.99, rating: 4, page: 3 },
  { name: 'Everlast Boxing Gloves', category: 'Sports', price: 49.99, rating: 4, page: 3 },
  { name: 'The Subtle Art of Not Giving a F*ck', category: 'Books', price: 12.99, rating: 4, page: 3 },
  { name: 'Bose QuietComfort 45', category: 'Electronics', price: 299.99, rating: 5, page: 3 },
  { name: 'Uniqlo Ultra Light Down Jacket', category: 'Clothing', price: 59.99, rating: 4, page: 3 },
  { name: 'Spalding NBA Basketball', category: 'Sports', price: 29.99, rating: 4, page: 4 },
  { name: 'Apple MacBook Air M2', category: 'Electronics', price: 1099.99, rating: 5, page: 4 },
  { name: 'Apple iPhone 14 Pro', category: 'Electronics', price: 999.99, rating: 5, page: 4 },
  { name: 'Reebok Yoga Mat', category: 'Sports', price: 24.99, rating: 4, page: 4 },
  { name: 'H&M Cotton Shirt', category: 'Clothing', price: 24.99, rating: 3, page: 4 },
  { name: 'Puma Sports T-Shirt', category: 'Clothing', price: 29.99, rating: 3, page: 4 },
  { name: 'Under Armour Running Shoes', category: 'Clothing', price: 99.99, rating: 5, page: 4 },
  { name: 'Philips Air Fryer XXL', category: 'Home', price: 199.99, rating: 5, page: 4 },
  { name: 'Yonex Badminton Racket', category: 'Sports', price: 59.99, rating: 4, page: 4 },
  { name: 'Sony WH-1000XM5 Headphones', category: 'Electronics', price: 399.99, rating: 5, page: 4 },
  { name: 'The Lean Startup', category: 'Books', price: 19.99, rating: 4, page: 5 },
  { name: 'Adidas Originals Hoodie', category: 'Clothing', price: 74.99, rating: 4, page: 5 },
  { name: 'Clean Code', category: 'Books', price: 34.99, rating: 5, page: 5 },
  { name: 'Panasonic Microwave Oven', category: 'Home', price: 129.99, rating: 4, page: 5 },
  { name: 'Nike Mercurial Football Boots', category: 'Sports', price: 199.99, rating: 5, page: 5 },
  { name: 'Rich Dad Poor Dad', category: 'Books', price: 14.99, rating: 4, page: 5 },
  { name: 'Mizuno Running Shorts', category: 'Sports', price: 34.99, rating: 4, page: 5 },
  { name: 'Deep Work', category: 'Books', price: 16.99, rating: 4, page: 5 },
  { name: 'Nespresso Vertuo Coffee Maker', category: 'Home', price: 179.99, rating: 4, page: 5 },
  { name: 'Dyson V15 Detect Vacuum', category: 'Home', price: 699.99, rating: 5, page: 5 },
];

export const productsByPage = Object.fromEntries(
  Array.from({ length: 5 }, (_, index) => {
    const page = index + 1;
    return [page, products.filter((product) => product.page === page).map((product) => product.name)];
  }),
) as Record<number, readonly string[]>;

export const expectedCategoryCounts: Record<ProductCategory, number> = {
  Books: 10,
  Sports: 10,
  Home: 10,
  Clothing: 10,
  Electronics: 10,
};

export const expectedHighestRatedProducts: HighestRatedProductsByCategory = {
  Books: [
    { name: 'Atomic Habits', rating: 5 },
    { name: 'Clean Code', rating: 5 },
    { name: 'Sapiens: A Brief History of Humankind', rating: 5 },
    { name: 'The Pragmatic Programmer', rating: 5 },
  ],
  Sports: [
    { name: 'Adidas Predator Football', rating: 5 },
    { name: 'Callaway Golf Set', rating: 5 },
    { name: 'Nike Mercurial Football Boots', rating: 5 },
    { name: 'Wilson Pro Staff Tennis Racket', rating: 5 },
  ],
  Home: [
    { name: 'Breville Barista Express', rating: 5 },
    { name: 'Dyson V15 Detect Vacuum', rating: 5 },
    { name: 'Instant Pot Duo', rating: 5 },
    { name: 'KitchenAid Stand Mixer', rating: 5 },
    { name: 'Philips Air Fryer XXL', rating: 5 },
    { name: 'Samsung Smart Refrigerator', rating: 5 },
  ],
  Clothing: [
    { name: 'Nike Air Force 1 Sneakers', rating: 5 },
    { name: 'Patagonia Fleece Sweater', rating: 5 },
    { name: 'The North Face Jacket', rating: 5 },
    { name: 'Under Armour Running Shoes', rating: 5 },
  ],
  Electronics: [
    { name: 'Apple iPhone 14 Pro', rating: 5 },
    { name: 'Apple MacBook Air M2', rating: 5 },
    { name: 'Bose QuietComfort 45', rating: 5 },
    { name: 'GoPro HERO11 Black', rating: 5 },
    { name: 'Sony PlayStation 5', rating: 5 },
    { name: 'Sony WH-1000XM5 Headphones', rating: 5 },
  ],
};

export const expectedMostExpensiveProducts: MostExpensiveProductsByCategory = {
  Books: { name: 'Clean Code', price: 34.99 },
  Sports: { name: 'Callaway Golf Set', price: 499.99 },
  Home: { name: 'Samsung Smart Refrigerator', price: 1799.99 },
  Clothing: { name: 'The North Face Jacket', price: 129.99 },
  Electronics: { name: 'Dell XPS 13 Laptop', price: 1199.99 },
};

export const searchedProduct: ExpectedProduct = {
  name: 'Clean Code',
  category: 'Books',
  price: 34.99,
  rating: 5,
  page: 5,
};
