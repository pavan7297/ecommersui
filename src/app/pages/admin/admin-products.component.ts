import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiMessage } from '../../core/api-error';
import { CatalogService } from '../../core/catalog.service';
import { Product } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { productImage } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-admin-products',
  imports: [FormsModule, ReactiveFormsModule, CurrencyPipe, IconComponent, EmptyStateComponent],
  templateUrl: './admin-products.component.html',
})
export class AdminProductsComponent implements OnInit {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly editingProduct = signal<Product | null>(null);
  readonly failedImages = signal<number[]>([]);
  readonly productImage = productImage;
  search = '';

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(1)]],
    imageUrl: [''],
    weight: [''],
    inStock: [true],
    inventoryCount: [0, [Validators.required, Validators.min(0)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    subCategoryId: [0],
  });

  readonly visibleProducts = computed(() => {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.catalog.products();
    return this.catalog.products().filter((product) =>
      [product.name, product.categoryName, product.subCategoryName, product.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  });

  ngOnInit(): void {
    if (!this.catalog.categories().length) this.catalog.loadCategories();
    this.catalog.loadSubCategories();
    this.catalog.loadProducts();
  }

  get field() {
    return this.form.controls;
  }

  get subCategoriesForForm() {
    const categoryId = this.form.controls.categoryId.value;
    return this.catalog.subCategories().filter((sub) => sub.categoryId === categoryId);
  }

  onCategoryChange(): void {
    this.form.controls.subCategoryId.setValue(0);
    const categoryId = this.form.controls.categoryId.value;
    this.catalog.loadSubCategories(categoryId || null);
  }

  openForm(product?: Product): void {
    this.editingProduct.set(product ?? null);
    this.showForm.set(true);
    this.error.set(null);
    this.form.reset({
      name: product?.name ?? '',
      description: product?.description ?? '',
      price: product?.price ?? 0,
      imageUrl: product?.imageUrl ?? '',
      weight: product?.weight ?? '',
      inStock: product?.inStock ?? true,
      inventoryCount: product?.inventoryCount ?? 0,
      categoryId: product?.categoryId ?? this.catalog.categories()[0]?.id ?? 0,
      subCategoryId: product?.subCategoryId ?? 0,
    });
    const categoryId = this.form.controls.categoryId.value;
    if (categoryId) this.catalog.loadSubCategories(categoryId);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingProduct.set(null);
    this.error.set(null);
  }

  image(product: Product): string {
    if (this.failedImages().includes(product.id) || !product.imageUrl || !product.imageUrl.trim()) {
      return productImage(product.name, product.id);
    }
    return product.imageUrl;
  }

  markFailed(id: number): void {
    this.failedImages.update((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please check the highlighted fields.');
      return;
    }
    const value = this.form.getRawValue();
    const request = {
      name: value.name.trim(),
      description: value.description.trim() || null,
      price: Number(value.price),
      imageUrl: value.imageUrl.trim() || null,
      weight: value.weight.trim() || null,
      inStock: value.inStock,
      inventoryCount: Math.max(0, Math.floor(Number(value.inventoryCount) || 0)),
      categoryId: Number(value.categoryId),
      subCategoryId: Number(value.subCategoryId) || null,
    };

    this.saving.set(true);
    this.error.set(null);
    const editing = this.editingProduct();
    const action = editing
      ? this.catalog.updateProduct(editing.id, request)
      : this.catalog.createProduct(request);

    action.subscribe({
      next: (product) => {
        this.saving.set(false);
        this.showForm.set(false);
        this.editingProduct.set(null);
        this.toast.success(
          editing ? `${product.name} updated.` : `${product.name} is now on the storefront.`,
        );
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(apiMessage(err, editing ? 'We could not update this product.' : 'We could not create this product.'));
      },
    });
  }
}
