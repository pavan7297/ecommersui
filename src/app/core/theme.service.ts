import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

/**
 * The ten storefront templates. Each id matches a `html[data-theme='...']`
 * block in `src/themes.css`, where the Tailwind colour and font tokens are
 * redefined. Applying the id to <html> re-skins the entire application.
 */
export type ThemeId =
  | 'saffron-grove'
  | 'marigold-bazaar'
  | 'indigo-haveli'
  | 'rose-atelier'
  | 'coastal-breeze'
  | 'midnight-charcoal'
  | 'terracotta-kitchen'
  | 'forest-sage'
  | 'monochrome-press'
  | 'lavender-bloom';

export interface ThemeTemplate {
  id: ThemeId;
  name: string;
  tagline: string;
  /** Three representative swatches: primary, accent and canvas. */
  swatches: [string, string, string];
}

export const THEME_TEMPLATES: readonly ThemeTemplate[] = [
  {
    id: 'saffron-grove',
    name: 'Saffron Grove',
    tagline: 'Emerald pantry · original',
    swatches: ['#14342b', '#d4762a', '#fdfaf3'],
  },
  {
    id: 'marigold-bazaar',
    name: 'Marigold Bazaar',
    tagline: 'Warm amber · festive',
    swatches: ['#4a2413', '#e8a400', '#fffaf0'],
  },
  {
    id: 'indigo-haveli',
    name: 'Indigo Haveli',
    tagline: 'Royal indigo · brass',
    swatches: ['#23274a', '#d79b12', '#fdfbf4'],
  },
  {
    id: 'rose-atelier',
    name: 'Rose Atelier',
    tagline: 'Blush plum · patisserie',
    swatches: ['#4d1829', '#dc6024', '#fffaf7'],
  },
  {
    id: 'coastal-breeze',
    name: 'Coastal Breeze',
    tagline: 'Sea glass · coral',
    swatches: ['#0f3235', '#f74d21', '#fbfcf7'],
  },
  {
    id: 'midnight-charcoal',
    name: 'Midnight Charcoal',
    tagline: 'Editorial grey · gilt',
    swatches: ['#252a30', '#b98a0f', '#f8f7f4'],
  },
  {
    id: 'terracotta-kitchen',
    name: 'Terracotta Kitchen',
    tagline: 'Clay rust · olive',
    swatches: ['#4c2018', '#91a923', '#fdfaf2'],
  },
  {
    id: 'forest-sage',
    name: 'Forest Sage',
    tagline: 'Herbal green · peach',
    swatches: ['#1f2f1e', '#fb6320', '#fafbf5'],
  },
  {
    id: 'monochrome-press',
    name: 'Monochrome Press',
    tagline: 'Sharp mono · vermilion',
    swatches: ['#262626', '#f43a12', '#fcfbf8'],
  },
  {
    id: 'lavender-bloom',
    name: 'Lavender Bloom',
    tagline: 'Violet lilac · honey',
    swatches: ['#351d50', '#e49508', '#fdfbfe'],
  },
];

export const DEFAULT_THEME: ThemeId = 'saffron-grove';

const STORAGE_KEY = 'vibhava.ui-template';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);

  readonly themes = THEME_TEMPLATES;
  readonly current = signal<ThemeId>(DEFAULT_THEME);
  readonly currentTheme = computed<ThemeTemplate>(
    () => this.themes.find((theme) => theme.id === this.current()) ?? this.themes[0],
  );

  constructor() {
    this.apply(this.restore() ?? DEFAULT_THEME, false);
  }

  set(id: ThemeId): void {
    this.apply(id, true);
  }

  reset(): void {
    this.apply(DEFAULT_THEME, true);
  }

  next(): void {
    const index = this.themes.findIndex((theme) => theme.id === this.current());
    const nextTheme = this.themes[(index + 1) % this.themes.length];
    this.set(nextTheme.id);
  }

  isActive(id: ThemeId): boolean {
    return this.current() === id;
  }

  private apply(id: ThemeId, persist: boolean): void {
    const theme = this.themes.find((entry) => entry.id === id) ?? this.themes[0];
    this.current.set(theme.id);

    const root = this.document.documentElement;
    root.dataset['theme'] = theme.id;

    const meta = this.document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.content = theme.swatches[0];
    }

    if (persist) {
      try {
        this.document.defaultView?.localStorage.setItem(STORAGE_KEY, theme.id);
      } catch {
        // Private browsing or storage disabled — the theme still applies for this session.
      }
    }
  }

  private restore(): ThemeId | null {
    try {
      const saved = this.document.defaultView?.localStorage.getItem(STORAGE_KEY);
      return saved && this.themes.some((theme) => theme.id === saved) ? (saved as ThemeId) : null;
    } catch {
      return null;
    }
  }
}
