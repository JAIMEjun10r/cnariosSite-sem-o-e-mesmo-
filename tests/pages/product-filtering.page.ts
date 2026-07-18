import { expect, type Locator, type Page } from '@playwright/test';
import {
  createExpectedProducts,
  defaultFilterProducts,
  type FilterCategory,
  type FilterProduct,
  type PriceRange,
  type ProductFilters,
} from '../data/product-filtering';

const DEFAULT_PRICE_RANGE: PriceRange = { minimum: 0, maximum: 1000 };
const PRODUCT_DETAILS_PATTERN = /^(Electronics|Sports|Clothing) • ₹\d+ • ⭐ [1-5]$/;

export class ProductFilteringPage {
  private readonly categoryFilter: Locator;
  private readonly minimumPriceSlider: Locator;
  private readonly maximumPriceSlider: Locator;
  private readonly inStockOnlyFilter: Locator;
  private readonly resetFiltersButton: Locator;
  private readonly productCards: Locator;

  constructor(private readonly page: Page) {
    this.categoryFilter = page.getByRole('combobox', { name: 'Category' });
    this.minimumPriceSlider = page.getByRole('slider').first();
    this.maximumPriceSlider = page.getByRole('slider').nth(1);
    this.inStockOnlyFilter = page.getByRole('checkbox', { name: 'In Stock Only' });
    this.resetFiltersButton = page.getByRole('button', { name: 'Reset Filters' });
    // Os cards não possuem papel acessível. O texto semântico e estruturado dos
    // detalhes, validado na inspeção, é a âncora estável para o contêiner pai.
    this.productCards = page.getByText(PRODUCT_DETAILS_PATTERN).locator('..');
  }

  async open(): Promise<void> {
    await this.page.goto('/challenges/product-filtering#challenge');
    await expect(this.page.getByRole('heading', {
      name: 'E-commerce Product Filtering & Search',
      level: 1,
    })).toBeVisible();
    await this.assertFilters(DEFAULT_PRICE_RANGE, 'All', false);
    await this.assertProducts(defaultFilterProducts);
  }

  async filterByCategoryAndAssert(category: FilterCategory): Promise<void> {
    await this.selectCategory(category);
    await this.assertProductsMatch({ category });
  }

  async filterByPriceRangeAndAssert(priceRange: PriceRange): Promise<void> {
    await this.setPriceRange(priceRange);
    await this.assertProductsMatch({
      minimumPrice: priceRange.minimum,
      maximumPrice: priceRange.maximum,
    });
  }

  async filterByMinimumRatingAndAssert(minimumRating: number): Promise<void> {
    const ratingFilter = this.page.getByRole('radio', { name: `${minimumRating} Stars` });

    // O input acessível é coberto pelo label visual do MUI. A seleção por teclado
    // exercita o mesmo controle real sem forçar um clique em elemento encoberto.
    await ratingFilter.focus();
    await this.page.keyboard.press('Space');
    await expect(ratingFilter).toBeChecked();
    await this.assertProductsMatch({ minimumRating });
  }

  async showOnlyInStockProductsAndAssert(): Promise<void> {
    await this.inStockOnlyFilter.check();
    await expect(this.inStockOnlyFilter).toBeChecked();
    await this.assertProductsMatch({ inStockOnly: true });
  }

  async applyFiltersResetAndAssert(filters: ProductFilters): Promise<void> {
    if (filters.category !== undefined) {
      await this.selectCategory(filters.category);
    }

    if (filters.minimumPrice !== undefined && filters.maximumPrice !== undefined) {
      await this.setPriceRange({
        minimum: filters.minimumPrice,
        maximum: filters.maximumPrice,
      });
    }

    if (filters.inStockOnly) {
      await this.inStockOnlyFilter.check();
    }

    await this.assertProductsMatch(filters);
    await this.resetFiltersButton.click();
    await this.assertFilters(DEFAULT_PRICE_RANGE, 'All', false);
    await expect(this.page.getByRole('radio', { name: 'Empty' })).toBeChecked();
    await this.assertProducts(defaultFilterProducts);
  }

