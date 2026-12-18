import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, interval, of, startWith, switchMap, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';

const HEALTH_CHECK_INTERVAL_MS = 15_000;

/**
 * Tracks whether the Spring Boot backend can be reached.
 *
 * Any successful API call proves the server is up. A network failure
 * (status 0, e.g. backend stopped / CORS blocked) or a 5xx response marks it
 * as unavailable. A lightweight health probe keeps the state accurate even
 * when the user is not interacting with the app, so the ribbon clears itself
 * as soon as the backend comes back.
 */
@Injectable({ providedIn: 'root' })
export class ServerStatusService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _online = signal(true);

  readonly online = this._online.asReadonly();
  readonly offline = computed(() => !this._online());

  constructor() {
    interval(HEALTH_CHECK_INTERVAL_MS)
      .pipe(
        startWith(0),
        switchMap(() => this.probe()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  markSuccess(): void {
    this._online.set(true);
  }

  markFailure(error: unknown): void {
    if (error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500)) {
      this._online.set(false);
    }
  }

  private probe() {
    return this.http.get(`${API_BASE_URL}/api/categories`).pipe(
      tap(() => this.markSuccess()),
      catchError((error: unknown) => {
        this.markFailure(error);
        return of(null);
      }),
    );
  }
}
