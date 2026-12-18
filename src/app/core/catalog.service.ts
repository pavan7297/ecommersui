import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { apiMessage } from './api-error';
import {
  Category,
  CategoryRequest,
  Product,
  ProductRequest,
  SubCategory,
  SubCategoryRequest,
} from './models';

export interface ProductQuery {
  categoryId?: number | null;
  subCategoryId?: number | null;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  private readonly _categories = signal<Category[]>([]);
  private readonly _subCategories = signal<SubCategory[]>([]);
  private readonly _products = signal<Product[]>([]);

  private readonly _loadingCategories = signal(false);
  private readonly _loadingProducts = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly categories = this._categories.asReadonly();
  readonly subCategories = this._subCategories.asReadonly();
  readonly products = this._products.asReadonly();
  readonly loadingCategories = this._loadingCategories.asReadonly();
  readonly loadingProducts = this._loadingProducts.asReadonly();
  readonly error = this._error.asReadonly();
  readonly productCount = computed(() => this._products().length);

  fetchCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_BASE_URL}/api/categories`);
  }

  fetchSubCategories(categoryId?: number | null): Observable<SubCategory[]> {
    let params = new HttpParams();
    if (categoryId) params = params.set('categoryId', categoryId);
    return this.http.get<SubCategory[]>(`${API_BASE_URL}/api/subcategories`, { params });
  }

  fetchProducts(query: ProductQuery = {}): Observable<Product[]> {
    let params = new HttpParams();
    if (query.subCategoryId) {
      params = params.set('subCategoryId', query.subCategoryId);
    } else if (query.categoryId) {
      params = params.set('categoryId', query.categoryId);
    }
    return this.http.get<Product[]>(`${API_BASE_URL}/api/products`, { params });
  }

  fetchProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${API_BASE_URL}/api/products/${id}`);
  }

  loadCategories(): void {
    this._loadingCategories.set(true);
    this._error.set(null);
    this.fetchCategories()
      .pipe(finalize(() => this._loadingCategories.set(false)))
      .subscribe({
        next: (categories) => this._categories.set(categories),
        error: (err) => this._error.set(apiMessage(err, "We couldn't load the categories.")),
      });
  }

  loadSubCategories(categoryId?: number | null): void {
    this.fetchSubCategories(categoryId).subscribe({
      next: (subCategories) => this._subCategories.set(subCategories),
      error: () => this._subCategories.set([]),
    });
  }

  loadProducts(query: ProductQuery = {}): void {
    this._loadingProducts.set(true);
    this._error.set(null);
    this.fetchProducts(query)
      .pipe(finalize(() => this._loadingProducts.set(false)))
      .subscribe({
        next: (products) => this._products.set(products),
        error: (err) => this._error.set(apiMessage(err, "We couldn't load the products.")),
      });
  }

  createCategory(request: CategoryRequest): Observable<Category> {
    return this.http
      .post<Category>(`${API_BASE_URL}/api/categories`, request)
      .pipe(tap(() => this.loadCategories()));
  }

  deleteCategory(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_BASE_URL}/api/categories/${id}`)
      .pipe(
        tap(() => {
          this.loadCategories();
          this.loadSubCategories();
          this.loadProducts();
        }),
      );
  }

  createSubCategory(request: SubCategoryRequest): Observable<SubCategory> {
    return this.http
      .post<SubCategory>(`${API_BASE_URL}/api/subcategories`, request)
      .pipe(tap(() => this.loadSubCategories()));
  }

  deleteSubCategory(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_BASE_URL}/api/subcategories/${id}`)
      .pipe(
        tap(() => {
          this.loadSubCategories();
          this.loadProducts();
        }),
      );
  }

  createProduct(request: ProductRequest): Observable<Product> {
    return this.http
      .post<Product>(`${API_BASE_URL}/api/products`, request)
      .pipe(tap(() => this.loadProducts()));
  }

  updateProduct(id: number, request: ProductRequest): Observable<Product> {
    return this.http
      .put<Product>(`${API_BASE_URL}/api/products/${id}`, request)
      .pipe(tap(() => this.loadProducts()));
  }
}
