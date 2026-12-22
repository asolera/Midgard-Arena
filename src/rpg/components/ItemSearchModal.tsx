import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Package,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import { CARD_EFFECTS_DB, CardCompoundSlot } from '../cards';
import {
  ITEMS_DB,
  MONSTERS_DB,
  getItemNpcSellers,
  isEliteOrMvpMonster,
} from '../database';
import { AccountState, EquipSlot, ItemCategory, ItemDef, PlayerCharacter } from '../types';
import { ItemDetailModal } from './ItemDetailModal';
import { MonsterDetailModal } from './MonsterDetailModal';
import {
  formatItemName,
  getItemCategoryNameClass,
  getItemCategorySurfaceClass,
} from './itemCategoryStyles';

interface ItemSearchModalProps {
  open: boolean;
  account: AccountState;
  selectedChar: PlayerCharacter;
  expRate: number;
  dropRate: number;
  isTraveling?: boolean;
  onClose: () => void;
  onToggleFavoriteItem: (itemId: number) => void;
  onOpenMapDetail: (mapId: string) => void;
  onTravelToMap?: (mapId: string) => void;
}

type ItemFilterTab = 'all' | 'favorites' | ItemCategory;

type EquipSlotFilter =
  | 'all'
  | 'weapon'
  | 'shield'
  | 'armor'
  | 'garment'
  | 'footgear'
  | 'head'
  | 'accessory'
  | 'ammo';

type WeaponSubFilter =
  | 'all'
  | 'dagger'
  | 'sword_1h'
  | 'sword_2h'
  | 'spear'
  | 'axe'
  | 'mace'
  | 'knuckle'
  | 'katar'
  | 'rod'
  | 'book'
  | 'bow'
  | 'instrument'
  | 'whip';

type CardSlotFilter = 'all' | CardCompoundSlot;

interface IndexedItemEntry {
  item: ItemDef;
  displayName: string;
  searchNorm: string;
  cardSummary: string;
  dropCount: number;
  hasBossDrop: boolean;
  topDropRate: number;
  npcCityCount: number;
  slotGroup: EquipSlotFilter | null;
  weaponSubType: Exclude<WeaponSubFilter, 'all'> | null;
  cardSlot: CardCompoundSlot | null;
}

const PAGE_SIZE = 24;

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  equip: 'Equipamentos',
  card: 'Cartas',
  usable: 'Consumíveis',
  etc: 'Etc / Loot',
};

const CATEGORY_SHORT: Record<ItemCategory, string> = {
  equip: 'Equip.',
  card: 'Carta',
  usable: 'Cons.',
  etc: 'Etc',
};

const EQUIP_SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: 'Arma',
  shield: 'Escudo',
  armor: 'Armadura',
  garment: 'Capa',
  footgear: 'Calçado',
  headTop: 'Cabeça Topo',
  headMid: 'Cabeça Meio',
  headLow: 'Cabeça Baixo',
  acc1: 'Acessório',
  acc2: 'Acessório',
  ammo: 'Munição',
};

const EQUIP_SLOT_FILTER_DEFS: { id: EquipSlotFilter; label: string }[] = [
  { id: 'all', label: 'Todos os Slots' },
  { id: 'weapon', label: 'Arma' },
  { id: 'shield', label: 'Escudo' },
  { id: 'armor', label: 'Armadura' },
  { id: 'garment', label: 'Capa' },
  { id: 'footgear', label: 'Calçado' },
  { id: 'head', label: 'Cabeça' },
  { id: 'accessory', label: 'Acessório' },
  { id: 'ammo', label: 'Munição' },
];

const WEAPON_SUB_FILTER_DEFS: { id: WeaponSubFilter; label: string }[] = [
  { id: 'all', label: 'Todas as Armas' },
  { id: 'dagger', label: 'Adaga' },
  { id: 'sword_1h', label: 'Espada 1M' },
  { id: 'sword_2h', label: 'Espada 2M' },
  { id: 'spear', label: 'Lança' },
  { id: 'axe', label: 'Machado' },
  { id: 'mace', label: 'Maça' },
  { id: 'knuckle', label: 'Soqueira' },
  { id: 'katar', label: 'Katar' },
  { id: 'rod', label: 'Cajado' },
  { id: 'book', label: 'Livro' },
  { id: 'bow', label: 'Arco' },
  { id: 'instrument', label: 'Instrumento' },
  { id: 'whip', label: 'Chicote' },
];

