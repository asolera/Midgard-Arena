import { getArenaBossesByCategory } from './arena';
import {
  ITEMS_DB,
  MAPS_DB,
  MONSTERS_DB,
  getBaseFirstJob,
  getBaseSecondJob,
  getJobTier,
  isEliteOrMvpMonster,
  isTranscendentJob,
} from './database';
import { AccountState, RpgJobClass } from './types';

export type AchievementCategory = 'maps' | 'bestiary' | 'classes' | 'collection' | 'arena';
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'legendary';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  tier: AchievementTier;
  title: string;
  description: string;
  points: number;
  target: number;
  unitLabel?: string;
  evaluate: (ctx: AchievementEvalContext) => number;
}

export interface EvaluatedAchievement {
  def: AchievementDef;
  current: number;
  target: number;
  pct: number;
  unlocked: boolean;
  claimed: boolean;
  claimable: boolean;
}

export interface AchievementShopItem {
  itemId: number;
  costAp: number;
  section: 'gacha' | 'headgear';
  badge?: string;
  highlight?: string;
}

export interface AchievementEvalContext {
  account: AccountState;
  unlockedMapsCount: number;
  unlockedTownsCount: number;
  totalDifficultiesCompleted: number;
  insaneMapsCompleted: number;
  infernoAnyCompleted: number;
  inferno2Completed: number;
  totalMonstersDefeated: number;
  uniqueMonstersDefeated: number;
  totalElitesDefeated: number;
  totalMvpsDefeated: number;
  uniqueMvpsDefeated: number;
  defeatedMobCounts: Map<number, number>;
  playedJobsSet: Set<RpgJobClass>;
  playedFirstLineages: Set<string>;
  playedSecondJobs: Set<string>;
  hasFirstJob: boolean;
  hasSecondJob: boolean;
  reachedNormal99: boolean;
  reachedTrans99: boolean;
  totalRebirths: number;
  unlockedPartySlots: number;
  bestZeny: number;
  uniqueCardsCollected: number;
  maxRefineAchieved: number;
  uniqueHeadgearsOwned: number;
  boxesOpened: number;
  arenaClearedTiersCount: number;
  arenaHighestTier: number;
  arenaTotalWins: number;
  arenaUniqueMinibossesDefeated: number;
  arenaUniqueMvpsDefeated: number;
  arenaMinibossWins: number;
  arenaMvpWins: number;
  arenaBossTotalWins: number;
}

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  maps: 'Mapas & Desafios',
  bestiary: 'Bestiário & MVPs',
  classes: 'Classes & Nível',
  collection: 'Riqueza & Coleção',
  arena: 'Arena',
};

export const ACHIEVEMENT_TIER_META: Record<
  AchievementTier,
  { label: string; badgeClass: string; barClass: string; borderClass: string }
> = {
  bronze: {
    label: 'Bronze',
    badgeClass: 'border-amber-700/70 bg-[#2d1a0f] text-amber-300',
    barClass: 'bg-gradient-to-r from-amber-700 to-amber-500',
    borderClass: 'border-amber-700/45',
  },
  silver: {
    label: 'Prata',
    badgeClass: 'border-slate-300/60 bg-[#1e2530] text-slate-200',
    barClass: 'bg-gradient-to-r from-slate-400 to-sky-300',
    borderClass: 'border-slate-400/45',
  },
  gold: {
    label: 'Ouro',
    badgeClass: 'border-yellow-300/80 bg-[#36280d] text-yellow-200',
    barClass: 'bg-gradient-to-r from-yellow-500 to-amber-300',
    borderClass: 'border-yellow-400/55',
  },
  legendary: {
    label: 'Lendário',
    badgeClass: 'border-fuchsia-300/80 bg-[#32123f] text-fuchsia-200',
    barClass: 'bg-gradient-to-r from-fuchsia-500 via-purple-400 to-amber-300',
    borderClass: 'border-fuchsia-400/60',
  },
};

