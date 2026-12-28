import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '@/services/supabase/products';
import useCartStore from '@/store/useCartStore';

// The store reads localStorage when imported, and Node has none, so fake it before the imports.
vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
});

const makeProduct = (id: string) => ({ id, name: `Product ${id}`, price: 10 }) as Product;

const apple = makeProduct('apple');
const banana = makeProduct('banana');

const cart = () => useCartStore.getState();

describe('useCartStore', () => {
  beforeEach(() => {
    cart().clearCart();
  });

  it('adds a new product with quantity 1', () => {
    cart().addItem(apple);

    expect(cart().items).toEqual([{ product: apple, quantity: 1 }]);
  });

  it('increases the quantity when the same product is added again', () => {
    cart().addItem(apple);
    cart().addItem(apple);

    expect(cart().items).toEqual([{ product: apple, quantity: 2 }]);
  });

  it('removes the product when decreasing from quantity 1', () => {
    cart().addItem(apple);
    cart().decreaseQuantity(apple.id);

    expect(cart().items).toEqual([]);
  });

  it('sets the quantity and ignores values below 1', () => {
    cart().addItem(apple);
    cart().changeQuantity(apple.id, 5);
    cart().changeQuantity(apple.id, 0);
    cart().changeQuantity(apple.id, -3);

    expect(cart().items).toEqual([{ product: apple, quantity: 5 }]);
  });

  it('removes only the chosen product', () => {
    cart().addItem(apple);
    cart().addItem(banana);
    cart().removeItem(apple);

    expect(cart().items).toEqual([{ product: banana, quantity: 1 }]);
  });

  it('clears the cart', () => {
    cart().addItem(apple);
    cart().addItem(banana);
    cart().clearCart();

    expect(cart().items).toEqual([]);
  });
});
