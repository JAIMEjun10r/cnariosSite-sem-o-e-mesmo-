import { test as base, type Page } from '@playwright/test';
import { ProductListingPage } from '../pages/product-listing.page';

export interface AppPage extends Page {
  productListingPage: ProductListingPage;
}

export const test = base.extend<{ page: AppPage }>({
  page: async ({ page }, use) => {
    const appPage = page as AppPage;
    appPage.productListingPage = new ProductListingPage(page);
    await use(appPage);
  },
});
