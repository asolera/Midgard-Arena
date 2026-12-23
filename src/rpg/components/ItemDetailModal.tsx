import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Heart, Store, X } from 'lucide-react';
import { roAudio } from '../../game/audio';
import { CARD_EFFECTS_DB, CardCompoundSlot } from '../cards';
import {
  ITEMS_DB,
  JOB_META,
  MONSTERS_DB,
  getItemNpcSellers,
  isEliteOrMvpMonster,
} from '../database';
import { EquipSlot, ItemCategory, RoElement, WeaponType } from '../types';
import { formatItemName } from './itemCategoryStyles';
import { MonsterSpritePreview } from './MonsterSpritePreview';

interface ItemDetailModalProps {
  itemId: number | null;
  onClose: () => void;
  quantity?: number;
  dropRatePct?: number;
  dropRate?: number;
  extraNote?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (itemId: number) => void;
  onSelectMonster?: (mobId: number) => void;
  currentMapId?: string;
  unlockedMaps?: string[];
  isTraveling?: boolean;
  onTravelToMap?: (mapId: string) => void;
  onSelectMap?: (mapId: string) => void;
}

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  usable: 'Consumível',
  equip: 'Equipamento',
  card: 'Carta',
  etc: 'Etc / Loot',
};

const SLOT_LABELS: Record<EquipSlot, string> = {
  headTop: 'Cabeça (Topo)',
  headMid: 'Cabeça (Meio)',
  headLow: 'Cabeça (Baixo)',
  weapon: 'Arma',
  ammo: 'Munição',
  shield: 'Escudo',
  armor: 'Armadura',
  garment: 'Capa',
  footgear: 'Calçado',
  acc1: 'Acessório',
  acc2: 'Acessório',
};

const CARD_SLOT_LABELS: Record<CardCompoundSlot, string> = {
  weapon: 'Arma',
  shield: 'Escudo',
  armor: 'Armadura',
  garment: 'Capa',
  footgear: 'Calçado',
  headgear: 'Cabeça',
  accessory: 'Acessório',
};

const WEAPON_LABELS: Record<WeaponType, string> = {
  unarmed: 'Desarmado',
  dagger: 'Adaga',
  sword: 'Espada',
  mace: 'Maça',
  bow: 'Arco',
  rod: 'Cajado',
  axe: 'Machado',
};

const ELEMENT_LABELS: Record<RoElement, string> = {
  neutral: 'Neutro',
  water: 'Água',
  earth: 'Terra',
  fire: 'Fogo',
  wind: 'Vento',
  poison: 'Veneno',
  holy: 'Sagrado',
  shadow: 'Sombrio',
  ghost: 'Fantasma',
  undead: 'Morto-Vivo',
};

function formatDropPct(pct: number): string {
  if (pct <= 0) return '0%';
  if (pct < 0.1) return `${pct.toFixed(2)}%`;
  if (pct < 1) return `${pct.toFixed(2)}%`;
  if (pct >= 100) return '100%';
  return pct % 1 === 0 ? `${pct.toFixed(0)}%` : `${pct.toFixed(1)}%`;
}

