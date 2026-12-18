import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../core/catalog.service';
import { ToastService } from '../core/toast.service';
import { categoryEmoji } from '../core/visuals';
import { IconComponent } from '../shared/icon.component';
import { LogoComponent } from '../shared/logo.component';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FormsModule, IconComponent, LogoComponent],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly year = new Date().getFullYear();
  readonly topCategories = computed(() => this.catalog.categories().slice(0, 4));
  readonly categoryEmoji = categoryEmoji;
  newsletterEmail = '';

  constructor() {
    if (!this.catalog.categories().length) {
      this.catalog.loadCategories();
    }
  }

  subscribe(event: Event): void {
    event.preventDefault();
    if (!this.newsletterEmail.trim()) {
      this.toast.error('Please enter your email address.');
      return;
    }
    this.toast.success("You're on the list. Fresh batches and recipes are on the way!");
    this.newsletterEmail = '';
  }
}
