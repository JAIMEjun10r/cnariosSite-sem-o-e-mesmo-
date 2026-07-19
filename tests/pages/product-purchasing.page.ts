import { expect, type Locator, type Page } from '@playwright/test';
import type {
  BillingAddress,
  BillingAddressField,
  PurchaseProduct,
} from '../data/product-purchasing';

export class ProductPurchasingPage {
  private readonly shopBanner: Locator;
  private readonly cartButton: Locator;
  private readonly proceedToAddressButton: Locator;
  private readonly proceedToPaymentButton: Locator;

  constructor(private readonly page: Page) {
    this.shopBanner = page.getByRole('banner');
    // O ícone do carrinho não possui nome acessível quando está vazio. O banner
    // inspecionado contém somente esse botão, que passa a ter o total como nome.
    this.cartButton = this.shopBanner.getByRole('button');
    this.proceedToAddressButton = page.getByRole('button', { name: 'Proceed to Address' });
    this.proceedToPaymentButton = page.getByRole('button', { name: 'Proceed to Payment' });
  }

  async open(): Promise<void> {
    await this.page.goto('/challenges/product-purchasing#challenge');
    await this.assertProductListingIsVisible();
    await this.assertCartCount(0);
  }

  async addProductOpenCartAndAssert(product: PurchaseProduct): Promise<void> {
    await this.addProduct(product);
    await this.openCart();
    await this.assertCartItem(product, 1);
    await this.assertCartTotal(product.price);
  }

  async addMultipleProductsRemoveOneAndAssert(
    productToRemove: PurchaseProduct,
    productToKeep: PurchaseProduct,
  ): Promise<void> {
    await this.addProduct(productToRemove, 1);
    await this.addProduct(productToKeep, 2);
    await this.openCart();

    await this.assertCartItem(productToRemove, 1);
    await this.assertCartItem(productToKeep, 1);
    await this.assertCartTotal(productToRemove.price + productToKeep.price);
    await this.assertCartCount(2);

    await this.decreaseProductQuantity(productToRemove);

    await expect(this.cartItemLabel(productToRemove)).toHaveCount(0);
    await this.assertCartItem(productToKeep, 1);
    await this.assertCartTotal(productToKeep.price);
    await this.assertCartCount(1);
  }

  async increaseAndDecreaseQuantityAndAssert(product: PurchaseProduct): Promise<void> {
    await this.addProduct(product);
    await this.openCart();
    const item = this.cartItem(product);

    // Os botões de quantidade não têm nomes acessíveis. No grupo inspecionado,
    // o primeiro controle é diminuir e o último é aumentar.
    await item.getByRole('button').last().click();
    await this.assertCartItem(product, 2);
    await this.assertCartTotal(product.price * 2);
    await this.assertCartCount(1);

    await item.getByRole('button').first().click();
    await this.assertCartItem(product, 1);
    await this.assertCartTotal(product.price);
    await this.assertCartCount(1);
  }

  async removeProductAndAssertEmptyCart(product: PurchaseProduct): Promise<void> {
    await this.addProduct(product);
    await this.openCart();
    await this.decreaseProductQuantity(product);

    await expect(this.cartItemLabel(product)).toHaveCount(0);
    await this.assertCartTotal(0);
    await expect(this.proceedToAddressButton).toBeDisabled();
    await this.assertCartCount(0);
  }

  async removeProductAndAssertEmptyCartAccessibleState(product: PurchaseProduct): Promise<void> {
    await this.addProduct(product);
    await this.openCart();
    await this.decreaseProductQuantity(product);

    // O badge fica visualmente oculto, mas o valor anterior ainda compõe o nome
    // acessível do botão. Esta assertion pertence ao teste de a11y conhecido.
    await expect(this.cartButton).toHaveAccessibleName('');
  }

  async proceedWithEmptyAddressAndAssertBlocked(product: PurchaseProduct): Promise<void> {
    await this.goToBillingAddress(product);

    await expect(this.page.getByRole('textbox', { name: 'First Name' })).toBeEmpty();
    await expect(this.page.getByRole('textbox', { name: 'Last Name' })).toBeEmpty();
    await expect(this.page.getByRole('textbox', { name: 'Address' })).toBeEmpty();
    await expect(this.proceedToPaymentButton).toBeDisabled();
  }

  async proceedWithIncompleteAddressAndAssertBlocked(
    product: PurchaseProduct,
    billingAddress: BillingAddress,
    missingField: BillingAddressField,
  ): Promise<void> {
    await this.goToBillingAddress(product);

    const fields: BillingAddressField[] = ['firstName', 'lastName', 'address'];
    for (const field of fields) {
      const input = this.billingAddressInput(field);
      if (field === missingField) {
        await expect(input).toBeEmpty();
      } else {
        await input.fill(billingAddress[field]);
        await expect(input).toHaveValue(billingAddress[field]);
      }
    }

    await expect(this.proceedToPaymentButton).toBeDisabled();
  }

