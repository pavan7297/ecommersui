import { Component, inject } from '@angular/core';
import { ToastKind, ToastService } from '../core/toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-toast',
  imports: [IconComponent],
  template: `
    <div
      class="pointer-events-none fixed inset-x-4 bottom-4 z-[120] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      @for (toast of toasts.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white/95 p-4 shadow-[0_22px_60px_-24px_rgba(20,52,43,0.45)] backdrop-blur animate-rise"
          [class]="tone(toast.kind)"
          role="status"
        >
          <span class="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full" [class]="iconTone(toast.kind)">
            <app-icon [name]="icon(toast.kind)" [size]="16" [strokeWidth]="2" />
          </span>
          <p class="flex-1 pt-1 text-sm font-medium leading-snug text-ink">{{ toast.message }}</p>
          <button
            type="button"
            class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink"
            (click)="toasts.dismiss(toast.id)"
            aria-label="Dismiss notification"
          >
            <app-icon name="x" [size]="15" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly toasts = inject(ToastService);

  tone(kind: ToastKind): string {
    switch (kind) {
      case 'success':
        return 'border-emerald-200/70';
      case 'error':
        return 'border-rose-200/80';
      case 'info':
        return 'border-sky-200/80';
    }
  }

  iconTone(kind: ToastKind): string {
    switch (kind) {
      case 'success':
        return 'bg-emerald-50 text-emerald-600';
      case 'error':
        return 'bg-rose-50 text-rose-600';
      case 'info':
        return 'bg-sky-50 text-sky-600';
    }
  }

  icon(kind: ToastKind): string {
    switch (kind) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'alert';
      case 'info':
        return 'info';
    }
  }
}
