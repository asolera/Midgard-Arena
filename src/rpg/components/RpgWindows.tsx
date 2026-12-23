import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Crosshair,
  Crown,
  GripHorizontal,
  HeartHandshake,
  Lock,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Unlock,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  DROP_RATE_MULTIPLIER,
  ITEMS_DB,
  JOB_META,
  MAX_ACTIVE_BATTLE_SKILLS,
  MAX_PARTY_SLOTS,
  PARTY_SLOT_UNLOCK_COSTS,
  REBIRTH_ZENY_COST,
  SECOND_JOB_PREVIEWS,
  SKILLS_DB,
  STARTER_ARCHER_ARROWS,
  getBaseFirstJob,
  getBaseSecondJob,
  getFirstJobOptions,
  getJobTier,
  getSecondJobOptions,
  getSkillIconUrl,
  getSkillsByTierForJob,
  getTransOnlySkillsForJob,
  getTransSecondFromSecond,
  isMysteryBoxItem,
  isNormalSecondJob,
  isTranscendentJob,
  isTranscendentSecondJob,
} from '../database';
import {
  CARD_EFFECTS_DB,
  cardsEqual,
  doesCardFitEquipSlot,
  getCardCompoundLabel,
  getItemStackKey,
  normalizeCardList,
} from '../cards';
import {
  canChangeAnyJob,
  canChangeFirstJob,
  canChangeSecondJob,
  calcRefundableStatPoints,
  canEquipItem,
  canLearnSkill,
  canRebirth,
  canSpendSkillPoints,
  canSpendStatPoints,
  computeCharacterMaxWeight,
  computeRpgDerivedStats,
  computeTotalAccountWeight,
  formatBuffRemaining,
  formatItemWithRefine,
  formatWeight,
  getActiveAspdPotion,
  getActiveSkillBuffs,
  getCharacterTierSkillPoints,
  getRequiredBaseExp,
  getRequiredJobExp,
  getSkillCastLevel,
  getStatUpgradeCost,
  isRefineMaterial,
  isTwoHandedWeapon,
  needsBasicSkillForJobChange,
  needsSpendFirstSkillPointsForJobChange,
  needsSpendSecondSkillPointsForRebirth,
} from '../formulas';
import {
  AccountState,
  BaseStats,
  CombatMode,
  EquipSlot,
  JobTier,
  MAX_ACCOUNT_CHARACTERS,
  PlayerCharacter,
  RpgJobClass,
  SkillNodeDef,
  TacticalMode,
  WeaponType,
} from '../types';
import { EquipmentComparisonCard } from './EquipmentComparisonCard';
import { HeroSpritePreview } from './HeroSpritePreview';
import {
  PendingSellRequest,
  SellConfirmModal,
  requiresSellConfirmation,
} from './SellConfirmModal';

export type RpgWindowId =
  | 'status'
  | 'skills'
  | 'equipment'
  | 'inventory'
  | 'jobChange'
  | 'party';

export type ActiveRpgWindow = RpgWindowId | null;

export type CompoundCardTarget =
  | { kind: 'equipped'; charId: string; slot: EquipSlot }
  | { kind: 'inventory'; itemId: number; refine: number; cards: number[] };

interface RpgWindowsProps {
  openWindows: RpgWindowId[];
  account: AccountState;
  selectedChar: PlayerCharacter;
  adminMode?: boolean;
  onCloseWindow: (win: RpgWindowId) => void;
  onFocusWindow: (win: RpgWindowId) => void;
  onOpenWindow: (win: RpgWindowId) => void;
  onSwitchChar: (charId: string) => void;
  onTogglePartyMember: (charId: string) => void;
  onSwitchPartyToChar: (charId: string) => void;
  onUnlockPartySlot: () => void;
  onGoCreateCharacter: () => void;
  onUpgradeStat: (charId: string, stat: keyof BaseStats) => void;
  onResetStats: (charId: string) => void;
  onRenameCharacter: (charId: string, newName: string) => { ok: boolean; error?: string };
  onLearnSkill: (charId: string, skillId: string) => void;
  onResetSkills: (charId: string) => void;
  onToggleBattleSkill: (charId: string, skillId: string) => void;
  onReorderBattleSkill: (charId: string, fromIdx: number, toIdx: number) => void;
  onSetSkillUseLevel: (charId: string, skillId: string, level: number) => void;
  onSetCombatMode: (charId: string, mode: CombatMode) => void;
  onSetTacticalMode: (charId: string, mode: TacticalMode) => void;
  onUseItem: (charId: string, itemId: number) => void;
  onEquipItem: (charId: string, itemId: number, refine?: number, cards?: number[], targetSlot?: EquipSlot) => void;
  onUnequipSlot: (charId: string, slot: EquipSlot) => void;
  onAutoEquipParty: () => {
    activeCount: number;
    changedCharCount: number;
    changedSlotCount: number;
  };
  onSellItem: (itemId: number, quantity: number, refine?: number, cards?: number[]) => void;
  onCompoundCard: (cardId: number, target: CompoundCardTarget) => { ok: boolean; message: string };
  onChangeFirstJob: (charId: string, newJob: RpgJobClass) => void;
  onOpenJobChange: () => void;
}

const EQUIP_SLOT_LABELS: { slot: EquipSlot; label: string }[] = [
  { slot: 'headTop', label: 'Headgear (Upper)' },
  { slot: 'headMid', label: 'Headgear (Middle)' },
  { slot: 'headLow', label: 'Headgear (Lower)' },
  { slot: 'armor', label: 'Armor' },
  { slot: 'weapon', label: 'Weapon' },
  { slot: 'shield', label: 'Shield' },
  { slot: 'garment', label: 'Garment' },
  { slot: 'footgear', label: 'Shoes' },
  { slot: 'acc1', label: 'Accessory 1' },
  { slot: 'acc2', label: 'Accessory 2' },
  { slot: 'ammo', label: 'Arrows' },
];

const PAPER_DOLL_LEFT_SLOTS: { slot: EquipSlot; label: string }[] = [
  { slot: 'headTop', label: 'Headgear (Upper)' },
  { slot: 'headLow', label: 'Headgear (Lower)' },
  { slot: 'weapon', label: 'Weapon' },
  { slot: 'garment', label: 'Garment' },
  { slot: 'acc1', label: 'Accessory 1' },
];

const PAPER_DOLL_RIGHT_SLOTS: { slot: EquipSlot; label: string }[] = [
  { slot: 'headMid', label: 'Headgear (Middle)' },
  { slot: 'armor', label: 'Armor' },
  { slot: 'shield', label: 'Shield' },
  { slot: 'footgear', label: 'Shoes' },
  { slot: 'acc2', label: 'Accessory 2' },
];

const TACTICAL_MODE_OPTIONS: {
  id: TacticalMode;
  label: string;
  desc: string;
}[] = [
  {
    id: 'normal',
    label: 'Normal',
    desc: 'Alvo mais próximo (Arqueiros priorizam a vanguarda por padrão).',
  },
  {
    id: 'frontline',
    label: 'Vanguarda',
    desc: 'Prioriza atacar os monstros mais avançados no campo.',
  },
  {
    id: 'backline',
    label: 'Retaguarda',
    desc: 'Prioriza atacar os monstros mais recuados no fundo do campo.',
  },
  {
    id: 'highest_atk',
    label: 'Maior ATK',
    desc: 'Prioriza atacar os monstros com maior poder de ataque.',
  },
  {
    id: 'highest_hp',
    label: 'Maior HP',
    desc: 'Prioriza atacar os monstros com maior quantidade de HP.',
  },
];

// Reverse lookups: which 1st-class and 2nd-class/Transcendent skills each skill unlocks
const FIRST_CLASS_UNLOCKS_BY_SKILL: Record<
  string,
  { skillId: string; skillName: string; job: RpgJobClass; reqLevel: number }[]
> = (() => {
  const map: Record<
    string,
    { skillId: string; skillName: string; job: RpgJobClass; reqLevel: number }[]
  > = {};
  for (const sk of Object.values(SKILLS_DB)) {
    if (getJobTier(sk.job) !== 'first' || !sk.prereqs) continue;
    for (const p of sk.prereqs) {
      if (!map[p.skillId]) map[p.skillId] = [];
      map[p.skillId].push({
        skillId: sk.id,
        skillName: sk.name,
        job: sk.job,
        reqLevel: p.level,
      });
    }
  }
  return map;
})();

const SECOND_CLASS_UNLOCKS_BY_SKILL: Record<
  string,
  { skillId: string; skillName: string; job: RpgJobClass; reqLevel: number }[]
> = (() => {
  const map: Record<
    string,
    { skillId: string; skillName: string; job: RpgJobClass; reqLevel: number }[]
  > = {};
  for (const sk of Object.values(SKILLS_DB)) {
    if (getJobTier(sk.job) !== 'second' || !sk.prereqs) continue;
    for (const p of sk.prereqs) {
      if (!map[p.skillId]) map[p.skillId] = [];
      map[p.skillId].push({
        skillId: sk.id,
        skillName: sk.name,
        job: sk.job,
        reqLevel: p.level,
      });
    }
  }
  return map;
})();

function getInitialWindowPosition(winId: RpgWindowId): { x: number; y: number } {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  if (winId === 'equipment') {
    return { x: Math.max(16, Math.round(vw * 0.04)), y: 66 };
  }
  if (winId === 'status') {
    return { x: Math.max(20, Math.min(vw - 740, Math.round(vw * 0.44))), y: 66 };
  }
  if (winId === 'inventory') {
    return {
      x: Math.max(20, Math.min(vw - 740, Math.round(vw * 0.36))),
      y: Math.max(84, Math.min(vh - 480, 128)),
    };
  }
  if (winId === 'skills') {
    return { x: Math.max(16, Math.round((vw - Math.min(1024, vw - 32)) / 2)), y: 54 };
  }
  return { x: Math.max(16, Math.round((vw - Math.min(768, vw - 32)) / 2)), y: 64 };
}

