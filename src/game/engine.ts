import { roAudio } from './audio';
import {
  TEAM_BUILDS,
  SKILLS,
  calcTotalStatPointsUsed,
  computeDerivedStats,
  getElementalMultiplier,
  getStatPointBudget,
} from './roData';
import { drawROUnit, getFalconSprite, preloadOfficialSprites } from './spriteRenderer';
import {
  BaseStats,
  ElementType,
  FloatingText,
  FloatingTextStyle,
  GamePhase,
  GroundZone,
  HudSnapshot,
  Particle,
  Projectile,
  SlashEffect,
  StatusEffectType,
  TeamId,
  UnitHudSummary,
  UnitState,
} from './types';

export const ARENA_BG_URL = './src/assets/images/ro_izlude_center_plaza_1796440860761.jpg';

// Exact normalized coordinates of the open white cobblestone plaza in front of Izlude's center gazebo
const FLOOR_CORNERS = {
  tl: { x: 0.20, y: 0.43 }, // (-10, -10) upper-left cobblestone plaza
  tr: { x: 0.80, y: 0.43 }, // (+10, -10) upper-right cobblestone plaza
  br: { x: 0.85, y: 0.86 }, // (+10, +10) lower-right cobblestone plaza
  bl: { x: 0.15, y: 0.86 }, // (-10, +10) lower-left cobblestone plaza
};

const ARENA_HALF = 9.4; // keep units cleanly inside stone parapet

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

export class ROArenaEngine {
  public phase: GamePhase = 'TITLE';
  public units: UnitState[] = [];
  public zones: GroundZone[] = [];
  public projectiles: Projectile[] = [];
  public floatingTexts: FloatingText[] = [];
  public particles: Particle[] = [];
  public slashes: SlashEffect[] = [];
  public elapsedTime = 0;
  public visualTime = 0;
  public winner: TeamId | null = null;
  public selectedUnitId: string | null = null;

  private recentEvents: { id: number; text: string; team: TeamId }[] = [];
  private eventSeq = 1;

  // Game feel: hitstop & camera shake
  private hitstopTimer = 0;
  private shakeIntensity = 0;

  // Background image
  private bgImage: HTMLImageElement | null = null;
  private bgLoaded = false;

  // Cached viewport transform for click hit-testing
  private viewW = 1280;
  private viewH = 720;
  private imgDrawX = 0;
  private imgDrawY = 0;
  private imgDrawW = 1280;
  private imgDrawH = 720;

  constructor() {
    this.loadBackground();
    preloadOfficialSprites();
    this.reset('TITLE');
  }

