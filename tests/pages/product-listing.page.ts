import { expect, type Locator, type Page } from '@playwright/test';
import {
  categories,
  type ExpectedProduct,
  type HighestRatedProductsByCategory,
  type MostExpensiveProductsByCategory,
  type Product,
  type ProductCategory,
} from '../data/products';

const TOTAL_PAGES = 5;
const PRODUCTS_PER_PAGE = 10;

export class ProductListingPage {
  private readonly productCards: Locator;
  private readonly nextButton: Locator;
  private readonly previousButton: Locator;

  constructor(private readonly page: Page) {
    // O card não possui papel acessível. A imagem semântica de avaliação, validada
    // na inspeção, é a âncora estável; seu pai imediato contém os dados do produto.
    this.productCards = page.getByRole('img', { name: /^\d+ Stars$/ }).locator('..');
    this.nextButton = page.getByRole('button', { name: 'Next', exact: true });
    this.previousButton = page.getByRole('button', { name: 'Prev', exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/challenges/product-listing-pagination#challenge');
    await expect(
      this.page.getByRole('heading', { name: 'Explore Our Products', level: 1 }),
    ).toBeVisible();
    await this.assertCurrentPage(1);
  }

  async assertCategoryCounts(expectedCounts: Record<ProductCategory, number>): Promise<void> {
    const products = await this.collectProductsFromAllPages();
    const actualCounts = Object.fromEntries(
      categories.map((category) => [
        category,
        products.filter((product) => product.category === category).length,
      ]),
    );

    expect(actualCounts).toEqual(expectedCounts);

    for (const category of categories) {
      const categorySummary = this.page.getByText(category, { exact: true }).locator('..');
      await expect(categorySummary.getByText(String(expectedCounts[category]), { exact: true })).toBeVisible();
    }
  }

  async assertProductIsFoundOnExpectedPage(expectedProduct: ExpectedProduct): Promise<void> {
    let foundPage: number | undefined;

    for (let pageNumber = 1; pageNumber <= TOTAL_PAGES; pageNumber += 1) {
      await this.goToPage(pageNumber);
      const productHeading = this.page.getByRole('heading', {
        name: expectedProduct.name,
        level: 6,
        exact: true,
      });

      if (await productHeading.count()) {
        foundPage = pageNumber;
        const card = productHeading.locator('..');
        await expect(card.getByText(`Category: ${expectedProduct.category}`, { exact: true })).toBeVisible();
        await expect(card.getByRole('heading', {
          name: `$${expectedProduct.price.toFixed(2)}`,
          level: 6,
          exact: true,
        })).toBeVisible();
        await expect(card.getByRole('img', { name: `${expectedProduct.rating} Stars` })).toBeVisible();
        break;
      }
    }

    expect(foundPage).toBe(expectedProduct.page);
    await this.assertCurrentPage(expectedProduct.page);
  }

  async assertHighestRatedProducts(
    expectedProducts: HighestRatedProductsByCategory,
  ): Promise<void> {
    const products = await this.collectProductsFromAllPages();
    const actualProducts = Object.fromEntries(categories.map((category) => {
      const categoryProducts = products.filter((product) => product.category === category);
      const maximumRating = Math.max(...categoryProducts.map((product) => product.rating));
      const highestRatedProducts = categoryProducts
        .filter((product) => product.rating === maximumRating)
        .map(({ name, rating }) => ({ name, rating }))
        .sort((first, second) => first.name.localeCompare(second.name));

      return [category, highestRatedProducts];
    }));
    const normalizedExpectedProducts = Object.fromEntries(
      categories.map((category) => [
        category,
        [...expectedProducts[category]].sort((first, second) => first.name.localeCompare(second.name)),
      ]),
    );

    expect(actualProducts).toEqual(normalizedExpectedProducts);
  }

  async assertMostExpensiveProducts(
    expectedProducts: MostExpensiveProductsByCategory,
  ): Promise<void> {
    const products = await this.collectProductsFromAllPages();
    const actualProducts = Object.fromEntries(categories.map((category) => {
      const categoryProducts = products.filter((product) => product.category === category);
      const mostExpensive = categoryProducts.reduce((current, product) => (
        product.price > current.price ? product : current
      ));

      return [category, {
        name: mostExpensive.name,
        price: mostExpensive.price,
      }];
    }));

    expect(actualProducts).toEqual(expectedProducts);
  }

  async assertPaginationControls(productsByPage: Record<number, readonly string[]>): Promise<void> {
    await this.goToPage(3);
    await this.assertVisibleProductNames(productsByPage[3]);

    await this.nextButton.click();
    await this.assertCurrentPage(4);
    await this.assertVisibleProductNames(productsByPage[4]);

    await this.previousButton.click();
    await this.assertCurrentPage(3);
    await this.assertVisibleProductNames(productsByPage[3]);

    await this.goToPage(1);
    await this.assertVisibleProductNames(productsByPage[1]);
    await expect(this.previousButton).toBeDisabled();
    await expect(this.nextButton).toBeEnabled();

    await this.goToPage(TOTAL_PAGES);
    await this.assertVisibleProductNames(productsByPage[TOTAL_PAGES]);
    await expect(this.previousButton).toBeEnabled();
    await expect(this.nextButton).toBeDisabled();
  }

  async assertAllProductCardsHaveValidFormat(): Promise<void> {
    for (let pageNumber = 1; pageNumber <= TOTAL_PAGES; pageNumber += 1) {
      await this.goToPage(pageNumber);
      await expect(this.productCards).toHaveCount(PRODUCTS_PER_PAGE);

      for (let cardIndex = 0; cardIndex < PRODUCTS_PER_PAGE; cardIndex += 1) {
        const card = this.productCards.nth(cardIndex);
        const headings = card.getByRole('heading', { level: 6 });
        const rating = card.getByRole('img', { name: /^[1-5] Stars$/ });

        await expect(headings).toHaveCount(2);
        await expect(headings.nth(0)).toHaveText(/\S+/);
        await expect(headings.nth(1)).toHaveText(/^\$\d+\.\d{2}$/);
        await expect(card.getByText(/^Category: (Books|Sports|Home|Clothing|Electronics)$/)).toBeVisible();
        await expect(rating).toBeVisible();
        await expect(rating.locator('input')).toHaveCount(0);
        await expect(card.getByRole('button')).toHaveCount(0);
      }
    }
  }

  private async collectProductsFromAllPages(): Promise<Product[]> {
    const products: Product[] = [];

    for (let pageNumber = 1; pageNumber <= TOTAL_PAGES; pageNumber += 1) {
      await this.goToPage(pageNumber);
      await expect(this.productCards).toHaveCount(PRODUCTS_PER_PAGE);

      for (let cardIndex = 0; cardIndex < PRODUCTS_PER_PAGE; cardIndex += 1) {
        products.push(await this.readProductCard(this.productCards.nth(cardIndex), pageNumber));
      }
    }

    return products;
  }

  private async readProductCard(card: Locator, pageNumber: number): Promise<Product> {
    const headings = card.getByRole('heading', { level: 6 });
    const name = (await headings.nth(0).innerText()).trim();
    const priceText = (await headings.nth(1).innerText()).trim();
    const categoryText = (await card.getByText(/^Category:/).innerText()).trim();
    const ratingText = await card.getByRole('img', { name: /^\d+ Stars$/ }).getAttribute('aria-label');

    return {
      name,
      category: categoryText.replace('Category: ', '') as ProductCategory,
      price: Number(priceText.replace('$', '')),
      rating: Number(ratingText?.replace(' Stars', '')),
      page: pageNumber,
    };
  }

  private async goToPage(pageNumber: number): Promise<void> {
    const pageButton = this.page.getByRole('button', {
      name: new RegExp(`^(Go to )?page ${pageNumber}$`, 'i'),
    });

    await pageButton.click();
    await this.assertCurrentPage(pageNumber);
  }

  private async assertCurrentPage(pageNumber: number): Promise<void> {
    await expect(this.page.getByRole('button', {
      name: `page ${pageNumber}`,
      exact: true,
    })).toHaveAttribute('aria-current', 'page');
  }

  private async assertVisibleProductNames(expectedNames: readonly string[]): Promise<void> {
    await expect(this.productCards).toHaveCount(expectedNames.length);
    const actualNames = await this.productCards
      .getByRole('heading', { level: 6 })
      .filter({ hasNotText: /^\$/ })
      .allTextContents();

    expect(actualNames).toEqual(expectedNames);
  }
}
