import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { apiMessage } from '../../core/api-error';
import { Order, OrderStatus } from '../../core/models';
import { ORDER_STATUSES, statusLabel } from '../../core/order-status';
import { OrderService } from '../../core/order.service';
import { ToastService } from '../../core/toast.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

type StatusFilter = 'ALL' | OrderStatus;

@Component({
  selector: 'app-admin-orders',
  imports: [FormsModule, CurrencyPipe, DatePipe, IconComponent, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './admin-orders.component.html',
})
export class AdminOrdersComponent implements OnInit {
  private readonly ordersService = inject(OrderService);
  private readonly toast = inject(ToastService);

  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly filter = signal<StatusFilter>('ALL');
  readonly updatingId = signal<number | null>(null);
  readonly expandedId = signal<number | null>(null);

  readonly statuses = ORDER_STATUSES;
  readonly statusLabel = statusLabel;
  readonly filters: StatusFilter[] = ['ALL', ...ORDER_STATUSES];
  search = '';

  readonly counts = computed(() => {
    const list = this.orders();
    const map: Record<string, number> = { ALL: list.length };
    for (const status of ORDER_STATUSES) {
      map[status] = list.filter((order) => order.status === status).length;
    }
    return map;
  });

  readonly visibleOrders = computed(() => {
    const term = this.search.trim().toLowerCase();
    return this.orders().filter((order) => {
      const matchesStatus = this.filter() === 'ALL' || order.status === this.filter();
      const matchesTerm =
        !term ||
        [order.customerName, order.username, order.email, order.phone, String(order.id)]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term);
      return matchesStatus && matchesTerm;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.ordersService.allOrders().subscribe({
      next: (orders) => {
        this.orders.set([...orders].sort((a, b) => b.id - a.id));
        this.loading.set(false);
      },
      error: (err) => {
        this.orders.set([]);
        this.loading.set(false);
        this.error.set(apiMessage(err, 'We could not load orders.'));
      },
    });
  }

  toggle(order: Order): void {
    this.expandedId.update((id) => (id === order.id ? null : order.id));
  }

  updateStatus(order: Order, status: OrderStatus): void {
    if (order.status === status) return;
    this.updatingId.set(order.id);
    this.ordersService.updateStatus(order.id, status).subscribe({
      next: (updated) => {
        this.orders.update((orders) =>
          orders.map((entry) => (entry.id === updated.id ? updated : entry)),
        );
        this.updatingId.set(null);
        this.toast.success(`Order #${order.id} marked ${statusLabel(updated.status).toLowerCase()}.`);
      },
      error: (err) => {
        this.updatingId.set(null);
        this.toast.error(apiMessage(err, `We could not update order #${order.id}.`));
      },
    });
  }
}
