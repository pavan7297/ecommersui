import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BannerService } from '../../core/banner.service';
import { CatalogService } from '../../core/catalog.service';
import { Order, OrderStats } from '../../core/models';
import { greeting } from '../../core/visuals';
import { OrderService } from '../../core/order.service';
import { IconComponent } from '../../shared/icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, CurrencyPipe, DatePipe, IconComponent, StatusBadgeComponent],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  private readonly ordersService = inject(OrderService);
  private readonly catalog = inject(CatalogService);
  private readonly banners = inject(BannerService);

  readonly stats = signal<OrderStats | null>(null);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly greeting = greeting;

  readonly revenue = computed(() =>
    this.orders()
      .filter((order) => order.status !== 'CANCELLED')
      .reduce((total, order) => total + order.totalAmount, 0),
  );

  readonly cardStats = computed(() => {
    const stats = this.stats();
    return [
      {
        label: 'Total orders',
        value: stats?.totalOrders ?? 0,
        icon: 'receipt',
        tone: 'bg-brand-900/6 text-brand-800',
        link: '/admin/orders',
      },
      {
        label: 'Awaiting confirmation',
        value: stats?.placed ?? 0,
        icon: 'clock',
        tone: 'bg-amber-50 text-amber-700',
        link: '/admin/orders',
      },
      {
        label: 'Ready to deliver',
        value: stats?.shipped ?? 0,
        icon: 'truck',
        tone: 'bg-violet-50 text-violet-700',
        link: '/admin/orders',
      },
      {
        label: 'Delivered',
        value: stats?.delivered ?? 0,
        icon: 'check-circle',
        tone: 'bg-emerald-50 text-emerald-700',
        link: '/admin/orders',
      },
    ];
  });

  readonly quickActions = [
    { label: 'Add a product', icon: 'box', link: '/admin/products', tone: 'bg-brand-900 text-cream-50' },
    { label: 'Add a category', icon: 'layers', link: '/admin/categories', tone: 'bg-emerald-700 text-white' },
    { label: 'Publish a banner', icon: 'image', link: '/admin/banners', tone: 'bg-saffron-500 text-white' },
    { label: 'Review orders', icon: 'receipt', link: '/admin/orders', tone: 'bg-violet-700 text-white' },
  ];

  ngOnInit(): void {
    this.refresh();
    if (!this.catalog.categories().length) this.catalog.loadCategories();
    if (!this.catalog.products().length) this.catalog.loadProducts();
    this.banners.loadAll();
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set(null);
    this.ordersService.allOrders().subscribe({
      next: (orders) => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.orders.set([]);
        this.loading.set(false);
        this.error.set('We could not load the latest orders. Try refreshing.');
      },
    });
    this.ordersService.stats().subscribe({
      next: (stats) => this.stats.set(stats),
      error: () => this.stats.set(null),
    });
  }
}
