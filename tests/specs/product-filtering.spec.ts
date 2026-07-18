import {
  combinedFilters,
  electronicsCategory,
  minimumRating,
  supportedPriceRange,
} from '../data/product-filtering';
import { test } from '../support';

test.describe('E-commerce Product Filtering & Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.productFilteringPage.open();
  });

  test('PF_001 should show only products from the selected category', async ({ page }) => {
    await page.productFilteringPage.filterByCategoryAndAssert(electronicsCategory);
  });

  test('PF_002 should show only products within the selected price range', async ({ page }) => {
    await page.productFilteringPage.filterByPriceRangeAndAssert(supportedPriceRange);
  });

  test('PF_003 should show only products that meet the selected minimum rating', async ({ page }) => {
    await page.productFilteringPage.filterByMinimumRatingAndAssert(minimumRating);
  });

  test('PF_004 should hide out-of-stock products when the stock filter is enabled', async ({ page }) => {
    await page.productFilteringPage.showOnlyInStockProductsAndAssert();
  });

  test('PF_005 should clear every applied filter and restore the default product list', async ({ page }) => {
    await page.productFilteringPage.applyFiltersResetAndAssert(combinedFilters);
  });

  test('PF_006 should preserve complete read-only product details after category filtering', async ({ page }) => {
    await page.productFilteringPage.filterByCategoryAndAssertProductCardFormat(electronicsCategory);
  });
});
