import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { Product } from '../core/models';
import { ToastService } from '../core/toast.service';
import { productImage } from '../core/visuals';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CurrencyPipe, IconComponent],
  template: `
    <article
      class="group relative flex h-full flex-col overflow-hidden rounded-[1.7rem] border border-brand-900/8 bg-white shadow-[0_18px_50px_-40px_rgba(20,52,43,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-36px_rgba(20,52,43,0.45)]"
    >
      <a
        [routerLink]="['/product', product().id]"
        class="relative block aspect-[4/3] overflow-hidden bg-brand-100"
        [attr.aria-label]="'View ' + product().name"
      >
        <img
          [src]="image()"
          [alt]="product().name"
          loading="lazy"
          class="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          (error)="imageFailed.set(true)"
        />
        <span
          class="absolute inset-0 bg-gradient-to-t from-brand-950/30 via-transparent to-transparent"
        ></span>
        <span
          class="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-900 backdrop-blur"
        >
          {{ product().categoryName }}
        </span>
        @if (!product().inStock || product().inventoryCount <= 0) {
          <span
            class="absolute right-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white"
          >
            Sold out
          </span>
        }
        @if (product().weight) {
          <span
            class="absolute bottom-3 left-3 rounded-full bg-brand-950/70 px-2.5 py-1 text-[10px] font-semibold text-cream-50 backdrop-blur"
          >
            {{ product().weight }}
          </span>
        }
      </a>

      <div class="flex flex-1 flex-col p-5">
        <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-saffron-600">
          {{ product().subCategoryName || product().categoryName }}
        </p>
        <h3 class="mt-1.5 font-display text-[1.15rem] font-semibold leading-snug text-brand-950">
          <a [routerLink]="['/product', product().id]" class="transition hover:text-brand-700">
            {{ product().name }}
          </a>
        </h3>
        <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink/55">
          {{ product().description || 'Made in small batches with ingredients you can pronounce.' }}
        </p>

        <div class="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <span class="font-display text-xl font-semibold text-brand-950">
              {{ product().price | currency: 'INR' : 'symbol' : '1.0-0' }}
            </span>
            @if (product().weight) {
              <span class="ml-1 text-[10px] text-ink/45">/ {{ product().weight }}</span>
            }
          </div>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full bg-brand-900 text-cream-50 transition hover:scale-105 hover:bg-saffron-500 disabled:cursor-not-allowed disabled:bg-ink/15 disabled:hover:scale-100"
            (click)="addToCart()"
            [disabled]="!product().inStock || product().inventoryCount <= 0"
            [attr.aria-label]="'Add ' + product().name + ' to cart'"
          >
            <app-icon name="plus" [size]="18" />
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly imageFailed = signal(false);

  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly image = computed(() => {
    const item = this.product();
    if (this.imageFailed() || !item.imageUrl || !item.imageUrl.trim()) {
      return productImage(item.name, item.id);
    }
    return item.imageUrl;
  });

  addToCart(): void {
    const item = this.product();
    if (!item.inStock || item.inventoryCount <= 0) return;
    this.cart.add(item);
    this.toast.success(`${item.name} added to your cart.`);
  }
}
