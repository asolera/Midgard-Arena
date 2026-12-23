import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  HAIR_COLORS,
  HAIR_STYLE_NAMES,
  ITEMS_DB,
  JOB_META,
  MAX_PARTY_SLOTS,
  PRT_FILD08_BG_URL,
  isTranscendentJob,
} from '../database';
import { canSpendSkillPoints, canSpendStatPoints, computeRpgDerivedStats } from '../formulas';
import {
  AccountState,
  BaseStats,
  Gender,
  HairColorId,
  MAX_ACCOUNT_CHARACTERS,
  PlayerCharacter,
} from '../types';
import { HeroSpritePreview } from './HeroSpritePreview';

interface CharacterSelectScreenProps {
  account: AccountState;
  initialCreating?: boolean;
  onSelectCharacter: (charId: string) => void;
  onTogglePartyMember: (charId: string) => void;
  onSwitchPartyToChar: (charId: string) => void;
  onCreateCharacter: (params: {
    name: string;
    gender: Gender;
    hairStyle: number;
    hairColor: HairColorId;
    baseStats: BaseStats;
  }) => void;
  onRenameCharacter: (charId: string, newName: string) => { ok: boolean; error?: string };
  onDeleteCharacter: (charId: string) => void;
  onOpenPvpPoc: () => void;
}

const MAX_ROSTER_SLOTS = MAX_ACCOUNT_CHARACTERS;
const INITIAL_STAT_BUDGET = 30; // 6 stats starting at 1 = 6, plus 24 free points (each 1..9)

const STAT_LIST: {
  key: keyof BaseStats;
  label: string;
  hint: string;
  barColor: string;
}[] = [
  { key: 'str', label: 'STR', hint: 'Melee ATK', barColor: 'bg-amber-400' },
  { key: 'agi', label: 'AGI', hint: 'FLEE & ASPD', barColor: 'bg-emerald-400' },
  { key: 'vit', label: 'VIT', hint: 'MaxHP & DEF', barColor: 'bg-orange-400' },
  { key: 'int', label: 'INT', hint: 'MATK & MaxSP', barColor: 'bg-sky-400' },
  { key: 'dex', label: 'DEX', hint: 'HIT, Bow & Cast', barColor: 'bg-yellow-300' },
  { key: 'luk', label: 'LUK', hint: 'CRIT & Dodge', barColor: 'bg-purple-400' },
];

function StatHexagram({ stats }: { stats: BaseStats }) {
  const axes: { key: keyof BaseStats; label: string; angle: number }[] = [
    { key: 'str', label: 'STR', angle: -90 },
    { key: 'agi', label: 'AGI', angle: -30 },
    { key: 'vit', label: 'VIT', angle: 30 },
    { key: 'int', label: 'INT', angle: 90 },
    { key: 'luk', label: 'LUK', angle: 150 },
    { key: 'dex', label: 'DEX', angle: 210 },
  ];
  const cx = 86;
  const cy = 76;
  const maxR = 52;

  const pt = (angleDeg: number, r: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r] as const;
  };

  const outerPoly = axes.map((a) => pt(a.angle, maxR).join(',')).join(' ');
  const midPoly = axes.map((a) => pt(a.angle, maxR * 0.55).join(',')).join(' ');
  const statPoly = axes
    .map((a) => {
      const r = maxR * (0.16 + (stats[a.key] / 9) * 0.84);
      return pt(a.angle, r).join(',');
    })
    .join(' ');

  return (
    <svg width="172" height="152" viewBox="0 0 172 152" className="mx-auto shrink-0">
      <polygon points={outerPoly} fill="rgba(15, 23, 42, 0.55)" stroke="rgba(217, 179, 108, 0.32)" strokeWidth="1" />
      <polygon points={midPoly} fill="none" stroke="rgba(217, 179, 108, 0.16)" strokeWidth="1" strokeDasharray="2 2" />
      {axes.map((a) => {
        const [x, y] = pt(a.angle, maxR);
        return <line key={a.key} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(217, 179, 108, 0.2)" strokeWidth="1" />;
      })}
      <polygon points={statPoly} fill="rgba(56, 189, 248, 0.34)" stroke="#7dd3fc" strokeWidth="2" />
      {axes.map((a) => {
        const [lx, ly] = pt(a.angle, maxR + 14);
        return (
          <text
            key={a.key}
            x={lx}
            y={ly + 3}
            textAnchor="middle"
            className="fill-[#e6d7b9] text-[10px] font-bold"
          >
            {a.label}
          </text>
        );
      })}
    </svg>
  );
}

