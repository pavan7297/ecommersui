import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import { categoryEmoji, initials } from '../core/visuals';
import { IconComponent } from '../shared/icon.component';
import { LogoComponent } from '../shared/logo.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, FormsModule, IconComponent, LogoComponent],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly catalog = inject(CatalogService);

  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly mobileOpen = signal(false);
  readonly categoriesOpen = signal(false);
  readonly accountOpen = signal(false);
  readonly initials = computed(() => initials(this.auth.user()?.username));
  readonly categoryEmoji = categoryEmoji;

  searchTerm = '';

  constructor() {
    if (!this.catalog.categories().length) {
      this.catalog.loadCategories();
    }
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.closeMenus());
  }

  search(event: Event): void {
    event.preventDefault();
    const term = this.searchTerm.trim();
    this.searchTerm = '';
    this.closeMenus();
    void this.router.navigate(['/shop'], { queryParams: term ? { q: term } : {} });
  }

  logout(): void {
    this.accountOpen.set(false);
    this.mobileOpen.set(false);
    this.auth.logout();
  }

  closeMenus(): void {
    this.mobileOpen.set(false);
    this.categoriesOpen.set(false);
    this.accountOpen.set(false);
  }
}
