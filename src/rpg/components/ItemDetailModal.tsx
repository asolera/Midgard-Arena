import { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { roAudio } from '../../game/audio';
import { CARD_EFFECTS_DB, CardCompoundSlot } from '../cards';
import { ITEMS_DB, JOB_META, MONSTERS_DB } from '../database';
import { EquipSlot, ItemCategory, RoElement, WeaponType } from '../types';

interface ItemDetailModalProps {
  itemId: number | null;
  onClose: () => void;
  quantity?: number;
  dropRatePct?: number;
  extraNote?: string;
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

export function ItemDetailModal({
  itemId,
  onClose,
  quantity,
  dropRatePct,
  extraNote,
}: ItemDetailModalProps) {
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
    const list: { mobId: number; name: string; level: number; rate: number }[] = [];
    for (const mob of Object.values(MONSTERS_DB)) {
      for (const drop of mob.drops) {
        if (drop.itemId === itemId) {
          list.push({ mobId: mob.id, name: mob.name, level: mob.level, rate: drop.baseRate });
          break;
        }
      }
    }
    return list.sort((a, b) => b.rate - a.rate || a.level - b.level).slice(0, 6);
  }, [itemId]);

  if (!item) return null;

  const bonusEntries = item.bonusStats
    ? (Object.entries(item.bonusStats) as [string, number][]).filter(([, v]) => Boolean(v))
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detalhes de ${item.name}`}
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
        <div className="flex items-start justify-between gap-3 border-b border-[#c8a15a]/35 bg-[#221a12] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-[#c8a15a]/55 bg-[#120e0b]">
              <img
                src={item.icon}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="h-8 w-8 object-contain [image-rendering:pixelated]"
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-extrabold leading-tight text-[#fff4de]">
                {item.name}
                {item.slots && item.slots > 0 ? ` [${item.slots}]` : ''}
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
                      Drop {dropRatePct < 1 ? dropRatePct.toFixed(2) : dropRatePct % 1 === 0 ? dropRatePct.toFixed(0) : dropRatePct.toFixed(1)}%
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              roAudio.playUiClose();
              onClose();
            }}
            aria-label="Fechar detalhes do item"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#18120c] text-[#d6be93] transition hover:border-[#fef08a] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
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
                {item.ammoElement && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-sans text-[#a89578]">Elemento</dt>
                    <dd className="font-semibold text-amber-200">{ELEMENT_LABELS[item.ammoElement]}</dd>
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

              {(bonusEntries.length > 0 || item.bonusHp || item.bonusSp || item.bonusFlee) && (
                <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-num text-[11px] font-bold text-emerald-300">
                  {bonusEntries.map(([stat, val]) => (
                    <span key={stat}>
                      {stat.toUpperCase()} {val > 0 ? `+${val}` : val}
                    </span>
                  ))}
                  {item.bonusHp ? <span>Max HP +{item.bonusHp}</span> : null}
                  {item.bonusSp ? <span>Max SP +{item.bonusSp}</span> : null}
                  {item.bonusFlee ? <span>FLEE +{item.bonusFlee}</span> : null}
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
            {item.buyPrice !== undefined && item.buyPrice > 0 && (
              <span>
                Compra NPC:{' '}
                <strong className="text-[#fff4de]">{item.buyPrice.toLocaleString()}z</strong>
              </span>
            )}
          </div>

          {/* Notable Monster Sources */}
          {droppedByMobs.length > 0 && (
            <div className="border-t border-[#c8a15a]/25 pt-3">
              <div className="mb-1.5 text-[11px] font-bold text-[#f0c774]">
                Dropado por (taxa base 1x)
              </div>
              <div className="space-y-1">
                {droppedByMobs.map((src) => (
                  <div
                    key={src.mobId}
                    className="flex items-center justify-between gap-2 text-[11px] text-[#d9ccb8]"
                  >
                    <span className="truncate">
                      {src.name}{' '}
                      <span className="font-mono-num text-[#9b896e]">(Lv {src.level})</span>
                    </span>
                    <span className="font-mono-num shrink-0 font-bold text-[#fde68a]">
                      {src.rate < 1 ? `${src.rate.toFixed(2)}%` : `${src.rate}%`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
