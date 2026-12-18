import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  SessionUser,
  SignupRequest,
  UserProfile,
} from './models';
import { clearSession, persistSession, persistUser, readToken, readUser } from './session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(readToken());
  private readonly _user = signal<SessionUser | null>(readUser());

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token() && !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');
  readonly mustChangePassword = computed(() => this._user()?.mustChangePassword === true);
  readonly displayName = computed(() => this._user()?.username ?? 'Guest');

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/api/auth/login`, request)
      .pipe(tap((response) => this.establish(response)));
  }

  signup(request: SignupRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/api/auth/signup`, request)
      .pipe(tap((response) => this.establish(response)));
  }

  me(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${API_BASE_URL}/api/auth/me`).pipe(
      tap((profile) => this.remember({ ...profile })),
    );
  }

  changePassword(request: ChangePasswordRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/api/auth/change-password`, request)
      .pipe(tap((response) => this.establish(response)));
  }

  createAdmin(request: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/api/auth/create-admin`, request);
  }

  refreshSession(): void {
    if (!this._token()) {
      this._user.set(null);
      return;
    }
    this.me().subscribe({
      error: (err) => {
        if (err instanceof HttpErrorResponse && err.status === 401) {
          this.logout(false);
        }
      },
    });
  }

  logout(navigate = true): void {
    clearSession();
    this._token.set(null);
    this._user.set(null);
    if (navigate) {
      void this.router.navigateByUrl('/');
    }
  }

  private establish(response: AuthResponse): void {
    const user: SessionUser = {
      username: response.username,
      email: response.email,
      role: response.role,
      mustChangePassword: response.mustChangePassword,
    };
    this._token.set(response.token);
    this._user.set(user);
    persistSession(response.token, user);
  }

  private remember(profile: UserProfile): void {
    const user: SessionUser = {
      id: profile.id,
      username: profile.username,
      email: profile.email,
      role: profile.role,
      mustChangePassword: profile.mustChangePassword,
    };
    this._user.set(user);
    persistUser(user);
  }
}
