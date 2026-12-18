import { Injectable, computed, signal } from '@angular/core';
import { CartLine, Product } from './models';

const CART_KEY = 'vibhava.cart';
const FREE_SHIPPING_THRESHOLD = 499;
const SHIPPING_FEE = 49;
const MAX_QUANTITY = 99;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartLine[]>(this.readCart());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().reduce((total, line) => total + line.quantity, 0));
  readonly subtotal = computed(() =>
    this._items().reduce((total, line) => total + line.product.price * line.quantity, 0),
  );
  readonly shipping = computed(() => {
    const subtotal = this.subtotal();
    if (subtotal === 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  });
  readonly total = computed(() => this.subtotal() + this.shipping());
  readonly isEmpty = computed(() => this._items().length === 0);
  readonly freeShippingThreshold = FREE_SHIPPING_THRESHOLD;
  readonly remainingForFreeShipping = computed(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - this.subtotal()),
  );

  add(product: Product, quantity = 1): void {
    const safeQuantity = this.clamp(quantity, product.inventoryCount);
    const existing = this._items().find((line) => line.product.id === product.id);
    if (existing) {
      this.commit(
        this._items().map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: this.clamp(line.quantity + safeQuantity, line.product.inventoryCount) }
            : line,
        ),
      );
      return;
    }
    this.commit([...this._items(), { product, quantity: safeQuantity }]);
  }

  setQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(productId);
      return;
    }
    const line = this._items().find((entry) => entry.product.id === productId);
    this.commit(
      this._items().map((entry) =>
        entry.product.id === productId
          ? { ...entry, quantity: this.clamp(quantity, line?.product.inventoryCount) }
          : entry,
      ),
    );
  }

  increment(productId: number): void {
    const line = this._items().find((entry) => entry.product.id === productId);
    if (line) this.setQuantity(productId, line.quantity + 1);
  }

  decrement(productId: number): void {
    const line = this._items().find((entry) => entry.product.id === productId);
    if (line) this.setQuantity(productId, line.quantity - 1);
  }

  remove(productId: number): void {
    this.commit(this._items().filter((line) => line.product.id !== productId));
  }

  clear(): void {
    this.commit([]);
  }

  quantityFor(productId: number): number {
    return this._items().find((line) => line.product.id === productId)?.quantity ?? 0;
  }

  private clamp(quantity: number, available?: number): number {
    const limit =
      typeof available === 'number' && Number.isFinite(available) && available > 0
        ? Math.min(MAX_QUANTITY, Math.floor(available))
        : MAX_QUANTITY;
    return Math.min(limit, Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1)));
  }

  private commit(items: CartLine[]): void {
    this._items.set(items);
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* ignore storage failures */
    }
  }

  private readCart(): CartLine[] {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (line): line is CartLine =>
            !!line &&
            typeof line === 'object' &&
            typeof (line as CartLine).quantity === 'number' &&
            typeof (line as CartLine).product?.id === 'number' &&
            typeof (line as CartLine).product?.price === 'number',
        )
        .map((line) => ({
          product: line.product,
          quantity: this.clamp(line.quantity, line.product.inventoryCount),
        }));
    } catch {
      return [];
    }
  }
}
