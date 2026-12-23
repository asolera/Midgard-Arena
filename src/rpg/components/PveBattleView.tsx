import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpCircle,
  Award,
  Backpack,
  CheckCircle2,
  Compass,
  Crown,
  Flag,
  Flame,
  Gift,
  Heart,
  HeartHandshake,
  LocateFixed,
  Music,
  Pause,
  Play,
  RotateCcw,
  Skull,
  Sparkles,
  Star,
  Swords,
  Unlock,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { roAudio } from '../../game/audio';
import {
  ITEMS_DB,
  JOB_META,
  MAPS_DB,
  MAP_DIFFICULTY_META,
  getSkillIconUrl,
  isInfernoDifficulty,
  isNormalSecondJob,
} from '../database';
import { getMobSwarmPenalties } from '../formulas';
import { PveAutoBattleEngine, PveHudState } from '../pveEngine';
import { BattleReport, InventoryEntry, MapDifficulty, PlayerCharacter } from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';
import { ItemDetailModal } from './ItemDetailModal';
import {
  getItemCategoryNameClass,
  getItemCategorySurfaceClass,
} from './itemCategoryStyles';

interface PveBattleViewProps {
  characters: PlayerCharacter[];
  inventory: InventoryEntry[];
  mapId: string;
  difficulty: MapDifficulty;
  mobIds: number[];
  expRate: number;
  dropRate: number;
  availableZeny: number;
  remainingWeightCapacity: number;
  currentWeight: number;
  maxWeight: number;
  canExploreAgain: boolean;
  isSearchingAgain: boolean;
  adminMode?: boolean;
  arenaBoss?: {
    mobId: number;
    mobName: string;
    category: 'miniboss' | 'mvp';
    alreadyClaimed: boolean;
    dropRate: number;
  };
  onComplete: (report: BattleReport, encounteredMobIds: number[]) => BattleReport;
  onExploreAgain: () => void;
  onExitToMap: () => void;
}

function formatDps(damage: number, seconds: number): string {
  if (damage <= 0 || seconds <= 0.05) return '0.0';
  const dps = damage / Math.max(0.25, seconds);
  return dps >= 100 ? Math.round(dps).toLocaleString() : dps.toFixed(1);
}