  async completeSuccessfulPaymentAndAssert(
    product: PurchaseProduct,
    billingAddress: BillingAddress,
  ): Promise<void> {
    await this.proceedToPayment(product, billingAddress);
    await this.page.getByRole('button', { name: 'Pay Now' }).click();

    await expect(this.page.getByRole('heading', {
      name: '🎉 Order Placed Successfully!',
      level: 5,
    })).toBeVisible();
    await expect(this.page.getByText(
      `${billingAddress.firstName} ${billingAddress.lastName}`,
      { exact: true },
    )).toBeVisible();
    await expect(this.page.getByText(billingAddress.address, { exact: true })).toBeVisible();
    await expect(this.page.getByText(
      `${product.name} x 1 = ${this.currency(product.price)}`,
      { exact: true },
    )).toBeVisible();
    await expect(this.page.getByRole('heading', {
      name: `Total Paid: ${this.currency(product.price)}`,
      level: 6,
    })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Back to Home' })).toBeVisible();
  }

  async cancelPaymentAndAssertFailure(
    product: PurchaseProduct,
    billingAddress: BillingAddress,
  ): Promise<void> {
    await this.proceedToPayment(product, billingAddress);
    await this.page.getByRole('button', { name: 'Cancel' }).click();

    await expect(this.page.getByRole('heading', {
      name: '❌ Payment Failed!',
      level: 6,
    })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Back to Home' })).toBeVisible();
  }

  async completeOrderReturnHomeAndAssertReset(
    product: PurchaseProduct,
    billingAddress: BillingAddress,
  ): Promise<void> {
    await this.completeSuccessfulPaymentAndAssert(product, billingAddress);
    await this.page.getByRole('button', { name: 'Back to Home' }).click();

    await this.assertProductListingIsVisible();
    await this.assertCartCount(0);
    await expect(this.productCard(product).getByRole('button', { name: 'Add to Cart' })).toBeVisible();
  }

  private async addProduct(product: PurchaseProduct, expectedCartCount = 1): Promise<void> {
    await this.productCard(product).getByRole('button', { name: 'Add to Cart' }).click();
    await this.assertCartCount(expectedCartCount);
  }

  private async openCart(): Promise<void> {
    await this.cartButton.click();
    await expect(this.proceedToAddressButton).toBeVisible();
  }

  private async proceedToPayment(
    product: PurchaseProduct,
    billingAddress: BillingAddress,
  ): Promise<void> {
    await this.goToBillingAddress(product);
    await this.page.getByRole('textbox', { name: 'First Name' }).fill(billingAddress.firstName);
    await this.page.getByRole('textbox', { name: 'Last Name' }).fill(billingAddress.lastName);
    await this.page.getByRole('textbox', { name: 'Address' }).fill(billingAddress.address);
    await expect(this.proceedToPaymentButton).toBeEnabled();
    await this.proceedToPaymentButton.click();
    await expect(this.page.getByRole('heading', {
      name: `Amount to Pay: ${this.currency(product.price)}`,
      level: 6,
    })).toBeVisible();
  }

  private async goToBillingAddress(product: PurchaseProduct): Promise<void> {
    await this.addProduct(product);
    await this.openCart();
    await this.proceedToAddressButton.click();
    await expect(this.proceedToPaymentButton).toBeVisible();
  }

  private billingAddressInput(field: BillingAddressField): Locator {
    const accessibleNames: Record<BillingAddressField, string> = {
      firstName: 'First Name',
      lastName: 'Last Name',
      address: 'Address',
    };

    return this.page.getByRole('textbox', { name: accessibleNames[field] });
  }

  private async decreaseProductQuantity(product: PurchaseProduct): Promise<void> {
    // A UI inspecionada não fornece nome acessível, aria-label, title nem texto
    // aos controles. O primeiro botão do item é o fallback real para diminuir.
    await this.cartItem(product).getByRole('button').first().click();
  }

  private productCard(product: PurchaseProduct): Locator {
    return this.page.getByRole('heading', {
      name: product.name,
      level: 6,
      exact: true,
    }).locator('..');
  }

  private cartItemLabel(product: PurchaseProduct): Locator {
    return this.page.getByText(
      `${product.name} (${this.currency(product.price)})`,
      { exact: true },
    );
  }

  private cartItem(product: PurchaseProduct): Locator {
    return this.cartItemLabel(product).locator('..');
  }

  private async assertCartItem(product: PurchaseProduct, quantity: number): Promise<void> {
    const item = this.cartItem(product);

    await expect(this.cartItemLabel(product)).toBeVisible();
    await expect(item.getByText(String(quantity), { exact: true })).toBeVisible();
    await expect(item.getByText(this.currency(product.price * quantity), { exact: true })).toBeVisible();
  }

  private async assertCartTotal(total: number): Promise<void> {
    await expect(this.page.getByRole('heading', {
      name: `Total: ${this.currency(total)}`,
      level: 6,
    })).toBeVisible();
  }

  private async assertCartCount(count: number): Promise<void> {
    const renderedBadgeValue = this.cartButton.getByText(/^\d+$/, { exact: true });

    if (count === 0) {
      await expect(renderedBadgeValue).toBeHidden();
      return;
    }

    await expect(this.cartButton.getByText(String(count), { exact: true })).toBeVisible();
  }

  private async assertProductListingIsVisible(): Promise<void> {
    await expect(this.page.getByRole('heading', {
      name: 'My Shop',
      level: 6,
      exact: true,
    })).toBeVisible();
    await expect(this.page.getByRole('heading', {
      name: 'Wireless Headphones',
      level: 6,
      exact: true,
    })).toBeVisible();
  }

  private currency(value: number): string {
    return `$${value}`;
  }
}
