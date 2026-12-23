import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowDownToLine,
  ArrowUpFromLine,
  Award,
  Check,
  Coins,
  Compass,
  Crown,
  Flame,
  Gift,
  Hammer,
  HeartPulse,
  Lock,
  MapPin,
  Scale,
  Shield,
  ShoppingBag,
  Skull,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import { ACHIEVEMENT_SHOP_ITEMS } from '../achievements';
import {
  ACHIEVEMENT_MASTER_NPC,
  ITEMS_DB,
  JOB_META,
  KAFRA_INSTANT_RECOVERY_FEE,
  KAFRA_STORAGE_FEE,
  MAPS_DB,
  MAX_KAFRA_STORAGE_SLOTS,
  getTownKafraTeleports,
  getTownNpcs,
} from '../database';
import { getItemStackKey } from '../cards';
import {
  MAX_REFINE_LEVEL,
  REFINABLE_SLOTS,
  canEquipItem,
  computeRpgDerivedStats,
  computeTotalAccountWeight,
  formatItemWithRefine,
  formatWeight,
  getEffectiveNpcBuyPrice,
  getEffectiveNpcSellPrice,
  getPartyMerchantDiscountPct,
  getPartyMerchantOverchargePct,
  getRefineConfig,
  getWeaponRefineAtkBonus,
  isRefineMaterial,
} from '../formulas';
import { AccountState, EquipSlot, PlayerCharacter, PronteraNpcId } from '../types';
import { EquipmentComparisonCard } from './EquipmentComparisonCard';
import { HeroSpritePreview } from './HeroSpritePreview';
import { RefineEffectOverlay } from './RefineEffectOverlay';
import {
  PendingSellRequest,
  SellConfirmModal,
  requiresSellConfirmation,
} from './SellConfirmModal';

export interface RefineActionResult {
  ok: boolean;
  success?: boolean;
  destroyed?: boolean;
  newRefine?: number;
  message: string;
}

interface PronteraNpcModalProps {
  npcId: PronteraNpcId | null;
  account: AccountState;
  selectedChar: PlayerCharacter;
  adminMode?: boolean;
  onClose: () => void;
  onSwitchChar: (charId: string) => void;
  onSaveRespawnPoint: (mapId: string) => void;
  onPayKafraStorage: () => boolean;
  onKafraInstantRecovery: () => boolean;
  onDepositStorage: (itemId: number, qty: number, refine?: number, cards?: number[]) => void;
  onWithdrawStorage: (itemId: number, qty: number, refine?: number, cards?: number[]) => void;
  onKafraTeleport: (mapId: string, zenyCost: number) => void;
  onBuyItem: (itemId: number, qty: number, unitPrice: number) => void;
  onBuyAchievementShopItem: (itemId: number, costAp: number, openImmediately?: boolean) => boolean;
  onOpenAchievements?: () => void;
  onEquipItem: (charId: string, itemId: number, refine?: number, cards?: number[], targetSlot?: EquipSlot) => void;
  onSellItem: (
    itemId: number,
    qty: number,
    refine?: number,
    cards?: number[],
    overchargePct?: number
  ) => void;
  onRefineEquipment: (charId: string, slot: EquipSlot) => RefineActionResult;
  onConvertRoughOre: (roughItemId: number, pureItemId: number) => { ok: boolean; message: string };
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const REFINE_SLOT_LABELS: Record<EquipSlot, string> = {
  weapon: 'Arma (Weapon)',
  armor: 'Armadura (Armor)',
  shield: 'Escudo (Shield)',
  garment: 'Capa (Garment)',
  footgear: 'Calçado (Shoes)',
  headTop: 'Chapéu (Headgear Upper)',
  headMid: 'Headgear (Middle)',
  headLow: 'Headgear (Lower)',
  acc1: 'Acessório 1',
  acc2: 'Acessório 2',
  ammo: 'Munição',
};

export function PronteraNpcModal({
  npcId,
  account,
  selectedChar,
  adminMode = false,
  onClose,
  onSwitchChar,
  onSaveRespawnPoint,
  onPayKafraStorage,
  onKafraInstantRecovery,
  onDepositStorage,
  onWithdrawStorage,
  onKafraTeleport,
  onBuyItem,
  onBuyAchievementShopItem,
  onOpenAchievements,
  onEquipItem,
  onSellItem,
  onRefineEquipment,
  onConvertRoughOre,
}: PronteraNpcModalProps) {
  const [kafraTab, setKafraTab] = useState<'save' | 'storage' | 'teleport' | 'recovery'>('save');
  const [storageUnlockedThisVisit, setStorageUnlockedThisVisit] = useState(false);
  const [dealerTab, setDealerTab] = useState<'buy' | 'sell'>('buy');
  const [refinerTab, setRefinerTab] = useState<'refine' | 'ores'>('refine');
  const [achShopTab, setAchShopTab] = useState<'gacha' | 'headgear'>('gacha');
  const [achHeadFilter, setAchHeadFilter] = useState<'all' | 'headTop' | 'headMid' | 'headLow'>('all');
  const [selectedRefineSlot, setSelectedRefineSlot] = useState<EquipSlot>('weapon');
  const [refineOutcome, setRefineOutcome] = useState<{
    kind: 'success' | 'destroyed' | 'info';
    message: string;
  } | null>(null);
  const [refineAnim, setRefineAnim] = useState<{
    outcome: 'success' | 'destroyed';
    nonce: number;
  } | null>(null);
  const [selectedShopItemId, setSelectedShopItemId] = useState<number | null>(null);
  const [buyQty, setBuyQty] = useState<number>(1);
  const [equipPromptItemId, setEquipPromptItemId] = useState<number | null>(null);
  const [equipTargetCharId, setEquipTargetCharId] = useState<string>(selectedChar.id);
  const [pendingSell, setPendingSell] = useState<PendingSellRequest | null>(null);
  const [confirmSellAllEtcOpen, setConfirmSellAllEtcOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!npcId) return;
    setDealerTab('buy');
    setRefinerTab('refine');
    setAchShopTab('gacha');
    setAchHeadFilter('all');
    setSelectedRefineSlot('weapon');
    setRefineOutcome(null);
    setRefineAnim(null);
    setSelectedShopItemId(null);
    setEquipPromptItemId(null);
    setPendingSell(null);
    setConfirmSellAllEtcOpen(false);
    setBuyQty(1);
    setFeedback(null);
    setStorageUnlockedThisVisit(false);
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [npcId]);

  const recoveringChars = account.characters.filter((c) =>
    Boolean(c.deadUntil && c.deadUntil > now)
  );
  const isRecovering = recoveringChars.length > 0;

  // Automatically open Recovery tab if team is recovering when opening Kafra; hide it immediately once normal
  useEffect(() => {
    if (npcId === 'kafra' && isRecovering) {
      setKafraTab('recovery');
    } else if (!isRecovering && kafraTab === 'recovery') {
      setKafraTab('save');
    }
  }, [npcId, isRecovering]);

