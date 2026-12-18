const photo = (id: string, width = 1200): string =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

export const HERO_IMAGE = photo('photo-1504674900247-0877df9cc836', 1800);
export const STORY_IMAGE = photo('photo-1596797038530-2c107229654b', 1200);
export const AUTH_IMAGE = photo('photo-1547592180-85f173990554', 1200);
export const CTA_IMAGE = photo('photo-1596040033229-a9821ebd058d', 1600);

const PRODUCT_FALLBACKS: string[] = [
  photo('photo-1585937421612-70a008356fbe', 900),
  photo('photo-1601050690597-df0568f70950', 900),
  photo('photo-1596797038530-2c107229654b', 900),
  photo('photo-1631452180519-c014fe946bc7', 900),
  photo('photo-1606491956689-2ea866880c84', 900),
  photo('photo-1567188040759-fb8a883dc6d8', 900),
];

const CATEGORY_VISUALS: Array<{ matches: string[]; image: string; emoji: string }> = [
  {
    matches: ['pickle', 'achar', 'achaar', 'preserve', 'murabba'],
    image: photo('photo-1596040033229-a9821ebd058d', 900),
    emoji: '🫙',
  },
  {
    matches: ['snack', 'namkeen', 'chips', 'murukku', 'mixture', 'bhujia'],
    image: photo('photo-1601050690597-df0568f70950', 900),
    emoji: '🥨',
  },
  {
    matches: ['sweet', 'mithai', 'laddu', 'ladoo', 'dessert', 'halwa'],
    image: photo('photo-1551024506-0bccd828d307', 900),
    emoji: '🍬',
  },
  {
    matches: ['spice', 'masala', 'powder', 'chilli', 'turmeric'],
    image: photo('photo-1596797038530-2c107229654b', 900),
    emoji: '🌶️',
  },
  {
    matches: ['rice', 'grain', 'dal', 'pulse', 'millet'],
    image: photo('photo-1586201375761-83865001e31c', 900),
    emoji: '🌾',
  },
  {
    matches: ['tea', 'coffee', 'beverage', 'drink'],
    image: photo('photo-1544787219-7f47ccb76574', 900),
    emoji: '☕',
  },
  {
    matches: ['flour', 'atta', 'bread', 'bake'],
    image: photo('photo-1509440159596-0249088772ff', 900),
    emoji: '🌾',
  },
  {
    matches: ['ready', 'instant', 'mix', 'curry'],
    image: photo('photo-1585937421612-70a008356fbe', 900),
    emoji: '🍛',
  },
];

function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i++) {
    value = (value * 31 + text.charCodeAt(i)) >>> 0;
  }
  return value;
}

function categoryMatch(name: string) {
  const key = name.toLowerCase();
  return CATEGORY_VISUALS.find((entry) => entry.matches.some((match) => key.includes(match)));
}

export function categoryImage(name: string): string {
  const match = categoryMatch(name);
  if (match) return match.image;
  return PRODUCT_FALLBACKS[hash(name) % PRODUCT_FALLBACKS.length];
}

export function categoryEmoji(name: string): string {
  return categoryMatch(name)?.emoji ?? '🍲';
}

export function productImage(name: string, id: number | null = null): string {
  const index = (hash(name) + (id ?? 0)) % PRODUCT_FALLBACKS.length;
  return PRODUCT_FALLBACKS[index];
}

export function initials(name: string | null | undefined): string {
  if (!name) return 'VF';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
