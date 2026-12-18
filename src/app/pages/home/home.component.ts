import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BannerService } from '../../core/banner.service';
import { CatalogService } from '../../core/catalog.service';
import { Banner } from '../../core/models';
import { categoryEmoji, categoryImage, HERO_IMAGE, STORY_IMAGE } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { StarsComponent } from '../../shared/stars.component';

const FALLBACK_BANNERS: Banner[] = [
  {
    id: -1,
    title: 'Honest food, made the slow way.',
    subtitle:
      'Small-batch pickles, spice blends and snacks from Indian kitchens — no shortcuts, no preservatives. Just the taste of home.',
    imageUrl: HERO_IMAGE,
    linkUrl: '/shop',
    active: true,
    sortOrder: 0,
    createdById: null,
    createdByUsername: null,
    createdAt: '',
  },
];

@Component({
  selector: 'app-home',
  imports: [RouterLink, IconComponent, ProductCardComponent, StarsComponent, EmptyStateComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  readonly banners = inject(BannerService);
  readonly catalog = inject(CatalogService);
  private readonly destroyRef = inject(DestroyRef);

  readonly fallbackImage = HERO_IMAGE;
  readonly storyImage = STORY_IMAGE;
  readonly categoryEmoji = categoryEmoji;
  readonly categoryImage = categoryImage;
  readonly activeSlide = signal(0);
  readonly heroImageFailed = signal(false);

  readonly slides = computed(() =>
    this.banners.banners().length ? this.banners.banners() : FALLBACK_BANNERS,
  );
  readonly currentSlide = computed(() => {
    const slides = this.slides();
    return slides[Math.min(this.activeSlide(), slides.length - 1)];
  });
  readonly heroImage = computed(() => {
    if (this.heroImageFailed()) return HERO_IMAGE;
    return this.currentSlide().imageUrl || HERO_IMAGE;
  });

  readonly featured = computed(() => this.catalog.products().slice(0, 8));
  readonly categoryCards = computed(() =>
    this.catalog.categories().map((category) => ({
      ...category,
      emoji: categoryEmoji(category.name),
      image: categoryImage(category.name),
      count: this.catalog.products().filter((product) => product.categoryId === category.id).length,
    })),
  );
  readonly inStockCount = computed(() => this.catalog.products().filter((p) => p.inStock).length);

  readonly values = [
    {
      icon: 'flame',
      title: 'Slow-made recipes',
      copy: 'Sun-cured, hand-stirred and aged the way our grandmothers insisted.',
    },
    {
      icon: 'leaf',
      title: 'Real ingredients',
      copy: 'No artificial colours, no preservatives, no flavour shortcuts.',
    },
    {
      icon: 'chef',
      title: 'Small batches',
      copy: 'Cooked in limited runs so every jar tastes fresh and full-bodied.',
    },
    {
      icon: 'truck',
      title: 'Pan-India delivery',
      copy: 'Packed with care and shipped to your door in 3–5 working days.',
    },
  ];

  readonly testimonials = [
    {
      name: 'Ananya Rao',
      city: 'Bengaluru',
      quote:
        'The mango pickle tastes exactly like the one my ajji made. I finished half a jar with curd rice in one sitting.',
      rating: 5,
    },
    {
      name: 'Karthik Menon',
      city: 'Kochi',
      quote:
        'Finally a masala blend that is aromatic without being blindingly spicy. The packaging is beautiful too.',
      rating: 5,
    },
    {
      name: 'Meera Shah',
      city: 'Pune',
      quote:
        'Ordered a box for my parents and ended up keeping one jar for myself. Everything feels genuinely homemade.',
      rating: 4,
    },
  ];

  constructor() {
    this.banners.loadActive();
    this.catalog.loadCategories();
    this.catalog.loadProducts();

    const timer = setInterval(() => {
      if (this.slides().length > 1) this.nextSlide();
    }, 6500);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  nextSlide(): void {
    const total = this.slides().length;
    if (total < 2) return;
    this.activeSlide.update((index) => (index + 1) % total);
  }

  previousSlide(): void {
    const total = this.slides().length;
    if (total < 2) return;
    this.activeSlide.update((index) => (index - 1 + total) % total);
  }

  goToSlide(index: number): void {
    this.activeSlide.set(index);
    this.heroImageFailed.set(false);
  }

  onHeroError(): void {
    this.heroImageFailed.set(true);
  }

  retry(): void {
    this.banners.loadActive();
    this.catalog.loadCategories();
    this.catalog.loadProducts();
  }
}