const WEAPON_SUB_LABELS: Record<Exclude<WeaponSubFilter, 'all'>, string> = {
  dagger: 'Adaga',
  sword_1h: 'Espada 1M',
  sword_2h: 'Espada 2M',
  spear: 'Lança',
  axe: 'Machado',
  mace: 'Maça',
  knuckle: 'Soqueira',
  katar: 'Katar',
  rod: 'Cajado',
  book: 'Livro',
  bow: 'Arco',
  instrument: 'Instrumento',
  whip: 'Chicote',
};

const CARD_SLOT_FILTER_DEFS: { id: CardSlotFilter; label: string }[] = [
  { id: 'all', label: 'Todos os Slots' },
  { id: 'weapon', label: 'Arma' },
  { id: 'shield', label: 'Escudo' },
  { id: 'armor', label: 'Armadura' },
  { id: 'garment', label: 'Capa' },
  { id: 'footgear', label: 'Calçado' },
  { id: 'headgear', label: 'Cabeça' },
  { id: 'accessory', label: 'Acessório' },
];

const CARD_SLOT_SHORT_LABELS: Record<CardCompoundSlot, string> = {
  weapon: 'Arma',
  shield: 'Escudo',
  armor: 'Armadura',
  garment: 'Capa',
  footgear: 'Calçado',
  headgear: 'Cabeça',
  accessory: 'Acessório',
};

function mapEquipSlotToGroup(slot?: EquipSlot): EquipSlotFilter | null {
  if (!slot) return null;
  if (slot === 'headTop' || slot === 'headMid' || slot === 'headLow') return 'head';
  if (slot === 'acc1' || slot === 'acc2') return 'accessory';
  return slot;
}

