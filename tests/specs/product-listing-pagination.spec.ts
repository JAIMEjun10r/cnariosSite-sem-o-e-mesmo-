import {
  expectedCategoryCounts,
  expectedHighestRatedProducts,
  expectedMostExpensiveProducts,
  productsByPage,
  searchedProduct,
} from '../data/products';
import { test } from '../support';

test.describe('E-commerce Product Listing & Pagination', () => {
  test.beforeEach(async ({ page }) => {
    await page.productListingPage.open();
  });

  test('PLP_001 should match product counts for every category across all pages', async ({ page }) => {
    await page.productListingPage.assertCategoryCounts(expectedCategoryCounts);
  });

  test('PLP_002 should find a specific product on its expected page with correct details', async ({ page }) => {
    await page.productListingPage.assertProductIsFoundOnExpectedPage(searchedProduct);
  });

  test('PLP_003 should identify every highest-rated product in each category', async ({ page }) => {
    await page.productListingPage.assertHighestRatedProducts(expectedHighestRatedProducts);
  });

  test('PLP_004 should identify the most expensive product in each category', async ({ page }) => {
    await page.productListingPage.assertMostExpensiveProducts(expectedMostExpensiveProducts);
  });

  test('PLP_005 should update products with page number, next, and previous controls', async ({ page }) => {
    await page.productListingPage.assertPaginationControls(productsByPage);
  });

  test('PLP_006 should show complete product card details in the required format', async ({ page }) => {
    await page.productListingPage.assertAllProductCardsHaveValidFormat();
  });
});
