import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stars',
  template: `
    <span class="inline-flex items-center gap-1" [attr.aria-label]="rating() + ' out of 5 stars'">
      <span class="flex items-center gap-0.5 text-saffron-500">
        @for (star of stars; track star) {
          <svg
            [attr.width]="size()"
            [attr.height]="size()"
            viewBox="0 0 24 24"
            [attr.fill]="star <= rounded() ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M11.53 2.3a.5.5 0 0 1 .94 0l2.3 5.51 5.91.5a.5.5 0 0 1 .28.88l-4.5 3.86 1.36 5.77a.5.5 0 0 1-.75.54L12 16.32l-5.07 3.04a.5.5 0 0 1-.75-.54l1.36-5.77-4.5-3.86a.5.5 0 0 1 .28-.88l5.91-.5Z"
            />
          </svg>
        }
      </span>
      @if (showValue()) {
        <span class="text-xs font-semibold text-ink/70">{{ rating().toFixed(1) }}</span>
      }
      @if (count() !== null) {
        <span class="text-xs text-ink/45">({{ count() }})</span>
      }
    </span>
  `,
  styles: [':host { display: inline-block; }'],
})
export class StarsComponent {
  readonly rating = input(0);
  readonly size = input(15);
  readonly showValue = input(false);
  readonly count = input<number | null>(null);
  readonly stars = [1, 2, 3, 4, 5];
  readonly rounded = computed(() => Math.round(this.rating()));
}