function classifyWeaponSubType(item: ItemDef): Exclude<WeaponSubFilter, 'all'> | null {
  if (item.category !== 'equip' || item.equipSlot !== 'weapon') return null;
  const id = item.id;
  // Classic RO ID ranges accurately separate Katars, Spears, Books, Knuckles, Instruments & Whips
  if (id >= 1250 && id <= 1299) return 'katar';
  if (id >= 1400 && id <= 1499) return 'spear';
  if (id >= 1550 && id <= 1599) return 'book';
  if (id >= 1800 && id <= 1899) return 'knuckle';
  if (id >= 1900 && id <= 1949) return 'instrument';
  if (id >= 1950 && id <= 1999) return 'whip';

  switch (item.weaponType) {
    case 'dagger':
      return item.twoHanded ? 'katar' : 'dagger';
    case 'sword':
      return item.twoHanded ? 'sword_2h' : 'sword_1h';
    case 'axe':
      return 'axe';
    case 'mace':
      return 'mace';
    case 'rod':
      return 'rod';
    case 'bow':
      return 'bow';
    default:
      return null;
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function formatItemSnippet(item: ItemDef, cardSummary: string): string {
  if (cardSummary) return cardSummary;
  if (item.category === 'equip') {
    const parts: string[] = [];
    if (item.atk) parts.push(`ATK ${item.atk}`);
    if (item.matkBonusPct) parts.push(`MATK +${item.matkBonusPct}%`);
    if (item.def) parts.push(`DEF ${item.def}`);
    if (item.mdef) parts.push(`MDEF ${item.mdef}`);
    if (item.reqLevel && item.reqLevel > 1) parts.push(`Lv ${item.reqLevel}+`);
    if (parts.length > 0) return parts.join(' · ');
  }
  if (item.category === 'usable') {
    const parts: string[] = [];
    if (item.healHpMin) {
      parts.push(
        `HP +${item.healHpMin}${item.healHpMax && item.healHpMax !== item.healHpMin ? `~${item.healHpMax}` : ''}`
      );
    }
    if (item.healSpMin) {
      parts.push(
        `SP +${item.healSpMin}${item.healSpMax && item.healSpMax !== item.healSpMin ? `~${item.healSpMax}` : ''}`
      );
    }
    if (item.aspdBonusPct) parts.push(`ASPD +${item.aspdBonusPct}%`);
    if (parts.length > 0) return parts.join(' · ');
  }
  return item.description;
}

export function ItemSearchModal({
  open,
  account,
  selectedChar,
  expRate,
  dropRate,
  isTraveling = false,
  onClose,
  onToggleFavoriteItem,
  onOpenMapDetail,
  onTravelToMap,
}: ItemSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ItemFilterTab>('all');
  const [equipSlotFilter, setEquipSlotFilter] = useState<EquipSlotFilter>('all');
  const [weaponSubFilter, setWeaponSubFilter] = useState<WeaponSubFilter>('all');
  const [cardSlotFilter, setCardSlotFilter] = useState<CardSlotFilter>('all');
  const [page, setPage] = useState(1);
  const [detailItemId, setDetailItemId] = useState<number | null>(null);
  const [detailItemDropPct, setDetailItemDropPct] = useState<number | undefined>(undefined);
  const [detailMobId, setDetailMobId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setPage(1);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(id);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    if (listScrollRef.current) {
      listScrollRef.current.scrollTop = 0;
    }
  }, [open, query, activeTab, equipSlotFilter, weaponSubFilter, cardSlotFilter, page]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailItemId === null && detailMobId === null) {
        e.preventDefault();
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, detailItemId, detailMobId, onClose]);

  // Pre-index all items (item-only search scope: name, ID, description, card effect, category & slot)
  const indexedItems = useMemo<IndexedItemEntry[]>(() => {
    const dropStats = new Map<number, { count: number; hasBoss: boolean; topRate: number }>();

    for (const mob of Object.values(MONSTERS_DB)) {
      const isBoss = isEliteOrMvpMonster(mob);
      for (const d of mob.drops) {
        let st = dropStats.get(d.itemId);
        if (!st) {
          st = { count: 0, hasBoss: false, topRate: 0 };
          dropStats.set(d.itemId, st);
        }
        st.count += 1;
        if (isBoss) st.hasBoss = true;
        if (d.baseRate > st.topRate) st.topRate = d.baseRate;
      }
    }

    const categoryRank: Record<ItemCategory, number> = {
      equip: 0,
      card: 1,
      usable: 2,
      etc: 3,
    };

    return Object.values(ITEMS_DB)
      .map((item) => {
        const displayName = formatItemName(item);
        const cardDef = CARD_EFFECTS_DB[item.id];
        const cardSummary = cardDef?.summary ?? '';
        const cardSlot = item.category === 'card' ? (cardDef?.compoundSlot ?? null) : null;
        const weaponSubType = classifyWeaponSubType(item);
        const st = dropStats.get(item.id);
        const slotLabel = item.equipSlot ? EQUIP_SLOT_LABELS[item.equipSlot] : '';
        const weaponLabel = weaponSubType ? WEAPON_SUB_LABELS[weaponSubType] : '';
        const cardSlotLabel = cardSlot ? CARD_SLOT_SHORT_LABELS[cardSlot] : '';
        const npcCityCount = getItemNpcSellers(item.id).length;
        const searchNorm = normalizeText(
          [
            displayName,
            String(item.id),
            item.description,
            cardSummary,
            CATEGORY_LABELS[item.category],
            slotLabel,
            weaponLabel,
            cardSlotLabel,
          ].join(' ')
        );
        return {
          item,
          displayName,
          searchNorm,
          cardSummary,
          dropCount: st?.count ?? 0,
          hasBossDrop: st?.hasBoss ?? false,
          topDropRate: st?.topRate ?? 0,
          npcCityCount,
          slotGroup: item.category === 'equip' ? mapEquipSlotToGroup(item.equipSlot) : null,
          weaponSubType,
          cardSlot,
        };
      })
      .sort(
        (a, b) =>
          categoryRank[a.item.category] - categoryRank[b.item.category] ||
          a.displayName.localeCompare(b.displayName)
      );
  }, []);

  const favoriteSet = useMemo(
    () => new Set(account.favoriteItems ?? []),
    [account.favoriteItems]
  );

  const favoriteEntries = useMemo(() => {
    const ids = account.favoriteItems ?? [];
    if (ids.length === 0) return [];
    const byId = new Map(indexedItems.map((e) => [e.item.id, e]));
    return ids
      .map((id) => byId.get(id))
      .filter((e): e is IndexedItemEntry => Boolean(e));
  }, [account.favoriteItems, indexedItems]);

  // Step 1: filter by text query alone so every category tab & equip slot pill displays live matching counts
  const queryMatchedItems = useMemo(() => {
    const tokens = normalizeText(query)
      .split(/\s+/)
      .filter(Boolean);
    if (tokens.length === 0) return indexedItems;
    return indexedItems.filter((entry) =>
      tokens.every((tok) => entry.searchNorm.includes(tok))
    );
  }, [indexedItems, query]);

  const tabCounts = useMemo(() => {
    const counts: Record<ItemFilterTab, number> = {
      all: queryMatchedItems.length,
      favorites: 0,
      equip: 0,
      card: 0,
      usable: 0,
      etc: 0,
    };
    for (const entry of queryMatchedItems) {
      counts[entry.item.category] += 1;
      if (favoriteSet.has(entry.item.id)) counts.favorites += 1;
    }
    return counts;
  }, [queryMatchedItems, favoriteSet]);

  const equipSlotCounts = useMemo(() => {
    const counts: Record<EquipSlotFilter, number> = {
      all: 0,
      weapon: 0,
      shield: 0,
      armor: 0,
      garment: 0,
      footgear: 0,
      head: 0,
      accessory: 0,
      ammo: 0,
    };
    for (const entry of queryMatchedItems) {
      if (entry.item.category !== 'equip') continue;
      counts.all += 1;
      if (entry.slotGroup) {
        counts[entry.slotGroup] += 1;
      }
    }
    return counts;
  }, [queryMatchedItems]);

  const weaponSubCounts = useMemo(() => {
    const counts: Record<WeaponSubFilter, number> = {
      all: 0,
      dagger: 0,
      sword_1h: 0,
      sword_2h: 0,
      spear: 0,
      axe: 0,
      mace: 0,
      knuckle: 0,
      katar: 0,
      rod: 0,
      book: 0,
      bow: 0,
      instrument: 0,
      whip: 0,
    };
    for (const entry of queryMatchedItems) {
      if (entry.item.category !== 'equip' || entry.slotGroup !== 'weapon') continue;
      counts.all += 1;
      if (entry.weaponSubType) {
        counts[entry.weaponSubType] += 1;
      }
    }
    return counts;
  }, [queryMatchedItems]);

  const cardSlotCounts = useMemo(() => {
    const counts: Record<CardSlotFilter, number> = {
      all: 0,
      weapon: 0,
      shield: 0,
      armor: 0,
      garment: 0,
      footgear: 0,
      headgear: 0,
      accessory: 0,
    };
    for (const entry of queryMatchedItems) {
      if (entry.item.category !== 'card') continue;
      counts.all += 1;
      if (entry.cardSlot) {
        counts[entry.cardSlot] += 1;
      }
    }
    return counts;
  }, [queryMatchedItems]);

  // Step 2: apply active category tab + equipment slot / weapon subtype / card slot sub-filters
  const filteredItems = useMemo(() => {
    return queryMatchedItems.filter((entry) => {
      if (activeTab === 'favorites') return favoriteSet.has(entry.item.id);
      if (activeTab !== 'all' && entry.item.category !== activeTab) return false;
      if (activeTab === 'equip' && equipSlotFilter !== 'all') {
        if (entry.slotGroup !== equipSlotFilter) return false;
        if (equipSlotFilter === 'weapon' && weaponSubFilter !== 'all') {
          return entry.weaponSubType === weaponSubFilter;
        }
      }
      if (activeTab === 'card' && cardSlotFilter !== 'all') {
        return entry.cardSlot === cardSlotFilter;
      }
      return true;
    });
  }, [
    queryMatchedItems,
    activeTab,
    equipSlotFilter,
    weaponSubFilter,
    cardSlotFilter,
    favoriteSet,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (!open) return null;

  const tabs: { id: ItemFilterTab; label: string }[] = [
    { id: 'all', label: `Todos (${tabCounts.all})` },
    { id: 'favorites', label: `Favoritos (${tabCounts.favorites})` },
    { id: 'equip', label: `Equipamentos (${tabCounts.equip})` },
    { id: 'card', label: `Cartas (${tabCounts.card})` },
    { id: 'usable', label: `Consumíveis (${tabCounts.usable})` },
    { id: 'etc', label: `Etc / Loot (${tabCounts.etc})` },
  ];

  const renderItemCard = (entry: IndexedItemEntry) => {
    const { item, displayName } = entry;
    const isFav = favoriteSet.has(item.id);
    const snippet = formatItemSnippet(item, entry.cardSummary);
    return (
      <div
        key={item.id}
        className={`group relative flex items-center gap-2.5 rounded-md border p-2.5 transition hover:brightness-115 ${getItemCategorySurfaceClass(
          item.category
        )}`}
      >
        <button
          type="button"
          onClick={() => {
            roAudio.playUiOpen();
            setDetailMobId(null);
            setDetailItemDropPct(undefined);
            setDetailItemId(item.id);
          }}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/45 bg-[#120e0a]">
            <img
              src={item.icon}
              alt={displayName}
              referrerPolicy="no-referrer"
              className="h-7 w-7 object-contain [image-rendering:pixelated]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className={`truncate text-xs font-extrabold group-hover:underline ${getItemCategoryNameClass(
                  item.category
                )}`}
              >
                {displayName}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[10.5px] text-[#c8b99f]">{snippet}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono-num text-[10px] text-[#9e8d72]">
              <span>
                {entry.weaponSubType
                  ? WEAPON_SUB_LABELS[entry.weaponSubType]
                  : entry.cardSlot
                    ? `Carta · ${CARD_SLOT_SHORT_LABELS[entry.cardSlot]}`
                    : CATEGORY_SHORT[item.category]}
              </span>
              <span>·</span>
              <span className="text-[#fde68a]">{item.sellPrice.toLocaleString()}z</span>
              {entry.npcCityCount > 0 && (
                <>
                  <span>·</span>
                  <span className="font-bold text-sky-300">NPC</span>
                </>
              )}
              {entry.dropCount > 0 && (
                <>
                  <span>·</span>
                  <span className={entry.hasBossDrop ? 'font-bold text-red-300' : 'text-emerald-300'}>
                    {entry.dropCount} {entry.dropCount === 1 ? 'monstro' : 'monstros'}
                    {entry.hasBossDrop ? ' (Boss)' : ''}
                  </span>
                </>
              )}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#9c8b70] group-hover:text-[#fef08a]" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavoriteItem(item.id);
          }}
          aria-label={isFav ? `Remover ${displayName} dos favoritos` : `Favoritar ${displayName}`}
          title={isFav ? 'Remover dos favoritos' : 'Favoritar item'}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded border transition cursor-pointer ${
            isFav
              ? 'border-rose-400/70 bg-[#331620] text-rose-300 hover:border-rose-300'
              : 'border-[#c8a15a]/30 bg-[#16110c] text-[#8d7c63] hover:border-rose-300/60 hover:text-rose-200'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-rose-400 text-rose-300' : ''}`} />
        </button>
      </div>
    );
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pesquisar itens, equipamentos e cartas"
        className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 p-2 sm:p-4"
        onClick={() => {
          roAudio.playUiClose();
          onClose();
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#d4b06b] bg-[#16110c] text-[#f5efe6] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#c8a15a]/35 bg-[#211912] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded border border-[#f0c774]/55 bg-[#2e2215] text-[#fef08a]">
                <Package className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-extrabold tracking-wide text-[#fff4de] sm:text-base">
                  Pesquisa de Itens
                </h2>
                <p className="text-[11px] text-[#b9a78a]">
                  Busque equipamentos, cartas, consumíveis e loots · Clique para ver NPCs e monstros que dropam
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onClose();
              }}
              aria-label="Fechar pesquisa de itens"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Search, Category Tabs & Equipment Slot Sub-Filter */}
          <div className="space-y-2.5 border-b border-[#c8a15a]/25 bg-[#1b140e] px-4 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#b9a78a]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar item, equipamento, carta ou efeito (ex: Clip, Katana, Gakkung, Hydra Card)..."
                className="w-full rounded-md border border-[#c8a15a]/45 bg-[#120e0a] py-2 pr-9 pl-9 text-xs text-[#fff4de] placeholder-[#8f7e64] outline-none transition focus:border-[#fef08a]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPage(1);
                  }}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#b9a78a] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Primary Category Tabs with Live Matching Counts */}
            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                const isFavTab = tab.id === 'favorites';
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setActiveTab(tab.id);
                      if (tab.id !== 'equip') {
                        setEquipSlotFilter('all');
                        setWeaponSubFilter('all');
                      }
                      if (tab.id !== 'card') {
                        setCardSlotFilter('all');
                      }
                      setPage(1);
                    }}
                    className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? isFavTab
                          ? 'border-rose-400 bg-[#3a1824] text-rose-100'
                          : 'border-[#fef08a] bg-[#362816] text-[#fef08a]'
                        : 'border-[#c8a15a]/30 bg-[#140f0b] text-[#b9a78a] hover:border-[#c8a15a]/70 hover:text-[#fff4de]'
                    }`}
                  >
                    {isFavTab && (
                      <Heart
                        className={`h-3 w-3 ${
                          favoriteEntries.length > 0 ? 'fill-rose-400 text-rose-300' : ''
                        }`}
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Secondary Equipment Slot Sub-Filter Row */}
            {activeTab === 'equip' && (
              <div className="flex flex-wrap items-center gap-1 border-t border-[#c8a15a]/20 pt-2">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#9c8b70]">
                  Slot:
                </span>
                {EQUIP_SLOT_FILTER_DEFS.map((slotDef) => {
                  const active = equipSlotFilter === slotDef.id;
                  const count = equipSlotCounts[slotDef.id];
                  return (
                    <button
                      key={slotDef.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        setEquipSlotFilter(slotDef.id);
                        if (slotDef.id !== 'weapon') {
                          setWeaponSubFilter('all');
                        }
                        setPage(1);
                      }}
                      className={`rounded border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
                        active
                          ? 'border-sky-300 bg-[#122a44] text-sky-100'
                          : 'border-sky-400/25 bg-[#120e0a] text-[#a8b8cb] hover:border-sky-300/60 hover:text-sky-100'
                      }`}
                    >
                      {slotDef.label} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tertiary Weapon Subtype Filter Row (Equipamentos > Arma) */}
            {activeTab === 'equip' && equipSlotFilter === 'weapon' && (
              <div className="flex flex-wrap items-center gap-1 border-t border-amber-400/20 pt-2">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
                  Tipo de Arma:
                </span>
                {WEAPON_SUB_FILTER_DEFS.map((wDef) => {
                  const active = weaponSubFilter === wDef.id;
                  const count = weaponSubCounts[wDef.id];
                  return (
                    <button
                      key={wDef.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        setWeaponSubFilter(wDef.id);
                        setPage(1);
                      }}
                      className={`rounded border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
                        active
                          ? 'border-amber-300 bg-[#3a2610] text-amber-100'
                          : 'border-amber-400/25 bg-[#120e0a] text-[#d6be93] hover:border-amber-300/60 hover:text-amber-100'
                      }`}
                    >
                      {wDef.label} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Secondary Card Equipment Slot Sub-Filter Row (Cartas) */}
            {activeTab === 'card' && (
              <div className="flex flex-wrap items-center gap-1 border-t border-purple-400/20 pt-2">
                <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-purple-300/80">
                  Equipa em:
                </span>
                {CARD_SLOT_FILTER_DEFS.map((cDef) => {
                  const active = cardSlotFilter === cDef.id;
                  const count = cardSlotCounts[cDef.id];
                  return (
                    <button
                      key={cDef.id}
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        setCardSlotFilter(cDef.id);
                        setPage(1);
                      }}
                      className={`rounded border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
                        active
                          ? 'border-purple-300 bg-[#2b173d] text-purple-100'
                          : 'border-purple-400/25 bg-[#120e0a] text-[#cbb6e2] hover:border-purple-300/60 hover:text-purple-100'
                      }`}
                    >
                      {cDef.label} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Results List */}
          <div ref={listScrollRef} className="min-h-0 flex-1 overflow-y-auto p-4">
            {/* Quick Favorites Pinned Strip when browsing All with empty query */}
            {activeTab === 'all' && !query.trim() && favoriteEntries.length > 0 && (
              <div className="mb-4 rounded-md border border-rose-400/35 bg-[#221318] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-rose-200">
                    <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-300" />
                    <span>Itens Favoritos ({favoriteEntries.length})</span>
                  </div>
                  {favoriteEntries.length > 4 && (
                    <button
                      type="button"
                      onClick={() => {
                        roAudio.playUiTab();
                        setActiveTab('favorites');
                        setPage(1);
                      }}
                      className="text-[10.5px] font-bold text-rose-300 hover:underline cursor-pointer"
                    >
                      Ver todos →
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {favoriteEntries.slice(0, 4).map((entry) => renderItemCard(entry))}
                </div>
              </div>
            )}

            {pageItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-[#c8a15a]/25 bg-[#120e0a] px-6 py-12 text-center">
                <Sparkles className="h-7 w-7 text-[#8e7c62]" />
                <p className="mt-2 text-sm font-bold text-[#e5d8c3]">
                  {activeTab === 'favorites'
                    ? 'Nenhum item favoritado ainda'
                    : 'Nenhum item encontrado'}
                </p>
                <p className="mt-1 text-xs text-[#9c8b70]">
                  {activeTab === 'favorites'
                    ? 'Clique no coração em qualquer item para adicioná-lo aos seus favoritos.'
                    : 'Tente outro nome de item, equipamento, carta ou efeito.'}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-2.5 flex items-center justify-between text-[11px] text-[#b9a78a]">
                  <span>
                    Mostrando{' '}
                    <strong className="font-mono-num text-[#fff4de]">
                      {(safePage - 1) * PAGE_SIZE + 1}–
                      {Math.min(safePage * PAGE_SIZE, filteredItems.length)}
                    </strong>{' '}
                    de{' '}
                    <strong className="font-mono-num text-[#fff4de]">
                      {filteredItems.length}
                    </strong>{' '}
                    itens
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {pageItems.map((entry) => renderItemCard(entry))}
                </div>
              </>
            )}
          </div>

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 border-t border-[#c8a15a]/30 bg-[#1d1610] px-4 py-2.5 text-xs">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  roAudio.playUiClick();
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="rounded border border-[#c8a15a]/40 bg-[#140f0b] px-3 py-1 font-bold text-[#e5d8c3] transition hover:border-[#fef08a] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                ← Anterior
              </button>
              <span className="font-mono-num text-[11px] font-bold text-[#cbb89a]">
                Página {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  roAudio.playUiClick();
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="rounded border border-[#c8a15a]/40 bg-[#140f0b] px-3 py-1 font-bold text-[#e5d8c3] transition hover:border-[#fef08a] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
              >
                Próxima →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Linked Item Detail Modal -> clicks on monster open MonsterDetailModal, clicks on NPC city travel or open MapSearchModal */}
      <ItemDetailModal
        itemId={detailItemId}
        dropRatePct={detailItemDropPct}
        dropRate={dropRate}
        isFavorite={detailItemId !== null && favoriteSet.has(detailItemId)}
        onToggleFavorite={onToggleFavoriteItem}
        currentMapId={account.currentMapId}
        unlockedMaps={account.unlockedMaps}
        isTraveling={isTraveling}
        onTravelToMap={
          onTravelToMap
            ? (mapId) => {
                setDetailItemId(null);
                setDetailMobId(null);
                onTravelToMap(mapId);
                onClose();
              }
            : undefined
        }
        onSelectMap={(mapId) => {
          setDetailItemId(null);
          setDetailMobId(null);
          onClose();
          onOpenMapDetail(mapId);
        }}
        onSelectMonster={(mobId) => {
          setDetailItemId(null);
          setDetailMobId(mobId);
        }}
        onClose={() => {
          setDetailItemId(null);
          setDetailItemDropPct(undefined);
        }}
      />

      {/* Linked Monster Detail Modal -> clicks on drops open ItemDetailModal, clicks on maps open MapSearchModal */}
      <MonsterDetailModal
        mobId={detailMobId}
        selectedChar={selectedChar}
        expRate={expRate}
        dropRate={dropRate}
        bestiaryEntry={detailMobId !== null ? account.bestiary[detailMobId] : null}
        onSelectItem={(itemId, effRate) => {
          setDetailMobId(null);
          setDetailItemDropPct(effRate);
          setDetailItemId(itemId);
        }}
        onSelectMap={(mapId) => {
          setDetailMobId(null);
          setDetailItemId(null);
          onClose();
          onOpenMapDetail(mapId);
        }}
        onClose={() => setDetailMobId(null)}
      />
    </>
  );
}
