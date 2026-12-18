import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  template: `
    <a
      routerLink="/"
      class="group inline-flex items-center gap-3"
      [class.text-cream-50]="light()"
      aria-label="Vibhava Foods home"
    >
      <span
        class="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-brand-900 text-saffron-400 shadow-sm shadow-brand-900/25 transition group-hover:scale-105"
        [class.bg-cream-50]="light()"
      >
        <svg viewBox="0 0 40 40" class="h-7 w-7" fill="none" aria-hidden="true">
          <path
            d="M28.8 9.8c-7.2.8-12.7 3.1-15.3 7.7-2.8 5-.8 9.8 3.2 11.6 4.2 1.9 9.8-.1 11.7-4.8 1.9-4.6.6-9.2.4-14.5Z"
            fill="currentColor"
          />
          <path
            d="M9 31.5c3.4-7.7 7.9-12.9 14.2-16"
            stroke-width="2.2"
            stroke-linecap="round"
            [attr.stroke]="light() ? '#14342b' : '#fdfaf3'"
          />
        </svg>
      </span>
      <span class="leading-none">
        <span class="block font-display text-[1.35rem] font-semibold tracking-tight">
          Vibhava <span class="text-saffron-500">Foods</span>
        </span>
        <span
          class="mt-1 block text-[9px] font-bold uppercase tracking-[0.26em]"
          [class.text-cream-100]="light()"
          [class.text-ink]="!light()"
          [class.opacity-60]="!light()"
        >
          The taste of home
        </span>
      </span>
    </a>
  `,
})
export class LogoComponent {
  readonly light = input(false);
}
