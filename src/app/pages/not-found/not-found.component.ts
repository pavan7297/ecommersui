import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, IconComponent],
  template: `
    <section class="relative overflow-hidden py-24 sm:py-32">
      <div class="pointer-events-none absolute left-1/2 top-10 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-saffron-200/25 blur-3xl"></div>
      <div class="container-x relative max-w-2xl text-center">
        <span class="mx-auto grid h-24 w-24 place-items-center rounded-full bg-brand-900/5 text-brand-700">
          <app-icon name="leaf" [size]="44" [strokeWidth]="1.4" />
        </span>
        <p class="mt-8 font-display text-[7rem] font-semibold leading-none text-brand-900/10 sm:text-[10rem]">404</p>
        <h1 class="-mt-6 font-display text-3xl font-semibold text-brand-950 sm:text-4xl">
          This page has gone off the menu.
        </h1>
        <p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/55">
          The link may be outdated or the page may have moved. Let's get you back to something delicious.
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <a routerLink="/" class="btn-primary">
            <app-icon name="home" [size]="16" /> Back home
          </a>
          <a routerLink="/shop" class="btn-outline">
            Browse the pantry <app-icon name="arrow-right" [size]="16" />
          </a>
        </div>
      </div>
    </section>
  `,
})
export class NotFoundComponent {}
