import { randomUUID } from 'node:crypto';

export interface PurchaseProduct {
  name: string;
  price: number;
}

export interface BillingAddress {
  firstName: string;
  lastName: string;
  address: string;
}

export type BillingAddressField = keyof BillingAddress;

export interface RequiredBillingAddressCase {
  field: BillingAddressField;
  description: string;
}

export const purchaseProducts = {
  wirelessHeadphones: { name: 'Wireless Headphones', price: 120 },
  smartphoneStand: { name: 'Smartphone Stand', price: 45 },
  bluetoothSpeaker: { name: 'Bluetooth Speaker', price: 80 },
  laptopBackpack: { name: 'Laptop Backpack', price: 100 },
  fitnessBand: { name: 'Fitness Band', price: 60 },
} as const satisfies Record<string, PurchaseProduct>;

export const requiredBillingAddressCases = [
  { field: 'firstName', description: 'first name' },
  { field: 'lastName', description: 'last name' },
  { field: 'address', description: 'address' },
] as const satisfies readonly RequiredBillingAddressCase[];

export function createBillingAddress(): BillingAddress {
  const uniqueSuffix = randomUUID().slice(0, 8);

  return {
    firstName: `Quality${uniqueSuffix}`,
    lastName: 'Engineer',
    address: `Rua do Teste ${uniqueSuffix}, 123`,
  };
}
