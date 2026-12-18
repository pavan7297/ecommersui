import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiMessage } from '../../core/api-error';
import { CatalogService } from '../../core/catalog.service';
import { ToastService } from '../../core/toast.service';
import { categoryEmoji } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-admin-categories',
  imports: [ReactiveFormsModule, IconComponent, EmptyStateComponent],
  templateUrl: './admin-categories.component.html',
})
export class AdminCategoriesComponent implements OnInit {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly categoryFormOpen = signal(false);
  readonly subFormOpen = signal(false);
  readonly savingCategory = signal(false);
  readonly savingSub = signal(false);
  readonly deletingCategoryId = signal<number | null>(null);
  readonly deletingSubId = signal<number | null>(null);
  readonly categoryError = signal<string | null>(null);
  readonly subError = signal<string | null>(null);
  readonly categoryEmoji = categoryEmoji;

  readonly categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    description: [''],
  });

  readonly subForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    description: [''],
    categoryId: [0, [Validators.required, Validators.min(1)]],
  });

  readonly categoryCards = computed(() =>
    this.catalog.categories().map((category) => ({
      ...category,
      emoji: categoryEmoji(category.name),
      subCount: this.catalog.subCategories().filter((sub) => sub.categoryId === category.id).length,
      productCount: this.catalog.products().filter((product) => product.categoryId === category.id).length,
    })),
  );

  ngOnInit(): void {
    if (!this.catalog.categories().length) this.catalog.loadCategories();
    if (!this.catalog.products().length) this.catalog.loadProducts();
    this.catalog.loadSubCategories();
  }

  get categoryField() {
    return this.categoryForm.controls;
  }

  get subField() {
    return this.subForm.controls;
  }

  openCategoryForm(): void {
    this.categoryFormOpen.set(true);
    this.categoryError.set(null);
    this.categoryForm.reset({ name: '', description: '' });
  }

  openSubForm(): void {
    this.subFormOpen.set(true);
    this.subError.set(null);
    this.subForm.reset({
      name: '',
      description: '',
      categoryId: this.catalog.categories()[0]?.id ?? 0,
    });
  }

  submitCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }
    const value = this.categoryForm.getRawValue();
    this.savingCategory.set(true);
    this.categoryError.set(null);
    this.catalog
      .createCategory({ name: value.name.trim(), description: value.description.trim() || null })
      .subscribe({
        next: (category) => {
          this.savingCategory.set(false);
          this.categoryFormOpen.set(false);
          this.toast.success(`${category.name} category created.`);
        },
        error: (err) => {
          this.savingCategory.set(false);
          this.categoryError.set(apiMessage(err, 'We could not create this category.'));
        },
      });
  }

  submitSub(): void {
    if (this.subForm.invalid) {
      this.subForm.markAllAsTouched();
      return;
    }
    const value = this.subForm.getRawValue();
    this.savingSub.set(true);
    this.subError.set(null);
    this.catalog
      .createSubCategory({
        name: value.name.trim(),
        description: value.description.trim() || null,
        categoryId: Number(value.categoryId),
      })
      .subscribe({
        next: (sub) => {
          this.savingSub.set(false);
          this.subFormOpen.set(false);
          this.toast.success(`${sub.name} sub-category created.`);
        },
        error: (err) => {
          this.savingSub.set(false);
          this.subError.set(apiMessage(err, 'We could not create this sub-category.'));
        },
      });
  }

  productCountForCategory(categoryId: number): number {
    return this.catalog.products().filter((product) => product.categoryId === categoryId).length;
  }

  deleteCategory(category: { id: number; name: string }): void {
    if (!confirm(`Delete the category "${category.name}"? Its sub-categories will also be removed.`)) return;
    if (this.productCountForCategory(category.id) > 0) {
      this.toast.error('Move or remove the products in this category before deleting it.');
      return;
    }
    this.deletingCategoryId.set(category.id);
    this.catalog.deleteCategory(category.id).subscribe({
      next: () => {
        this.deletingCategoryId.set(null);
        this.toast.success(`${category.name} category deleted.`);
      },
      error: (err) => {
        this.deletingCategoryId.set(null);
        this.toast.error(apiMessage(err, 'We could not delete this category.'));
      },
    });
  }

  deleteSubCategory(sub: { id: number; name: string }): void {
    if (!confirm(`Delete the sub-category "${sub.name}"? Products in it will keep their category.`)) return;
    this.deletingSubId.set(sub.id);
    this.catalog.deleteSubCategory(sub.id).subscribe({
      next: () => {
        this.deletingSubId.set(null);
        this.toast.success(`${sub.name} sub-category deleted.`);
      },
      error: (err) => {
        this.deletingSubId.set(null);
        this.toast.error(apiMessage(err, 'We could not delete this sub-category.'));
      },
    });
  }
}