function DraggableRpgWindow({
  winId,
  title,
  icon: Icon,
  zIndex,
  sizeClass,
  isMultiWindow,
  openWindows,
  onFocus,
  onClose,
  onOpenCompanion,
  children,
}: {
  winId: RpgWindowId;
  title: string;
  icon: typeof Swords;
  zIndex: number;
  sizeClass: string;
  isMultiWindow: boolean;
  openWindows: RpgWindowId[];
  onFocus: () => void;
  onClose: () => void;
  onOpenCompanion: (target: RpgWindowId) => void;
  children: ReactNode;
}) {
  const [pos, setPos] = useState<{ x: number; y: number }>(() => getInitialWindowPosition(winId));
  const [dragging, setDragging] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const winRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  // Keep inside viewport on window resize & track mobile breakpoint
  useEffect(() => {
    const clampToViewport = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setIsMobile(vw < 768);
      const w = winRef.current?.offsetWidth ?? 640;
      setPos((p) => ({
        x: Math.max(-(w - 160), Math.min(vw - 160, p.x)),
        y: Math.max(8, Math.min(vh - 54, p.y)),
      }));
    };
    window.addEventListener('resize', clampToViewport);
    return () => window.removeEventListener('resize', clampToViewport);
  }, []);

  const handleTitlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    onFocus();
    setDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };

    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = winRef.current?.offsetWidth ?? 640;
      const nextX = Math.max(-(w - 160), Math.min(vw - 160, d.origX + (ev.clientX - d.startX)));
      const nextY = Math.max(8, Math.min(vh - 54, d.origY + (ev.clientY - d.startY)));
      setPos({ x: nextX, y: nextY });
    };

    const onUp = () => {
      setDragging(false);
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      ref={winRef}
      onPointerDown={onFocus}
      style={
        isMobile
          ? { left: 6, right: 6, top: 6, bottom: 6, zIndex }
          : { left: pos.x, top: pos.y, zIndex }
      }
      className={`pointer-events-auto fixed flex flex-col overflow-hidden rounded-lg border-2 border-[#c8a15a]/85 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.88)] ${
        isMobile ? 'w-auto max-h-none' : `max-h-[86vh] ${sizeClass}`
      }`}
    >
      {/* Draggable Classic RO Titlebar (Fixed Header on Mobile) */}
      <div
        onPointerDown={handleTitlePointerDown}
        className={`flex shrink-0 select-none items-center justify-between gap-2 border-b border-[#c8a15a]/45 bg-gradient-to-r from-[#2e2318] via-[#403020] to-[#2e2318] px-3 py-2 sm:px-3.5 ${
          isMobile ? '' : dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {!isMobile && <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-[#a79069]" />}
          <Icon className="h-4 w-4 shrink-0 text-[#f5d999]" />
          <h2 className="font-display truncate text-xs font-bold tracking-wider text-[#f8ead0] sm:text-sm sm:tracking-widest">
            {title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isMultiWindow && (
            <div className="flex items-center gap-1">
              {(
                [
                  ['status', 'Atrib', 'Atributos', Swords],
                  ['equipment', 'Equip', 'Equip', Shield],
                  ['inventory', 'Inv', 'Inv', Backpack],
                ] as const
              )
                .filter(([id]) => id !== winId)
                .map(([id, shortLabel, fullLabel, BtnIcon]) => {
                  const isOpen = openWindows.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCompanion(id);
                      }}
                      title={`Abrir/Focar janela de ${fullLabel}`}
                      className={`flex items-center gap-1 rounded border px-1.5 py-1 text-[10px] font-bold transition cursor-pointer sm:py-0.5 ${
                        isOpen
                          ? 'border-[#f5d999]/70 bg-[#3a2a19] text-[#fef08a]'
                          : 'border-[#c8a15a]/30 bg-[#1e1710] text-[#cbb89a] hover:border-[#f0c774] hover:text-white'
                      }`}
                    >
                      <BtnIcon className="h-3 w-3" />
                      <span className="sm:hidden">{shortLabel}</span>
                      <span className="hidden sm:inline">{fullLabel}</span>
                    </button>
                  );
                })}
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              roAudio.playUiClose();
              onClose();
            }}
            title="Fechar (ESC)"
            className="rounded border border-[#c8a15a]/40 bg-[#241b13] p-1.5 text-[#e2cfa9] transition hover:border-[#f5d999] hover:text-white cursor-pointer sm:p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {children}
    </div>
  );
}

const STAT_ROWS: { key: keyof BaseStats; label: string; hint: string }[] = [
  { key: 'str', label: 'STR', hint: 'Melee ATK' },
  { key: 'agi', label: 'AGI', hint: 'FLEE & ASPD' },
  { key: 'vit', label: 'VIT', hint: 'MaxHP & Soft DEF' },
  { key: 'int', label: 'INT', hint: 'MATK, MaxSP & MDEF' },
  { key: 'dex', label: 'DEX', hint: 'HIT, Bow ATK & Cast' },
  { key: 'luk', label: 'LUK', hint: 'CRIT & Perfect Dodge' },
];

function PartySelectorStrip({
  characters,
  partyIds,
  selectedId,
  dotScope,
  onSelect,
}: {
  characters: PlayerCharacter[];
  partyIds: string[];
  selectedId: string;
  dotScope: 'status' | 'skills' | 'none';
  onSelect: (id: string) => void;
}) {
  if (characters.length <= 1) return null;
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1.5 overflow-visible border-b border-[#c8a15a]/25 bg-[#15110d] px-3 py-1.5 sm:px-4 sm:py-2">
      {characters.map((c) => {
        const active = c.id === selectedId;
        const inParty = partyIds.includes(c.id);
        const showRedDot =
          dotScope === 'status'
            ? canSpendStatPoints(c)
            : dotScope === 'skills'
              ? canSpendSkillPoints(c)
              : false;
        const dotTitle =
          dotScope === 'status'
            ? 'Pontos de Atributo prontos para distribuir!'
            : 'Pontos de Habilidade prontos para distribuir!';
        const jobName = JOB_META[c.job].name;
        const jobAbbr = jobName.slice(0, 3);
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            title={`${c.name} (${jobName} ${c.baseLevel})`}
            className={`relative flex shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 py-1 text-[11px] font-bold transition cursor-pointer sm:gap-1.5 sm:px-2.5 sm:text-xs ${
              active
                ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                : 'border-[#c8a15a]/25 bg-[#1b1510] text-[#b4a185] hover:border-[#c8a15a]/60'
            }`}
          >
            <UserCheck className={`h-3 w-3 ${inParty ? 'text-emerald-400' : 'text-[#8c7b62]'}`} />
            <span>{c.name}</span>
            {showRedDot && (
              <span
                title={dotTitle}
                className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]"
              />
            )}
            <span className="text-[10px] font-normal text-[#c9b799]">
              ({jobAbbr} {c.baseLevel})
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function RpgWindows({
  openWindows,
  account,
  selectedChar,
  adminMode = false,
  onCloseWindow,
  onFocusWindow,
  onOpenWindow,
  onSwitchChar,
  onTogglePartyMember,
  onSwitchPartyToChar,
  onUnlockPartySlot,
  onGoCreateCharacter,
  onUpgradeStat,
  onResetStats,
  onRenameCharacter,
  onLearnSkill,
  onResetSkills,
  onToggleBattleSkill,
  onReorderBattleSkill,
  onSetSkillUseLevel,
  onSetCombatMode,
  onSetTacticalMode,
  onUseItem,
  onEquipItem,
  onUnequipSlot,
  onAutoEquipParty,
  onSellItem,
  onCompoundCard,
  onChangeFirstJob,
  onOpenJobChange,
}: RpgWindowsProps) {
  const [invTab, setInvTab] = useState<'usable' | 'equip' | 'card' | 'refine' | 'etc'>('usable');
  const [confirmStatReset, setConfirmStatReset] = useState(false);
  const [confirmSkillReset, setConfirmSkillReset] = useState(false);
  const [isRenamingChar, setIsRenamingChar] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [selectedItemKey, setSelectedItemKey] = useState<{
    itemId: number;
    refine: number;
    cards: number[];
  } | null>(null);
  const [invFeedback, setInvFeedback] = useState<string | null>(null);
  const [equipFeedback, setEquipFeedback] = useState<string | null>(null);
  const [autoEquipFeedback, setAutoEquipFeedback] = useState<string | null>(null);
  const [pendingSell, setPendingSell] = useState<PendingSellRequest | null>(null);
  const [compoundCardId, setCompoundCardId] = useState<number | null>(null);
  const [confirmCompound, setConfirmCompound] = useState<{
    cardId: number;
    target: CompoundCardTarget;
    targetLabel: string;
  } | null>(null);
  const [swapSlot, setSwapSlot] = useState<EquipSlot | null>(null);
  const [swapCandidate, setSwapCandidate] = useState<{
    itemId: number;
    refine: number;
    cards: number[];
  } | null>(null);
  const [chosenJob, setChosenJob] = useState<RpgJobClass>('swordman');
  const [jobChangeAnim, setJobChangeAnim] = useState<{
    charId: string;
    charName: string;
    gender: PlayerCharacter['gender'];
    hairStyle: number;
    hairColor: PlayerCharacter['hairColor'];
    headTopId?: number;
    headMidId?: number;
    headLowId?: number;
    oldJob: RpgJobClass;
    oldWeaponType?: WeaponType;
    oldHasShield: boolean;
    newJob: RpgJobClass;
    newWeaponType?: WeaponType;
    newHasShield: boolean;
    startedAt: number;
  } | null>(null);
  const [jobChangeProgress, setJobChangeProgress] = useState(0);
  const onChangeFirstJobRef = useRef(onChangeFirstJob);
  onChangeFirstJobRef.current = onChangeFirstJob;
  const [expandedSkillGroups, setExpandedSkillGroups] = useState<Record<JobTier | 'trans', boolean>>({
    novice: getJobTier(selectedChar.job) === 'novice',
    first: getJobTier(selectedChar.job) === 'first',
    second: getJobTier(selectedChar.job) === 'second',
    trans: isTranscendentSecondJob(selectedChar.job),
  });
  const [now, setNow] = useState(() => Date.now());

  const hasTimerWindow =
    openWindows.includes('status') ||
    openWindows.includes('inventory') ||
    openWindows.includes('party');

  useEffect(() => {
    setIsRenamingChar(false);
    setRenameError(null);
  }, [selectedChar.id]);

  useEffect(() => {
    if (!hasTimerWindow) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [hasTimerWindow]);

  useEffect(() => {
    if (!jobChangeAnim) return;
    const DURATION_MS = 5000;
    let rafId = 0;
    let completed = false;
    const tick = () => {
      const elapsed = Date.now() - jobChangeAnim.startedAt;
      const pct = Math.min(1, Math.max(0, elapsed / DURATION_MS));
      setJobChangeProgress(pct);
      if (pct >= 1) {
        if (!completed) {
          completed = true;
          const { charId, newJob } = jobChangeAnim;
          setJobChangeAnim(null);
          setJobChangeProgress(0);
          onChangeFirstJobRef.current(charId, newJob);
        }
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [jobChangeAnim]);

  useEffect(() => {
    const tier = getJobTier(selectedChar.job);
    const isTrans2nd = isTranscendentSecondJob(selectedChar.job);
    setExpandedSkillGroups({
      novice: tier === 'novice',
      first: tier === 'first',
      second: tier === 'second' && !isTrans2nd,
      trans: isTrans2nd,
    });
    setConfirmStatReset(false);
    setConfirmSkillReset(false);
  }, [selectedChar.id, selectedChar.job]);

  useEffect(() => {
    const options: RpgJobClass[] = canRebirth(selectedChar)
      ? ['high_novice']
      : canChangeSecondJob(selectedChar)
        ? getSecondJobOptions(selectedChar.job, selectedChar.gender, selectedChar.rebirthFromJob)
        : getFirstJobOptions(selectedChar.job, selectedChar.rebirthFromJob);
    if (options.length > 0 && !options.includes(chosenJob)) {
      setChosenJob(options[0]);
    }
  }, [selectedChar.id, selectedChar.job, selectedChar.gender, selectedChar.rebirthFromJob, openWindows, chosenJob]);

  // ESC closes topmost inner modal first, or closes the topmost open RPG window
  useEffect(() => {
    if (openWindows.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      roAudio.playUiClose();
      if (confirmCompound) {
        setConfirmCompound(null);
      } else if (compoundCardId !== null) {
        setCompoundCardId(null);
      } else if (pendingSell) {
        setPendingSell(null);
      } else if (swapSlot && openWindows[openWindows.length - 1] === 'equipment') {
        setSwapSlot(null);
        setSwapCandidate(null);
      } else {
        const topWin = openWindows[openWindows.length - 1];
        if (topWin) onCloseWindow(topWin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openWindows, confirmCompound, compoundCardId, pendingSell, swapSlot, onCloseWindow]);

  const toggleSkillGroup = (tier: JobTier | 'trans') => {
    roAudio.playUiClick();
    setExpandedSkillGroups((prev) => ({ ...prev, [tier]: !prev[tier] }));
  };

  const executeSell = (itemId: number, qty: number, refine?: number, cards?: number[]) => {
    const def = ITEMS_DB[itemId];
    onSellItem(itemId, qty, refine, cards);
    if (def) {
      setInvFeedback(
        `Vendeu ${qty}x ${formatItemWithRefine(def.name, refine, cards)} (+${(def.sellPrice * qty).toLocaleString()}z)`
      );
    }
  };

  const requestSell = (itemId: number, qty: number, refine?: number, cards?: number[]) => {
    const def = ITEMS_DB[itemId];
    if (requiresSellConfirmation(def)) {
      setPendingSell({ itemId, quantity: qty, refine, cards });
      return;
    }
    executeSell(itemId, qty, refine, cards);
  };

  if (openWindows.length === 0) return null;

  const derived = computeRpgDerivedStats(selectedChar);
  const reqBaseExp = getRequiredBaseExp(
    selectedChar.baseLevel,
    isTranscendentJob(selectedChar.job)
  );
  const reqJobExp = getRequiredJobExp(selectedChar.job, selectedChar.jobLevel);

  // Inventory per-tab item counts for crisp tab badges
  const invTabCounts = {
    usable: account.inventory.filter((e) => e.quantity > 0 && ITEMS_DB[e.itemId]?.category === 'usable')
      .length,
    equip: account.inventory.filter((e) => e.quantity > 0 && ITEMS_DB[e.itemId]?.category === 'equip')
      .length,
    card: account.inventory.filter((e) => e.quantity > 0 && ITEMS_DB[e.itemId]?.category === 'card')
      .length,
    refine: account.inventory.filter((e) => e.quantity > 0 && isRefineMaterial(e.itemId)).length,
    etc: account.inventory.filter((e) => {
      const cat = ITEMS_DB[e.itemId]?.category;
      return e.quantity > 0 && cat === 'etc' && !isRefineMaterial(e.itemId);
    }).length,
  };

  const partyMembers = account.partyIds
    .map((id) => account.characters.find((c) => c.id === id))
    .filter((c): c is PlayerCharacter => Boolean(c));

  const getWindowMeta = (winId: RpgWindowId) => {
    const title =
      winId === 'status'
        ? `ATRIBUTOS — ${selectedChar.name}`
        : winId === 'skills'
          ? `HABILIDADES & LOADOUT — ${selectedChar.name}`
          : winId === 'equipment'
            ? `EQUIPAMENTOS — ${selectedChar.name}`
            : winId === 'inventory'
              ? 'INVENTÁRIO COMPARTILHADO DA CONTA'
              : winId === 'party'
                ? `GERENCIAR EQUIPE DE BATALHA (${partyMembers.length}/${account.unlockedPartySlots})`
                : canRebirth(selectedChar)
                  ? 'VALQUÍRIA — RENASCIMENTO (TRANSCLASSE)'
                  : canChangeSecondJob(selectedChar)
                    ? isTranscendentJob(selectedChar.job)
                      ? 'ASCENSÃO — TRANSCLASSE (JOB LV 70)'
                      : 'MUDANÇA DE CLASSE — 2ND JOB'
                    : selectedChar.job === 'high_novice'
                      ? 'MUDANÇA DE CLASSE — HIGH 1ST JOB'
                      : 'MUDANÇA DE CLASSE — 1ST JOB';

    const icon =
      winId === 'status'
        ? Swords
        : winId === 'skills'
          ? BookOpen
          : winId === 'equipment'
            ? Shield
            : winId === 'inventory'
              ? Backpack
              : winId === 'party'
                ? Users
                : Crown;

    const sizeClass =
      winId === 'skills'
        ? 'w-[min(64rem,95vw)]'
        : winId === 'status'
          ? 'w-[min(56rem,95vw)]'
          : winId === 'equipment'
            ? 'w-[min(46rem,95vw)]'
            : winId === 'inventory'
              ? 'w-[min(46rem,95vw)]'
              : 'w-[min(48rem,95vw)]';

    const isMultiWindow = winId === 'status' || winId === 'equipment' || winId === 'inventory';
    return { title, icon, sizeClass, isMultiWindow };
  };

  const hasExclusiveModal = openWindows.some(
    (w) => w === 'skills' || w === 'party' || w === 'jobChange'
  );

  return (
    <div
      className={`fixed inset-0 z-40 ${
        hasExclusiveModal ? 'bg-black/55' : 'pointer-events-none'
      }`}
    >
      {openWindows.map((activeWindow, winIdx) => {
        const meta = getWindowMeta(activeWindow);
        return (
          <DraggableRpgWindow
            key={activeWindow}
            winId={activeWindow}
            title={meta.title}
            icon={meta.icon}
            zIndex={42 + winIdx * 2}
            sizeClass={meta.sizeClass}
            isMultiWindow={meta.isMultiWindow}
            openWindows={openWindows}
            onFocus={() => onFocusWindow(activeWindow)}
            onClose={() => onCloseWindow(activeWindow)}
            onOpenCompanion={onOpenWindow}
          >
            {/* Character Selector Strip (Scoped red dot: only Status shows Stat dot, only Skills shows Skill dot!) */}
            {activeWindow !== 'jobChange' && activeWindow !== 'party' && (
              <PartySelectorStrip
                characters={account.characters}
                partyIds={account.partyIds}
                selectedId={selectedChar.id}
                dotScope={
                  activeWindow === 'status'
                    ? 'status'
                    : activeWindow === 'skills'
                      ? 'skills'
                      : 'none'
                }
                onSelect={onSwitchChar}
              />
            )}

        {/* ==================== 0. PARTY MANAGEMENT WINDOW (UP TO 4 HEROES, UNLOCKABLE VIA EXPLORATION PTS) ==================== */}
        {activeWindow === 'party' && (
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#c8a15a]/35 bg-[#130f0c] px-4 py-3 text-xs text-[#d6c4a4]">
              <div className="space-y-1">
                <div>
                  Forme sua equipe ativa com até{' '}
                  <strong className="text-[#fef08a]">{account.unlockedPartySlots}</strong>{' '}
                  {account.unlockedPartySlots === 1 ? 'personagem' : 'personagens'} (máx. {MAX_PARTY_SLOTS}).
                  Use <strong className="text-[#86efac]">Pontos de Exploração</strong> para liberar
                  novos slots!
                </div>
                <div className="font-mono-num text-[11px] font-bold text-[#fef08a]">
                  Pontos de Exploração disponíveis: {account.explorationPoints} pts
                </div>
              </div>
              {account.characters.length < MAX_ACCOUNT_CHARACTERS && (
                <button
                  onClick={onGoCreateCharacter}
                  className="flex shrink-0 items-center gap-1.5 rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-3 py-1.5 text-xs font-bold text-[#fff8e7] transition hover:brightness-110 cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Criar Personagem
                </button>
              )}
            </div>

            {/* 4 Party Slots (Unlocked vs Locked with Exploration Point cost) */}
            <div>
              <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#f0c774]">
                <span>
                  Formação da Equipe Ativa ({partyMembers.length}/{account.unlockedPartySlots} liberados)
                </span>
                <span className="font-normal text-[#9e8c72]">
                  {account.unlockedPartySlots}/{MAX_PARTY_SLOTS} slots
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: MAX_PARTY_SLOTS }, (_, idx) => {
                  const slotNumber = idx + 1;
                  const isSlotLocked = slotNumber > account.unlockedPartySlots;

                  if (isSlotLocked) {
                    const cost = adminMode ? 0 : (PARTY_SLOT_UNLOCK_COSTS[slotNumber] ?? 100);
                    const isNextUnlockable = slotNumber === account.unlockedPartySlots + 1;
                    const canAfford = isNextUnlockable && (adminMode || account.explorationPoints >= cost);

                    return (
                      <div
                        key={`slot_locked_${idx}`}
                        className="flex h-44 flex-col items-center justify-between rounded border border-dashed border-[#c8a15a]/25 bg-[#110d0a] p-3 text-center"
                      >
                        <span className="font-mono-num text-[9px] font-bold text-[#786853]">
                          SLOT #{slotNumber}
                        </span>
                        <div className="flex flex-col items-center">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c8a15a]/25 bg-[#1b1510]">
                            <Lock className="h-4 w-4 text-[#b79a66]" />
                          </div>
                          <span className="mt-1.5 text-xs font-bold text-[#cbb89a]">
                            Slot Bloqueado
                          </span>
                          <span
                            className={`font-mono-num mt-0.5 text-[10px] font-bold ${
                              adminMode ? 'text-emerald-300' : 'text-[#fef08a]'
                            }`}
                          >
                            {adminMode ? 'Grátis (Admin)' : `${cost} pts exploração`}
                          </span>
                        </div>

                        {isNextUnlockable ? (
                          <button
                            disabled={!canAfford}
                            onClick={onUnlockPartySlot}
                            className={`flex w-full items-center justify-center gap-1 rounded border py-1.5 text-[10px] font-extrabold transition ${
                              canAfford
                                ? 'border-[#fef08a] bg-gradient-to-b from-[#b9822d] to-[#865817] text-[#fff8e7] hover:brightness-110 cursor-pointer'
                                : 'border-[#c8a15a]/25 bg-[#1b1510] text-[#7a6b56] cursor-not-allowed'
                            }`}
                          >
                            <Unlock className="h-3 w-3" />
                            {adminMode
                              ? 'Liberar (Grátis)'
                              : canAfford
                                ? `Liberar (${cost} pts)`
                                : `Faltam ${cost - account.explorationPoints} pts`}
                          </button>
                        ) : (
                          <span className="text-[9px] text-[#6d5f4a]">
                            Libere o Slot #{slotNumber - 1} antes
                          </span>
                        )}
                      </div>
                    );
                  }

                  const member = partyMembers[idx] ?? null;
                  if (!member) {
                    return (
                      <div
                        key={`slot_${idx}`}
                        className="flex h-44 flex-col items-center justify-center rounded border border-dashed border-emerald-500/35 bg-[#121611] p-3 text-center"
                      >
                        <Users className="h-6 w-6 text-emerald-400/60" />
                        <span className="mt-2 text-xs font-bold text-emerald-200/90">
                          Slot #{slotNumber} Livre
                        </span>
                        <span className="mt-0.5 text-[10px] text-[#7e917c]">
                          Adicione abaixo
                        </span>
                      </div>
                    );
                  }

                  const mDerived = computeRpgDerivedStats(member);
                  const hasPts = canSpendStatPoints(member) || canSpendSkillPoints(member);
                  const canRemove = partyMembers.length > 1;
                  const memberMode: CombatMode = member.combatMode ?? 'active';
                  const isDeadMember = Boolean(member.deadUntil && member.deadUntil > now);
                  const deadRemSec =
                    isDeadMember && member.deadUntil
                      ? Math.max(0, Math.ceil((member.deadUntil - now) / 1000))
                      : 0;
                  const deadRemLabel = `${String(Math.floor(deadRemSec / 60)).padStart(2, '0')}:${String(
                    deadRemSec % 60
                  ).padStart(2, '0')}`;

                  return (
                    <div
                      key={member.id}
                      className={`relative flex h-48 flex-col items-center justify-between rounded border-2 p-2.5 text-center ${
                        isDeadMember
                          ? 'border-red-500/70 bg-gradient-to-b from-[#2b1414] to-[#160c0c]'
                          : 'border-[#c8a15a]/65 bg-gradient-to-b from-[#281f16] to-[#15100c]'
                      }`}
                    >
                      <span className="absolute top-1.5 left-2 font-mono-num text-[9px] font-bold text-[#9c8a6d]">
                        #{idx + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          const nextMode: CombatMode =
                            memberMode === 'active'
                              ? 'magic'
                              : memberMode === 'magic'
                                ? 'support'
                                : 'active';
                          onSetCombatMode(member.id, nextMode);
                        }}
                        title="Clique para alternar entre Ativo, Mágico e Suporte"
                        className={`absolute top-1.5 right-1.5 flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                          memberMode === 'support'
                            ? 'border-sky-400/75 bg-sky-950/90 text-sky-200 hover:bg-sky-900'
                            : memberMode === 'magic'
                              ? 'border-violet-400/75 bg-violet-950/90 text-violet-200 hover:bg-violet-900'
                              : 'border-amber-400/60 bg-amber-950/80 text-amber-200 hover:bg-amber-900'
                        }`}
                      >
                        {memberMode === 'support' ? (
                          <>
                            <HeartHandshake className="h-2.5 w-2.5" />
                            Suporte
                          </>
                        ) : memberMode === 'magic' ? (
                          <>
                            <Sparkles className="h-2.5 w-2.5" />
                            Mágico
                          </>
                        ) : (
                          <>
                            <Swords className="h-2.5 w-2.5" />
                            Ativo
                          </>
                        )}
                      </button>

                      <div className="flex items-center justify-center gap-1 pt-2.5">
                        <span className="max-w-[110px] truncate text-xs font-extrabold text-[#fff4de]">
                          {member.name}
                        </span>
                        {hasPts && (
                          <span
                            title="Pontos disponíveis!"
                            className="h-2 w-2 shrink-0 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.95)]"
                          />
                        )}
                      </div>

                      <HeroSpritePreview
                        job={member.job}
                        gender={member.gender}
                        hairStyle={member.hairStyle}
                        hairColor={member.hairColor}
                        weaponType={mDerived.weaponType}
                        hasShield={Boolean(member.equipment.shield)}
                        headTopId={member.equipment.headTop}
                        headMidId={member.equipment.headMid}
                        headLowId={member.equipment.headLow}
                        width={64}
                        height={64}
                      />

                      <div className="w-full space-y-1">
                        {isDeadMember ? (
                          <div className="inline-flex items-center justify-center gap-1 rounded border border-red-500/65 bg-red-950/90 px-2 py-0.5 font-mono-num text-[9.5px] font-extrabold text-red-200">
                            <Clock className="h-2.5 w-2.5 animate-pulse text-red-400" />
                            KO • {deadRemLabel}
                          </div>
                        ) : (
                          <div className="text-[10px] font-bold text-[#f0c774]">
                            {JOB_META[member.job].name} {member.baseLevel}/{member.jobLevel}
                          </div>
                        )}
                        <button
                          disabled={!canRemove}
                          onClick={() => onTogglePartyMember(member.id)}
                          className="flex w-full items-center justify-center gap-1 rounded border border-red-500/40 bg-[#2a1414] py-1 text-[10px] font-bold text-red-200 transition hover:bg-red-900/70 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                        >
                          <UserMinus className="h-3 w-3" />
                          Remover
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Account Roster List */}
            <div>
              {(() => {
                const activePartyIsTrans =
                  partyMembers.length > 0 ? isTranscendentJob(partyMembers[0].job) : null;
                const hasTransChars = account.characters.some((ch) => isTranscendentJob(ch.job));
                const hasNormalChars = account.characters.some((ch) => !isTranscendentJob(ch.job));

                return (
                  <>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                        Personagens da Conta ({account.characters.length}/{MAX_ACCOUNT_CHARACTERS})
                      </div>
                      {activePartyIsTrans !== null && (
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                            activePartyIsTrans
                              ? 'border-fuchsia-400/50 bg-fuchsia-950/60 text-fuchsia-200'
                              : 'border-amber-400/40 bg-amber-950/50 text-amber-200'
                          }`}
                        >
                          Equipe Atual: {activePartyIsTrans ? 'Transcendente' : 'Normal (Não-Trans)'}
                        </span>
                      )}
                    </div>

                    {hasTransChars && hasNormalChars && (
                      <div className="mb-2.5 flex items-start gap-2 rounded border border-amber-400/45 bg-amber-950/35 px-3 py-2 text-[11px] text-amber-100">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span>
                          Personagens <strong>Transcendentes</strong> e{' '}
                          <strong>Não-Transcendentes</strong> não podem compor a mesma equipe. Use{' '}
                          <strong className="text-[#fef08a]">Trocar Equipe</strong> para alternar
                          entre grupos.
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {account.characters.map((c) => {
                        const inParty = account.partyIds.includes(c.id);
                        const d = computeRpgDerivedStats(c);
                        const hasPts = canSpendStatPoints(c) || canSpendSkillPoints(c);
                        const partyFull = account.partyIds.length >= account.unlockedPartySlots;
                        const cIsTrans = isTranscendentJob(c.job);
                        const incompatibleTier =
                          !inParty &&
                          activePartyIsTrans !== null &&
                          cIsTrans !== activePartyIsTrans;

                        return (
                          <div
                            key={c.id}
                            className={`flex items-center justify-between gap-2 rounded border px-3 py-2 ${
                              inParty
                                ? 'border-emerald-500/50 bg-[#1a2219]'
                                : incompatibleTier
                                  ? 'border-fuchsia-500/25 bg-[#151018]'
                                  : 'border-[#c8a15a]/25 bg-[#14100d]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/35 bg-[#100d0a]">
                                <HeroSpritePreview
                                  job={c.job}
                                  gender={c.gender}
                                  hairStyle={c.hairStyle}
                                  hairColor={c.hairColor}
                                  weaponType={d.weaponType}
                                  hasShield={Boolean(c.equipment.shield)}
                                  headTopId={c.equipment.headTop}
                                  headMidId={c.equipment.headMid}
                                  headLowId={c.equipment.headLow}
                                  width={44}
                                  height={44}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-extrabold text-[#fff4de]">
                                    {c.name}
                                  </span>
                                  {cIsTrans && (
                                    <span className="shrink-0 rounded border border-fuchsia-400/55 bg-fuchsia-950/75 px-1 py-0.2 text-[8px] font-extrabold uppercase text-fuchsia-200">
                                      Trans
                                    </span>
                                  )}
                                  <span
                                    className={`shrink-0 rounded border px-1.5 py-0.2 text-[8.5px] font-extrabold uppercase ${
                                      (c.combatMode ?? 'active') === 'support'
                                        ? 'border-sky-400/60 bg-sky-950/80 text-sky-200'
                                        : (c.combatMode ?? 'active') === 'magic'
                                          ? 'border-violet-400/65 bg-violet-950/85 text-violet-200'
                                          : 'border-amber-400/50 bg-amber-950/70 text-amber-200'
                                    }`}
                                  >
                                    {(c.combatMode ?? 'active') === 'support'
                                      ? 'Suporte'
                                      : (c.combatMode ?? 'active') === 'magic'
                                        ? 'Mágico'
                                        : 'Ativo'}
                                  </span>
                                  {hasPts && (
                                    <span
                                      title="Pontos de atributo/skill para distribuir"
                                      className="h-2 w-2 shrink-0 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.95)]"
                                    />
                                  )}
                                </div>
                                <div className="font-mono-num text-[10px] text-[#cbb89a]">
                                  {JOB_META[c.job].name} • Lv {c.baseLevel}/{c.jobLevel} • HP {c.hp}/
                                  {d.maxHp}
                                </div>
                              </div>
                            </div>

                            {incompatibleTier ? (
                              <button
                                type="button"
                                title="Não é possível misturar personagens Transcendentes e Não-Transcendentes na mesma equipe. Clique para trocar a equipe ativa para este personagem."
                                onClick={() => {
                                  roAudio.playUiClick();
                                  onSwitchPartyToChar(c.id);
                                }}
                                className="shrink-0 rounded border border-fuchsia-400/55 bg-fuchsia-950/70 px-2.5 py-1.5 text-[10.5px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-900/80 cursor-pointer"
                              >
                                Trocar Equipe
                              </button>
                            ) : (
                              <button
                                disabled={inParty ? partyMembers.length <= 1 : partyFull}
                                onClick={() => onTogglePartyMember(c.id)}
                                className={`shrink-0 rounded border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-35 ${
                                  inParty
                                    ? 'border-emerald-400/60 bg-emerald-950/80 text-emerald-200 hover:bg-red-950/80 hover:border-red-400/60 hover:text-red-200'
                                    : 'border-[#f0c774]/60 bg-[#322414] text-[#fef08a] hover:bg-[#46321b]'
                                }`}
                              >
                                {inParty
                                  ? 'Na Equipe ✓'
                                  : partyFull
                                    ? `Slots Cheios (${account.unlockedPartySlots}/${MAX_PARTY_SLOTS})`
                                    : '+ Adicionar'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* ==================== 1. STATUS / ATTRIBUTES WINDOW ==================== */}
        {activeWindow === 'status' && (() => {
          const hpPct = Math.max(0, Math.min(100, Math.round((selectedChar.hp / Math.max(1, derived.maxHp)) * 100)));
          const spPct = Math.max(0, Math.min(100, Math.round((selectedChar.sp / Math.max(1, derived.maxSp)) * 100)));
          const baseExpPct =
            reqBaseExp > 0
              ? Math.max(0, Math.min(100, (selectedChar.baseExp / reqBaseExp) * 100))
              : 100;
          const jobExpPct =
            reqJobExp > 0
              ? Math.max(0, Math.min(100, (selectedChar.jobExp / reqJobExp) * 100))
              : 100;

          return (
          <div className="overflow-y-auto p-3.5 sm:p-5">
            {/* Character Summary Strip (Portrait + Full-Width HP/SP Bars + Base/Job EXP Bars) */}
            <div className="mb-4 space-y-3 rounded border border-[#c8a15a]/30 bg-[#130f0c] px-3.5 py-3 sm:px-4">
              <div className="flex w-full items-center gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border-2 border-[#c8a15a]/55 bg-gradient-to-b from-[#251d15] to-[#110d0a] shadow-inner">
                  <HeroSpritePreview
                    job={selectedChar.job}
                    gender={selectedChar.gender}
                    hairStyle={selectedChar.hairStyle}
                    hairColor={selectedChar.hairColor}
                    weaponType={derived.weaponType}
                    hasShield={Boolean(selectedChar.equipment.shield)}
                    headTopId={selectedChar.equipment.headTop}
                    headMidId={selectedChar.equipment.headMid}
                    headLowId={selectedChar.equipment.headLow}
                    width={66}
                    height={66}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  {isRenamingChar ? (
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="text"
                          value={renameDraft}
                          maxLength={16}
                          autoFocus
                          onChange={(e) => {
                            setRenameDraft(e.target.value);
                            setRenameError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const res = onRenameCharacter(selectedChar.id, renameDraft);
                              if (res.ok) {
                                setIsRenamingChar(false);
                                setRenameError(null);
                              } else {
                                setRenameError(res.error ?? 'Nome inválido.');
                              }
                            } else if (e.key === 'Escape') {
                              setIsRenamingChar(false);
                              setRenameError(null);
                            }
                          }}
                          className="w-40 rounded border border-[#f0c774] bg-[#1e1712] px-2 py-0.5 text-sm font-bold text-[#fff8ec] outline-none"
                        />
                        <button
                          type="button"
                          title="Salvar nome"
                          onClick={() => {
                            const res = onRenameCharacter(selectedChar.id, renameDraft);
                            if (res.ok) {
                              setIsRenamingChar(false);
                              setRenameError(null);
                            } else {
                              setRenameError(res.error ?? 'Nome inválido.');
                            }
                          }}
                          className="rounded border border-emerald-400/70 bg-emerald-950/80 p-1 text-emerald-200 hover:brightness-110 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Cancelar"
                          onClick={() => {
                            setIsRenamingChar(false);
                            setRenameError(null);
                          }}
                          className="rounded border border-[#c8a15a]/40 bg-[#231b14] p-1 text-[#dfd0b4] hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {renameError && (
                        <span className="text-[10.5px] font-semibold text-red-400">
                          {renameError}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#fff5e2]">
                      <span>
                        {selectedChar.name}{' '}
                        <span className="text-[#f0c774]">— {JOB_META[selectedChar.job].name}</span>
                      </span>
                      <button
                        type="button"
                        title="Renomear personagem"
                        onClick={() => {
                          setRenameDraft(selectedChar.name);
                          setRenameError(null);
                          setIsRenamingChar(true);
                        }}
                        className="rounded border border-[#c8a15a]/35 bg-[#201912] p-1 text-[#d6c29f] transition hover:border-[#f0c774] hover:text-[#fff4de] cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      {isTranscendentJob(selectedChar.job) && (
                        <span className="inline-flex items-center gap-1 rounded border border-fuchsia-400/60 bg-violet-950/80 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-fuchsia-200">
                          <Sparkles className="h-3 w-3 text-fuchsia-300" />
                          Transclasse (+25% HP/SP)
                        </span>
                      )}
                    </div>
                  )}

                  {/* Top HP & SP Bars */}
                  <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
                        <span className="font-extrabold uppercase tracking-wider text-emerald-300">HP</span>
                        <span className="font-mono-num font-bold text-[#e7f8ec]">
                          {selectedChar.hp.toLocaleString()} / {derived.maxHp.toLocaleString()}{' '}
                          <span className="text-[9.5px] text-[#98b9a3]">({hpPct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-sm border border-emerald-900/70 bg-[#1b1411]">
                        <div
                          className={`h-full transition-all duration-300 ${
                            hpPct <= 25
                              ? 'bg-gradient-to-r from-red-700 to-red-400'
                              : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-0.5 flex items-center justify-between text-[10.5px]">
                        <span className="font-extrabold uppercase tracking-wider text-sky-300">SP</span>
                        <span className="font-mono-num font-bold text-[#e0f2fe]">
                          {selectedChar.sp.toLocaleString()} / {derived.maxSp.toLocaleString()}{' '}
                          <span className="text-[9.5px] text-[#8db4c9]">({spPct}%)</span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-sm border border-sky-900/70 bg-[#1b1411]">
                        <div
                          className="h-full bg-gradient-to-r from-sky-600 to-sky-400 transition-all duration-300"
                          style={{ width: `${spPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Base EXP & Job EXP Bars */}
              <div className="grid grid-cols-1 gap-2 border-t border-[#c8a15a]/20 pt-2.5 sm:grid-cols-2">
                <div>
                  <div className="mb-0.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num text-[#cbb99b]">
                      Base Lv <strong className="text-white">{selectedChar.baseLevel}</strong>
                    </span>
                    <span className="font-mono-num text-[10.5px] text-[#e8d7b7]">
                      {reqBaseExp > 0
                        ? `${selectedChar.baseExp.toLocaleString()}/${reqBaseExp.toLocaleString()} (${baseExpPct.toFixed(1)}%)`
                        : 'MAX (Lv 99)'}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm border border-amber-900/60 bg-[#1e1712]">
                    <div
                      className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-300"
                      style={{ width: `${baseExpPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-0.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-num text-[#cbb99b]">
                      Job Lv{' '}
                      <strong className="text-[#f5d999]">
                        {selectedChar.jobLevel} / {JOB_META[selectedChar.job].maxJobLevel}
                      </strong>
                    </span>
                    <span className="font-mono-num text-[10.5px] text-[#e8d7b7]">
                      {reqJobExp > 0
                        ? `${selectedChar.jobExp.toLocaleString()}/${reqJobExp.toLocaleString()} (${jobExpPct.toFixed(1)}%)`
                        : `MAX (Job ${JOB_META[selectedChar.job].maxJobLevel})`}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm border border-indigo-900/70 bg-[#1e1712]">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-violet-400 to-fuchsia-300 transition-all duration-300"
                      style={{ width: `${jobExpPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Persistent Battle Skill & Potion Buffs Box (below character summary card, before attributes) */}
            {(() => {
              const activeBuffs = getActiveSkillBuffs(selectedChar, now);
              const activePot = getActiveAspdPotion(selectedChar, now);
              const activePotDef = activePot ? ITEMS_DB[activePot.itemId] : null;
              if (activeBuffs.length === 0 && !(activePot && activePotDef)) return null;
              return (
                <div className="mb-4 rounded border border-sky-400/35 bg-[#111824] px-3.5 py-2.5 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    Buffs Ativos (Mantidos entre Batalhas)
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activePot && activePotDef && (
                      <div
                        title={`${activePot.name} (+${activePot.bonusPct}% ASPD) — ${formatBuffRemaining(activePot.expiresAt, now)} restantes`}
                        className="flex items-center gap-1.5 rounded border border-amber-400/50 bg-[#271c0d] px-2 py-1 text-[11px]"
                      >
                        <img
                          src={activePotDef.icon}
                          alt={activePot.name}
                          className="h-4 w-4 [image-rendering:pixelated]"
                        />
                        <span className="font-bold text-[#fff4de]">{activePot.name}</span>
                        <span className="font-mono-num text-[10px] font-extrabold text-emerald-300">
                          +{activePot.bonusPct}% ASPD
                        </span>
                        <span className="font-mono-num text-[10px] font-extrabold text-[#fef08a]">
                          {formatBuffRemaining(activePot.expiresAt, now)}
                        </span>
                      </div>
                    )}
                    {activeBuffs.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center gap-1.5 rounded border border-sky-400/40 bg-[#172334] px-2 py-1 text-[11px]"
                      >
                        <img
                          src={b.icon || getSkillIconUrl(b.skillId)}
                          alt={b.name}
                          className="h-4 w-4 [image-rendering:pixelated]"
                        />
                        <span className="font-bold text-[#fff4de]">{b.name}</span>
                        <span className="font-mono-num text-[10px] font-extrabold text-[#fef08a]">
                          {formatBuffRemaining(b.expiresAt, now)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Left: Base Stats */}
              <div className="space-y-2 md:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                    Atributos
                  </div>
                  <div className="flex items-center gap-2 rounded border border-[#f0c774]/50 bg-[#2d2215] px-2.5 py-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d6be93]">
                      Status Points
                    </span>
                    <span className="font-mono-num text-sm font-extrabold text-[#fef08a]">
                      {selectedChar.statPoints}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  {STAT_ROWS.map((row) => {
                    const baseVal = selectedChar.baseStats[row.key];
                    const bonusVal = derived.jobBonuses[row.key];
                    const cost = getStatUpgradeCost(baseVal);
                    const canAfford = selectedChar.statPoints >= cost && baseVal < 99;
                    return (
                      <div
                        key={row.key}
                        title={`${row.label} — ${row.hint}`}
                        className="flex items-center justify-between gap-1 rounded border border-[#c8a15a]/25 bg-[#14100d] px-2 py-1.5 sm:px-2.5 sm:py-2"
                      >
                        <span className="text-xs font-extrabold text-[#f5d999]">{row.label}</span>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <span className="font-mono-num text-xs font-bold text-white sm:text-sm">
                            {baseVal}
                            {bonusVal > 0 && (
                              <span className="text-[11px] text-[#4ade80] sm:text-xs">+{bonusVal}</span>
                            )}
                          </span>
                          <button
                            onClick={() => onUpgradeStat(selectedChar.id, row.key)}
                            disabled={!canAfford}
                            title={`Custa ${cost} Status Points`}
                            className="flex items-center gap-0.5 rounded border border-[#c8a15a]/50 bg-[#2c2116] px-1.5 py-1 text-[11px] font-bold text-[#fde68a] transition hover:bg-[#3f2f1e] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer sm:gap-1 sm:px-2"
                          >
                            <Plus className="h-3 w-3" />
                            <span className="font-mono-num">{cost}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reset Attributes Bar (100.000z or Free in Admin Mode) */}
                {(() => {
                  const refundablePoints = calcRefundableStatPoints(selectedChar.baseStats);
                  const hasResettableStats = refundablePoints > 0;
                  const resetCost = adminMode ? 0 : 100000;
                  const canAffordReset = account.zeny >= resetCost;
                  const canReset = hasResettableStats && canAffordReset;

                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#c8a15a]/25 bg-[#14100d] px-2.5 py-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#e7d6b5]">
                          Resetar Atributos
                        </div>
                        <div className="text-[10px] text-[#9d8a6d]">
                          {hasResettableStats
                            ? `Retorna todos para 1 (+${refundablePoints} Status Points)`
                            : 'Todos os atributos já estão em 1'}
                        </div>
                      </div>

                      {confirmStatReset ? (
                        <div className="flex items-center gap-1 rounded border border-red-400/70 bg-red-950/75 px-2 py-1.5">
                          <span className="text-[10px] font-bold text-red-100">
                            {adminMode ? 'Resetar grátis?' : 'Pagar 100.000z?'}
                          </span>
                          <button
                            type="button"
                            disabled={!canReset}
                            onClick={() => {
                              onResetStats(selectedChar.id);
                              setConfirmStatReset(false);
                            }}
                            className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-red-500 disabled:opacity-40 cursor-pointer"
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmStatReset(false)}
                            className="rounded border border-white/25 bg-[#1a130e] px-1.5 py-0.5 text-[10px] font-bold text-[#e2d3b8] hover:text-white cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canReset}
                          onClick={() => setConfirmStatReset(true)}
                          title={
                            !hasResettableStats
                              ? 'Todos os atributos já estão no valor inicial (1)'
                              : adminMode
                                ? 'Modo Admin: resetar todos os atributos gratuitamente'
                                : canAffordReset
                                  ? 'Resetar todos os atributos por 100.000 Zeny'
                                  : 'Requer 100.000 Zeny para resetar atributos'
                          }
                          className={`flex flex-col items-center justify-center rounded border px-2.5 py-1 text-center transition ${
                            canReset
                              ? adminMode
                                ? 'border-emerald-400/65 bg-emerald-950/60 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-900/70 cursor-pointer'
                                : 'border-amber-400/55 bg-[#2a1c12] text-amber-100 hover:border-amber-300 hover:bg-[#3a2617] cursor-pointer'
                              : 'border-[#c8a15a]/20 bg-[#14100d] text-[#6d5d48] cursor-not-allowed'
                          }`}
                        >
                          <span className="flex items-center gap-1 text-[10.5px] font-extrabold">
                            <RotateCcw className="h-3 w-3" />
                            Resetar Atributos
                          </span>
                          <span
                            className={`font-mono-num text-[9.5px] font-bold ${
                              adminMode
                                ? 'text-emerald-300'
                                : canAffordReset
                                  ? 'text-[#fde68a]'
                                  : 'text-red-400/80'
                            }`}
                          >
                            {adminMode ? 'Grátis (Admin)' : '100.000z'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Right: Derived Combat Stats */}
              <div className="space-y-2 md:col-span-6">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                  Atributos Derivados
                </div>
                <div className="grid grid-cols-2 gap-2 rounded border border-[#c8a15a]/25 bg-[#14100d] p-3 text-xs">
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">ATK</span>
                    <span className="font-mono-num font-bold text-white">
                      {derived.statusAtk} + {derived.weaponAtkMax}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">MATK</span>
                    <span className="font-mono-num font-bold text-[#7dd3fc]">
                      {derived.matkMin} ~ {derived.matkMax}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">DEF</span>
                    <span className="font-mono-num font-bold text-white">
                      {derived.hardDef} + {derived.softDef}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">MDEF</span>
                    <span className="font-mono-num font-bold text-[#c4b5fd]">
                      {derived.hardMdef} + {derived.softMdef}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">HIT</span>
                    <span className="font-mono-num font-bold text-white">{derived.hit}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">FLEE</span>
                    <span className="font-mono-num font-bold text-white">
                      {derived.flee} + {derived.perfectDodge}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">CRIT</span>
                    <span className="font-mono-num font-bold text-[#fde047]">{derived.crit}%</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#c8a15a]/15 pb-1.5">
                    <span className="text-[#a7957b]">ASPD</span>
                    <span className="font-mono-num font-bold text-[#86efac]">
                      {derived.aspd}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#a7957b]">Max HP</span>
                    <span className="font-mono-num font-bold text-[#4ade80]">{derived.maxHp}</span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-[#a7957b]">Max SP</span>
                    <span className="font-mono-num font-bold text-[#38bdf8]">{derived.maxSp}</span>
                  </div>
                  <div className="col-span-2 flex justify-between border-t border-[#c8a15a]/15 pt-1.5">
                    <span className="text-[#a7957b]">Capacidade de Peso (Max Weight)</span>
                    <span className="font-mono-num font-bold text-[#f5d999]">
                      {derived.maxWeight.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Natural Recovery Box */}
                <div className="rounded border border-[#c8a15a]/25 bg-[#14100d] p-3 text-xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#9d8a6d]">
                    Natural Recovery (Pre-Renewal)
                  </div>
                  <div className="mt-1.5 space-y-1 text-[#d7c6a9]">
                    <div className="flex justify-between">
                      <span>HP Recovery (6s / 3s Sitting)</span>
                      <span className="font-mono-num font-bold text-[#4ade80]">
                        +{derived.hpRegenAmount} HP
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>SP Recovery (8s / 4s Sitting)</span>
                      <span className="font-mono-num font-bold text-[#38bdf8]">
                        +{derived.spRegenAmount} SP
                      </span>
                    </div>
                    {derived.hpRegenSkillAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Increase HP Recovery (10s)</span>
                        <span className="font-mono-num font-bold text-[#86efac]">
                          +{derived.hpRegenSkillAmount} HP
                        </span>
                      </div>
                    )}
                    {derived.spRegenSkillAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Increase SP Recovery (10s)</span>
                        <span className="font-mono-num font-bold text-[#7dd3fc]">
                          +{derived.spRegenSkillAmount} SP
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ==================== 2. SKILLS & 5-SKILL AUTO-BATTLE LOADOUT ==================== */}
        {activeWindow === 'skills' && (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:overflow-hidden">
            {/* Active Loadout Bar (with Character Portrait in Header!) */}
            <div className="shrink-0 border-b border-[#c8a15a]/30 bg-[#14100c] px-3 py-2.5 sm:px-5 sm:py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border-2 border-[#c8a15a]/55 bg-gradient-to-b from-[#251d15] to-[#110d0a] shadow-inner">
                    <HeroSpritePreview
                      job={selectedChar.job}
                      gender={selectedChar.gender}
                      hairStyle={selectedChar.hairStyle}
                      hairColor={selectedChar.hairColor}
                      weaponType={derived.weaponType}
                      hasShield={Boolean(selectedChar.equipment.shield)}
                      headTopId={selectedChar.equipment.headTop}
                      headMidId={selectedChar.equipment.headMid}
                      headLowId={selectedChar.equipment.headLow}
                      width={66}
                      height={66}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#fff5e2]">
                      {selectedChar.name}{' '}
                      <span className="text-[#f0c774]">
                        — {JOB_META[selectedChar.job].name} (Base {selectedChar.baseLevel} / Job{' '}
                        {selectedChar.jobLevel})
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f5d999]">
                      Skills Ativas na Batalha ({selectedChar.activeSkillLoadout.length}/
                      {MAX_ACTIVE_BATTLE_SKILLS}) — Ordem de Prioridade
                    </div>
                    <p className="text-[11px] text-[#9e8c72]">
                      Reordene com as setas: a IA tenta conjurar rigorosamente do slot #1 ao #5.
                    </p>
                  </div>
                </div>

                {/* Right Controls: Combat Mode Toggle (Ativo vs Mágico vs Suporte) + Skill Points */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="rounded border border-[#c8a15a]/40 bg-[#1a140e] p-1.5">
                    <div className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[#b9a78a]">
                      Modo de Combate
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSetCombatMode(selectedChar.id, 'active')}
                        title="Ativo: parte para o ataque normalmente e utiliza as skills configuradas"
                        className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                          (selectedChar.combatMode ?? 'active') === 'active'
                            ? 'border-amber-300 bg-amber-900/75 text-[#fef08a] shadow-[0_0_10px_rgba(251,191,36,0.25)]'
                            : 'border-[#c8a15a]/25 bg-[#120e0b] text-[#9a886d] hover:text-[#f3dfb6]'
                        }`}
                      >
                        <Swords className="h-3 w-3" />
                        Ativo
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetCombatMode(selectedChar.id, 'magic')}
                        title="Mágico: ataca os monstros exclusivamente com skills e mantém distância sempre que possível"
                        className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                          (selectedChar.combatMode ?? 'active') === 'magic'
                            ? 'border-violet-300 bg-violet-900/80 text-violet-100 shadow-[0_0_10px_rgba(167,139,250,0.3)]'
                            : 'border-[#c8a15a]/25 bg-[#120e0b] text-[#9a886d] hover:text-violet-200'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        Mágico
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetCombatMode(selectedChar.id, 'support')}
                        title="Suporte: não realiza ataques básicos, mantém distância máxima segura e foca exclusivamente nas skills configuradas"
                        className={`flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                          (selectedChar.combatMode ?? 'active') === 'support'
                            ? 'border-sky-300 bg-sky-900/80 text-sky-100 shadow-[0_0_10px_rgba(56,189,248,0.28)]'
                            : 'border-[#c8a15a]/25 bg-[#120e0b] text-[#9a886d] hover:text-sky-200'
                        }`}
                      >
                        <HeartHandshake className="h-3 w-3" />
                        Suporte
                      </button>
                    </div>
                  </div>

                  {/* Tactical Target-Priority Selector beside Combat Mode */}
                  {(() => {
                    const currentTacticalId = selectedChar.tacticalMode ?? 'normal';
                    const activeTacticalOpt =
                      TACTICAL_MODE_OPTIONS.find((o) => o.id === currentTacticalId) ??
                      TACTICAL_MODE_OPTIONS[0];
                    return (
                      <div className="rounded border border-[#c8a15a]/40 bg-[#1a140e] p-1.5">
                        <div className="mb-1 flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#b9a78a]">
                          <Crosshair className="h-2.5 w-2.5 text-[#f0c774]" />
                          Modo Tático
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {TACTICAL_MODE_OPTIONS.map((opt) => {
                            const active = currentTacticalId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => onSetTacticalMode(selectedChar.id, opt.id)}
                                title={opt.desc}
                                className={`rounded border px-2 py-1 text-[10.5px] font-extrabold transition cursor-pointer ${
                                  active
                                    ? 'border-emerald-300 bg-emerald-900/80 text-emerald-100 shadow-[0_0_10px_rgba(52,211,153,0.28)]'
                                    : 'border-[#c8a15a]/25 bg-[#120e0b] text-[#9a886d] hover:text-[#f3dfb6]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-1.5 max-w-[380px] rounded border border-emerald-400/20 bg-[#120e0b]/90 px-2 py-1 text-[10px] leading-snug text-[#d4c3a3]">
                          <span className="font-bold text-emerald-300">
                            {activeTacticalOpt.label}:
                          </span>{' '}
                          {activeTacticalOpt.desc}
                        </p>
                      </div>
                    );
                  })()}

                  <div className="flex items-stretch gap-2">
                    {(() => {
                      const charTier = getJobTier(selectedChar.job);
                      const hasResettableSkills = Object.entries(selectedChar.skills).some(
                        ([skId, lv]) => {
                          if (!lv || lv <= 0 || skId === 'nv_firstaid') return false;
                          const sk = SKILLS_DB[skId];
                          const skTier = sk ? getJobTier(sk.job) : 'first';
                          return charTier === 'novice' ? skTier === 'novice' : skTier !== 'novice';
                        }
                      );
                      const resetCost = adminMode ? 0 : 100000;
                      const canAffordReset = account.zeny >= resetCost;
                      const canReset = hasResettableSkills && canAffordReset;

                      return (
                        <div className="flex flex-col justify-center">
                          {confirmSkillReset ? (
                            <div className="flex items-center gap-1 rounded border border-red-400/70 bg-red-950/75 px-2 py-1.5">
                              <span className="text-[10px] font-bold text-red-100">
                                {adminMode ? 'Resetar grátis?' : 'Pagar 100.000z?'}
                              </span>
                              <button
                                type="button"
                                disabled={!canReset}
                                onClick={() => {
                                  onResetSkills(selectedChar.id);
                                  setConfirmSkillReset(false);
                                }}
                                className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-red-500 disabled:opacity-40 cursor-pointer"
                              >
                                Sim
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmSkillReset(false)}
                                className="rounded border border-white/25 bg-[#1a130e] px-1.5 py-0.5 text-[10px] font-bold text-[#e2d3b8] hover:text-white cursor-pointer"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!canReset}
                              onClick={() => setConfirmSkillReset(true)}
                              title={
                                !hasResettableSkills
                                  ? 'Nenhuma habilidade aprendida para resetar'
                                  : adminMode
                                    ? 'Modo Admin: resetar todas as skills gratuitamente'
                                    : canAffordReset
                                      ? 'Resetar todas as habilidades por 100.000 Zeny'
                                      : 'Requer 100.000 Zeny para resetar habilidades'
                              }
                              className={`flex h-full flex-col items-center justify-center rounded border px-2.5 py-1 text-center transition ${
                                canReset
                                  ? adminMode
                                    ? 'border-emerald-400/65 bg-emerald-950/60 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-900/70 cursor-pointer'
                                    : 'border-amber-400/55 bg-[#2a1c12] text-amber-100 hover:border-amber-300 hover:bg-[#3a2617] cursor-pointer'
                                  : 'border-[#c8a15a]/20 bg-[#14100d] text-[#6d5d48] cursor-not-allowed'
                              }`}
                            >
                              <span className="flex items-center gap-1 text-[10.5px] font-extrabold">
                                <RotateCcw className="h-3 w-3" />
                                Resetar Skills
                              </span>
                              <span
                                className={`font-mono-num text-[9.5px] font-bold ${
                                  adminMode
                                    ? 'text-emerald-300'
                                    : canAffordReset
                                      ? 'text-[#fde68a]'
                                      : 'text-red-400/80'
                                }`}
                              >
                                {adminMode ? 'Grátis (Admin)' : '100.000z'}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    <div className="rounded border border-[#f0c774]/50 bg-[#2d2215] px-3 py-1.5 text-right">
                      <div className="text-[10px] uppercase tracking-wider text-[#d6be93]">
                        Skill Points (
                        {getJobTier(selectedChar.job) === 'novice'
                          ? 'Aprendiz'
                          : getJobTier(selectedChar.job) === 'second'
                            ? '2ª Classe'
                            : '1ª Classe'}
                        )
                      </div>
                      <div className="font-mono-num text-lg font-extrabold text-[#fef08a]">
                        {getCharacterTierSkillPoints(selectedChar, getJobTier(selectedChar.job))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {(selectedChar.combatMode ?? 'active') === 'magic' && (
                <div className="mt-2 flex items-center gap-2 rounded border border-violet-400/50 bg-violet-950/50 px-3 py-1.5 text-[11px] text-violet-200">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" />
                  <span>
                    <strong>Modo Mágico ativo:</strong> {selectedChar.name} não fará ataques básicos
                    — atacará exclusivamente com as skills configuradas abaixo e manterá distância
                    dos monstros na medida do possível.
                  </span>
                </div>
              )}

              {(selectedChar.combatMode ?? 'active') === 'support' && (
                <div className="mt-2 flex items-center gap-2 rounded border border-sky-400/45 bg-sky-950/50 px-3 py-1.5 text-[11px] text-sky-200">
                  <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>
                    <strong>Modo Suporte ativo:</strong> {selectedChar.name} não fará ataques
                    básicos — ficará na retaguarda máxima focando exclusivamente nas skills
                    configuradas abaixo.
                  </span>
                </div>
              )}

              {/* Priority-Ordered 5-Slot Active Loadout Bar with Reorder & Cast-Level Controls */}
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
                {Array.from({ length: MAX_ACTIVE_BATTLE_SKILLS }, (_, i) => {
                  const skId = selectedChar.activeSkillLoadout[i];
                  const sk = skId ? SKILLS_DB[skId] : null;
                  const lv = skId ? selectedChar.skills[skId] ?? 0 : 0;
                  const castLv = skId ? getSkillCastLevel(selectedChar, skId) : 0;
                  const totalEquipped = selectedChar.activeSkillLoadout.length;
                  const canMoveLeft = Boolean(sk) && i > 0;
                  const canMoveRight = Boolean(sk) && i < totalEquipped - 1;
                  return (
                    <div
                      key={i}
                      className={`relative flex flex-col justify-between rounded border p-1.5 text-left ${
                        sk
                          ? 'border-[#f0c774]/70 bg-[#2a2015]'
                          : 'border-dashed border-[#c8a15a]/25 bg-[#120e0b]'
                      }`}
                    >
                      {sk ? (
                        <>
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono-num shrink-0 rounded bg-[#140f0a] px-1 py-0.2 text-[9px] font-black text-[#fef08a]">
                              #{i + 1}
                            </span>
                            <img
                              src={getSkillIconUrl(sk.id)}
                              alt={sk.name}
                              className="h-5 w-5 shrink-0 rounded-sm border border-[#c8a15a]/45 bg-[#120e0b] [image-rendering:pixelated]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[10.5px] font-bold text-[#fff3d6]">
                                {sk.name}
                              </div>
                              <div className="font-mono-num text-[9.5px] text-[#f0c774]">
                                {castLv < lv ? (
                                  <span className="text-sky-300">
                                    Uso Lv {castLv}/{lv}
                                  </span>
                                ) : (
                                  `Lv ${lv}`
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-1 border-t border-[#c8a15a]/20 pt-1">
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={!canMoveLeft}
                                onClick={() => onReorderBattleSkill(selectedChar.id, i, i - 1)}
                                title="Aumentar prioridade (mover para esquerda)"
                                className="flex h-4 w-5 items-center justify-center rounded border border-[#c8a15a]/35 bg-[#19130d] text-[#f5d999] hover:border-[#fef08a] hover:bg-[#342617] disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
                              >
                                <ChevronLeft className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={!canMoveRight}
                                onClick={() => onReorderBattleSkill(selectedChar.id, i, i + 1)}
                                title="Diminuir prioridade (mover para direita)"
                                className="flex h-4 w-5 items-center justify-center rounded border border-[#c8a15a]/35 bg-[#19130d] text-[#f5d999] hover:border-[#fef08a] hover:bg-[#342617] disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
                              >
                                <ChevronRight className="h-3 w-3" />
                              </button>
                            </div>
                            {lv > 1 && (
                              <div
                                className="flex items-center gap-0.5"
                                title="Selecionar nível de conjuração na batalha"
                              >
                                <button
                                  type="button"
                                  disabled={castLv <= 1}
                                  onClick={() =>
                                    onSetSkillUseLevel(selectedChar.id, sk.id, castLv - 1)
                                  }
                                  className="flex h-4 w-4 items-center justify-center rounded border border-sky-400/45 bg-[#111c29] text-sky-200 hover:bg-sky-900/75 disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
                                >
                                  <Minus className="h-2.5 w-2.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={castLv >= lv}
                                  onClick={() =>
                                    onSetSkillUseLevel(selectedChar.id, sk.id, castLv + 1)
                                  }
                                  className="flex h-4 w-4 items-center justify-center rounded border border-sky-400/45 bg-[#111c29] text-sky-200 hover:bg-sky-900/75 disabled:cursor-not-allowed disabled:opacity-25 cursor-pointer"
                                >
                                  <Plus className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => onToggleBattleSkill(selectedChar.id, sk.id)}
                              title="Remover da barra de batalha"
                              className="flex h-4 w-4 items-center justify-center rounded border border-red-500/35 bg-[#291414] text-red-300 hover:bg-red-900/80 hover:text-white cursor-pointer"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex h-12 items-center justify-center text-[10px] text-[#6d5d48]">
                          Prioridade #{i + 1}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Skill Tree List Grouped by Class Tier (Aprendiz / 1ª Classe / 2ª Classe) */}
            {(() => {
              const grouped = getSkillsByTierForJob(selectedChar.job);
              const charTier = getJobTier(selectedChar.job);
              const baseFirstJob = getBaseFirstJob(selectedChar.job);
              const baseSecondJob = getBaseSecondJob(selectedChar.job);
              const isTrans2nd = isTranscendentSecondJob(selectedChar.job);
              const baseSecondSkills = grouped.second.filter((s) => !isTranscendentSecondJob(s.job));
              const transOnlySkills = getTransOnlySkillsForJob(selectedChar.job);
              const destinedTransJob = isNormalSecondJob(selectedChar.job)
                ? getTransSecondFromSecond(selectedChar.job)
                : selectedChar.rebirthFromJob
                  ? getTransSecondFromSecond(selectedChar.rebirthFromJob)
                  : null;
              const noviceSpent = selectedChar.skills.nv_basic ?? 0;
              const novicePts = getCharacterTierSkillPoints(selectedChar, 'novice');
              const firstPts = getCharacterTierSkillPoints(selectedChar, 'first');
              const firstSpent = grouped.first.reduce(
                (sum, sk) => sum + (selectedChar.skills[sk.id] ?? 0),
                0
              );
              const secondPts = getCharacterTierSkillPoints(selectedChar, 'second');
              const secondSpent = baseSecondSkills.reduce(
                (sum, sk) => sum + (selectedChar.skills[sk.id] ?? 0),
                0
              );
              const transSpent = transOnlySkills.reduce(
                (sum, sk) => sum + (selectedChar.skills[sk.id] ?? 0),
                0
              );
              const secondPreviews =
                selectedChar.rebirthFromJob && charTier !== 'second'
                  ? [
                      JOB_META[
                        getTransSecondFromSecond(selectedChar.rebirthFromJob) ??
                          selectedChar.rebirthFromJob
                      ].name,
                    ]
                  : (SECOND_JOB_PREVIEWS[selectedChar.job] ?? []);
              const showBasicSkillHint = needsBasicSkillForJobChange(selectedChar);
              const showFirstSkillSpendHint = needsSpendFirstSkillPointsForJobChange(selectedChar);
              const showRebirthSkillSpendHint = needsSpendSecondSkillPointsForRebirth(selectedChar);

              const renderSkillRow = (sk: SkillNodeDef) => {
                const curLv = selectedChar.skills[sk.id] ?? 0;
                const castLv = curLv > 0 ? getSkillCastLevel(selectedChar, sk.id) : 1;
                const check = canLearnSkill(selectedChar, sk.id);
                const isEquipped = selectedChar.activeSkillLoadout.includes(sk.id);
                const canEquipMore =
                  selectedChar.activeSkillLoadout.length < MAX_ACTIVE_BATTLE_SKILLS;
                const sp = sk.spCost ? sk.spCost(curLv > 0 ? castLv : 1) : 0;
                const isQuestSkill = sk.id === 'nv_firstaid';

                return (
                  <div
                    key={sk.id}
                    className={`flex flex-col justify-between gap-3 rounded border p-3.5 sm:flex-row sm:items-center ${
                      curLv > 0
                        ? 'border-[#c8a15a]/45 bg-[#1f1812]'
                        : 'border-[#c8a15a]/20 bg-[#14100d]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded border p-1 ${
                          curLv > 0
                            ? 'border-[#f0c774]/60 bg-[#14100c] shadow-inner'
                            : 'border-[#c8a15a]/25 bg-[#100d0a] opacity-70'
                        }`}
                      >
                        <img
                          src={getSkillIconUrl(sk.id)}
                          alt={sk.name}
                          className={`h-6 w-6 [image-rendering:pixelated] ${
                            curLv === 0 ? 'grayscale-[45%]' : ''
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#fff5e2]">{sk.name}</span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            sk.type === 'active'
                              ? 'bg-amber-900/60 text-amber-200'
                              : 'bg-sky-950/80 text-sky-300'
                          }`}
                        >
                          {sk.type}
                        </span>
                        {isQuestSkill && (
                          <span className="rounded bg-emerald-950/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                            Quest Skill
                          </span>
                        )}
                        {sk.id === 'nv_basic' &&
                          (selectedChar.job === 'novice' || selectedChar.job === 'high_novice') &&
                          curLv < 9 && (
                            <span className="rounded bg-amber-950/80 px-1.5 py-0.5 text-[10px] font-bold text-[#fef08a]">
                              Lv 9 libera {selectedChar.job === 'high_novice' ? 'High 1ª Classe' : '1ª Classe'}
                            </span>
                          )}
                        <span className="font-mono-num text-xs font-bold text-[#f0c774]">
                          Lv {curLv} / {sk.maxLevel}
                        </span>
                        {sk.type === 'active' && (
                          <span className="font-mono-num text-[11px] text-[#7dd3fc]">
                            SP: {sp}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#bba98c]">{sk.description}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px]">
                        <span className="font-semibold text-[#86efac]">
                          {sk.effectSummary(curLv > 0 ? castLv : 1)}
                        </span>
                        {sk.prereqs && sk.prereqs.length > 0 && (
                          <span className="text-[#c99765]">
                            Req:{' '}
                            {sk.prereqs
                              .map((p) => `${SKILLS_DB[p.skillId]?.name ?? p.skillId} Lv ${p.level}`)
                              .join(', ')}
                          </span>
                        )}
                      </div>
                      {(() => {
                        const baseFirstJob = getBaseFirstJob(selectedChar.job);
                        const firstClassUnlocks = (FIRST_CLASS_UNLOCKS_BY_SKILL[sk.id] ?? []).filter(
                          (u) =>
                            u.job === selectedChar.job ||
                            (baseFirstJob !== 'novice' && u.job === baseFirstJob)
                        );
                        const rawSecondUnlocks = SECOND_CLASS_UNLOCKS_BY_SKILL[sk.id] ?? [];
                        const visibleSecondUnlocks =
                          charTier === 'second'
                            ? rawSecondUnlocks.filter(
                                (u) =>
                                  u.job === selectedChar.job ||
                                  (baseSecondJob && u.job === baseSecondJob) ||
                                  (destinedTransJob && u.job === destinedTransJob)
                              )
                            : isTranscendentJob(selectedChar.job) && destinedTransJob
                              ? rawSecondUnlocks.filter(
                                  (u) =>
                                    u.job === destinedTransJob ||
                                    u.job === selectedChar.rebirthFromJob
                                )
                              : rawSecondUnlocks.filter((u) => !isTranscendentSecondJob(u.job));

                        if (firstClassUnlocks.length === 0 && visibleSecondUnlocks.length === 0) {
                          return null;
                        }

                        const hasTransUnlock = visibleSecondUnlocks.some((u) =>
                          isTranscendentSecondJob(u.job)
                        );

                        return (
                          <div className="mt-1.5 space-y-1">
                            {firstClassUnlocks.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                                <span className="font-bold text-sky-300">Libera 1ª Classe:</span>
                                {firstClassUnlocks.map((u) => {
                                  const met = curLv >= u.reqLevel;
                                  return (
                                    <span
                                      key={`first_${u.job}_${u.skillId}`}
                                      className={`rounded border px-1.5 py-0.5 font-semibold ${
                                        met
                                          ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                                          : 'border-sky-400/40 bg-sky-950/50 text-sky-200'
                                      }`}
                                    >
                                      {u.skillName} (Nv {u.reqLevel})
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                            {visibleSecondUnlocks.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                                <span className="font-bold text-[#d8b4fe]">
                                  {hasTransUnlock && charTier === 'second'
                                    ? 'Libera Transclasse:'
                                    : 'Libera 2ª Classe:'}
                                </span>
                                {visibleSecondUnlocks.map((u) => {
                                  const met = curLv >= u.reqLevel;
                                  return (
                                    <span
                                      key={`${u.job}_${u.skillId}`}
                                      className={`rounded border px-1.5 py-0.5 font-semibold ${
                                        met
                                          ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                                          : isTranscendentSecondJob(u.job)
                                            ? 'border-fuchsia-400/45 bg-fuchsia-950/50 text-fuchsia-200'
                                            : 'border-purple-400/35 bg-purple-950/45 text-purple-200'
                                      }`}
                                    >
                                      [{JOB_META[u.job].name}] {u.skillName} (Nv {u.reqLevel})
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {sk.type === 'active' && curLv > 1 && (
                        <div
                          className="flex items-center gap-1 rounded border border-sky-400/45 bg-[#111a26] px-1.5 py-1"
                          title="Escolher nível usado em batalha (ex: conjuração mais rápida / menor gasto de SP)"
                        >
                          <button
                            type="button"
                            disabled={castLv <= 1}
                            onClick={() =>
                              onSetSkillUseLevel(selectedChar.id, sk.id, castLv - 1)
                            }
                            className="flex h-5 w-5 items-center justify-center rounded border border-sky-400/40 bg-[#182738] text-sky-200 hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono-num min-w-[54px] text-center text-[10.5px] font-extrabold text-sky-200">
                            Uso Lv {castLv}
                          </span>
                          <button
                            type="button"
                            disabled={castLv >= curLv}
                            onClick={() =>
                              onSetSkillUseLevel(selectedChar.id, sk.id, castLv + 1)
                            }
                            className="flex h-5 w-5 items-center justify-center rounded border border-sky-400/40 bg-[#182738] text-sky-200 hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      {sk.type === 'active' && curLv > 0 && (
                        <button
                          onClick={() => onToggleBattleSkill(selectedChar.id, sk.id)}
                          disabled={!isEquipped && !canEquipMore}
                          className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-bold transition cursor-pointer disabled:opacity-35 ${
                            isEquipped
                              ? 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200 hover:bg-emerald-900/70'
                              : 'border-[#c8a15a]/45 bg-[#261d15] text-[#f3dfb6] hover:border-[#f0c774]'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Na Batalha
                            </>
                          ) : (
                            'Equipar'
                          )}
                        </button>
                      )}

                      {!isQuestSkill && (
                        <button
                          onClick={() => onLearnSkill(selectedChar.id, sk.id)}
                          disabled={!check.ok}
                          title={check.reason ?? 'Aumentar nível da skill'}
                          className="flex items-center gap-1 rounded border border-[#f0c774]/60 bg-[#352616] px-3 py-1.5 text-xs font-bold text-[#fef08a] transition hover:bg-[#49341d] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Lv+1
                        </button>
                      )}
                    </div>
                  </div>
                );
              };

              return (
                <div className="space-y-3 p-3 sm:p-5 md:min-h-0 md:flex-1 md:overflow-y-auto">
                  {canChangeAnyJob(selectedChar) && (
                    <div
                      className={`flex flex-wrap items-center justify-between gap-3 rounded border-2 px-4 py-3 text-xs ${
                        canRebirth(selectedChar)
                          ? 'border-fuchsia-300 bg-gradient-to-r from-[#2e1042] via-[#4a1669] to-[#2e1042] text-fuchsia-100 shadow-[0_0_22px_rgba(217,70,239,0.3)]'
                          : 'border-[#fef08a] bg-gradient-to-r from-[#3f2c0d] via-[#543b12] to-[#3f2c0d] text-[#fef3c7] shadow-[0_0_20px_rgba(254,240,138,0.25)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Crown
                          className={`h-5 w-5 shrink-0 ${
                            canRebirth(selectedChar) ? 'text-fuchsia-300' : 'text-[#fef08a]'
                          }`}
                        />
                        <span>
                          {canRebirth(selectedChar) ? (
                            <>
                              <strong>
                                {selectedChar.name} atingiu o ápice (Lv 99 / Job 50) e está pronto
                                para o Renascimento da Valquíria!
                              </strong>{' '}
                              Renasça como High Novice (+25% HP/SP, 100 pontos iniciais) rumo a{' '}
                              <strong className="text-fuchsia-200">
                                {destinedTransJob ? JOB_META[destinedTransJob].name : 'Transclasse'}
                              </strong>
                              .
                            </>
                          ) : canChangeFirstJob(selectedChar) ? (
                            <>
                              <strong>
                                {selectedChar.name} está pronto para a Mudança de{' '}
                                {selectedChar.job === 'high_novice' ? 'High 1ª Classe' : '1ª Classe'}!
                              </strong>{' '}
                              {JOB_META[selectedChar.job].name} Job Lv 10 e Basic Skill Lv 9 concluídos.
                            </>
                          ) : (
                            <>
                              <strong>
                                {selectedChar.name} está pronto para a Ascensão para{' '}
                                {isTranscendentJob(selectedChar.job) ? 'Transclasse' : '2ª Classe'}!
                              </strong>{' '}
                              {JOB_META[selectedChar.job].name} Job Lv {selectedChar.jobLevel}
                              {selectedChar.jobLevel < 50
                                ? ' (você pode evoluir agora ou esperar até o Job 50 para mais pontos da 1ª Classe).'
                                : ' atingido — pontos máximos da 1ª Classe aproveitados!'}
                            </>
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenJobChange}
                        className={`shrink-0 rounded border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:brightness-110 cursor-pointer ${
                          canRebirth(selectedChar)
                            ? 'border-fuchsia-200 bg-gradient-to-b from-violet-600 to-purple-900'
                            : 'border-[#fef08a] bg-gradient-to-b from-[#ca8a04] to-[#854d0e]'
                        }`}
                      >
                        {canRebirth(selectedChar) ? 'Renascer (Valquíria)' : 'Mudar de Classe'}
                      </button>
                    </div>
                  )}

                  {showBasicSkillHint && (
                    <div className="flex items-center gap-2.5 rounded border border-[#fef08a]/65 bg-gradient-to-r from-[#36270e] to-[#261b0b] px-3.5 py-2.5 text-xs text-[#fef3c7]">
                      <Crown className="h-4 w-4 shrink-0 text-[#fef08a]" />
                      <span>
                        <strong>{JOB_META[selectedChar.job].name} Job Lv 10 atingido!</strong> Invista
                        todos os seus pontos em <strong>Basic Skill até o Lv 9</strong> para liberar
                        a Mudança de Classe.
                      </span>
                    </div>
                  )}

                  {showFirstSkillSpendHint && (
                    <div className="flex items-center gap-2.5 rounded border border-[#fef08a]/65 bg-gradient-to-r from-[#36270e] to-[#261b0b] px-3.5 py-2.5 text-xs text-[#fef3c7]">
                      <Crown className="h-4 w-4 shrink-0 text-[#fef08a]" />
                      <span>
                        <strong>Job Lv {selectedChar.jobLevel} atingido!</strong> Gaste todos os seus{' '}
                        <strong>{firstPts} pontos de 1ª Classe</strong> restantes para liberar a
                        evolução para{' '}
                        <strong>
                          {isTranscendentJob(selectedChar.job) ? 'Transclasse' : '2ª Classe'}
                        </strong>
                        {secondPreviews.length > 0 ? ` (${secondPreviews.join(' / ')})` : ''}.
                      </span>
                    </div>
                  )}

                  {showRebirthSkillSpendHint && (
                    <div className="flex items-center gap-2.5 rounded border border-fuchsia-400/70 bg-gradient-to-r from-[#2e1042] to-[#1e0b2e] px-3.5 py-2.5 text-xs text-fuchsia-100">
                      <Crown className="h-4 w-4 shrink-0 text-fuchsia-300" />
                      <span>
                        <strong>Base Lv 99 & Job Lv 50 atingidos!</strong> Gaste todos os seus{' '}
                        <strong>{secondPts} pontos restantes</strong> para liberar o{' '}
                        <strong>Renascimento da Valquíria (Transclasse)</strong>.
                      </span>
                    </div>
                  )}

                  {/* 1. APRENDIZ (NOVICE) GROUP */}
                  <div className="overflow-hidden rounded-md border border-[#c8a15a]/35 bg-[#14100d]">
                    <button
                      type="button"
                      onClick={() => toggleSkillGroup('novice')}
                      className="flex w-full items-center justify-between gap-3 bg-[#1d1712] px-4 py-2.5 text-left transition hover:bg-[#261e17] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {expandedSkillGroups.novice ? (
                          <ChevronDown className="h-4 w-4 text-[#f0c774]" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-[#b4a185]" />
                        )}
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-[#f5e3c0]">
                          Aprendiz (Novice)
                        </span>
                        <span className="font-mono-num rounded bg-[#2a2118] px-1.5 py-0.5 text-[10px] font-semibold text-[#d6be93]">
                          Basic Skill {noviceSpent}/9
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {novicePts > 0 && (
                          <span className="font-mono-num rounded bg-sky-400/20 px-2 py-0.5 text-[10px] font-extrabold text-[#7dd3fc]">
                            +{novicePts} pt{novicePts > 1 ? 's' : ''}
                          </span>
                        )}
                        <span className="text-[10px] font-semibold text-[#9a886d]">
                          {grouped.novice.length} skills
                        </span>
                      </div>
                    </button>
                    {expandedSkillGroups.novice && (
                      <div className="space-y-2.5 border-t border-[#c8a15a]/20 p-3">
                        {grouped.novice.map(renderSkillRow)}
                      </div>
                    )}
                  </div>

                  {/* 2. PRIMEIRA CLASSE GROUP */}
                  <div className="overflow-hidden rounded-md border border-[#c8a15a]/35 bg-[#14100d]">
                    <button
                      type="button"
                      onClick={() => toggleSkillGroup('first')}
                      className="flex w-full items-center justify-between gap-3 bg-[#1d1712] px-4 py-2.5 text-left transition hover:bg-[#261e17] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {expandedSkillGroups.first ? (
                          <ChevronDown className="h-4 w-4 text-[#f0c774]" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-[#b4a185]" />
                        )}
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-[#f5e3c0]">
                          Primeira Classe
                          {charTier !== 'novice' ? ` — ${JOB_META[baseFirstJob].name}` : ''}
                        </span>
                        {charTier === 'novice' ? (
                          <span className="flex items-center gap-1 rounded bg-[#241c14] px-1.5 py-0.5 text-[10px] font-semibold text-[#9a886d]">
                            <Lock className="h-2.5 w-2.5" />
                            Job Lv 10 + Basic 9
                          </span>
                        ) : (
                          <span className="font-mono-num rounded bg-[#2a2118] px-1.5 py-0.5 text-[10px] font-semibold text-[#d6be93]">
                            {firstSpent} pts gastos
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {firstPts > 0 && (
                          <span className="font-mono-num rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-[#fef08a]">
                            +{firstPts} pt{firstPts > 1 ? 's' : ''}
                          </span>
                        )}
                        {charTier !== 'novice' && (
                          <span className="text-[10px] font-semibold text-[#9a886d]">
                            {grouped.first.length} skills
                          </span>
                        )}
                      </div>
                    </button>
                    {expandedSkillGroups.first && (
                      <div className="space-y-2.5 border-t border-[#c8a15a]/20 p-3">
                        {charTier === 'novice' ? (
                          <div className="rounded border border-dashed border-[#c8a15a]/25 bg-[#120e0b] px-4 py-3 text-xs text-[#9e8c72]">
                            Alcance <strong>Job Lv 10</strong> e distribua os 9 pontos em{' '}
                            <strong>Basic Skill</strong> como Aprendiz para escolher sua Primeira
                            Classe. Ao evoluir, o Job Lv volta para 1 e o primeiro ponto de skill da
                            nova classe é liberado no Job Lv 2.
                          </div>
                        ) : (
                          grouped.first.map(renderSkillRow)
                        )}
                      </div>
                    )}
                  </div>

                  {/* 3. SEGUNDA CLASSE GROUP */}
                  <div
                    className={`overflow-hidden rounded-md border bg-[#14100d] ${
                      charTier === 'second'
                        ? 'border-[#f0c774]/55 shadow-[0_0_16px_rgba(240,199,116,0.12)]'
                        : 'border-[#c8a15a]/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSkillGroup('second')}
                      className="flex w-full items-center justify-between gap-3 bg-[#1d1712] px-4 py-2.5 text-left transition hover:bg-[#261e17] cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        {expandedSkillGroups.second ? (
                          <ChevronDown className="h-4 w-4 text-[#f0c774]" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-[#b4a185]" />
                        )}
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-[#fef08a]">
                          Segunda Classe
                          {charTier === 'second'
                            ? ` — ${JOB_META[baseSecondJob ?? selectedChar.job].name}`
                            : secondPreviews.length > 0
                              ? ` — ${secondPreviews.join(' / ')}`
                              : ''}
                        </span>
                        {charTier === 'second' ? (
                          <span className="font-mono-num rounded bg-[#2a2118] px-1.5 py-0.5 text-[10px] font-semibold text-[#d6be93]">
                            {secondSpent} pts gastos
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 rounded bg-[#241c14] px-1.5 py-0.5 text-[10px] font-semibold text-[#d9b87c]">
                            <Lock className="h-2.5 w-2.5" />
                            Job Lv 40+
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {secondPts > 0 && !isTrans2nd && (
                          <span className="font-mono-num rounded bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold text-[#fef08a]">
                            +{secondPts} pt{secondPts > 1 ? 's' : ''}
                          </span>
                        )}
                        {charTier === 'second' && (
                          <span className="text-[10px] font-semibold text-[#9a886d]">
                            {baseSecondSkills.length} skills
                          </span>
                        )}
                      </div>
                    </button>
                    {expandedSkillGroups.second && (
                      <div className="space-y-2.5 border-t border-[#c8a15a]/20 p-3">
                        {charTier === 'second' ? (
                          baseSecondSkills.map(renderSkillRow)
                        ) : (
                          <div className="rounded border border-dashed border-[#c8a15a]/25 bg-[#120e0b] px-4 py-3 text-xs text-[#9e8c72] space-y-1.5">
                            <p>
                              As <strong>Segundas Classes</strong> desbloqueiam a partir do{' '}
                              <strong>Job Lv 40</strong> na Primeira Classe (até Job Lv 50 para
                              máximo de pontos da 1ª Classe)
                              {secondPreviews.length > 0 && (
                                <>
                                  {' '}
                                  (<span className="text-[#fef08a]">{secondPreviews.join(' ou ')}</span>)
                                </>
                              )}
                              .
                            </p>
                            <p className="text-[11px] text-[#c99765]">
                              Regra oficial RO: gaste todos os pontos de habilidade da 1ª Classe
                              antes de evoluir. Ao se tornar 2ª Classe, novos pontos podem ser
                              investidos tanto nas skills de 2ª Classe quanto em skills restantes
                              da 1ª Classe.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 4. TRANSCLASSE GROUP (Dedicated Transcendent 2nd Class Skills, Job Lv 70!) */}
                  {(isTrans2nd || isNormalSecondJob(selectedChar.job) || isTranscendentJob(selectedChar.job)) && (
                    <div
                      className={`overflow-hidden rounded-md border bg-[#140f19] ${
                        isTrans2nd
                          ? 'border-fuchsia-400/65 shadow-[0_0_18px_rgba(217,70,239,0.16)]'
                          : 'border-fuchsia-400/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSkillGroup('trans')}
                        className="flex w-full items-center justify-between gap-3 bg-[#1e1426] px-4 py-2.5 text-left transition hover:bg-[#291b34] cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {expandedSkillGroups.trans ? (
                            <ChevronDown className="h-4 w-4 text-fuchsia-300" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-fuchsia-300/70" />
                          )}
                          <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
                          <span className="font-display text-xs font-bold uppercase tracking-wider text-fuchsia-200">
                            Transclasse
                            {isTrans2nd
                              ? ` — ${JOB_META[selectedChar.job].name}`
                              : destinedTransJob
                                ? ` — ${JOB_META[destinedTransJob].name}`
                                : ''}
                          </span>
                          {isTrans2nd ? (
                            <span className="font-mono-num rounded bg-fuchsia-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-200">
                              {transSpent} pts gastos • Job Máx 70
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 rounded bg-fuchsia-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                              <Lock className="h-2.5 w-2.5" />
                              {isTranscendentJob(selectedChar.job)
                                ? 'Job Lv 40+ (High 1st)'
                                : 'Base Lv 99 + Job Lv 50'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {secondPts > 0 && isTrans2nd && (
                            <span className="font-mono-num rounded bg-fuchsia-500/25 px-2 py-0.5 text-[10px] font-extrabold text-fuchsia-200">
                              +{secondPts} pt{secondPts > 1 ? 's' : ''}
                            </span>
                          )}
                          {isTrans2nd && (
                            <span className="text-[10px] font-semibold text-fuchsia-300/80">
                              {transOnlySkills.length} skills exclusivas
                            </span>
                          )}
                        </div>
                      </button>
                      {expandedSkillGroups.trans && (
                        <div className="space-y-2.5 border-t border-fuchsia-400/20 p-3">
                          {isTrans2nd ? (
                            transOnlySkills.map(renderSkillRow)
                          ) : (
                            <div className="rounded border border-dashed border-fuchsia-400/30 bg-[#120d17] px-4 py-3 text-xs text-[#cbb8d9] space-y-1.5">
                              <p>
                                {isTranscendentJob(selectedChar.job) ? (
                                  <>
                                    Continue evoluindo até <strong>Job Lv 40–50</strong> como{' '}
                                    <strong>{JOB_META[selectedChar.job].name}</strong> para despertar{' '}
                                    <strong className="text-fuchsia-200">
                                      {destinedTransJob ? JOB_META[destinedTransJob].name : 'sua Transclasse'}
                                    </strong>{' '}
                                    com Job máximo 70 e habilidades lendárias!
                                  </>
                                ) : (
                                  <>
                                    Ao alcançar <strong>Base Lv 99</strong> e{' '}
                                    <strong>Job Lv 50</strong> como {JOB_META[selectedChar.job].name},
                                    você poderá realizar o{' '}
                                    <strong className="text-fuchsia-200">Renascimento da Valquíria</strong>{' '}
                                    (1.285.000z) para renascer com <strong>+25% HP/SP</strong>,{' '}
                                    <strong>100 pontos iniciais</strong> e evoluir para{' '}
                                    <strong className="text-fuchsia-200">
                                      {destinedTransJob ? JOB_META[destinedTransJob].name : 'Transclasse'}
                                    </strong>{' '}
                                    (Job Lv 70)!
                                  </>
                                )}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================== 3. EQUIPMENT PAPER-DOLL WINDOW (CLASSIC RO 5-ROW 2-COL + CENTER HERO + HEADGEARS + ARROWS!) ==================== */}
        {activeWindow === 'equipment' && (() => {
          const renderEquipSlotCard = (
            slot: EquipSlot,
            label: string,
            compact = false
          ) => {
            const itemId = selectedChar.equipment[slot];
            const item = itemId ? ITEMS_DB[itemId] : null;
            const itemRefine = selectedChar.equippedRefines?.[slot] ?? 0;
            const itemCards = normalizeCardList(selectedChar.equippedCards?.[slot]);
            const maxSlots = item?.slots ?? 0;
            const isActiveSlot = swapSlot === slot;
            const availCount = account.inventory.filter((e) => {
              if (e.quantity <= 0) return false;
              const eqSlot = ITEMS_DB[e.itemId]?.equipSlot;
              if (slot === 'acc1' || slot === 'acc2') return eqSlot === 'acc1' || eqSlot === 'acc2';
              return eqSlot === slot;
            }).length;

            const ammoStockQty =
              slot === 'ammo' && itemId
                ? account.inventory.find((e) => e.itemId === itemId)?.quantity ?? 0
                : null;

            const twoHandedMirrorWeapon =
              slot === 'shield' &&
              !item &&
              selectedChar.equipment.weapon &&
              isTwoHandedWeapon(selectedChar.equipment.weapon)
                ? ITEMS_DB[selectedChar.equipment.weapon]
                : null;

            return (
              <div
                key={slot}
                onClick={() => {
                  setSwapSlot(isActiveSlot ? null : slot);
                  setSwapCandidate(null);
                  setEquipFeedback(null);
                }}
                className={`flex cursor-pointer items-center justify-between gap-1.5 rounded border transition ${
                  compact ? 'px-2 py-1.5' : 'px-2.5 py-2'
                } ${
                  isActiveSlot
                    ? 'border-[#f5d999] bg-[#302418] shadow-[0_0_12px_rgba(245,217,153,0.18)]'
                    : slot === 'ammo' &&
                        derived.weaponType === 'bow' &&
                        (!item || (ammoStockQty ?? 0) <= 0)
                      ? 'border-amber-400/75 bg-[#291b10] hover:border-amber-300'
                      : item
                        ? 'border-[#c8a15a]/50 bg-[#201912] hover:border-[#f0c774]'
                        : twoHandedMirrorWeapon
                          ? 'border-[#c8a15a]/25 bg-[#17120e] hover:border-[#c8a15a]/45'
                          : 'border-[#c8a15a]/20 bg-[#130f0c] hover:border-[#c8a15a]/55'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`relative flex shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#14100d] ${
                      compact ? 'h-8 w-8' : 'h-9 w-9'
                    }`}
                  >
                    {item ? (
                      <>
                        <img
                          src={item.icon}
                          alt={item.name}
                          className={compact ? 'h-5 w-5 [image-rendering:pixelated]' : 'h-6 w-6 [image-rendering:pixelated]'}
                        />
                        {itemRefine > 0 && (
                          <span className="font-mono-num absolute -top-1 -right-1 rounded bg-amber-600 px-1 text-[8px] font-black text-white shadow">
                            +{itemRefine}
                          </span>
                        )}
                      </>
                    ) : twoHandedMirrorWeapon ? (
                      <img
                        src={twoHandedMirrorWeapon.icon}
                        alt={twoHandedMirrorWeapon.name}
                        title={`Ocupado por ${twoHandedMirrorWeapon.name} (2 Mãos)`}
                        className={`${
                          compact ? 'h-5 w-5' : 'h-6 w-6'
                        } opacity-35 grayscale-[30%] [image-rendering:pixelated]`}
                      />
                    ) : (
                      <span className="text-[10px] text-[#5e513e]">—</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-wider text-[#9d8b70]">
                      <span className="truncate">{label}</span>
                      {availCount > 0 && (
                        <span
                          title={`${availCount} item(ns) disponível(is) no inventário`}
                          className="font-mono-num flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded-full bg-amber-400/90 px-1 text-[9px] font-black leading-none text-[#1a1208] shadow"
                        >
                          {availCount}
                        </span>
                      )}
                    </div>
                    <div
                      className={`flex items-center gap-1 truncate text-xs font-bold ${
                        twoHandedMirrorWeapon ? 'text-[#9d8b70]/75' : 'text-[#fff4de]'
                      }`}
                    >
                      <span className="truncate">
                        {item
                          ? formatItemWithRefine(item.name, itemRefine)
                          : twoHandedMirrorWeapon
                            ? twoHandedMirrorWeapon.name
                            : 'Vazio'}
                      </span>
                      {(item?.twoHanded || twoHandedMirrorWeapon) && (
                        <span
                          className={`shrink-0 rounded border px-1 text-[8px] font-extrabold uppercase ${
                            twoHandedMirrorWeapon
                              ? 'border-amber-400/25 bg-amber-950/40 text-amber-200/60'
                              : 'border-amber-400/45 bg-amber-950/75 text-amber-200'
                          }`}
                        >
                          2M
                        </span>
                      )}
                      {ammoStockQty !== null && (
                        <span
                          className={`font-mono-num shrink-0 text-[10px] font-extrabold ${
                            ammoStockQty > 0 ? 'text-[#fde68a]' : 'text-red-400'
                          }`}
                        >
                          {ammoStockQty > 0 ? `x${ammoStockQty}` : '(0!)'}
                        </span>
                      )}
                    </div>
                    {item && !compact && (
                      <div className="flex items-center gap-1.5 truncate text-[10px] text-[#86efac]">
                        <span className="truncate">
                          {item.atk ? `ATK ${item.atk}` : ''}
                          {item.ammoElement && item.ammoElement !== 'neutral'
                            ? ` • ${item.ammoElement.toUpperCase()}`
                            : ''}
                          {item.def ? `${item.atk ? ' • ' : ''}DEF ${item.def}` : ''}
                          {item.matkBonusPct ? ` • MATK +${item.matkBonusPct}%` : ''}
                        </span>
                        {maxSlots > 0 && (
                          <span
                            title={`Slots de Carta: ${itemCards.length}/${maxSlots}`}
                            className="inline-flex shrink-0 items-center gap-0.5"
                          >
                            {Array.from({ length: maxSlots }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`inline-block h-2 w-2 rounded-full border ${
                                  idx < itemCards.length
                                    ? 'border-purple-200 bg-purple-400 shadow-[0_0_4px_rgba(192,132,252,0.85)]'
                                    : 'border-[#8a775d] bg-[#14100d]'
                                }`}
                              />
                            ))}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {item && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUnequipSlot(selectedChar.id, slot);
                    }}
                    title="Remover equipamento"
                    aria-label="Remover equipamento"
                    className="shrink-0 rounded border border-[#c8a15a]/30 bg-[#261c14] p-1.5 text-[#cbb89a] transition hover:border-red-400/75 hover:bg-red-950/70 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          };

          const baseTotalAtk = derived.statusAtk + derived.weaponAtkMax;
          const baseTotalDef = derived.hardDef + derived.softDef;

          return (
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {/* Auto-Equip Bar for the entire Active Party */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#c8a15a]/35 bg-[#130f0c] px-3 py-2">
              <div className="min-w-0 flex-1 text-[11px] text-[#cbb89a]">
                {autoEquipFeedback ? (
                  <span className="font-bold text-emerald-300">{autoEquipFeedback}</span>
                ) : (
                  <span>
                    Otimiza todos os{' '}
                    <strong className="text-[#fef08a]">{partyMembers.length}</strong>{' '}
                    {partyMembers.length === 1 ? 'personagem ativo' : 'personagens ativos'} da equipe
                    conforme classe, skills e atributos.
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = onAutoEquipParty();
                  setSwapSlot(null);
                  setSwapCandidate(null);
                  if (res.changedSlotCount > 0) {
                    setAutoEquipFeedback(
                      `Auto-equip aplicado: ${res.changedSlotCount} ${
                        res.changedSlotCount === 1 ? 'slot atualizado' : 'slots atualizados'
                      } em ${res.changedCharCount}/${res.activeCount} ${
                        res.activeCount === 1 ? 'herói ativo' : 'heróis ativos'
                      }!`
                    );
                  } else {
                    setAutoEquipFeedback('Toda a equipe ativa já está com os melhores equipamentos!');
                  }
                }}
                title="Equipar automaticamente os melhores equipamentos em cada personagem ativo da equipe com base em sua classe, skills e atributos"
                className="flex shrink-0 items-center gap-1.5 rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#fff8e7] shadow transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#fef08a]" />
                Auto
              </button>
            </div>

            {/* Classic RO 3-Column Paper-Doll: Left 5 Slots | Center Hero + Arrows | Right 5 Slots */}
            <div className="grid grid-cols-1 items-stretch gap-2.5 md:grid-cols-[1fr_196px_1fr]">
              {/* Left Column: Row 1 Upper, Row 2 Lower, Row 3 Weapon, Row 4 Garment, Row 5 Acc 1 */}
              <div className="flex flex-col justify-between gap-2">
                {PAPER_DOLL_LEFT_SLOTS.map(({ slot, label }) => renderEquipSlotCard(slot, label))}
              </div>

              {/* Center Column: Character Sprite Preview with Equipped Headgears + Bottom-Center Arrows Slot */}
              <div className="flex flex-col items-center justify-between rounded border border-[#c8a15a]/40 bg-gradient-to-b from-[#241d17] via-[#19130e] to-[#120e0b] p-2.5">
                <div className="text-center">
                  <div className="text-xs font-bold text-[#fff4de]">{selectedChar.name}</div>
                  <div className="text-[10.5px] text-[#f0c774]">
                    {JOB_META[selectedChar.job].name} • Lv {selectedChar.baseLevel}/
                    {selectedChar.jobLevel}
                  </div>
                </div>

                <div className="my-1 flex flex-1 items-center justify-center">
                  <HeroSpritePreview
                    job={selectedChar.job}
                    gender={selectedChar.gender}
                    hairStyle={selectedChar.hairStyle}
                    hairColor={selectedChar.hairColor}
                    weaponType={derived.weaponType}
                    hasShield={Boolean(selectedChar.equipment.shield)}
                    headTopId={selectedChar.equipment.headTop}
                    headMidId={selectedChar.equipment.headMid}
                    headLowId={selectedChar.equipment.headLow}
                    width={156}
                    height={156}
                  />
                </div>

                <div className="mb-2 w-full space-y-0.5 rounded border border-[#c8a15a]/20 bg-[#110d0a] px-2.5 py-1.5 text-[10.5px]">
                  <div className="flex justify-between">
                    <span className="text-[#9d8b70]">ATK</span>
                    <span className="font-mono-num font-bold text-[#fde68a]">
                      {derived.statusAtk}+{derived.weaponAtkMax}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#9d8b70]">DEF / MDEF</span>
                    <span className="font-mono-num font-bold text-white">
                      {derived.hardDef}+{derived.softDef} / {derived.hardMdef}
                    </span>
                  </div>
                </div>

                {/* Arrows Slot anchored at bottom-center — only shown for Archer-line classes */}
                {getBaseFirstJob(selectedChar.job) === 'archer' && (
                  <div className="w-full">
                    {renderEquipSlotCard('ammo', 'Arrows', true)}
                  </div>
                )}
              </div>

              {/* Right Column: Row 1 Middle, Row 2 Armor, Row 3 Shield, Row 4 Shoes, Row 5 Acc 2 */}
              <div className="flex flex-col justify-between gap-2">
                {PAPER_DOLL_RIGHT_SLOTS.map(({ slot, label }) => renderEquipSlotCard(slot, label))}
              </div>
            </div>

            {/* Interactive Slot Swap Selector (with inline ATK/DEF delta indicators + Card Socketing!) */}
            {swapSlot && (swapSlot !== 'ammo' || getBaseFirstJob(selectedChar.job) === 'archer') && (() => {
              const isAccSwapSlot = swapSlot === 'acc1' || swapSlot === 'acc2';
              const slotItems = account.inventory.filter((e) => {
                if (e.quantity <= 0) return false;
                const eqSlot = ITEMS_DB[e.itemId]?.equipSlot;
                if (isAccSwapSlot) return eqSlot === 'acc1' || eqSlot === 'acc2';
                return eqSlot === swapSlot;
              });
              const slotLabel =
                EQUIP_SLOT_LABELS.find((s) => s.slot === swapSlot)?.label ?? swapSlot;
              const curEqId = selectedChar.equipment[swapSlot];
              const curEqItem = curEqId ? ITEMS_DB[curEqId] : null;
              const curEqRefine = selectedChar.equippedRefines?.[swapSlot] ?? 0;
              const curEqCards = normalizeCardList(selectedChar.equippedCards?.[swapSlot]);
              const curEqMaxSlots = curEqItem?.slots ?? 0;
              const compatibleInvCards =
                curEqItem && curEqMaxSlots > curEqCards.length
                  ? account.inventory.filter(
                      (e) =>
                        e.quantity > 0 &&
                        ITEMS_DB[e.itemId]?.category === 'card' &&
                        doesCardFitEquipSlot(e.itemId, swapSlot)
                    )
                  : [];

              return (
                <div className="space-y-3 rounded-md border border-[#c8a15a]/40 bg-[#14100d] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#f5d999]">
                      {slotLabel} — Trocar / Cartas ({slotItems.length} no inventário)
                    </span>
                    <button
                      onClick={() => {
                        setSwapSlot(null);
                        setSwapCandidate(null);
                        setEquipFeedback(null);
                      }}
                      className="text-[11px] font-semibold text-[#cbb89a] hover:text-white cursor-pointer"
                    >
                      Fechar
                    </button>
                  </div>

                  {equipFeedback && (
                    <div className="rounded border border-purple-400/50 bg-purple-950/55 px-3 py-1.5 text-xs font-bold text-purple-200">
                      {equipFeedback}
                    </div>
                  )}

                  {/* Equipped Item Card Slots & Quick Socket Panel */}
                  {curEqItem && curEqMaxSlots > 0 && (
                    <div className="rounded border border-purple-500/40 bg-[#18121f] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-purple-200">
                          <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                          <span>
                            Cartas em {formatItemWithRefine(curEqItem.name, curEqRefine)} (
                            {curEqCards.length}/{curEqMaxSlots} slots)
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: curEqMaxSlots }).map((_, idx) => (
                            <span
                              key={idx}
                              className={`inline-block h-2.5 w-2.5 rounded-full border ${
                                idx < curEqCards.length
                                  ? 'border-purple-200 bg-purple-400'
                                  : 'border-purple-500/50 bg-[#120d18]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {curEqCards.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {curEqCards.map((cid, idx) => {
                            const cItem = ITEMS_DB[cid];
                            const cEff = CARD_EFFECTS_DB[cid];
                            return (
                              <div
                                key={`${cid}_${idx}`}
                                className="flex items-center gap-2 rounded border border-purple-400/30 bg-[#120d18] px-2.5 py-1.5 text-[11px]"
                              >
                                {cItem && (
                                  <img
                                    src={cItem.icon}
                                    alt={cItem.name}
                                    className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <span className="font-bold text-purple-100">
                                    {cItem?.name ?? `Card #${cid}`}
                                  </span>
                                  {cEff && (
                                    <span className="ml-1.5 text-[10px] text-purple-300/90">
                                      — {cEff.summary}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {curEqCards.length < curEqMaxSlots && (
                        <div className="mt-2.5">
                          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-300/85">
                            Cartas compatíveis no inventário ({compatibleInvCards.length})
                          </div>
                          {compatibleInvCards.length === 0 ? (
                            <p className="text-[11px] text-[#9b896e]">
                              Nenhuma carta compatível com {slotLabel} no inventário.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                              {compatibleInvCards.map((entry) => {
                                const cItem = ITEMS_DB[entry.itemId];
                                const cEff = CARD_EFFECTS_DB[entry.itemId];
                                if (!cItem) return null;
                                return (
                                  <div
                                    key={entry.itemId}
                                    className="flex items-center justify-between gap-2 rounded border border-purple-400/35 bg-[#1f1629] px-2.5 py-1.5"
                                  >
                                    <div className="flex min-w-0 items-center gap-2">
                                      <img
                                        src={cItem.icon}
                                        alt={cItem.name}
                                        className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                                      />
                                      <div className="min-w-0">
                                        <div className="truncate text-[11px] font-bold text-purple-100">
                                          {cItem.name}{' '}
                                          <span className="font-mono-num text-[10px] text-purple-300">
                                            x{entry.quantity}
                                          </span>
                                        </div>
                                        <div className="truncate text-[9.5px] text-purple-300/85">
                                          {cEff?.summary ?? cItem.description}
                                        </div>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmCompound({
                                          cardId: cItem.id,
                                          target: {
                                            kind: 'equipped',
                                            charId: selectedChar.id,
                                            slot: swapSlot,
                                          },
                                          targetLabel: `${formatItemWithRefine(curEqItem.name, curEqRefine)} (${selectedChar.name})`,
                                        })
                                      }
                                      className="shrink-0 rounded border border-purple-300/70 bg-purple-700 px-2 py-1 text-[10px] font-extrabold text-white transition hover:bg-purple-600 cursor-pointer"
                                    >
                                      Equipar
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {slotItems.length === 0 ? (
                    <p className="text-xs text-[#8f7e65]">
                      Nenhum outro item de {slotLabel} disponível no inventário compartilhado.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {slotItems.map((entry) => {
                        const it = ITEMS_DB[entry.itemId];
                        if (!it) return null;
                        const ref = entry.refine ?? 0;
                        const normCards = normalizeCardList(entry.cards);
                        const activeCand =
                          swapCandidate?.itemId === it.id &&
                          swapCandidate?.refine === ref &&
                          cardsEqual(swapCandidate?.cards, normCards);

                        // Simulate equipping this candidate (including its cards!) to display immediate ATK / DEF difference
                        const simEq = { ...selectedChar.equipment, [swapSlot]: it.id };
                        const simRefines = { ...(selectedChar.equippedRefines ?? {}), [swapSlot]: ref };
                        const simCards = { ...(selectedChar.equippedCards ?? {}) };
                        if (normCards.length > 0) simCards[swapSlot] = normCards;
                        else delete simCards[swapSlot];
                        if (swapSlot === 'weapon' && isTwoHandedWeapon(it.id)) {
                          delete simEq.shield;
                          delete simRefines.shield;
                          delete simCards.shield;
                        }
                        const simDerived = computeRpgDerivedStats({
                          ...selectedChar,
                          equipment: simEq,
                          equippedRefines: simRefines,
                          equippedCards: simCards,
                        });
                        const atkDelta = (simDerived.statusAtk + simDerived.weaponAtkMax) - baseTotalAtk;
                        const defDelta = (simDerived.hardDef + simDerived.softDef) - baseTotalDef;
                        const matkDelta = simDerived.matkMax - derived.matkMax;

                        return (
                          <button
                            key={getItemStackKey(it.id, ref, normCards)}
                            onClick={() =>
                              setSwapCandidate({ itemId: it.id, refine: ref, cards: normCards })
                            }
                            className={`flex items-center gap-2 rounded border p-2 text-left transition cursor-pointer ${
                              activeCand
                                ? 'border-[#fef08a] bg-[#332517]'
                                : 'border-[#c8a15a]/25 bg-[#1a1410] hover:border-[#c8a15a]/65'
                            }`}
                          >
                            <img
                              src={it.icon}
                              alt={it.name}
                              className="h-6 w-6 shrink-0 [image-rendering:pixelated]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 truncate text-xs font-bold text-[#fff4de]">
                                <span className="truncate">
                                  {formatItemWithRefine(it.name, ref, normCards)}
                                </span>
                                {it.twoHanded && (
                                  <span className="shrink-0 rounded border border-amber-400/45 bg-amber-950/75 px-1 text-[8px] font-extrabold uppercase text-amber-200">
                                    2M
                                  </span>
                                )}
                              </div>
                              <div className="font-mono-num flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-[#cbb89a]">
                                <span>
                                  {it.atk ? `ATK ${it.atk}` : it.def ? `DEF ${it.def}` : 'Equip'} • x
                                  {entry.quantity}
                                </span>
                                {atkDelta !== 0 && (
                                  <span
                                    className={`font-extrabold ${
                                      atkDelta > 0 ? 'text-emerald-400' : 'text-red-400'
                                    }`}
                                  >
                                    {atkDelta > 0 ? `+${atkDelta}` : atkDelta} ATK
                                  </span>
                                )}
                                {defDelta !== 0 && (
                                  <span
                                    className={`font-extrabold ${
                                      defDelta > 0 ? 'text-emerald-400' : 'text-red-400'
                                    }`}
                                  >
                                    {defDelta > 0 ? `+${defDelta}` : defDelta} DEF
                                  </span>
                                )}
                                {atkDelta === 0 && defDelta === 0 && matkDelta !== 0 && (
                                  <span
                                    className={`font-extrabold ${
                                      matkDelta > 0 ? 'text-sky-300' : 'text-red-400'
                                    }`}
                                  >
                                    {matkDelta > 0 ? `+${matkDelta}` : matkDelta} MATK
                                  </span>
                                )}
                                {atkDelta === 0 && defDelta === 0 && matkDelta === 0 && (
                                  <span className="text-[#8e7d64]">=</span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {swapCandidate && ITEMS_DB[swapCandidate.itemId] && (
                    <EquipmentComparisonCard
                      character={selectedChar}
                      candidateItemId={swapCandidate.itemId}
                      candidateRefine={swapCandidate.refine}
                      candidateCards={swapCandidate.cards}
                      targetSlot={swapSlot}
                      confirmLabel={`Equipar em ${selectedChar.name} (${slotLabel})`}
                      onConfirmEquip={() => {
                        onEquipItem(
                          selectedChar.id,
                          swapCandidate.itemId,
                          swapCandidate.refine,
                          swapCandidate.cards,
                          swapSlot
                        );
                        setSwapCandidate(null);
                      }}
                    />
                  )}
                </div>
              );
            })()}
          </div>
          );
        })()}

        {/* ==================== 4. ACCOUNT-WIDE INVENTORY WINDOW (WITH WEIGHT BAR & 5 DEDICATED TABS!) ==================== */}
        {activeWindow === 'inventory' && (() => {
          const weightInfo = computeTotalAccountWeight(account);
          const weightPct =
            weightInfo.maxWeight > 0
              ? Math.min(100, Math.round((weightInfo.currentWeight / weightInfo.maxWeight) * 100))
              : 0;
          const isOver90 = weightPct >= 90 || weightInfo.remainingWeight === 0;
          const isOver50 = weightPct >= 50 && !isOver90;

          return (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Tabs with Item Count Badges + Zeny + Target Char Info */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8a15a]/30 bg-[#14100d] px-5 py-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['usable', 'Consumíveis', invTabCounts.usable],
                      ['equip', 'Equip', invTabCounts.equip],
                      ['card', 'Cards', invTabCounts.card],
                      ['refine', 'Refino', invTabCounts.refine],
                      ['etc', 'Etc', invTabCounts.etc],
                    ] as const
                  ).map(([tabKey, label, count]) => (
                    <button
                      key={tabKey}
                      onClick={() => {
                        setInvTab(tabKey);
                        setSelectedItemKey(null);
                        setInvFeedback(null);
                      }}
                      className={`flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        invTab === tabKey
                          ? tabKey === 'card'
                            ? 'border-purple-300 bg-purple-950/80 text-purple-100'
                            : tabKey === 'refine'
                              ? 'border-sky-300 bg-sky-950/80 text-sky-100'
                              : 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                          : 'border-[#c8a15a]/25 bg-[#1b1510] text-[#b4a185] hover:border-[#c8a15a]/60'
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`font-mono-num rounded px-1.5 py-0.2 text-[10px] font-extrabold ${
                          count > 0
                            ? invTab === tabKey
                              ? 'bg-[#f5d999] text-[#1a1208]'
                              : 'bg-[#2c2218] text-[#f0c774]'
                            : 'bg-[#120e0b] text-[#6d5f4a]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <span className="text-[#bba98c]">
                    Alvo: <strong className="text-[#fff4de]">{selectedChar.name}</strong> (HP{' '}
                    <span className="font-mono-num text-[#4ade80]">
                      {selectedChar.hp}/{derived.maxHp}
                    </span>
                    )
                  </span>
                  <span className="font-mono-num rounded border border-[#c8a15a]/40 bg-[#261d14] px-2.5 py-1 font-bold text-[#fde68a]">
                    {account.zeny.toLocaleString()} Zeny
                  </span>
                </div>
              </div>

              {/* Official Pre-Renewal Shared Account Weight Progress Indicator */}
              <div className="border-b border-[#c8a15a]/25 bg-[#120e0b] px-5 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Scale
                      className={`h-3.5 w-3.5 ${
                        isOver90
                          ? 'text-red-400'
                          : isOver50
                            ? 'text-amber-400'
                            : 'text-[#f0c774]'
                      }`}
                    />
                    <span className="font-bold text-[#e6d5b8]">Peso do Inventário Compartilhado</span>
                    {isOver90 && (
                      <span className="rounded bg-red-900/80 px-1.5 py-0.5 text-[10px] font-extrabold text-red-200">
                        {weightInfo.remainingWeight === 0
                          ? 'CHEIO — Drops serão perdidos!'
                          : 'QUASE CHEIO!'}
                      </span>
                    )}
                  </div>
                  <div className="font-mono-num text-xs font-bold">
                    <span
                      className={
                        isOver90 ? 'text-red-400' : isOver50 ? 'text-amber-300' : 'text-[#fff4de]'
                      }
                    >
                      {weightInfo.currentWeight.toLocaleString()}
                    </span>{' '}
                    <span className="text-[#9b896e]">
                      / {weightInfo.maxWeight.toLocaleString()} ({weightPct}%)
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-sm bg-[#251d16]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isOver90
                        ? 'bg-gradient-to-r from-red-600 to-red-400'
                        : isOver50
                          ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                          : 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                    }`}
                    style={{ width: `${weightPct}%` }}
                  />
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] text-[#9b896e]">
                  <span>
                    Itens: <strong className="font-mono-num text-[#d5c4a7]">{weightInfo.inventoryWeight}</strong>{' '}
                    • Equipados:{' '}
                    <strong className="font-mono-num text-[#d5c4a7]">{weightInfo.equippedWeight}</strong>{' '}
                    • Livre:{' '}
                    <strong className="font-mono-num text-emerald-300">
                      {weightInfo.remainingWeight.toLocaleString()}
                    </strong>
                  </span>
                  <span className="truncate">
                    Capacidade por char:{' '}
                    {account.characters
                      .map((c) => `${c.name} (${computeCharacterMaxWeight(c).toLocaleString()})`)
                      .join(' + ')}
                  </span>
                </div>
              </div>

              {/* Item Grid */}
              <div className="flex-1 overflow-y-auto p-5">
                {(() => {
                  const filtered = account.inventory.filter((entry) => {
                    const def = ITEMS_DB[entry.itemId];
                    if (!def || entry.quantity <= 0) return false;
                    if (invTab === 'card') return def.category === 'card';
                    if (invTab === 'refine') return isRefineMaterial(def.id);
                    if (invTab === 'etc') return def.category === 'etc' && !isRefineMaterial(def.id);
                    return def.category === invTab;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="flex h-44 flex-col items-center justify-center rounded border border-dashed border-[#c8a15a]/25 bg-[#130f0c] text-center">
                        <Backpack className="h-7 w-7 text-[#6b5c47]" />
                        <p className="mt-2 text-xs font-semibold text-[#a59377]">
                          {invTab === 'card'
                            ? 'Nenhuma carta no inventário. Derrote monstros para dropar cartas raras!'
                            : invTab === 'refine'
                              ? 'Nenhum material de refino (Phracon, Emveretarcon, Oridecon, Elunium) no inventário.'
                              : `Nenhum item nesta aba. Explore os mapas para obter drops (${DROP_RATE_MULTIPLIER}x)!`}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                      {filtered.map((entry) => {
                        const def = ITEMS_DB[entry.itemId];
                        if (!def) return null;
                        const ref = entry.refine ?? 0;
                        const normCards = normalizeCardList(entry.cards);
                        const isSel =
                          selectedItemKey?.itemId === def.id &&
                          selectedItemKey?.refine === ref &&
                          cardsEqual(selectedItemKey?.cards, normCards);
                        const cardEff = def.category === 'card' ? CARD_EFFECTS_DB[def.id] : undefined;
                        return (
                          <button
                            key={getItemStackKey(def.id, ref, normCards)}
                            onClick={() => {
                              setSelectedItemKey({ itemId: def.id, refine: ref, cards: normCards });
                              setInvFeedback(null);
                            }}
                            className={`flex items-center gap-2.5 rounded border p-2.5 text-left transition cursor-pointer ${
                              isSel
                                ? def.category === 'card'
                                  ? 'border-purple-300 bg-purple-950/60'
                                  : 'border-[#f5d999] bg-[#302418]'
                                : 'border-[#c8a15a]/25 bg-[#14100d] hover:border-[#c8a15a]/60'
                            }`}
                          >
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/25 bg-[#1b1510]">
                              <img
                                src={def.icon}
                                alt={def.name}
                                className="h-6 w-6 [image-rendering:pixelated]"
                              />
                              {ref > 0 && (
                                <span className="font-mono-num absolute -top-1 -left-1 rounded bg-amber-600 px-1 text-[8.5px] font-black text-white shadow">
                                  +{ref}
                                </span>
                              )}
                              {normCards.length > 0 && (
                                <span className="font-mono-num absolute -top-1 -right-1 rounded bg-purple-600 px-1 text-[8px] font-black text-white shadow">
                                  {normCards.length}C
                                </span>
                              )}
                              <span className="font-mono-num absolute -right-1 -bottom-1 rounded bg-[#0e0b09] px-1 text-[10px] font-bold text-[#fde68a]">
                                {entry.quantity}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[#fff5e2]">
                                {formatItemWithRefine(def.name, ref, normCards)}
                              </div>
                              <div className="truncate text-[10px] text-[#9b8a70]">
                                {def.category === 'card'
                                  ? getCardCompoundLabel(def.id)
                                  : def.atk
                                    ? `ATK ${def.atk}${def.slots ? ` [${def.slots}]` : ''}`
                                    : def.def
                                      ? `DEF ${def.def}${def.slots ? ` [${def.slots}]` : ''}`
                                      : def.aspdBonusPct
                                        ? `ASPD +${def.aspdBonusPct}% (${Math.round(
                                            (def.buffDurationSec ?? 1800) / 60
                                          )}m)`
                                        : def.healHpMin
                                          ? `HP +${def.healHpMin}~${def.healHpMax}`
                                          : isRefineMaterial(def.id)
                                            ? 'Refino'
                                            : `${def.sellPrice}z`}{' '}
                                {!cardEff ? `• W:${formatWeight(def.weight * entry.quantity)}` : ''}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Selected Item Detail Footer (Use / Equip / Compound Card / Sell!) */}
              {selectedItemKey && ITEMS_DB[selectedItemKey.itemId] && (
                <div className="border-t border-[#c8a15a]/35 bg-[#130f0c] px-5 py-3.5">
                  {(() => {
                    const item = ITEMS_DB[selectedItemKey.itemId];
                    const entry = account.inventory.find(
                      (e) =>
                        e.itemId === selectedItemKey.itemId &&
                        (e.refine ?? 0) === selectedItemKey.refine &&
                        cardsEqual(e.cards, selectedItemKey.cards)
                    );
                    if (!entry || entry.quantity <= 0) return null;
                    const ref = entry.refine ?? 0;
                    const normCards = normalizeCardList(entry.cards);
                    const equipCheck =
                      item.category === 'equip' ? canEquipItem(selectedChar, item.id) : null;
                    const cardEff = item.category === 'card' ? CARD_EFFECTS_DB[item.id] : undefined;
                    const isDead = Boolean(selectedChar.deadUntil && selectedChar.deadUntil > Date.now());

                    return (
                      <div className="space-y-3">
                        {/* Side-by-side Equipment Comparison when selecting any equip item in Inventory */}
                        {item.category === 'equip' && (
                          <EquipmentComparisonCard
                            character={selectedChar}
                            candidateItemId={item.id}
                            candidateRefine={ref}
                            candidateCards={normCards}
                          />
                        )}

                        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.icon}
                              alt={item.name}
                              className="h-8 w-8 rounded border border-[#c8a15a]/35 bg-[#1d1712] p-1 [image-rendering:pixelated]"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#fff4de]">
                                <span>{formatItemWithRefine(item.name, ref, normCards)}</span>
                                <span className="font-mono-num text-xs text-[#f0c774]">
                                  x{entry.quantity}
                                </span>
                                {cardEff && (
                                  <span className="rounded border border-purple-400/50 bg-purple-950/80 px-1.5 py-0.5 text-[10px] font-bold text-purple-200">
                                    Slot: {getCardCompoundLabel(item.id)}
                                  </span>
                                )}
                                <span className="font-mono-num rounded bg-[#231b14] px-1.5 py-0.5 text-[10px] font-semibold text-[#cbb89a]">
                                  Peso: {formatWeight(item.weight)} un ({formatWeight(item.weight * entry.quantity)} total)
                                </span>
                              </div>
                              <p className="text-xs text-[#bba98c]">
                                {cardEff ? cardEff.summary : item.description}
                              </p>
                              {normCards.length > 0 && (
                                <p className="mt-0.5 text-[11px] font-semibold text-purple-300">
                                  Cartas equipadas:{' '}
                                  {normCards
                                    .map((cid) => ITEMS_DB[cid]?.name ?? `Card #${cid}`)
                                    .join(', ')}
                                </p>
                              )}
                              {item.aspdBonusPct && (() => {
                                const baseAspd = computeRpgDerivedStats(selectedChar, {
                                  aspdPotionPct: 0,
                                }).aspd;
                                const nextAspd = computeRpgDerivedStats(selectedChar, {
                                  aspdPotionPct: item.aspdBonusPct,
                                }).aspd;
                                const curPot = getActiveAspdPotion(selectedChar, now);
                                return (
                                  <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-num text-[11px] font-bold text-[#fde68a]">
                                    <span>
                                      {selectedChar.name}: ASPD {baseAspd} →{' '}
                                      <strong className="text-[#86efac]">{nextAspd}</strong> (+
                                      {item.aspdBonusPct}% •{' '}
                                      {Math.round((item.buffDurationSec ?? 1800) / 60)} min)
                                    </span>
                                    {curPot && (
                                      <span className="rounded bg-amber-950/80 px-1.5 py-0.5 text-[10px] text-amber-200">
                                        Ativo: {curPot.name} ({formatBuffRemaining(curPot.expiresAt, now)})
                                      </span>
                                    )}
                                  </div>
                                );
                              })()}
                              {invFeedback && (
                                <p className="mt-1 text-xs font-semibold text-amber-300">
                                  {invFeedback}
                                </p>
                              )}
                            </div>
                          </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {item.category === 'card' && cardEff && (
                            <button
                              type="button"
                              onClick={() => {
                                roAudio.playUiOpen();
                                setCompoundCardId(item.id);
                              }}
                              className="flex items-center gap-1.5 rounded border border-purple-300/80 bg-gradient-to-b from-purple-700 to-purple-900 px-3.5 py-2 text-xs font-extrabold text-white shadow transition hover:brightness-110 cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              Equipar Carta
                            </button>
                          )}
                          {item.category === 'usable' && (
                            <button
                              disabled={!isMysteryBoxItem(item.id) && isDead}
                              onClick={() => {
                                onUseItem(selectedChar.id, item.id);
                                if (!isMysteryBoxItem(item.id)) {
                                  setInvFeedback(
                                    item.aspdBonusPct
                                      ? `${item.name} ativada em ${selectedChar.name} (+${item.aspdBonusPct}% ASPD por 30 min)!`
                                      : `Usado em ${selectedChar.name}!`
                                  );
                                }
                              }}
                              className={`rounded border px-3.5 py-2 text-xs font-bold text-white transition disabled:opacity-40 cursor-pointer ${
                                item.id === 616
                                  ? 'border-amber-300/90 bg-gradient-to-b from-amber-600 to-amber-900 hover:brightness-115 shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                                  : item.id === 617
                                    ? 'border-purple-300/80 bg-gradient-to-b from-purple-700 to-purple-950 hover:brightness-115 shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                                    : item.id === 603
                                      ? 'border-sky-300/80 bg-gradient-to-b from-sky-700 to-blue-950 hover:brightness-115 shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                                      : 'border-emerald-400/70 bg-emerald-800 hover:bg-emerald-700'
                              }`}
                            >
                              {item.id === 616
                                ? 'Abrir Álbum'
                                : isMysteryBoxItem(item.id)
                                  ? 'Abrir Caixa'
                                  : isDead
                                    ? 'Morto (Aguarde)'
                                    : item.aspdBonusPct
                                      ? `Ativar em ${selectedChar.name}`
                                      : `Usar em ${selectedChar.name}`}
                            </button>
                          )}
                          {item.category === 'equip' && equipCheck && (() => {
                            const isAcc = item.equipSlot === 'acc1' || item.equipSlot === 'acc2';
                            const bothAccFilled = Boolean(selectedChar.equipment.acc1 && selectedChar.equipment.acc2);
                            const autoAccSlot: EquipSlot | undefined = isAcc
                              ? !selectedChar.equipment.acc1
                                ? 'acc1'
                                : !selectedChar.equipment.acc2
                                  ? 'acc2'
                                  : 'acc1'
                              : undefined;
                            if (isAcc && bothAccFilled && equipCheck.ok) {
                              return (
                                <>
                                  <button
                                    onClick={() => {
                                      onEquipItem(selectedChar.id, item.id, ref, normCards, 'acc1');
                                      setInvFeedback(
                                        `${formatItemWithRefine(item.name, ref, normCards)} equipado no Acessório 1 de ${selectedChar.name}!`
                                      );
                                    }}
                                    className="rounded border border-[#f5d999] bg-[#9c691d] px-3 py-2 text-xs font-bold text-[#fff8e7] transition hover:brightness-110 cursor-pointer"
                                  >
                                    Equipar (Acc 1)
                                  </button>
                                  <button
                                    onClick={() => {
                                      onEquipItem(selectedChar.id, item.id, ref, normCards, 'acc2');
                                      setInvFeedback(
                                        `${formatItemWithRefine(item.name, ref, normCards)} equipado no Acessório 2 de ${selectedChar.name}!`
                                      );
                                    }}
                                    className="rounded border border-[#f5d999] bg-[#9c691d] px-3 py-2 text-xs font-bold text-[#fff8e7] transition hover:brightness-110 cursor-pointer"
                                  >
                                    Equipar (Acc 2)
                                  </button>
                                </>
                              );
                            }
                            return (
                              <button
                                disabled={!equipCheck.ok}
                                title={equipCheck.reason}
                                onClick={() => {
                                  if (!equipCheck.ok) {
                                    setInvFeedback(equipCheck.reason ?? 'Não pode equipar.');
                                    return;
                                  }
                                  onEquipItem(selectedChar.id, item.id, ref, normCards, autoAccSlot);
                                  setInvFeedback(
                                    `${formatItemWithRefine(item.name, ref, normCards)} equipado${
                                      autoAccSlot === 'acc2' ? ' no Acessório 2' : ''
                                    } em ${selectedChar.name}!`
                                  );
                                }}
                                className="rounded border border-[#f5d999] bg-[#9c691d] px-3.5 py-2 text-xs font-bold text-[#fff8e7] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                              >
                                {equipCheck.ok
                                  ? autoAccSlot === 'acc2'
                                    ? 'Equipar (Acc 2)'
                                    : 'Equipar'
                                  : equipCheck.reason}
                              </button>
                            );
                          })()}
                          <button
                            onClick={() => requestSell(item.id, 1, ref, normCards)}
                            className="flex items-center gap-1 rounded border border-[#c8a15a]/45 bg-[#241b13] px-3 py-2 text-xs font-bold text-[#fde68a] transition hover:border-[#fef08a] hover:bg-[#312519] cursor-pointer"
                          >
                            <Coins className="h-3.5 w-3.5" />
                            Vender 1 ({item.sellPrice}z)
                          </button>
                          {entry.quantity > 1 && (
                            <button
                              onClick={() => requestSell(item.id, entry.quantity, ref, normCards)}
                              className="rounded border border-amber-500/45 bg-[#2c1f12] px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-[#3e2b18] cursor-pointer"
                            >
                              Vender Tudo ({(item.sellPrice * entry.quantity).toLocaleString()}z)
                            </button>
                          )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          );
        })()}

        {/* ==================== 5. 1ST / 2ND CLASS JOB CHANGE MODAL ==================== */}
        {activeWindow === 'jobChange' && (() => {
          if (jobChangeAnim) {
            const p = jobChangeProgress;
            const remainingSec = Math.max(0, 5 * (1 - p));
            // Old sprite visible 0..0.58 (fades out 0.38..0.60), New sprite emerges 0.44..0.68 -> full glory!
            const oldOpacity = p < 0.38 ? 1 : p > 0.60 ? 0 : (0.60 - p) / 0.22;
            const newOpacity = p < 0.44 ? 0 : p > 0.68 ? 1 : (p - 0.44) / 0.24;
            const oldScale = 1 + Math.min(1, p / 0.55) * 0.14;
            const newScale = p < 0.5 ? 0.86 : 0.86 + Math.min(1, (p - 0.5) / 0.35) * 0.14;
            // Brilliant golden flash centered at p = 0.52
            const flashIntensity = Math.max(0, 1 - Math.abs(p - 0.52) / 0.24);
            const auraOpacity = Math.min(1, 0.25 + p * 0.85);
            const phaseLabel =
              p < 0.38
                ? 'Reunindo a luz sagrada de Rune-Midgarts...'
                : p < 0.72
                  ? `Transformando ${JOB_META[jobChangeAnim.oldJob].name} em ${JOB_META[jobChangeAnim.newJob].name}...`
                  : `Ascensão para ${JOB_META[jobChangeAnim.newJob].name} quase completa!`;

            return (
              <div className="flex flex-col items-center justify-center overflow-y-auto p-6 text-center">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#fef08a]">
                  <Sparkles className="h-4 w-4 animate-spin text-amber-300" />
                  Cerimônia de Mudança de Classe
                  <Sparkles className="h-4 w-4 animate-spin text-amber-300" />
                </div>

                {/* Class Transition Pill */}
                <div className="mt-3 flex items-center gap-2.5 rounded-full border border-[#f0c774]/45 bg-[#120e0b] px-4 py-1.5 text-xs font-extrabold">
                  <span className={p < 0.52 ? 'text-[#fff4de]' : 'text-[#8c7b62] line-through'}>
                    {JOB_META[jobChangeAnim.oldJob].name}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#fde047]" />
                  <span
                    className={
                      p >= 0.52
                        ? 'text-[#fef08a] drop-shadow-[0_0_8px_rgba(254,240,138,0.85)]'
                        : 'text-[#cbb89a]'
                    }
                  >
                    {JOB_META[jobChangeAnim.newJob].name}
                  </span>
                </div>

                {/* Sacred Ascension Stage: Old Sprite Morphing into New Sprite */}
                <div className="relative mt-5 flex h-56 w-56 items-center justify-center overflow-hidden rounded-full border-2 border-[#f5d999]/70 bg-gradient-to-b from-[#2a1f0e] via-[#1c140b] to-[#110c07] shadow-[0_0_48px_rgba(250,204,21,0.35)]">
                  {/* Vertical Sacred Pillar of Light */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-1/2 w-28 -translate-x-1/2 bg-gradient-to-b from-amber-200/45 via-yellow-300/30 to-transparent blur-md transition-opacity"
                    style={{ opacity: auraOpacity }}
                  />
                  {/* Rotating Concentric Magic Ring */}
                  <div
                    className="pointer-events-none absolute h-44 w-44 rounded-full border-2 border-dashed border-[#fde047]/65"
                    style={{
                      transform: `rotate(${Math.round(p * 360)}deg) scale(${0.88 + p * 0.16})`,
                      opacity: auraOpacity,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute h-36 w-36 rounded-full border border-sky-300/50"
                    style={{
                      transform: `rotate(${-Math.round(p * 270)}deg)`,
                      opacity: auraOpacity * 0.8,
                    }}
                  />

                  {/* Old Class Sprite (fades out & illuminates) */}
                  {oldOpacity > 0.01 && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        opacity: oldOpacity,
                        transform: `scale(${oldScale})`,
                        filter: `brightness(${1 + flashIntensity * 2.2}) drop-shadow(0 0 ${Math.round(
                          12 + flashIntensity * 20
                        )}px rgba(254,240,138,0.9))`,
                      }}
                    >
                      <HeroSpritePreview
                        job={jobChangeAnim.oldJob}
                        gender={jobChangeAnim.gender}
                        hairStyle={jobChangeAnim.hairStyle}
                        hairColor={jobChangeAnim.hairColor}
                        weaponType={jobChangeAnim.oldWeaponType}
                        hasShield={jobChangeAnim.oldHasShield}
                        headTopId={jobChangeAnim.headTopId}
                        headMidId={jobChangeAnim.headMidId}
                        headLowId={jobChangeAnim.headLowId}
                        width={136}
                        height={136}
                      />
                    </div>
                  )}

                  {/* New Class Sprite (emerges in radiant glory!) */}
                  {newOpacity > 0.01 && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        opacity: newOpacity,
                        transform: `scale(${newScale})`,
                        filter: `brightness(${1 + flashIntensity * 1.8}) drop-shadow(0 0 ${Math.round(
                          10 + (1 - flashIntensity) * 16
                        )}px rgba(250,204,21,0.85))`,
                      }}
                    >
                      <HeroSpritePreview
                        job={jobChangeAnim.newJob}
                        gender={jobChangeAnim.gender}
                        hairStyle={jobChangeAnim.hairStyle}
                        hairColor={jobChangeAnim.hairColor}
                        weaponType={jobChangeAnim.newWeaponType}
                        hasShield={jobChangeAnim.newHasShield}
                        headTopId={jobChangeAnim.headTopId}
                        headMidId={jobChangeAnim.headMidId}
                        headLowId={jobChangeAnim.headLowId}
                        width={136}
                        height={136}
                      />
                    </div>
                  )}

                  {/* Peak Golden Ascension Burst Flash */}
                  {flashIntensity > 0.02 && (
                    <div
                      className="pointer-events-none absolute inset-0 rounded-full bg-radial from-white via-[#fef08a]/85 to-transparent"
                      style={{ opacity: flashIntensity * 0.92 }}
                    />
                  )}
                </div>

                <div className="mt-4 text-sm font-extrabold text-[#fff6e5]">
                  {jobChangeAnim.charName}
                </div>
                <p className="mt-1 text-xs font-semibold text-[#d6be93]">{phaseLabel}</p>

                {/* 5-Second Progress Bar */}
                <div className="mt-4 w-full max-w-md">
                  <div className="mb-1.5 flex items-center justify-between font-mono-num text-[11px] font-bold">
                    <span className="text-[#fde68a]">{Math.round(p * 100)}%</span>
                    <span className="text-[#cbb89a]">{remainingSec.toFixed(1)}s restantes</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full border border-[#c8a15a]/50 bg-[#120e0b]">
                    <div
                      className="h-full bg-gradient-to-r from-[#b45309] via-[#f59e0b] to-[#fef08a] shadow-[0_0_14px_rgba(250,204,21,0.7)]"
                      style={{ width: `${Math.max(2, Math.round(p * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          }

          const isRebirthFlow = canRebirth(selectedChar);
          if (isRebirthFlow) {
            const destinedTrans = getTransSecondFromSecond(selectedChar.job);
            const transMeta = destinedTrans ? JOB_META[destinedTrans] : null;
            const transWeapon = transMeta?.starterWeaponId ? ITEMS_DB[transMeta.starterWeaponId] : null;
            const rebirthCost = adminMode ? 0 : REBIRTH_ZENY_COST;
            const canAffordRebirth = account.zeny >= rebirthCost;
            const oldDerived = computeRpgDerivedStats(selectedChar);

            return (
              <div className="overflow-y-auto p-5 space-y-4">
                <div className="rounded-md border-2 border-fuchsia-400/65 bg-gradient-to-br from-[#271138] via-[#1c0f29] to-[#130d19] p-4 text-xs text-fuchsia-100 shadow-[0_0_24px_rgba(217,70,239,0.2)]">
                  <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-fuchsia-200">
                    <Crown className="h-4 w-4 text-[#fef08a]" />
                    Salão de Valhala — Cerimônia de Renascimento
                  </div>
                  <p className="mt-1.5 leading-relaxed text-fuchsia-100/90">
                    <strong>{selectedChar.name}</strong> alcançou o limite mortal como{' '}
                    <strong className="text-[#fef08a]">{JOB_META[selectedChar.job].name}</strong>{' '}
                    (Base Lv 99 / Job Lv 50). A Valquíria oferece o renascimento como{' '}
                    <strong className="text-sky-300">High Novice</strong> para trilhar a linhagem
                    transcendente rumo a{' '}
                    <strong className="text-fuchsia-200">
                      {transMeta ? transMeta.name : 'Transclasse'}
                    </strong>
                    !
                  </p>
                </div>

                {/* Evolution Preview Strip: Current 2nd -> High Novice -> Destined Transclass */}
                <div className="grid grid-cols-1 items-center gap-3 rounded-md border border-fuchsia-400/35 bg-[#140f19] p-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
                  <div className="flex flex-col items-center text-center">
                    <HeroSpritePreview
                      job={selectedChar.job}
                      gender={selectedChar.gender}
                      hairStyle={selectedChar.hairStyle}
                      hairColor={selectedChar.hairColor}
                      weaponType={oldDerived.weaponType}
                      hasShield={Boolean(selectedChar.equipment.shield)}
                      width={92}
                      height={92}
                    />
                    <span className="mt-1 text-xs font-bold text-[#e6d7bd]">
                      {JOB_META[selectedChar.job].name}
                    </span>
                    <span className="text-[10px] text-[#9e8c72]">Lv 99 / Job 50</span>
                  </div>

                  <ArrowRight className="mx-auto h-5 w-5 text-fuchsia-300/70" />

                  <div className="flex flex-col items-center text-center">
                    <HeroSpritePreview
                      job="high_novice"
                      gender={selectedChar.gender}
                      hairStyle={selectedChar.hairStyle}
                      hairColor={selectedChar.hairColor}
                      weaponType="dagger"
                      width={92}
                      height={92}
                    />
                    <span className="mt-1 text-xs font-bold text-sky-200">High Novice</span>
                    <span className="text-[10px] text-sky-300/90">Lv 1 • 100 Pts Iniciais</span>
                  </div>

                  <ArrowRight className="mx-auto h-5 w-5 text-fuchsia-300" />

                  <div className="flex flex-col items-center rounded-md border border-fuchsia-400/50 bg-gradient-to-b from-[#2c153d] to-[#170e21] p-2.5 text-center shadow-[0_0_20px_rgba(217,70,239,0.2)]">
                    <HeroSpritePreview
                      job={destinedTrans ?? selectedChar.job}
                      gender={selectedChar.gender}
                      hairStyle={selectedChar.hairStyle}
                      hairColor={selectedChar.hairColor}
                      weaponType={transWeapon?.weaponType}
                      width={108}
                      height={108}
                    />
                    <span className="mt-1 text-xs font-extrabold text-fuchsia-200">
                      {transMeta?.name ?? 'Transclasse'}
                    </span>
                    <span className="text-[10px] font-semibold text-[#fef08a]">
                      Destino Final • Job Máx 70
                    </span>
                  </div>
                </div>

                {/* Official Pre-Renewal Rebirth Benefits */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    {
                      title: '+25% MaxHP & +25% MaxSP Permanentes',
                      desc: 'Bônus vitalício aplicado automaticamente sobre toda a fórmula de HP e SP.',
                    },
                    {
                      title: '100 Pontos de Atributo Iniciais',
                      desc: 'Comece no Base Lv 1 com 100 pontos livres (contra 48 de um Novice comum).',
                    },
                    {
                      title: 'Job Lv Máximo 70 + Novos Bônus',
                      desc: 'Ganhe até 69 pontos de habilidade e bônus de atributos superiores de Transclasse.',
                    },
                    {
                      title: 'Equipamentos Preservados com Segurança',
                      desc: 'Itens incompatíveis com Lv 1 retornam ao inventário com refino e cartas intactos.',
                    },
                  ].map((b) => (
                    <div
                      key={b.title}
                      className="rounded border border-fuchsia-400/25 bg-[#16101c] px-3 py-2 text-xs"
                    >
                      <div className="font-bold text-fuchsia-200">{b.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#bba9c9]">{b.desc}</div>
                    </div>
                  ))}
                </div>

                {/* Mandatory Party Separation Alert before Rebirth */}
                <div className="flex items-start gap-2.5 rounded-md border border-amber-400/65 bg-amber-950/45 px-3.5 py-2.5 text-xs text-amber-100">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div className="space-y-1">
                    <div className="font-extrabold uppercase tracking-wide text-amber-200">
                      Aviso de Equipe Transcendente
                    </div>
                    <p className="leading-relaxed text-amber-100/90">
                      Ao realizar o Renascimento, <strong>{selectedChar.name}</strong> se tornará{' '}
                      <strong className="text-fuchsia-200">Transcendente</strong> e{' '}
                      <strong>
                        não poderá compor equipe com personagens não-transcendentes
                      </strong>
                      .
                      {account.partyIds.includes(selectedChar.id) &&
                        account.partyIds.some((id) => {
                          if (id === selectedChar.id) return false;
                          const ally = account.characters.find((ch) => ch.id === id);
                          return ally && !isTranscendentJob(ally.job);
                        }) && (
                          <>
                            {' '}
                            Os aliados não-transcendentes atualmente na sua equipe serão removidos
                            automaticamente do grupo ativo após o renascimento.
                          </>
                        )}
                    </p>
                  </div>
                </div>

                {/* Fee & Confirm Rebirth Button */}
                <div className="flex flex-col items-start justify-between gap-3 rounded border border-fuchsia-400/40 bg-[#130d19] p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#fef08a]">
                      <Coins className="h-4 w-4" />
                      Oferenda do Livro de Ymir:{' '}
                      <span className="font-mono-num text-sm">
                        {rebirthCost === 0
                          ? 'GRÁTIS (Modo Admin)'
                          : `${rebirthCost.toLocaleString()} z`}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#bba98c]">
                      Saldo atual:{' '}
                      <span
                        className={`font-mono-num font-bold ${
                          canAffordRebirth ? 'text-emerald-300' : 'text-red-400'
                        }`}
                      >
                        {account.zeny.toLocaleString()} z
                      </span>
                    </div>
                  </div>
                  <button
                    disabled={!canAffordRebirth}
                    onClick={() => {
                      roAudio.unlock();
                      roAudio.playBuff();
                      setJobChangeProgress(0);
                      setJobChangeAnim({
                        charId: selectedChar.id,
                        charName: selectedChar.name,
                        gender: selectedChar.gender,
                        hairStyle: selectedChar.hairStyle,
                        hairColor: selectedChar.hairColor,
                        headTopId: selectedChar.equipment.headTop,
                        headMidId: selectedChar.equipment.headMid,
                        headLowId: selectedChar.equipment.headLow,
                        oldJob: selectedChar.job,
                        oldWeaponType: oldDerived.weaponType,
                        oldHasShield: Boolean(selectedChar.equipment.shield),
                        newJob: 'high_novice',
                        newWeaponType: 'dagger',
                        newHasShield: false,
                        startedAt: Date.now(),
                      });
                    }}
                    className="shrink-0 rounded border border-fuchsia-200 bg-gradient-to-b from-violet-600 to-purple-900 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-[0_0_18px_rgba(217,70,239,0.45)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {canAffordRebirth ? 'Iniciar Renascimento' : 'Zeny Insuficiente'}
                  </button>
                </div>
              </div>
            );
          }

          const isSecondChange = canChangeSecondJob(selectedChar);
          const isTransFlow = isTranscendentJob(selectedChar.job);
          const jobOptions = isSecondChange
            ? getSecondJobOptions(selectedChar.job, selectedChar.gender, selectedChar.rebirthFromJob)
            : getFirstJobOptions(selectedChar.job, selectedChar.rebirthFromJob);
          const activeChoice = jobOptions.includes(chosenJob)
            ? chosenJob
            : (jobOptions[0] ?? 'swordman');
          const activeMeta = JOB_META[activeChoice];
          const jobBonusLabels = (
            Object.entries(activeMeta.maxJobBonuses) as [keyof BaseStats, number][]
          )
            .filter(([, val]) => val > 0)
            .map(([k, val]) => `${k.toUpperCase()} +${val}`);

          return (
            <div className="overflow-y-auto p-5">
              <div className="mb-4 rounded border border-[#f0c774]/45 bg-[#241b12] px-4 py-3 text-xs text-[#f0dec0]">
                {isSecondChange ? (
                  <>
                    <strong className="text-[#fef08a]">
                      {isTransFlow ? 'Ascensão para Transclasse!' : 'Ascensão para 2ª Classe!'}
                    </strong>{' '}
                    {selectedChar.name} ({JOB_META[selectedChar.job].name} Job Lv{' '}
                    <strong>{selectedChar.jobLevel}</strong>) está pronto para avançar.{' '}
                    {isTransFlow ? (
                      <>
                        Desperte sua <strong>Transclasse ({activeMeta.name})</strong> — todas as suas
                        skills de High 1ª Classe são mantidas, o Job máximo sobe para{' '}
                        <strong>70</strong> e você desbloqueia todas as habilidades exclusivas de
                        Transclasse!
                      </>
                    ) : (
                      <>
                        Escolha sua <strong>Segunda Classe</strong> abaixo — todas as suas skills de
                        1ª Classe são mantidas, seu Job Lv volta para <strong>1</strong> e você
                        desbloqueia a árvore completa da nova classe + arma icônica!
                      </>
                    )}
                    {selectedChar.jobLevel < 50 && (
                      <span className="mt-1 block text-[11px] text-[#f0c774]">
                        Dica RO Clássico: você já pode evoluir no Job {selectedChar.jobLevel}, ou
                        esperar até o Job 50 para garantir todos os 49 pontos da 1ª Classe.
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <strong className="text-[#fef08a]">Parabéns!</strong> {selectedChar.name}{' '}
                    atingiu <strong>{JOB_META[selectedChar.job].name} Job Lv 10</strong> e{' '}
                    <strong>Basic Skill Lv 9</strong>.{' '}
                    {selectedChar.job === 'high_novice' ? (
                      <>
                        Avance agora para sua <strong>High 1ª Classe</strong> da linhagem
                        transcendente mantendo o bônus permanente de <strong>+25% HP/SP</strong>!
                      </>
                    ) : (
                      <>
                        Escolha sua Primeira Classe abaixo — seu Job Lv voltará para{' '}
                        <strong>1</strong> (o primeiro ponto da classe será ganho no{' '}
                        <strong>Job Lv 2</strong>) e você receberá a arma clássica da classe!
                      </>
                    )}
                  </>
                )}
              </div>

              <div
                className={`grid gap-3 ${
                  jobOptions.length === 1
                    ? 'mx-auto max-w-sm grid-cols-1'
                    : jobOptions.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-2 sm:grid-cols-3'
                }`}
              >
                {jobOptions.map((jobId) => {
                  const meta = JOB_META[jobId];
                  const weapon = meta.starterWeaponId ? ITEMS_DB[meta.starterWeaponId] : null;
                  const isSelected = activeChoice === jobId;
                  return (
                    <button
                      key={jobId}
                      onClick={() => setChosenJob(jobId)}
                      className={`flex flex-col items-center rounded-md border-2 p-3 text-center transition cursor-pointer ${
                        isSelected
                          ? isTranscendentSecondJob(jobId)
                            ? 'border-fuchsia-300 bg-gradient-to-b from-[#331a45] to-[#190f24] shadow-[0_0_22px_rgba(217,70,239,0.28)]'
                            : 'border-[#f5d999] bg-gradient-to-b from-[#332619] to-[#1c1510] shadow-[0_0_20px_rgba(245,217,153,0.2)]'
                          : 'border-[#c8a15a]/25 bg-[#14100d] hover:border-[#c8a15a]/65'
                      }`}
                    >
                      <HeroSpritePreview
                        job={jobId}
                        gender={selectedChar.gender}
                        hairStyle={selectedChar.hairStyle}
                        hairColor={selectedChar.hairColor}
                        weaponType={weapon?.weaponType}
                        width={isSecondChange ? 112 : 96}
                        height={isSecondChange ? 112 : 96}
                      />
                      <div className="mt-1 text-sm font-bold text-[#fff5e2]">{meta.name}</div>
                      <div className="text-[11px] font-semibold text-[#f0c774]">{meta.role}</div>
                      {weapon && (
                        <div className="mt-2 flex items-center gap-1.5 rounded bg-[#110d0a] px-2 py-1 text-[10px] text-[#d5c3a4]">
                          <img
                            src={weapon.icon}
                            alt={weapon.name}
                            className="h-4 w-4 [image-rendering:pixelated]"
                          />
                          <span>
                            {weapon.name}
                            {getBaseFirstJob(jobId) === 'archer' && !isSecondChange
                              ? ` + ${STARTER_ARCHER_ARROWS.quantity}x Arrow`
                              : ''}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Job Details & Confirm */}
              <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded border border-[#c8a15a]/35 bg-[#130f0c] p-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-[#fef08a]">
                    <Sparkles className="h-4 w-4" />
                    {activeMeta.name} — {activeMeta.role}
                  </div>
                  <p className="mt-1 text-xs text-[#cbb99b]">{activeMeta.description}</p>
                  {jobBonusLabels.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#a7f3d0]">
                      <span className="font-semibold text-[#9a886d]">
                        Bônus Job {activeMeta.maxJobLevel}:
                      </span>
                      {jobBonusLabels.map((lbl) => (
                        <span
                          key={lbl}
                          className="font-mono-num rounded bg-emerald-950/60 px-1.5 py-0.5 text-emerald-200"
                        >
                          {lbl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    roAudio.unlock();
                    roAudio.playBuff();
                    const starterWeapon = activeMeta.starterWeaponId
                      ? ITEMS_DB[activeMeta.starterWeaponId]
                      : null;
                    const oldDerived = computeRpgDerivedStats(selectedChar);
                    setJobChangeProgress(0);
                    setJobChangeAnim({
                      charId: selectedChar.id,
                      charName: selectedChar.name,
                      gender: selectedChar.gender,
                      hairStyle: selectedChar.hairStyle,
                      hairColor: selectedChar.hairColor,
                      headTopId: selectedChar.equipment.headTop,
                      headMidId: selectedChar.equipment.headMid,
                      headLowId: selectedChar.equipment.headLow,
                      oldJob: selectedChar.job,
                      oldWeaponType: oldDerived.weaponType,
                      oldHasShield: Boolean(selectedChar.equipment.shield),
                      newJob: activeChoice,
                      newWeaponType: starterWeapon?.weaponType ?? oldDerived.weaponType,
                      newHasShield:
                        Boolean(selectedChar.equipment.shield) &&
                        !isTwoHandedWeapon(activeMeta.starterWeaponId),
                      startedAt: Date.now(),
                    });
                  }}
                  className={`shrink-0 rounded border px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#fff8e7] shadow-lg transition hover:brightness-110 cursor-pointer ${
                    isTranscendentSecondJob(activeChoice)
                      ? 'border-fuchsia-200 bg-gradient-to-b from-violet-600 to-purple-900'
                      : 'border-[#f5d999] bg-gradient-to-b from-[#c2882c] to-[#8a5916]'
                  }`}
                >
                  Tornar-se {activeMeta.name}
                </button>
              </div>
            </div>
          );
        })()}
          </DraggableRpgWindow>
        );
      })}

      {/* ==================== CARD COMPOUND TARGET SELECTION MODAL ==================== */}
      {compoundCardId !== null && ITEMS_DB[compoundCardId] && CARD_EFFECTS_DB[compoundCardId] && (() => {
        const cardItem = ITEMS_DB[compoundCardId];
        const cardEff = CARD_EFFECTS_DB[compoundCardId];
        const equippedTargets: {
          char: PlayerCharacter;
          slot: EquipSlot;
          itemId: number;
          refine: number;
          cards: number[];
          maxSlots: number;
        }[] = [];

        for (const ch of account.characters) {
          for (const slot of Object.keys(ch.equipment) as EquipSlot[]) {
            const eqId = ch.equipment[slot];
            if (!eqId) continue;
            const eqItem = ITEMS_DB[eqId];
            if (!eqItem || (eqItem.slots ?? 0) <= 0) continue;
            if (!doesCardFitEquipSlot(compoundCardId, slot)) continue;
            const curCards = normalizeCardList(ch.equippedCards?.[slot]);
            if (curCards.length >= (eqItem.slots ?? 0)) continue;
            equippedTargets.push({
              char: ch,
              slot,
              itemId: eqId,
              refine: ch.equippedRefines?.[slot] ?? 0,
              cards: curCards,
              maxSlots: eqItem.slots ?? 0,
            });
          }
        }

        const inventoryTargets = account.inventory.filter((e) => {
          if (e.quantity <= 0) return false;
          const eqItem = ITEMS_DB[e.itemId];
          if (!eqItem || eqItem.category !== 'equip' || (eqItem.slots ?? 0) <= 0) return false;
          if (!doesCardFitEquipSlot(compoundCardId, eqItem.equipSlot)) return false;
          const curCards = normalizeCardList(e.cards);
          return curCards.length < (eqItem.slots ?? 0);
        });

        return (
          <div
            onClick={() => setCompoundCardId(null)}
            className="pointer-events-auto fixed inset-0 z-[72] flex items-center justify-center bg-black/75 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border-2 border-purple-400/80 bg-[#17121f] shadow-[0_24px_64px_rgba(0,0,0,0.92)]"
            >
              <div className="flex items-center justify-between border-b border-purple-400/40 bg-gradient-to-r from-[#281a38] via-[#36214d] to-[#281a38] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-300" />
                  <h3 className="font-display text-xs font-bold tracking-widest text-purple-100">
                    EQUIPAR CARTA — {cardItem.name.toUpperCase()}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCompoundCardId(null)}
                  className="rounded border border-purple-400/40 bg-[#21162e] p-1 text-purple-200 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-3 overflow-y-auto p-4">
                <div className="flex items-center gap-3 rounded border border-purple-400/35 bg-[#120d19] p-3">
                  <img
                    src={cardItem.icon}
                    alt={cardItem.name}
                    className="h-8 w-8 shrink-0 [image-rendering:pixelated]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-purple-100">
                      {cardItem.name}{' '}
                      <span className="ml-1 rounded bg-purple-950 px-1.5 py-0.5 text-[9.5px] font-bold text-purple-300">
                        {getCardCompoundLabel(cardItem.id)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-purple-200/90">{cardEff.summary}</p>
                  </div>
                </div>

                {equippedTargets.length === 0 && inventoryTargets.length === 0 ? (
                  <div className="rounded border border-dashed border-purple-400/30 bg-[#120d19] px-4 py-8 text-center text-xs text-purple-200/70">
                    Nenhum equipamento compatível ({getCardCompoundLabel(cardItem.id)}) com slots
                    livres encontrado nos personagens ou no inventário.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {equippedTargets.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                          Equipados nos Personagens ({equippedTargets.length})
                        </div>
                        {equippedTargets.map((t) => {
                          const eqItem = ITEMS_DB[t.itemId];
                          if (!eqItem) return null;
                          const label = `${formatItemWithRefine(eqItem.name, t.refine)} (${t.char.name})`;
                          return (
                            <button
                              key={`${t.char.id}_${t.slot}`}
                              type="button"
                              onClick={() =>
                                setConfirmCompound({
                                  cardId: cardItem.id,
                                  target: { kind: 'equipped', charId: t.char.id, slot: t.slot },
                                  targetLabel: label,
                                })
                              }
                              className="flex w-full items-center justify-between gap-2 rounded border border-purple-400/35 bg-[#20162c] px-3 py-2 text-left transition hover:border-purple-300 hover:bg-[#2b1d3b] cursor-pointer"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <img
                                  src={eqItem.icon}
                                  alt={eqItem.name}
                                  className="h-6 w-6 shrink-0 [image-rendering:pixelated]"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-bold text-white">
                                    {formatItemWithRefine(eqItem.name, t.refine, t.cards)}
                                  </div>
                                  <div className="text-[10px] text-purple-300">
                                    Equipado em {t.char.name} • {t.cards.length}/{t.maxSlots} slots
                                  </div>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                {Array.from({ length: t.maxSlots }).map((_, idx) => (
                                  <span
                                    key={idx}
                                    className={`inline-block h-2.5 w-2.5 rounded-full border ${
                                      idx < t.cards.length
                                        ? 'border-purple-200 bg-purple-400'
                                        : 'border-purple-500/50 bg-[#120d18]'
                                    }`}
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {inventoryTargets.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          No Inventário ({inventoryTargets.length})
                        </div>
                        {inventoryTargets.map((e) => {
                          const eqItem = ITEMS_DB[e.itemId];
                          if (!eqItem) return null;
                          const ref = e.refine ?? 0;
                          const curCards = normalizeCardList(e.cards);
                          const maxSlots = eqItem.slots ?? 0;
                          const label = `${formatItemWithRefine(eqItem.name, ref)} (Inventário)`;
                          return (
                            <button
                              key={getItemStackKey(e.itemId, ref, curCards)}
                              type="button"
                              onClick={() =>
                                setConfirmCompound({
                                  cardId: cardItem.id,
                                  target: {
                                    kind: 'inventory',
                                    itemId: e.itemId,
                                    refine: ref,
                                    cards: curCards,
                                  },
                                  targetLabel: label,
                                })
                              }
                              className="flex w-full items-center justify-between gap-2 rounded border border-[#c8a15a]/35 bg-[#1e1712] px-3 py-2 text-left transition hover:border-[#f0c774] hover:bg-[#2a2018] cursor-pointer"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <img
                                  src={eqItem.icon}
                                  alt={eqItem.name}
                                  className="h-6 w-6 shrink-0 [image-rendering:pixelated]"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-bold text-[#fff5e2]">
                                    {formatItemWithRefine(eqItem.name, ref, curCards)}{' '}
                                    <span className="font-mono-num text-[10px] text-[#f0c774]">
                                      x{e.quantity}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-[#cbb89a]">
                                    Inventário • {curCards.length}/{maxSlots} slots
                                  </div>
                                </div>
                              </div>
                              <div className="flex shrink-0 items-center gap-1">
                                {Array.from({ length: maxSlots }).map((_, idx) => (
                                  <span
                                    key={idx}
                                    className={`inline-block h-2.5 w-2.5 rounded-full border ${
                                      idx < curCards.length
                                        ? 'border-purple-200 bg-purple-400'
                                        : 'border-[#8a775d] bg-[#120e0b]'
                                    }`}
                                  />
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== CONFIRM PERMANENT CARD COMPOUND MODAL ==================== */}
      {confirmCompound && ITEMS_DB[confirmCompound.cardId] && (
        <div
          onClick={() => setConfirmCompound(null)}
          className="pointer-events-auto fixed inset-0 z-[76] flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-lg border-2 border-purple-400/90 bg-[#17121f] shadow-[0_24px_64px_rgba(0,0,0,0.95)]"
          >
            <div className="flex items-center justify-between border-b border-purple-400/40 bg-gradient-to-r from-[#2c1a40] via-[#3d2459] to-[#2c1a40] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-purple-300" />
                <h3 className="font-display text-xs font-bold tracking-widest text-purple-100">
                  CONFIRMAR COMPOSIÇÃO DE CARTA
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmCompound(null)}
                className="rounded border border-purple-400/40 bg-[#21162e] p-1 text-purple-200 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <p className="text-xs leading-relaxed text-purple-100">
                Deseja equipar{' '}
                <strong className="text-[#fef08a]">
                  {ITEMS_DB[confirmCompound.cardId].name}
                </strong>{' '}
                em <strong className="text-white">{confirmCompound.targetLabel}</strong>?
              </p>
              <div className="rounded border border-purple-400/35 bg-[#120d19] px-3 py-2 text-[11px] text-purple-200">
                <strong>Efeito:</strong>{' '}
                {CARD_EFFECTS_DB[confirmCompound.cardId]?.summary ??
                  ITEMS_DB[confirmCompound.cardId].description}
              </div>
              <p className="text-[11px] text-amber-300/90">
                Atenção: assim como no Ragnarok Online clássico, cartas equipadas não podem ser
                removidas depois.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmCompound(null)}
                  className="rounded-md border border-[#c8a15a]/45 bg-[#231b14] py-2 text-xs font-bold text-[#d5c3a4] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = onCompoundCard(confirmCompound.cardId, confirmCompound.target);
                    setInvFeedback(res.message);
                    setEquipFeedback(res.message);
                    setConfirmCompound(null);
                    setCompoundCardId(null);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-md border-2 border-purple-300 bg-gradient-to-b from-purple-600 to-purple-800 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow transition hover:brightness-110 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Equipar Carta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-auto">
        <SellConfirmModal
          pending={pendingSell}
          characters={account.characters}
          onCancel={() => setPendingSell(null)}
          onConfirm={(itemId, qty, refine, cards) => {
            executeSell(itemId, qty, refine, cards);
            setPendingSell(null);
          }}
        />
      </div>
    </div>
  );
}