export function buildAchievementContext(account: AccountState): AchievementEvalContext {
  const unlockedMapsCount = account.unlockedMaps.filter((id) => Boolean(MAPS_DB[id])).length;
  const unlockedTownsCount = account.unlockedMaps.filter((id) => Boolean(MAPS_DB[id]?.isTown)).length;

  let totalDifficultiesCompleted = 0;
  let insaneMapsCompleted = 0;
  let infernoAnyCompleted = 0;
  let inferno2Completed = 0;
  for (const [mapId, diffs] of Object.entries(account.mapCompletedDifficulties ?? {})) {
    if (!MAPS_DB[mapId] || MAPS_DB[mapId].isTown) continue;
    const uniq = new Set(diffs ?? []);
    totalDifficultiesCompleted += uniq.size;
    if (uniq.has('insane')) insaneMapsCompleted += 1;
    if (uniq.has('inferno1') || uniq.has('inferno2')) infernoAnyCompleted += 1;
    if (uniq.has('inferno2')) inferno2Completed += 1;
  }

  let totalMonstersDefeated = 0;
  let uniqueMonstersDefeated = 0;
  let totalElitesDefeated = 0;
  let totalMvpsDefeated = 0;
  let uniqueMvpsDefeated = 0;
  const defeatedMobCounts = new Map<number, number>();

  for (const entry of Object.values(account.bestiary ?? {})) {
    if (!entry || entry.defeatedCount <= 0) continue;
    const mob = MONSTERS_DB[entry.mobId];
    if (!mob) continue;
    totalMonstersDefeated += entry.defeatedCount;
    uniqueMonstersDefeated += 1;
    defeatedMobCounts.set(entry.mobId, entry.defeatedCount);

    const isMvp = mob.behavior.includes('MVP Boss');
    const isElite = !isMvp && isEliteOrMvpMonster(mob);
    if (isMvp) {
      totalMvpsDefeated += entry.defeatedCount;
      uniqueMvpsDefeated += 1;
    } else if (isElite) {
      totalElitesDefeated += entry.defeatedCount;
    }
  }

  const playedJobsSet = new Set<RpgJobClass>(account.playedJobs ?? []);
  let inferredRebirths = 0;
  let reachedNormal99 = Boolean(account.reachedNormal99);
  let reachedTrans99 = Boolean(account.reachedTrans99);
  let maxRefineAchieved = account.maxRefineAchieved ?? 0;

  const discoveredCardsSet = new Set<number>(account.discoveredCardIds ?? []);
  const ownedHeadgearsSet = new Set<number>();

  const trackEquipItem = (itemId: number | undefined, refine?: number, cards?: number[]) => {
    if (!itemId) return;
    const def = ITEMS_DB[itemId];
    if (!def) return;
    if (def.category === 'card') discoveredCardsSet.add(itemId);
    if (def.equipSlot === 'headTop' || def.equipSlot === 'headMid' || def.equipSlot === 'headLow') {
      ownedHeadgearsSet.add(itemId);
    }
    if (typeof refine === 'number' && refine > maxRefineAchieved) {
      maxRefineAchieved = refine;
    }
    for (const cid of cards ?? []) {
      if (ITEMS_DB[cid]?.category === 'card') discoveredCardsSet.add(cid);
    }
  };

  for (const c of account.characters) {
    playedJobsSet.add(c.job);
    if (c.rebirthFromJob) {
      playedJobsSet.add(c.rebirthFromJob);
      const rfFirst = getBaseFirstJob(c.rebirthFromJob);
      if (rfFirst !== 'novice') playedJobsSet.add(rfFirst);
    }
    const baseFirst = getBaseFirstJob(c.job);
    if (baseFirst !== 'novice') playedJobsSet.add(baseFirst);

    const isTrans = isTranscendentJob(c.job);
    if (isTrans) {
      inferredRebirths += 1;
      reachedNormal99 = true;
      if (c.baseLevel >= 99) reachedTrans99 = true;
    } else if (c.baseLevel >= 99) {
      reachedNormal99 = true;
    }

    for (const [slotKey, eqId] of Object.entries(c.equipment ?? {})) {
      const refVal = c.equippedRefines?.[slotKey as keyof typeof c.equipment];
      const eqCards = c.equippedCards?.[slotKey as keyof typeof c.equipment];
      trackEquipItem(eqId, refVal, eqCards);
    }
  }

  for (const entry of [...(account.inventory ?? []), ...(account.storage ?? [])]) {
    if (!entry || entry.quantity <= 0) continue;
    trackEquipItem(entry.itemId, entry.refine, entry.cards);
  }
  for (const bEntry of Object.values(account.bestiary ?? {})) {
    for (const dropId of bEntry?.discoveredDrops ?? []) {
      if (ITEMS_DB[dropId]?.category === 'card') discoveredCardsSet.add(dropId);
    }
  }

  const playedFirstLineages = new Set<string>();
  const playedSecondJobs = new Set<string>();
  let hasFirstJob = false;
  let hasSecondJob = false;

  for (const j of playedJobsSet) {
    const tier = getJobTier(j);
    const first = getBaseFirstJob(j);
    if (first !== 'novice') {
      playedFirstLineages.add(first);
      hasFirstJob = true;
    }
    if (tier === 'second') {
      hasSecondJob = true;
      const baseSec = getBaseSecondJob(j);
      if (baseSec) playedSecondJobs.add(baseSec);
    }
  }

  const totalRebirths = Math.max(account.totalRebirths ?? 0, inferredRebirths);
  const bestZeny = Math.max(
    account.zeny ?? 0,
    account.maxZenyHeld ?? 0,
    account.totalZenyEarned ?? 0
  );

  const defeatedArenaBossSet = new Set(account.arenaDefeatedBossIds ?? []);
  const arenaMinibossCatalog = getArenaBossesByCategory('miniboss');
  const arenaMvpCatalog = getArenaBossesByCategory('mvp');
  const arenaUniqueMinibossesDefeated = arenaMinibossCatalog.filter((b) =>
    defeatedArenaBossSet.has(b.mobId)
  ).length;
  const arenaUniqueMvpsDefeated = arenaMvpCatalog.filter((b) =>
    defeatedArenaBossSet.has(b.mobId)
  ).length;
  const arenaMinibossWins = Math.max(
    account.arenaMinibossWins ?? 0,
    arenaUniqueMinibossesDefeated
  );
  const arenaMvpWins = Math.max(account.arenaMvpWins ?? 0, arenaUniqueMvpsDefeated);
  const arenaBossTotalWins = arenaMinibossWins + arenaMvpWins;

  return {
    account,
    unlockedMapsCount,
    unlockedTownsCount,
    totalDifficultiesCompleted,
    insaneMapsCompleted,
    infernoAnyCompleted,
    inferno2Completed,
    totalMonstersDefeated,
    uniqueMonstersDefeated,
    totalElitesDefeated,
    totalMvpsDefeated,
    uniqueMvpsDefeated,
    defeatedMobCounts,
    playedJobsSet,
    playedFirstLineages,
    playedSecondJobs,
    hasFirstJob,
    hasSecondJob,
    reachedNormal99,
    reachedTrans99,
    totalRebirths,
    unlockedPartySlots: account.unlockedPartySlots ?? 1,
    bestZeny,
    uniqueCardsCollected: discoveredCardsSet.size,
    maxRefineAchieved,
    uniqueHeadgearsOwned: ownedHeadgearsSet.size,
    boxesOpened: account.boxesOpened ?? 0,
    arenaClearedTiersCount: (account.arenaClearedTiers ?? []).length,
    arenaHighestTier:
      (account.arenaClearedTiers ?? []).length > 0
        ? Math.max(...(account.arenaClearedTiers ?? []))
        : 0,
    arenaTotalWins: Math.max(
      account.arenaTotalWins ?? 0,
      (account.arenaClearedTiers ?? []).length
    ),
    arenaUniqueMinibossesDefeated,
    arenaUniqueMvpsDefeated,
    arenaMinibossWins,
    arenaMvpWins,
    arenaBossTotalWins,
  };
}

