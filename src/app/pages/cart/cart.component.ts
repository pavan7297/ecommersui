import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/cart.service';
import { Product } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { productImage } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, CurrencyPipe, IconComponent, EmptyStateComponent],
  templateUrl: './cart.component.html',
})
export class CartComponent {
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly failedImages = signal<number[]>([]);

  readonly progress = computed(() =>
    Math.min(100, Math.round((this.cart.subtotal() / this.cart.freeShippingThreshold) * 100)),
  );

  image(product: Product): string {
    if (this.failedImages().includes(product.id) || !product.imageUrl || !product.imageUrl.trim()) {
      return productImage(product.name, product.id);
    }
    return product.imageUrl;
  }

  markFailed(productId: number): void {
    this.failedImages.update((ids) => (ids.includes(productId) ? ids : [...ids, productId]));
  }

  remove(product: Product): void {
    this.cart.remove(product.id);
    this.toast.info(`${product.name} removed from your cart.`);
  }

  clear(): void {
    this.cart.clear();
    this.toast.info('Your cart is now empty.');
  }
}
