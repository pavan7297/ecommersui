import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { greeting, initials } from '../../core/visuals';
import { IconComponent } from '../../shared/icon.component';
import { LogoComponent } from '../../shared/logo.component';
import { ToastComponent } from '../../shared/toast.component';

interface NavItem {
  link: string;
  label: string;
  icon: string;
  hint: string;
}

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, LogoComponent, ToastComponent],
  template: `
    <div class="min-h-screen bg-cream-100/50">
      <aside
        class="fixed inset-y-0 left-0 z-40 w-[17rem] border-r border-brand-900/10 bg-brand-950 text-cream-100 transition-transform duration-300 lg:translate-x-0"
        [class.-translate-x-full]="!sidebarOpen()"
      >
        <div class="flex h-full flex-col">
          <div class="flex h-[74px] items-center justify-between border-b border-cream-50/10 px-5">
            <app-logo [light]="true" />
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full text-cream-100/60 transition hover:bg-cream-50/10 lg:hidden"
              (click)="sidebarOpen.set(false)"
              aria-label="Close navigation"
            >
              <app-icon name="x" [size]="18" />
            </button>
          </div>

          <div class="px-5 py-5">
            <p class="text-[9px] font-bold uppercase tracking-[0.2em] text-cream-100/35">Kitchen controls</p>
            <p class="mt-1.5 font-display text-lg font-semibold text-cream-50">{{ greeting() }}, {{ shortName() }}.</p>
            <p class="mt-0.5 text-[11px] text-cream-100/45">Here is what is happening today.</p>
          </div>

          <nav class="flex-1 space-y-1 overflow-y-auto px-3">
            @for (item of nav; track item.link) {
              <a
                [routerLink]="item.link"
                routerLinkActive="!bg-cream-50/10 !text-cream-50"
                [routerLinkActiveOptions]="{ exact: item.link === '/admin' }"
                class="group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-cream-100/55 transition hover:bg-cream-50/8 hover:text-cream-50"
                (click)="sidebarOpen.set(false)"
              >
                <span class="grid h-8 w-8 place-items-center rounded-xl bg-cream-50/8 text-cream-100/70 transition group-hover:bg-saffron-500/20 group-hover:text-saffron-300">
                  <app-icon [name]="item.icon" [size]="17" />
                </span>
                <span class="flex-1">{{ item.label }}</span>
                <app-icon name="chevron-right" [size]="13" class="opacity-0 transition group-hover:opacity-60" />
              </a>
            }
          </nav>

          <div class="border-t border-cream-50/10 p-3">
            <div class="mb-2 rounded-2xl border border-cream-50/10 bg-cream-50/5 p-4">
              <p class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-saffron-300">
                <app-icon name="sparkles" [size]="13" /> Admin session
              </p>
              <p class="mt-2 truncate text-xs font-semibold text-cream-50">{{ auth.user()?.username }}</p>
              <p class="truncate text-[10px] text-cream-100/40">{{ auth.user()?.email }}</p>
            </div>
            <a routerLink="/account" class="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-semibold text-cream-100/55 transition hover:bg-cream-50/8 hover:text-cream-50">
              <app-icon name="user" [size]="15" /> My account
            </a>
            <a routerLink="/" class="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-semibold text-cream-100/55 transition hover:bg-cream-50/8 hover:text-cream-50">
              <app-icon name="home" [size]="15" /> View storefront
            </a>
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-xs font-semibold text-rose-300/80 transition hover:bg-rose-400/10 hover:text-rose-200"
              (click)="logout()"
            >
              <app-icon name="logout" [size]="15" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      @if (sidebarOpen()) {
        <button
          type="button"
          class="fixed inset-0 z-30 bg-brand-950/50 backdrop-blur-sm lg:hidden"
          (click)="sidebarOpen.set(false)"
          aria-label="Close navigation"
          tabindex="-1"
        ></button>
      }

      <div class="lg:pl-[17rem]">
        <header class="sticky top-0 z-20 flex h-[74px] items-center gap-4 border-b border-brand-900/8 bg-cream-50/90 px-4 backdrop-blur-xl sm:px-7">
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full text-brand-900 transition hover:bg-brand-900/5 lg:hidden"
            (click)="sidebarOpen.set(true)"
            aria-label="Open navigation"
          >
            <app-icon name="menu" [size]="21" />
          </button>
          <div class="hidden sm:block">
            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/35">Vibhava Foods</p>
            <p class="text-sm font-semibold text-brand-950">Admin studio</p>
          </div>
          <div class="ml-auto flex items-center gap-2 sm:gap-3">
            <span class="hidden items-center gap-2 rounded-full border border-brand-900/10 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-800 sm:flex">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Backend online
            </span>
            <a routerLink="/account" [queryParams]="{ tab: 'security' }" class="grid h-9 w-9 place-items-center rounded-full bg-brand-900 text-[10px] font-bold text-cream-50" [attr.aria-label]="'Account for ' + auth.user()?.username">
              {{ initials(auth.user()?.username) }}
            </a>
          </div>
        </header>

        <main class="min-h-[calc(100vh-74px)] px-4 py-7 sm:px-7 sm:py-9">
          <router-outlet />
        </main>
      </div>
    </div>
    <app-toast />
  `,
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly initials = initials;
  readonly greeting = greeting;
  readonly shortName = () => (this.auth.user()?.username || 'chef').split(' ')[0];

  readonly nav: NavItem[] = [
    { link: '/admin', label: 'Overview', icon: 'dashboard', hint: 'Orders and stats' },
    { link: '/admin/orders', label: 'Orders', icon: 'receipt', hint: 'Fulfilment' },
    { link: '/admin/products', label: 'Products', icon: 'box', hint: 'Catalogue' },
    { link: '/admin/categories', label: 'Categories', icon: 'layers', hint: 'Departments' },
    { link: '/admin/banners', label: 'Banners', icon: 'image', hint: 'Homepage' },
    { link: '/admin/team', label: 'Kitchen team', icon: 'users', hint: 'Operations' },
  ];

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