const TOTAL_ARENA_MINIBOSSES = Math.max(1, getArenaBossesByCategory('miniboss').length);
const TOTAL_ARENA_MVPS = Math.max(1, getArenaBossesByCategory('mvp').length);

export const ACHIEVEMENTS_DB: AchievementDef[] = [
  // ==================== MAPAS & DESAFIOS ====================
  {
    id: 'maps_unlock_5',
    category: 'maps',
    tier: 'bronze',
    title: 'Primeiros Passos em Midgard',
    description: 'Desbloqueie 5 mapas no mapa-múndi de Rune-Midgard.',
    points: 20,
    target: 5,
    unitLabel: 'mapas',
    evaluate: (c) => c.unlockedMapsCount,
  },
  {
    id: 'maps_unlock_25',
    category: 'maps',
    tier: 'silver',
    title: 'Cartógrafo de Rune-Midgard',
    description: 'Desbloqueie 25 mapas diferentes entre campos, cidades e dungeons.',
    points: 45,
    target: 25,
    unitLabel: 'mapas',
    evaluate: (c) => c.unlockedMapsCount,
  },
  {
    id: 'maps_unlock_75',
    category: 'maps',
    tier: 'gold',
    title: 'Explorador das Fronteiras',
    description: 'Desbloqueie 75 mapas pelo continente.',
    points: 90,
    target: 75,
    unitLabel: 'mapas',
    evaluate: (c) => c.unlockedMapsCount,
  },
  {
    id: 'maps_unlock_160',
    category: 'maps',
    tier: 'legendary',
    title: 'Mestre Geógrafo de Midgard',
    description: 'Desbloqueie 160 mapas em toda Rune-Midgard e Schwaltzvalt.',
    points: 180,
    target: 160,
    unitLabel: 'mapas',
    evaluate: (c) => c.unlockedMapsCount,
  },
  {
    id: 'maps_towns_6',
    category: 'maps',
    tier: 'bronze',
    title: 'Viajante das Capitais',
    description: 'Desbloqueie 6 cidades diferentes pelo mundo.',
    points: 30,
    target: 6,
    unitLabel: 'cidades',
    evaluate: (c) => c.unlockedTownsCount,
  },
  {
    id: 'maps_towns_15',
    category: 'maps',
    tier: 'gold',
    title: 'Cidadão do Mundo',
    description: 'Desbloqueie 15 cidades diferentes em todo o reino.',
    points: 85,
    target: 15,
    unitLabel: 'cidades',
    evaluate: (c) => c.unlockedTownsCount,
  },
  {
    id: 'maps_diff_1',
    category: 'maps',
    tier: 'bronze',
    title: 'Primeira Conquista de Mapa',
    description: 'Conclua qualquer nível de dificuldade em um mapa de caça.',
    points: 20,
    target: 1,
    unitLabel: 'dificuldades',
    evaluate: (c) => c.totalDifficultiesCompleted,
  },
  {
    id: 'maps_diff_15',
    category: 'maps',
    tier: 'silver',
    title: 'Guardião dos Campos',
    description: 'Conclua 15 metas de dificuldade em mapas de caça.',
    points: 55,
    target: 15,
    unitLabel: 'dificuldades',
    evaluate: (c) => c.totalDifficultiesCompleted,
  },
  {
    id: 'maps_diff_60',
    category: 'maps',
    tier: 'gold',
    title: 'Conquistador Implacável',
    description: 'Conclua 60 metas de dificuldade somadas entre os mapas.',
    points: 120,
    target: 60,
    unitLabel: 'dificuldades',
    evaluate: (c) => c.totalDifficultiesCompleted,
  },
  {
    id: 'maps_diff_180',
    category: 'maps',
    tier: 'legendary',
    title: 'Soberano dos Territórios',
    description: 'Conclua 180 metas de dificuldade pelo continente.',
    points: 220,
    target: 180,
    unitLabel: 'dificuldades',
    evaluate: (c) => c.totalDifficultiesCompleted,
  },
  {
    id: 'maps_insane_1',
    category: 'maps',
    tier: 'silver',
    title: 'Desafio Insano',
    description: 'Conclua a dificuldade Insano em pelo menos 1 mapa.',
    points: 45,
    target: 1,
    unitLabel: 'mapas',
    evaluate: (c) => c.insaneMapsCompleted,
  },
  {
    id: 'maps_insane_10',
    category: 'maps',
    tier: 'gold',
    title: 'Caçador da Loucura',
    description: 'Conclua a dificuldade Insano em 10 mapas diferentes.',
    points: 110,
    target: 10,
    unitLabel: 'mapas',
    evaluate: (c) => c.insaneMapsCompleted,
  },
  {
    id: 'maps_inferno_1',
    category: 'maps',
    tier: 'gold',
    title: 'Sobrevivente do Inferno',
    description: 'Vença seu primeiro desafio no Modo Inferno (Inferno I ou II).',
    points: 80,
    target: 1,
    unitLabel: 'desafios',
    evaluate: (c) => c.infernoAnyCompleted,
  },
  {
    id: 'maps_inferno_10',
    category: 'maps',
    tier: 'legendary',
    title: 'Caminhante das Chamas',
    description: 'Vença desafios do Modo Inferno em 10 mapas diferentes.',
    points: 180,
    target: 10,
    unitLabel: 'mapas',
    evaluate: (c) => c.infernoAnyCompleted,
  },
  {
    id: 'maps_inferno2_5',
    category: 'maps',
    tier: 'legendary',
    title: 'Senhor do Inferno II',
    description: 'Conclua o desafio máximo Inferno II em 5 mapas diferentes.',
    points: 200,
    target: 5,
    unitLabel: 'mapas',
    evaluate: (c) => c.inferno2Completed,
  },

  // ==================== BESTIÁRIO & MVPS ====================
  {
    id: 'mobs_kill_50',
    category: 'bestiary',
    tier: 'bronze',
    title: 'Caçador Iniciante',
    description: 'Derrote 50 monstros no total.',
    points: 15,
    target: 50,
    unitLabel: 'abates',
    evaluate: (c) => c.totalMonstersDefeated,
  },
  {
    id: 'mobs_kill_500',
    category: 'bestiary',
    tier: 'silver',
    title: 'Veterano de Batalha',
    description: 'Derrote 500 monstros em suas expedições.',
    points: 45,
    target: 500,
    unitLabel: 'abates',
    evaluate: (c) => c.totalMonstersDefeated,
  },
  {
    id: 'mobs_kill_2500',
    category: 'bestiary',
    tier: 'gold',
    title: 'Exterminador de Midgard',
    description: 'Derrote 2.500 monstros no total.',
    points: 95,
    target: 2500,
    unitLabel: 'abates',
    evaluate: (c) => c.totalMonstersDefeated,
  },
  {
    id: 'mobs_kill_10000',
    category: 'bestiary',
    tier: 'legendary',
    title: 'Lenda Viva das Batalhas',
    description: 'Derrote 10.000 monstros no total.',
    points: 180,
    target: 10000,
    unitLabel: 'abates',
    evaluate: (c) => c.totalMonstersDefeated,
  },
  {
    id: 'bestiary_unique_15',
    category: 'bestiary',
    tier: 'bronze',
    title: 'Álbum de Monstros I',
    description: 'Derrote 15 espécies diferentes de monstros no Bestiário.',
    points: 25,
    target: 15,
    unitLabel: 'espécies',
    evaluate: (c) => c.uniqueMonstersDefeated,
  },
  {
    id: 'bestiary_unique_50',
    category: 'bestiary',
    tier: 'silver',
    title: 'Álbum de Monstros II',
    description: 'Derrote 50 espécies diferentes de monstros no Bestiário.',
    points: 60,
    target: 50,
    unitLabel: 'espécies',
    evaluate: (c) => c.uniqueMonstersDefeated,
  },
  {
    id: 'bestiary_unique_120',
    category: 'bestiary',
    tier: 'gold',
    title: 'Enciclopédia de Monstros',
    description: 'Derrote 120 espécies diferentes de monstros no Bestiário.',
    points: 130,
    target: 120,
    unitLabel: 'espécies',
    evaluate: (c) => c.uniqueMonstersDefeated,
  },
  {
    id: 'bestiary_unique_210',
    category: 'bestiary',
    tier: 'legendary',
    title: 'Naturalista Supremo',
    description: 'Derrote 210 espécies diferentes de monstros em toda Midgard.',
    points: 240,
    target: 210,
    unitLabel: 'espécies',
    evaluate: (c) => c.uniqueMonstersDefeated,
  },
  {
    id: 'bestiary_elite_1',
    category: 'bestiary',
    tier: 'bronze',
    title: 'Caçador de Mini-Boss',
    description: 'Derrote seu primeiro monstro Elite ou Mini-Boss (Angeling, Ghostring, Eclipse, etc.).',
    points: 35,
    target: 1,
    unitLabel: 'abates',
    evaluate: (c) => c.totalElitesDefeated,
  },
  {
    id: 'bestiary_elite_15',
    category: 'bestiary',
    tier: 'gold',
    title: 'Algoz dos Elites',
    description: 'Derrote 15 monstros Elite ou Mini-Bosses.',
    points: 90,
    target: 15,
    unitLabel: 'abates',
    evaluate: (c) => c.totalElitesDefeated,
  },
  {
    id: 'mvp_first',
    category: 'bestiary',
    tier: 'silver',
    title: 'Primeiro MVP!',
    description: 'Derrote qualquer MVP Boss pela primeira vez.',
    points: 65,
    target: 1,
    unitLabel: 'MVP',
    evaluate: (c) => c.totalMvpsDefeated,
  },
  {
    id: 'mvp_kills_10',
    category: 'bestiary',
    tier: 'gold',
    title: 'Caçador de Chefões',
    description: 'Derrote 10 MVPs no total.',
    points: 120,
    target: 10,
    unitLabel: 'MVPs',
    evaluate: (c) => c.totalMvpsDefeated,
  },
  {
    id: 'mvp_kills_50',
    category: 'bestiary',
    tier: 'legendary',
    title: 'Terror dos MVPs',
    description: 'Derrote 50 MVPs no total.',
    points: 220,
    target: 50,
    unitLabel: 'MVPs',
    evaluate: (c) => c.totalMvpsDefeated,
  },
  {
    id: 'mvp_unique_4',
    category: 'bestiary',
    tier: 'silver',
    title: 'Colecionador de Troféus I',
    description: 'Derrote 4 MVPs diferentes.',
    points: 85,
    target: 4,
    unitLabel: 'MVPs únicos',
    evaluate: (c) => c.uniqueMvpsDefeated,
  },
  {
    id: 'mvp_unique_10',
    category: 'bestiary',
    tier: 'gold',
    title: 'Colecionador de Troféus II',
    description: 'Derrote 10 MVPs diferentes.',
    points: 165,
    target: 10,
    unitLabel: 'MVPs únicos',
    evaluate: (c) => c.uniqueMvpsDefeated,
  },
  {
    id: 'mvp_unique_16',
    category: 'bestiary',
    tier: 'legendary',
    title: 'Panteão Completo dos MVPs',
    description: 'Derrote todos os 16 MVPs de Midgard pelo menos uma vez!',
    points: 320,
    target: 16,
    unitLabel: 'MVPs únicos',
    evaluate: (c) => c.uniqueMvpsDefeated,
  },
  {
    id: 'mvp_gtb',
    category: 'bestiary',
    tier: 'silver',
    title: 'O Besouro Dourado',
    description: 'Derrote o MVP Golden Thief Bug no Esgoto de Prontera.',
    points: 50,
    target: 1,
    unitLabel: 'abate',
    evaluate: (c) => (c.defeatedMobCounts.get(1086) ?? 0) > 0 ? 1 : 0,
  },
  {
    id: 'mvp_baphomet',
    category: 'bestiary',
    tier: 'gold',
    title: 'Queda de Baphomet',
    description: 'Derrote o lendário MVP Baphomet.',
    points: 100,
    target: 1,
    unitLabel: 'abate',
    evaluate: (c) => (c.defeatedMobCounts.get(1039) ?? 0) > 0 ? 1 : 0,
  },
  {
    id: 'mvp_valkyrie',
    category: 'bestiary',
    tier: 'legendary',
    title: 'Desafiante de Valhalla',
    description: 'Derrote o MVP Valkyrie Randgris.',
    points: 160,
    target: 1,
    unitLabel: 'abate',
    evaluate: (c) => (c.defeatedMobCounts.get(1751) ?? 0) > 0 ? 1 : 0,
  },

  // ==================== CLASSES & NÍVEL ====================
  {
    id: 'class_first_job',
    category: 'classes',
    tier: 'bronze',
    title: 'Vocação Despertada',
    description: 'Evolua um personagem para qualquer 1ª Classe.',
    points: 20,
    target: 1,
    unitLabel: 'classe',
    evaluate: (c) => (c.hasFirstJob ? 1 : 0),
  },
  {
    id: 'class_second_job',
    category: 'classes',
    tier: 'silver',
    title: 'Mestre de Guilda',
    description: 'Evolua um personagem para qualquer 2ª Classe.',
    points: 50,
    target: 1,
    unitLabel: 'classe',
    evaluate: (c) => (c.hasSecondJob ? 1 : 0),
  },
  {
    id: 'class_normal_99',
    category: 'classes',
    tier: 'gold',
    title: 'Aura Azul — Nível 99',
    description: 'Alcance o Nível Base 99 com uma classe normal.',
    points: 120,
    target: 1,
    unitLabel: 'herói',
    evaluate: (c) => (c.reachedNormal99 ? 1 : 0),
  },
  {
    id: 'class_rebirth_1',
    category: 'classes',
    tier: 'gold',
    title: 'Bênção da Valquíria',
    description: 'Realize seu primeiro Renascimento para Transclasse em Juno.',
    points: 140,
    target: 1,
    unitLabel: 'renascimento',
    evaluate: (c) => c.totalRebirths,
  },
  {
    id: 'class_rebirth_4',
    category: 'classes',
    tier: 'legendary',
    title: 'Esquadrão de Valhalla',
    description: 'Realize o Renascimento com 4 personagens na conta.',
    points: 240,
    target: 4,
    unitLabel: 'renascimentos',
    evaluate: (c) => c.totalRebirths,
  },
  {
    id: 'class_trans_99',
    category: 'classes',
    tier: 'legendary',
    title: 'Aura Transcendente — Lv 99',
    description: 'Alcance o Nível Base 99 com uma Transclasse!',
    points: 220,
    target: 1,
    unitLabel: 'herói',
    evaluate: (c) => (c.reachedTrans99 ? 1 : 0),
  },
  {
    id: 'class_party_4',
    category: 'classes',
    tier: 'silver',
    title: 'Grupo Completo',
    description: 'Libere todos os 4 slots da equipe ativa de batalha.',
    points: 60,
    target: 4,
    unitLabel: 'slots',
    evaluate: (c) => c.unlockedPartySlots,
  },
  {
    id: 'class_tree_swordman',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho da Espada',
    description: 'Jogue com a linhagem de Espadachim (Swordman / Knight / Crusader).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('swordman') ? 1 : 0),
  },
  {
    id: 'class_tree_mage',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho Arcano',
    description: 'Jogue com a linhagem de Mago (Mage / Wizard / Sage).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('mage') ? 1 : 0),
  },
  {
    id: 'class_tree_archer',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho do Arco',
    description: 'Jogue com a linhagem de Arqueiro (Archer / Hunter / Bard / Dancer).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('archer') ? 1 : 0),
  },
  {
    id: 'class_tree_thief',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho das Sombras',
    description: 'Jogue com a linhagem de Gatuno (Thief / Assassin / Rogue).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('thief') ? 1 : 0),
  },
  {
    id: 'class_tree_merchant',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho da Forja & Comércio',
    description: 'Jogue com a linhagem de Mercador (Merchant / Blacksmith / Alchemist).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('merchant') ? 1 : 0),
  },
  {
    id: 'class_tree_acolyte',
    category: 'classes',
    tier: 'bronze',
    title: 'Caminho da Luz',
    description: 'Jogue com a linhagem de Noviço (Acolyte / Priest / Monk).',
    points: 25,
    target: 1,
    unitLabel: 'linhagem',
    evaluate: (c) => (c.playedFirstLineages.has('acolyte') ? 1 : 0),
  },
  {
    id: 'class_all_6_trees',
    category: 'classes',
    tier: 'gold',
    title: 'Mestre das 6 Ordens',
    description: 'Jogue com todas as 6 linhagens clássicas de Midgard.',
    points: 110,
    target: 6,
    unitLabel: 'linhagens',
    evaluate: (c) => c.playedFirstLineages.size,
  },
  {
    id: 'class_second_4',
    category: 'classes',
    tier: 'silver',
    title: 'Colecionador de Classes I',
    description: 'Alcance 4 Segundas Classes diferentes na conta.',
    points: 80,
    target: 4,
    unitLabel: 'classes',
    evaluate: (c) => c.playedSecondJobs.size,
  },
  {
    id: 'class_second_9',
    category: 'classes',
    tier: 'gold',
    title: 'Colecionador de Classes II',
    description: 'Alcance 9 Segundas Classes diferentes na conta.',
    points: 170,
    target: 9,
    unitLabel: 'classes',
    evaluate: (c) => c.playedSecondJobs.size,
  },
  {
    id: 'class_second_13',
    category: 'classes',
    tier: 'legendary',
    title: 'Grande Mestre de Todas as Guildas',
    description: 'Alcance todas as 13 Segundas Classes clássicas em sua conta!',
    points: 320,
    target: 13,
    unitLabel: 'classes',
    evaluate: (c) => c.playedSecondJobs.size,
  },

  // ==================== RIQUEZA & COLEÇÃO ====================
  {
    id: 'zeny_100k',
    category: 'collection',
    tier: 'bronze',
    title: 'Bolsa Cheia',
    description: 'Acumule 100.000 Zeny.',
    points: 20,
    target: 100000,
    unitLabel: 'z',
    evaluate: (c) => c.bestZeny,
  },
  {
    id: 'zeny_1m',
    category: 'collection',
    tier: 'silver',
    title: 'Primeiro Milhão!',
    description: 'Acumule 1.000.000 Zeny.',
    points: 50,
    target: 1000000,
    unitLabel: 'z',
    evaluate: (c) => c.bestZeny,
  },
  {
    id: 'zeny_5m',
    category: 'collection',
    tier: 'gold',
    title: 'Magnata de Prontera',
    description: 'Acumule 5.000.000 Zeny.',
    points: 100,
    target: 5000000,
    unitLabel: 'z',
    evaluate: (c) => c.bestZeny,
  },
  {
    id: 'zeny_25m',
    category: 'collection',
    tier: 'legendary',
    title: 'Tesouro Real de Midgard',
    description: 'Acumule 25.000.000 Zeny.',
    points: 190,
    target: 25000000,
    unitLabel: 'z',
    evaluate: (c) => c.bestZeny,
  },
  {
    id: 'cards_1',
    category: 'collection',
    tier: 'bronze',
    title: 'Primeira Carta!',
    description: 'Obtenha sua primeira carta de monstro (por drop ou Old Card Album).',
    points: 30,
    target: 1,
    unitLabel: 'cartas',
    evaluate: (c) => c.uniqueCardsCollected,
  },
  {
    id: 'cards_10',
    category: 'collection',
    tier: 'silver',
    title: 'Álbum de Cartas I',
    description: 'Colecione 10 cartas diferentes de monstros.',
    points: 70,
    target: 10,
    unitLabel: 'cartas',
    evaluate: (c) => c.uniqueCardsCollected,
  },
  {
    id: 'cards_35',
    category: 'collection',
    tier: 'gold',
    title: 'Álbum de Cartas II',
    description: 'Colecione 35 cartas diferentes de monstros.',
    points: 140,
    target: 35,
    unitLabel: 'cartas',
    evaluate: (c) => c.uniqueCardsCollected,
  },
  {
    id: 'cards_100',
    category: 'collection',
    tier: 'legendary',
    title: 'Arquivista das Cartas',
    description: 'Colecione 100 cartas diferentes em sua conta!',
    points: 280,
    target: 100,
    unitLabel: 'cartas',
    evaluate: (c) => c.uniqueCardsCollected,
  },
  {
    id: 'refine_5',
    category: 'collection',
    tier: 'bronze',
    title: 'Forja Segura (+5)',
    description: 'Alcance refino +5 em qualquer equipamento.',
    points: 25,
    target: 5,
    unitLabel: 'refino',
    evaluate: (c) => c.maxRefineAchieved,
  },
  {
    id: 'refine_7',
    category: 'collection',
    tier: 'silver',
    title: 'Ferreiro Ousado (+7)',
    description: 'Alcance refino +7 em qualquer equipamento.',
    points: 60,
    target: 7,
    unitLabel: 'refino',
    evaluate: (c) => c.maxRefineAchieved,
  },
  {
    id: 'refine_10',
    category: 'collection',
    tier: 'legendary',
    title: 'Perfeição da Bigorna (+10)',
    description: 'Alcance o refino máximo +10 em qualquer equipamento!',
    points: 175,
    target: 10,
    unitLabel: 'refino',
    evaluate: (c) => c.maxRefineAchieved,
  },
  {
    id: 'headgears_5',
    category: 'collection',
    tier: 'bronze',
    title: 'Guarda-Roupa Estiloso',
    description: 'Possua 5 headgears diferentes na conta (inventário, armazém ou equipados).',
    points: 35,
    target: 5,
    unitLabel: 'headgears',
    evaluate: (c) => c.uniqueHeadgearsOwned,
  },
  {
    id: 'headgears_15',
    category: 'collection',
    tier: 'gold',
    title: 'Estilista de Midgard',
    description: 'Possua 15 headgears diferentes na conta.',
    points: 100,
    target: 15,
    unitLabel: 'headgears',
    evaluate: (c) => c.uniqueHeadgearsOwned,
  },
  {
    id: 'boxes_open_1',
    category: 'collection',
    tier: 'bronze',
    title: 'Testando a Sorte',
    description: 'Abra sua primeira caixa misteriosa (Old Blue Box, Old Violet Box ou Old Card Album).',
    points: 20,
    target: 1,
    unitLabel: 'caixas',
    evaluate: (c) => c.boxesOpened,
  },
  {
    id: 'boxes_open_15',
    category: 'collection',
    tier: 'silver',
    title: 'Caçador de Relíquias',
    description: 'Abra 15 caixas misteriosas ou álbuns de cartas.',
    points: 65,
    target: 15,
    unitLabel: 'caixas',
    evaluate: (c) => c.boxesOpened,
  },
  {
    id: 'boxes_open_50',
    category: 'collection',
    tier: 'gold',
    title: 'Mestre do Gacha',
    description: 'Abra 50 caixas misteriosas ou álbuns de cartas.',
    points: 140,
    target: 50,
    unitLabel: 'caixas',
    evaluate: (c) => c.boxesOpened,
  },

  // ===== ARENA PVP (vs CPU) =====
  {
    id: 'arena_win_1',
    category: 'arena',
    tier: 'bronze',
    title: 'Batismo na Arena',
    description: 'Vença sua primeira batalha 4v4 na Arena PvP contra a CPU.',
    points: 20,
    target: 1,
    unitLabel: 'vitória',
    evaluate: (c) => c.arenaTotalWins,
  },
  {
    id: 'arena_tier_3',
    category: 'arena',
    tier: 'bronze',
    title: 'Desafiante de Bronze',
    description: 'Derrote a equipe Nível 3 (Lv 30) da Arena PvP.',
    points: 45,
    target: 3,
    unitLabel: 'nível',
    evaluate: (c) => c.arenaHighestTier,
  },
  {
    id: 'arena_tier_5',
    category: 'arena',
    tier: 'silver',
    title: 'Gladiador de Midgard',
    description: 'Derrote a equipe Nível 5 (Lv 50) da Arena PvP.',
    points: 80,
    target: 5,
    unitLabel: 'nível',
    evaluate: (c) => c.arenaHighestTier,
  },
  {
    id: 'arena_tier_7',
    category: 'arena',
    tier: 'gold',
    title: 'Veterano do Coliseu',
    description: 'Derrote a equipe Nível 7 (Lv 70) da Arena PvP.',
    points: 120,
    target: 7,
    unitLabel: 'nível',
    evaluate: (c) => c.arenaHighestTier,
  },
  {
    id: 'arena_tier_9',
    category: 'arena',
    tier: 'gold',
    title: 'Conquistador da Arena',
    description: 'Derrote a equipe Nível 9 (Lv 90) da Arena PvP.',
    points: 170,
    target: 9,
    unitLabel: 'nível',
    evaluate: (c) => c.arenaHighestTier,
  },
  {
    id: 'arena_tier_10',
    category: 'arena',
    tier: 'legendary',
    title: 'Campeão de Valhalla',
    description: 'Derrote o time lendário Nível 10 (Lv 99 Transcendente) da Arena PvP!',
    points: 280,
    target: 10,
    unitLabel: 'nível',
    evaluate: (c) => c.arenaHighestTier,
  },
  {
    id: 'arena_wins_25',
    category: 'arena',
    tier: 'gold',
    title: 'Lenda das Revanches',
    description: 'Acumule 25 vitórias totais em batalhas da Arena PvP.',
    points: 110,
    target: 25,
    unitLabel: 'vitórias',
    evaluate: (c) => c.arenaTotalWins,
  },
  // ==================== ARENA MINIBOSS & MVP ====================
  {
    id: 'arena_miniboss_1',
    category: 'arena',
    tier: 'bronze',
    title: 'Estreia na Arena Miniboss',
    description: 'Derrote seu primeiro Miniboss no modo Arena Miniboss.',
    points: 40,
    target: 1,
    unitLabel: 'miniboss',
    evaluate: (c) => c.arenaUniqueMinibossesDefeated,
  },
  {
    id: 'arena_miniboss_5',
    category: 'arena',
    tier: 'silver',
    title: 'Algoz de Minibosses',
    description: 'Derrote 5 Minibosses diferentes na Arena Miniboss.',
    points: 90,
    target: 5,
    unitLabel: 'minibosses',
    evaluate: (c) => c.arenaUniqueMinibossesDefeated,
  },
  {
    id: 'arena_miniboss_10',
    category: 'arena',
    tier: 'gold',
    title: 'Flagelo das Elites',
    description: 'Derrote 10 Minibosses diferentes na Arena Miniboss.',
    points: 160,
    target: 10,
    unitLabel: 'minibosses',
    evaluate: (c) => c.arenaUniqueMinibossesDefeated,
  },
  {
    id: 'arena_miniboss_all',
    category: 'arena',
    tier: 'legendary',
    title: 'Soberano dos Minibosses',
    description: `Derrote todos os ${TOTAL_ARENA_MINIBOSSES} Minibosses disponíveis na Arena Miniboss!`,
    points: 260,
    target: TOTAL_ARENA_MINIBOSSES,
    unitLabel: 'minibosses',
    evaluate: (c) => c.arenaUniqueMinibossesDefeated,
  },
  {
    id: 'arena_mvp_1',
    category: 'arena',
    tier: 'silver',
    title: 'Desafiante de MVPs',
    description: 'Derrote seu primeiro MVP no modo Arena MVP.',
    points: 70,
    target: 1,
    unitLabel: 'MVP',
    evaluate: (c) => c.arenaUniqueMvpsDefeated,
  },
  {
    id: 'arena_mvp_5',
    category: 'arena',
    tier: 'gold',
    title: 'Caçador de MVPs da Arena',
    description: 'Derrote 5 MVPs diferentes na Arena MVP.',
    points: 150,
    target: 5,
    unitLabel: 'MVPs',
    evaluate: (c) => c.arenaUniqueMvpsDefeated,
  },
  {
    id: 'arena_mvp_10',
    category: 'arena',
    tier: 'gold',
    title: 'Carrasco das Lendas',
    description: 'Derrote 10 MVPs diferentes na Arena MVP.',
    points: 240,
    target: 10,
    unitLabel: 'MVPs',
    evaluate: (c) => c.arenaUniqueMvpsDefeated,
  },
  {
    id: 'arena_mvp_all',
    category: 'arena',
    tier: 'legendary',
    title: 'Senhor Supremo da Arena MVP',
    description: `Derrote todos os ${TOTAL_ARENA_MVPS} MVPs disponíveis na Arena MVP!`,
    points: 350,
    target: TOTAL_ARENA_MVPS,
    unitLabel: 'MVPs',
    evaluate: (c) => c.arenaUniqueMvpsDefeated,
  },
  {
    id: 'arena_boss_wins_20',
    category: 'arena',
    tier: 'gold',
    title: 'Veterano da Arena de Chefes',
    description: 'Acumule 20 vitórias totais somando Arena Miniboss e Arena MVP.',
    points: 120,
    target: 20,
    unitLabel: 'vitórias',
    evaluate: (c) => c.arenaBossTotalWins,
  },
];

