import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { Product } from '../../core/models';
import { categoryEmoji, categoryImage } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ProductCardComponent } from '../../shared/product-card.component';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

@Component({
  selector: 'app-shop',
  imports: [RouterLink, FormsModule, IconComponent, ProductCardComponent, EmptyStateComponent],
  templateUrl: './shop.component.html',
})
export class ShopComponent {
  readonly catalog = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categoryId = signal<number | null>(null);
  readonly subCategoryId = signal<number | null>(null);
  readonly categoryEmoji = categoryEmoji;
  readonly categoryImage = categoryImage;

  searchTerm = '';
  sortBy: SortOption = 'featured';

  readonly sortOptions: Array<{ value: SortOption; label: string }> = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
    { value: 'name', label: 'Name: A to Z' },
  ];

  readonly selectedCategory = computed(() =>
    this.catalog.categories().find((category) => category.id === this.categoryId()) ?? null,
  );
  readonly selectedSubCategory = computed(() =>
    this.catalog.subCategories().find((sub) => sub.id === this.subCategoryId()) ?? null,
  );
  readonly visibleProducts = computed(() => {
    const term = this.searchTerm.trim().toLowerCase();
    let products: Product[] = this.catalog.products();

    if (term) {
      products = products.filter((product) =>
        [product.name, product.description, product.categoryName, product.subCategoryName]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term),
      );
    }

    switch (this.sortBy) {
      case 'price-asc':
        return [...products].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...products].sort((a, b) => b.price - a.price);
      case 'name':
        return [...products].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return products;
    }
  });
  readonly hasFilters = computed(
    () => !!this.categoryId() || !!this.subCategoryId() || !!this.searchTerm.trim(),
  );

  constructor() {
    if (!this.catalog.categories().length) {
      this.catalog.loadCategories();
    }

    const params = this.route.snapshot.queryParamMap;
    const category = Number(params.get('category'));
    const subCategory = Number(params.get('sub'));
    if (Number.isFinite(category) && category > 0) this.categoryId.set(category);
    if (Number.isFinite(subCategory) && subCategory > 0) this.subCategoryId.set(subCategory);
    this.searchTerm = params.get('q') ?? '';

    if (this.categoryId()) {
      this.catalog.loadSubCategories(this.categoryId());
    }
    this.reload();
  }

  selectCategory(id: number | null): void {
    this.categoryId.set(id);
    this.subCategoryId.set(null);
    if (id) {
      this.catalog.loadSubCategories(id);
    } else {
      this.catalog.subCategories();
    }
    this.syncUrl();
    this.reload();
  }

  selectSubCategory(id: number | null): void {
    this.subCategoryId.set(id);
    this.syncUrl();
    this.reload();
  }

  applySearch(): void {
    this.syncUrl();
  }

  reset(): void {
    this.categoryId.set(null);
    this.subCategoryId.set(null);
    this.searchTerm = '';
    this.sortBy = 'featured';
    this.syncUrl();
    this.reload();
  }

  reload(): void {
    this.catalog.loadProducts({
      categoryId: this.categoryId(),
      subCategoryId: this.subCategoryId(),
    });
  }

  private syncUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        category: this.categoryId() || null,
        sub: this.subCategoryId() || null,
        q: this.searchTerm.trim() || null,
      },
      replaceUrl: true,
    });
  }
}
