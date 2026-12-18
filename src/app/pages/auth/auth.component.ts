import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { AuthResponse } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { AUTH_IMAGE } from '../../core/visuals';
import { IconComponent } from '../../shared/icon.component';
import { LogoComponent } from '../../shared/logo.component';

type AuthMode = 'login' | 'signup';

@Component({
  selector: 'app-auth',
  imports: [RouterLink, ReactiveFormsModule, IconComponent, LogoComponent],
  templateUrl: './auth.component.html',
})
export class AuthComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly mode = signal<AuthMode>('login');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showLoginPassword = signal(false);
  readonly showSignupPassword = signal(false);
  readonly image = AUTH_IMAGE;

  private returnUrl: string | null = null;

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  readonly signupForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  constructor() {
    const params = this.route.snapshot.queryParamMap;
    if (params.get('mode') === 'signup') this.mode.set('signup');

    const requested = params.get('returnUrl');
    if (requested && requested.startsWith('/') && !requested.startsWith('//')) {
      this.returnUrl = requested;
    }
  }

  get loginField() {
    return this.loginForm.controls;
  }

  get signupField() {
    return this.signupForm.controls;
  }

  switchMode(mode: AuthMode): void {
    this.mode.set(mode);
    this.error.set(null);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: mode === 'signup' ? 'signup' : null, returnUrl: this.returnUrl },
      replaceUrl: true,
    });
  }

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: (response) => this.finish(response),
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiMessage(err, 'We could not sign you in. Check your details.'));
      },
    });
  }

  submitSignup(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.auth.signup(this.signupForm.getRawValue()).subscribe({
      next: (response) => this.finish(response),
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiMessage(err, 'We could not create your account.'));
      },
    });
  }

  private finish(response: AuthResponse): void {
    this.loading.set(false);
    if (response.mustChangePassword) {
      this.toast.info('Please choose a new password before continuing.');
      void this.router.navigate(['/account'], { queryParams: { tab: 'security' } });
      return;
    }
    this.toast.success(`Welcome${response.role === 'ADMIN' ? ', chef' : ''} ${response.username}!`);
    const destination = this.returnUrl || (response.role === 'ADMIN' ? '/admin' : '/account');
    void this.router.navigateByUrl(destination);
  }
}