export const ACHIEVEMENT_SHOP_ITEMS: AchievementShopItem[] = [
  // Gacha Boxes & Card Album
  {
    itemId: 603,
    costAp: 40,
    section: 'gacha',
    badge: 'Clássica',
    highlight: 'Tabela Pre-Renewal variada: consumíveis, minérios, equipamentos e tesouros raros.',
  },
  {
    itemId: 617,
    costAp: 120,
    section: 'gacha',
    badge: 'Alta Raridade',
    highlight: 'Sem itens comuns! Equipamentos de 2ª classe, armas raras, headgears e jackpots.',
  },
  {
    itemId: 616,
    costAp: 350,
    section: 'gacha',
    badge: 'Coleção Lendária',
    highlight: 'Sorteia 1 carta aleatória de toda Midgard — com chance de cartas Mini-Boss e MVP!',
  },
  // Collectible Headgears (Top / Mid / Low)
  { itemId: 5035, costAp: 60, section: 'headgear', badge: 'Topo' }, // Poring Hat
  { itemId: 2213, costAp: 70, section: 'headgear', badge: 'Topo' }, // Kitty Band
  { itemId: 2268, costAp: 75, section: 'headgear', badge: 'Baixo' }, // Pipe
  { itemId: 2269, costAp: 75, section: 'headgear', badge: 'Baixo' }, // Romantic Flower
  { itemId: 2214, costAp: 85, section: 'headgear', badge: 'Topo' }, // Bunny Band
  { itemId: 2280, costAp: 90, section: 'headgear', badge: 'Topo' }, // Sakkat
  { itemId: 5058, costAp: 110, section: 'headgear', badge: 'Topo' }, // Drooping Cat
  { itemId: 2281, costAp: 130, section: 'headgear', badge: 'Meio' }, // Phantom of the Opera
  { itemId: 2285, costAp: 140, section: 'headgear', badge: 'Topo' }, // Apple of Archer
  { itemId: 2286, costAp: 160, section: 'headgear', badge: 'Meio' }, // Elven Ears
  { itemId: 2202, costAp: 180, section: 'headgear', badge: 'Meio [1]' }, // Sunglasses [1]
  { itemId: 2258, costAp: 180, section: 'headgear', badge: 'Topo' }, // Spiky Band
  { itemId: 2254, costAp: 220, section: 'headgear', badge: 'Topo' }, // Angel Wing
  { itemId: 2255, costAp: 220, section: 'headgear', badge: 'Topo' }, // Evil Wing
  { itemId: 5125, costAp: 240, section: 'headgear', badge: 'Topo [1]' }, // Angel's Kiss [1]
  { itemId: 2256, costAp: 260, section: 'headgear', badge: 'Topo' }, // Majestic Goat
  { itemId: 2234, costAp: 260, section: 'headgear', badge: 'Topo' }, // Tiara
  { itemId: 5002, costAp: 280, section: 'headgear', badge: 'Topo' }, // Jewel Crown
  { itemId: 5094, costAp: 320, section: 'headgear', badge: 'Topo' }, // Orc Hero Helm
  { itemId: 5022, costAp: 420, section: 'headgear', badge: 'Topo [1]' }, // Helm of Sun [1]
  { itemId: 5171, costAp: 480, section: 'headgear', badge: 'Topo [1]' }, // Valkyrie Helm [1]
  { itemId: 5013, costAp: 650, section: 'headgear', badge: 'Relíquia' }, // Lord Kaho's Horn
];