  private loadBackground(): void {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      this.bgLoaded = true;
    };
    img.src = ARENA_BG_URL;
    this.bgImage = img;
  }

  public reset(targetPhase: GamePhase = 'TITLE'): void {
    this.phase = targetPhase;
    this.elapsedTime = 0;
    this.winner = null;
    this.zones = [];
    this.projectiles = [];
    this.floatingTexts = [];
    this.particles = [];
    this.slashes = [];
    this.recentEvents = [];
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;

    this.units = TEAM_BUILDS.map((bp) => {
      const derived = computeDerivedStats(bp);
      const u: UnitState = {
        id: bp.id,
        blueprint: bp,
        team: bp.team,
        job: bp.job,
        name: bp.name,
        x: bp.spawnPos.x,
        y: bp.spawnPos.y,
        vx: 0,
        vy: 0,
        facing: bp.team === 1 ? 1 : -1,
        hp: derived.maxHp,
        maxHp: derived.maxHp,
        sp: derived.maxSp,
        maxSp: derived.maxSp,
        baseDerived: derived,
        derived: { ...derived },
        alive: true,
        pose: 'idle',
        poseTimer: 0,
        poseDuration: 0,
        animTime: Math.random() * 4,
        attackTimer: randRange(0.2, 0.55),
        globalDelay: randRange(0.15, 0.45),
        aiThinkTimer: randRange(0.05, 0.2),
        cooldowns: {},
        statuses: {},
        casting: null,
        devotionMasterId: null,
        devotionTargets: [],
        hitFlash: 0,
        spRegenTimer: 0,
        targetId: null,
        moveGoal: null,
        damageDealt: 0,
        damageTaken: 0,
        healingDone: 0,
        kills: 0,
        skillsCast: 0,
      };
      if (bp.job === 'sniper') {
        u.falconPos = {
          x: bp.spawnPos.x - 1.0,
          y: bp.spawnPos.y - 1.0,
          diving: false,
          diveTimer: 0,
        };
      }
      return u;
    });
  }

  public startMatch(): void {
    roAudio.unlock();
    roAudio.playStart();
    if (this.phase === 'VICTORY') {
      this.reset('PLAYING');
    } else {
      this.phase = 'PLAYING';
    }
  }

  public setPaused(paused: boolean): void {
    if (this.phase === 'PLAYING' && paused) {
      this.phase = 'PAUSED';
    } else if (this.phase === 'PAUSED' && !paused) {
      this.phase = 'PLAYING';
    }
  }

  public restartMatch(): void {
    roAudio.unlock();
    roAudio.playStart();
    this.reset('PLAYING');
  }

  public selectUnitAtScreen(clientX: number, clientY: number, rect: DOMRect): string | null {
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best: UnitState | null = null;
    let bestDist = 48;
    for (const u of this.units) {
      const s = this.cellToScreen(u.x, u.y);
      const d = Math.hypot(px - s.x, py - (s.y - 48 * s.scale));
      if (d < bestDist) {
        bestDist = d;
        best = u;
      }
    }
    this.selectedUnitId = best ? (best.id === this.selectedUnitId ? null : best.id) : null;
    return this.selectedUnitId;
  }

  // ==================== PROJECTION ====================

  private updateViewportMetrics(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    const imgAspect = 16 / 9;
    const viewAspect = w / Math.max(1, h);
    if (viewAspect > imgAspect) {
      this.imgDrawW = w;
      this.imgDrawH = w / imgAspect;
      this.imgDrawX = 0;
      this.imgDrawY = (h - this.imgDrawH) * 0.5;
    } else {
      this.imgDrawH = h;
      this.imgDrawW = h * imgAspect;
      this.imgDrawX = (w - this.imgDrawW) * 0.5;
      this.imgDrawY = 0;
    }
  }

  public cellToScreen(cx: number, cy: number): { x: number; y: number; scale: number } {
    const u = (cx + 10) / 20; // 0..1
    const v = (cy + 10) / 20; // 0..1

    const topX = FLOOR_CORNERS.tl.x + (FLOOR_CORNERS.tr.x - FLOOR_CORNERS.tl.x) * u;
    const topY = FLOOR_CORNERS.tl.y + (FLOOR_CORNERS.tr.y - FLOOR_CORNERS.tl.y) * u;
    const botX = FLOOR_CORNERS.bl.x + (FLOOR_CORNERS.br.x - FLOOR_CORNERS.bl.x) * u;
    const botY = FLOOR_CORNERS.bl.y + (FLOOR_CORNERS.br.y - FLOOR_CORNERS.bl.y) * u;

    const nx = topX + (botX - topX) * v;
    const ny = topY + (botY - topY) * v;

    const sx = this.imgDrawX + nx * this.imgDrawW;
    const sy = this.imgDrawY + ny * this.imgDrawH;

    // Gentle isometric depth scale (slightly smaller near back wall, larger near foreground)
    const baseScale = this.imgDrawW / 1420;
    const depthScale = 0.86 + ny * 0.28;
    return { x: sx, y: sy, scale: baseScale * depthScale };
  }

  // ==================== UPDATE LOOP ====================

  public update(rawDt: number): void {
    const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(rawDt, 0.05)) : 0;
    this.visualTime += dt;

    // Even on Title screen, animate idle breathing, Lv99 auras, and Sniper's orbiting Falcon
    if (this.phase === 'TITLE') {
      for (const u of this.units) {
        u.animTime += dt;
        this.updateFalcon(u, dt);
      }
      return;
    }

    if (this.phase === 'PAUSED') return;

    // Decaying camera shake
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
    }

    // Update particles & floating combat numbers even during Victory celebration
    this.updateVisualFX(dt);

    if (this.phase !== 'PLAYING') return;

    // Brief hitstop on massive crits / Lex Aeterna bursts
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      return;
    }

    this.elapsedTime += dt;

    // 1. Update unit statuses, derived stats, SP regen, cast bars, movement, and AI
    for (const u of this.units) {
      u.animTime += dt;
      if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt);

      if (!u.alive) {
        u.pose = 'dead';
        continue;
      }

      this.updateStatuses(u, dt);
      this.recomputeUnitDerived(u);
      this.updateCooldowns(u, dt);
      this.updateFalcon(u, dt);

      // Gentle classic RO SP natural recovery so battles stay action-packed
      u.spRegenTimer += dt;
      if (u.spRegenTimer >= 2.0) {
        u.spRegenTimer = 0;
        const regen = Math.round(14 + u.blueprint.baseStats.int * 0.45);
        u.sp = Math.min(u.maxSp, u.sp + regen);
      }

      if (u.globalDelay > 0) u.globalDelay = Math.max(0, u.globalDelay - dt);
      if (u.attackTimer > 0) u.attackTimer = Math.max(0, u.attackTimer - dt);
      if (u.poseTimer > 0) {
        u.poseTimer -= dt;
        if (u.poseTimer <= 0 && !u.casting) u.pose = 'idle';
      }

      // Check crowd control (Freeze / Stun)
      const isIncapacitated = Boolean(u.statuses.freeze || u.statuses.stun);
      if (isIncapacitated) {
        u.casting = null;
        u.vx = 0;
        u.vy = 0;
        u.pose = 'hurt';
        continue;
      }

      // Process active skill casting
      if (u.casting) {
        u.pose = 'cast';
        u.casting.elapsed += dt;
        if (u.casting.elapsed >= u.casting.duration) {
          const castFinished = u.casting;
          u.casting = null;
          this.executeSkill(u, castFinished.skillId, castFinished.targetId, castFinished.targetPos);
        }
        continue;
      }

      // Tactical AI decision tick
      u.aiThinkTimer -= dt;
      if (u.aiThinkTimer <= 0) {
        u.aiThinkTimer = randRange(0.14, 0.24);
        this.runUnitAI(u);
      }

      // Movement execution (blocked if caught in Sniper's Ankle Snare)
      if (!u.statuses.ankleSnare && u.moveGoal) {
        const dx = u.moveGoal.x - u.x;
        const dy = u.moveGoal.y - u.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.22) {
          const speed = u.derived.moveSpeed * (u.statuses.cloaking ? 1.32 : 1.0);
          u.vx = (dx / d) * speed;
          u.vy = (dy / d) * speed;
          u.x = clamp(u.x + u.vx * dt, -ARENA_HALF, ARENA_HALF);
          u.y = clamp(u.y + u.vy * dt, -ARENA_HALF, ARENA_HALF);
          u.facing = dx >= 0 ? 1 : -1;
          if (u.poseTimer <= 0) u.pose = 'walk';
        } else {
          u.vx = 0;
          u.vy = 0;
          u.moveGoal = null;
          if (u.poseTimer <= 0) u.pose = 'idle';
        }
      } else {
        u.vx = 0;
        u.vy = 0;
        if (u.poseTimer <= 0 && u.pose === 'walk') u.pose = 'idle';
      }
    }

    // Soft separation so units don't stack directly on top of one another
    this.resolveUnitSeparation(dt);

    // 2. Update ground zones (Storm Gust, LoV, Sanctuary, Pneuma, Safety Wall, Ankle Snare, Grand Cross)
    this.updateGroundZones(dt);

    // 3. Update projectiles
    this.updateProjectiles(dt);

    // 4. Check victory condition
    const t1Alive = this.units.some((u) => u.team === 1 && u.alive);
    const t2Alive = this.units.some((u) => u.team === 2 && u.alive);
    if (!t1Alive || !t2Alive) {
      this.winner = t1Alive ? 1 : 2;
      this.phase = 'VICTORY';
      roAudio.playVictory();
    }
  }

  private resolveUnitSeparation(dt: number): void {
    const aliveUnits = this.units.filter((u) => u.alive);
    for (let i = 0; i < aliveUnits.length; i++) {
      for (let j = i + 1; j < aliveUnits.length; j++) {
        const a = aliveUnits[i];
        const b = aliveUnits[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minSep = 1.45;
        if (d > 0.001 && d < minSep) {
          const push = (minSep - d) * 3.5 * dt;
          const nx = dx / d;
          const ny = dy / d;
          if (!a.statuses.ankleSnare) {
            a.x = clamp(a.x - nx * push, -ARENA_HALF, ARENA_HALF);
            a.y = clamp(a.y - ny * push, -ARENA_HALF, ARENA_HALF);
          }
          if (!b.statuses.ankleSnare) {
            b.x = clamp(b.x + nx * push, -ARENA_HALF, ARENA_HALF);
            b.y = clamp(b.y + ny * push, -ARENA_HALF, ARENA_HALF);
          }
        }
      }
    }
  }

  private updateFalcon(u: UnitState, dt: number): void {
    if (!u.falconPos) return;
    if (u.falconPos.diving && u.falconPos.diveTarget) {
      u.falconPos.diveTimer += dt;
      const dx = u.falconPos.diveTarget.x - u.falconPos.x;
      const dy = u.falconPos.diveTarget.y - u.falconPos.y;
      u.falconPos.x += dx * Math.min(1, dt * 11);
      u.falconPos.y += dy * Math.min(1, dt * 11);
      if (u.falconPos.diveTimer > 0.42) {
        u.falconPos.diving = false;
        u.falconPos.diveTarget = undefined;
      }
    } else {
      const orbitAngle = this.visualTime * 2.2;
      const targetX = u.x - u.facing * 1.15 + Math.cos(orbitAngle) * 0.45;
      const targetY = u.y - 0.9 + Math.sin(orbitAngle) * 0.35;
      u.falconPos.x += (targetX - u.falconPos.x) * Math.min(1, dt * 5);
      u.falconPos.y += (targetY - u.falconPos.y) * Math.min(1, dt * 5);
    }
  }

  private updateStatuses(u: UnitState, dt: number): void {
    const keys = Object.keys(u.statuses) as StatusEffectType[];
    for (const key of keys) {
      const st = u.statuses[key];
      if (!st) continue;
      st.remaining -= dt;

      // Poison DoT ticks
      if (key === 'poison' && u.alive) {
        st.tickTimer = (st.tickTimer ?? 0) + dt;
        if (st.tickTimer >= 1.5) {
          st.tickTimer = 0;
          const poisonDmg = Math.max(95, Math.round(u.maxHp * 0.025));
          u.hp = Math.max(1, u.hp - poisonDmg); // Classic RO poison doesn't kill below 1 HP? Actually in PvP let it hurt heavily down to 15%
          this.spawnFloatingText(`${poisonDmg}`, u.x, u.y, 'poison', 0.95);
          u.damageTaken += poisonDmg;
          const src = st.sourceId ? this.units.find((x) => x.id === st.sourceId) : null;
          if (src) src.damageDealt += poisonDmg;
        }
      }

      if (st.remaining <= 0) {
        delete u.statuses[key];
      }
    }

    // Validate Paladin Devotion range
    if (u.devotionMasterId) {
      const master = this.units.find((x) => x.id === u.devotionMasterId);
      if (!master || !master.alive || dist(u.x, u.y, master.x, master.y) > 10.5) {
        u.devotionMasterId = null;
      }
    }
  }

  private recomputeUnitDerived(u: UnitState): void {
    const bonus: Partial<BaseStats> = {};
    let aspdMult = 1;
    let moveSpeedMult = 1;
    let atkMult = 1;
    let fleeBonus = 0;
    let critBonus = 0;
    let defMult = 1;

    if (u.statuses.blessing) {
      bonus.str = (bonus.str ?? 0) + 10;
      bonus.int = (bonus.int ?? 0) + 10;
      bonus.dex = (bonus.dex ?? 0) + 10;
    }
    if (u.statuses.increaseAgi) {
      bonus.agi = (bonus.agi ?? 0) + 12;
      moveSpeedMult *= 1.25;
      aspdMult *= 1.1;
    }
    if (u.statuses.trueSight) {
      bonus.str = (bonus.str ?? 0) + 5;
      bonus.agi = (bonus.agi ?? 0) + 5;
      bonus.vit = (bonus.vit ?? 0) + 5;
      bonus.int = (bonus.int ?? 0) + 5;
      bonus.dex = (bonus.dex ?? 0) + 5;
      bonus.luk = (bonus.luk ?? 0) + 5;
      atkMult *= 1.2;
      critBonus += 10;
    }
    if (u.statuses.windWalk) {
      moveSpeedMult *= 1.18;
      fleeBonus += 15;
    }
    if (u.statuses.twoHandQuicken) {
      aspdMult *= 1.38;
    }
    if (u.statuses.provoke) {
      defMult *= 0.6;
      atkMult *= 1.12;
    }

    u.derived = computeDerivedStats(u.blueprint, bonus, {
      aspdMult,
      moveSpeedMult,
      atkMult,
      fleeBonus,
      critBonus,
      defMult,
    });
  }

  private updateCooldowns(u: UnitState, dt: number): void {
    for (const key of Object.keys(u.cooldowns)) {
      u.cooldowns[key] = Math.max(0, u.cooldowns[key] - dt);
    }
  }

  // ==================== TACTICAL CLASS AI ====================

  private canUseSkill(u: UnitState, skillId: string): boolean {
    const sk = SKILLS[skillId];
    if (!sk) return false;
    if (u.globalDelay > 0) return false;
    if ((u.cooldowns[skillId] ?? 0) > 0) return false;
    if (u.sp < sk.spCost) return false;
    return true;
  }

  private beginSkill(
    u: UnitState,
    skillId: string,
    targetId: string | null,
    targetPos?: { x: number; y: number }
  ): boolean {
    const sk = SKILLS[skillId];
    if (!sk || !this.canUseSkill(u, skillId)) return false;

    const targetUnit = targetId ? this.units.find((x) => x.id === targetId) : null;
    const pos = targetPos ?? (targetUnit ? { x: targetUnit.x, y: targetUnit.y } : { x: u.x, y: u.y });

    // Face target
    if (Math.abs(pos.x - u.x) > 0.1) {
      u.facing = pos.x >= u.x ? 1 : -1;
    }

    // Break cloaking on skill use (except cloaking & grimtooth)
    if (skillId !== 'cloaking' && skillId !== 'grimtooth' && u.statuses.cloaking) {
      delete u.statuses.cloaking;
    }

    const castDur = sk.castTime > 0 ? Math.max(0.25, sk.castTime * u.derived.castTimeMultiplier) : 0;

    if (castDur > 0) {
      u.moveGoal = null;
      u.casting = {
        skillId,
        skillName: sk.name,
        targetId,
        targetPos: pos,
        elapsed: 0,
        duration: castDur,
      };
      u.pose = 'cast';
      return true;
    }

    this.executeSkill(u, skillId, targetId, pos);
    return true;
  }

  private runUnitAI(u: UnitState): void {
    const enemies = this.units.filter((x) => x.team !== u.team && x.alive);
    const allies = this.units.filter((x) => x.team === u.team && x.alive);
    if (enemies.length === 0) return;

    // Visible enemies (Assassin cloaking hides them from direct targeting beyond 2.4 cells)
    const visibleEnemies = enemies.filter(
      (e) => !e.statuses.cloaking || dist(u.x, u.y, e.x, e.y) < 2.6
    );
    const targetPool = visibleEnemies.length > 0 ? visibleEnemies : enemies;

    switch (u.job) {
      case 'paladin':
        this.aiPaladin(u, allies, targetPool);
        break;
      case 'sniper':
        this.aiSniper(u, allies, targetPool);
        break;
      case 'wizard':
        this.aiWizard(u, allies, targetPool);
        break;
      case 'priest':
        this.aiPriest(u, allies, targetPool);
        break;
      case 'assassin':
        this.aiAssassin(u, allies, targetPool);
        break;
      case 'knight':
        this.aiKnight(u, allies, targetPool);
        break;
    }
  }

  private findNearest(u: UnitState, list: UnitState[]): UnitState {
    let best = list[0];
    let bestD = Infinity;
    for (const c of list) {
      const d = dist(u.x, u.y, c.x, c.y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  private isInsideZone(x: number, y: number, type: GroundZone['type'], team?: TeamId): boolean {
    return this.zones.some(
      (z) =>
        z.type === type &&
        (team === undefined || z.team === team) &&
        dist(x, y, z.x, z.y) <= z.radius
    );
  }

  private aiPaladin(u: UnitState, allies: UnitState[], enemies: UnitState[]): void {
    // 1. Keep Auto Guard active
    if (!u.statuses.autoGuard && this.canUseSkill(u, 'autoGuard')) {
      this.beginSkill(u, 'autoGuard', u.id);
      return;
    }

    // 2. Keep Devotion (Redenção) linked to Wizard & Sniper!
    const squishyAllies = allies.filter((a) => a.id !== u.id && !a.devotionMasterId);
    if (squishyAllies.length > 0 && u.hp / u.maxHp > 0.35 && this.canUseSkill(u, 'devotion')) {
      const priority = squishyAllies.find((a) => a.job === 'wizard') ?? squishyAllies[0];
      if (dist(u.x, u.y, priority.x, priority.y) <= SKILLS.devotion.range) {
        this.beginSkill(u, 'devotion', priority.id);
        return;
      }
    }

    const nearest = this.findNearest(u, enemies);
    // Prioritize peeling Assassin or Knight threatening backline, or pressuring Priest
    const backline = allies.find((a) => a.job === 'wizard') ?? allies.find((a) => a.job === 'sniper');
    const diver = backline
      ? enemies.find((e) => dist(e.x, e.y, backline.x, backline.y) < 4.2)
      : undefined;
    const target = diver ?? nearest;
    const d = dist(u.x, u.y, target.x, target.y);

    // 3. Grand Cross when 2+ enemies are close (or healthy melee brawl)
    const nearbyEnemies = enemies.filter((e) => dist(u.x, u.y, e.x, e.y) <= 3.8);
    if (
      (nearbyEnemies.length >= 2 || (d <= 3.0 && u.hp / u.maxHp > 0.55)) &&
      this.canUseSkill(u, 'grandCross')
    ) {
      this.beginSkill(u, 'grandCross', target.id, { x: u.x, y: u.y });
      return;
    }

    // 4. Rapid Smiting / Shield Boomerang on mid-range threats or Priest
    const priest = enemies.find((e) => e.job === 'priest');
    const shieldTarget =
      priest && dist(u.x, u.y, priest.x, priest.y) <= SKILLS.shieldBoomerang.range
        ? priest
        : target;
    if (
      dist(u.x, u.y, shieldTarget.x, shieldTarget.y) <= SKILLS.shieldBoomerang.range &&
      !this.isInsideZone(shieldTarget.x, shieldTarget.y, 'pneuma') &&
      this.canUseSkill(u, 'shieldBoomerang')
    ) {
      this.beginSkill(u, 'shieldBoomerang', shieldTarget.id);
      return;
    }

    // 5. Move into melee & attack
    if (d <= u.derived.attackRange) {
      u.moveGoal = null;
      this.tryBasicAttack(u, target);
    } else {
      u.moveGoal = { x: target.x, y: target.y };
    }
  }

  private aiSniper(u: UnitState, _allies: UnitState[], enemies: UnitState[]): void {
    // 1. Buff True Sight & Wind Walk early
    if (!u.statuses.trueSight && this.canUseSkill(u, 'trueSight')) {
      this.beginSkill(u, 'trueSight', u.id);
      return;
    }
    if (!u.statuses.windWalk && this.canUseSkill(u, 'windWalk')) {
      this.beginSkill(u, 'windWalk', u.id);
      return;
    }

    const nearest = this.findNearest(u, enemies);
    const nearestD = dist(u.x, u.y, nearest.x, nearest.y);

    // 2. Drop Ankle Snare trap if melee rushes close!
    if (nearestD < 3.8 && !nearest.statuses.ankleSnare && this.canUseSkill(u, 'ankleSnare')) {
      const trapX = clamp((u.x + nearest.x) * 0.5, -ARENA_HALF + 1, ARENA_HALF - 1);
      const trapY = clamp((u.y + nearest.y) * 0.5, -ARENA_HALF + 1, ARENA_HALF - 1);
      this.beginSkill(u, 'ankleSnare', null, { x: trapX, y: trapY });
      return;
    }

    // 3. Kiting logic: back off if melee is within 3.2 cells
    if (nearestD < 3.1 && !u.statuses.ankleSnare) {
      const awayX = u.x - nearest.x;
      const awayY = u.y - nearest.y;
      const len = Math.max(0.01, Math.hypot(awayX, awayY));
      let gx = clamp(u.x + (awayX / len) * 3.8, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);
      let gy = clamp(u.y + (awayY / len) * 3.8, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);
      // If cornered, strafe perpendicularly
      if (dist(u.x, u.y, gx, gy) < 1.3) {
        gx = clamp(u.x + (-awayY / len) * 4.2, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);
        gy = clamp(u.y + (awayX / len) * 4.2, -ARENA_HALF + 0.8, ARENA_HALF - 0.8);
      }
      u.moveGoal = { x: gx, y: gy };
    }

    // 4. Smart target selection: avoid enemies protected by Priest's Pneuma! Focus Priest or Assassin!
    const nonPneuma = enemies.filter((e) => !this.isInsideZone(e.x, e.y, 'pneuma'));
    const pool = nonPneuma.length > 0 ? nonPneuma : enemies;
    const target =
      pool.find((e) => e.job === 'priest') ??
      pool.find((e) => e.job === 'assassin') ??
      this.findNearest(u, pool);

    const d = dist(u.x, u.y, target.x, target.y);

    // 5. Focused Arrow Strike / Sharpshooting
    if (d <= SKILLS.sharpshooting.range && nearestD > 2.6 && this.canUseSkill(u, 'sharpshooting')) {
      this.beginSkill(u, 'sharpshooting', target.id);
      return;
    }

    // 6. Double Strafe burst
    if (d <= SKILLS.doubleStrafe.range && this.canUseSkill(u, 'doubleStrafe')) {
      this.beginSkill(u, 'doubleStrafe', target.id);
      return;
    }

    // 7. Basic arrow attacks (with Auto-Blitz Beat Falcon!)
    if (d <= u.derived.attackRange) {
      if (nearestD >= 3.1) u.moveGoal = null;
      this.tryBasicAttack(u, target);
    } else {
      u.moveGoal = { x: target.x, y: target.y };
    }
  }

  private aiWizard(u: UnitState, _allies: UnitState[], enemies: UnitState[]): void {
    // 1. Keep Energy Coat active
    if (!u.statuses.energyCoat && this.canUseSkill(u, 'energyCoat')) {
      this.beginSkill(u, 'energyCoat', u.id);
      return;
    }

    const nearest = this.findNearest(u, enemies);
    const nearestD = dist(u.x, u.y, nearest.x, nearest.y);

    // 2. Drop Safety Wall under self whenever melee (Assassin/Knight) closes in!
    const alreadySafe = this.isInsideZone(u.x, u.y, 'safetyWall', u.team);
    if (nearestD < 3.6 && !alreadySafe && this.canUseSkill(u, 'safetyWall')) {
      this.beginSkill(u, 'safetyWall', u.id, { x: u.x, y: u.y });
      return;
    }

    // 3. ICONIC RO COMBO: If ANY enemy is Frozen, immediately blast Jupitel Thunder for 175% Wind damage!
    const frozenEnemy = enemies.find(
      (e) => e.statuses.freeze && dist(u.x, u.y, e.x, e.y) <= SKILLS.jupitelThunder.range
    );
    if (frozenEnemy && this.canUseSkill(u, 'jupitelThunder')) {
      this.beginSkill(u, 'jupitelThunder', frozenEnemy.id);
      return;
    }

    // 4. Cast Storm Gust on enemy cluster!
    const activeStorm = this.zones.some((z) => z.type === 'stormGust' && z.ownerId === u.id);
    if (!activeStorm && this.canUseSkill(u, 'stormGust')) {
      // Find best cluster center
      let bestTarget = nearest;
      let bestCount = -1;
      for (const e of enemies) {
        const count = enemies.filter((other) => dist(e.x, e.y, other.x, other.y) <= 4.5).length;
        if (count > bestCount) {
          bestCount = count;
          bestTarget = e;
        }
      }
      if (dist(u.x, u.y, bestTarget.x, bestTarget.y) <= SKILLS.stormGust.range) {
        this.beginSkill(u, 'stormGust', bestTarget.id, { x: bestTarget.x, y: bestTarget.y });
        return;
      }
    }

    // 5. Cast Lord of Vermilion for big AoE thunder!
    if (
      enemies.length >= 2 &&
      dist(u.x, u.y, nearest.x, nearest.y) <= SKILLS.lordOfVermilion.range &&
      this.canUseSkill(u, 'lordOfVermilion')
    ) {
      this.beginSkill(u, 'lordOfVermilion', nearest.id, { x: nearest.x, y: nearest.y });
      return;
    }

    // 6. Cast Jupitel Thunder to knock back rushing Knight/Assassin or snipe Priest
    const jtTarget = nearestD < 4.5 ? nearest : enemies.find((e) => e.job === 'priest') ?? nearest;
    if (
      dist(u.x, u.y, jtTarget.x, jtTarget.y) <= SKILLS.jupitelThunder.range &&
      this.canUseSkill(u, 'jupitelThunder')
    ) {
      this.beginSkill(u, 'jupitelThunder', jtTarget.id);
      return;
    }

    // 7. Reposition away from melee if Safety Wall isn't active
    if (nearestD < 3.4 && !alreadySafe) {
      const awayX = u.x - nearest.x;
      const awayY = u.y - nearest.y;
      const len = Math.max(0.01, Math.hypot(awayX, awayY));
      u.moveGoal = {
        x: clamp(u.x + (awayX / len) * 3.5, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
        y: clamp(u.y + (awayY / len) * 3.5, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
      };
    } else if (dist(u.x, u.y, nearest.x, nearest.y) > 7.4) {
      u.moveGoal = { x: nearest.x, y: nearest.y };
    }
  }

  private aiPriest(u: UnitState, allies: UnitState[], enemies: UnitState[]): void {
    // 0. Step out of enemy Storm Gust / Lord of Vermilion if standing in one!
    const dangerZone = this.zones.find(
      (z) =>
        z.team !== u.team &&
        (z.type === 'stormGust' || z.type === 'lordOfVermilion' || z.type === 'grandCross') &&
        dist(u.x, u.y, z.x, z.y) <= z.radius + 0.4
    );
    if (dangerZone) {
      const dx = u.x - dangerZone.x || 1;
      const dy = u.y - dangerZone.y || 0.5;
      const len = Math.hypot(dx, dy);
      u.moveGoal = {
        x: clamp(u.x + (dx / len) * 3.8, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
        y: clamp(u.y + (dy / len) * 3.8, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
      };
    }

    // 1. Emergency Heal for any ally below 74% HP
    const injured = [...allies]
      .filter((a) => a.hp / a.maxHp < 0.78)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);

    if (injured.length > 0 && this.canUseSkill(u, 'heal')) {
      const patient = injured[0];
      if (dist(u.x, u.y, patient.x, patient.y) <= SKILLS.heal.range) {
        this.beginSkill(u, 'heal', patient.id);
        return;
      } else {
        u.moveGoal = { x: patient.x, y: patient.y };
        return;
      }
    }

    // 2. Sanctuary if 2+ allies are hurt
    const hurtCount = allies.filter((a) => a.hp / a.maxHp < 0.85).length;
    if (hurtCount >= 2 && this.canUseSkill(u, 'sanctuary')) {
      const anchor = injured[0] ?? u;
      this.beginSkill(u, 'sanctuary', null, { x: anchor.x, y: anchor.y });
      return;
    }

    // 3. Pneuma against Team 1's Sniper! Drop on self or injured ally if Sniper is alive
    const enemySniper = enemies.find((e) => e.job === 'sniper');
    if (
      enemySniper &&
      !this.isInsideZone(u.x, u.y, 'pneuma', u.team) &&
      this.canUseSkill(u, 'pneuma')
    ) {
      this.beginSkill(u, 'pneuma', null, { x: u.x, y: u.y });
      return;
    }

    // 4. Buff Blessing & Increase AGI on Assassin & Knight
    const unblessed = allies.find((a) => !a.statuses.blessing && a.job !== 'priest') ??
      (!u.statuses.blessing ? u : undefined);
    if (unblessed && this.canUseSkill(u, 'blessing')) {
      if (dist(u.x, u.y, unblessed.x, unblessed.y) <= SKILLS.blessing.range) {
        this.beginSkill(u, 'blessing', unblessed.id);
        return;
      }
    }

    const slowAlly = allies.find((a) => !a.statuses.increaseAgi);
    if (slowAlly && this.canUseSkill(u, 'increaseAgi')) {
      if (dist(u.x, u.y, slowAlly.x, slowAlly.y) <= SKILLS.increaseAgi.range) {
        this.beginSkill(u, 'increaseAgi', slowAlly.id);
        return;
      }
    }

    // 5. Kyrie Eleison on frontline or Assassin
    const unshielded = allies.find((a) => !a.statuses.kyrie && a.job !== 'priest') ??
      (!u.statuses.kyrie ? u : undefined);
    if (unshielded && this.canUseSkill(u, 'kyrieEleison')) {
      if (dist(u.x, u.y, unshielded.x, unshielded.y) <= SKILLS.kyrieEleison.range) {
        this.beginSkill(u, 'kyrieEleison', unshielded.id);
        return;
      }
    }

    // 6. Iconic RO Offensive Support: Lex Aeterna on enemy being focused by Knight/Assassin!
    const lexTarget =
      enemies.find((e) => !e.statuses.lexAeterna && (e.job === 'wizard' || e.job === 'sniper')) ??
      enemies.find((e) => !e.statuses.lexAeterna);
    if (
      lexTarget &&
      dist(u.x, u.y, lexTarget.x, lexTarget.y) <= SKILLS.lexAeterna.range &&
      this.canUseSkill(u, 'lexAeterna')
    ) {
      this.beginSkill(u, 'lexAeterna', lexTarget.id);
      return;
    }

    // 7. Keep safe support positioning behind Knight/Assassin; if Priest is the last survivor, fight with Holy Light!
    const nearestEnemy = this.findNearest(u, enemies);
    if (allies.length === 1) {
      if (dist(u.x, u.y, nearestEnemy.x, nearestEnemy.y) <= u.derived.attackRange) {
        u.moveGoal = null;
        if (u.attackTimer <= 0) {
          u.attackTimer = 1.15;
          u.pose = 'cast';
          u.poseTimer = 0.38;
          u.poseDuration = 0.38;
          roAudio.playHeal();
          this.spawnFloatingText('Holy Light !!', u.x, u.y, 'callout', 0.9);
          this.applyMagicDamage(u, nearestEnemy, 1.85, 'holy', 1);
        }
      } else {
        u.moveGoal = { x: nearestEnemy.x, y: nearestEnemy.y };
      }
      return;
    }

    if (dist(u.x, u.y, nearestEnemy.x, nearestEnemy.y) < 4.4) {
      const dx = u.x - nearestEnemy.x;
      const dy = u.y - nearestEnemy.y;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      u.moveGoal = {
        x: clamp(u.x + (dx / len) * 3.2, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
        y: clamp(u.y + (dy / len) * 3.2, -ARENA_HALF + 0.8, ARENA_HALF - 0.8),
      };
    } else if (allies.length > 1) {
      const ally = allies.find((a) => a.id !== u.id)!;
      if (dist(u.x, u.y, ally.x, ally.y) > 6.2) {
        u.moveGoal = { x: ally.x + 2.2, y: ally.y + 1.5 };
      }
    }
  }

  private aiAssassin(u: UnitState, _allies: UnitState[], enemies: UnitState[]): void {
    // 1. Enchant Poison early
    if (!u.statuses.poison && this.canUseSkill(u, 'enchantPoison') && this.elapsedTime < 3) {
      this.beginSkill(u, 'enchantPoison', u.id);
      return;
    }

    // 2. Assassin prioritizes enemy backline (Wizard -> Sniper -> Paladin)!
    const target =
      enemies.find((e) => e.job === 'wizard') ??
      enemies.find((e) => e.job === 'sniper') ??
      this.findNearest(u, enemies);
    const d = dist(u.x, u.y, target.x, target.y);

    // 3. Use Cloaking to sprint past Paladin into the enemy backline!
    if (d > 4.2 && !u.statuses.cloaking && this.canUseSkill(u, 'cloaking')) {
      this.beginSkill(u, 'cloaking', u.id);
      u.moveGoal = { x: target.x, y: target.y };
      return;
    }

    // 4. Grimtooth from stealth or mid-range if caught in Ankle Snare
    if (
      (u.statuses.ankleSnare || (u.statuses.cloaking && d <= 4.5 && d > 2.3)) &&
      d <= SKILLS.grimtooth.range &&
      this.canUseSkill(u, 'grimtooth')
    ) {
      this.beginSkill(u, 'grimtooth', target.id);
      return;
    }

    // 5. Sonic Blow 8-hit burst in melee! (Especially deadly with Priest's Lex Aeterna!)
    if (d <= SKILLS.sonicBlow.range && this.canUseSkill(u, 'sonicBlow')) {
      this.beginSkill(u, 'sonicBlow', target.id);
      return;
    }

    // 6. Melee critical Katar frenzy or chase
    if (d <= u.derived.attackRange) {
      u.moveGoal = null;
      this.tryBasicAttack(u, target);
    } else {
      u.moveGoal = { x: target.x, y: target.y };
    }
  }

  private aiKnight(u: UnitState, _allies: UnitState[], enemies: UnitState[]): void {
    // 1. Two-Hand Quicken + Endure
    if (!u.statuses.twoHandQuicken && this.canUseSkill(u, 'twoHandQuicken')) {
      this.beginSkill(u, 'twoHandQuicken', u.id);
      return;
    }
    if (!u.statuses.endure && this.canUseSkill(u, 'endure')) {
      this.beginSkill(u, 'endure', u.id);
      return;
    }

    // Prefer attacking Paladin / Wizard / Sniper (focus whoever is closest or Lex'd!)
    const lexed = enemies.find((e) => e.statuses.lexAeterna && dist(u.x, u.y, e.x, e.y) < 5.2);
    const target = lexed ?? this.findNearest(u, enemies);
    const d = dist(u.x, u.y, target.x, target.y);

    // 2. Provoke enemy Paladin or Sniper to shred their DEF
    if (!target.statuses.provoke && d <= SKILLS.provoke.range && d > 2.2 && this.canUseSkill(u, 'provoke')) {
      this.beginSkill(u, 'provoke', target.id);
      return;
    }

    // 3. Bowling Bash double cleave when in melee range!
    if (d <= SKILLS.bowlingBash.range && this.canUseSkill(u, 'bowlingBash')) {
      this.beginSkill(u, 'bowlingBash', target.id);
      return;
    }

    // 4. Magnum Break if 2+ enemies are close
    const closeCount = enemies.filter((e) => dist(u.x, u.y, e.x, e.y) <= 3.0).length;
    if (closeCount >= 2 && this.canUseSkill(u, 'magnumBreak')) {
      this.beginSkill(u, 'magnumBreak', target.id);
      return;
    }

    // 5. Bash (Stun!)
    if (d <= SKILLS.bash.range && this.canUseSkill(u, 'bash')) {
      this.beginSkill(u, 'bash', target.id);
      return;
    }

    // 6. Charge & Claymore swing
    if (d <= u.derived.attackRange) {
      u.moveGoal = null;
      this.tryBasicAttack(u, target);
    } else {
      u.moveGoal = { x: target.x, y: target.y };
    }
  }

  // ==================== BASIC ATTACK & SKILLS ====================

  private tryBasicAttack(attacker: UnitState, defender: UnitState): void {
    if (attacker.attackTimer > 0 || !defender.alive) return;
    if (attacker.statuses.cloaking) delete attacker.statuses.cloaking;

    attacker.facing = defender.x >= attacker.x ? 1 : -1;
    attacker.attackTimer = attacker.derived.attackInterval;
    attacker.pose = 'attack';
    const atkDur = Math.min(0.32, Math.max(0.22, attacker.derived.attackInterval * 0.76));
    attacker.poseTimer = atkDur;
    attacker.poseDuration = atkDur;

    if (attacker.job === 'sniper') {
      roAudio.playArrow();
      this.projectiles.push({
        id: nextUid('proj'),
        type: 'arrow',
        ownerId: attacker.id,
        team: attacker.team,
        x: attacker.x,
        y: attacker.y,
        startX: attacker.x,
        startY: attacker.y,
        targetId: defender.id,
        targetX: defender.x,
        targetY: defender.y,
        speed: 18,
        elapsed: 0,
        maxLife: 1.2,
        damageMultiplier: 1.0,
        element: 'neutral',
        hits: 1,
      });

      // Classic RO Sniper Auto-Blitz Beat (White Falcon swoops down!)
      if (Math.random() < 0.28 && attacker.falconPos) {
        attacker.falconPos.diving = true;
        attacker.falconPos.diveTarget = { x: defender.x, y: defender.y };
        attacker.falconPos.diveTimer = 0;
        this.spawnFloatingText('Blitz Beat !!', attacker.x, attacker.y - 0.6, 'callout', 0.85);
        this.applyFalconBlitz(attacker, defender);
      }
      return;
    }

    // Melee strike
    const isCrit = Math.random() * 100 < attacker.derived.crit;
    if (isCrit) roAudio.playCrit();
    else roAudio.playSlash(attacker.job === 'knight');

    this.applyPhysicalDamage(attacker, defender, 1.0, 'neutral', {
      forceCrit: isCrit,
      isRanged: false,
      hits: attacker.job === 'assassin' ? 2 : 1, // Katar dual-hit visual!
    });

    // Assassin poison proc
    if (attacker.job === 'assassin' && Math.random() < 0.22 && defender.alive) {
      defender.statuses.poison = {
        type: 'poison',
        remaining: 7.5,
        duration: 7.5,
        tickTimer: 0,
        sourceId: attacker.id,
      };
    }
  }

  private applyFalconBlitz(sniper: UnitState, target: UnitState): void {
    // Classic RO Blitz Beat: ignores DEF & FLEE, 4 hits based on INT/DEX
    const perHit = Math.round(145 + sniper.blueprint.baseStats.int * 4.5 + sniper.blueprint.baseStats.dex * 2.1);
    for (let i = 0; i < 4; i++) {
      const dmg = Math.round(perHit * randRange(0.92, 1.08));
      this.applyDirectDamage(sniper, target, dmg, 'skill', {
        delay: i * 0.08,
        isMagic: false,
        isRanged: false, // Blitz Beat ignores Pneuma!
      });
    }
    this.spawnBurstParticles(target.x, target.y, '#fef08a', 8, 'spark');
  }

  private executeSkill(
    u: UnitState,
    skillId: string,
    targetId: string | null,
    targetPos: { x: number; y: number }
  ): void {
    const sk = SKILLS[skillId];
    if (!sk || !u.alive) return;

    u.sp = Math.max(0, u.sp - sk.spCost);
    u.cooldowns[skillId] = sk.cooldown;
    u.globalDelay = sk.afterCastDelay;
    u.skillsCast += 1;
    u.pose = u.job === 'wizard' || u.job === 'priest' ? 'cast' : 'attack';
    u.poseTimer = 0.4;
    u.poseDuration = 0.4;

    // Classic RO floating skill name above caster!
    this.spawnFloatingText(sk.roName, u.x, u.y, 'callout', 1.0);
    this.logEvent(`${u.name} usou ${sk.name}`, u.team);

    const targetUnit = targetId ? this.units.find((x) => x.id === targetId && x.alive) : null;
    const enemies = this.units.filter((x) => x.team !== u.team && x.alive);
    const allies = this.units.filter((x) => x.team === u.team && x.alive);

    switch (skillId) {
      // === SNIPER SKILLS ===
      case 'trueSight':
        u.statuses.trueSight = { type: 'trueSight', remaining: 24, duration: 24 };
        roAudio.playBuff();
        this.slashes.push({ x: u.x, y: u.y, type: 'buffAura', elapsed: 0, duration: 0.55, color: '#fde047', radius: 1.5, facing: u.facing });
        break;

      case 'windWalk':
        for (const a of allies) {
          a.statuses.windWalk = { type: 'windWalk', remaining: 26, duration: 26 };
          this.spawnBurstParticles(a.x, a.y, '#86efac', 7, 'spark');
        }
        roAudio.playBuff();
        break;

      case 'doubleStrafe':
        if (targetUnit) {
          roAudio.playArrow();
          this.projectiles.push({
            id: nextUid('proj'),
            type: 'doubleStrafe',
            ownerId: u.id,
            team: u.team,
            x: u.x,
            y: u.y,
            startX: u.x,
            startY: u.y,
            targetId: targetUnit.id,
            targetX: targetUnit.x,
            targetY: targetUnit.y,
            speed: 20,
            elapsed: 0,
            maxLife: 1.2,
            damageMultiplier: 1.62, // x2 hits
            element: 'neutral',
            hits: 2,
          });
        }
        break;

      case 'sharpshooting': {
        roAudio.playArrow();
        roAudio.playCrit();
        const tx = targetUnit ? targetUnit.x : targetPos.x;
        const ty = targetUnit ? targetUnit.y : targetPos.y;
        const dx = tx - u.x;
        const dy = ty - u.y;
        const len = Math.max(0.01, Math.hypot(dx, dy));
        this.projectiles.push({
          id: nextUid('proj'),
          type: 'sharpshooting',
          ownerId: u.id,
          team: u.team,
          x: u.x,
          y: u.y,
          startX: u.x,
          startY: u.y,
          targetId: null,
          targetX: u.x + (dx / len) * 11,
          targetY: u.y + (dy / len) * 11,
          speed: 24,
          elapsed: 0,
          maxLife: 0.75,
          damageMultiplier: 2.7,
          element: 'neutral',
          hits: 1,
          piercing: true,
          hitIds: new Set(),
          forceCrit: true,
        });
        this.shakeIntensity = Math.max(this.shakeIntensity, 4);
        break;
      }

      case 'ankleSnare':
        this.zones.push({
          id: nextUid('zone'),
          type: 'ankleSnare',
          ownerId: u.id,
          team: u.team,
          x: targetPos.x,
          y: targetPos.y,
          radius: 1.25,
          remaining: 16,
          duration: 16,
          tickTimer: 0,
          tickInterval: 0.12,
          hitCounts: {},
        });
        roAudio.playGuard();
        break;

      // === PALADIN SKILLS ===
      case 'autoGuard':
        u.statuses.autoGuard = { type: 'autoGuard', remaining: 24, duration: 24 };
        roAudio.playGuard();
        this.slashes.push({ x: u.x, y: u.y, type: 'buffAura', elapsed: 0, duration: 0.55, color: '#93c5fd', radius: 1.6, facing: u.facing });
        break;

      case 'devotion':
        if (targetUnit && targetUnit.id !== u.id) {
          targetUnit.devotionMasterId = u.id;
          if (!u.devotionTargets.includes(targetUnit.id)) {
            u.devotionTargets.push(targetUnit.id);
          }
          roAudio.playHeal();
          this.spawnBurstParticles(targetUnit.x, targetUnit.y, '#fbbf24', 12, 'cross');
        }
        break;

      case 'shieldBoomerang':
        if (targetUnit) {
          roAudio.playSlash(true);
          this.projectiles.push({
            id: nextUid('proj'),
            type: 'shieldBoomerang',
            ownerId: u.id,
            team: u.team,
            x: u.x,
            y: u.y,
            startX: u.x,
            startY: u.y,
            targetId: targetUnit.id,
            targetX: targetUnit.x,
            targetY: targetUnit.y,
            speed: 15.5,
            elapsed: 0,
            maxLife: 1.2,
            damageMultiplier: 3.1,
            element: 'neutral',
            hits: 1,
            stunChance: 0.25,
          });
        }
        break;

      case 'grandCross':
        roAudio.playHeal();
        roAudio.playThunder();
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
        this.zones.push({
          id: nextUid('zone'),
          type: 'grandCross',
          ownerId: u.id,
          team: u.team,
          x: u.x,
          y: u.y,
          radius: 3.9,
          remaining: 1.4,
          duration: 1.4,
          tickTimer: 0.35,
          tickInterval: 0.38,
          hitCounts: {},
        });
        // Classic RO Grand Cross costs a little recoil HP (10%)
        u.hp = Math.max(1, Math.round(u.hp - u.maxHp * 0.08));
        break;

      // === WIZARD SKILLS ===
      case 'energyCoat':
        u.statuses.energyCoat = { type: 'energyCoat', remaining: 40, duration: 40 };
        roAudio.playBuff();
        this.slashes.push({ x: u.x, y: u.y, type: 'buffAura', elapsed: 0, duration: 0.5, color: '#38bdf8', radius: 1.5, facing: u.facing });
        break;

      case 'safetyWall':
        roAudio.playBuff();
        this.zones.push({
          id: nextUid('zone'),
          type: 'safetyWall',
          ownerId: u.id,
          team: u.team,
          x: u.x,
          y: u.y,
          radius: 1.5,
          remaining: 11,
          duration: 11,
          tickTimer: 0,
          tickInterval: 1,
          hitsRemaining: 7,
          hitCounts: {},
        });
        break;

      case 'stormGust':
        roAudio.playIce();
        this.shakeIntensity = Math.max(this.shakeIntensity, 5.5);
        this.zones.push({
          id: nextUid('zone'),
          type: 'stormGust',
          ownerId: u.id,
          team: u.team,
          x: targetPos.x,
          y: targetPos.y,
          radius: 4.3,
          remaining: 4.2,
          duration: 4.2,
          tickTimer: 0.45,
          tickInterval: 0.48,
          hitCounts: {},
        });
        break;

      case 'lordOfVermilion':
        roAudio.playThunder();
        this.shakeIntensity = Math.max(this.shakeIntensity, 8);
        this.zones.push({
          id: nextUid('zone'),
          type: 'lordOfVermilion',
          ownerId: u.id,
          team: u.team,
          x: targetPos.x,
          y: targetPos.y,
          radius: 4.8,
          remaining: 3.2,
          duration: 3.2,
          tickTimer: 0.65,
          tickInterval: 0.72,
          hitCounts: {},
        });
        break;

      case 'jupitelThunder':
        if (targetUnit) {
          roAudio.playThunder();
          this.projectiles.push({
            id: nextUid('proj'),
            type: 'jupitelThunder',
            ownerId: u.id,
            team: u.team,
            x: u.x,
            y: u.y,
            startX: u.x,
            startY: u.y,
            targetId: targetUnit.id,
            targetX: targetUnit.x,
            targetY: targetUnit.y,
            speed: 14,
            elapsed: 0,
            maxLife: 1.4,
            damageMultiplier: 1.15, // x5 lightning orbs!
            element: 'wind',
            hits: 5,
            knockback: 2.3,
          });
        }
        break;

      // === PRIEST SKILLS ===
      case 'heal':
        if (targetUnit) {
          roAudio.playHeal();
          // Classic RO Lv10 Heal formula: floor((BaseLv + INT) / 8) * (4 + 8*10) * med
          const totalInt = u.blueprint.baseStats.int + u.blueprint.jobBonuses.int + (u.statuses.blessing ? 10 : 0);
          const healAmt = Math.round(Math.floor((99 + totalInt) / 8) * 120 * randRange(0.95, 1.08));
          const actualHeal = Math.min(targetUnit.maxHp - targetUnit.hp, healAmt);
          targetUnit.hp = Math.min(targetUnit.maxHp, targetUnit.hp + healAmt);
          u.healingDone += actualHeal;
          this.spawnFloatingText(`+${healAmt}`, targetUnit.x, targetUnit.y, 'heal', 1.15);
          this.slashes.push({ x: targetUnit.x, y: targetUnit.y, type: 'healPillar', elapsed: 0, duration: 0.55, color: '#4ade80', radius: 1.3, facing: 1 });
          this.spawnBurstParticles(targetUnit.x, targetUnit.y, '#86efac', 10, 'cross');
        }
        break;

      case 'kyrieEleison':
        if (targetUnit) {
          roAudio.playBuff();
          targetUnit.statuses.kyrie = {
            type: 'kyrie',
            remaining: 16,
            duration: 16,
            value: Math.round(targetUnit.maxHp * 0.34),
            hitsLeft: 9,
          };
          this.spawnBurstParticles(targetUnit.x, targetUnit.y, '#fde047', 10, 'ring');
        }
        break;

      case 'blessing':
        if (targetUnit) {
          roAudio.playBuff();
          for (const a of allies) {
            a.statuses.blessing = { type: 'blessing', remaining: 35, duration: 35 };
            this.slashes.push({ x: a.x, y: a.y, type: 'buffAura', elapsed: 0, duration: 0.5, color: '#fef08a', radius: 1.4, facing: 1 });
          }
        }
        break;

      case 'increaseAgi':
        if (targetUnit) {
          roAudio.playBuff();
          for (const a of allies) {
            a.statuses.increaseAgi = { type: 'increaseAgi', remaining: 35, duration: 35 };
            this.slashes.push({ x: a.x, y: a.y, type: 'buffAura', elapsed: 0, duration: 0.5, color: '#7dd3fc', radius: 1.4, facing: 1 });
          }
        }
        break;

      case 'lexAeterna':
        if (targetUnit) {
          roAudio.playLexAeterna();
          targetUnit.statuses.lexAeterna = { type: 'lexAeterna', remaining: 10, duration: 10 };
          this.slashes.push({ x: targetUnit.x, y: targetUnit.y, type: 'lexAeterna', elapsed: 0, duration: 0.6, color: '#e879f9', radius: 1.5, facing: 1 });
        }
        break;

      case 'pneuma':
        roAudio.playBuff();
        this.zones.push({
          id: nextUid('zone'),
          type: 'pneuma',
          ownerId: u.id,
          team: u.team,
          x: targetPos.x,
          y: targetPos.y,
          radius: 3.1,
          remaining: 10.5,
          duration: 10.5,
          tickTimer: 0,
          tickInterval: 1,
          hitCounts: {},
        });
        break;

      case 'sanctuary':
        roAudio.playHeal();
        this.zones.push({
          id: nextUid('zone'),
          type: 'sanctuary',
          ownerId: u.id,
          team: u.team,
          x: targetPos.x,
          y: targetPos.y,
          radius: 3.8,
          remaining: 7.5,
          duration: 7.5,
          tickTimer: 0.9,
          tickInterval: 0.95,
          hitCounts: {},
        });
        break;

      // === ASSASSIN SKILLS ===
      case 'enchantPoison':
        roAudio.playBuff();
        this.spawnBurstParticles(u.x, u.y, '#c084fc', 10, 'circle');
        break;

      case 'cloaking':
        roAudio.playSlash(false);
        u.statuses.cloaking = { type: 'cloaking', remaining: 5.0, duration: 5.0 };
        this.spawnBurstParticles(u.x, u.y, '#64748b', 10, 'circle');
        break;

      case 'sonicBlow':
        if (targetUnit) {
          roAudio.playCrit();
          roAudio.playSlash(true);
          this.shakeIntensity = Math.max(this.shakeIntensity, 6);
          this.slashes.push({
            x: targetUnit.x,
            y: targetUnit.y,
            type: 'sonicBlow',
            elapsed: 0,
            duration: 0.55,
            color: '#f43f5e',
            radius: 1.9,
            facing: u.facing,
          });
          // Iconic 8-hit Sonic Blow (800% ATK total, split across 6 visual cascading hits!)
          this.applyPhysicalDamage(u, targetUnit, 7.6, 'neutral', {
            forceCrit: false,
            isRanged: false,
            hits: 6,
            stunChance: 0.28,
            isSkill: true,
          });
        }
        break;

      case 'grimtooth':
        if (targetUnit) {
          roAudio.playSlash(false);
          this.projectiles.push({
            id: nextUid('proj'),
            type: 'grimtooth',
            ownerId: u.id,
            team: u.team,
            x: u.x,
            y: u.y,
            startX: u.x,
            startY: u.y,
            targetId: targetUnit.id,
            targetX: targetUnit.x,
            targetY: targetUnit.y,
            speed: 14,
            elapsed: 0,
            maxLife: 1.0,
            damageMultiplier: 2.8,
            element: 'neutral',
            hits: 1,
          });
        }
        break;

      // === KNIGHT SKILLS ===
      case 'twoHandQuicken':
        roAudio.playBuff();
        u.statuses.twoHandQuicken = { type: 'twoHandQuicken', remaining: 28, duration: 28 };
        this.slashes.push({ x: u.x, y: u.y, type: 'buffAura', elapsed: 0, duration: 0.55, color: '#fb923c', radius: 1.7, facing: u.facing });
        break;

      case 'endure':
        roAudio.playGuard();
        u.statuses.endure = { type: 'endure', remaining: 14, duration: 14 };
        this.slashes.push({ x: u.x, y: u.y, type: 'buffAura', elapsed: 0, duration: 0.45, color: '#f87171', radius: 1.5, facing: u.facing });
        break;

      case 'provoke':
        if (targetUnit) {
          roAudio.playSlash(false);
          targetUnit.statuses.provoke = { type: 'provoke', remaining: 10, duration: 10 };
          this.spawnFloatingText('DEF -40%!', targetUnit.x, targetUnit.y - 0.5, 'lex', 0.9);
        }
        break;

      case 'bash':
        if (targetUnit) {
          roAudio.playSlash(true);
          this.shakeIntensity = Math.max(this.shakeIntensity, 4.5);
          this.slashes.push({
            x: targetUnit.x,
            y: targetUnit.y,
            type: 'bash',
            elapsed: 0,
            duration: 0.38,
            color: '#facc15',
            radius: 1.7,
            facing: u.facing,
          });
          this.applyPhysicalDamage(u, targetUnit, 4.1, 'neutral', {
            isRanged: false,
            hits: 1,
            stunChance: 0.36,
            isSkill: true,
          });
        }
        break;

      case 'bowlingBash':
        if (targetUnit) {
          roAudio.playSlash(true);
          roAudio.playCrit();
          this.shakeIntensity = Math.max(this.shakeIntensity, 7.5);
          this.slashes.push({
            x: targetUnit.x,
            y: targetUnit.y,
            type: 'bowlingBash',
            elapsed: 0,
            duration: 0.48,
            color: '#ef4444',
            radius: 2.7,
            facing: u.facing,
          });
          const hitTargets = enemies.filter((e) => dist(e.x, e.y, targetUnit.x, targetUnit.y) <= 3.1);
          for (const ht of hitTargets) {
            this.applyPhysicalDamage(u, ht, 6.2, 'neutral', {
              isRanged: false,
              hits: 2,
              isSkill: true,
              knockback: 1.9,
              knockFrom: { x: u.x, y: u.y },
            });
          }
        }
        break;

      case 'magnumBreak': {
        roAudio.playThunder();
        this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
        this.slashes.push({
          x: u.x,
          y: u.y,
          type: 'magnumBreak',
          elapsed: 0,
          duration: 0.52,
          color: '#f97316',
          radius: 3.2,
          facing: u.facing,
        });
        this.spawnBurstParticles(u.x, u.y, '#fb923c', 18, 'spark');
        for (const e of enemies) {
          if (dist(u.x, u.y, e.x, e.y) <= 3.3) {
            this.applyPhysicalDamage(u, e, 2.75, 'fire', {
              isRanged: false,
              hits: 1,
              isSkill: true,
              knockback: 2.1,
              knockFrom: { x: u.x, y: u.y },
            });
          }
        }
        break;
      }
    }
  }

  // ==================== DAMAGE RESOLUTION ====================

  private applyPhysicalDamage(
    attacker: UnitState,
    defender: UnitState,
    skillMult: number,
    element: ElementType,
    opts: {
      forceCrit?: boolean;
      isRanged: boolean;
      hits: number;
      stunChance?: number;
      isSkill?: boolean;
      knockback?: number;
      knockFrom?: { x: number; y: number };
    }
  ): void {
    if (!defender.alive) return;

    // 1. Pneuma blocks ranged physical attacks!
    if (opts.isRanged && this.isInsideZone(defender.x, defender.y, 'pneuma', defender.team)) {
      this.spawnFloatingText('Pneuma!', defender.x, defender.y, 'guard', 0.95);
      roAudio.playGuard();
      return;
    }

    // 2. Safety Wall blocks melee physical attacks!
    if (!opts.isRanged) {
      const sw = this.zones.find(
        (z) =>
          z.type === 'safetyWall' &&
          z.team === defender.team &&
          (z.hitsRemaining ?? 0) > 0 &&
          dist(defender.x, defender.y, z.x, z.y) <= z.radius
      );
      if (sw) {
        sw.hitsRemaining = (sw.hitsRemaining ?? 1) - 1;
        if (sw.hitsRemaining <= 0) sw.remaining = 0;
        this.spawnFloatingText('Safety Wall!', defender.x, defender.y, 'guard', 0.95);
        roAudio.playGuard();
        return;
      }
    }

    // 3. Paladin Auto Guard (30% physical block)
    if (defender.statuses.autoGuard && !opts.forceCrit && Math.random() < 0.3) {
      this.spawnFloatingText('Auto Guard!', defender.x, defender.y, 'guard', 1.0);
      roAudio.playGuard();
      return;
    }

    // 4. Classic RO HIT vs FLEE (Crits & Frozen/Stunned ignore FLEE!)
    const canEvade = !opts.forceCrit && !defender.statuses.freeze && !defender.statuses.stun;
    if (canEvade) {
      const hitChance = clamp(82 + attacker.derived.hit - defender.derived.flee, 22, 100);
      if (Math.random() * 100 > hitChance) {
        this.spawnFloatingText('Miss', defender.x, defender.y, 'miss', 0.95);
        return;
      }
    }

    // 5. Kyrie Eleison barrier check
    if (defender.statuses.kyrie && (defender.statuses.kyrie.hitsLeft ?? 0) > 0) {
      const rawEst = randRange(attacker.derived.atkMin, attacker.derived.atkMax) * skillMult;
      const barrier = defender.statuses.kyrie.value ?? 0;
      defender.statuses.kyrie.hitsLeft = (defender.statuses.kyrie.hitsLeft ?? 1) - 1;
      if (barrier >= rawEst) {
        defender.statuses.kyrie.value = barrier - rawEst;
        this.spawnFloatingText('Kyrie!', defender.x, defender.y, 'guard', 0.92);
        roAudio.playGuard();
        if (defender.statuses.kyrie.hitsLeft <= 0) delete defender.statuses.kyrie;
        return;
      } else {
        delete defender.statuses.kyrie;
      }
    }

    // 6. Calculate damage
    const baseRoll = opts.forceCrit
      ? attacker.derived.atkMax * 1.4
      : randRange(attacker.derived.atkMin, attacker.derived.atkMax);

    let totalDmg = baseRoll * skillMult;
    if (!opts.forceCrit) {
      totalDmg = totalDmg * (1 - defender.derived.hardDef * 0.0085) - defender.derived.softDef * 0.7;
    }
    const elemMult = getElementalMultiplier(element, Boolean(defender.statuses.freeze));
    totalDmg = Math.max(45 * opts.hits, Math.round(totalDmg * elemMult));

    // Energy Coat physical reduction for Wizard
    if (defender.statuses.energyCoat && defender.sp >= 15) {
      totalDmg = Math.round(totalDmg * 0.76);
      defender.sp = Math.max(0, defender.sp - 12);
    }

    // Distribute across multi-hit stack
    const style: FloatingTextStyle = opts.forceCrit
      ? 'crit'
      : opts.isSkill || opts.hits > 1
        ? 'skill'
        : 'normal';

    const perHit = Math.max(25, Math.round(totalDmg / opts.hits));
    for (let i = 0; i < opts.hits; i++) {
      const variance = Math.round(perHit * randRange(0.93, 1.07));
      this.applyDirectDamage(attacker, defender, variance, style, {
        delay: i * 0.065,
        isMagic: false,
        isRanged: opts.isRanged,
      });
    }

    // Unfreeze on hit!
    if (defender.statuses.freeze) {
      delete defender.statuses.freeze;
      this.spawnBurstParticles(defender.x, defender.y, '#bae6fd', 10, 'ice');
    }

    // Stun check (VIT reduces stun chance & duration)
    if (opts.stunChance && defender.alive) {
      const vitResist = Math.min(0.82, defender.blueprint.baseStats.vit * 0.0082);
      if (Math.random() < opts.stunChance * (1 - vitResist)) {
        const stunDur = Math.max(0.8, 2.5 * (1 - vitResist * 0.7));
        defender.statuses.stun = { type: 'stun', remaining: stunDur, duration: stunDur };
        defender.casting = null;
        this.spawnFloatingText('Stun!', defender.x, defender.y - 0.5, 'lex', 0.95);
      }
    }

    // Knockback
    if (opts.knockback && opts.knockFrom && defender.alive && !defender.statuses.endure) {
      const dx = defender.x - opts.knockFrom.x;
      const dy = defender.y - opts.knockFrom.y;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      defender.x = clamp(defender.x + (dx / len) * opts.knockback, -ARENA_HALF, ARENA_HALF);
      defender.y = clamp(defender.y + (dy / len) * opts.knockback, -ARENA_HALF, ARENA_HALF);
    }
  }

  private applyMagicDamage(
    attacker: UnitState,
    defender: UnitState,
    matkMult: number,
    element: ElementType,
    hits = 1,
    knockback = 0,
    knockFrom?: { x: number; y: number }
  ): void {
    if (!defender.alive) return;

    const wasFrozen = Boolean(defender.statuses.freeze);
    const elemMult = getElementalMultiplier(element, wasFrozen);
    const roll = randRange(attacker.derived.matkMin, attacker.derived.matkMax) * matkMult;
    const mdefRed = roll * (1 - defender.derived.hardMdef * 0.008) - defender.derived.softMdef * 0.55;
    const totalDmg = Math.max(55 * hits, Math.round(mdefRed * elemMult));
    const perHit = Math.max(30, Math.round(totalDmg / hits));

    const style: FloatingTextStyle = elemMult > 1.2 ? 'crit' : 'skill';
    for (let i = 0; i < hits; i++) {
      this.applyDirectDamage(
        attacker,
        defender,
        Math.round(perHit * randRange(0.94, 1.06)),
        style,
        { delay: i * 0.06, isMagic: true, isRanged: true }
      );
    }

    if (wasFrozen && element !== 'water') {
      delete defender.statuses.freeze;
      this.spawnBurstParticles(defender.x, defender.y, '#e0f2fe', 14, 'ice');
      if (element === 'wind') {
        this.spawnFloatingText('175% WIND!', defender.x, defender.y - 0.8, 'lex', 1.0);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);
        this.shakeIntensity = Math.max(this.shakeIntensity, 7);
      }
    }

    if (knockback > 0 && knockFrom && defender.alive && !defender.statuses.endure) {
      const dx = defender.x - knockFrom.x;
      const dy = defender.y - knockFrom.y;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      defender.x = clamp(defender.x + (dx / len) * knockback, -ARENA_HALF, ARENA_HALF);
      defender.y = clamp(defender.y + (dy / len) * knockback, -ARENA_HALF, ARENA_HALF);
    }
  }

  private applyDirectDamage(
    attacker: UnitState,
    originalTarget: UnitState,
    amount: number,
    style: FloatingTextStyle,
    opts: { delay?: number; isMagic: boolean; isRanged: boolean }
  ): void {
    if (!originalTarget.alive) return;

    let finalAmount = amount;
    let finalStyle = style;

    // Lex Aeterna DOUBLES the very next hit!
    if (originalTarget.statuses.lexAeterna) {
      finalAmount = Math.round(finalAmount * 2.0);
      delete originalTarget.statuses.lexAeterna;
      finalStyle = 'crit';
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.055);
      this.shakeIntensity = Math.max(this.shakeIntensity, 6.5);
      this.spawnFloatingText('2x LEX!', originalTarget.x, originalTarget.y - 0.85, 'lex', 1.1);
    }

    // Paladin Devotion (Redenção) redirects damage from Wizard/Sniper to Paladin!
    let receiver = originalTarget;
    if (originalTarget.devotionMasterId) {
      const paladin = this.units.find(
        (x) => x.id === originalTarget.devotionMasterId && x.alive
      );
      if (paladin && dist(originalTarget.x, originalTarget.y, paladin.x, paladin.y) <= 10.5) {
        receiver = paladin;
        // Paladin's own heavy armor slightly mitigates redirected physical damage
        finalAmount = Math.round(finalAmount * 0.85);
        this.spawnBurstParticles(originalTarget.x, originalTarget.y, '#fbbf24', 3, 'spark');
      }
    }

    receiver.hp = Math.max(0, receiver.hp - finalAmount);
    receiver.hitFlash = 0.16;
    receiver.damageTaken += finalAmount;
    attacker.damageDealt += finalAmount;

    if (
      !receiver.statuses.endure &&
      !receiver.casting &&
      (receiver.poseTimer <= 0 || receiver.pose === 'hurt')
    ) {
      receiver.pose = 'hurt';
      receiver.poseTimer = 0.24;
      receiver.poseDuration = 0.24;
    }

    if (finalStyle === 'crit') {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.032);
      this.shakeIntensity = Math.max(this.shakeIntensity, 4.2);
    }

    this.spawnFloatingText(
      `${finalAmount}`,
      receiver.x + randRange(-0.22, 0.22),
      receiver.y,
      finalStyle,
      finalStyle === 'crit' ? 1.25 : 1.0,
      opts.delay ?? 0
    );
    this.spawnBurstParticles(
      receiver.x,
      receiver.y,
      finalStyle === 'crit' ? '#f87171' : opts.isMagic ? '#7dd3fc' : '#fef08a',
      finalStyle === 'crit' ? 9 : 4,
      'spark'
    );

    if (receiver.hp <= 0 && receiver.alive) {
      receiver.alive = false;
      receiver.pose = 'dead';
      receiver.casting = null;
      receiver.statuses = {};
      attacker.kills += 1;
      roAudio.playKO();
      this.shakeIntensity = Math.max(this.shakeIntensity, 9);
      this.logEvent(`${attacker.name} derrotou ${receiver.name}!`, attacker.team);
      this.spawnFloatingText('K.O.!', receiver.x, receiver.y - 0.5, 'crit', 1.35);
      // Clear any Devotion links owned by fallen Paladin
      if (receiver.job === 'paladin') {
        for (const u of this.units) {
          if (u.devotionMasterId === receiver.id) u.devotionMasterId = null;
        }
      }
    }
  }

  // ==================== ZONES & PROJECTILES ====================

  private updateGroundZones(dt: number): void {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.remaining -= dt;
      if (z.remaining <= 0) {
        this.zones.splice(i, 1);
        continue;
      }

      const owner = this.units.find((u) => u.id === z.ownerId);

      // Ambient particles per zone
      if (z.type === 'stormGust' && Math.random() < 0.65) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * z.radius;
        this.particles.push({
          x: z.x + Math.cos(a) * r,
          y: z.y + Math.sin(a) * r,
          z: randRange(45, 110),
          vx: randRange(-1.5, 1.5),
          vy: randRange(-0.8, 0.8),
          vz: -110,
          size: randRange(3, 6),
          color: Math.random() < 0.5 ? '#e0f2fe' : '#7dd3fc',
          alpha: 0.9,
          elapsed: 0,
          duration: 0.65,
          shape: 'ice',
        });
      } else if (z.type === 'lordOfVermilion' && Math.random() < 0.35) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * z.radius;
        this.particles.push({
          x: z.x + Math.cos(a) * r,
          y: z.y + Math.sin(a) * r,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: randRange(6, 12),
          color: Math.random() < 0.5 ? '#fde047' : '#c084fc',
          alpha: 1,
          elapsed: 0,
          duration: 0.25,
          shape: 'lightning',
        });
      } else if (z.type === 'sanctuary' && Math.random() < 0.28) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * z.radius;
        this.particles.push({
          x: z.x + Math.cos(a) * r,
          y: z.y + Math.sin(a) * r,
          z: 4,
          vx: 0,
          vy: 0,
          vz: 38,
          size: 4,
          color: '#86efac',
          alpha: 0.9,
          elapsed: 0,
          duration: 0.7,
          shape: 'cross',
        });
      }

      z.tickTimer += dt;
      if (z.tickTimer < z.tickInterval) continue;
      z.tickTimer = 0;

      if (z.type === 'ankleSnare' && !z.triggered) {
        const victim = this.units.find(
          (u) =>
            u.alive &&
            u.team !== z.team &&
            !u.statuses.ankleSnare &&
            dist(u.x, u.y, z.x, z.y) <= z.radius
        );
        if (victim) {
          z.triggered = true;
          z.remaining = 0;
          victim.statuses.ankleSnare = { type: 'ankleSnare', remaining: 3.6, duration: 3.6 };
          victim.moveGoal = null;
          roAudio.playGuard();
          this.spawnFloatingText('Snared!', victim.x, victim.y - 0.4, 'lex', 1.0);
        }
      } else if (z.type === 'stormGust' && owner) {
        roAudio.playIce();
        for (const e of this.units) {
          if (!e.alive || e.team === z.team) continue;
          if (dist(e.x, e.y, z.x, z.y) <= z.radius && !e.statuses.freeze) {
            this.applyMagicDamage(owner, e, 1.05, 'water', 1, 0.6, { x: z.x, y: z.y });
            z.hitCounts[e.id] = (z.hitCounts[e.id] ?? 0) + 1;
            // Classic RO Storm Gust: 3rd hit freezes the target!
            if (z.hitCounts[e.id] >= 3 && e.alive) {
              e.statuses.freeze = { type: 'freeze', remaining: 3.4, duration: 3.4 };
              e.casting = null;
              z.hitCounts[e.id] = 0;
              this.spawnFloatingText('Frozen!', e.x, e.y - 0.6, 'lex', 1.05);
            }
          }
        }
      } else if (z.type === 'lordOfVermilion' && owner) {
        roAudio.playThunder();
        for (const e of this.units) {
          if (!e.alive || e.team === z.team) continue;
          if (dist(e.x, e.y, z.x, z.y) <= z.radius) {
            this.applyMagicDamage(owner, e, 1.15, 'wind', 2);
          }
        }
      } else if (z.type === 'grandCross' && owner) {
        for (const e of this.units) {
          if (!e.alive || e.team === z.team) continue;
          if (dist(e.x, e.y, z.x, z.y) <= z.radius) {
            this.applyMagicDamage(owner, e, 1.7, 'holy', 1);
          }
        }
      } else if (z.type === 'sanctuary' && owner) {
        for (const a of this.units) {
          if (!a.alive || a.team !== z.team) continue;
          if (dist(a.x, a.y, z.x, z.y) <= z.radius && a.hp < a.maxHp) {
            const healAmt = 920;
            const actual = Math.min(a.maxHp - a.hp, healAmt);
            a.hp = Math.min(a.maxHp, a.hp + healAmt);
            owner.healingDone += actual;
            this.spawnFloatingText(`+${healAmt}`, a.x, a.y, 'heal', 0.95);
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      if (p.elapsed >= p.maxLife) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const owner = this.units.find((u) => u.id === p.ownerId);
      if (!owner) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.targetId && !p.piercing) {
        const target = this.units.find((u) => u.id === p.targetId);
        if (target && target.alive) {
          p.targetX = target.x;
          p.targetY = target.y;
        }
      }

      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;

      // Trail particles
      if (p.type === 'jupitelThunder') {
        this.particles.push({
          x: p.x,
          y: p.y,
          z: 28,
          vx: randRange(-0.8, 0.8),
          vy: randRange(-0.8, 0.8),
          vz: 10,
          size: 4.5,
          color: '#7dd3fc',
          alpha: 0.9,
          elapsed: 0,
          duration: 0.22,
          shape: 'circle',
        });
      } else if (p.type === 'sharpshooting') {
        this.particles.push({
          x: p.x,
          y: p.y,
          z: 26,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 5,
          color: '#fde047',
          alpha: 0.95,
          elapsed: 0,
          duration: 0.28,
          shape: 'spark',
        });
      }

      if (p.piercing) {
        // Sharpshooting hits every enemy along its path!
        const len = Math.max(0.01, d);
        p.x += (dx / len) * step;
        p.y += (dy / len) * step;
        for (const e of this.units) {
          if (!e.alive || e.team === p.team) continue;
          if (p.hitIds?.has(e.id)) continue;
          if (dist(p.x, p.y, e.x, e.y) <= 1.15) {
            p.hitIds?.add(e.id);
            this.applyPhysicalDamage(owner, e, p.damageMultiplier, p.element, {
              forceCrit: true,
              isRanged: true,
              hits: 1,
              isSkill: true,
            });
          }
        }
        if (d <= step || Math.abs(p.x) > 11 || Math.abs(p.y) > 11) {
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      if (d <= step + 0.45) {
        const target = p.targetId ? this.units.find((u) => u.id === p.targetId) : null;
        if (target && target.alive) {
          if (p.type === 'jupitelThunder') {
            this.applyMagicDamage(owner, target, p.damageMultiplier * 2.15, 'wind', p.hits, p.knockback ?? 2.0, {
              x: p.startX,
              y: p.startY,
            });
          } else {
            const isCrit = p.forceCrit || (p.type === 'arrow' && Math.random() * 100 < owner.derived.crit);
            if (isCrit) roAudio.playCrit();
            this.applyPhysicalDamage(owner, target, p.damageMultiplier, p.element, {
              forceCrit: isCrit,
              isRanged: p.type !== 'grimtooth',
              hits: p.hits,
              stunChance: p.stunChance,
              isSkill: p.type !== 'arrow',
            });
          }
        }
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
      }
    }
  }

  private updateVisualFX(dt: number): void {
    // Floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      if (f.delay > 0) {
        f.delay -= dt;
        continue;
      }
      f.elapsed += dt;
      if (f.elapsed >= f.duration) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      if (f.style === 'callout') {
        f.offsetY -= 24 * dt;
      } else {
        // Classic RO upward-popping numbers that stay strictly ABOVE the character's head!
        f.offsetY += f.vy * dt;
        f.vy += 105 * dt;
        if (f.vy > 10) f.vy = 10; // Never drop down over the sprite!
        f.x += f.vx * dt;
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.elapsed += dt;
      if (pt.elapsed >= pt.duration) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z = Math.max(0, pt.z + pt.vz * dt);
    }

    // Slash effects
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].elapsed += dt;
      if (this.slashes[i].elapsed >= this.slashes[i].duration) {
        this.slashes.splice(i, 1);
      }
    }
  }

  private spawnFloatingText(
    text: string,
    x: number,
    y: number,
    style: FloatingTextStyle,
    scale = 1,
    delay = 0
  ): void {
    // Keep skill callouts in a clear upper band (-146) and damage numbers cleanly above head (-118 upward)
    const baseOffsetY =
      style === 'callout'
        ? -146
        : style === 'lex' || style === 'guard' || style === 'miss'
          ? -128
          : -116 - delay * 210;

    this.floatingTexts.push({
      id: nextUid('ft'),
      text,
      x,
      y,
      offsetY: baseOffsetY,
      vy: style === 'callout' ? -24 : style === 'crit' ? -72 : -58,
      vx: style === 'callout' ? 0 : randRange(-0.42, 0.42),
      elapsed: 0,
      duration: style === 'callout' ? 1.05 : style === 'crit' ? 1.05 : 0.9,
      style,
      scale,
      delay,
    });
  }

  private spawnBurstParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    shape: Particle['shape']
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randRange(1.0, 3.6);
      this.particles.push({
        x,
        y,
        z: randRange(18, 42),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: randRange(20, 75),
        size: randRange(3, 5.5),
        color,
        alpha: 1,
        elapsed: 0,
        duration: randRange(0.28, 0.52),
        shape,
      });
    }
  }

  private logEvent(text: string, team: TeamId): void {
    this.recentEvents.unshift({ id: this.eventSeq++, text, team });
    if (this.recentEvents.length > 5) this.recentEvents.pop();
  }

  // ==================== RENDERING ====================

  public render(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    this.updateViewportMetrics(w, h);
    ctx.save();

    // Decaying camera shake
    if (this.shakeIntensity > 0.2) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 1.4;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 1.4;
      ctx.translate(sx, sy);
    }

    // 1. Render Classic Izlude PvP Colosseum Backdrop
    if (
      this.bgLoaded &&
      this.bgImage &&
      this.bgImage.complete &&
      this.bgImage.naturalWidth > 0
    ) {
      ctx.drawImage(this.bgImage, this.imgDrawX, this.imgDrawY, this.imgDrawW, this.imgDrawH);
      // Very subtle warm vignette around far edges so HUD reads effortlessly
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.3, w * 0.5, h * 0.52, w * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(12,8,6,0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Procedural sunlit sandstone fallback
      ctx.fillStyle = '#c8a97e';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Render Ground Zones (Storm Gust, LoV, Sanctuary, Pneuma, Grand Cross, Ankle Snare)
    this.renderGroundZones(ctx);

    // 3. Render Paladin Devotion Golden Chains
    this.renderDevotionChains(ctx);

    // 4. Depth-sort (Y-sort) all units & render them with Lv99 auras + sprites + HP/SP bars
    const sortedUnits = [...this.units].sort((a, b) => {
      const sa = this.cellToScreen(a.x, a.y).y;
      const sb = this.cellToScreen(b.x, b.y).y;
      return sa - sb;
    });

    for (const u of sortedUnits) {
      const pos = this.cellToScreen(u.x, u.y);
      drawROUnit(ctx, u, pos.x, pos.y, pos.scale, this.visualTime, u.id === this.selectedUnitId);

      // Draw Sniper's orbiting/diving White Falcon!
      if (u.alive && u.falconPos) {
        const fPos = this.cellToScreen(u.falconPos.x, u.falconPos.y);
        const fSprite = getFalconSprite(Math.abs(Math.floor(this.visualTime * 7)) % 2);
        const fScale = 1.6 * fPos.scale;
        const flyHeight = (u.falconPos.diving ? 48 : 108 + Math.sin(this.visualTime * 5) * 6) * fPos.scale;
        if (fSprite) {
          ctx.save();
          ctx.translate(fPos.x, fPos.y - flyHeight);
          if (u.facing === -1) ctx.scale(-1, 1);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(fSprite, (-26 * fScale) / 2, (-20 * fScale) / 2, 26 * fScale, 20 * fScale);
          ctx.restore();
        }
      }
    }

    // 5. Render Safety Wall translucent cyan pillars (above units so they wrap the Wizard!)
    this.renderSafetyWalls(ctx);

    // 6. Render Projectiles
    this.renderProjectiles(ctx);

    // 7. Render Slash / Burst Skill VFX
    this.renderSlashes(ctx);

    // 8. Render Particles
    this.renderParticles(ctx);

    // 9. Render Classic RO Floating Damage Numbers & Skill Callouts
    this.renderFloatingTexts(ctx);

    ctx.restore();
  }

  private renderGroundZones(ctx: CanvasRenderingContext2D): void {
    for (const z of this.zones) {
      if (z.type === 'safetyWall') continue;
      const center = this.cellToScreen(z.x, z.y);
      const edge = this.cellToScreen(z.x + z.radius, z.y);
      const rx = Math.max(24, Math.abs(edge.x - center.x) * 1.12);
      const ry = rx * 0.48;
      const fade = Math.min(1, z.remaining * 1.4);

      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.globalAlpha = fade;

      if (z.type === 'stormGust') {
        const grad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
        grad.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
        grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.25)');
        grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Spinning RO blue rune ring
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();

        for (let s = 0; s < 6; s++) {
          const a = this.visualTime * 1.8 + (s * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rx * 0.3, Math.sin(a) * ry * 0.3);
          ctx.lineTo(Math.cos(a) * rx * 0.88, Math.sin(a) * ry * 0.88);
          ctx.stroke();
        }
      } else if (z.type === 'lordOfVermilion') {
        const grad = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
        grad.addColorStop(0, 'rgba(250, 204, 21, 0.32)');
        grad.addColorStop(0.65, 'rgba(168, 85, 247, 0.28)');
        grad.addColorStop(1, 'rgba(126, 34, 206, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (z.type === 'grandCross') {
        // Radiant isometric golden Holy Cross!
        const pulse = 0.75 + Math.sin(this.visualTime * 22) * 0.25;
        ctx.fillStyle = `rgba(254, 240, 138, ${0.58 * pulse})`;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;

        // Cross arm 1
        ctx.beginPath();
        ctx.moveTo(-rx, -ry * 0.28);
        ctx.lineTo(rx, ry * 0.28);
        ctx.lineTo(rx * 0.85, ry * 0.55);
        ctx.lineTo(-rx * 0.85, -ry * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Cross arm 2
        ctx.beginPath();
        ctx.moveTo(-rx * 0.85, ry * 0.55);
        ctx.lineTo(rx * 0.85, -ry * 0.55);
        ctx.lineTo(rx, -ry * 0.28);
        ctx.lineTo(-rx, ry * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (z.type === 'sanctuary') {
        const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, rx);
        grad.addColorStop(0, 'rgba(134, 239, 172, 0.42)');
        grad.addColorStop(0.75, 'rgba(34, 197, 94, 0.22)');
        grad.addColorStop(1, 'rgba(34, 197, 94, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(187, 247, 208, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (z.type === 'pneuma') {
        // Pale green protective mist
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
        grad.addColorStop(0, 'rgba(167, 243, 208, 0.34)');
        grad.addColorStop(0.8, 'rgba(52, 211, 153, 0.22)');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.88, ry * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (z.type === 'ankleSnare') {
        // Metallic bear trap on the sandstone floor
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14 * center.scale, 7 * center.scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 0, 3 * center.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private renderSafetyWalls(ctx: CanvasRenderingContext2D): void {
    for (const z of this.zones) {
      if (z.type !== 'safetyWall') continue;
      const c = this.cellToScreen(z.x, z.y);
      const w = 44 * c.scale;
      const h = 86 * c.scale;
      ctx.save();
      const grad = ctx.createLinearGradient(c.x, c.y - h, c.x, c.y + 8);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.05)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.34)');
      grad.addColorStop(1, 'rgba(125, 211, 252, 0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(c.x - w * 0.5, c.y - h, w, h);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, w * 0.52, 11 * c.scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderDevotionChains(ctx: CanvasRenderingContext2D): void {
    for (const u of this.units) {
      if (!u.alive || !u.devotionMasterId) continue;
      const master = this.units.find((x) => x.id === u.devotionMasterId && x.alive);
      if (!master) continue;

      const a = this.cellToScreen(master.x, master.y);
      const b = this.cellToScreen(u.x, u.y);
      const ay = a.y - 34 * a.scale;
      const by = b.y - 34 * b.scale;

      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -this.visualTime * 36;
      ctx.beginPath();
      ctx.moveTo(a.x, ay);
      ctx.quadraticCurveTo((a.x + b.x) * 0.5, (ay + by) * 0.5 + 16, b.x, by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const p of this.projectiles) {
      const pos = this.cellToScreen(p.x, p.y);
      const dst = this.cellToScreen(p.targetX, p.targetY);
      const angle = Math.atan2(dst.y - pos.y, dst.x - pos.x);
      const py = pos.y - 30 * pos.scale;

      ctx.save();
      ctx.translate(pos.x, py);

      if (p.type === 'arrow' || p.type === 'doubleStrafe' || p.type === 'sharpshooting') {
        ctx.rotate(angle);
        const isSharp = p.type === 'sharpshooting';
        const isDS = p.type === 'doubleStrafe';

        const drawOneArrow = (offsetY: number) => {
          ctx.strokeStyle = isSharp ? '#fef08a' : isDS ? '#fde047' : '#f8fafc';
          ctx.lineWidth = isSharp ? 4.5 : 2.5;
          ctx.beginPath();
          ctx.moveTo(isSharp ? -28 : -16, offsetY);
          ctx.lineTo(12, offsetY);
          ctx.stroke();
          // Arrowhead
          ctx.fillStyle = isSharp ? '#f59e0b' : '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(16, offsetY);
          ctx.lineTo(8, offsetY - 4);
          ctx.lineTo(8, offsetY + 4);
          ctx.closePath();
          ctx.fill();
        };

        if (isDS) {
          drawOneArrow(-4);
          drawOneArrow(4);
        } else {
          drawOneArrow(0);
        }
      } else if (p.type === 'jupitelThunder') {
        // Crackling electric sphere!
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(0, 0, 10 * pos.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 15 * pos.scale, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'shieldBoomerang') {
        ctx.rotate(this.visualTime * 18);
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 12 * pos.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(-3 * pos.scale, -7 * pos.scale, 6 * pos.scale, 14 * pos.scale);
      } else if (p.type === 'grimtooth') {
        // Dark shadow ground spikes!
        ctx.translate(0, 26 * pos.scale);
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-7 * pos.scale, 0);
        ctx.lineTo(0, -24 * pos.scale);
        ctx.lineTo(7 * pos.scale, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderSlashes(ctx: CanvasRenderingContext2D): void {
    for (const s of this.slashes) {
      const pos = this.cellToScreen(s.x, s.y);
      const t = s.elapsed / s.duration;
      const alpha = 1 - t;

      ctx.save();
      ctx.translate(pos.x, pos.y - 28 * pos.scale);
      ctx.globalAlpha = alpha;

      if (s.type === 'sonicBlow') {
        // Rapid iconic crimson X-slashes!
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 4 * pos.scale;
        const r = 34 * pos.scale * (0.7 + t * 0.5);
        for (let i = 0; i < 4; i++) {
          const a = i * 0.78 + t * 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.stroke();
        }
      } else if (s.type === 'bowlingBash') {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 7 * pos.scale;
        const r = 56 * pos.scale * (0.65 + t * 0.55);
        ctx.beginPath();
        ctx.arc(0, 0, r, -0.9, 1.3);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3 * pos.scale;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, -0.7, 1.1);
        ctx.stroke();
      } else if (s.type === 'magnumBreak') {
        ctx.translate(0, 24 * pos.scale);
        const r = 75 * pos.scale * (0.3 + t * 0.9);
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 6 * pos.scale * alpha;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.type === 'bash') {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 5 * pos.scale;
        const r = 28 * pos.scale;
        ctx.beginPath();
        ctx.moveTo(-r, -r);
        ctx.lineTo(r, r);
        ctx.stroke();
      } else if (s.type === 'healPillar' || s.type === 'buffAura') {
        ctx.translate(0, 28 * pos.scale);
        const w = 36 * pos.scale * (0.8 + t * 0.35);
        const h = 95 * pos.scale;
        const grad = ctx.createLinearGradient(0, -h, 0, 0);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, s.color);
        grad.addColorStop(1, 'rgba(255,255,255,0.1)');
        ctx.fillStyle = grad;
        ctx.fillRect(-w * 0.5, -h, w, h);
      } else if (s.type === 'lexAeterna') {
        const r = 34 * pos.scale * (1.2 - t * 0.3);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 4 * pos.scale;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(0, r);
        ctx.moveTo(-r * 0.7, -r * 0.25);
        ctx.lineTo(r * 0.7, -r * 0.25);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D): void {
    for (const pt of this.particles) {
      const pos = this.cellToScreen(pt.x, pt.y);
      const t = pt.elapsed / pt.duration;
      ctx.save();
      ctx.globalAlpha = pt.alpha * (1 - t);
      const px = pos.x;
      const py = pos.y - pt.z * pos.scale;

      if (pt.shape === 'lightning') {
        // Jagged vertical LoV thunderbolt!
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3 * pos.scale;
        ctx.beginPath();
        ctx.moveTo(px + randRange(-8, 8), py - 150 * pos.scale);
        ctx.lineTo(px + randRange(-10, 10), py - 95 * pos.scale);
        ctx.lineTo(px + randRange(-10, 10), py - 45 * pos.scale);
        ctx.lineTo(px, py);
        ctx.stroke();
      } else if (pt.shape === 'ice') {
        ctx.fillStyle = pt.color;
        const s = pt.size * pos.scale;
        ctx.beginPath();
        ctx.moveTo(px, py - s);
        ctx.lineTo(px + s * 0.65, py);
        ctx.lineTo(px, py + s);
        ctx.lineTo(px - s * 0.65, py);
        ctx.closePath();
        ctx.fill();
      } else if (pt.shape === 'cross') {
        ctx.fillStyle = pt.color;
        const s = pt.size * pos.scale;
        ctx.fillRect(px - s * 0.25, py - s, s * 0.5, s * 2);
        ctx.fillRect(px - s, py - s * 0.25, s * 2, s * 0.5);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(px, py, pt.size * pos.scale * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D): void {
    for (const f of this.floatingTexts) {
      if (f.delay > 0) continue;
      const pos = this.cellToScreen(f.x, f.y);
      const t = f.elapsed / f.duration;
      const alpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
      const sx = pos.x;
      const sy = pos.y + f.offsetY * pos.scale;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Pop-in elastic scale
      const pop = f.elapsed < 0.08 ? 0.75 + (f.elapsed / 0.08) * 0.42 : 1.0;

      if (f.style === 'crit') {
        // Iconic Classic Ragnarok Online Red Starburst CRITICAL Badge!
        const rOuter = 26 * pos.scale * f.scale * pop;
        const rInner = 15 * pos.scale * f.scale * pop;
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const spikes = 10;
        for (let s = 0; s < spikes * 2; s++) {
          const rad = s % 2 === 0 ? rOuter : rInner;
          const ang = (s * Math.PI) / spikes;
          const x = sx + Math.cos(ang) * rad * 1.25;
          const y = sy + Math.sin(ang) * rad * 0.85;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const fontSize = Math.round(21 * pos.scale * f.scale * pop);
        ctx.font = `800 ${fontSize}px "JetBrains Mono", monospace`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#450a0a';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle = '#fef08a';
        ctx.fillText(f.text, sx, sy);
      } else if (f.style === 'callout') {
        // Classic RO White-on-Black-Outline Skill Name Callout!
        const fontSize = Math.round(13.5 * pos.scale * f.scale);
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.strokeText(f.text, sx, sy);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(f.text, sx, sy);
      } else {
        const isNum = f.style !== 'miss' && f.style !== 'guard' && f.style !== 'lex';
        const baseFont = isNum ? 18 : 13;
        const fontSize = Math.round(baseFont * pos.scale * f.scale * pop);
        ctx.font = `800 ${fontSize}px ${isNum ? '"JetBrains Mono", monospace' : '"Plus Jakarta Sans", sans-serif'}`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText(f.text, sx, sy);

        if (f.style === 'skill') ctx.fillStyle = '#fde047'; // Classic RO Yellow skill damage
        else if (f.style === 'heal') ctx.fillStyle = '#4ade80'; // Classic RO Emerald Heal
        else if (f.style === 'poison') ctx.fillStyle = '#c084fc'; // RO Purple Poison
        else if (f.style === 'lex') ctx.fillStyle = '#f0abfc';
        else if (f.style === 'guard') ctx.fillStyle = '#93c5fd';
        else if (f.style === 'miss') ctx.fillStyle = '#e2e8f0';
        else ctx.fillStyle = '#ffffff'; // Classic RO White normal hit

        ctx.fillText(f.text, sx, sy);
      }

      ctx.restore();
    }
  }

  // ==================== HUD SNAPSHOT ====================

  public getHudSnapshot(): HudSnapshot {
    let team1Hp = 0;
    let team1MaxHp = 0;
    let team2Hp = 0;
    let team2MaxHp = 0;
    let team1Alive = 0;
    let team2Alive = 0;

    const unitSummaries: UnitHudSummary[] = this.units.map((u) => {
      if (u.team === 1) {
        team1Hp += Math.max(0, Math.round(u.hp));
        team1MaxHp += u.maxHp;
        if (u.alive) team1Alive += 1;
      } else {
        team2Hp += Math.max(0, Math.round(u.hp));
        team2MaxHp += u.maxHp;
        if (u.alive) team2Alive += 1;
      }

      return {
        id: u.id,
        name: u.name,
        job: u.job,
        team: u.team,
        hp: Math.max(0, Math.round(u.hp)),
        maxHp: u.maxHp,
        sp: Math.max(0, Math.round(u.sp)),
        maxSp: u.maxSp,
        alive: u.alive,
        roleTag: u.blueprint.roleTag,
        baseLevel: u.blueprint.baseLevel,
        jobLevel: u.blueprint.jobLevel,
        isTranscendent: u.blueprint.isTranscendent,
        baseStats: u.blueprint.baseStats,
        jobBonuses: u.blueprint.jobBonuses,
        statPointsUsed: calcTotalStatPointsUsed(u.blueprint.baseStats),
        statPointsBudget: getStatPointBudget(u.blueprint.isTranscendent),
        derived: u.derived,
        weaponName: u.blueprint.weaponName,
        activeStatuses: Object.keys(u.statuses) as StatusEffectType[],
        castingName: u.casting ? u.casting.skillName : null,
        damageDealt: Math.round(u.damageDealt),
        damageTaken: Math.round(u.damageTaken),
        healingDone: Math.round(u.healingDone),
        kills: u.kills,
      };
    });

    return {
      phase: this.phase,
      elapsedTime: this.elapsedTime,
      team1Hp,
      team1MaxHp,
      team2Hp,
      team2MaxHp,
      team1Alive,
      team2Alive,
      winner: this.winner,
      units: unitSummaries,
      selectedUnitId: this.selectedUnitId,
      recentEvents: [...this.recentEvents],
    };
  }
}
