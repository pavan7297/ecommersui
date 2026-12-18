import { Component, HostListener, inject, signal } from '@angular/core';
import { ThemeService } from '../core/theme.service';
import { IconComponent } from './icon.component';

/**
 * Floating template picker. It is mounted at the application root (`app.html`)
 * so the chosen template applies to every route — storefront, checkout,
 * account and the admin area.
 */
@Component({
  selector: 'app-theme-switcher',
  imports: [IconComponent],
  template: `
    <div class="fixed bottom-4 right-4 z-[95] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6 print:hidden">
      @if (open()) {
        <div
          class="w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-brand-900/10 bg-cream-50/95 shadow-[0_30px_80px_-30px_rgba(20,52,43,0.45)] backdrop-blur-xl animate-rise"
          role="dialog"
          aria-label="Choose a UI template"
        >
          <div class="flex items-start justify-between gap-3 border-b border-brand-900/8 px-5 py-4">
            <div>
              <p class="eyebrow"><span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span> UI templates</p>
              <h2 class="mt-1 font-display text-lg font-semibold text-brand-950">Pick a storefront look</h2>
              <p class="mt-1 text-[11px] leading-relaxed text-ink/45">Applies to every page instantly.</p>
            </div>
            <button
              type="button"
              class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/40 transition hover:bg-brand-900/5 hover:text-brand-900"
              (click)="open.set(false)"
              aria-label="Close template picker"
            >
              <app-icon name="x" [size]="16" />
            </button>
          </div>

          <div class="max-h-[58vh] overflow-y-auto p-3">
            <div class="grid grid-cols-2 gap-2">
              @for (template of theme.themes; track template.id) {
                <button
                  type="button"
                  class="rounded-2xl border p-2.5 text-left transition"
                  [class]="
                    theme.isActive(template.id)
                      ? 'border-brand-900 bg-white shadow-sm'
                      : 'border-brand-900/10 bg-white/60 hover:border-brand-900/25 hover:bg-white'
                  "
                  [attr.aria-pressed]="theme.isActive(template.id)"
                  (click)="theme.set(template.id)"
                >
                  <span class="flex items-center gap-1.5">
                    @for (color of template.swatches; track color) {
                      <span
                        class="h-4 w-4 rounded-full ring-1 ring-black/5"
                        [style.background-color]="color"
                      ></span>
                    }
                    @if (theme.isActive(template.id)) {
                      <span class="ml-auto text-brand-900">
                        <app-icon name="check" [size]="14" [strokeWidth]="2.4" />
                      </span>
                    }
                  </span>
                  <span class="mt-2 block text-[11px] font-bold leading-tight text-brand-950">
                    {{ template.name }}
                  </span>
                  <span class="mt-0.5 block text-[9px] leading-tight text-ink/45">{{ template.tagline }}</span>
                </button>
              }
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 border-t border-brand-900/8 bg-cream-100/60 px-4 py-3">
            <p class="text-[10px] font-semibold text-ink/45">Saved on this device</p>
            <button type="button" class="btn btn-xs btn-outline" (click)="theme.reset()">Reset</button>
          </div>
        </div>
      }

      <button
        type="button"
        class="flex items-center gap-2.5 rounded-full border border-brand-900/10 bg-cream-50/95 py-2 pl-2 pr-4 text-left shadow-[0_18px_45px_-24px_rgba(20,52,43,0.55)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-brand-900/25"
        (click)="open.set(!open())"
        [attr.aria-expanded]="open()"
        aria-label="Change the UI template"
      >
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-900 text-cream-50">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="13.5" cy="6.5" r=".6" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".6" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".6" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".6" fill="currentColor" />
            <path
              d="M12 2a10 10 0 1 0 0 20c.9 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.8.7-1.5 1.5-1.5H16a6 6 0 0 0 6-6c0-4.9-4.5-8.8-10-8.8Z"
            />
          </svg>
        </span>
        <span class="leading-none">
          <span class="block text-[9px] font-bold uppercase tracking-[0.18em] text-ink/40">Template</span>
          <span class="mt-0.5 block max-w-[8.5rem] truncate text-xs font-bold text-brand-950">
            {{ theme.currentTheme().name }}
          </span>
        </span>
      </button>
    </div>
  `,
})
export class ThemeSwitcherComponent {
  readonly theme = inject(ThemeService);
  readonly open = signal(false);

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    this.open.set(false);
  }
}
