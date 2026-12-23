import { ArrowRight, CheckCircle2, Flame, Minus, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { cardsEqual, normalizeCardList } from '../cards';
import { getBaseFirstJob, ITEMS_DB } from '../database';
import {
  canEquipItem,
  computeRpgDerivedStats,
  estimateCharacterDps,
  formatItemWithRefine,
  isTwoHandedWeapon,
} from '../formulas';
import { BaseStats, EquipSlot, PlayerCharacter } from '../types';

interface EquipmentComparisonCardProps {
  character: PlayerCharacter;
  candidateItemId: number;
  candidateRefine?: number;
  candidateCards?: number[];
  targetSlot?: EquipSlot;
  onConfirmEquip?: () => void;
  confirmLabel?: string;
}

const SLOT_NAMES: Record<EquipSlot, string> = {
  headTop: 'Headgear (Upper)',
  headMid: 'Headgear (Middle)',
  headLow: 'Headgear (Lower)',
  weapon: 'Weapon',
  shield: 'Shield',
  armor: 'Armor',
  garment: 'Garment',
  footgear: 'Shoes',
  acc1: 'Accessory 1',
  acc2: 'Accessory 2',
  ammo: 'Arrows (Munição)',
};

interface StatDiffRow {
  label: string;
  before: number | string;
  after: number | string;
  delta: number; // >0 better, <0 worse, 0 neutral
  invertGood?: boolean; // e.g., weight (lower is lighter)
}

function formatDpsValue(v: number): string {
  return v >= 100 ? Math.round(v).toLocaleString('pt-BR') : v.toFixed(1);
}

function formatPctDelta(before: number, after: number): string | null {
  if (before <= 0) return after > 0 ? '+100%' : null;
  const pct = ((after - before) / before) * 100;
  if (Math.abs(pct) < 0.05) return null;
  return `${pct > 0 ? '+' : ''}${pct.toFixed(1)}%`;
}

export function EquipmentComparisonCard({
  character,
  candidateItemId,
  candidateRefine = 0,
  candidateCards,
  targetSlot,
  onConfirmEquip,
  confirmLabel = 'Confirmar Troca',
}: EquipmentComparisonCardProps) {
  const candidate = ITEMS_DB[candidateItemId];
  if (!candidate || candidate.category !== 'equip' || !candidate.equipSlot) return null;

  const isAccessory = candidate.equipSlot === 'acc1' || candidate.equipSlot === 'acc2';
  const slot: EquipSlot = isAccessory
    ? targetSlot === 'acc1' || targetSlot === 'acc2'
      ? targetSlot
      : !character.equipment.acc1
        ? 'acc1'
        : !character.equipment.acc2
          ? 'acc2'
          : 'acc1'
    : candidate.equipSlot;
  const equippedId = character.equipment[slot];
  const equipped = equippedId ? ITEMS_DB[equippedId] : null;
  const equippedRefine = character.equippedRefines?.[slot] ?? 0;
  const equippedCards = normalizeCardList(character.equippedCards?.[slot]);
  const normCandCards = normalizeCardList(candidateCards);
  const isSameItem =
    equipped?.id === candidate.id &&
    equippedRefine === candidateRefine &&
    cardsEqual(equippedCards, normCandCards);
  const equipCheck = canEquipItem(character, candidate.id);

  const willUnequipShield =
    slot === 'weapon' && isTwoHandedWeapon(candidate.id) && Boolean(character.equipment.shield);
  const removedShieldItem =
    willUnequipShield && character.equipment.shield ? ITEMS_DB[character.equipment.shield] : null;

  const beforeDerived = computeRpgDerivedStats(character);
  const simulatedEq = { ...character.equipment, [slot]: candidate.id };
  const simulatedRefines = { ...(character.equippedRefines ?? {}) };
  const simulatedCards = { ...(character.equippedCards ?? {}) };
  if (candidateRefine > 0) {
    simulatedRefines[slot] = candidateRefine;
  } else {
    delete simulatedRefines[slot];
  }
  if (normCandCards.length > 0) {
    simulatedCards[slot] = [...normCandCards];
  } else {
    delete simulatedCards[slot];
  }
  if (willUnequipShield) {
    delete simulatedEq.shield;
    delete simulatedRefines.shield;
    delete simulatedCards.shield;
  }
  const simulatedChar: PlayerCharacter = {
    ...character,
    equipment: simulatedEq,
    equippedRefines: simulatedRefines,
    equippedCards: simulatedCards,
  };
  const afterDerived = computeRpgDerivedStats(simulatedChar);

  const beforeDps = estimateCharacterDps(character, beforeDerived);
  const afterDps = estimateCharacterDps(simulatedChar, afterDerived);
  const physDpsDelta = Math.round((afterDps.physicalDps - beforeDps.physicalDps) * 10) / 10;
  const magDpsDelta = Math.round((afterDps.magicDps - beforeDps.magicDps) * 10) / 10;
  const physPctText = formatPctDelta(beforeDps.physicalDps, afterDps.physicalDps);
  const magPctText = formatPctDelta(beforeDps.magicDps, afterDps.magicDps);

  const baseFirstJob = getBaseFirstJob(character.job);
  const isCasterBuild =
    character.combatMode === 'magic' ||
    baseFirstJob === 'mage' ||
    baseFirstJob === 'acolyte';
  const showMagicDps =
    isCasterBuild ||
    Math.abs(magDpsDelta) >= 0.1 ||
    Boolean(candidate.matkBonusPct) ||
    candidate.weaponType === 'rod' ||
    equipped?.weaponType === 'rod';

  const diffs: StatDiffRow[] = [];

  const pushNum = (
    label: string,
    before: number,
    after: number,
    invertGood = false,
    forceShow = false
  ) => {
    const delta = after - before;
    if (delta !== 0 || forceShow) {
      diffs.push({ label, before, after, delta, invertGood });
    }
  };

  if (slot === 'weapon') {
    pushNum('Weapon ATK', beforeDerived.weaponAtkMax, afterDerived.weaponAtkMax, false, true);
    pushNum('MATK Máx', beforeDerived.matkMax, afterDerived.matkMax);
    pushNum('ASPD', beforeDerived.aspd, afterDerived.aspd);
    pushNum('Equip DEF', beforeDerived.hardDef, afterDerived.hardDef);
    pushNum('Equip MDEF', beforeDerived.hardMdef, afterDerived.hardMdef);
  } else if (slot === 'ammo') {
    pushNum('Arrow ATK', equipped?.atk ?? 0, candidate.atk ?? 0, false, true);
  } else {
    pushNum('Equip DEF', beforeDerived.hardDef, afterDerived.hardDef, false, true);
    pushNum('Equip MDEF', beforeDerived.hardMdef, afterDerived.hardMdef);
  }

  pushNum('Max HP', beforeDerived.maxHp, afterDerived.maxHp);
  pushNum('Max SP', beforeDerived.maxSp, afterDerived.maxSp);
  pushNum('HIT', beforeDerived.hit, afterDerived.hit);
  pushNum('FLEE', beforeDerived.flee, afterDerived.flee);
  pushNum('CRIT', beforeDerived.crit, afterDerived.crit);

  // Bonus stats comparison
  const statKeys: (keyof BaseStats)[] = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
  for (const key of statKeys) {
    const bVal = equipped?.bonusStats?.[key] ?? 0;
    const aVal = candidate.bonusStats?.[key] ?? 0;
    pushNum(key.toUpperCase(), bVal, aVal);
  }

  // Card slots comparison
  const bSlots = equipped?.slots ?? 0;
  const aSlots = candidate.slots ?? 0;
  pushNum('Slots de Carta', bSlots, aSlots);

  // Weight comparison
  const bWeight = equipped?.weight ?? 0;
  const aWeight = candidate.weight;
  pushNum('Peso', bWeight, aWeight, true);


  return (
    <div className="rounded-md border border-[#c8a15a]/45 bg-[#120e0b] p-3.5 shadow-inner">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f5d999]">
          Comparativo de Equipamento — {SLOT_NAMES[slot]} ({character.name})
        </span>
        {!equipCheck.ok && (
          <span className="rounded bg-red-950/90 px-2 py-0.5 text-[10px] font-bold text-red-200">
            {equipCheck.reason}
          </span>
        )}
        {equipCheck.ok && willUnequipShield && (
          <span className="rounded border border-amber-400/50 bg-amber-950/80 px-2 py-0.5 text-[10px] font-bold text-amber-200">
            Arma de 2 mãos — desequipará {removedShieldItem?.name ?? 'o escudo atual'}
          </span>
        )}
      </div>

      {/* Side-by-side Equipped vs Candidate */}
      <div className="grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
        {/* Currently Equipped */}
        <div className="flex flex-col justify-between rounded border border-[#c8a15a]/30 bg-[#1a1410] p-2.5">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1 rounded bg-[#2c2218] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#cbb89a]">
              <CheckCircle2 className="h-2.5 w-2.5 text-[#f0c774]" />
              Atualmente Equipado
            </div>
            {equipped ? (
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/35 bg-[#120e0b]">
                  <img
                    src={equipped.icon}
                    alt={equipped.name}
                    className="h-7 w-7 [image-rendering:pixelated]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-extrabold text-[#fff4de]">
                    {formatItemWithRefine(equipped.name, equippedRefine, equippedCards)}
                  </div>
                  <div className="font-mono-num text-[10px] text-[#cbb89a]">
                    {equipped.atk ? `ATK ${equipped.atk}` : ''}
                    {equipped.def ? `${equipped.atk ? ' • ' : ''}DEF ${equipped.def}` : ''}
                    {equipped.matkBonusPct ? ` • MATK +${equipped.matkBonusPct}%` : ''}
                    {equipped.slots ? ` • [${equipped.slots}]` : ''}
                  </div>
                  {equippedCards.length > 0 && (
                    <div className="mt-0.5 truncate text-[9.5px] font-semibold text-purple-300">
                      Cartas: {equippedCards.map((cid) => ITEMS_DB[cid]?.name.replace(' Card', '') ?? cid).join(', ')}
                    </div>
                  )}
                  <div className="font-mono-num text-[9px] text-[#8f7e65]">
                    Nv Mín {equipped.reqLevel ?? 1} • Peso: {equipped.weight}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-10 items-center text-xs italic text-[#7a6b56]">
                Nenhum item equipado neste slot
              </div>
            )}
          </div>
        </div>

        {/* Swap Arrow */}
        <div className="flex items-center justify-center">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f0c774]/50 bg-[#2a1f13] text-[#fef08a]">
            <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0" />
          </div>
        </div>

        {/* New Candidate Item */}
        <div
          className={`flex flex-col justify-between rounded border-2 p-2.5 ${
            equipCheck.ok
              ? 'border-[#f0c774]/80 bg-gradient-to-b from-[#2b2013] to-[#1a140d]'
              : 'border-red-500/45 bg-[#231212]'
          }`}
        >
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1 rounded bg-[#f0c774] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#1a1208]">
              Trocar Para (Novo)
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#f0c774]/50 bg-[#120e0b]">
                <img
                  src={candidate.icon}
                  alt={candidate.name}
                  className="h-7 w-7 [image-rendering:pixelated]"
                />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-[#fff9eb]">
                  {formatItemWithRefine(candidate.name, candidateRefine, normCandCards)}
                </div>
                <div className="font-mono-num text-[10px] text-[#fde68a]">
                  {candidate.atk ? `ATK ${candidate.atk}` : ''}
                  {candidate.def ? `${candidate.atk ? ' • ' : ''}DEF ${candidate.def}` : ''}
                  {candidate.matkBonusPct ? ` • MATK +${candidate.matkBonusPct}%` : ''}
                  {candidate.slots ? ` • [${candidate.slots}]` : ''}
                </div>
                {normCandCards.length > 0 && (
                  <div className="mt-0.5 truncate text-[9.5px] font-semibold text-purple-300">
                    Cartas: {normCandCards.map((cid) => ITEMS_DB[cid]?.name.replace(' Card', '') ?? cid).join(', ')}
                  </div>
                )}
                <div className="font-mono-num text-[9px] text-[#cbb89a]">
                  <span
                    className={
                      character.baseLevel < (candidate.reqLevel ?? 1)
                        ? 'font-bold text-red-300'
                        : ''
                    }
                  >
                    Nv Mín {candidate.reqLevel ?? 1}
                  </span>{' '}
                  • Peso: {candidate.weight}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Estimated DPS Comparison (Current vs New) */}
      <div className="mt-2.5 rounded border border-[#f0c774]/30 bg-gradient-to-r from-[#1c150e] via-[#17120d] to-[#1c150e] px-3 py-2">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#f5d999]">
            DPS Estimado (Atual → Novo)
          </span>
          <span className="text-[9.5px] text-[#9b896e]">
            Base: ATK/MATK, ASPD, Crit e passivas
          </span>
        </div>

        <div className={`grid gap-2 ${showMagicDps ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
          {/* Physical DPS */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#c8a15a]/20 bg-[#120e0b]/90 px-2.5 py-1.5">
            <div className="flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div>
                <div className="text-[10.5px] font-extrabold text-[#f5e7c9]">DPS Físico</div>
                <div className="font-mono-num text-[9.5px] text-[#9b896e]">
                  {beforeDps.attacksPerSec.toFixed(2)}→{afterDps.attacksPerSec.toFixed(2)} atq/s
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 font-mono-num">
              <span className="text-[11px] font-semibold text-[#cbb89a]">
                {formatDpsValue(beforeDps.physicalDps)} →{' '}
                <strong className="text-[#fff8e7]">{formatDpsValue(afterDps.physicalDps)}</strong>
              </span>
              <span
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-black ${
                  physDpsDelta > 0
                    ? 'bg-emerald-950/80 text-emerald-300'
                    : physDpsDelta < 0
                      ? 'bg-red-950/80 text-red-300'
                      : 'bg-[#261e16] text-[#9b896e]'
                }`}
              >
                {physDpsDelta > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : physDpsDelta < 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-2.5 w-2.5" />
                )}
                {physDpsDelta > 0 ? `+${formatDpsValue(physDpsDelta)}` : formatDpsValue(physDpsDelta)}
                {physPctText ? ` (${physPctText})` : ''}
              </span>
            </div>
          </div>

          {/* Magic DPS (shown for caster jobs or items affecting MATK / cast time) */}
          {showMagicDps && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-sky-400/20 bg-[#10141c]/90 px-2.5 py-1.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <div>
                  <div className="text-[10.5px] font-extrabold text-sky-100">DPS Mágico</div>
                  <div className="font-mono-num text-[9.5px] text-sky-300/70">
                    MATK méd. {beforeDps.avgMatk}→{afterDps.avgMatk}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-mono-num">
                <span className="text-[11px] font-semibold text-sky-200/80">
                  {formatDpsValue(beforeDps.magicDps)} →{' '}
                  <strong className="text-white">{formatDpsValue(afterDps.magicDps)}</strong>
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-black ${
                    magDpsDelta > 0
                      ? 'bg-emerald-950/80 text-emerald-300'
                      : magDpsDelta < 0
                        ? 'bg-red-950/80 text-red-300'
                        : 'bg-[#1c2330] text-slate-400'
                  }`}
                >
                  {magDpsDelta > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : magDpsDelta < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : (
                    <Minus className="h-2.5 w-2.5" />
                  )}
                  {magDpsDelta > 0 ? `+${formatDpsValue(magDpsDelta)}` : formatDpsValue(magDpsDelta)}
                  {magPctText ? ` (${magPctText})` : ''}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stat Diff Pills Grid */}
      <div className="mt-2.5 rounded border border-[#c8a15a]/20 bg-[#17120d] px-3 py-2">
        <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#b7a587]">
          Diferença de Atributos
        </div>
        {isSameItem ? (
          <div className="text-[11px] text-[#9b896e]">
            Este equipamento é idêntico ao que já está equipado.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
            {diffs.map((row) => {
              const isPositive = row.invertGood ? row.delta < 0 : row.delta > 0;
              const isNegative = row.invertGood ? row.delta > 0 : row.delta < 0;
              const deltaText =
                row.delta > 0 ? `+${row.delta}` : row.delta < 0 ? `${row.delta}` : '0';

              return (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-1 border-b border-[#c8a15a]/10 pb-0.5 text-[11px]"
                >
                  <span className="text-[#a7957b]">{row.label}</span>
                  <div className="flex items-center gap-1 font-mono-num">
                    <span className="text-[10px] text-[#8d7c64]">
                      {row.before}→{row.after}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 font-extrabold ${
                        isPositive
                          ? 'text-emerald-400'
                          : isNegative
                            ? 'text-red-400'
                            : 'text-[#8c7b62]'
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : isNegative ? (
                        <TrendingDown className="h-3 w-3" />
                      ) : (
                        <Minus className="h-2.5 w-2.5" />
                      )}
                      {deltaText}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {onConfirmEquip && (
        <div className="mt-2.5 flex justify-end">
          <button
            disabled={!equipCheck.ok}
            onClick={onConfirmEquip}
            className="rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-4 py-1.5 text-xs font-extrabold text-[#fff8e7] shadow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            {equipCheck.ok ? confirmLabel : equipCheck.reason}
          </button>
        </div>
      )}
    </div>
  );
}