export function ItemDetailModal({
  itemId,
  onClose,
  quantity,
  dropRatePct,
  dropRate = 1,
  extraNote,
  isFavorite = false,
  onToggleFavorite,
  onSelectMonster,
  currentMapId,
  unlockedMaps,
  isTraveling = false,
  onTravelToMap,
  onSelectMap,
}: ItemDetailModalProps) {
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const npcScrollRef = useRef<HTMLDivElement | null>(null);
  const mobsScrollRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (itemId === null) return;
    if (bodyScrollRef.current) bodyScrollRef.current.scrollTop = 0;
    if (npcScrollRef.current) npcScrollRef.current.scrollTop = 0;
    if (mobsScrollRef.current) mobsScrollRef.current.scrollTop = 0;
  }, [itemId]);

  useEffect(() => {
    if (itemId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        roAudio.playUiClose();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [itemId, onClose]);

  const item = itemId !== null ? ITEMS_DB[itemId] : null;
  const cardDef = itemId !== null ? CARD_EFFECTS_DB[itemId] : undefined;

  const droppedByMobs = useMemo(() => {
    if (itemId === null) return [];
    const list: {
      mobId: number;
      name: string;
      level: number;
      baseRate: number;
      effectiveRate: number;
      isMvp: boolean;
      isElite: boolean;
    }[] = [];
    for (const mob of Object.values(MONSTERS_DB)) {
      for (const drop of mob.drops) {
        if (drop.itemId === itemId) {
          const isMvp = mob.behavior.includes('MVP Boss');
          const isElite = !isMvp && isEliteOrMvpMonster(mob);
          list.push({
            mobId: mob.id,
            name: mob.name,
            level: mob.level,
            baseRate: drop.baseRate,
            effectiveRate: Math.min(100, drop.baseRate * Math.max(1, dropRate)),
            isMvp,
            isElite,
          });
          break;
        }
      }
    }
    return list.sort((a, b) => b.baseRate - a.baseRate || a.level - b.level);
  }, [itemId, dropRate]);

  const npcSellers = useMemo(
    () => (itemId !== null ? getItemNpcSellers(itemId) : []),
    [itemId]
  );

  const unlockedSet = useMemo(
    () => new Set(unlockedMaps ?? []),
    [unlockedMaps]
  );

  if (!item) return null;

  const displayName = formatItemName(item);

  const bonusEntries = item.bonusStats
    ? (Object.entries(item.bonusStats) as [string, number][]).filter(([, v]) => Boolean(v))
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${displayName}`}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 sm:p-4"
      onClick={() => {
        roAudio.playUiClose();
        onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-lg border-2 border-[#d4b06b] bg-[#18130e] text-[#f5efe6] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2.5 border-b border-[#c8a15a]/35 bg-[#221a12] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-[#c8a15a]/55 bg-[#120e0b]">
              <img
                src={item.icon}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 object-contain [image-rendering:pixelated]"
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-extrabold leading-tight text-[#fff4de]">
                {displayName}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#cbb89a]">
                <span>{CATEGORY_LABELS[item.category]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">Peso {item.weight}</span>
                {quantity !== undefined && quantity > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num font-bold text-[#fde68a]">x{quantity}</span>
                  </>
                )}
                {dropRatePct !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num font-bold text-emerald-300">
                      Drop {formatDropPct(dropRatePct)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(item.id)}
                aria-label={isFavorite ? 'Remover item dos favoritos' : 'Favoritar item'}
                title={isFavorite ? 'Remover dos favoritos' : 'Favoritar item'}
                className={`flex h-10 w-10 items-center justify-center rounded border transition cursor-pointer ${
                  isFavorite
                    ? 'border-rose-400/75 bg-[#331620] text-rose-300 hover:border-rose-300'
                    : 'border-[#c8a15a]/40 bg-[#18120c] text-[#b9a78a] hover:border-rose-300/70 hover:text-rose-200'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-400 text-rose-300' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                roAudio.playUiClose();
                onClose();
              }}
              aria-label="Fechar detalhes do item"
              className="flex h-10 w-10 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          ref={bodyScrollRef}
          key={item.id}
          className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 text-xs"
        >
          {/* Description */}
          <p className="leading-relaxed text-[#e5d8c3]">{item.description}</p>

          {extraNote && (
            <p className="text-[11px] font-semibold text-amber-200">{extraNote}</p>
          )}

          {/* Card Effect */}
          {cardDef && (
            <div className="border-t border-[#c8a15a]/25 pt-3">
              <div className="text-[11px] font-bold text-[#f0c774]">
                Efeito da Carta · Encaixe: {CARD_SLOT_LABELS[cardDef.compoundSlot]}
              </div>
              <p className="mt-1 font-semibold text-[#fef08a]">{cardDef.summary}</p>
            </div>
          )}

          {/* Equipment Attributes */}
          {item.category === 'equip' && (
            <div className="border-t border-[#c8a15a]/25 pt-3">
              <div className="mb-2 text-[11px] font-bold text-[#f0c774]">
                Atributos do Equipamento
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono-num text-xs">
                {item.equipSlot && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Slot</dt>
                    <dd className="font-semibold text-[#fff4de]">{SLOT_LABELS[item.equipSlot]}</dd>
                  </div>
                )}
                {item.weaponType && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Tipo</dt>
                    <dd className="font-semibold text-[#fff4de]">
                      {WEAPON_LABELS[item.weaponType]}
                      {item.twoHanded ? ' (2M)' : ''}
                    </dd>
                  </div>
                )}
                {item.weaponLevel !== undefined && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Nível Arma</dt>
                    <dd className="font-semibold text-[#fff4de]">Nv {item.weaponLevel}</dd>
                  </div>
                )}
                {item.atk !== undefined && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">ATK</dt>
                    <dd className="font-bold text-[#fde68a]">{item.atk}</dd>
                  </div>
                )}
                {item.matkBonusPct !== undefined && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">MATK</dt>
                    <dd className="font-bold text-sky-300">+{item.matkBonusPct}%</dd>
                  </div>
                )}
                {item.def !== undefined && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">DEF</dt>
                    <dd className="font-bold text-emerald-300">{item.def}</dd>
                  </div>
                )}
                {item.mdef !== undefined && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">MDEF</dt>
                    <dd className="font-bold text-sky-300">{item.mdef}</dd>
                  </div>
                )}
                {(item.ammoElement || item.weaponElement) && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Elemento</dt>
                    <dd className="font-semibold text-amber-200">
                      {ELEMENT_LABELS[(item.ammoElement ?? item.weaponElement)!]}
                    </dd>
                  </div>
                )}
                {item.slots !== undefined && item.slots > 0 && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Slots</dt>
                    <dd className="font-semibold text-[#fff4de]">{item.slots}</dd>
                  </div>
                )}
                {item.reqLevel !== undefined && item.reqLevel > 1 && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Nível mín.</dt>
                    <dd className="font-semibold text-[#fff4de]">Lv {item.reqLevel}</dd>
                  </div>
                )}
              </dl>

              {(bonusEntries.length > 0 ||
                item.bonusAtk ||
                item.bonusHp ||
                item.bonusSp ||
                item.bonusHpPct ||
                item.bonusSpPct ||
                item.bonusFlee ||
                item.bonusHit ||
                item.bonusCrit ||
                item.bonusPerfectDodge) && (
                <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-num text-[11px] font-bold text-emerald-300">
                  {bonusEntries.map(([stat, val]) => (
                    <span key={stat}>
                      {stat.toUpperCase()} {val > 0 ? `+${val}` : val}
                    </span>
                  ))}
                  {item.bonusAtk ? <span>ATK +{item.bonusAtk}</span> : null}
                  {item.bonusHp ? <span>Max HP +{item.bonusHp}</span> : null}
                  {item.bonusSp ? <span>Max SP +{item.bonusSp}</span> : null}
                  {item.bonusHpPct ? <span>Max HP +{item.bonusHpPct}%</span> : null}
                  {item.bonusSpPct ? <span>Max SP +{item.bonusSpPct}%</span> : null}
                  {item.bonusFlee ? <span>FLEE +{item.bonusFlee}</span> : null}
                  {item.bonusHit ? <span>HIT +{item.bonusHit}</span> : null}
                  {item.bonusCrit ? <span>CRIT +{item.bonusCrit}</span> : null}
                  {item.bonusPerfectDodge ? (
                    <span>Esq. Perfeita +{item.bonusPerfectDodge}</span>
                  ) : null}
                </div>
              )}

              {item.allowedJobs && item.allowedJobs.length > 0 && (
                <div className="mt-2.5 text-[11px] text-[#b9a78a]">
                  <span className="font-semibold text-[#d6be93]">Classes: </span>
                  {item.allowedJobs.map((j) => JOB_META[j]?.name ?? j).join(', ')}
                </div>
              )}
            </div>
          )}

          {/* Usable Effects */}
          {item.category === 'usable' &&
            (item.healHpMin || item.healSpMin || item.aspdBonusPct) && (
              <div className="border-t border-[#c8a15a]/25 pt-3">
                <div className="mb-1.5 text-[11px] font-bold text-[#f0c774]">Efeito ao Usar</div>
                <div className="space-y-1 font-mono-num text-xs">
                  {item.healHpMin !== undefined && (
                    <div className="text-emerald-300">
                      Recupera HP: {item.healHpMin}
                      {item.healHpMax && item.healHpMax !== item.healHpMin
                        ? ` – ${item.healHpMax}`
                        : ''}
                    </div>
                  )}
                  {item.healSpMin !== undefined && (
                    <div className="text-sky-300">
                      Recupera SP: {item.healSpMin}
                      {item.healSpMax && item.healSpMax !== item.healSpMin
                        ? ` – ${item.healSpMax}`
                        : ''}
                    </div>
                  )}
                  {item.aspdBonusPct !== undefined && (
                    <div className="text-[#fde68a]">
                      ASPD +{item.aspdBonusPct}% por{' '}
                      {Math.round((item.buffDurationSec ?? 1800) / 60)} min
                    </div>
                  )}
                </div>
              </div>
            )}

          {/* Economy */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/25 pt-3 font-mono-num text-[11px] text-[#cbb89a]">
            <span>
              Venda NPC:{' '}
              <strong className="text-[#fde68a]">{item.sellPrice.toLocaleString()}z</strong>
            </span>
            {npcSellers.length > 0 && (
              <span>
                Compra NPC:{' '}
                <strong className="text-emerald-300">
                  {npcSellers[0].buyPrice.toLocaleString()}z
                </strong>
              </span>
            )}
          </div>

          {/* NPC Cities Selling This Item (with Direct Travel / Map View) */}
          {npcSellers.length > 0 && (
            <div className="border-t border-[#c8a15a]/25 pt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
                  <Store className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Vendido em NPC ({npcSellers.length}{' '}
                    {npcSellers.length === 1 ? 'cidade' : 'cidades'})
                  </span>
                </span>
                {(onTravelToMap || onSelectMap) && (
                  <span className="text-[10px] text-[#a89578]">Clique para ir</span>
                )}
              </div>
              <div ref={npcScrollRef} className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
                {npcSellers.map((seller) => {
                  const isHere = currentMapId === seller.mapId;
                  const isUnlocked = unlockedSet.has(seller.mapId);
                  const canDirectTravel = !isHere && isUnlocked && Boolean(onTravelToMap);
                  const canOpenMap = !isHere && !canDirectTravel && Boolean(onSelectMap);
                  const isClickable = canDirectTravel || canOpenMap;

                  const content = (
                    <>
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded border border-sky-400/45 bg-[#0a0806]">
                        <img
                          src={seller.minimapUrl}
                          alt={`Minimapa ${seller.mapName}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="truncate text-xs font-extrabold text-[#fff4de] group-hover:text-[#fef08a]">
                          {seller.mapName}
                        </div>
                        <div className="truncate text-[10px] text-[#a89578]">
                          {seller.npcName} ·{' '}
                          <span className="font-mono-num font-bold text-[#fde68a]">
                            {seller.buyPrice.toLocaleString()}z
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {isHere ? (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-400/45 bg-emerald-950/70 px-2 py-1 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Aqui
                          </span>
                        ) : canDirectTravel ? (
                          <span className="inline-flex items-center gap-1 rounded border border-sky-400/60 bg-sky-950/70 px-2 py-1 text-[10px] font-extrabold text-sky-200 group-hover:bg-sky-800/80 group-hover:text-white">
                            Ir
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        ) : canOpenMap ? (
                          <span className="inline-flex items-center gap-1 rounded border border-[#c8a15a]/45 bg-[#241b12] px-2 py-1 text-[10px] font-bold text-[#f0c774] group-hover:border-[#fef08a]">
                            Ver Cidade
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                    </>
                  );

                  if (isClickable) {
                    return (
                      <button
                        key={seller.mapId}
                        type="button"
                        disabled={isTraveling}
                        onClick={() => {
                          roAudio.playUiClick();
                          if (canDirectTravel && onTravelToMap) {
                            onTravelToMap(seller.mapId);
                            onClose();
                          } else if (onSelectMap) {
                            onSelectMap(seller.mapId);
                          }
                        }}
                        className="group flex w-full items-center gap-2.5 rounded border border-sky-400/35 bg-[#101c2a] px-2 py-1.5 transition hover:border-sky-300 hover:bg-[#16273b] disabled:opacity-50 cursor-pointer"
                      >
                        {content}
                      </button>
                    );
                  }

                  return (
                    <div
                      key={seller.mapId}
                      className={`flex items-center gap-2.5 rounded border px-2 py-1.5 ${
                        isHere
                          ? 'border-emerald-400/45 bg-emerald-950/25'
                          : 'border-sky-400/30 bg-[#101c2a]'
                      }`}
                    >
                      {content}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Monster Drop Sources with Sprite Icons, Red MVP/Elite Highlighting & Clickable Links */}
          {droppedByMobs.length > 0 && (
            <div className="border-t border-[#c8a15a]/25 pt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#f0c774]">
                  Dropado por ({droppedByMobs.length})
                  {dropRate > 1 ? ` · Drop ${dropRate}x` : ' · taxa 1x'}
                </span>
                {onSelectMonster && (
                  <span className="text-[10px] text-[#a89578]">Clique no monstro</span>
                )}
              </div>
              <div ref={mobsScrollRef} className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
                {droppedByMobs.map((src) => {
                  const isBoss = src.isMvp || src.isElite;
                  const rowClasses = isBoss
                    ? 'border-red-500/50 bg-[#271114] hover:border-red-400 hover:bg-[#33161a]'
                    : 'border-[#c8a15a]/25 bg-[#1e1711] hover:border-[#f0c774]/70 hover:bg-[#2a2017]';

                  const inner = (
                    <>
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border ${
                          isBoss
                            ? 'border-red-500/45 bg-[#1a0b0d]'
                            : 'border-[#c8a15a]/30 bg-[#120e0b]'
                        }`}
                      >
                        <MonsterSpritePreview mobId={src.mobId} size={34} animated={false} />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`truncate text-xs font-extrabold ${
                              isBoss
                                ? 'text-red-300'
                                : onSelectMonster
                                  ? 'text-[#fff4de] underline decoration-[#c8a15a]/45 underline-offset-2 group-hover:text-[#fef08a]'
                                  : 'text-[#fff4de]'
                            }`}
                          >
                            {src.name}
                          </span>
                          {src.isMvp && (
                            <span className="rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-black tracking-wide text-white">
                              MVP
                            </span>
                          )}
                          {src.isElite && (
                            <span className="rounded bg-red-700/90 px-1.5 py-0.5 text-[9px] font-black tracking-wide text-red-100">
                              MINI-BOSS
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num text-[10px] text-[#a89578]">
                          Lv {src.level}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <span
                          className={`font-mono-num text-xs font-extrabold ${
                            isBoss ? 'text-red-200' : 'text-[#fde68a]'
                          }`}
                        >
                          {formatDropPct(src.effectiveRate)}
                        </span>
                        {onSelectMonster && (
                          <ChevronRight
                            className={`h-3.5 w-3.5 ${
                              isBoss ? 'text-red-300/80' : 'text-[#b9a78a]'
                            }`}
                          />
                        )}
                      </div>
                    </>
                  );

                  if (onSelectMonster) {
                    return (
                      <button
                        key={src.mobId}
                        type="button"
                        onClick={() => {
                          roAudio.playUiOpen();
                          onSelectMonster(src.mobId);
                        }}
                        className={`group flex w-full items-center gap-2.5 rounded border px-2 py-1.5 transition cursor-pointer ${rowClasses}`}
                      >
                        {inner}
                      </button>
                    );
                  }

                  return (
                    <div
                      key={src.mobId}
                      className={`flex items-center gap-2.5 rounded border px-2 py-1.5 ${rowClasses}`}
                    >
                      {inner}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
