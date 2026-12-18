import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { Product, Review } from '../../core/models';
import { ReviewService } from '../../core/review.service';
import { ToastService } from '../../core/toast.service';
import { initials, productImage } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { StarsComponent } from '../../shared/stars.component';

type DetailTab = 'story' | 'reviews' | 'care';

@Component({
  selector: 'app-product-detail',
  imports: [
    RouterLink,
    FormsModule,
    CurrencyPipe,
    DatePipe,
    IconComponent,
    StarsComponent,
    ProductCardComponent,
    EmptyStateComponent,
  ],
  templateUrl: './product-detail.component.html',
})
export class ProductDetailComponent {
  readonly auth = inject(AuthService);
  readonly catalog = inject(CatalogService);
  private readonly cart = inject(CartService);
  private readonly reviewsService = inject(ReviewService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly product = signal<Product | null>(null);
  readonly reviews = signal<Review[]>([]);
  readonly related = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly imageFailed = signal(false);
  readonly quantity = signal(1);
  readonly activeTab = signal<DetailTab>('story');
  readonly reviewRating = signal(5);
  readonly submittingReview = signal(false);
  readonly reviewError = signal<string | null>(null);
  readonly initials = initials;

  reviewComment = '';

  readonly image = computed(() => {
    const item = this.product();
    if (!item) return productImage('Vibhava Foods');
    if (this.imageFailed() || !item.imageUrl || !item.imageUrl.trim()) {
      return productImage(item.name, item.id);
    }
    return item.imageUrl;
  });
  readonly averageRating = computed(() => {
    const list = this.reviews();
    if (!list.length) return 0;
    return list.reduce((total, review) => total + review.rating, 0) / list.length;
  });
  readonly inStock = computed(() => {
    const item = this.product();
    return !!item && item.inStock && item.inventoryCount > 0;
  });
  readonly maxQuantity = computed(() => this.product()?.inventoryCount ?? 1);

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (Number.isFinite(id) && id > 0) {
        this.load(id);
      } else {
        this.loading.set(false);
        this.error.set('That product could not be found.');
      }
    });
  }

  setQuantity(value: number): void {
    const limit = Math.max(1, this.maxQuantity());
    this.quantity.set(Math.min(limit, Math.max(1, Math.floor(value))));
  }

  addToCart(buyNow = false): void {
    const item = this.product();
    if (!item) return;
    if (!this.inStock()) {
      this.toast.error(`${item.name} is out of stock.`);
      return;
    }
    if (this.quantity() > item.inventoryCount) {
      this.toast.error(`Only ${item.inventoryCount} left. Adjust the quantity to continue.`);
      return;
    }
    this.cart.add(item, this.quantity());
    if (buyNow) {
      void this.router.navigate(['/checkout']);
      return;
    }
    this.toast.success(`${item.name} added to your cart.`);
  }

  setRating(rating: number): void {
    this.reviewRating.set(rating);
  }

  submitReview(): void {
    const item = this.product();
    if (!item) return;
    if (!this.auth.isLoggedIn()) {
      void this.router.navigate(['/auth'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.submittingReview.set(true);
    this.reviewError.set(null);
    this.reviewsService
      .add({
        productId: item.id,
        rating: this.reviewRating(),
        comment: this.reviewComment.trim() || null,
      })
      .subscribe({
        next: (review) => {
          this.reviews.update((reviews) => [review, ...reviews]);
          this.reviewComment = '';
          this.reviewRating.set(5);
          this.submittingReview.set(false);
          this.toast.success('Thank you! Your review is now live.');
          this.activeTab.set('reviews');
        },
        error: (err) => {
          this.submittingReview.set(false);
          this.reviewError.set(apiMessage(err, 'We could not save your review.'));
        },
      });
  }

  private load(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.product.set(null);
    this.reviews.set([]);
    this.related.set([]);
    this.quantity.set(1);
    this.imageFailed.set(false);

    this.catalog.fetchProduct(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.loading.set(false);
        this.loadReviews(id);
        this.loadRelated(product);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiMessage(err, 'We could not load this product.'));
      },
    });
  }

  private loadReviews(productId: number): void {
    this.reviewsService.byProduct(productId).subscribe({
      next: (reviews) => this.reviews.set(reviews),
      error: () => this.reviews.set([]),
    });
  }

  private loadRelated(product: Product): void {
    this.catalog.fetchProducts({ categoryId: product.categoryId }).subscribe({
      next: (products) =>
        this.related.set(
          products.filter((entry) => entry.id !== product.id && entry.inStock).slice(0, 4),
        ),
      error: () => this.related.set([]),
    });
  }
}