export function CharacterSelectScreen({
  account,
  initialCreating = false,
  onSelectCharacter,
  onTogglePartyMember,
  onSwitchPartyToChar,
  onCreateCharacter,
  onRenameCharacter,
  onDeleteCharacter,
  onOpenPvpPoc,
}: CharacterSelectScreenProps) {
  const [creating, setCreating] = useState(initialCreating || account.characters.length === 0);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renamingCharId, setRenamingCharId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameError, setRenameError] = useState<string | null>(null);

  // Character creation form state
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [hairStyle, setHairStyle] = useState(0);
  const [hairColor, setHairColor] = useState<HairColorId>('blonde');
  const [baseStats, setBaseStats] = useState<BaseStats>({
    str: 5,
    int: 5,
    agi: 5,
    luk: 5,
    vit: 5,
    dex: 5,
  });
  const [error, setError] = useState<string | null>(null);

  const selectedChar: PlayerCharacter | null =
    account.characters[activeSlotIdx] ?? account.characters[0] ?? null;

  const totalSpent =
    baseStats.str + baseStats.agi + baseStats.vit + baseStats.int + baseStats.dex + baseStats.luk;
  const pointsRemaining = INITIAL_STAT_BUDGET - totalSpent;

  const adjustStat = (key: keyof BaseStats, delta: number) => {
    setBaseStats((prev) => {
      const curSpent = prev.str + prev.agi + prev.vit + prev.int + prev.dex + prev.luk;
      const remaining = INITIAL_STAT_BUDGET - curSpent;
      const nextVal = prev[key] + delta;
      if (nextVal < 1 || nextVal > 9) return prev;
      if (delta > 0 && remaining < delta) return prev;
      return { ...prev, [key]: nextVal };
    });
  };

  const applyPreset = (preset: 'melee' | 'agi' | 'mage' | 'balanced') => {
    if (preset === 'melee') setBaseStats({ str: 9, int: 1, agi: 9, luk: 1, vit: 1, dex: 9 });
    else if (preset === 'agi') setBaseStats({ str: 7, int: 1, agi: 9, luk: 3, vit: 3, dex: 7 });
    else if (preset === 'mage') setBaseStats({ str: 1, int: 9, agi: 6, luk: 1, vit: 4, dex: 9 });
    else setBaseStats({ str: 5, int: 5, agi: 5, luk: 5, vit: 5, dex: 5 });
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 3 || trimmed.length > 16) {
      setError('O apelido deve ter entre 3 e 16 caracteres.');
      return;
    }
    if (!/^[a-zA-Z0-9_\-\s]+$/.test(trimmed)) {
      setError('Use apenas letras, números, espaço, _ ou -.');
      return;
    }
    const duplicate = account.characters.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setError('Esse apelido já existe na sua conta. Escolha um apelido único.');
      return;
    }
    if (pointsRemaining > 0) {
      setError(`Distribua todos os ${pointsRemaining} pontos de atributo restantes antes de criar.`);
      return;
    }
    setError(null);
    onCreateCharacter({
      name: trimmed,
      gender,
      hairStyle,
      hairColor,
      baseStats,
    });
    setName('');
    setCreating(false);
  };

  const previewWeapon = ITEMS_DB[1201];
  const previewArmor = ITEMS_DB[2301];

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col items-center overflow-x-hidden overflow-y-auto bg-[#120f0c] lg:h-screen lg:justify-center lg:overflow-hidden">
      {/* Atmospheric prt_fild08 background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: `url(${PRT_FILD08_BG_URL})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#120f0c]/80 via-[#14100d]/70 to-[#0e0b09]/95" />

      {/* Top Bar */}
      <header className="relative z-10 flex w-full max-w-5xl flex-col gap-2.5 px-4 pt-4 pb-2 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pt-5 sm:pb-3">
        <div>
          <h1 className="font-display text-xl font-bold tracking-[0.14em] text-[#f5d999] drop-shadow sm:text-2xl">
            MIDGARD ARENA
          </h1>
          <p className="text-[11px] tracking-wider text-[#b7a587] sm:text-xs">
            Rune-Midgarts Pre-Renewal Auto-Battler • v1.0 (prt_fild08)
          </p>
        </div>

        <button
          onClick={onOpenPvpPoc}
          className="flex w-fit items-center gap-2 rounded border border-[#c8a15a]/45 bg-[#231b14]/90 px-3.5 py-2 text-xs font-semibold text-[#f3dfb6] transition hover:border-[#f0c774] hover:bg-[#31261c] cursor-pointer"
        >
          <Swords className="h-3.5 w-3.5 text-[#f0c774]" />
          Arena PvP 3v3 (PoC Lv99)
        </button>
      </header>

      {/* Main Classic RO Panel */}
      <section className="relative z-10 flex w-full max-w-5xl flex-1 items-start justify-center px-3 pb-6 sm:px-6 lg:items-center lg:overflow-y-auto">
        {creating ? (
          /* ==================== CHARACTER CREATION SCREEN ==================== */
          <form
            onSubmit={handleSubmitCreate}
            className="w-full max-w-4xl overflow-hidden rounded-lg border-2 border-[#c8a15a]/70 bg-[#1a1511]/95 shadow-2xl"
          >
            {/* Classic RO Window Title Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8a15a]/40 bg-gradient-to-r from-[#2e2318] via-[#3c2d1e] to-[#2e2318] px-4 py-2.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#f5d999]" />
                <span className="font-display text-xs font-bold tracking-widest text-[#f5e5c4] sm:text-sm">
                  CRIAÇÃO DE PERSONAGEM — NOVICE
                </span>
              </div>
              {account.characters.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="text-xs font-semibold text-[#d6c29f] hover:text-white cursor-pointer"
                >
                  Voltar à Seleção
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 sm:gap-6 sm:p-6 md:grid-cols-12">
              {/* Left Column: Live Sprite Preview + Appearance */}
              <div className="flex flex-col items-center md:col-span-5">
                <div className="relative flex h-44 w-full flex-col items-center justify-center rounded border border-[#c8a15a]/35 bg-gradient-to-b from-[#251f19] to-[#15110e]">
                  <span className="absolute top-2 left-2.5 text-[10px] font-bold tracking-widest text-[#a69274]">
                    NOVICE • LV 1 / JOB 1
                  </span>
                  <HeroSpritePreview
                    job="novice"
                    gender={gender}
                    hairStyle={hairStyle}
                    hairColor={hairColor}
                    weaponType="dagger"
                    useHairStylePreview
                    width={136}
                    height={136}
                  />
                  <span className="absolute bottom-2 text-[11px] font-medium text-[#d6c29f]">
                    {HAIR_STYLE_NAMES[hairStyle]}
                  </span>
                </div>

                {/* Nickname */}
                <div className="mt-4 w-full">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#d6c29f]">
                    Apelido Único (Nickname)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: PronteraKnight"
                    maxLength={16}
                    autoFocus
                    className="w-full rounded border border-[#c8a15a]/45 bg-[#120e0b] px-3 py-2 text-sm text-[#fff8ec] placeholder-[#6c5d48] outline-none focus:border-[#f0c774]"
                  />
                </div>

                {/* Gender */}
                <div className="mt-3 grid w-full grid-cols-2 gap-2">
                  {(['male', 'female'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`rounded border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                        gender === g
                          ? 'border-[#f0c774] bg-[#3a2b1a] text-[#fff2d6]'
                          : 'border-[#c8a15a]/25 bg-[#16120e] text-[#a9987e] hover:border-[#c8a15a]/50'
                      }`}
                    >
                      {g === 'male' ? '♂ Male' : '♀ Female'}
                    </button>
                  ))}
                </div>

                {/* Hair Style Switcher */}
                <div className="mt-3 flex w-full items-center justify-between rounded border border-[#c8a15a]/30 bg-[#14100d] px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setHairStyle((h) => (h + 5) % 6)}
                    className="rounded p-1 text-[#d6c29f] hover:bg-[#2a2016] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="text-center">
                    <div className="text-[10px] uppercase tracking-wider text-[#9d8a6d]">Hair Style</div>
                    <div className="text-xs font-bold text-[#f3e4c6]">
                      #{hairStyle + 1} — {HAIR_STYLE_NAMES[hairStyle]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHairStyle((h) => (h + 1) % 6)}
                    className="rounded p-1 text-[#d6c29f] hover:bg-[#2a2016] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Hair Color Swatches */}
                <div className="mt-3 w-full">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9d8a6d]">
                    Hair Color
                  </div>
                  <div className="grid grid-cols-8 gap-1.5">
                    {HAIR_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        onClick={() => setHairColor(c.id)}
                        style={{ backgroundColor: c.hex }}
                        className={`h-7 w-full rounded border-2 transition cursor-pointer ${
                          hairColor === c.id
                            ? 'scale-110 border-white shadow-[0_0_8px_rgba(255,255,255,0.6)]'
                            : 'border-[#2c2218] opacity-80 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Independent 6-Stat Allocator (30 total points, each 1..9) */}
              <div className="flex flex-col justify-between md:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xs font-bold uppercase tracking-widest text-[#f0c774]">
                        Atributos Iniciais (1–9)
                      </h2>
                      <span
                        className={`font-mono-num rounded border px-2 py-0.5 text-[11px] font-extrabold ${
                          pointsRemaining > 0
                            ? 'border-amber-400/70 bg-amber-950/70 text-amber-200'
                            : 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300'
                        }`}
                      >
                        Pontos: {pointsRemaining}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {(
                        [
                          ['melee', 'STR/AGI/DEX'],
                          ['mage', 'INT/DEX/VIT'],
                          ['balanced', 'Equilibrado'],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => applyPreset(key)}
                          className="rounded border border-[#c8a15a]/30 bg-[#231b14] px-2 py-0.5 text-[10px] font-semibold text-[#dfd0b4] hover:border-[#f0c774] cursor-pointer"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-col items-center gap-4 sm:flex-row">
                    <StatHexagram stats={baseStats} />

                    <div className="w-full flex-1 space-y-1.5">
                      {STAT_LIST.map((st) => {
                        const val = baseStats[st.key];
                        return (
                          <div
                            key={st.key}
                            className="flex items-center gap-2 rounded border border-[#c8a15a]/25 bg-[#130f0c] px-2.5 py-1.5"
                          >
                            <div className="w-24 shrink-0">
                              <span className="text-xs font-extrabold text-[#f5d999]">
                                {st.label}
                              </span>
                              <span className="ml-1.5 text-[9px] text-[#8f7e64]">{st.hint}</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => adjustStat(st.key, -1)}
                              disabled={val <= 1}
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#c8a15a]/35 bg-[#241c15] text-xs font-bold text-[#e6d5b8] transition hover:border-[#f0c774] disabled:opacity-30 cursor-pointer"
                            >
                              -
                            </button>

                            <div className="h-2 flex-1 overflow-hidden rounded bg-[#231c16]">
                              <div
                                className={`h-full transition-all ${st.barColor}`}
                                style={{ width: `${(val / 9) * 100}%` }}
                              />
                            </div>

                            <span className="font-mono-num w-5 text-center text-sm font-extrabold text-[#fff4db]">
                              {val}
                            </span>

                            <button
                              type="button"
                              onClick={() => adjustStat(st.key, +1)}
                              disabled={val >= 9 || pointsRemaining <= 0}
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#c8a15a]/45 bg-[#2c2116] text-xs font-bold text-[#fef08a] transition hover:border-[#f0c774] disabled:opacity-30 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Starting Gear + Map Notice */}
                <div className="mt-4 rounded border border-[#c8a15a]/25 bg-[#14100c] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#9d8a6d]">
                    Equipamento Inicial • Mapa de Origem: prt_fild08
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <img src={previewWeapon.icon} alt="" className="h-6 w-6 [image-rendering:pixelated]" />
                      <div>
                        <div className="text-xs font-bold text-[#f4e5c7]">{previewWeapon.name}</div>
                        <div className="text-[10px] text-[#a7957a]">ATK {previewWeapon.atk} • Dagger</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <img src={previewArmor.icon} alt="" className="h-6 w-6 [image-rendering:pixelated]" />
                      <div>
                        <div className="text-xs font-bold text-[#f4e5c7]">{previewArmor.name}</div>
                        <div className="text-[10px] text-[#a7957a]">DEF {previewArmor.def} • Armor</div>
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="mt-3 rounded border border-red-500/40 bg-red-950/50 px-3 py-1.5 text-xs text-red-200">
                    {error}
                  </p>
                )}

                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    className="rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-7 py-2.5 text-sm font-bold tracking-wide text-[#fff8e7] shadow-lg transition hover:brightness-110 cursor-pointer"
                  >
                    Criar Novice e Iniciar em prt_fild08
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          /* ==================== CHARACTER SELECTION & ACTIVE PARTY SETUP ==================== */
          <div className="w-full max-w-4xl overflow-hidden rounded-lg border-2 border-[#c8a15a]/70 bg-[#1a1511]/95 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8a15a]/40 bg-gradient-to-r from-[#2e2318] via-[#3c2d1e] to-[#2e2318] px-5 py-2.5">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#f5d999]" />
                <span className="font-display text-sm font-bold tracking-widest text-[#f5e5c4]">
                  PERSONAGENS ({account.characters.length}/{MAX_ROSTER_SLOTS})
                </span>
                <span className="ml-2 flex items-center gap-1 rounded bg-emerald-950/80 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                  <Users className="h-3 w-3" />
                  Equipe Ativa: {account.partyIds.length}/{account.unlockedPartySlots}
                </span>
              </div>
              <span className="font-mono-num text-xs font-semibold text-[#f0c774]">
                Zeny da Conta: {account.zeny.toLocaleString()}z
              </span>
            </div>

            <div className="p-6">
              {(() => {
                const firstPartyChar = account.characters.find((c) =>
                  account.partyIds.includes(c.id)
                );
                const activePartyIsTrans = firstPartyChar
                  ? isTranscendentJob(firstPartyChar.job)
                  : null;
                const hasTrans = account.characters.some((c) => isTranscendentJob(c.job));
                const hasNormal = account.characters.some((c) => !isTranscendentJob(c.job));
                return hasTrans && hasNormal ? (
                  <div className="mb-4 flex items-start gap-2 rounded border border-amber-400/45 bg-amber-950/35 px-3 py-2 text-xs text-amber-100">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <span>
                      Equipes não podem misturar personagens <strong>Transcendentes</strong> e{' '}
                      <strong>Não-Transcendentes</strong>. Equipe atual:{' '}
                      <strong className="text-[#fef08a]">
                        {activePartyIsTrans ? 'Transcendente' : 'Normal (Não-Trans)'}
                      </strong>
                      .
                    </span>
                  </div>
                ) : null;
              })()}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                {account.characters.map((char, idx) => {
                  const isSelected = selectedChar?.id === char.id;
                  const inParty = account.partyIds.includes(char.id);
                  const hasPts = canSpendStatPoints(char) || canSpendSkillPoints(char);
                  const partyFull = account.partyIds.length >= account.unlockedPartySlots;
                  const weaponItem = char.equipment.weapon ? ITEMS_DB[char.equipment.weapon] : undefined;
                  const firstPartyChar = account.characters.find((c) =>
                    account.partyIds.includes(c.id)
                  );
                  const activePartyIsTrans = firstPartyChar
                    ? isTranscendentJob(firstPartyChar.job)
                    : null;
                  const charIsTrans = isTranscendentJob(char.job);
                  const incompatibleTier =
                    !inParty && activePartyIsTrans !== null && charIsTrans !== activePartyIsTrans;

                  return (
                    <div
                      key={char.id}
                      onClick={() => setActiveSlotIdx(idx)}
                      className={`relative flex h-60 cursor-pointer flex-col items-center justify-between rounded-md border-2 p-3 transition ${
                        isSelected
                          ? 'border-[#f5d999] bg-gradient-to-b from-[#2c2218] to-[#19130f] shadow-[0_0_20px_rgba(240,199,116,0.2)]'
                          : 'border-[#c8a15a]/30 bg-[#15110e] hover:border-[#c8a15a]/65'
                      }`}
                    >
                      {/* Name + Trans Badge + Red Dot if Unspent Points */}
                      <div className="flex w-full items-center justify-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[#fff4de]">
                          {char.name}
                        </span>
                        {charIsTrans && (
                          <span className="shrink-0 rounded border border-fuchsia-400/55 bg-fuchsia-950/75 px-1 py-0.2 text-[8.5px] font-extrabold uppercase text-fuchsia-200">
                            Trans
                          </span>
                        )}
                        {hasPts && (
                          <span
                            title="Pontos de Atributo/Skill para distribuir!"
                            className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.95)]"
                          />
                        )}
                      </div>

                      <HeroSpritePreview
                        job={char.job}
                        gender={char.gender}
                        hairStyle={char.hairStyle}
                        hairColor={char.hairColor}
                        weaponType={weaponItem?.weaponType}
                        hasShield={Boolean(char.equipment.shield)}
                        headTopId={char.equipment.headTop}
                        headMidId={char.equipment.headMid}
                        headLowId={char.equipment.headLow}
                        useHairStylePreview={char.job === 'novice'}
                        width={98}
                        height={98}
                      />

                      <div className="w-full space-y-1.5 text-center">
                        <div>
                          <div className="text-xs font-bold text-[#f0c774]">
                            {JOB_META[char.job].name}
                          </div>
                          <div className="font-mono-num text-[11px] text-[#c8b89d]">
                            Base {char.baseLevel} / Job {char.jobLevel}
                          </div>
                        </div>

                        {incompatibleTier ? (
                          <button
                            type="button"
                            title="Não é possível misturar Transcendentes e Não-Transcendentes na mesma equipe. Clique para trocar a equipe ativa para este personagem."
                            onClick={(e) => {
                              e.stopPropagation();
                              onSwitchPartyToChar(char.id);
                            }}
                            className="flex w-full items-center justify-center gap-1 rounded border border-fuchsia-400/60 bg-fuchsia-950/75 py-1 text-[10px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-900/85 cursor-pointer"
                          >
                            Trocar Equipe
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={inParty ? account.partyIds.length <= 1 : partyFull}
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePartyMember(char.id);
                            }}
                            className={`flex w-full items-center justify-center gap-1 rounded border py-1 text-[10px] font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                              inParty
                                ? 'border-emerald-400/70 bg-emerald-950/80 text-emerald-200 hover:bg-red-950/80 hover:border-red-400/60 hover:text-red-200'
                                : 'border-[#c8a15a]/45 bg-[#231b14] text-[#f0c774] hover:border-[#fef08a]'
                            }`}
                          >
                            {inParty ? (
                              <>
                                <Check className="h-3 w-3" />
                                Na Equipe
                              </>
                            ) : partyFull ? (
                              `Slots Cheios (${account.unlockedPartySlots}/${MAX_PARTY_SLOTS})`
                            ) : (
                              '+ Colocar na Equipe'
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Create New Novice Slot (up to 8 characters in account!) */}
                {account.characters.length < MAX_ROSTER_SLOTS && (
                  <button
                    onClick={() => setCreating(true)}
                    className="group flex h-60 flex-col items-center justify-center rounded-md border border-dashed border-[#c8a15a]/40 bg-[#14100d]/70 p-4 text-center transition hover:border-[#f0c774] hover:bg-[#211a14] cursor-pointer"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#c8a15a]/40 bg-[#1f1812] text-[#d6b36e] transition group-hover:scale-110">
                      <Plus className="h-5 w-5" />
                    </div>
                    <span className="mt-3 text-xs font-bold text-[#d8c4a0]">
                      Novo Personagem
                    </span>
                    <span className="mt-1 text-[11px] text-[#8d7c63]">Criar Novo Novice</span>
                  </button>
                )}
              </div>

              {/* Selected Character Details & Enter Button */}
              {selectedChar && (
                <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded border border-[#c8a15a]/35 bg-[#130f0c] p-4 sm:flex-row">
                  {(() => {
                    const d = computeRpgDerivedStats(selectedChar);
                    return (
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                        <div>
                          <div className="text-[10px] uppercase text-[#98866a]">Personagem</div>
                          {renamingCharId === selectedChar.id ? (
                            <div className="mt-0.5 flex flex-col gap-1">
                              <div className="flex items-center gap-1.5">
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
                                        setRenamingCharId(null);
                                        setRenameError(null);
                                      } else {
                                        setRenameError(res.error ?? 'Nome inválido.');
                                      }
                                    } else if (e.key === 'Escape') {
                                      setRenamingCharId(null);
                                      setRenameError(null);
                                    }
                                  }}
                                  className="w-36 rounded border border-[#f0c774] bg-[#1b1510] px-2 py-0.5 text-xs font-bold text-[#fff8ec] outline-none"
                                />
                                <button
                                  type="button"
                                  title="Salvar nome"
                                  onClick={() => {
                                    const res = onRenameCharacter(selectedChar.id, renameDraft);
                                    if (res.ok) {
                                      setRenamingCharId(null);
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
                                    setRenamingCharId(null);
                                    setRenameError(null);
                                  }}
                                  className="rounded border border-[#c8a15a]/40 bg-[#231b14] p-1 text-[#dfd0b4] hover:text-white cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              {renameError && (
                                <span className="text-[10px] font-semibold text-red-400">
                                  {renameError}
                                </span>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 font-bold text-[#fff5e2]">
                              <span>
                                {selectedChar.name}{' '}
                                <span className="text-[#f0c774]">
                                  ({JOB_META[selectedChar.job].name})
                                </span>
                              </span>
                              <button
                                type="button"
                                title="Renomear personagem"
                                onClick={() => {
                                  setRenamingCharId(selectedChar.id);
                                  setRenameDraft(selectedChar.name);
                                  setRenameError(null);
                                }}
                                className="rounded border border-[#c8a15a]/35 bg-[#201912] p-1 text-[#d6c29f] transition hover:border-[#f0c774] hover:text-[#fff4de] cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-[#98866a]">HP / SP</div>
                          <div className="font-mono-num font-bold text-[#86efac]">
                            {selectedChar.hp}/{d.maxHp}{' '}
                            <span className="text-[#7dd3fc]">
                              • {selectedChar.sp}/{d.maxSp}
                            </span>
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase text-[#98866a]">Atributos</div>
                          <div className="font-mono-num text-[#e6d7bd]">
                            STR {selectedChar.baseStats.str} • AGI {selectedChar.baseStats.agi} • VIT{' '}
                            {selectedChar.baseStats.vit} • INT {selectedChar.baseStats.int} • DEX{' '}
                            {selectedChar.baseStats.dex} • LUK {selectedChar.baseStats.luk}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="flex items-center gap-2.5 shrink-0">
                    {confirmDeleteId === selectedChar.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            onDeleteCharacter(selectedChar.id);
                            setConfirmDeleteId(null);
                            setActiveSlotIdx(0);
                          }}
                          className="rounded border border-red-400 bg-red-800 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                        >
                          Confirmar Exclusão
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded border border-[#c8a15a]/40 bg-[#231b14] px-2.5 py-2 text-xs text-[#dfd0b4] cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(selectedChar.id)}
                        title="Excluir personagem"
                        className="rounded border border-red-900/60 bg-[#241212] p-2.5 text-red-300 transition hover:border-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      onClick={() => onSelectCharacter(selectedChar.id)}
                      className="flex items-center gap-2 rounded border border-[#f5d999] bg-gradient-to-b from-[#b9822d] to-[#865817] px-6 py-2.5 text-sm font-bold text-[#fff8e7] shadow-lg transition hover:brightness-110 cursor-pointer"
                    >
                      <Shield className="h-4 w-4" />
                      Entrar em Midgard ({account.partyIds.length} na Equipe)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