  async filterByCategoryAndAssertProductCardFormat(category: FilterCategory): Promise<void> {
    await this.selectCategory(category);
    const products = await this.readVisibleProducts();

    expect(products.length).toBeGreaterThan(0);
    await expect(this.productCards).toHaveCount(products.length);

    for (let index = 0; index < products.length; index += 1) {
      const card = this.productCards.nth(index);
      const paragraphs = card.locator('p');

      await expect(paragraphs).toHaveCount(2);
      await expect(paragraphs.nth(0)).toHaveText(/\S+/);
      await expect(paragraphs.nth(1)).toHaveText(PRODUCT_DETAILS_PATTERN);
      await expect(card.getByText(/^(In Stock|Out of Stock)$/)).toBeVisible();
      await expect(card.getByRole('radio')).toHaveCount(0);
      await expect(card.locator('input')).toHaveCount(0);
    }
  }

  private async selectCategory(category: FilterCategory): Promise<void> {
    await this.categoryFilter.click();
    await this.page.getByRole('option', { name: category, exact: true }).click();
    await expect(this.categoryFilter).toHaveText(category);
  }

  private async setPriceRange(priceRange: PriceRange): Promise<void> {
    await this.minimumPriceSlider.fill(String(priceRange.minimum));
    await this.maximumPriceSlider.fill(String(priceRange.maximum));
    await expect(this.minimumPriceSlider).toHaveAttribute('aria-valuenow', String(priceRange.minimum));
    await expect(this.maximumPriceSlider).toHaveAttribute('aria-valuenow', String(priceRange.maximum));
  }

  private async assertFilters(
    priceRange: PriceRange,
    category: FilterCategory | 'All',
    inStockOnly: boolean,
  ): Promise<void> {
    await expect(this.categoryFilter).toHaveText(category);
    await expect(this.minimumPriceSlider).toHaveAttribute('aria-valuenow', String(priceRange.minimum));
    await expect(this.maximumPriceSlider).toHaveAttribute('aria-valuenow', String(priceRange.maximum));
    await expect(this.inStockOnlyFilter).toBeChecked({ checked: inStockOnly });
  }

  private async assertProductsMatch(filters: ProductFilters): Promise<void> {
    const products = await this.readVisibleProducts();
    const expectedProducts = createExpectedProducts(filters);

    expect(products.length).toBeGreaterThan(0);
    expect(products.every((product) => (
      (filters.category === undefined || product.category === filters.category)
      && (filters.minimumPrice === undefined || product.price >= filters.minimumPrice)
      && (filters.maximumPrice === undefined || product.price <= filters.maximumPrice)
      && (filters.minimumRating === undefined || product.rating >= filters.minimumRating)
      && (!filters.inStockOnly || product.inStock)
    ))).toBe(true);
    expect(products).toEqual(expectedProducts);
  }

  private async assertProducts(expectedProducts: readonly FilterProduct[]): Promise<void> {
    await expect(this.productCards).toHaveCount(expectedProducts.length);
    expect(await this.readVisibleProducts()).toEqual(expectedProducts);
  }

  private async readVisibleProducts(): Promise<FilterProduct[]> {
    const products: FilterProduct[] = [];
    const productCount = await this.productCards.count();

    for (let index = 0; index < productCount; index += 1) {
      const card = this.productCards.nth(index);
      const name = (await card.locator('p').first().innerText()).trim();
      const details = (await card.getByText(PRODUCT_DETAILS_PATTERN).innerText()).trim();
      const availability = (await card.getByText(/^(In Stock|Out of Stock)$/).innerText()).trim();
      const match = details.match(/^(Electronics|Sports|Clothing) • ₹(\d+) • ⭐ ([1-5])$/);

      expect(match, `Unexpected product details format for "${name}"`).not.toBeNull();
      if (match === null) {
        continue;
      }

      products.push({
        name,
        category: match[1] as FilterCategory,
        price: Number(match[2]),
        rating: Number(match[3]),
        inStock: availability === 'In Stock',
      });
    }

    return products;
  }
}