  // ESC closes topmost inner modal first (Sell All Etc / Sell Confirm / Equip Prompt), or closes NPC modal
  useEffect(() => {
    if (!npcId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      roAudio.playUiClose();
      if (confirmSellAllEtcOpen) {
        setConfirmSellAllEtcOpen(false);
      } else if (pendingSell) {
        setPendingSell(null);
      } else if (equipPromptItemId) {
        setEquipPromptItemId(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [npcId, confirmSellAllEtcOpen, pendingSell, equipPromptItemId, onClose]);

  if (!npcId) return null;

  const currentTown = MAPS_DB[account.currentMapId] ?? MAPS_DB.prontera;
  const townNpcs = getTownNpcs(currentTown.id);
  const kafraTeleports = getTownKafraTeleports(currentTown.id);
  const npc =
    npcId === 'achievement_master'
      ? ACHIEVEMENT_MASTER_NPC
      : townNpcs.find((n) => n.id === npcId);
  if (!npc) return null;

  const weightInfo = computeTotalAccountWeight(account);
  const weightPct =
    weightInfo.maxWeight > 0
      ? Math.min(100, Math.round((weightInfo.currentWeight / weightInfo.maxWeight) * 100))
      : 0;
  const discountPct = getPartyMerchantDiscountPct(account);
  const overchargePct = getPartyMerchantOverchargePct(account);

  const getBuyPrice = (itemId: number): number => {
    const item = ITEMS_DB[itemId];
    if (!item) return 0;
    const base = item.buyPrice ?? item.sellPrice * 2;
    return getEffectiveNpcBuyPrice(base, discountPct);
  };

  const getSellPrice = (itemId: number): number => {
    const item = ITEMS_DB[itemId];
    if (!item) return 0;
    return getEffectiveNpcSellPrice(item.sellPrice, overchargePct);
  };

  const handleOpenStorage = () => {
    if (account.zeny < KAFRA_STORAGE_FEE) {
      setFeedback(`Zeny insuficiente! É necessário ${KAFRA_STORAGE_FEE} Zeny para abrir o armazém.`);
      return;
    }
    const ok = onPayKafraStorage();
    if (ok) {
      setStorageUnlockedThisVisit(true);
      setFeedback(`Armazém da Kafra aberto! (-${KAFRA_STORAGE_FEE}z)`);
    }
  };

  const executeSell = (itemId: number, qty: number, refine?: number, cards?: number[]) => {
    const def = ITEMS_DB[itemId];
    const unitPrice = getSellPrice(itemId);
    onSellItem(itemId, qty, refine, cards, overchargePct);
    if (def) {
      setFeedback(
        `Vendeu ${qty}x ${formatItemWithRefine(def.name, refine, cards)} (+${(unitPrice * qty).toLocaleString()}z${
          overchargePct > 0 ? ` • Overcharge +${overchargePct}%` : ''
        }).`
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

  const storageCount = account.storage.filter((e) => e.quantity > 0).length;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/75 p-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[94dvh] max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#c8a15a]/85 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.85)] sm:h-auto sm:max-h-[90vh]"
      >
        {/* Classic RO NPC Titlebar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#c8a15a]/45 bg-gradient-to-r from-[#2e2318] via-[#403020] to-[#2e2318] px-3 py-2 sm:px-4 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#fef08a]" />
            <h2 className="font-display truncate text-xs font-bold tracking-wider text-[#f8ead0] sm:text-sm sm:tracking-widest">
              {currentTown.name.toUpperCase()} — {npc.name.toUpperCase()}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {npc.id === 'achievement_master' ? (
              <span className="font-mono-num inline-flex items-center gap-1 rounded border border-amber-400/65 bg-[#2a1e0d] px-2 py-0.5 text-[11px] font-extrabold text-[#fef08a] sm:px-2.5 sm:text-xs">
                <Award className="h-3 w-3 text-amber-300 sm:h-3.5 sm:w-3.5" />
                {(account.achievementPoints ?? 0).toLocaleString('pt-BR')} AP
              </span>
            ) : (
              <span className="font-mono-num rounded border border-[#c8a15a]/45 bg-[#16110d] px-2 py-0.5 text-[11px] font-bold text-[#fde68a] sm:px-2.5 sm:text-xs">
                {account.zeny.toLocaleString()} z
              </span>
            )}
            <button
              onClick={() => {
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

        {/* NPC Dialogue Banner with Authentic RO NPC Sprite (Hidden on mobile for AP Shop to maximize item list space) */}
        <div
          className={`${
            npc.id === 'achievement_master' ? 'hidden sm:flex' : 'flex'
          } shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-[#c8a15a]/30 bg-[#130f0c] px-3 py-1.5 sm:gap-3 sm:px-5 sm:py-3`}
        >
          <div className="flex items-center gap-2 min-w-0 sm:gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#c8a15a]/55 bg-gradient-to-b from-[#282018] to-[#120e0b] p-0.5 shadow-inner sm:h-16 sm:w-16 sm:border-2 sm:p-1">
              <img
                src={npc.spriteUrl}
                alt={npc.name}
                className="max-h-8 w-auto object-contain [image-rendering:pixelated] sm:max-h-14"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-xs font-extrabold text-[#fff5e2] sm:text-sm">{npc.name}</span>
                <span className="hidden rounded bg-[#2a2016] px-2 py-0.5 text-[10px] font-bold text-[#f0c774] sm:inline">
                  {npc.role}
                </span>
                {npc.id !== 'kafra' && npc.id !== 'refiner' && npc.id !== 'achievement_master' && discountPct > 0 && (
                  <span className="rounded bg-emerald-950/85 px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-300 sm:px-2 sm:text-[10px]">
                    Discount -{discountPct}%
                  </span>
                )}
                {npc.id !== 'kafra' && npc.id !== 'refiner' && npc.id !== 'achievement_master' && overchargePct > 0 && (
                  <span className="rounded bg-amber-950/85 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-300 sm:px-2 sm:text-[10px]">
                    Overcharge +{overchargePct}%
                  </span>
                )}
              </div>
              <p className="mt-1 hidden text-xs italic text-[#cbb89a] sm:block">"{npc.greeting}"</p>
              {feedback && (
                <p className="mt-0.5 text-[11px] font-bold text-emerald-300 sm:mt-1 sm:text-xs">{feedback}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 rounded border border-[#c8a15a]/30 bg-[#1b1510] px-2 py-1 text-[10px] sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[11px]">
            <Scale className="h-3 w-3 text-[#f0c774] sm:h-3.5 sm:w-3.5" />
            <span className="hidden text-[#b8a588] sm:inline">Peso:</span>
            <span
              className={`font-mono-num font-bold ${
                weightPct >= 90 ? 'text-red-400' : 'text-[#fff4de]'
              }`}
            >
              {formatWeight(weightInfo.currentWeight)}/{weightInfo.maxWeight} ({weightPct}%)
            </span>
          </div>
        </div>

        {/* ==================== KAFRA EMPLOYEE INTERFACE ==================== */}
        {npc.id === 'kafra' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Kafra Service Tabs */}
            <div className="flex flex-nowrap gap-1.5 overflow-x-auto border-b border-[#c8a15a]/25 bg-[#15110d] px-3 py-2 sm:flex-wrap sm:gap-2 sm:px-5 sm:py-2.5">
              {(
                [
                  ['save', 'Salvar Ponto de Retorno', MapPin],
                  ['storage', `Armazém (${KAFRA_STORAGE_FEE}z)`, Archive],
                  ['teleport', 'Teleporte (Oficial)', Compass],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  onClick={() => {
                    roAudio.playUiTab();
                    setKafraTab(key);
                    setFeedback(null);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition cursor-pointer sm:px-3.5 ${
                    kafraTab === key
                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                      : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#f0c774]" />
                  {label}
                </button>
              ))}

              {/* Instant Recovery Option — ONLY visible when team is in death recovery status! */}
              {isRecovering && (
                <button
                  onClick={() => {
                    roAudio.playUiTab();
                    setKafraTab('recovery');
                    setFeedback(null);
                  }}
                  className={`flex shrink-0 items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-extrabold whitespace-nowrap transition cursor-pointer sm:px-3.5 ${
                    kafraTab === 'recovery'
                      ? 'border-rose-300 bg-rose-950/90 text-rose-50 shadow-[0_0_12px_rgba(244,63,94,0.35)]'
                      : 'border-rose-500/60 bg-[#2b1216] text-rose-200 hover:border-rose-300'
                  }`}
                >
                  <HeartPulse className="h-3.5 w-3.5 animate-pulse text-rose-400" />
                  Recuperar Equipe ({KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()}z)
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-5">
              {/* CONDITIONAL TAB 4: INSTANT RECOVERY (5.000z) — ONLY WHEN RECOVERING */}
              {isRecovering && kafraTab === 'recovery' && (
                <div className="mx-auto max-w-lg rounded-md border-2 border-rose-500/55 bg-[#191012] p-5 text-center shadow-lg">
                  <HeartPulse className="mx-auto h-10 w-10 text-rose-400" />
                  <h3 className="mt-2 font-display text-base font-bold text-rose-100">
                    Serviço de Recuperação Imediata da Kafra
                  </h3>
                  <p className="mt-1.5 text-xs text-[#d6c2c2]">
                    Sua equipe possui personagens em tempo de recuperação após derrota. A Kafra pode
                    remover imediatamente a penalidade de espera e restaurar{' '}
                    <strong className="text-emerald-300">100% do HP e SP</strong> de toda a equipe!
                  </p>

                  <div className="mt-4 space-y-1.5 text-left">
                    {recoveringChars.map((c) => {
                      const d = computeRpgDerivedStats(c);
                      const remMs = c.deadUntil ? Math.max(0, c.deadUntil - now) : 0;
                      return (
                        <div
                          key={c.id}
                          className="flex items-center justify-between rounded border border-rose-500/35 bg-[#241316] px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <Skull className="h-3.5 w-3.5 text-rose-400" />
                            <span className="font-extrabold text-white">{c.name}</span>
                            <span className="text-[10px] text-rose-200/80">
                              HP 0/{d.maxHp} • SP 0/{d.maxSp}
                            </span>
                          </div>
                          <span className="font-mono-num rounded bg-rose-950 px-2 py-0.5 text-[11px] font-bold text-rose-200">
                            {formatCountdown(remMs)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 font-mono-num text-xs text-[#fde68a]">
                    Custo do serviço:{' '}
                    <strong>{KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()} Zeny</strong> • Seu saldo:{' '}
                    <strong>{account.zeny.toLocaleString()} Zeny</strong>
                  </div>

                  <button
                    disabled={account.zeny < KAFRA_INSTANT_RECOVERY_FEE}
                    onClick={() => {
                      const ok = onKafraInstantRecovery();
                      if (ok) {
                        setFeedback(
                          `Equipe recuperada imediatamente! Penalidade removida e HP/SP restaurados em 100% (-${KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()}z).`
                        );
                        setKafraTab('save');
                      } else {
                        setFeedback(
                          `Zeny insuficiente! É necessário ${KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()} Zeny.`
                        );
                      }
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border-2 border-emerald-300 bg-gradient-to-b from-emerald-600 to-emerald-800 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                  >
                    <HeartPulse className="h-4 w-4" />
                    {account.zeny >= KAFRA_INSTANT_RECOVERY_FEE
                      ? `Recuperar Imediatamente (${KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()} Zeny)`
                      : `Zeny Insuficiente (${KAFRA_INSTANT_RECOVERY_FEE.toLocaleString()}z necessários)`}
                  </button>
                </div>
              )}
              {/* TAB 1: SAVE POINT */}
              {kafraTab === 'save' && (
                <div className="mx-auto max-w-lg rounded-md border border-[#c8a15a]/35 bg-[#130f0c] p-5 text-center">
                  <MapPin className="mx-auto h-9 w-9 text-[#fef08a]" />
                  <h3 className="mt-2 font-display text-base font-bold text-[#fff4de]">
                    Ponto de Retorno (Save Point)
                  </h3>
                  <p className="mt-1.5 text-xs text-[#cbb89a]">
                    Salvar em <strong className="text-[#f5d999]">{currentTown.name}</strong> define
                    esta cidade como seu ponto de retorno oficial para o uso de{' '}
                    <strong className="text-[#fff4de]">Butterfly Wing</strong> e retorno seguro.
                  </p>

                  <div className="mt-4 rounded border border-[#c8a15a]/25 bg-[#1a140f] px-4 py-2.5 text-xs">
                    Ponto de retorno atual:{' '}
                    <strong className="font-mono-num text-[#86efac]">
                      {MAPS_DB[account.savedMapId]
                        ? `${MAPS_DB[account.savedMapId].name} (${account.savedMapId})`
                        : account.savedMapId}
                    </strong>
                  </div>

                  <button
                    onClick={() => {
                      onSaveRespawnPoint(currentTown.id);
                      setFeedback(`Seu ponto de retorno foi salvo em ${currentTown.name}!`);
                    }}
                    disabled={account.savedMapId === currentTown.id}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#fff8e7] transition hover:brightness-110 disabled:cursor-default disabled:opacity-55 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    {account.savedMapId === currentTown.id
                      ? `${currentTown.name} já é seu Ponto de Retorno ✓`
                      : `Salvar ${currentTown.name} como Ponto de Retorno (Grátis)`}
                  </button>
                </div>
              )}

              {/* TAB 2: KAFRA STORAGE (40z) */}
              {kafraTab === 'storage' && (
                <div>
                  {!storageUnlockedThisVisit ? (
                    <div className="mx-auto max-w-lg rounded-md border border-[#c8a15a]/35 bg-[#130f0c] p-5 text-center">
                      <Archive className="mx-auto h-9 w-9 text-[#7dd3fc]" />
                      <h3 className="mt-2 font-display text-base font-bold text-[#fff4de]">
                        Armazém Compartilhado da Kafra
                      </h3>
                      <p className="mt-1.5 text-xs text-[#cbb89a]">
                        Guarde equipamentos, cartas, poções e drops no Armazém da Kafra (até{' '}
                        <strong className="text-white">{MAX_KAFRA_STORAGE_SLOTS} tipos de itens</strong>
                        ) sem ocupar o peso do seu inventário!
                      </p>
                      <div className="mt-3 font-mono-num text-xs text-[#fde68a]">
                        Taxa de abertura em {currentTown.name}: <strong>{KAFRA_STORAGE_FEE} Zeny</strong> •
                        Itens guardados: <strong>{storageCount}/{MAX_KAFRA_STORAGE_SLOTS}</strong>
                      </div>
                      <button
                        onClick={handleOpenStorage}
                        disabled={account.zeny < KAFRA_STORAGE_FEE}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border-2 border-[#7dd3fc] bg-gradient-to-b from-[#0369a1] to-[#0c4a6e] py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                      >
                        <Archive className="h-4 w-4" />
                        {account.zeny >= KAFRA_STORAGE_FEE
                          ? `Abrir Armazém (${KAFRA_STORAGE_FEE} Zeny)`
                          : `Zeny insuficiente (${KAFRA_STORAGE_FEE}z necessários)`}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Left: Account Inventory -> Deposit */}
                      <div className="rounded border border-[#c8a15a]/30 bg-[#130f0c] p-3">
                        <div className="mb-2 flex items-center justify-between border-b border-[#c8a15a]/20 pb-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#f5d999]">
                            Inventário ({account.inventory.length})
                          </span>
                          <span className="font-mono-num text-[10px] text-[#cbb89a]">
                            Peso {weightInfo.currentWeight}/{weightInfo.maxWeight}
                          </span>
                        </div>

                        {account.inventory.length === 0 ? (
                          <p className="py-8 text-center text-xs text-[#8a7a62]">
                            Inventário vazio.
                          </p>
                        ) : (
                          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                            {account.inventory.map((entry) => {
                              const item = ITEMS_DB[entry.itemId];
                              if (!item || entry.quantity <= 0) return null;
                              const ref = entry.refine ?? 0;
                              const cards = entry.cards;
                              return (
                                <div
                                  key={getItemStackKey(entry.itemId, ref, cards)}
                                  className="flex items-center justify-between gap-2 rounded border border-[#c8a15a]/20 bg-[#1a1410] px-2.5 py-1.5"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <img
                                      src={item.icon}
                                      alt={item.name}
                                      className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate text-xs font-bold text-[#fff4de]">
                                        {formatItemWithRefine(item.name, ref, cards)}{' '}
                                        <span className="font-mono-num text-[#fde68a]">
                                          x{entry.quantity}
                                        </span>
                                      </div>
                                      <div className="font-mono-num text-[9px] text-[#9b896e]">
                                        Peso: {formatWeight(item.weight * entry.quantity)}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex shrink-0 gap-1">
                                    <button
                                      onClick={() => onDepositStorage(item.id, 1, ref, cards)}
                                      className="flex items-center gap-0.5 rounded border border-sky-400/50 bg-sky-950/75 px-2 py-1 text-[10px] font-bold text-sky-200 hover:bg-sky-900/80 cursor-pointer"
                                    >
                                      <ArrowDownToLine className="h-2.5 w-2.5" />1
                                    </button>
                                    {entry.quantity > 1 && (
                                      <button
                                        onClick={() =>
                                          onDepositStorage(item.id, entry.quantity, ref, cards)
                                        }
                                        className="rounded border border-sky-400/50 bg-sky-900/80 px-2 py-1 text-[10px] font-bold text-white hover:bg-sky-800 cursor-pointer"
                                      >
                                        Tudo
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Right: Kafra Storage -> Withdraw */}
                      <div className="rounded border border-sky-400/35 bg-[#10151c] p-3">
                        <div className="mb-2 flex items-center justify-between border-b border-sky-400/20 pb-1.5">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#7dd3fc]">
                            Armazém da Kafra ({storageCount}/{MAX_KAFRA_STORAGE_SLOTS})
                          </span>
                          <span className="text-[10px] text-sky-300/80">Peso 0 no inventário</span>
                        </div>

                        {account.storage.length === 0 ? (
                          <p className="py-8 text-center text-xs text-sky-200/55">
                            Armazém vazio. Deposite itens à esquerda para liberar peso!
                          </p>
                        ) : (
                          <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                            {account.storage.map((entry) => {
                              const item = ITEMS_DB[entry.itemId];
                              if (!item || entry.quantity <= 0) return null;
                              const ref = entry.refine ?? 0;
                              const cards = entry.cards;
                              const canWithdrawOne = item.weight <= weightInfo.remainingWeight;
                              const maxFit =
                                item.weight > 0
                                  ? Math.min(
                                      entry.quantity,
                                      Math.floor(weightInfo.remainingWeight / item.weight)
                                    )
                                  : entry.quantity;

                              return (
                                <div
                                  key={getItemStackKey(entry.itemId, ref, cards)}
                                  className="flex items-center justify-between gap-2 rounded border border-sky-400/20 bg-[#151d26] px-2.5 py-1.5"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <img
                                      src={item.icon}
                                      alt={item.name}
                                      className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate text-xs font-bold text-[#fff4de]">
                                        {formatItemWithRefine(item.name, ref, cards)}{' '}
                                        <span className="font-mono-num text-[#7dd3fc]">
                                          x{entry.quantity}
                                        </span>
                                      </div>
                                      <div className="font-mono-num text-[9px] text-sky-200/70">
                                        Peso un: {item.weight}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex shrink-0 gap-1">
                                    <button
                                      disabled={!canWithdrawOne}
                                      onClick={() => onWithdrawStorage(item.id, 1, ref, cards)}
                                      className="flex items-center gap-0.5 rounded border border-emerald-400/50 bg-emerald-950/75 px-2 py-1 text-[10px] font-bold text-emerald-200 hover:bg-emerald-900/80 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                                    >
                                      <ArrowUpFromLine className="h-2.5 w-2.5" />1
                                    </button>
                                    {entry.quantity > 1 && (
                                      <button
                                        disabled={maxFit <= 0}
                                        onClick={() =>
                                          onWithdrawStorage(item.id, maxFit, ref, cards)
                                        }
                                        className="rounded border border-emerald-400/50 bg-emerald-900/80 px-2 py-1 text-[10px] font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                                      >
                                        {maxFit === entry.quantity ? 'Tudo' : `Max (${maxFit})`}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: OFFICIAL PRONTERA KAFRA TELEPORT SERVICE */}
              {kafraTab === 'teleport' && (
                <div className="space-y-3">
                  <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] px-4 py-2.5 text-xs text-[#cbb89a]">
                    Lista oficial de destinos de teleporte da{' '}
                    <strong className="text-[#f5d999]">Kafra de {currentTown.name}</strong>{' '}
                    (Pre-Renewal). Cidades ainda bloqueadas serão liberadas em atualizações futuras.
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {kafraTeleports.map((dest) => {
                      const unlocked = account.unlockedMaps.includes(dest.mapId);
                      const canAfford = account.zeny >= dest.zenyCost;

                      return (
                        <div
                          key={dest.mapId}
                          className={`flex items-center justify-between gap-3 rounded border p-3 ${
                            unlocked
                              ? 'border-[#f0c774]/50 bg-[#221a12]'
                              : 'border-[#c8a15a]/20 bg-[#14100d] opacity-85'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-extrabold text-[#fff4de]">
                                {dest.name}
                              </span>
                              <span className="font-mono-num text-[10px] text-[#9b896e]">
                                ({dest.mapId})
                              </span>
                            </div>
                            <div className="text-[10px] text-[#a79579]">{dest.subtitle}</div>
                            <div className="font-mono-num mt-1 text-[11px] font-bold text-[#fde68a]">
                              Taxa Kafra: {dest.zenyCost.toLocaleString()} Zeny
                            </div>
                          </div>

                          {unlocked ? (
                            <button
                              disabled={!canAfford}
                              onClick={() => {
                                onKafraTeleport(dest.mapId, dest.zenyCost);
                                onClose();
                              }}
                              className="shrink-0 rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-3 py-1.5 text-[11px] font-bold text-[#fff8e7] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                            >
                              Teleportar
                            </button>
                          ) : (
                            <span className="flex shrink-0 items-center gap-1 rounded border border-[#c8a15a]/25 bg-[#120e0b] px-2.5 py-1 text-[10px] font-bold text-[#8a7961]">
                              <Lock className="h-3 w-3" />
                              Em breve
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== CLASSIC PRE-RENEWAL REFINER NPC ==================== */}
        {npc.id === 'refiner' && (
          <div className="relative flex flex-1 flex-col overflow-hidden">
            {refineAnim && (
              <RefineEffectOverlay
                outcome={refineAnim.outcome}
                nonce={refineAnim.nonce}
                onComplete={() => setRefineAnim(null)}
              />
            )}
            {/* Refiner Tabs + Character Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8a15a]/25 bg-[#15110d] px-5 py-2.5">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    roAudio.playUiTab();
                    setRefinerTab('refine');
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 rounded border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    refinerTab === 'refine'
                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                      : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                  }`}
                >
                  <Hammer className="h-3.5 w-3.5 text-amber-300" />
                  Refinar Equipamentos
                </button>
                <button
                  onClick={() => {
                    roAudio.playUiTab();
                    setRefinerTab('ores');
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 rounded border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    refinerTab === 'ores'
                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                      : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  Minérios & Purificação
                </button>
              </div>

              {refinerTab === 'refine' && account.characters.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#9e8c72]">Personagem:</span>
                  {account.characters.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onSwitchChar(c.id);
                        setRefineOutcome(null);
                      }}
                      className={`rounded border px-2 py-0.5 font-bold cursor-pointer ${
                        c.id === selectedChar.id
                          ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                          : 'border-[#c8a15a]/25 bg-[#1b1510] text-[#b4a185]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {/* TAB 1: REFINE EQUIPPED ITEMS */}
              {refinerTab === 'refine' && (() => {
                const selItemId = selectedChar.equipment[selectedRefineSlot];
                const selItem = selItemId ? ITEMS_DB[selItemId] : null;
                const selRefine = selectedChar.equippedRefines?.[selectedRefineSlot] ?? 0;
                const cfg = selItem ? getRefineConfig(selItem, selRefine) : null;
                const matItem = cfg ? ITEMS_DB[cfg.materialItemId] : null;
                const ownedMat = cfg
                  ? account.inventory.find((e) => e.itemId === cfg.materialItemId)?.quantity ?? 0
                  : 0;
                const canAffordZeny = cfg ? account.zeny >= cfg.zenyCost : false;
                const hasMaterial = ownedMat >= 1;
                const isSafe = cfg ? cfg.successRatePct >= 100 : true;
                const curBonusLabel = selItem
                  ? selectedRefineSlot === 'weapon'
                    ? `+${getWeaponRefineAtkBonus(selItem.weaponLevel ?? 1, selRefine)} ATK de refino`
                    : selRefine > 0
                      ? `+${(selRefine * 0.66).toFixed(2)} DEF de refino`
                      : 'Sem bônus de refino ainda'
                  : '';

                return (
                  <div className="space-y-4">
                    {refineOutcome && (
                      <div
                        className={`flex items-center gap-2.5 rounded-md border-2 px-4 py-2.5 text-xs font-extrabold ${
                          refineOutcome.kind === 'success'
                            ? 'border-emerald-400 bg-emerald-950/75 text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.28)]'
                            : refineOutcome.kind === 'destroyed'
                              ? 'border-red-500 bg-red-950/85 text-red-100 shadow-[0_0_18px_rgba(239,68,68,0.35)]'
                              : 'border-amber-400/60 bg-amber-950/60 text-amber-100'
                        }`}
                      >
                        {refineOutcome.kind === 'success' ? (
                          <Sparkles className="h-4 w-4 shrink-0 text-emerald-300" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                        )}
                        <span>{refineOutcome.message}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      {/* Left: Equipped Refinable Slots */}
                      <div className="space-y-2 md:col-span-5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                          Equipamentos de {selectedChar.name}
                        </div>
                        {REFINABLE_SLOTS.map((slot) => {
                          const eqId = selectedChar.equipment[slot];
                          const eqItem = eqId ? ITEMS_DB[eqId] : null;
                          const refLv = selectedChar.equippedRefines?.[slot] ?? 0;
                          const isSelected = selectedRefineSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                roAudio.playUiClick();
                                setSelectedRefineSlot(slot);
                                setRefineOutcome(null);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded border px-3 py-2 text-left transition cursor-pointer ${
                                isSelected
                                  ? 'border-[#f5d999] bg-[#302418] shadow-[0_0_12px_rgba(245,217,153,0.18)]'
                                  : eqItem
                                    ? 'border-[#c8a15a]/35 bg-[#17120e] hover:border-[#c8a15a]/70'
                                    : 'border-[#c8a15a]/15 bg-[#120e0b] opacity-65 hover:opacity-90'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#c8a15a]/30 bg-[#120e0b]">
                                  {eqItem ? (
                                    <img
                                      src={eqItem.icon}
                                      alt={eqItem.name}
                                      className="h-6 w-6 [image-rendering:pixelated]"
                                    />
                                  ) : (
                                    <span className="text-[10px] text-[#6d5f4a]">—</span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#9d8b70]">
                                    {REFINE_SLOT_LABELS[slot]}
                                  </div>
                                  <div className="truncate text-xs font-extrabold text-[#fff4de]">
                                    {eqItem ? formatItemWithRefine(eqItem.name, refLv) : 'Vazio'}
                                  </div>
                                  {eqItem && (
                                    <div className="text-[10px] text-[#cbb89a]">
                                      {slot === 'weapon'
                                        ? `Arma Nível ${eqItem.weaponLevel ?? 1} • ATK ${eqItem.atk ?? 0}`
                                        : `Armadura • DEF ${eqItem.def ?? 0}`}
                                    </div>
                                  )}
                                </div>
                              </div>
                              {eqItem && (
                                <span
                                  className={`font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-extrabold ${
                                    refLv >= MAX_REFINE_LEVEL
                                      ? 'border-amber-300 bg-amber-900/80 text-[#fef08a]'
                                      : refLv > 0
                                        ? 'border-emerald-400/60 bg-emerald-950/75 text-emerald-200'
                                        : 'border-[#c8a15a]/30 bg-[#120e0b] text-[#9b896e]'
                                  }`}
                                >
                                  +{refLv}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Right: Forge Anvil & Pre-Renewal Probabilities */}
                      <div className="md:col-span-7">
                        {!selItem || !cfg ? (
                          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-md border border-dashed border-[#c8a15a]/30 bg-[#130f0c] p-6 text-center">
                            <Hammer className="h-9 w-9 text-[#7c6a51]" />
                            <div className="mt-2 text-sm font-bold text-[#e6d5b8]">
                              Nenhum item equipado em {REFINE_SLOT_LABELS[selectedRefineSlot]}
                            </div>
                            <p className="mt-1 text-xs text-[#9b896e]">
                              Equipe uma arma ou peça de armadura no personagem{' '}
                              <strong className="text-[#f5d999]">{selectedChar.name}</strong> ou
                              selecione outro slot à esquerda para refinar.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3.5 rounded-md border border-[#c8a15a]/45 bg-[#130f0c] p-4">
                            {/* Selected Item Header */}
                            <div className="flex items-center justify-between gap-3 border-b border-[#c8a15a]/25 pb-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-[#f0c774]/60 bg-[#1f1812]">
                                  <img
                                    src={selItem.icon}
                                    alt={selItem.name}
                                    className="h-8 w-8 [image-rendering:pixelated]"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-extrabold text-[#fff6e5]">
                                    {formatItemWithRefine(selItem.name, selRefine)}
                                  </div>
                                  <div className="text-[11px] font-semibold text-[#86efac]">
                                    {curBonusLabel}
                                  </div>
                                  <div className="text-[10px] text-[#a79579]">
                                    {cfg.isArmor
                                      ? `Armadura • Limite Seguro: +${cfg.safeLimit}`
                                      : `Arma Nível ${cfg.weaponLevel} • Limite Seguro: +${cfg.safeLimit}`}
                                  </div>
                                </div>
                              </div>

                              <div className="font-mono-num shrink-0 rounded border border-[#f0c774]/50 bg-[#261d13] px-3 py-1.5 text-center">
                                <div className="text-[9px] uppercase text-[#c8b698]">Nível</div>
                                <div className="text-sm font-black text-[#fef08a]">
                                  +{selRefine}
                                  {cfg.canRefine ? ` → +${selRefine + 1}` : ' MAX'}
                                </div>
                              </div>
                            </div>

                            {!cfg.canRefine ? (
                              <div className="rounded border border-amber-400/60 bg-amber-950/50 p-4 text-center text-xs font-bold text-[#fef08a]">
                                Este equipamento já atingiu o refino máximo (+{MAX_REFINE_LEVEL})!
                              </div>
                            ) : (
                              <>
                                {/* Official Pre-Renewal Rate & Cost Grid */}
                                <div className="grid grid-cols-3 gap-2 text-center">
                                  <div className="rounded border border-[#c8a15a]/25 bg-[#1a1410] p-2.5">
                                    <div className="text-[9.5px] uppercase text-[#9d8b70]">
                                      Chance de Sucesso
                                    </div>
                                    <div
                                      className={`font-mono-num mt-0.5 text-lg font-black ${
                                        cfg.successRatePct === 100
                                          ? 'text-emerald-400'
                                          : cfg.successRatePct >= 50
                                            ? 'text-amber-300'
                                            : 'text-red-400'
                                      }`}
                                    >
                                      {cfg.successRatePct}%
                                    </div>
                                  </div>
                                  <div className="rounded border border-[#c8a15a]/25 bg-[#1a1410] p-2.5">
                                    <div className="text-[9.5px] uppercase text-[#9d8b70]">
                                      Taxa de Forja
                                    </div>
                                    <div
                                      className={`font-mono-num mt-0.5 text-base font-extrabold ${
                                        canAffordZeny ? 'text-[#fde68a]' : 'text-red-400'
                                      }`}
                                    >
                                      {cfg.zenyCost.toLocaleString()}z
                                    </div>
                                  </div>
                                  <div className="rounded border border-[#c8a15a]/25 bg-[#1a1410] p-2.5">
                                    <div className="text-[9.5px] uppercase text-[#9d8b70]">
                                      Ganho
                                    </div>
                                    <div className="mt-0.5 text-[11px] font-extrabold text-sky-300">
                                      {cfg.bonusPerRefineLabel}
                                    </div>
                                  </div>
                                </div>

                                {/* Required Material Row */}
                                <div className="flex items-center justify-between gap-3 rounded border border-[#c8a15a]/30 bg-[#1a1410] px-3.5 py-2.5">
                                  <div className="flex items-center gap-2.5">
                                    {matItem && (
                                      <img
                                        src={matItem.icon}
                                        alt={matItem.name}
                                        className="h-6 w-6 [image-rendering:pixelated]"
                                      />
                                    )}
                                    <div>
                                      <div className="text-xs font-extrabold text-[#fff4de]">
                                        1x {cfg.materialName}
                                      </div>
                                      <div className="text-[10px] text-[#9b896e]">
                                        Material obrigatório (Pre-Renewal)
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span
                                      className={`font-mono-num rounded px-2 py-0.5 text-xs font-extrabold ${
                                        hasMaterial
                                          ? 'bg-emerald-950/80 text-emerald-300'
                                          : 'bg-red-950/80 text-red-300'
                                      }`}
                                    >
                                      Possui: {ownedMat}
                                    </span>
                                    {!hasMaterial && (
                                      <div className="mt-0.5 text-[9.5px] text-amber-300">
                                        {cfg.materialItemId === 1010 || cfg.materialItemId === 1011
                                          ? 'Compre na aba Minérios!'
                                          : 'Purifique 5x Brutos ou drope!'}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Safety / Destruction Risk Banner */}
                                {isSafe ? (
                                  <div className="flex items-center gap-2 rounded border border-emerald-500/45 bg-emerald-950/45 px-3 py-2 text-[11px] text-emerald-200">
                                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                                    <span>
                                      <strong>Zona Segura (100%):</strong> este equipamento pode ser
                                      refinado com segurança até <strong>+{cfg.safeLimit}</strong>{' '}
                                      sem risco de quebrar.
                                    </span>
                                  </div>
                                ) : (
                                  <div className="flex items-start gap-2 rounded border-2 border-red-500/75 bg-red-950/60 px-3 py-2 text-[11px] text-red-100">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                                    <span>
                                      <strong>ATENÇÃO — RISCO DE QUEBRA!</strong> Acima de +
                                      {cfg.safeLimit}, se o refino falhar ({100 - cfg.successRatePct}
                                      % de chance),{' '}
                                      <strong>{formatItemWithRefine(selItem.name, selRefine)}</strong>{' '}
                                      será <strong>DESTRUÍDO permanentemente</strong> (junto com o
                                      minério e o Zeny)!
                                    </span>
                                  </div>
                                )}

                                {/* Refine Trigger Button */}
                                <button
                                  type="button"
                                  disabled={!hasMaterial || !canAffordZeny}
                                  onClick={() => {
                                    const res = onRefineEquipment(
                                      selectedChar.id,
                                      selectedRefineSlot
                                    );
                                    if (!res.ok) {
                                      setRefineOutcome({ kind: 'info', message: res.message });
                                    } else if (res.destroyed) {
                                      setRefineOutcome({ kind: 'destroyed', message: res.message });
                                      setRefineAnim({ outcome: 'destroyed', nonce: Date.now() });
                                    } else {
                                      setRefineOutcome({ kind: 'success', message: res.message });
                                      setRefineAnim({ outcome: 'success', nonce: Date.now() });
                                    }
                                  }}
                                  className={`flex w-full items-center justify-center gap-2 rounded-md border-2 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer ${
                                    isSafe
                                      ? 'border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817]'
                                      : 'border-red-400 bg-gradient-to-b from-red-700 to-red-950'
                                  }`}
                                >
                                  <Hammer className="h-4 w-4" />
                                  {!hasMaterial
                                    ? `Sem ${cfg.materialName} no Inventário`
                                    : !canAffordZeny
                                      ? `Zeny Insuficiente (${cfg.zenyCost.toLocaleString()}z)`
                                      : `Refinar para +${selRefine + 1} (${cfg.successRatePct}% • ${cfg.zenyCost.toLocaleString()}z)`}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* TAB 2: BUY PHRACON/EMVERETARCON & PURIFY ROUGH ORES (5 -> 1) */}
              {refinerTab === 'ores' && (
                <div className="space-y-5">
                  {/* Blacksmith Ore Shop (Phracon & Emveretarcon) */}
                  <div>
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#f5d999]">
                      Loja de Minérios da Forja (Armas Lv 1 e Lv 2)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          itemId: 1010,
                          subtitle: 'Refina Armas Nível 1 (Seguro até +7)',
                        },
                        {
                          itemId: 1011,
                          subtitle: 'Refina Armas Nível 2 (Seguro até +6)',
                        },
                      ].map(({ itemId, subtitle }) => {
                        const ore = ITEMS_DB[itemId];
                        if (!ore) return null;
                        const unitPrice = getBuyPrice(itemId);
                        const owned =
                          account.inventory.find((e) => e.itemId === itemId)?.quantity ?? 0;

                        return (
                          <div
                            key={itemId}
                            className="rounded-md border border-[#c8a15a]/35 bg-[#130f0c] p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="flex h-10 w-10 items-center justify-center rounded border border-[#c8a15a]/35 bg-[#1b1510]">
                                  <img
                                    src={ore.icon}
                                    alt={ore.name}
                                    className="h-6 w-6 [image-rendering:pixelated]"
                                  />
                                </div>
                                <div>
                                  <div className="text-xs font-extrabold text-[#fff4de]">
                                    {ore.name}
                                  </div>
                                  <div className="text-[10px] text-[#a79579]">{subtitle}</div>
                                </div>
                              </div>
                              <div className="text-right font-mono-num">
                                <div className="text-xs font-extrabold text-[#fde68a]">
                                  {unitPrice.toLocaleString()}z
                                </div>
                                <div className="text-[10px] text-[#86efac]">Possui: {owned}</div>
                              </div>
                            </div>
                            <div className="mt-3 flex gap-1.5">
                              {[1, 5, 10].map((q) => {
                                const cost = unitPrice * q;
                                const canBuy =
                                  account.zeny >= cost &&
                                  ore.weight * q <= weightInfo.remainingWeight;
                                return (
                                  <button
                                    key={q}
                                    type="button"
                                    disabled={!canBuy}
                                    onClick={() => {
                                      onBuyItem(itemId, q, unitPrice);
                                      setFeedback(
                                        `Comprou ${q}x ${ore.name} por ${cost.toLocaleString()}z!`
                                      );
                                    }}
                                    className="flex-1 rounded border border-[#f0c774]/55 bg-[#2a1f14] py-1.5 font-mono-num text-[11px] font-bold text-[#fef08a] transition hover:bg-[#3d2d1b] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                                  >
                                    +{q} ({cost.toLocaleString()}z)
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rough Ore Purification (5 Rough -> 1 Pure Oridecon / Elunium) */}
                  <div>
                    <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#f5d999]">
                      Purificação de Minérios (Regra Oficial RO: 5 Brutos → 1 Puro)
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {[
                        {
                          roughId: 756,
                          pureId: 984,
                          usage: 'Usado para refinar Armas Nível 3 e Nível 4',
                        },
                        {
                          roughId: 757,
                          pureId: 985,
                          usage: 'Usado para refinar Armaduras, Escudos, Capas, Botas e Chapéus',
                        },
                      ].map(({ roughId, pureId, usage }) => {
                        const roughItem = ITEMS_DB[roughId];
                        const pureItem = ITEMS_DB[pureId];
                        if (!roughItem || !pureItem) return null;
                        const roughOwned =
                          account.inventory.find((e) => e.itemId === roughId)?.quantity ?? 0;
                        const pureOwned =
                          account.inventory.find((e) => e.itemId === pureId)?.quantity ?? 0;
                        const canConvert = roughOwned >= 5;

                        return (
                          <div
                            key={pureId}
                            className="rounded-md border border-[#c8a15a]/35 bg-[#130f0c] p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <img
                                  src={roughItem.icon}
                                  alt={roughItem.name}
                                  className="h-6 w-6 [image-rendering:pixelated]"
                                />
                                <span className="text-xs font-bold text-[#e6d5b8]">
                                  5x {roughItem.name}
                                </span>
                                <span className="text-amber-300">→</span>
                                <img
                                  src={pureItem.icon}
                                  alt={pureItem.name}
                                  className="h-6 w-6 [image-rendering:pixelated]"
                                />
                                <span className="text-xs font-extrabold text-[#fef08a]">
                                  1x {pureItem.name}
                                </span>
                              </div>
                            </div>
                            <div className="mt-1.5 text-[10.5px] text-[#a79579]">{usage}</div>
                            <div className="mt-2 flex items-center justify-between font-mono-num text-[11px]">
                              <span
                                className={
                                  canConvert ? 'font-bold text-emerald-300' : 'text-[#9b896e]'
                                }
                              >
                                Brutos: {roughOwned}/5
                              </span>
                              <span className="font-bold text-[#fde68a]">
                                Puros no inventário: {pureOwned}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={!canConvert}
                              onClick={() => {
                                const res = onConvertRoughOre(roughId, pureId);
                                setFeedback(res.message);
                              }}
                              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded border border-orange-400/70 bg-gradient-to-b from-orange-700 to-orange-900 py-1.5 text-xs font-extrabold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                            >
                              <Flame className="h-3.5 w-3.5" />
                              {canConvert
                                ? `Purificar 1x ${pureItem.name} (Grátis)`
                                : `Precisa de 5x ${roughItem.name}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== ACHIEVEMENT MASTER (AP SHOP) INTERFACE ==================== */}
        {npc.id === 'achievement_master' && (() => {
          const apBalance = account.achievementPoints ?? 0;
          const gachaCatalog = ACHIEVEMENT_SHOP_ITEMS.filter((s) => s.section === 'gacha');
          const headgearCatalog = ACHIEVEMENT_SHOP_ITEMS.filter((s) => s.section === 'headgear');
          const ownedItemIds = new Set<number>();
          for (const e of [...account.inventory, ...account.storage]) {
            if (e.quantity > 0) ownedItemIds.add(e.itemId);
          }
          for (const c of account.characters) {
            for (const eqId of Object.values(c.equipment)) {
              if (eqId) ownedItemIds.add(eqId);
            }
          }
          const ownedHeadgearCount = headgearCatalog.filter((s) => ownedItemIds.has(s.itemId)).length;
          const visibleHeadgears = headgearCatalog.filter((s) => {
            if (achHeadFilter === 'all') return true;
            return ITEMS_DB[s.itemId]?.equipSlot === achHeadFilter;
          });

          return (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* Sub-tabs + Shortcut to Achievements Window (Single compact row on mobile) */}
              <div className="flex shrink-0 items-center justify-between gap-1.5 overflow-x-auto border-b border-[#c8a15a]/25 bg-[#15110d] px-2.5 py-1.5 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:px-5 sm:py-2.5">
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setAchShopTab('gacha');
                      setFeedback(null);
                    }}
                    className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                      achShopTab === 'gacha'
                        ? 'border-amber-300 bg-[#3a2810] text-[#fef08a]'
                        : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                    }`}
                  >
                    <Gift className="h-3.5 w-3.5 text-amber-300" />
                    <span className="sm:hidden">Caixas ({gachaCatalog.length})</span>
                    <span className="hidden sm:inline">Caixas & Álbum ({gachaCatalog.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      roAudio.playUiTab();
                      setAchShopTab('headgear');
                      setFeedback(null);
                    }}
                    className={`flex shrink-0 items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                      achShopTab === 'headgear'
                        ? 'border-purple-300 bg-[#2d183e] text-purple-100'
                        : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                    }`}
                  >
                    <Crown className="h-3.5 w-3.5 text-purple-300" />
                    Headgears ({ownedHeadgearCount}/{headgearCatalog.length})
                  </button>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <div className="hidden items-center gap-1.5 rounded border border-amber-400/65 bg-[#2a1e0d] px-2.5 py-1 text-xs font-extrabold text-[#fef08a] sm:flex">
                    <Award className="h-3.5 w-3.5 text-amber-300" />
                    <span className="font-mono-num">{apBalance.toLocaleString('pt-BR')} AP</span>
                  </div>
                  {onOpenAchievements && (
                    <button
                      type="button"
                      onClick={() => {
                        roAudio.playUiOpen();
                        onClose();
                        onOpenAchievements();
                      }}
                      className="flex shrink-0 items-center gap-1 rounded border border-[#f0c774]/55 bg-[#261d13] px-2 py-1 text-[11px] font-bold whitespace-nowrap text-[#fef08a] transition hover:border-[#fef08a] hover:bg-[#342718] cursor-pointer sm:px-2.5"
                    >
                      <Trophy className="h-3.5 w-3.5" />
                      <span className="sm:hidden">Conquistas</span>
                      <span className="hidden sm:inline">Ver Conquistas</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile-only slim feedback strip (since NPC dialogue banner is hidden on mobile) */}
              {feedback && (
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-emerald-500/30 bg-emerald-950/55 px-3 py-1 text-[11px] font-bold text-emerald-200 sm:hidden">
                  <span className="truncate">{feedback}</span>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Fechar aviso"
                    className="shrink-0 text-emerald-300/80 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* TAB 1: GACHA BOXES & OLD CARD ALBUM */}
              {achShopTab === 'gacha' && (
                <div className="min-h-0 flex-1 overflow-y-auto p-2.5 pb-6 sm:p-5">
                  <div className="mb-2 hidden rounded-md border border-amber-400/30 bg-[#20170f] px-3.5 py-2.5 text-xs text-[#d6c4a4] sm:mb-3 sm:block">
                    <strong className="text-[#fef08a]">Gacha & Coleção de Midgard:</strong> Troque seus
                    Pontos de Conquista por caixas clássicas de Ragnarok Online ou pelo raríssimo{' '}
                    <strong className="text-amber-300">Old Card Album</strong> para completar seu álbum
                    de cartas!
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:grid-cols-3">
                    {gachaCatalog.map((entry) => {
                      const item = ITEMS_DB[entry.itemId];
                      if (!item) return null;
                      const effectiveCost = adminMode ? 0 : entry.costAp;
                      const canAfford = adminMode || apBalance >= entry.costAp;
                      const ownedQty =
                        account.inventory.find((e) => e.itemId === entry.itemId)?.quantity ?? 0;
                      const isOca = entry.itemId === 616;
                      const isViolet = entry.itemId === 617;

                      const cardTheme = isOca
                        ? 'border-amber-300/75 bg-gradient-to-b from-[#33220d] via-[#21160c] to-[#150f0a] shadow-[0_0_24px_rgba(251,191,36,0.16)]'
                        : isViolet
                          ? 'border-purple-400/65 bg-gradient-to-b from-[#29153a] via-[#1c1126] to-[#130d18]'
                          : 'border-sky-400/55 bg-gradient-to-b from-[#12253d] via-[#121c2a] to-[#0f141d]';

                      const badgeTheme = isOca
                        ? 'border-amber-300/75 bg-amber-950/90 text-amber-200'
                        : isViolet
                          ? 'border-purple-300/70 bg-purple-950/85 text-purple-200'
                          : 'border-sky-300/70 bg-sky-950/85 text-sky-200';

                      const openBtnTheme = isOca
                        ? 'border-amber-200 bg-gradient-to-b from-amber-500 to-amber-700 text-[#160f06] shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                        : isViolet
                          ? 'border-purple-300 bg-gradient-to-b from-purple-600 to-purple-900 text-white'
                          : 'border-sky-300 bg-gradient-to-b from-sky-600 to-sky-900 text-white';

                      return (
                        <div
                          key={entry.itemId}
                          className={`flex flex-col justify-between gap-2.5 rounded-xl border-2 p-3 sm:gap-3 sm:p-4 ${cardTheme}`}
                        >
                          <div className="space-y-2 sm:space-y-2.5 sm:text-center">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider ${badgeTheme}`}
                              >
                                {entry.badge}
                              </span>
                              <span className="font-mono-num text-[10.5px] font-bold text-[#cbb89a]">
                                Mochila: {ownedQty}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 sm:block">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#f0c774]/45 bg-[#120d09]/90 shadow-inner sm:mx-auto sm:mb-2 sm:h-16 sm:w-16">
                                <img
                                  src={item.icon}
                                  alt={item.name}
                                  className="h-8 w-8 object-contain [image-rendering:pixelated] sm:h-11 sm:w-11"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="font-display text-sm font-extrabold text-[#fff4de]">
                                  {item.name}
                                </h3>
                                <p className="mt-0.5 text-[11px] leading-snug text-[#cbb89a] sm:mt-1 sm:leading-relaxed">
                                  {entry.highlight ?? item.description}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 border-t border-white/10 pt-2.5 sm:pt-3">
                            <div className="flex items-center justify-between gap-1.5 text-sm font-extrabold sm:justify-center">
                              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#b9a78a] sm:hidden">
                                Custo
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Award className="h-4 w-4 text-amber-300" />
                                <span
                                  className={`font-mono-num ${
                                    canAfford ? 'text-[#fef08a]' : 'text-red-300'
                                  }`}
                                >
                                  {adminMode ? 'Grátis (Admin)' : `${effectiveCost} AP`}
                                </span>
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-col sm:gap-2">
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => {
                                  const ok = onBuyAchievementShopItem(entry.itemId, entry.costAp, true);
                                  if (ok) {
                                    setFeedback(`Abriu ${item.name}!`);
                                  } else {
                                    setFeedback('Pontos de Conquista ou capacidade de peso insuficiente.');
                                  }
                                }}
                                className={`flex w-full items-center justify-center gap-1 rounded-md border px-2 py-2 text-[11px] font-extrabold transition hover:brightness-115 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer sm:gap-1.5 sm:text-xs ${openBtnTheme}`}
                              >
                                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">Abrir Agora</span>
                              </button>

                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => {
                                  const ok = onBuyAchievementShopItem(entry.itemId, entry.costAp, false);
                                  if (ok) {
                                    setFeedback(`Comprou 1x ${item.name} e guardou no inventário!`);
                                  } else {
                                    setFeedback('Pontos de Conquista ou capacidade de peso insuficiente.');
                                  }
                                }}
                                className="flex w-full items-center justify-center gap-1 rounded-md border border-[#c8a15a]/45 bg-[#1b140f] px-2 py-1.5 text-[11px] font-bold text-[#e5d8c3] transition hover:border-[#fef08a] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer sm:gap-1.5"
                              >
                                <ShoppingBag className="h-3 w-3 shrink-0" />
                                <span className="truncate">Na Mochila</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: COLLECTIBLE HEADGEARS */}
              {achShopTab === 'headgear' && (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div className="flex shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-[#c8a15a]/20 bg-[#18120d] px-2.5 py-1.5 sm:flex-wrap sm:overflow-visible sm:px-5 sm:py-2">
                    <div className="flex shrink-0 items-center gap-1">
                      {(
                        [
                          ['all', 'Todos'],
                          ['headTop', 'Topo'],
                          ['headMid', 'Meio'],
                          ['headLow', 'Baixo'],
                        ] as const
                      ).map(([slotId, label]) => (
                        <button
                          key={slotId}
                          type="button"
                          onClick={() => {
                            roAudio.playUiTab();
                            setAchHeadFilter(slotId);
                          }}
                          className={`shrink-0 whitespace-nowrap rounded border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer sm:px-2.5 ${
                            achHeadFilter === slotId
                              ? 'border-purple-300 bg-[#2d183e] text-purple-100'
                              : 'border-[#c8a15a]/25 bg-[#120e0a] text-[#b9a78a] hover:border-purple-300/60 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono-num shrink-0 whitespace-nowrap text-[10.5px] font-bold text-emerald-300">
                      Coleção: {ownedHeadgearCount}/{headgearCatalog.length}
                    </span>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto p-2.5 pb-6 sm:p-5">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5">
                      {visibleHeadgears.map((entry) => {
                        const item = ITEMS_DB[entry.itemId];
                        if (!item) return null;
                        const canAfford = adminMode || apBalance >= entry.costAp;
                        const owned = ownedItemIds.has(entry.itemId);
                        const reqLv = item.reqLevel ?? 1;
                        const levelMet = selectedChar.baseLevel >= reqLv;
                        const statParts: string[] = [];
                        if (item.def) statParts.push(`DEF ${item.def}`);
                        if (item.mdef) statParts.push(`MDEF ${item.mdef}`);
                        if (item.slots) statParts.push(`${item.slots} Slot`);
                        if (item.bonusStats) {
                          for (const [k, v] of Object.entries(item.bonusStats)) {
                            if (v) statParts.push(`${k.toUpperCase()} +${v}`);
                          }
                        }

                        return (
                          <div
                            key={entry.itemId}
                            className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 sm:gap-2.5 sm:p-3 ${
                              owned
                                ? 'border-emerald-500/40 bg-[#151e16]'
                                : 'border-[#c8a15a]/35 bg-[#1b140f]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 sm:gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#c8a15a]/45 bg-[#120e0a] sm:h-11 sm:w-11">
                                <img
                                  src={item.icon}
                                  alt={item.name}
                                  className="h-7 w-7 object-contain [image-rendering:pixelated] sm:h-8 sm:w-8"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-extrabold text-[#fff4de]">
                                    {item.name}
                                  </span>
                                  <span
                                    className={`font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                                      !levelMet
                                        ? 'border-red-500/70 bg-red-950/90 text-red-300'
                                        : 'border-[#c8a15a]/35 bg-[#221a12] text-[#d6c29f]'
                                    }`}
                                  >
                                    Nv Mín {reqLv}
                                  </span>
                                  {entry.badge && (
                                    <span className="rounded border border-purple-400/40 bg-purple-950/70 px-1.5 py-0.5 text-[9px] font-bold text-purple-200">
                                      {entry.badge}
                                    </span>
                                  )}
                                  {owned && (
                                    <span className="inline-flex items-center gap-0.5 rounded border border-emerald-400/50 bg-emerald-950/70 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                                      <Check className="h-2.5 w-2.5" />
                                      Na Coleção
                                    </span>
                                  )}
                                </div>
                                {statParts.length > 0 && (
                                  <div className="mt-0.5 font-mono-num text-[10px] font-bold text-sky-300 sm:mt-1">
                                    {statParts.join(' · ')}
                                  </div>
                                )}
                                <p className="mt-0.5 text-[10.5px] leading-snug text-[#b9a78a] sm:mt-1">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                              <span
                                className={`flex items-center gap-1 font-mono-num text-xs font-extrabold ${
                                  canAfford ? 'text-[#fef08a]' : 'text-red-300'
                                }`}
                              >
                                <Award className="h-3.5 w-3.5 text-amber-300" />
                                {adminMode ? 'Grátis (Admin)' : `${entry.costAp} AP`}
                              </span>
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => {
                                  const ok = onBuyAchievementShopItem(entry.itemId, entry.costAp, false);
                                  if (ok) {
                                    setFeedback(`Resgatou ${item.name} por ${adminMode ? 0 : entry.costAp} AP!`);
                                    setEquipTargetCharId(selectedChar.id);
                                    setEquipPromptItemId(entry.itemId);
                                  } else {
                                    setFeedback('Pontos de Conquista ou capacidade de peso insuficiente.');
                                  }
                                }}
                                className="flex items-center gap-1 rounded border border-amber-300/80 bg-gradient-to-b from-amber-600 to-amber-800 px-3 py-1 text-[11px] font-extrabold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                              >
                                <ShoppingBag className="h-3 w-3" />
                                Resgatar
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* ==================== TOOL / WEAPON / ARMOR DEALER INTERFACE ==================== */}
        {npc.id !== 'kafra' && npc.id !== 'refiner' && npc.id !== 'achievement_master' && (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Dealer Tabs + Character Comparison Target Switcher */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#c8a15a]/25 bg-[#15110d] px-3 py-2 sm:px-5 sm:py-2.5">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    roAudio.playUiTab();
                    setDealerTab('buy');
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold transition cursor-pointer sm:px-3.5 ${
                    dealerTab === 'buy'
                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                      : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-[#4ade80]" />
                  Comprar ({npc.shopItemIds?.length ?? 0})
                </button>
                <button
                  onClick={() => {
                    roAudio.playUiTab();
                    setDealerTab('sell');
                    setFeedback(null);
                  }}
                  className={`flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold transition cursor-pointer sm:px-3.5 ${
                    dealerTab === 'sell'
                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                      : 'border-[#c8a15a]/25 bg-[#1c1611] text-[#b4a185] hover:border-[#c8a15a]/60'
                  }`}
                >
                  <Coins className="h-3.5 w-3.5 text-[#fde68a]" />
                  Vender Itens ({account.inventory.length})
                </button>
              </div>

              {dealerTab === 'buy' && npc.id !== 'tool_dealer' && account.characters.length > 1 && (
                <div className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto text-[11px]">
                  <span className="shrink-0 whitespace-nowrap text-[#9e8c72]">Comparar com:</span>
                  {account.characters.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onSwitchChar(c.id)}
                      className={`shrink-0 whitespace-nowrap rounded border px-2 py-0.5 font-bold cursor-pointer ${
                        c.id === selectedChar.id
                          ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                          : 'border-[#c8a15a]/25 bg-[#1b1510] text-[#b4a185]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* BUY TAB */}
            {dealerTab === 'buy' && (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <div
                  className={`overflow-y-auto p-2.5 sm:p-5 ${
                    selectedShopItemId && ITEMS_DB[selectedShopItemId]
                      ? 'max-h-[26%] min-h-[70px] shrink-0 sm:max-h-none sm:min-h-0 sm:flex-1 sm:shrink'
                      : 'min-h-0 flex-1'
                  }`}
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(npc.shopItemIds ?? []).map((itemId) => {
                      const item = ITEMS_DB[itemId];
                      if (!item) return null;
                      const unitPrice = getBuyPrice(itemId);
                      const basePrice = item.buyPrice ?? item.sellPrice * 2;
                      const isSelected = selectedShopItemId === itemId;
                      const ownedQty =
                        account.inventory.find((e) => e.itemId === itemId)?.quantity ?? 0;
                      const isEquip = item.category === 'equip';
                      const equipCheck = isEquip ? canEquipItem(selectedChar, item.id) : { ok: true };
                      const reqLv = item.reqLevel ?? 1;
                      const levelMet = !isEquip || selectedChar.baseLevel >= reqLv;
                      const cannotUseForSelected = isEquip && !equipCheck.ok;

                      return (
                        <button
                          key={itemId}
                          onClick={() => {
                            setSelectedShopItemId(itemId);
                            setBuyQty(item.equipSlot === 'ammo' ? 100 : 1);
                            setFeedback(null);
                          }}
                          className={`flex items-center justify-between gap-2.5 rounded border p-2.5 text-left transition cursor-pointer ${
                            cannotUseForSelected
                              ? isSelected
                                ? 'border-red-400 bg-[#331618]'
                                : 'border-red-500/45 bg-[#201012] hover:border-red-400/75'
                              : isSelected
                                ? 'border-[#f5d999] bg-[#302418]'
                                : 'border-[#c8a15a]/25 bg-[#14100d] hover:border-[#c8a15a]/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded border ${
                                cannotUseForSelected
                                  ? 'border-red-500/45 bg-[#271214]'
                                  : 'border-[#c8a15a]/30 bg-[#1b1510]'
                              }`}
                            >
                              <img
                                src={item.icon}
                                alt={item.name}
                                className="h-6 w-6 [image-rendering:pixelated]"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`truncate text-xs font-extrabold ${
                                    cannotUseForSelected ? 'text-red-300' : 'text-[#fff4de]'
                                  }`}
                                >
                                  {item.name}
                                </span>
                                {isEquip && (
                                  <span
                                    className={`font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                                      !levelMet
                                        ? 'border-red-500/70 bg-red-950/90 text-red-300'
                                        : 'border-[#c8a15a]/35 bg-[#221a12] text-[#d6c29f]'
                                    }`}
                                  >
                                    Nv Mín {reqLv}
                                  </span>
                                )}
                                {ownedQty > 0 && (
                                  <span className="font-mono-num rounded bg-[#231b14] px-1 text-[9px] text-[#86efac]">
                                    Possui {ownedQty}
                                  </span>
                                )}
                              </div>
                              <div className="truncate text-[10px] text-[#a79579]">
                                {item.atk ? `ATK ${item.atk}` : ''}
                                {item.ammoElement && item.ammoElement !== 'neutral'
                                  ? ` • ${item.ammoElement.toUpperCase()}`
                                  : ''}
                                {item.def ? `${item.atk ? ' • ' : ''}DEF ${item.def}` : ''}
                                {item.mdef ? ` • MDEF ${item.mdef}` : ''}
                                {item.matkBonusPct ? ` • MATK +${item.matkBonusPct}%` : ''}
                                {item.healHpMin ? `HP +${item.healHpMin}~${item.healHpMax}` : ''}
                                {item.healSpMin ? `SP +${item.healSpMin}~${item.healSpMax}` : ''}
                                {item.aspdBonusPct
                                  ? `ASPD +${item.aspdBonusPct}% (${Math.round(
                                      (item.buffDurationSec ?? 1800) / 60
                                    )} min)`
                                  : ''}
                                {!item.atk &&
                                !item.def &&
                                !item.healHpMin &&
                                !item.healSpMin &&
                                !item.aspdBonusPct
                                  ? item.description
                                  : ''}{' '}
                                • W:{item.weight}
                              </div>
                              {item.allowedJobs && (
                                <div
                                  className={`truncate text-[9px] ${
                                    cannotUseForSelected && levelMet
                                      ? 'font-semibold text-red-400'
                                      : 'text-[#8f7e65]'
                                  }`}
                                >
                                  Classes: {item.allowedJobs.map((j) => JOB_META[j].name).join(', ')}
                                </div>
                              )}
                              {cannotUseForSelected && equipCheck.reason && (
                                <div className="truncate text-[9.5px] font-bold text-red-400">
                                  ✕ {selectedChar.name}: {equipCheck.reason}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-right font-mono-num">
                            {discountPct > 0 && unitPrice < basePrice && (
                              <div className="text-[9px] text-[#8d7c64] line-through">
                                {basePrice.toLocaleString()}z
                              </div>
                            )}
                            <div
                              className={`text-xs font-extrabold ${
                                cannotUseForSelected ? 'text-red-300' : 'text-[#fde68a]'
                              }`}
                            >
                              {unitPrice.toLocaleString()}z
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Shop Item Purchase & Comparison Footer */}
                {selectedShopItemId && ITEMS_DB[selectedShopItemId] && (() => {
                  const item = ITEMS_DB[selectedShopItemId];
                  const unitPrice = getBuyPrice(item.id);
                  const totalCost = unitPrice * buyQty;
                  const totalWeight = item.weight * buyQty;
                  const canAfford = account.zeny >= totalCost;
                  const fitsWeight = totalWeight <= weightInfo.remainingWeight;
                  const isEquip = item.category === 'equip';
                  const equipCheck = isEquip ? canEquipItem(selectedChar, item.id) : { ok: true };
                  const reqLv = item.reqLevel ?? 1;
                  const levelMet = !isEquip || selectedChar.baseLevel >= reqLv;

                  const SLOT_LABELS: Record<string, string> = {
                    weapon: 'Arma',
                    shield: 'Escudo',
                    armor: 'Armadura',
                    garment: 'Capa',
                    footgear: 'Calçado',
                    headTop: 'Chapéu (Topo)',
                    headMid: 'Chapéu (Meio)',
                    headLow: 'Chapéu (Baixo)',
                    acc1: 'Acessório',
                    acc2: 'Acessório',
                    ammo: 'Munição',
                  };
                  const WEAPON_TYPE_LABELS: Record<string, string> = {
                    dagger: 'Adaga',
                    sword: 'Espada',
                    mace: 'Maça',
                    bow: 'Arco',
                    rod: 'Cajado',
                    axe: 'Machado',
                    unarmed: 'Desarmado',
                  };
                  const ELEMENT_LABELS: Record<string, string> = {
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
                  const bonusEffects: string[] = [];
                  if (item.bonusStats) {
                    const statOrder: [keyof typeof item.bonusStats, string][] = [
                      ['str', 'STR'],
                      ['agi', 'AGI'],
                      ['vit', 'VIT'],
                      ['int', 'INT'],
                      ['dex', 'DEX'],
                      ['luk', 'LUK'],
                    ];
                    for (const [k, label] of statOrder) {
                      const val = item.bonusStats[k];
                      if (val) bonusEffects.push(`${label} ${val > 0 ? `+${val}` : val}`);
                    }
                  }
                  if (item.matkBonusPct) bonusEffects.push(`MATK +${item.matkBonusPct}%`);
                  if (item.bonusHp) bonusEffects.push(`HP Máx ${item.bonusHp > 0 ? `+${item.bonusHp}` : item.bonusHp}`);
                  if (item.bonusSp) bonusEffects.push(`SP Máx ${item.bonusSp > 0 ? `+${item.bonusSp}` : item.bonusSp}`);
                  if (item.bonusFlee) bonusEffects.push(`Esquiva ${item.bonusFlee > 0 ? `+${item.bonusFlee}` : item.bonusFlee}`);
                  if (item.aspdBonusPct) bonusEffects.push(`ASPD +${item.aspdBonusPct}%`);
                  if (item.ammoElement && item.ammoElement !== 'neutral') {
                    bonusEffects.push(`Propriedade: ${ELEMENT_LABELS[item.ammoElement] ?? item.ammoElement}`);
                  }

                  return (
                    <div className="flex min-h-0 flex-1 flex-col border-t-2 border-[#c8a15a]/50 bg-[#130f0c] sm:max-h-[60%] sm:flex-none">
                      {/* Scrollable Comparison & Description Body */}
                      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-2.5 sm:px-5 sm:py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#c8a15a]/40 bg-[#1c1610]">
                              <img
                                src={item.icon}
                                alt={item.name}
                                className="h-6 w-6 [image-rendering:pixelated]"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#fff4de]">
                                <span>{item.name}</span>
                                {isEquip && (
                                  <span
                                    className={`font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] font-bold ${
                                      !levelMet
                                        ? 'border-red-500/70 bg-red-950/90 text-red-300'
                                        : 'border-[#c8a15a]/35 bg-[#221a12] text-[#d6c29f]'
                                    }`}
                                  >
                                    Nv Mín {reqLv}
                                  </span>
                                )}
                                <span className="text-[#8f7e65]">—</span>
                                <span className="font-mono-num text-[#fde68a]">
                                  {totalCost.toLocaleString()} Zeny
                                </span>
                                <span className="font-mono-num text-[10px] text-[#cbb89a]">
                                  (Peso: +{formatWeight(totalWeight)})
                                </span>
                              </div>
                              {item.description && (
                                <div className="mt-0.5 text-[11px] leading-snug text-[#cbb89a]">
                                  {item.description}
                                </div>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedShopItemId(null)}
                            title="Fechar comparativo do item"
                            className="shrink-0 rounded border border-[#c8a15a]/35 bg-[#1f1812] p-1 text-[#cbb89a] hover:border-[#f0c774] hover:text-white cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Full Database Details Box for Equipment */}
                        {isEquip && (
                          <div className="rounded border border-[#c8a15a]/30 bg-[#18130e] p-2.5 text-[11px]">
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                              <div>
                                <span className="text-[#8f7e65]">Tipo: </span>
                                <span className="font-semibold text-[#f3e3c2]">
                                  {item.equipSlot ? SLOT_LABELS[item.equipSlot] ?? item.equipSlot : 'Equipamento'}
                                  {item.weaponType
                                    ? ` (${WEAPON_TYPE_LABELS[item.weaponType] ?? item.weaponType}${item.twoHanded ? ' • 2 Mãos' : ''})`
                                    : ''}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#8f7e65]">Nível Necessário: </span>
                                <span
                                  className={`font-mono-num font-bold ${
                                    levelMet ? 'text-emerald-300' : 'text-red-400'
                                  }`}
                                >
                                  Base Lv {reqLv}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#8f7e65]">Peso: </span>
                                <span className="font-mono-num font-semibold text-[#f3e3c2]">
                                  {formatWeight(item.weight)}
                                </span>
                              </div>
                              {item.atk !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Ataque (ATK): </span>
                                  <span className="font-mono-num font-bold text-[#fde68a]">
                                    {item.atk}
                                  </span>
                                </div>
                              )}
                              {item.weaponLevel !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Nível da Arma: </span>
                                  <span className="font-mono-num font-bold text-amber-300">
                                    Nv. {item.weaponLevel}
                                  </span>
                                </div>
                              )}
                              {item.def !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Defesa (DEF): </span>
                                  <span className="font-mono-num font-bold text-sky-300">
                                    {item.def}
                                  </span>
                                </div>
                              )}
                              {item.mdef !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Def. Mágica (MDEF): </span>
                                  <span className="font-mono-num font-bold text-indigo-300">
                                    {item.mdef}
                                  </span>
                                </div>
                              )}
                              {item.slots !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Slots de Carta: </span>
                                  <span className="font-mono-num font-bold text-[#e6d5b8]">
                                    [{item.slots}]
                                  </span>
                                </div>
                              )}
                              {item.sellPrice !== undefined && (
                                <div>
                                  <span className="text-[#8f7e65]">Venda NPC: </span>
                                  <span className="font-mono-num font-semibold text-[#cbb89a]">
                                    {item.sellPrice.toLocaleString()}z
                                  </span>
                                </div>
                              )}
                            </div>

                            {bonusEffects.length > 0 && (
                              <div className="mt-2 border-t border-[#c8a15a]/20 pt-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#f0c774]">
                                  Efeitos / Bônus:{' '}
                                </span>
                                <span className="font-semibold text-emerald-300">
                                  {bonusEffects.join(' • ')}
                                </span>
                              </div>
                            )}

                            {item.allowedJobs && item.allowedJobs.length > 0 && (
                              <div className="mt-1.5 border-t border-[#c8a15a]/20 pt-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8f7e65]">
                                  Classes Permitidas:{' '}
                                </span>
                                <span
                                  className={
                                    !equipCheck.ok && levelMet
                                      ? 'font-semibold text-red-400'
                                      : 'text-[#dfd0b4]'
                                  }
                                >
                                  {item.allowedJobs.map((j) => JOB_META[j].name).join(', ')}
                                </span>
                              </div>
                            )}

                            {!equipCheck.ok && equipCheck.reason && (
                              <div className="mt-1.5 rounded border border-red-500/45 bg-red-950/55 px-2 py-1 text-[10.5px] font-bold text-red-300">
                                ⚠ {selectedChar.name} ainda não pode equipar: {equipCheck.reason}
                              </div>
                            )}
                          </div>
                        )}

                        {isEquip && (
                          <EquipmentComparisonCard
                            character={selectedChar}
                            candidateItemId={item.id}
                          />
                        )}
                      </div>

                      {/* Always-Visible Pinned Buy Action Bar */}
                      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#c8a15a]/25 bg-[#1a140f] px-3 py-2 sm:justify-end sm:px-5 sm:py-2.5">
                        {(item.category === 'usable' || item.equipSlot === 'ammo') && (
                          <div className="flex items-center gap-1">
                            {(item.equipSlot === 'ammo' ? [50, 100, 300, 500] : [1, 5, 10]).map(
                              (q) => (
                                <button
                                  key={q}
                                  onClick={() => setBuyQty(q)}
                                  className={`rounded border px-2 py-1 font-mono-num text-[11px] font-bold cursor-pointer ${
                                    buyQty === q
                                      ? 'border-[#f5d999] bg-[#36281a] text-[#fff4de]'
                                      : 'border-[#c8a15a]/30 bg-[#1b1510] text-[#b4a185]'
                                  }`}
                                >
                                  x{q}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        <button
                          disabled={!canAfford || !fitsWeight}
                          onClick={() => {
                            onBuyItem(item.id, buyQty, unitPrice);
                            setFeedback(
                              `Comprou ${buyQty}x ${item.name} por ${totalCost.toLocaleString()} Zeny!`
                            );
                            if (item.category === 'equip') {
                              const defaultChar =
                                canEquipItem(selectedChar, item.id).ok
                                  ? selectedChar
                                  : account.characters.find((c) => canEquipItem(c, item.id).ok) ??
                                    selectedChar;
                              setEquipTargetCharId(defaultChar.id);
                              setEquipPromptItemId(item.id);
                            }
                          }}
                          className="ml-auto rounded border-2 border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-4 py-2 text-xs font-extrabold text-[#fff8e7] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          {!canAfford
                            ? 'Zeny Insuficiente'
                            : !fitsWeight
                              ? 'Peso Insuficiente'
                              : `Comprar ${buyQty}x (${totalCost.toLocaleString()}z)`}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* SELL TAB */}
            {dealerTab === 'sell' && (
              <div className="flex-1 overflow-y-auto p-5">
                {account.inventory.length === 0 ? (
                  <div className="flex h-44 flex-col items-center justify-center rounded border border-dashed border-[#c8a15a]/25 bg-[#130f0c] text-center">
                    <Coins className="h-7 w-7 text-[#6b5c47]" />
                    <p className="mt-2 text-xs text-[#a59377]">
                      Você não tem itens no inventário para vender.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Quick Sell All Etc Loot (excludes Refine Ores to keep them safe!) */}
                    {account.inventory.some(
                      (e) =>
                        ITEMS_DB[e.itemId]?.category === 'etc' && !isRefineMaterial(e.itemId)
                    ) && (
                      <div className="flex items-center justify-between rounded border border-amber-500/35 bg-[#231a10] px-3.5 py-2 text-xs">
                        <span className="text-[#e6d5b8]">
                          Vender todos os itens <strong className="text-[#fde68a]">Etc (Loot)</strong>{' '}
                          de uma vez?{' '}
                          <span className="text-[10px] text-[#9b896e]">(Minérios de refino protegidos)</span>
                        </span>
                        <button
                          onClick={() => {
                            roAudio.playUiOpen();
                            setConfirmSellAllEtcOpen(true);
                          }}
                          className="rounded border border-amber-400/70 bg-amber-800/80 px-3 py-1 text-[11px] font-extrabold text-amber-50 hover:bg-amber-700 cursor-pointer"
                        >
                          Vender Todos Etc
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {account.inventory.map((entry) => {
                        const item = ITEMS_DB[entry.itemId];
                        if (!item || entry.quantity <= 0) return null;
                        const ref = entry.refine ?? 0;
                        const cards = entry.cards;
                        const unitSell = getSellPrice(item.id);
                        return (
                          <div
                            key={getItemStackKey(entry.itemId, ref, cards)}
                            className="flex items-center justify-between gap-2 rounded border border-[#c8a15a]/25 bg-[#14100d] px-3 py-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={item.icon}
                                alt={item.name}
                                className="h-6 w-6 shrink-0 [image-rendering:pixelated]"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#fff4de]">
                                  <span className="truncate">
                                    {formatItemWithRefine(item.name, ref, cards)}{' '}
                                    <span className="font-mono-num text-[#f0c774]">
                                      x{entry.quantity}
                                    </span>
                                  </span>
                                  {item.category === 'equip' && (
                                    <span className="font-mono-num shrink-0 rounded border border-[#c8a15a]/35 bg-[#221a12] px-1.5 py-0.5 text-[9px] font-bold text-[#d6c29f]">
                                      Nv Mín {item.reqLevel ?? 1}
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono-num text-[10px] text-[#9b896e]">
                                  {overchargePct > 0 && unitSell > item.sellPrice ? (
                                    <>
                                      <span className="line-through opacity-60">
                                        {item.sellPrice.toLocaleString()}z
                                      </span>{' '}
                                      <span className="font-bold text-emerald-300">
                                        {unitSell.toLocaleString()}z
                                      </span>{' '}
                                      cada
                                    </>
                                  ) : (
                                    <>{unitSell.toLocaleString()}z cada</>
                                  )}{' '}
                                  • W:{formatWeight(item.weight * entry.quantity)}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                onClick={() => requestSell(item.id, 1, ref, cards)}
                                className="rounded border border-amber-500/50 bg-[#2b2013] px-2 py-1 text-[10px] font-bold text-[#fde68a] hover:bg-[#3d2d1a] cursor-pointer"
                              >
                                Vender 1
                              </button>
                              {entry.quantity > 1 && (
                                <button
                                  onClick={() => requestSell(item.id, entry.quantity, ref, cards)}
                                  className="rounded border border-amber-500/60 bg-amber-900/75 px-2 py-1 text-[10px] font-bold text-amber-100 hover:bg-amber-800 cursor-pointer"
                                >
                                  Tudo ({(unitSell * entry.quantity).toLocaleString()}z)
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================== POST-PURCHASE EQUIP PROMPT MODAL ==================== */}
      {equipPromptItemId && ITEMS_DB[equipPromptItemId] && (() => {
        const boughtItem = ITEMS_DB[equipPromptItemId];
        const targetChar =
          account.characters.find((c) => c.id === equipTargetCharId) ?? selectedChar;
        const equipCheck = canEquipItem(targetChar, boughtItem.id);

        return (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setEquipPromptItemId(null);
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border-2 border-[#f0c774] bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.9)]"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#c8a15a]/45 bg-gradient-to-r from-[#2e2318] via-[#403020] to-[#2e2318] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#fef08a]" />
                  <h3 className="font-display text-xs font-bold tracking-widest text-[#f8ead0]">
                    EQUIPAR ITEM COMPRADO?
                  </h3>
                </div>
                <button
                  onClick={() => setEquipPromptItemId(null)}
                  className="rounded border border-[#c8a15a]/40 bg-[#241b13] p-1 text-[#e2cfa9] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:p-4">
                {/* Purchased Item Header */}
                <div className="flex items-center gap-3 rounded border border-[#c8a15a]/35 bg-[#130f0c] p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#f0c774]/45 bg-[#1f1812]">
                    <img
                      src={boughtItem.icon}
                      alt={boughtItem.name}
                      className="h-7 w-7 [image-rendering:pixelated]"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#fff5e2]">
                      <span>
                        Deseja equipar <span className="text-[#fef08a]">{boughtItem.name}</span> agora?
                      </span>
                      {boughtItem.category === 'equip' && (
                        <span
                          className={`font-mono-num shrink-0 rounded border px-1.5 py-0.5 text-[9.5px] font-bold ${
                            targetChar.baseLevel < (boughtItem.reqLevel ?? 1)
                              ? 'border-red-500/70 bg-red-950/90 text-red-300'
                              : 'border-[#c8a15a]/35 bg-[#221a12] text-[#d6c29f]'
                          }`}
                        >
                          Nv Mín {boughtItem.reqLevel ?? 1}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#b9a78a]">{boughtItem.description}</div>
                  </div>
                </div>

                {/* Character Selector */}
                <div>
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#d6be93]">
                    Selecione o Personagem
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {account.characters.map((c) => {
                      const check = canEquipItem(c, boughtItem.id);
                      const d = computeRpgDerivedStats(c);
                      const isChosen = c.id === targetChar.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setEquipTargetCharId(c.id)}
                          className={`flex items-center gap-2.5 rounded border p-2 text-left transition cursor-pointer ${
                            isChosen
                              ? 'border-[#fef08a] bg-[#2f2416] shadow-[0_0_12px_rgba(254,240,138,0.2)]'
                              : check.ok
                                ? 'border-[#c8a15a]/30 bg-[#14100d] hover:border-[#f0c774]/70'
                                : 'border-[#c8a15a]/20 bg-[#120e0b] opacity-65 hover:opacity-85'
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/40 bg-[#120e0b]">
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
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-extrabold text-[#fff4de]">
                              {c.name}
                            </div>
                            <div className="text-[10px] text-[#cbb89a]">
                              {JOB_META[c.job].name} • Lv {c.baseLevel}
                            </div>
                            <div
                              className={`truncate text-[9px] font-bold ${
                                check.ok ? 'text-emerald-300' : 'text-red-300'
                              }`}
                            >
                              {check.ok ? 'Pode equipar ✓' : check.reason}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Attribute Comparison for the Selected Character */}
                <EquipmentComparisonCard
                  character={targetChar}
                  candidateItemId={boughtItem.id}
                />

                {/* Confirm / Keep in Inventory Actions */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setEquipPromptItemId(null)}
                    className="rounded-md border border-[#c8a15a]/45 bg-[#231b14] py-2.5 text-xs font-bold text-[#d5c3a4] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                  >
                    Deixar no Inventário
                  </button>
                  <button
                    type="button"
                    disabled={!equipCheck.ok}
                    onClick={() => {
                      onEquipItem(targetChar.id, boughtItem.id);
                      onSwitchChar(targetChar.id);
                      setFeedback(`Equipou ${boughtItem.name} em ${targetChar.name}!`);
                      setEquipPromptItemId(null);
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-md border-2 border-emerald-300 bg-gradient-to-b from-emerald-600 to-emerald-800 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    {equipCheck.ok
                      ? `Equipar em ${targetChar.name}`
                      : equipCheck.reason ?? 'Não pode equipar'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      <SellConfirmModal
        pending={pendingSell}
        characters={account.characters}
        overchargePct={overchargePct}
        onCancel={() => setPendingSell(null)}
        onConfirm={(itemId, qty, refine, cards) => {
          executeSell(itemId, qty, refine, cards);
          setPendingSell(null);
        }}
      />

      {/* ==================== CONFIRM SELL ALL ETC LOOT MODAL ==================== */}
      {confirmSellAllEtcOpen && (() => {
        const etcEntries = account.inventory
          .map((entry) => {
            const def = ITEMS_DB[entry.itemId];
            if (!def || def.category !== 'etc' || isRefineMaterial(entry.itemId) || entry.quantity <= 0)
              return null;
            const unitPrice = getSellPrice(def.id);
            return {
              entry,
              def,
              unitPrice,
              subtotal: unitPrice * entry.quantity,
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));

        const totalQty = etcEntries.reduce((acc, x) => acc + x.entry.quantity, 0);
        const totalZenyEarned = etcEntries.reduce((acc, x) => acc + x.subtotal, 0);

        return (
          <div
            onClick={() => setConfirmSellAllEtcOpen(false)}
            className="fixed inset-0 z-[72] flex items-center justify-center bg-black/80 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[84vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border-2 border-amber-400/85 bg-[#1a1511] shadow-[0_24px_64px_rgba(0,0,0,0.92)]"
            >
              <div className="flex items-center justify-between border-b border-amber-400/40 bg-gradient-to-r from-[#2e2010] via-[#402c14] to-[#2e2010] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-[#fde047]" />
                  <h3 className="font-display text-xs font-bold tracking-widest text-[#fef08a]">
                    CONFIRMAR VENDA — TODOS OS ITENS ETC
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmSellAllEtcOpen(false)}
                  className="rounded border border-amber-400/40 bg-[#241b13] p-1 text-[#cbb89a] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
                <p className="text-xs text-[#e6d5b8]">
                  Revise os <strong className="text-[#fef08a]">{etcEntries.length}</strong> tipos de
                  itens Etc (<strong className="font-mono-num text-white">{totalQty}</strong>{' '}
                  unidades no total) que serão vendidos.{' '}
                  <span className="text-[#9b896e]">Minérios de refino não serão vendidos.</span>
                </p>

                {/* Scrollable Itemized Breakdown */}
                <div className="flex-1 space-y-1.5 overflow-y-auto rounded border border-[#c8a15a]/25 bg-[#120e0b] p-2.5">
                  {etcEntries.map(({ entry, def, unitPrice, subtotal }) => (
                    <div
                      key={getItemStackKey(entry.itemId, entry.refine, entry.cards)}
                      className="flex items-center justify-between gap-2 rounded border border-[#c8a15a]/15 bg-[#19140f] px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={def.icon}
                          alt={def.name}
                          className="h-5 w-5 shrink-0 [image-rendering:pixelated]"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#fff4de]">
                            {def.name}{' '}
                            <span className="font-mono-num text-[#f0c774]">x{entry.quantity}</span>
                          </div>
                          <div className="font-mono-num text-[9.5px] text-[#9b896e]">
                            {unitPrice.toLocaleString()}z cada
                            {overchargePct > 0 && unitPrice > def.sellPrice && (
                              <span className="ml-1 font-bold text-emerald-300">
                                (+{overchargePct}% Overcharge)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono-num shrink-0 text-xs font-extrabold text-[#fde68a]">
                        +{subtotal.toLocaleString()}z
                      </span>
                    </div>
                  ))}
                </div>

                {/* Grand Total Zeny Summary */}
                <div className="flex items-center justify-between rounded-md border border-amber-400/50 bg-gradient-to-r from-[#281d0e] to-[#1e160b] px-4 py-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#d6be93]">
                      Total a Receber
                    </div>
                    {overchargePct > 0 && (
                      <div className="text-[10px] font-bold text-emerald-300">
                        Inclui Overcharge +{overchargePct}%
                      </div>
                    )}
                  </div>
                  <div className="font-mono-num flex items-center gap-1.5 text-lg font-black text-[#fef08a]">
                    <Coins className="h-4 w-4 text-amber-300" />
                    +{totalZenyEarned.toLocaleString()} z
                  </div>
                </div>

                {/* Cancel / Confirm Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmSellAllEtcOpen(false)}
                    className="rounded-md border border-[#c8a15a]/45 bg-[#231b14] py-2.5 text-xs font-bold text-[#d5c3a4] transition hover:border-[#f0c774] hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={etcEntries.length === 0}
                    onClick={() => {
                      for (const { entry } of etcEntries) {
                        onSellItem(
                          entry.itemId,
                          entry.quantity,
                          entry.refine,
                          entry.cards,
                          overchargePct
                        );
                      }
                      setConfirmSellAllEtcOpen(false);
                      setFeedback(
                        `Todos os itens Etc (${totalQty} un.) vendidos por +${totalZenyEarned.toLocaleString()} Zeny${
                          overchargePct > 0 ? ` (Overcharge +${overchargePct}%)` : ''
                        }!`
                      );
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-md border-2 border-amber-300 bg-gradient-to-b from-amber-600 to-amber-800 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 disabled:opacity-40 cursor-pointer"
                  >
                    <Coins className="h-3.5 w-3.5" />
                    Confirmar (+{totalZenyEarned.toLocaleString()}z)
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
