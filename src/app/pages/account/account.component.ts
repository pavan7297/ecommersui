import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { Order, OrderStatus } from '../../core/models';
import { FULFILMENT_STEPS, FULL_STEPS, statusLabel } from '../../core/order-status';
import { OrderService } from '../../core/order.service';
import { ToastService } from '../../core/toast.service';
import { greeting, initials } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

type AccountTab = 'profile' | 'orders' | 'security';

@Component({
  selector: 'app-account',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    IconComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './account.component.html',
})
export class AccountComponent {
  readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrderService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly tab = signal<AccountTab>('profile');
  readonly orders = signal<Order[]>([]);
  readonly loadingOrders = signal(false);
  readonly ordersError = signal<string | null>(null);
  readonly savingPassword = signal(false);
  readonly passwordError = signal<string | null>(null);
  readonly passwordDone = signal(false);

  readonly initials = initials;
  readonly greeting = greeting;
  readonly steps = FULL_STEPS;
  readonly statusLabel = statusLabel;

  readonly stats = computed(() => {
    const list = this.orders();
    return {
      total: list.length,
      active: list.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status)).length,
      delivered: list.filter((order) => order.status === 'DELIVERED').length,
    };
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
    confirmPassword: ['', [Validators.required]],
  });

  constructor() {
    const requested = this.route.snapshot.queryParamMap.get('tab');
    if (requested === 'orders' || requested === 'security' || requested === 'profile') {
      this.tab.set(requested);
    }
    this.loadOrders();
  }

  get passwordField() {
    return this.passwordForm.controls;
  }

  setTab(tab: AccountTab): void {
    this.tab.set(tab);
    this.passwordError.set(null);
    this.passwordDone.set(false);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab },
      replaceUrl: true,
    });
    if (tab === 'orders') this.loadOrders();
  }

  loadOrders(): void {
    this.loadingOrders.set(true);
    this.ordersError.set(null);
    this.ordersService.myOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loadingOrders.set(false);
      },
      error: (err) => {
        this.orders.set([]);
        this.loadingOrders.set(false);
        this.ordersError.set(apiMessage(err, 'We could not load your orders.'));
      },
    });
  }

  stepDone(order: Order, step: OrderStatus): boolean {
    if (order.status === 'CANCELLED') return false;
    return FULFILMENT_STEPS.indexOf(step) <= FULFILMENT_STEPS.indexOf(order.status);
  }

  isCancelled(order: Order): boolean {
    return order.status === 'CANCELLED';
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const value = this.passwordForm.getRawValue();
    if (value.newPassword !== value.confirmPassword) {
      this.passwordError.set('The new passwords do not match.');
      return;
    }
    this.savingPassword.set(true);
    this.passwordError.set(null);
    this.passwordDone.set(false);
    this.auth
      .changePassword({
        currentPassword: value.currentPassword,
        newPassword: value.newPassword,
      })
      .subscribe({
        next: () => {
          this.savingPassword.set(false);
          this.passwordDone.set(true);
          this.toast.success('Password updated. Keep it somewhere safe.');
          this.passwordForm.reset();
        },
        error: (err) => {
          this.savingPassword.set(false);
          this.passwordError.set(apiMessage(err, 'We could not update your password.'));
        },
      });
  }

  logout(): void {
    this.auth.logout();
  }
}
