import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink, IconComponent],
  template: `
    <div
      class="flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-brand-900/15 bg-white/60 px-6 py-14 text-center"
    >
      <span class="grid h-14 w-14 place-items-center rounded-2xl bg-brand-900/5 text-brand-700">
        <app-icon [name]="icon()" [size]="26" />
      </span>
      <h3 class="mt-4 font-display text-xl font-semibold text-brand-950">{{ title() }}</h3>
      <p class="mt-2 max-w-sm text-sm leading-relaxed text-ink/55">{{ message() }}</p>
      @if (actionLabel() && actionLink()) {
        <a class="btn-primary btn-sm mt-5" [routerLink]="actionLink()">{{ actionLabel() }}</a>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('leaf');
  readonly title = input('Nothing here yet');
  readonly message = input('Check back shortly.');
  readonly actionLabel = input('');
  readonly actionLink = input('');
}
