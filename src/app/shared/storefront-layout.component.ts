import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './footer.component';
import { HeaderComponent } from './header.component';
import { ToastComponent } from './toast.component';

@Component({
  selector: 'app-storefront-layout',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ToastComponent],
  template: `
    <div class="flex min-h-screen flex-col bg-cream-50">
      <app-header />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-footer />
    </div>
    <app-toast />
  `,
})
export class StorefrontLayoutComponent {}