export function PveBattleView({
  characters,
  inventory,
  mapId,
  difficulty,
  mobIds,
  expRate,
  dropRate,
  availableZeny,
  remainingWeightCapacity,
  currentWeight,
  maxWeight,
  canExploreAgain,
  isSearchingAgain,
  adminMode = false,
  arenaBoss,
  onComplete,
  onExploreAgain,
  onExitToMap,
}: PveBattleViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PveAutoBattleEngine | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  if (!engineRef.current) {
    engineRef.current = new PveAutoBattleEngine(
      characters,
      mapId,
      mobIds,
      availableZeny,
      remainingWeightCapacity,
      inventory,
      {
        difficulty,
        expRate,
        dropRate: arenaBoss ? arenaBoss.dropRate : dropRate,
        suppressDrops: Boolean(arenaBoss?.alreadyClaimed),
        arenaBossMode: Boolean(arenaBoss),
      }
    );
  }

  const [hud, setHud] = useState<PveHudState>(() => engineRef.current!.getHudState());
  const [finalReport, setFinalReport] = useState<BattleReport | null>(null);
  const [inspectedDrop, setInspectedDrop] = useState<{
    itemId: number;
    quantity?: number;
    extraNote?: string;
  } | null>(null);
  const [audioSnap, setAudioSnap] = useState(() => roAudio.getSettings());
  const [panInfo, setPanInfo] = useState<{
    canPan: boolean;
    ratio: number;
    visibleFraction: number;
    autoCamera: boolean;
    focusHeroName: string | null;
  }>({
    canPan: false,
    ratio: 0.5,
    visibleFraction: 1,
    autoCamera: true,
    focusHeroName: null,
  });
  const [hasPanned, setHasPanned] = useState(false);
  const panDragRef = useRef<{
    pointerId: number | null;
    lastX: number;
    lastTime: number;
    velocityX: number;
    active: boolean;
  }>({
    pointerId: null,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    active: false,
  });

  useEffect(() => roAudio.subscribe(() => setAudioSnap(roAudio.getSettings())), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      try {
        const rawDt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
        lastTime = now;

        const engine = engineRef.current;
        if (!engine) return;

        engine.update(rawDt);

        // Apply smooth kinetic inertia after releasing a horizontal pan swipe (manual mode only)
        const drag = panDragRef.current;
        if (!drag.active && Math.abs(drag.velocityX) > 6) {
          if (engine.isAutoCamera()) {
            drag.velocityX = 0;
          } else {
            engine.panCameraX(drag.velocityX * rawDt, false);
            drag.velocityX *= Math.pow(0.05, rawDt);
            if (Math.abs(drag.velocityX) <= 6) drag.velocityX = 0;
          }
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.width / dpr;
        const cssH = canvas.height / dpr;
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        engine.render(ctx, cssW, cssH);
        ctx.restore();

        hudAccum += rawDt;
        if (hudAccum >= 0.08 || engine.phase === 'ENDED') {
          hudAccum = 0;
          const snap = engine.getHudState();
          setHud(snap);
          setPanInfo(engine.getCameraPanInfo());
          if (engine.phase === 'ENDED' && engine.report && !completedRef.current) {
            completedRef.current = true;
            const enriched = onCompleteRef.current(engine.report, mobIds);
            setFinalReport(enriched);
          }
        }
      } catch (err) {
        console.error('[PveBattleView] render error:', err);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobIds]);

  const handleToggleAutoCamera = () => {
    const engine = engineRef.current;
    if (!engine || engine.phase === 'ENDED') return;
    roAudio.playUiClick();
    panDragRef.current.velocityX = 0;
    const next = !engine.isAutoCamera();
    engine.setAutoCamera(next);
    setPanInfo(engine.getCameraPanInfo());
  };

  const handleTogglePause = () => {
    const engine = engineRef.current;
    if (!engine || engine.phase === 'ENDED') return;
    engine.setPaused(engine.phase === 'FIGHTING');
    setHud(engine.getHudState());
  };

  const flyWingCount = inventory.reduce((sum, entry) => (entry.itemId === 601 ? sum + entry.quantity : sum), 0);
  const canFlee = adminMode || Boolean(arenaBoss) || flyWingCount > 0;

  const handleFlee = () => {
    const engine = engineRef.current;
    if (!engine || engine.phase === 'ENDED' || completedRef.current) return;
    if (!canFlee) return;
    if (!adminMode && !arenaBoss) {
      roAudio.playWing();
    } else {
      roAudio.playUiClick();
    }
    const rep = engine.flee();
    completedRef.current = true;
    const enriched = onCompleteRef.current(rep, mobIds);
    setFinalReport(enriched);
    setHud(engine.getHudState());
  };

  const mapDef = MAPS_DB[mapId] ?? MAPS_DB.prt_fild08;
  const totalPartyHp = hud.heroes.reduce((acc, h) => acc + Math.max(0, h.hp), 0);
  const totalPartyMaxHp = hud.heroes.reduce((acc, h) => acc + Math.max(1, h.maxHp), 0);
  const totalPartySp = hud.heroes.reduce((acc, h) => acc + Math.max(0, h.sp), 0);
  const totalPartyMaxSp = hud.heroes.reduce((acc, h) => acc + Math.max(1, h.maxSp), 0);
  const partyHpPct = Math.max(0, Math.min(100, (totalPartyHp / Math.max(1, totalPartyMaxHp)) * 100));
  const partySpPct = Math.max(0, Math.min(100, (totalPartySp / Math.max(1, totalPartyMaxSp)) * 100));
  const partyAliveCount = hud.heroes.filter((h) => h.alive).length;

  const totalEnemyHp = hud.enemies.reduce((acc, e) => acc + e.hp, 0);
  const totalEnemyMaxHp = hud.enemies.reduce((acc, e) => acc + e.maxHp, 0);
  const enemyHpPct = Math.max(0, Math.min(100, (totalEnemyHp / Math.max(1, totalEnemyMaxHp)) * 100));
  const totalPartyDamage = hud.heroes.reduce((acc, h) => acc + h.damageDealt, 0);
  const maxHeroDamage = Math.max(1, ...hud.heroes.map((h) => h.damageDealt));

  const leveledUpMembers =
    finalReport?.memberReports.filter((m) => m.baseLevelsGained > 0 || m.jobLevelsGained > 0) ?? [];
  const noviceJob10Members =
    finalReport?.memberReports.filter(
      (m) => m.job === 'novice' && (m.expProgress?.jobLevelAfter ?? 0) >= 10
    ) ?? [];
  const defeatedMembers =
    finalReport && !finalReport.fled && !arenaBoss
      ? finalReport.memberReports.filter((m) => !m.alive)
      : [];
  const reportTotalDamage =
    finalReport?.memberReports.reduce((acc, m) => acc + m.damageDealt, 0) ?? 0;
  const reportMaxDamage = Math.max(
    1,
    ...(finalReport?.memberReports.map((m) => m.damageDealt) ?? [1])
  );
  const reportTotalHealing =
    finalReport?.memberReports.reduce((acc, m) => acc + (m.healingDone ?? 0), 0) ?? 0;
  const reportMaxHealing = Math.max(
    1,
    ...(finalReport?.memberReports.map((m) => m.healingDone ?? 0) ?? [1])
  );
  const sortedMemberReports = finalReport
    ? [...finalReport.memberReports].sort(
        (a, b) => b.damageDealt - a.damageDealt || (b.healingDone ?? 0) - (a.healingDone ?? 0)
      )
    : [];
  const respawnMapDef = finalReport?.respawnedToMapId
    ? MAPS_DB[finalReport.respawnedToMapId]
    : null;
  const weightPct =
    maxWeight > 0 ? Math.min(100, Math.round((currentWeight / maxWeight) * 100)) : 0;

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine || finalReport) return;
    if (!engine.getCameraPanInfo().canPan) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    panDragRef.current = {
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      active: true,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = panDragRef.current;
    const engine = engineRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId || !engine) return;
    const now = performance.now();
    const dx = e.clientX - drag.lastX;
    const dtSec = Math.max(0.004, (now - drag.lastTime) / 1000);
    if (Math.abs(dx) > 0.5) {
      engine.panCameraX(dx);
      drag.velocityX = drag.velocityX * 0.45 + (dx / dtSec) * 0.55;
      drag.lastX = e.clientX;
      drag.lastTime = now;
      if (!hasPanned) setHasPanned(true);
      setPanInfo(engine.getCameraPanInfo());
    }
  };

  const handleCanvasPointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = panDragRef.current;
    if (drag.pointerId !== e.pointerId) return;
    drag.active = false;
    drag.pointerId = null;
    if (performance.now() - drag.lastTime > 90) {
      drag.velocityX = 0;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#14110e]">
      {/* Live Battle Canvas (no blur / filter over live gameplay; supports horizontal drag-pan in portrait!) */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerEnd}
        onPointerCancel={handleCanvasPointerEnd}
        className={`ro-scene-canvas block h-full w-full touch-none select-none ${
          finalReport && !finalReport.victory && !finalReport.fled ? 'ro-scene-ko' : ''
        } ${panInfo.canPan ? 'cursor-grab active:cursor-grabbing' : ''}`}
      />

      {/* Top Battle HUD */}
      <header className="pointer-events-none absolute top-0 right-0 left-0 z-10 flex flex-col gap-1.5 p-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:p-3.5">
        {/* Left (Row 2 on mobile): Party Heroes HUD Stack */}
        <div className="pointer-events-auto order-2 grid grid-cols-2 gap-1.5 sm:order-1 sm:flex sm:flex-col sm:gap-2">
          {hud.heroes.map((hero) => {
            const hpPct = Math.max(0, Math.min(100, (hero.hp / Math.max(1, hero.maxHp)) * 100));
            const spPct = Math.max(0, Math.min(100, (hero.sp / Math.max(1, hero.maxSp)) * 100));
            const arrowItem = hero.ammoItemId ? ITEMS_DB[hero.ammoItemId] : ITEMS_DB[1750];
            const showArrows = hero.ammoRemaining !== undefined;

            return (
              <div
                key={hero.charId}
                className="flex min-w-0 flex-col items-stretch gap-1 sm:flex-row sm:items-start sm:gap-2"
              >
                <div
                  className={`w-full rounded border px-2 py-1.5 shadow-lg transition sm:w-[288px] sm:px-2.5 sm:py-2 ${
                    hero.alive
                      ? 'border-[#c8a15a]/65 bg-[#17120e]/92'
                      : 'border-red-500/50 bg-[#211010]/90 opacity-75'
                  }`}
                >
                  <div className="flex items-start gap-1.5 sm:gap-2">
                    {/* Character Portrait */}
                    <div className="relative hidden h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/50 bg-[#120e0b] sm:flex sm:h-12 sm:w-12">
                      <HeroSpritePreview
                        job={hero.job}
                        gender={hero.gender}
                        hairStyle={hero.hairStyle}
                        hairColor={hero.hairColor}
                        weaponType={hero.weaponType}
                        hasShield={hero.hasShield}
                        headTopId={characters.find((c) => c.id === hero.charId)?.equipment.headTop}
                        headMidId={characters.find((c) => c.id === hero.charId)?.equipment.headMid}
                        headLowId={characters.find((c) => c.id === hero.charId)?.equipment.headLow}
                        pose={hero.alive ? 'idle' : 'dead'}
                        width={50}
                        height={50}
                      />
                      {!hero.alive && (
                        <span className="absolute right-0 bottom-0 left-0 bg-red-900/90 text-center text-[8px] font-black uppercase text-red-200">
                          KO
                        </span>
                      )}
                    </div>

                    {/* Name, Job, Arrows, HP & SP */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="truncate font-bold text-[#fff5e2]">{hero.name}</span>
                          {hero.combatMode === 'support' && (
                            <span
                              title="Modo Suporte"
                              className="inline-flex shrink-0 items-center gap-0.5 rounded border border-sky-400/60 bg-sky-950/90 px-1 py-0.2 text-[8px] font-extrabold uppercase text-sky-200"
                            >
                              <HeartHandshake className="h-2.5 w-2.5" />
                              SUP
                            </span>
                          )}
                          {hero.combatMode === 'magic' && (
                            <span
                              title="Modo Mágico"
                              className="inline-flex shrink-0 items-center gap-0.5 rounded border border-violet-400/65 bg-violet-950/90 px-1 py-0.2 text-[8px] font-extrabold uppercase text-violet-200"
                            >
                              <Sparkles className="h-2.5 w-2.5" />
                              MAG
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 font-mono-num text-[10px] font-semibold text-[#f0c774]">
                          {JOB_META[hero.job].name.slice(0, 4)} {hero.baseLevel}/{hero.jobLevel}
                        </span>
                      </div>

                      {/* HP Bar */}
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-sm bg-[#3a1212]">
                        <div
                          className={`h-full transition-all duration-150 ${
                            hpPct > 25 ? 'bg-emerald-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-1 font-mono-num text-[9.5px] text-[#d6f5df]">
                        <span>
                          HP {hero.hp}/{hero.maxHp}
                        </span>
                        <span className="text-[#7dd3fc]">
                          SP {hero.sp}/{hero.maxSp}
                        </span>
                      </div>

                      {/* SP Bar */}
                      <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#101e36]">
                        <div
                          className="h-full bg-sky-400 transition-all duration-150"
                          style={{ width: `${spPct}%` }}
                        />
                      </div>

                      {/* Classic RO Mob-Swarm Penalty Badge (3+ monsters attacking the same hero) */}
                      {hero.alive && hero.attackersCount >= 3 && (() => {
                        const pen = getMobSwarmPenalties(hero.attackersCount);
                        return (
                          <div
                            title={`Penalidade de Cerco RO: ${hero.attackersCount} monstros atacando simultaneamente (-${pen.fleeCutPct}% FLEE / -${pen.defCutPct}% DEF${pen.dmgBonusPct > 0 ? ` / +${pen.dmgBonusPct}% Dano Recebido` : ''} • Hit-Lock sem Vigor)`}
                            className="mt-1 flex flex-wrap items-center justify-between gap-x-1.5 rounded border border-red-500/80 bg-red-950/92 px-1.5 py-0.5 font-mono-num text-[9px] font-extrabold text-red-200 animate-pulse"
                          >
                            <span>CERCADO (x{hero.attackersCount})</span>
                            <span className="text-amber-300">
                              -{pen.fleeCutPct}% FLEE • -{pen.defCutPct}% DEF
                              {pen.dmgBonusPct > 0 ? ` • +${pen.dmgBonusPct}% DANO` : ''}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Real-Time Damage & DPS Indicator (hidden on compact mobile HUD to preserve canvas view) */}
                  <div className="mt-1.5 hidden border-t border-[#c8a15a]/15 pt-1 sm:block">
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#fca5a5]">
                        <Swords className="h-2.5 w-2.5 text-[#f97316]" />
                        Dano
                      </span>
                      <span className="font-mono-num flex items-center gap-1.5 font-extrabold text-[#fff4de]">
                        <span>{hero.damageDealt.toLocaleString()}</span>
                        <span className="text-[9px] font-bold text-[#fb923c]">
                          {formatDps(hero.damageDealt, hud.elapsedSec)} DPS
                        </span>
                        {hud.heroes.length > 1 && totalPartyDamage > 0 && (
                          <span className="text-[9px] font-semibold text-[#f0c774]">
                            ({Math.round((hero.damageDealt / totalPartyDamage) * 100)}%)
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#291712]">
                      <div
                        className="h-full bg-gradient-to-r from-[#ea580c] to-[#facc15] transition-all duration-150"
                        style={{
                          width: `${
                            hero.damageDealt > 0
                              ? Math.max(6, Math.round((hero.damageDealt / maxHeroDamage) * 100))
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Classic RO Active Buff / Debuff Icons (+ Archer Arrows as Buff Icon) */}
                {(hero.activeEffects.length > 0 || (showArrows && arrowItem)) && (
                  <div className="flex flex-wrap items-start gap-1 sm:max-w-[148px] sm:pt-0.5">
                    {showArrows && arrowItem && (() => {
                      const ammoCount = hero.ammoRemaining ?? 0;
                      const isZero = ammoCount === 0;
                      const isLow = ammoCount > 0 && ammoCount <= 15;
                      return (
                        <div
                          key={`${hero.charId}_ammo`}
                          title={`${arrowItem.name} — ${ammoCount} restante(s)`}
                          className={`relative flex h-6 w-6 items-center justify-center overflow-hidden rounded border bg-[#120e0b] shadow-md sm:h-8 sm:w-8 ${
                            isZero
                              ? 'border-red-500 bg-red-950/75 shadow-[0_0_8px_rgba(239,68,68,0.75)] animate-pulse'
                              : isLow
                                ? 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.55)]'
                                : 'border-[#f5d999]/85 shadow-[0_0_8px_rgba(245,217,153,0.35)]'
                          }`}
                        >
                          <img
                            src={arrowItem.icon}
                            alt={arrowItem.name}
                            className={`h-4 w-4 [image-rendering:pixelated] sm:h-6 sm:w-6 ${isZero ? 'opacity-45 grayscale' : ''}`}
                          />
                          <span
                            className={`font-mono-num pointer-events-none absolute right-0 bottom-0 left-0 bg-black/80 text-center text-[7px] leading-tight font-extrabold sm:text-[8px] ${
                              isZero
                                ? 'text-red-300'
                                : isLow
                                  ? 'text-amber-300'
                                  : 'text-[#fde68a]'
                            }`}
                          >
                            {ammoCount}
                          </span>
                        </div>
                      );
                    })()}
                    {hero.activeEffects.map((eff) => {
                      const ratio = Math.max(
                        0,
                        Math.min(1, eff.remaining / Math.max(0.1, eff.duration))
                      );
                      const elapsedDeg = Math.round((1 - ratio) * 360);
                      const fadeOpacity = Math.max(0.32, 0.34 + ratio * 0.66);
                      const isExpiring = eff.remaining <= 5;
                      const remSec = Math.ceil(eff.remaining);
                      const remLabel =
                        remSec >= 60 ? `${Math.ceil(remSec / 60)}m` : `${remSec}s`;
                      const remTitle =
                        remSec >= 60
                          ? `${Math.floor(remSec / 60)}m ${String(remSec % 60).padStart(2, '0')}s`
                          : `${remSec}s`;
                      return (
                        <div
                          key={`${hero.charId}_${eff.id}`}
                          title={`${eff.name} — ${remTitle} restantes`}
                          style={{ opacity: fadeOpacity }}
                          className={`relative flex h-6 w-6 items-center justify-center overflow-hidden rounded border bg-[#120e0b] shadow-md transition-opacity duration-200 sm:h-8 sm:w-8 ${
                            eff.isDebuff
                              ? 'border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                              : 'border-[#f5d999]/85 shadow-[0_0_8px_rgba(245,217,153,0.35)]'
                          } ${isExpiring ? 'animate-pulse' : ''}`}
                        >
                          <img
                            src={eff.icon || getSkillIconUrl(eff.skillId)}
                            alt={eff.name}
                            className="h-4 w-4 [image-rendering:pixelated] sm:h-6 sm:w-6"
                          />
                          {/* Radial Clock-Sweep Cooldown Overlay */}
                          <div
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background: `conic-gradient(rgba(0,0,0,0.72) ${elapsedDeg}deg, transparent ${elapsedDeg}deg)`,
                            }}
                          />
                          <span className="font-mono-num pointer-events-none absolute right-0 bottom-0 left-0 bg-black/75 text-center text-[7px] leading-tight font-extrabold text-[#fff4de] sm:text-[8px]">
                            {remLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Combined Party Total HP / SP Bar (between Party Cards and Center Card) */}
        {hud.heroes.length > 0 && (
          <div className="pointer-events-auto hidden w-56 flex-col rounded border border-[#c8a15a]/60 bg-[#17120e]/92 px-3 py-2 shadow-lg sm:order-2 md:flex">
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <span className="flex items-center gap-1 font-display font-bold uppercase tracking-wider text-[#f5d999]">
                <Users className="h-3 w-3 text-[#fde047]" />
                Equipe ({partyAliveCount}/{hud.heroes.length})
              </span>
              <span className="font-mono-num text-[9.5px] font-bold text-[#cbb89a]">
                {Math.round(partyHpPct)}% HP
              </span>
            </div>
            {/* Total HP */}
            <div className="mt-1.5">
              <div className="flex items-center justify-between font-mono-num text-[9.5px] font-bold text-[#d6f5df]">
                <span>HP TOTAL</span>
                <span>
                  {totalPartyHp.toLocaleString()}/{totalPartyMaxHp.toLocaleString()}
                </span>
              </div>
              <div className="mt-0.5 h-2 w-full overflow-hidden rounded-sm bg-[#3a1212]">
                <div
                  className={`h-full transition-all duration-150 ${
                    partyHpPct > 25 ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${partyHpPct}%` }}
                />
              </div>
            </div>
            {/* Total SP */}
            <div className="mt-1.5">
              <div className="flex items-center justify-between font-mono-num text-[9.5px] font-bold text-[#bae6fd]">
                <span>SP TOTAL</span>
                <span>
                  {totalPartySp.toLocaleString()}/{totalPartyMaxSp.toLocaleString()}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-[#101e36]">
                <div
                  className="h-full bg-sky-400 transition-all duration-150"
                  style={{ width: `${partySpPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Center Map & Timer Badge */}
        <div
          className={`hidden flex-col items-center rounded border px-4 py-1.5 text-center shadow-lg sm:order-3 sm:flex ${
            isInfernoDifficulty(difficulty)
              ? 'border-red-500/90 bg-[#260b0d]/95 shadow-[0_0_20px_rgba(239,68,68,0.45)]'
              : 'border-[#c8a15a]/50 bg-[#17120e]/92'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {isInfernoDifficulty(difficulty) && (
              <Flame className="h-3.5 w-3.5 fill-orange-400 text-red-400" />
            )}
            <span
              className={`font-display text-xs font-bold tracking-widest ${
                isInfernoDifficulty(difficulty) ? 'text-orange-200' : 'text-[#f5d999]'
              }`}
            >
              {mapDef.id.toUpperCase()} — {MAP_DIFFICULTY_META[difficulty].label.toUpperCase()}
            </span>
            <span className="text-[10px] font-semibold text-[#cbb89a]">
              ({hud.heroes.length} {hud.heroes.length === 1 ? 'HERÓI' : 'HERÓIS'})
            </span>
          </div>
          <span className="font-mono-num text-xs font-bold text-[#e6d7bd]">
            {hud.elapsedSec.toFixed(1)}s • {hud.enemiesAlive}/{hud.enemiesTotal}{' '}
            {hud.waveInfo
              ? `• Horda ${hud.waveInfo.currentWave}/${hud.waveInfo.totalWaves}`
              : isInfernoDifficulty(difficulty)
                ? 'Horda 360°'
                : 'Monstros'}
          </span>
        </div>

        {/* Enemy Group Bar + Audio / Pause / Flee Controls (Row 1 on mobile) */}
        <div className="pointer-events-auto order-1 flex w-full items-start gap-1.5 sm:order-4 sm:w-auto sm:gap-2">
          {(() => {
            const bossEnemies = hud.enemies.filter((e) => e.isEliteOrMvp);
            const singleBoss = hud.enemies.length === 1 && hud.enemies[0].isEliteOrMvp;
            return (
              <div
                className={`min-w-0 flex-1 rounded border px-2.5 py-1.5 shadow-lg sm:w-60 sm:flex-none sm:px-3 sm:py-2 ${
                  bossEnemies.length > 0
                    ? 'border-red-500 bg-[#220d0f]/95 shadow-[0_0_16px_rgba(239,68,68,0.35)]'
                    : 'border-red-400/45 bg-[#1a1110]/92'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs">
                  <span
                    className={`truncate ${
                      singleBoss
                        ? 'font-black text-[#ff2d2d] drop-shadow-[0_0_6px_rgba(255,36,36,0.75)]'
                        : 'font-bold text-red-100'
                    }`}
                  >
                    {hud.enemies.length === 1
                      ? `${hud.enemies[0].isMvp ? '[MVP] ' : hud.enemies[0].isEliteOrMvp ? '[ELITE] ' : ''}${hud.enemies[0].name} (Lv ${hud.enemies[0].level})`
                      : `Monstros (${hud.enemiesAlive}/${hud.enemiesTotal})`}
                  </span>
                  <span className="font-mono-num shrink-0 text-[10px] text-red-200">
                    {totalEnemyHp}/{totalEnemyMaxHp}
                  </span>
                </div>
                {!singleBoss && bossEnemies.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {bossEnemies.map((be, bi) => (
                      <span
                        key={`${be.mobId}_${bi}`}
                        className="rounded border border-red-500/70 bg-red-950/90 px-1.5 py-0.2 text-[9.5px] font-black text-[#ff2d2d]"
                      >
                        {be.isMvp ? '[MVP] ' : '[ELITE] '}
                        {be.name}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-1 h-2 w-full overflow-hidden rounded-sm bg-[#3a1212] sm:mt-1.5 sm:h-2.5">
                  <div
                    className="h-full bg-red-500 transition-all duration-150"
                    style={{ width: `${enemyHpPct}%` }}
                  />
                </div>
              </div>
            );
          })()}

          {!finalReport && (
            <div className="flex shrink-0 gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={handleToggleAutoCamera}
                aria-label={
                  panInfo.autoCamera
                    ? `Câmera Automática ativa${panInfo.focusHeroName ? ` (${panInfo.focusHeroName})` : ''}`
                    : 'Ativar Câmera Automática'
                }
                title={
                  panInfo.autoCamera
                    ? `Câmera Automática: seguindo ${panInfo.focusHeroName ?? 'linha de frente'} (clique para modo manual)`
                    : 'Câmera Manual — clique para seguir o personagem mais à frente'
                }
                className={`flex h-9 w-8 items-center justify-center rounded border bg-[#221a13]/95 transition cursor-pointer sm:h-10 sm:w-auto sm:gap-1 sm:px-2 ${
                  panInfo.autoCamera
                    ? 'border-emerald-400/75 text-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.22)] hover:border-emerald-300'
                    : 'border-[#c8a15a]/35 text-[#8f7e65] hover:border-[#f0c774] hover:text-[#fef08a]'
                }`}
              >
                <LocateFixed className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span className="hidden text-[10px] font-extrabold uppercase tracking-wider sm:inline">
                  {panInfo.autoCamera ? 'Auto' : 'Manual'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  roAudio.unlock();
                  roAudio.toggleBgmMuted();
                }}
                title={audioSnap.bgmMuted ? 'Ativar Música (BGM)' : 'Silenciar Música (BGM)'}
                className={`flex h-9 w-8 items-center justify-center rounded border bg-[#221a13]/95 transition cursor-pointer sm:h-10 sm:w-9 ${
                  audioSnap.bgmMuted
                    ? 'border-[#c8a15a]/30 text-[#7a6b56]'
                    : 'border-[#c8a15a]/60 text-[#fef08a] hover:border-[#fef08a]'
                }`}
              >
                <Music className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  roAudio.unlock();
                  roAudio.toggleSfxMuted();
                }}
                title={audioSnap.sfxMuted ? 'Ativar Sons (SFX)' : 'Silenciar Sons (SFX)'}
                className={`flex h-9 w-8 items-center justify-center rounded border bg-[#221a13]/95 transition cursor-pointer sm:h-10 sm:w-9 ${
                  audioSnap.sfxMuted
                    ? 'border-[#c8a15a]/30 text-[#7a6b56]'
                    : 'border-[#c8a15a]/60 text-emerald-300 hover:border-emerald-300'
                }`}
              >
                {audioSnap.sfxMuted ? (
                  <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </button>
              <button
                onClick={() => {
                  roAudio.playUiClick();
                  handleTogglePause();
                }}
                title={hud.phase === 'PAUSED' ? 'Retomar' : 'Pausar'}
                className="flex h-9 w-9 items-center justify-center rounded border border-[#c8a15a]/60 bg-[#221a13]/95 text-[#f5d999] transition hover:border-[#fef08a] cursor-pointer sm:h-10 sm:w-10"
              >
                {hud.phase === 'PAUSED' ? (
                  <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                ) : (
                  <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                )}
              </button>
              <button
                onClick={() => {
                  if (!canFlee) return;
                  if (adminMode) roAudio.playUiClick();
                  handleFlee();
                }}
                disabled={!canFlee}
                title={
                  arenaBoss
                    ? 'Sair da Arena sem penalidades'
                    : adminMode
                      ? 'Fugir para o mapa (Admin)'
                      : canFlee
                        ? `Fugir usando 1 Asa de Mosca (você tem ${flyWingCount})`
                        : 'Necessário ter 1 Asa de Mosca no inventário para fugir'
                }
                className={`flex h-9 items-center justify-center gap-1 rounded border px-2 text-[11px] font-bold transition sm:h-10 sm:px-3 sm:text-xs ${
                  canFlee
                    ? 'border-red-400/50 bg-[#2b1414]/95 text-red-200 hover:bg-red-900/80 cursor-pointer'
                    : 'border-stone-600/45 bg-[#1b1614]/85 text-stone-400 opacity-60 cursor-not-allowed'
                }`}
                aria-label={
                  arenaBoss
                    ? 'Sair da Arena'
                    : adminMode
                      ? 'Fugir para o mapa'
                      : canFlee
                        ? `Fugir usando 1 Asa de Mosca (${flyWingCount} disponíveis)`
                        : 'Sem Asa de Mosca para fugir'
                }
              >
                <Flag className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{arenaBoss ? 'Sair' : 'Fugir'}</span>
                {!adminMode && !arenaBoss && (
                  <span
                    className={`font-mono-num text-[10px] ${
                      canFlee ? 'text-amber-200/90' : 'text-red-300/80'
                    }`}
                  >
                    ({flyWingCount})
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* INFERNO STAGE 2: 10-SECOND COUNTDOWN TO WAVE 2 / WAVE 2 ARRIVAL BANNER */}
      {hud.waveInfo && !finalReport && (
        <div className="pointer-events-none absolute top-32 right-0 left-0 z-20 flex justify-center px-3 sm:top-20 sm:px-4">
          {hud.waveInfo.nextWaveCountdown !== null ? (() => {
            const secs = hud.waveInfo.nextWaveCountdown;
            const urgent = secs <= 3.0;
            const pct = Math.max(0, Math.min(100, (secs / 10) * 100));
            return (
              <div
                className={`flex w-full max-w-[340px] flex-col items-center rounded-lg border-2 px-3.5 py-2 shadow-2xl transition-colors sm:w-auto sm:min-w-[290px] sm:px-5 sm:py-2.5 ${
                  urgent
                    ? 'animate-pulse border-red-400 bg-[#3a0808]/95 shadow-[0_0_32px_rgba(239,68,68,0.75)]'
                    : 'border-orange-400/90 bg-[#260b0b]/92 shadow-[0_0_24px_rgba(234,88,12,0.5)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 fill-orange-400 text-red-400" />
                  <span className="font-display text-xs font-black uppercase tracking-[0.16em] text-orange-100">
                    Horda {hud.waveInfo.currentWave}/{hud.waveInfo.totalWaves} • 2ª Horda (40 Monstros) em
                  </span>
                </div>
                <div
                  className={`font-mono-num mt-0.5 text-2xl font-black tracking-wider ${
                    urgent ? 'text-red-300' : 'text-[#fef08a]'
                  }`}
                >
                  {secs.toFixed(1)}s
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/60">
                  <div
                    className={`h-full transition-all duration-75 ${
                      urgent
                        ? 'bg-gradient-to-r from-red-600 to-rose-300'
                        : 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-300'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })() : hud.waveInfo.wave2JustSpawned ? (
            <div className="flex items-center gap-2.5 rounded-lg border-2 border-red-400 bg-gradient-to-r from-[#450a0a]/95 via-[#7f1d1d]/95 to-[#450a0a]/95 px-6 py-2.5 shadow-[0_0_36px_rgba(239,68,68,0.8)] animate-bounce">
              <Flame className="h-5 w-5 fill-amber-300 text-red-400" />
              <span className="font-display text-sm font-black uppercase tracking-[0.18em] text-[#fef08a]">
                2ª Horda Chegou! (+40 Monstros)
              </span>
              <Flame className="h-5 w-5 fill-amber-300 text-red-400" />
            </div>
          ) : (
            <div className="flex items-center gap-1.5 rounded-full border border-red-400/60 bg-[#260b0b]/85 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-widest text-orange-200 shadow-lg">
              <Flame className="h-3.5 w-3.5 fill-orange-400 text-red-400" />
              Horda Final ({hud.waveInfo.currentWave}/{hud.waveInfo.totalWaves})
            </div>
          )}
        </div>
      )}

      {/* Brief Ambush / Flank Spawn Callout for Easy–Insane */}
      {hud.flankAlert?.visible && !hud.waveInfo && !finalReport && (
        <div className="pointer-events-none absolute top-32 right-0 left-0 z-20 flex justify-center px-3 sm:top-20 sm:px-4">
          <div className="flex items-center gap-2 rounded-lg border border-amber-400/75 bg-[#2a170c]/92 px-3.5 py-1.5 text-xs font-extrabold text-amber-100 shadow-xl">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              Emboscada!{' '}
              {hud.flankAlert.count === 1
                ? '1 monstro surgiu pelos flancos!'
                : `${hud.flankAlert.count} monstros surgiram pelos flancos!`}
            </span>
          </div>
        </div>
      )}

      {/* Mobile Portrait Horizontal Camera Pan Indicator & Auto-Camera Control */}
      {panInfo.canPan && !finalReport && hud.phase !== 'PAUSED' && (
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-10 flex flex-col items-center gap-1 px-4">
          {!hasPanned && panInfo.autoCamera && (
            <div className="rounded-full border border-emerald-400/45 bg-[#121a15]/85 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-200 shadow-md">
              Câmera Auto{panInfo.focusHeroName ? ` · ${panInfo.focusHeroName}` : ''} (arraste para mover)
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              panDragRef.current.velocityX = 0;
              const engine = engineRef.current;
              if (!engine) return;
              roAudio.playUiClick();
              if (panInfo.autoCamera) {
                engine.setAutoCamera(false);
              } else {
                engine.setAutoCamera(true);
              }
              setPanInfo(engine.getCameraPanInfo());
            }}
            title={
              panInfo.autoCamera
                ? 'Câmera automática ativa — toque para alternar para manual'
                : 'Toque para reativar a câmera automática no personagem mais à frente'
            }
            className={`pointer-events-auto flex items-center gap-2 rounded-full border px-2.5 py-1 shadow-lg backdrop-blur-[2px] cursor-pointer ${
              panInfo.autoCamera
                ? 'border-emerald-400/55 bg-[#121915]/82'
                : 'border-[#c8a15a]/60 bg-[#16110d]/85'
            }`}
          >
            <div className="relative h-1.5 w-32 overflow-hidden rounded-full bg-[#31261b]">
              <div
                className={`absolute top-0 bottom-0 rounded-full ${
                  panInfo.autoCamera
                    ? 'bg-gradient-to-r from-emerald-500 via-emerald-300 to-emerald-500'
                    : 'bg-gradient-to-r from-[#d9a74a] via-[#fef08a] to-[#d9a74a]'
                }`}
                style={{
                  width: `${Math.round(panInfo.visibleFraction * 100)}%`,
                  left: `${Math.round(panInfo.ratio * (1 - panInfo.visibleFraction) * 100)}%`,
                }}
              />
            </div>
            <span
              className={`flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider ${
                panInfo.autoCamera ? 'text-emerald-300' : 'text-[#fef08a]'
              }`}
            >
              <LocateFixed className="h-3 w-3 shrink-0" />
              {panInfo.autoCamera ? 'Auto' : 'Seguir'}
            </span>
          </button>
        </div>
      )}

      {/* Paused Overlay */}
      {hud.phase === 'PAUSED' && !finalReport && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/55">
          <div className="w-72 rounded-lg border-2 border-[#c8a15a] bg-[#1a1511] p-6 text-center shadow-2xl">
            <h2 className="font-display text-lg font-bold tracking-widest text-[#f5d999]">
              COMBATE PAUSADO
            </h2>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                onClick={handleTogglePause}
                aria-label="Continuar Luta"
                title="Continuar Luta"
                className="flex items-center justify-center gap-2 rounded border border-[#f5d999] bg-[#9b691c] py-2.5 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
              >
                <Play className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Continuar Luta</span>
                <span className="sm:hidden">Continuar</span>
              </button>
              <button
                onClick={handleFlee}
                disabled={!canFlee}
                aria-label={
                  arenaBoss
                    ? 'Sair da Arena'
                    : adminMode
                      ? `Fugir para ${mapDef.id}`
                      : canFlee
                        ? `Fugir usando 1 Asa de Mosca (${flyWingCount} disponíveis)`
                        : 'Sem Asa de Mosca para fugir'
                }
                title={
                  arenaBoss
                    ? 'Sair da Arena sem penalidades'
                    : adminMode
                      ? 'Fugir para o mapa (Admin)'
                      : canFlee
                        ? `Consome 1 Asa de Mosca (você tem ${flyWingCount})`
                        : 'Necessário ter 1 Asa de Mosca no inventário para fugir'
                }
                className={`flex items-center justify-center gap-2 rounded border py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  canFlee
                    ? 'border-red-400/50 bg-[#2b1414] text-red-200 hover:bg-red-900/75 cursor-pointer'
                    : 'border-stone-600/45 bg-[#1b1614] text-stone-400 opacity-60 cursor-not-allowed'
                }`}
              >
                <Flag className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">
                  {arenaBoss
                    ? 'Sair da Arena'
                    : adminMode
                      ? `Fugir para ${mapDef.id}`
                      : canFlee
                        ? `Fugir (1 Asa de Mosca • ×${flyWingCount})`
                        : 'Sem Asa de Mosca para fugir'}
                </span>
                <span className="sm:hidden">
                  {arenaBoss
                    ? 'Sair'
                    : adminMode
                      ? 'Fugir'
                      : canFlee
                        ? `Fugir (×${flyWingCount})`
                        : 'Sem Asa'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== POST-BATTLE SUMMARY MODAL (FULL PARTY + HIGH-IMPACT LEVEL UP!) ==================== */}
      {finalReport && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-2 sm:p-4">
          <div className="flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border-2 border-[#c8a15a]/85 bg-[#1a1511] shadow-2xl sm:max-h-[92vh]">
            {/* Banner */}
            <div
              className={`flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2.5 sm:px-5 sm:py-3.5 ${
                finalReport.victory
                  ? 'border-[#f0c774]/45 bg-gradient-to-r from-[#2e2314] via-[#473419] to-[#2e2314]'
                  : finalReport.fled
                    ? 'border-[#c8a15a]/35 bg-[#231d17]'
                    : 'border-red-500/45 bg-gradient-to-r from-[#2e1212] via-[#451717] to-[#2e1212]'
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3">
                {finalReport.victory ? (
                  <Award className="h-6 w-6 shrink-0 text-[#fef08a] sm:h-7 sm:w-7" />
                ) : finalReport.fled ? (
                  <Flag className="h-5 w-5 shrink-0 text-[#e2cfa9] sm:h-6 sm:w-6" />
                ) : (
                  <Skull className="h-6 w-6 shrink-0 text-red-400 sm:h-7 sm:w-7" />
                )}
                <div>
                  <h2 className="font-display text-base font-bold tracking-widest text-[#fff6e5] sm:text-xl">
                    {arenaBoss
                      ? finalReport.victory
                        ? `VITÓRIA NA ARENA ${arenaBoss.category === 'mvp' ? 'MVP' : 'MINIBOSS'}!`
                        : finalReport.fled
                          ? 'RETIRADA DA ARENA'
                          : `DERROTA NA ARENA ${arenaBoss.category === 'mvp' ? 'MVP' : 'MINIBOSS'}`
                      : finalReport.victory
                        ? 'VITÓRIA DA EQUIPE!'
                        : finalReport.fled
                          ? 'FUGA CONCLUÍDA'
                          : 'DERROTA'}
                  </h2>
                  <p className="text-[11px] text-[#cbb89a] sm:text-xs">
                    {arenaBoss
                      ? finalReport.victory
                        ? `${arenaBoss.mobName} derrotado em ${finalReport.durationSec.toFixed(1)}s na Arena.`
                        : finalReport.fled
                          ? 'Você saiu da Arena sem penalidades.'
                          : 'Sua equipe caiu na Arena — sem perda de EXP, sem tempo de espera e sem consumo de recursos.'
                      : finalReport.victory
                        ? `Batalha em ${mapDef.id} (${
                            MAP_DIFFICULTY_META[finalReport.difficulty ?? difficulty].label
                          }) concluída em ${finalReport.durationSec.toFixed(1)}s`
                        : finalReport.fled
                          ? 'Sua equipe recuou para o mapa preservando o HP/SP atual.'
                          : respawnMapDef
                            ? `Toda a equipe caiu e foi enviada de volta ao ponto salvo: ${respawnMapDef.name} (${respawnMapDef.id}).`
                            : 'Toda a equipe caiu. Aguarde 30 segundos para os heróis derrotados se recuperarem.'}
                  </p>
                </div>
              </div>
              {finalReport.monstersDefeated.length > 0 && (
                <div className="hidden text-right text-xs text-[#cbb89a] sm:block">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b896e]">Derrotados</div>
                  <div className="font-bold text-[#fff4de]">
                    {finalReport.monstersDefeated
                      .map((m) => `${m.count}x ${m.name}`)
                      .join(', ')}
                  </div>
                </div>
              )}
            </div>

            {/* Top Action Buttons: Voltar & Repetir (Icon-only on mobile, full labels on sm+!) */}
            <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-[#c8a15a]/30 bg-[#14100c] px-3 py-2 sm:gap-2.5 sm:px-5 sm:py-3">
              <button
                onClick={onExitToMap}
                disabled={isSearchingAgain}
                aria-label={
                  arenaBoss
                    ? 'Voltar à Arena'
                    : respawnMapDef
                      ? `Ir para ${respawnMapDef.name}`
                      : `Voltar para ${mapDef.name}`
                }
                title={
                  arenaBoss
                    ? 'Voltar à Arena'
                    : respawnMapDef
                      ? `Ir para ${respawnMapDef.name} (${respawnMapDef.id})`
                      : `Voltar para ${mapDef.name} (${mapDef.id})`
                }
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#c8a15a]/55 bg-[#241b13] px-3 py-2 text-xs font-bold tracking-wide text-[#f3e1be] transition hover:border-[#f5d999] hover:bg-[#31251a] disabled:opacity-45 cursor-pointer sm:py-3 sm:text-sm"
              >
                <ArrowLeft className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" />
                <span className="hidden flex-wrap items-baseline justify-center gap-1 sm:flex">
                  <span className="truncate">
                    {arenaBoss
                      ? 'Voltar à Arena'
                      : respawnMapDef
                        ? `Ir para ${respawnMapDef.name}`
                        : `Voltar para ${mapDef.name}`}
                  </span>
                  {!arenaBoss && (
                    <span className="font-mono-num text-[10px] font-normal lowercase tracking-normal text-[#a79579]">
                      ({respawnMapDef ? respawnMapDef.id : mapDef.id})
                    </span>
                  )}
                </span>
              </button>

              {(() => {
                const infernoCompletedNow =
                  !arenaBoss &&
                  isInfernoDifficulty(finalReport.difficulty ?? difficulty) &&
                  finalReport.victory;
                const allowReplay = arenaBoss ? true : canExploreAgain && !infernoCompletedNow;
                const replayLabel = arenaBoss
                  ? 'Desafiar Novamente'
                  : isSearchingAgain
                    ? 'Procurando...'
                    : infernoCompletedNow
                      ? 'Desafio Concluído ✓'
                      : allowReplay
                        ? isInfernoDifficulty(finalReport.difficulty ?? difficulty)
                          ? 'Tentar Novamente'
                          : 'Explorar Novamente'
                        : 'Equipe Incapacitada';
                return (
                  <button
                    onClick={onExploreAgain}
                    disabled={!allowReplay || isSearchingAgain}
                    aria-label={replayLabel}
                    title={replayLabel}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border-2 border-[#f7dfa4] bg-gradient-to-b from-[#c48b2d] to-[#875816] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#fff9eb] shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer sm:py-3 sm:text-sm"
                  >
                    {infernoCompletedNow ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300 sm:h-4 sm:w-4" />
                    ) : !allowReplay ? (
                      <Skull className="h-5 w-5 shrink-0 text-red-200 sm:h-4 sm:w-4" />
                    ) : !arenaBoss && isInfernoDifficulty(finalReport.difficulty ?? difficulty) ? (
                      <Flame className={`h-5 w-5 shrink-0 text-orange-200 sm:h-4 sm:w-4 ${isSearchingAgain ? 'animate-pulse' : ''}`} />
                    ) : (
                      <RotateCcw className={`h-5 w-5 shrink-0 sm:h-4 sm:w-4 ${isSearchingAgain ? 'animate-spin' : ''}`} />
                    )}
                    <span className="hidden truncate sm:inline">{replayLabel}</span>
                  </button>
                );
              })()}
            </div>

            <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3 sm:space-y-4 sm:p-5">
              {/* ARENA BOSS REWARD STATUS BANNER */}
              {finalReport.arenaBoss && (
                <div
                  className={`rounded-lg border p-3.5 text-xs ${
                    finalReport.arenaBoss.firstClearReward
                      ? 'border-amber-400/75 bg-gradient-to-r from-[#2c210e] via-[#352610] to-[#1e160b] text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                      : finalReport.arenaBoss.alreadyClaimed
                        ? 'border-sky-400/50 bg-[#101c26] text-sky-100'
                        : 'border-amber-400/45 bg-[#23190f] text-amber-100'
                  }`}
                >
                  <div className="font-extrabold uppercase tracking-wider text-[#fef08a]">
                    {finalReport.arenaBoss.firstClearReward
                      ? `1ª Vitória na Arena ${finalReport.arenaBoss.category === 'mvp' ? 'MVP' : 'Miniboss'} — Recompensa Única (${finalReport.arenaBoss.dropRate}x Drops + EXP) Resgatada!`
                      : finalReport.arenaBoss.alreadyClaimed
                        ? 'Modo Treino (Recompensa Única Já Resgatada)'
                        : `Recompensa Única (${finalReport.arenaBoss.dropRate}x Drops + EXP) Ainda Disponível`}
                  </div>
                  <p className="mt-1 leading-relaxed opacity-90">
                    {finalReport.arenaBoss.firstClearReward
                      ? 'Você obteve a recompensa exclusiva de primeira derrota com taxa de drop 20x e EXP completa! Revanches futuras continuarão liberadas como treino livre (sem novos itens ou EXP).'
                      : finalReport.arenaBoss.alreadyClaimed
                        ? 'Você já recebeu a recompensa única deste chefe anteriormente. É possível enfrentá-lo quantas vezes quiser, mas sem receber itens ou EXP novamente.'
                        : 'Sem penalidades na Arena: derrote este chefe para garantir sua recompensa única de EXP e itens com 20x de drop rate.'}
                  </p>
                </div>
              )}

              {/* DEATH EXP PENALTY SUMMARY (Official Pre-Renewal 1% Base & Job EXP!) */}
              {defeatedMembers.length > 0 && (
                <div className="rounded-lg border border-red-500/60 bg-gradient-to-r from-[#2c1012] via-[#3a1417] to-[#2c1012] p-3.5 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-200">
                      <Skull className="h-4 w-4 text-red-400" />
                      Penalidade de Derrota (-1% Base EXP / -1% Job EXP)
                    </div>
                    {respawnMapDef && (
                      <span className="rounded border border-sky-400/45 bg-sky-950/70 px-2 py-0.5 text-[10px] font-bold text-sky-200">
                        Retorno ao Ponto Salvo: {respawnMapDef.name}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-red-200/80">
                    Regra oficial Pre-Renewal: ao morrer, perde-se 1% da EXP total necessária do nível
                    atual (sem regredir de nível; Aprendizes são isentos).
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {defeatedMembers.map((m) => (
                      <div
                        key={`pen_${m.charId}`}
                        className="flex items-center gap-1.5 rounded border border-red-400/35 bg-[#1b0b0c]/90 px-2.5 py-1 text-[11px]"
                      >
                        <span className="font-extrabold text-white">{m.name}:</span>
                        {m.deathPenaltyExemptNovice ? (
                          <span className="font-semibold text-emerald-300">
                            Isento (Aprendiz — 0% perda)
                          </span>
                        ) : (m.baseExpLost ?? 0) > 0 || (m.jobExpLost ?? 0) > 0 ? (
                          <span className="font-mono-num font-bold text-red-300">
                            -{(m.baseExpLost ?? 0).toLocaleString()} Base EXP • -
                            {(m.jobExpLost ?? 0).toLocaleString()} Job EXP
                          </span>
                        ) : (
                          <span className="font-mono-num text-red-200/75">
                            -0 Base / -0 Job EXP (nível em 0%)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MAP DIFFICULTY MASTERY COMPLETION CELEBRATION BANNER */}
              {finalReport.masteryRewardEarned && (() => {
                const isInfReward = isInfernoDifficulty(finalReport.masteryRewardEarned.difficulty);
                return (
                <div
                  className={`relative overflow-hidden rounded-lg border-2 p-4 ${
                    isInfReward
                      ? 'border-red-400 bg-gradient-to-r from-[#3a0c0c] via-[#581212] to-[#3a0c0c] shadow-[0_0_30px_rgba(239,68,68,0.45)]'
                      : 'border-[#fde047] bg-gradient-to-r from-[#2e2409] via-[#45340d] to-[#2e2409] shadow-[0_0_26px_rgba(250,204,21,0.35)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isInfReward ? (
                        <Flame className="h-5 w-5 fill-orange-400 text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.95)]" />
                      ) : (
                        <Star className="h-5 w-5 fill-[#fde047] text-[#fef08a] drop-shadow-[0_0_8px_rgba(250,204,21,0.9)]" />
                      )}
                      <div>
                        <div className="font-display text-sm font-extrabold tracking-widest text-[#fef08a]">
                          {isInfReward ? 'DESAFIO INFERNO CONCLUÍDO' : 'MAESTRIA CONCLUÍDA'} —{' '}
                          {mapDef.name.toUpperCase()} (
                          {MAP_DIFFICULTY_META[finalReport.masteryRewardEarned.difficulty].label.toUpperCase()})
                        </div>
                        <div className="text-[11px] text-[#e5d2a7]">
                          {isInfReward
                            ? finalReport.masteryRewardEarned.difficulty === 'inferno2'
                              ? 'Sua equipe sobreviveu às 2 hordas de 40 monstros (360°)! Volte ao mapa e abra a Caixa de Recompensa exclusiva!'
                              : 'Sua equipe sobreviveu à horda de 30 monstros 360°! Volte ao mapa e abra a Caixa de Recompensa exclusiva!'
                            : finalReport.masteryRewardEarned.pendingClaim
                              ? 'Você conquistou 1 estrela dourada! Volte ao mapa e clique na Caixa de Presente para coletar sua recompensa!'
                              : 'Você conquistou 1 estrela dourada neste mapa e recebeu a recompensa única!'}
                        </div>
                      </div>
                    </div>
                    {finalReport.masteryRewardEarned.unlockedNextDifficulty && (
                      <span className="flex items-center gap-1 rounded border border-emerald-300/80 bg-emerald-950/85 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200">
                        <Unlock className="h-3.5 w-3.5 text-emerald-300" />
                        Modo{' '}
                        {
                          MAP_DIFFICULTY_META[
                            finalReport.masteryRewardEarned.unlockedNextDifficulty
                          ].label
                        }{' '}
                        Desbloqueado!
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded border border-[#fde047]/30 bg-[#1a1407]/85 px-3 py-2">
                    <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#f0c774]">
                      <Gift className="h-3.5 w-3.5 animate-bounce text-[#fde047]" />
                      {finalReport.masteryRewardEarned.pendingClaim
                        ? 'Aguardando Coleta no Mapa:'
                        : 'Recompensas:'}
                    </span>
                    <span className="font-mono-num rounded border border-amber-400/50 bg-[#2a1f0b] px-2 py-0.5 text-xs font-extrabold text-[#fef08a]">
                      +{finalReport.masteryRewardEarned.reward.zeny.toLocaleString()}z
                    </span>
                    {finalReport.masteryRewardEarned.reward.items.map((rw) => {
                      const item = ITEMS_DB[rw.itemId];
                      if (!item) return null;
                      return (
                        <button
                          type="button"
                          key={`mrew_${rw.itemId}`}
                          onClick={() => {
                            roAudio.playUiOpen();
                            setInspectedDrop({ itemId: rw.itemId, quantity: rw.quantity });
                          }}
                          className="inline-flex items-center gap-1.5 rounded border border-[#c8a15a]/40 bg-[#241b0f] px-2 py-0.5 text-xs transition hover:border-[#fef08a] hover:bg-[#312414] cursor-pointer"
                        >
                          <img
                            src={item.icon}
                            alt={item.name}
                            className="h-4 w-4 [image-rendering:pixelated]"
                          />
                          <span className="font-bold text-[#fff4de]">{item.name}</span>
                          <span className="font-mono-num font-extrabold text-[#fde68a]">
                            x{rw.quantity}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                );
              })()}

              {/* SIMPLIFIED LEVEL UP CELEBRATION BANNER (shows exact level transition, e.g. Base: 2 -> 3) */}
              {leveledUpMembers.length > 0 && (
                <div className="relative overflow-hidden rounded-lg border-2 border-[#fef08a] bg-gradient-to-r from-[#3a2a0b] via-[#543c10] to-[#3a2a0b] px-4 py-3 shadow-[0_0_24px_rgba(254,240,138,0.3)]">
                  <div className="flex items-center justify-center gap-2 text-center">
                    <Sparkles className="h-4 w-4 text-[#fef08a]" />
                    <span className="font-display text-base font-extrabold tracking-[0.16em] text-[#fef08a] drop-shadow">
                      LEVEL UP!
                    </span>
                    <Sparkles className="h-4 w-4 text-[#fef08a]" />
                  </div>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {leveledUpMembers.map((m) => (
                      <div
                        key={m.charId}
                        className="flex flex-wrap items-center justify-center gap-2 rounded border border-[#fef08a]/30 bg-[#1d1508]/80 px-3 py-1.5 text-xs"
                      >
                        <ArrowUpCircle className="h-3.5 w-3.5 shrink-0 text-[#4ade80]" />
                        <span className="font-extrabold text-white">{m.name}</span>
                        {m.baseLevelsGained > 0 && m.expProgress && (
                          <span className="font-mono-num font-bold text-[#fef08a]">
                            Base: {m.expProgress.baseLevelBefore} → {m.expProgress.baseLevelAfter}
                          </span>
                        )}
                        {m.baseLevelsGained > 0 && m.jobLevelsGained > 0 && (
                          <span className="text-[#9b896e]" aria-hidden="true">·</span>
                        )}
                        {m.jobLevelsGained > 0 && m.expProgress && (
                          <span className="font-mono-num font-bold text-[#7dd3fc]">
                            Job: {m.expProgress.jobLevelBefore} → {m.expProgress.jobLevelAfter}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* HIGH-IMPACT NOVICE JOB LV 10 CLASS CHANGE CALLOUT */}
              {noviceJob10Members.length > 0 && (
                <div className="relative overflow-hidden rounded-lg border-2 border-amber-300 bg-gradient-to-r from-[#3f2607] via-[#6b3e0d] to-[#3f2607] p-4 shadow-[0_0_32px_rgba(251,191,36,0.48)]">
                  <div className="flex flex-col items-center justify-center gap-1.5 text-center">
                    <div className="flex items-center gap-2">
                      <Crown className="h-6 w-6 animate-bounce text-[#fef08a] drop-shadow-[0_0_8px_rgba(254,240,138,0.9)]" />
                      <span className="font-display text-base font-black tracking-[0.16em] text-[#fef08a] sm:text-lg drop-shadow">
                        PRONTO PARA MUDAR DE CLASSE!
                      </span>
                      <Crown className="h-6 w-6 animate-bounce text-[#fef08a] drop-shadow-[0_0_8px_rgba(254,240,138,0.9)]" />
                    </div>
                    <p className="max-w-2xl text-xs font-semibold text-[#fff3d1]">
                      {noviceJob10Members.map((m) => m.name).join(', ')}{' '}
                      {noviceJob10Members.length === 1 ? 'atingiu' : 'atingiram'}{' '}
                      <strong className="text-[#fef08a]">Aprendiz Job Lv 10</strong>! Volte ao mapa,
                      distribua os pontos em <strong className="text-sky-200">Basic Skill Lv 9</strong>{' '}
                      e clique em <strong className="text-[#fef08a]">Mudar Classe</strong> para escolher sua
                      1ª Classe (Swordman, Mage, Archer, Acolyte, Thief ou Merchant)!
                    </p>
                  </div>
                </div>
              )}

              {/* Shared Battle Rewards Strip (2 rows on desktop: Combat/Exploration + Base EXP/Job EXP/Zeny) */}
              {(() => {
                const totalBaseExpGained =
                  finalReport.memberReports.length > 0
                    ? finalReport.memberReports.reduce((acc, m) => acc + (m.baseExpGained ?? 0), 0)
                    : finalReport.baseExpGained;
                const totalJobExpGained =
                  finalReport.memberReports.length > 0
                    ? finalReport.memberReports.reduce((acc, m) => acc + (m.jobExpGained ?? 0), 0)
                    : finalReport.jobExpGained;
                return (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Dano Total / DPS</div>
                      <div className="font-mono-num flex items-baseline justify-center gap-1.5">
                        <span className="text-base font-extrabold text-white">
                          {finalReport.damageDealt.toLocaleString()}
                        </span>
                        <span className="text-[11px] font-bold text-[#fb923c]">
                          {formatDps(finalReport.damageDealt, finalReport.durationSec)} DPS
                        </span>
                      </div>
                    </div>
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Dano Recebido</div>
                      <div className="font-mono-num text-base font-extrabold text-red-300">
                        {finalReport.damageTaken.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Exploração</div>
                      <div className="font-mono-num text-base font-extrabold text-[#86efac]">
                        +{finalReport.explorationGained.toLocaleString()} pts
                      </div>
                    </div>
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Base EXP Total</div>
                      <div className="font-mono-num text-base font-extrabold text-[#f5d999]">
                        +{totalBaseExpGained.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Job EXP Total</div>
                      <div className="font-mono-num text-base font-extrabold text-[#7dd3fc]">
                        +{totalJobExpGained.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-2.5 text-center">
                      <div className="text-[10px] uppercase text-[#9b896e]">Zeny</div>
                      <div className="font-mono-num text-base font-extrabold text-[#fde68a]">
                        {finalReport.zenyGained >= 0
                          ? `+${finalReport.zenyGained.toLocaleString()}`
                          : finalReport.zenyGained.toLocaleString()}
                        z
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Dropped Items + Current Shared Inventory Weight */}
              <div className="rounded border border-[#c8a15a]/25 bg-[#130f0c] p-3.5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                    Itens Obtidos ({finalReport.drops.filter((d) => !d.lostDueToWeight).length})
                  </span>
                  <div className="flex items-center gap-2">
                    {finalReport.drops.some((d) => d.lostDueToWeight) && (
                      <span className="rounded bg-red-900/80 px-2 py-0.5 text-[10px] font-bold text-red-200">
                        Inventário Cheio — Drops Perdidos!
                      </span>
                    )}
                    <span
                      className={`font-mono-num flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold ${
                        weightPct >= 90
                          ? 'border-red-500/60 bg-red-950/75 text-red-200'
                          : weightPct >= 50
                            ? 'border-amber-400/50 bg-amber-950/60 text-amber-200'
                            : 'border-[#c8a15a]/35 bg-[#1b1510] text-[#d5c3a4]'
                      }`}
                    >
                      <Backpack className="h-3 w-3" />
                      Peso: {currentWeight} / {maxWeight} ({weightPct}%)
                    </span>
                  </div>
                </div>
                <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#241c15]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      weightPct >= 90
                        ? 'bg-red-500'
                        : weightPct >= 50
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${weightPct}%` }}
                  />
                </div>
                {finalReport.drops.length === 0 ? (
                  <p className="text-xs text-[#8c7b62]">Nenhum item dropou nesta batalha.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {finalReport.drops.map((d, idx) => {
                      const item = ITEMS_DB[d.itemId];
                      if (!item) return null;
                      return (
                        <button
                          type="button"
                          key={`${d.itemId}_${idx}`}
                          onClick={() => {
                            roAudio.playUiOpen();
                            setInspectedDrop({
                              itemId: d.itemId,
                              quantity: d.quantity,
                              extraNote: d.lostDueToWeight
                                ? 'Este item foi perdido pois o inventário estava acima da capacidade de peso.'
                                : d.stolen
                                  ? 'Obtido via habilidade Furto (Steal).'
                                  : undefined,
                            });
                          }}
                          title={`Ver detalhes de ${item.name}`}
                          className={`flex min-h-[38px] items-center gap-2 rounded border px-2.5 py-1.5 text-left text-xs transition cursor-pointer ${
                            d.lostDueToWeight
                              ? 'border-red-500/55 bg-[#261212] opacity-85 hover:border-red-400'
                              : getItemCategorySurfaceClass(item.category)
                          }`}
                        >
                          <img
                            src={item.icon}
                            alt={item.name}
                            className={`h-5 w-5 [image-rendering:pixelated] ${
                              d.lostDueToWeight ? 'grayscale' : ''
                            }`}
                          />
                          <span
                            className={`font-bold ${
                              d.lostDueToWeight
                                ? 'line-through text-red-300'
                                : getItemCategoryNameClass(item.category)
                            }`}
                          >
                            {item.name}
                          </span>
                          <span className="font-mono-num font-bold text-[#fde68a]">
                            x{d.quantity}
                          </span>
                          {d.stolen && (
                            <span className="text-[10px] font-bold text-purple-300">
                              · Furto
                            </span>
                          )}
                          {d.lostDueToWeight && (
                            <span className="text-[10px] font-extrabold text-red-300">
                              · Perdido
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* MAP DIFFICULTY PROGRESS BAR */}
              {finalReport.mapProgressSnapshot && finalReport.mapProgressSnapshot.goal > 0 && (() => {
                const prog = finalReport.mapProgressSnapshot;
                const diffMeta = MAP_DIFFICULTY_META[prog.difficulty];
                const isInf = isInfernoDifficulty(prog.difficulty);
                const isComplete = prog.alreadyCompleted || prog.completedNow || prog.after >= prog.goal;
                const beforePct = Math.max(0, Math.min(100, (prog.before / prog.goal) * 100));
                const afterPct = isComplete
                  ? 100
                  : Math.max(0, Math.min(100, (prog.after / prog.goal) * 100));
                const barGradient = isInf
                  ? 'from-red-700 via-red-500 to-amber-400'
                  : prog.difficulty === 'insane'
                    ? 'from-purple-700 via-fuchsia-500 to-amber-300'
                    : prog.difficulty === 'hard'
                      ? 'from-orange-700 via-orange-500 to-amber-300'
                      : prog.difficulty === 'medium'
                        ? 'from-amber-600 via-yellow-500 to-amber-200'
                        : 'from-emerald-700 via-emerald-500 to-emerald-300';
                const borderColor = isInf
                  ? 'border-red-500/45 bg-[#1c0d0e]'
                  : isComplete
                    ? 'border-[#f0c774]/50 bg-[#1a150c]'
                    : 'border-[#c8a15a]/30 bg-[#130f0c]';

                return (
                  <div className={`rounded-lg border px-3.5 py-2.5 ${borderColor}`}>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        {isInf ? (
                          <Flame className="h-4 w-4 text-red-400" />
                        ) : (
                          <Compass className="h-4 w-4 text-[#f0c774]" />
                        )}
                        <span className="font-bold text-[#fff4de]">
                          {isInf
                            ? `Desafio do Mapa — ${mapDef.name}`
                            : `Monstros Derrotados — ${mapDef.name}`}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.2 text-[10px] font-extrabold uppercase ${
                            isInf
                              ? 'border-red-400/60 bg-red-950/80 text-red-200'
                              : 'border-[#c8a15a]/40 bg-[#241c13] text-[#f5d999]'
                          }`}
                        >
                          {diffMeta.label}
                        </span>
                      </div>
                      <div className="font-mono-num flex items-center gap-2 text-xs font-extrabold">
                        {prog.gained > 0 && !prog.alreadyCompleted && (
                          <span className="rounded bg-emerald-950/80 px-1.5 py-0.5 text-[10px] text-emerald-300">
                            {isInf
                              ? `+${prog.gained}`
                              : `+${prog.gained} ${prog.gained === 1 ? 'monstro' : 'monstros'}`}
                          </span>
                        )}
                        {isComplete ? (
                          <span className="text-[#fef08a]">
                            {isInf
                              ? 'Desafio Concluído ✓ (100%)'
                              : `Concluído ✓ (${prog.goal}/${prog.goal} monstros)`}
                          </span>
                        ) : (
                          <span className="text-[#fff4de]">
                            {prog.after} / {prog.goal} monstros{' '}
                            <span className="text-[#cbb89a]">({Math.floor(afterPct)}%)</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="relative h-3 w-full overflow-hidden rounded-full border border-[#c8a15a]/25 bg-[#0b0907]">
                      {/* Total progress after this battle */}
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${barGradient}`}
                        style={{ width: `${afterPct}%` }}
                      />
                      {/* Highlight overlay for the segment gained in this battle */}
                      {afterPct > beforePct && (
                        <div
                          className="absolute inset-y-0 bg-white/35"
                          style={{
                            left: `${beforePct}%`,
                            width: `${afterPct - beforePct}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* FULL PARTY MEMBER BREAKDOWN (Every hero's stats + Base/Job EXP bars!) */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d6be93]">
                    <Swords className="h-3.5 w-3.5 text-[#f0c774]" />
                    Desempenho da Equipe ({finalReport.memberReports.length})
                  </span>
                  {finalReport.memberReports.length > 1 && (
                    <span className="text-[10px] font-semibold text-emerald-300">
                      Bônus de Grupo RO: +{20 * (finalReport.memberReports.length - 1)}% EXP
                    </span>
                  )}
                </div>

                <div
                  className={`grid gap-3 ${
                    sortedMemberReports.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
                  }`}
                >
                  {sortedMemberReports.map((m) => {
                    const leveledUp = m.baseLevelsGained > 0 || m.jobLevelsGained > 0;
                    const ep = m.expProgress;

                    const baseLeveled = ep ? ep.baseLevelAfter > ep.baseLevelBefore : false;
                    const baseReq = ep ? Math.max(1, ep.baseReqAfter) : 1;
                    const baseLost = m.baseExpLost ?? 0;
                    const baseBeforePct = !ep
                      ? 0
                      : baseLeveled
                        ? 0
                        : Math.min(100, (ep.baseExpBefore / baseReq) * 100);
                    const baseAfterPct = !ep
                      ? 0
                      : Math.min(100, (ep.baseExpAfter / baseReq) * 100);
                    const baseGainPct = Math.max(0, baseAfterPct - baseBeforePct);
                    const baseLostPct = baseLost > 0 ? Math.max(0, baseBeforePct - baseAfterPct) : 0;

                    const jobMaxed = ep ? ep.jobReqAfter === 0 : false;
                    const jobLeveled = ep ? ep.jobLevelAfter > ep.jobLevelBefore : false;
                    const jobReq = ep ? Math.max(1, ep.jobReqAfter) : 1;
                    const jobLost = m.jobExpLost ?? 0;
                    const jobBeforePct = !ep
                      ? 0
                      : jobMaxed
                        ? 100
                        : jobLeveled
                          ? 0
                          : Math.min(100, (ep.jobExpBefore / jobReq) * 100);
                    const jobAfterPct = !ep
                      ? 0
                      : jobMaxed
                        ? 100
                        : Math.min(100, (ep.jobExpAfter / jobReq) * 100);
                    const jobGainPct = jobMaxed ? 0 : Math.max(0, jobAfterPct - jobBeforePct);
                    const jobLostPct =
                      !jobMaxed && jobLost > 0 ? Math.max(0, jobBeforePct - jobAfterPct) : 0;

                    const dmgSharePct =
                      reportTotalDamage > 0
                        ? Math.round((m.damageDealt / reportTotalDamage) * 100)
                        : 0;
                    const dmgBarPct =
                      m.damageDealt > 0
                        ? Math.max(5, Math.round((m.damageDealt / reportMaxDamage) * 100))
                        : 0;

                    return (
                      <div
                        key={m.charId}
                        className={`rounded-md border p-3.5 transition ${
                          leveledUp
                            ? 'border-2 border-[#fef08a] bg-gradient-to-b from-[#2c2210] to-[#17120c] shadow-[0_0_20px_rgba(254,240,138,0.2)]'
                            : m.alive
                              ? 'border-[#c8a15a]/30 bg-[#130f0c]'
                              : 'border-red-500/40 bg-[#1c1010]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-[#c8a15a]/45 bg-[#120e0b]">
                              <HeroSpritePreview
                                job={m.job}
                                gender={m.gender}
                                hairStyle={m.hairStyle}
                                hairColor={m.hairColor}
                                headTopId={characters.find((c) => c.id === m.charId)?.equipment.headTop}
                                headMidId={characters.find((c) => c.id === m.charId)?.equipment.headMid}
                                headLowId={characters.find((c) => c.id === m.charId)?.equipment.headLow}
                                width={48}
                                height={48}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-sm font-extrabold text-[#fff6e5]">
                                  {m.name}
                                </span>
                                {leveledUp && (
                                  <span className="shrink-0 rounded bg-[#fef08a] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#261a05]">
                                    LEVEL UP!
                                  </span>
                                )}
                                {(m.job === 'novice' || m.job === 'high_novice') &&
                                  (ep?.jobLevelAfter ?? 0) >= 10 && (
                                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-200 bg-gradient-to-r from-amber-500 to-yellow-500 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#261a05] shadow-[0_0_10px_rgba(250,204,21,0.75)] animate-pulse">
                                      <Crown className="h-2.5 w-2.5" />
                                      JOB 10 • MUDAR CLASSE!
                                    </span>
                                  )}
                                {isNormalSecondJob(m.job) &&
                                  (ep?.baseLevelAfter ?? 0) >= 99 &&
                                  (ep?.jobLevelAfter ?? 0) >= 50 && (
                                    <span className="inline-flex shrink-0 items-center gap-0.5 rounded border border-fuchsia-200 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-[0_0_12px_rgba(217,70,239,0.75)] animate-pulse">
                                      <Crown className="h-2.5 w-2.5" />
                                      LV 99/50 • RENASCER!
                                    </span>
                                  )}
                                {!m.alive && (
                                  <span className="shrink-0 rounded bg-red-900/80 px-1.5 py-0.5 text-[9px] font-bold text-red-200">
                                    KO
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-semibold text-[#f0c774]">
                                {JOB_META[m.job].name} • HP {m.endingHp}/{m.maxHp} • SP {m.endingSp}/{m.maxSp}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Individual Combat Stats */}
                        <div className="mt-2.5 grid grid-cols-4 gap-2 rounded bg-[#0f0c09]/80 px-2.5 py-1.5 text-[11px]">
                          <div>
                            <div className="text-[9px] uppercase text-[#8f7e65]">Dano</div>
                            <div className="font-mono-num font-bold text-white">
                              {m.damageDealt.toLocaleString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-[#8f7e65]">Cura</div>
                            <div
                              className={`font-mono-num font-bold ${
                                (m.healingDone ?? 0) > 0 ? 'text-emerald-300' : 'text-[#736450]'
                              }`}
                            >
                              {(m.healingDone ?? 0) > 0
                                ? `+${(m.healingDone ?? 0).toLocaleString()}`
                                : '0'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-[#8f7e65]">Recebido</div>
                            <div className="font-mono-num font-bold text-red-300">
                              {m.damageTaken.toLocaleString()}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-[#8f7e65]">Hits / Crits</div>
                            <div className="font-mono-num font-bold text-[#fde047]">
                              {m.hitsLanded} / {m.critsLanded}
                            </div>
                          </div>
                        </div>

                        {/* Individual Base & Job EXP Progress Bars (Base Lv -> Job Lv -> Barra de Dano!) */}
                        {ep && (
                          <div className="mt-2.5 space-y-2">
                            {/* Base EXP */}
                            <div>
                              <div className="mb-0.5 flex items-center justify-between text-[11px]">
                                <span className="font-bold text-[#f5d999]">
                                  Base Lv {ep.baseLevelAfter}
                                  {baseLeveled && (
                                    <span className="ml-1.5 font-mono-num text-[10px] font-black text-emerald-300">
                                      ({ep.baseLevelBefore} → {ep.baseLevelAfter})
                                    </span>
                                  )}
                                  {m.expPenaltyPct !== undefined && m.expPenaltyPct < 100 && (
                                    <span
                                      title="Penalidade de EXP por diferença de nível entre personagem e monstros"
                                      className="ml-1.5 font-mono-num text-[10px] font-bold text-amber-300"
                                    >
                                      · {m.expPenaltyPct}% EXP
                                    </span>
                                  )}
                                </span>
                                <span className="font-mono-num text-[10px] text-[#d5c3a4]">
                                  {ep.baseExpAfter}/{ep.baseReqAfter}{' '}
                                  {m.baseExpGained > 0 && (
                                    <span className="font-extrabold text-[#4ade80]">
                                      (+{m.baseExpGained})
                                    </span>
                                  )}
                                  {baseLost > 0 && (
                                    <span className="ml-1 font-extrabold text-red-400">
                                      (-{baseLost})
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="flex h-2.5 w-full overflow-hidden rounded-sm bg-[#271e15]">
                                {baseLostPct > 0 ? (
                                  <>
                                    {baseAfterPct > 0 && (
                                      <div
                                        className="h-full bg-[#d97706]"
                                        style={{ width: `${baseAfterPct}%` }}
                                      />
                                    )}
                                    <div
                                      className="h-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)]"
                                      style={{ width: `${Math.max(1.5, baseLostPct)}%` }}
                                    />
                                  </>
                                ) : (
                                  <>
                                    {baseBeforePct > 0 && (
                                      <div
                                        className="h-full bg-[#d97706]"
                                        style={{ width: `${baseBeforePct}%` }}
                                      />
                                    )}
                                    {baseGainPct > 0 && (
                                      <div
                                        className="h-full bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)]"
                                        style={{ width: `${baseGainPct}%` }}
                                      />
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Job EXP */}
                            <div>
                              <div className="mb-0.5 flex items-center justify-between text-[11px]">
                                <span className="font-bold text-[#7dd3fc]">
                                  Job Lv {ep.jobLevelAfter}
                                  {jobLeveled && (
                                    <span className="ml-1.5 font-mono-num text-[10px] font-black text-sky-200">
                                      ({ep.jobLevelBefore} → {ep.jobLevelAfter})
                                    </span>
                                  )}
                                </span>
                                <span className="font-mono-num text-[10px] text-[#d5c3a4]">
                                  {jobMaxed ? 'MAX' : `${ep.jobExpAfter}/${ep.jobReqAfter}`}{' '}
                                  {m.jobExpGained > 0 && (
                                    <span className="font-extrabold text-[#fde047]">
                                      (+{m.jobExpGained})
                                    </span>
                                  )}
                                  {jobLost > 0 && (
                                    <span className="ml-1 font-extrabold text-red-400">
                                      (-{jobLost})
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="flex h-2.5 w-full overflow-hidden rounded-sm bg-[#121e30]">
                                {jobLostPct > 0 ? (
                                  <>
                                    {jobAfterPct > 0 && (
                                      <div
                                        className="h-full bg-[#0284c7]"
                                        style={{ width: `${jobAfterPct}%` }}
                                      />
                                    )}
                                    <div
                                      className="h-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.85)]"
                                      style={{ width: `${Math.max(1.5, jobLostPct)}%` }}
                                    />
                                  </>
                                ) : (
                                  <>
                                    {jobBeforePct > 0 && (
                                      <div
                                        className="h-full bg-[#0284c7]"
                                        style={{ width: `${jobBeforePct}%` }}
                                      />
                                    )}
                                    {jobGainPct > 0 && (
                                      <div
                                        className="h-full bg-[#fde047] shadow-[0_0_8px_rgba(253,224,71,0.8)]"
                                        style={{ width: `${jobGainPct}%` }}
                                      />
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Per-Character Damage Bar */}
                        <div className="mt-2.5">
                          <div className="mb-0.5 flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#fca5a5]">
                              <Swords className="h-2.5 w-2.5 text-[#f97316]" />
                              Barra de Dano
                            </span>
                            <span className="font-mono-num flex items-center gap-1.5 font-bold text-[#fff4de]">
                              <span>{m.damageDealt.toLocaleString()}</span>
                              <span className="text-[10px] font-bold text-[#fb923c]">
                                {formatDps(m.damageDealt, finalReport.durationSec)} DPS
                              </span>
                              <span className="text-[#f0c774]">({dmgSharePct}%)</span>
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-sm bg-[#291712]">
                            <div
                              className="h-full bg-gradient-to-r from-[#ea580c] to-[#facc15] transition-all duration-300"
                              style={{ width: `${dmgBarPct}%` }}
                            />
                          </div>
                        </div>

                        {/* Per-Character Healing Bar (shown when party performed healing) */}
                        {reportTotalHealing > 0 && (() => {
                          const memberHeal = m.healingDone ?? 0;
                          const healSharePct = Math.round((memberHeal / reportTotalHealing) * 100);
                          const healBarPct =
                            memberHeal > 0
                              ? Math.max(5, Math.round((memberHeal / reportMaxHealing) * 100))
                              : 0;
                          return (
                            <div className="mt-2">
                              <div className="mb-0.5 flex items-center justify-between text-[10px]">
                                <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-emerald-300">
                                  <Heart className="h-2.5 w-2.5 text-emerald-400" />
                                  Cura Realizada
                                </span>
                                <span className="font-mono-num flex items-center gap-1.5 font-bold text-emerald-200">
                                  <span>{memberHeal > 0 ? `+${memberHeal.toLocaleString()}` : '0'}</span>
                                  <span className="text-emerald-400/80">({healSharePct}%)</span>
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-sm bg-[#0f2419]">
                                <div
                                  className="h-full bg-gradient-to-r from-emerald-600 to-emerald-300 transition-all duration-300"
                                  style={{ width: `${healBarPct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clickable Dropped Item Details Popup */}
      <ItemDetailModal
        itemId={inspectedDrop?.itemId ?? null}
        quantity={inspectedDrop?.quantity}
        extraNote={inspectedDrop?.extraNote}
        onClose={() => setInspectedDrop(null)}
      />
    </div>
  );
}
