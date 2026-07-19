import {
  createBillingAddress,
  purchaseProducts,
  requiredBillingAddressCases,
} from '../data/product-purchasing';
import { test } from '../support';

const homeLabelDivergence = {
  type: 'requirement-divergence',
  description: "The requirement says 'Go Home'; the inspected UI exposes 'Back to Home'.",
};

test.describe('E-commerce End-to-End Product Purchasing Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.productPurchasingPage.open();
  });

  test('PP_001 should display the selected product with correct details and price in the cart', async ({ page }) => {
    await page.productPurchasingPage.addProductOpenCartAndAssert(
      purchaseProducts.wirelessHeadphones,
    );
  });

  test('PP_001A should preserve the remaining item and aggregate totals when removing one of two products', async ({ page }) => {
    await page.productPurchasingPage.addMultipleProductsRemoveOneAndAssert(
      purchaseProducts.wirelessHeadphones,
      purchaseProducts.smartphoneStand,
    );
  });

  test('PP_002 should update quantity and total when increasing and decreasing a cart item', async ({ page }) => {
    await page.productPurchasingPage.increaseAndDecreaseQuantityAndAssert(
      purchaseProducts.smartphoneStand,
    );
  });

  test('PP_003 should remove a product and update the cart count when quantity reaches zero', async ({ page }) => {
    await page.productPurchasingPage.removeProductAndAssertEmptyCart(
      purchaseProducts.laptopBackpack,
    );
  });

  test('A11Y_PP_001 should expose an empty accessible cart count after removing the last product', {
    annotation: {
      type: 'known-accessibility-issue',
      description: 'The hidden badge retains the previous value in the cart accessible name.',
    },
  }, async ({ page }) => {
    test.fail(true, 'Known application issue: the hidden badge leaves a stale accessible value.');
    await page.productPurchasingPage.removeProductAndAssertEmptyCartAccessibleState(
      purchaseProducts.laptopBackpack,
    );
  });

  test('PP_004 should keep payment progression disabled when billing address is empty', async ({ page }) => {
    await page.productPurchasingPage.proceedWithEmptyAddressAndAssertBlocked(
      purchaseProducts.bluetoothSpeaker,
    );
  });

  for (const requiredField of requiredBillingAddressCases) {
    test(`PP_004 should keep payment progression disabled when ${requiredField.description} is missing`, async ({ page }) => {
      await page.productPurchasingPage.proceedWithIncompleteAddressAndAssertBlocked(
        purchaseProducts.bluetoothSpeaker,
        createBillingAddress(),
        requiredField.field,
      );
    });
  }

  test('PP_005 should display billing details and order summary after successful payment', {
    annotation: homeLabelDivergence,
  }, async ({ page }) => {
    await page.productPurchasingPage.completeSuccessfulPaymentAndAssert(
      purchaseProducts.fitnessBand,
      createBillingAddress(),
    );
  });

  test('PP_006 should display payment failure and home option when payment is cancelled', {
    annotation: homeLabelDivergence,
  }, async ({ page }) => {
    await page.productPurchasingPage.cancelPaymentAndAssertFailure(
      purchaseProducts.wirelessHeadphones,
      createBillingAddress(),
    );
  });

  test('PP_007 should reset the flow and cart when returning home after a successful order', {
    annotation: homeLabelDivergence,
  }, async ({ page }) => {
    await page.productPurchasingPage.completeOrderReturnHomeAndAssertReset(
      purchaseProducts.fitnessBand,
      createBillingAddress(),
    );
  });
});
