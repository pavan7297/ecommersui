import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { apiMessage } from './api-error';
import { Banner, BannerRequest } from './models';

@Injectable({ providedIn: 'root' })
export class BannerService {
  private readonly http = inject(HttpClient);

  private readonly _banners = signal<Banner[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly banners = this._banners.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  fetchActive(): Observable<Banner[]> {
    return this.http.get<Banner[]>(`${API_BASE_URL}/api/banners/active`);
  }

  fetchAll(): Observable<Banner[]> {
    return this.http.get<Banner[]>(`${API_BASE_URL}/api/banners`);
  }

  loadActive(): void {
    this._loading.set(true);
    this._error.set(null);
    this.fetchActive()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (banners) => this._banners.set(banners),
        error: (err) => this._error.set(apiMessage(err, "We couldn't load the banners.")),
      });
  }

  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);
    this.fetchAll()
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (banners) => this._banners.set(banners),
        error: (err) => this._error.set(apiMessage(err, "We couldn't load the banners.")),
      });
  }

  create(request: BannerRequest): Observable<Banner> {
    return this.http
      .post<Banner>(`${API_BASE_URL}/api/banners`, request)
      .pipe(tap(() => this.loadAll()));
  }

  update(id: number, request: BannerRequest): Observable<Banner> {
    return this.http
      .put<Banner>(`${API_BASE_URL}/api/banners/${id}`, request)
      .pipe(tap(() => this.loadAll()));
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_BASE_URL}/api/banners/${id}`)
      .pipe(tap(() => this.loadAll()));
  }
}
