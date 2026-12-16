import { ItemCategory } from '../types';

/**
 * Shared visual surface styling for item rows/chips by category:
 * - card: purple tint
 * - equip: blue tint
 * - usable (consumables): very light warm yellow tint
 * - etc (misc): neutral default dark surface
 */
export function getItemCategorySurfaceClass(category: ItemCategory): string {
  switch (category) {
    case 'card':
      return 'border-fuchsia-400/50 bg-[#23122a] hover:border-fuchsia-300 hover:bg-[#2d1736]';
    case 'equip':
      return 'border-sky-400/45 bg-[#0f1d2e] hover:border-sky-300 hover:bg-[#15283f]';
    case 'usable':
      return 'border-amber-200/45 bg-[#2a2515] hover:border-amber-100 hover:bg-[#352e19]';
    case 'etc':
    default:
      return 'border-[#c8a15a]/25 bg-[#120e0b] hover:border-[#fef08a] hover:bg-[#1a140f]';
  }
}

export function getItemCategoryStaticSurfaceClass(category: ItemCategory): string {
  switch (category) {
    case 'card':
      return 'border-fuchsia-400/50 bg-[#23122a]';
    case 'equip':
      return 'border-sky-400/45 bg-[#0f1d2e]';
    case 'usable':
      return 'border-amber-200/45 bg-[#2a2515]';
    case 'etc':
    default:
      return 'border-[#c8a15a]/25 bg-[#130f0c]';
  }
}

export function getItemCategoryNameClass(category: ItemCategory): string {
  switch (category) {
    case 'card':
      return 'text-fuchsia-200';
    case 'equip':
      return 'text-sky-100';
    case 'usable':
      return 'text-amber-100';
    case 'etc':
    default:
      return 'text-[#fff4de]';
  }
}

/**
 * Formats an item name with its slot count without duplicating `[N]` when the
 * database item name already ends with a slot suffix (e.g. `Gakkung Bow [1]`,
 * `Damascus [2]`, `Clip [1]`).
 */
export function formatItemName(item: { name: string; slots?: number }): string {
  if (!item.slots || item.slots <= 0) return item.name;
  if (/\[\d+\]\s*$/.test(item.name)) return item.name;
  return `${item.name} [${item.slots}]`;
}