export function evaluateAllAchievements(account: AccountState): {
  items: EvaluatedAchievement[];
  unlockedCount: number;
  claimedCount: number;
  claimableCount: number;
  claimablePoints: number;
  totalPossiblePoints: number;
  earnedPointsTotal: number;
} {
  const ctx = buildAchievementContext(account);
  const claimedSet = new Set(account.claimedAchievements ?? []);
  let unlockedCount = 0;
  let claimedCount = 0;
  let claimableCount = 0;
  let claimablePoints = 0;
  let totalPossiblePoints = 0;
  let earnedPointsTotal = 0;

  const items: EvaluatedAchievement[] = ACHIEVEMENTS_DB.map((def) => {
    totalPossiblePoints += def.points;
    const rawCurrent = Math.max(0, Math.floor(def.evaluate(ctx)));
    const current = Math.min(def.target, rawCurrent);
    const unlocked = rawCurrent >= def.target;
    const claimed = claimedSet.has(def.id);
    const claimable = unlocked && !claimed;
    const pct = def.target > 0 ? Math.min(100, Math.round((current / def.target) * 100)) : 100;

    if (unlocked) unlockedCount += 1;
    if (claimed) {
      claimedCount += 1;
      earnedPointsTotal += def.points;
    }
    if (claimable) {
      claimableCount += 1;
      claimablePoints += def.points;
    }

    return {
      def,
      current,
      target: def.target,
      pct,
      unlocked,
      claimed,
      claimable,
    };
  });

  return {
    items,
    unlockedCount,
    claimedCount,
    claimableCount,
    claimablePoints,
    totalPossiblePoints,
    earnedPointsTotal,
  };
}
