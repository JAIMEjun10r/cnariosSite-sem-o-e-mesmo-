import { test as base, type Page } from '@playwright/test';
import { ProductFilteringPage } from '../pages/product-filtering.page';
import { ProductListingPage } from '../pages/product-listing.page';

export interface AppPage extends Page {
  productFilteringPage: ProductFilteringPage;
  productListingPage: ProductListingPage;
}

export const test = base.extend<{ page: AppPage }>({
  page: async ({ page }, use) => {
    const appPage = page as AppPage;
    appPage.productFilteringPage = new ProductFilteringPage(page);
    appPage.productListingPage = new ProductListingPage(page);
    await use(appPage);
  },
});
