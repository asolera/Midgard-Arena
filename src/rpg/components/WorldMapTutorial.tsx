import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  HelpCircle,
  Map,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Swords,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Zap,
} from 'lucide-react';
import { roAudio } from '../../game/audio';

const TUTORIAL_STORAGE_KEY = 'midgard_ro_tutorial_seen_v1';

export function hasSeenWorldTutorial(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWorldTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota errors
  }
}

export function clearWorldTutorialSeen(): void {
  try {
    localStorage.removeItem(TUTORIAL_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export type TutorialTargetId =
  | 'party-header'
  | 'world-map'
  | 'explore-action'
  | 'map-panel'
  | 'bestiary-or-npcs'
  | 'exploration-shop'
  | 'consumable-hotbar'
  | 'footer-actions'
  | 'tutorial-trigger';

type PreferredSide = 'top' | 'bottom' | 'left' | 'right' | 'center';

interface TutorialStepDef {
  id: string;
  targetId: TutorialTargetId | null;
  preferredSide: PreferredSide;
  title: string;
  body: string;
  tip: string;
  icon: 'welcome' | 'party' | 'map' | 'explore' | 'mastery' | 'bestiary' | 'shop' | 'hotbar' | 'menus' | 'help';
  padding?: number;
}

interface WorldMapTutorialProps {
  open: boolean;
  isTown: boolean;
  onStepTargetChange?: (targetId: TutorialTargetId | null) => void;
  onFinish: () => void;
  onSkip: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

function StepIcon({ kind }: { kind: TutorialStepDef['icon'] }) {
  const cls = 'h-4 w-4 text-[#f5d999] shrink-0';
  switch (kind) {
    case 'welcome':
      return <Sparkles className={cls} />;
    case 'party':
      return <Users className={cls} />;
    case 'map':
      return <Map className={cls} />;
    case 'explore':
      return <Compass className={cls} />;
    case 'mastery':
      return <Swords className={cls} />;
    case 'bestiary':
      return <ShieldAlert className={cls} />;
    case 'shop':
      return <ShoppingBag className={cls} />;
    case 'hotbar':
      return <Zap className={cls} />;
    case 'menus':
      return <Backpack className={cls} />;
    case 'help':
      return <HelpCircle className={cls} />;
    default:
      return <BookOpen className={cls} />;
  }
}

export function WorldMapTutorial({
  open,
  isTown,
  onStepTargetChange,
  onFinish,
  onSkip,
}: WorldMapTutorialProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [cardSize, setCardSize] = useState({ w: 360, h: 240 });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const steps: TutorialStepDef[] = useMemo(
    () => [
      {
        id: 'welcome',
        targetId: null,
        preferredSide: 'center',
        title: 'Bem-vindo à Midgard Arena',
        body: 'Monte sua equipe de até 4 heróis no universo clássico de Ragnarok Online, explore campos e dungeons em combate automático e evolua até as Transclasses.',
        tip: 'Este guia rápido destaca cada área da tela. Você pode pular agora ou rever sempre que quiser.',
        icon: 'welcome',
      },
      {
        id: 'party',
        targetId: 'party-header',
        preferredSide: 'bottom',
        title: 'Sua Equipe, HP/SP e Recuperação',
        body: 'Aqui ficam os heróis ativos na equipe. Clique em um personagem para selecioná-lo, use Sit para regenerar HP/SP 2x mais rápido e ative Poções ASPD para acelerar ataques.',
        tip: 'Um ponto vermelho no nome indica pontos de atributo ou habilidade prontos para distribuir.',
        icon: 'party',
        padding: 6,
      },
      {
        id: 'map',
        targetId: 'world-map',
        preferredSide: 'right',
        title: 'Mapa-Múndi de Rune-Midgarts',
        body: 'Acompanhe sua posição atual (dourado), campos liberados (verde), cidades seguras (azul) e dungeons (roxo). Clique em qualquer região liberada para viajar.',
        tip: 'Use a roda do mouse ou os botões no canto superior direito do mapa para dar zoom e arrastar.',
        icon: 'map',
        padding: 4,
      },
      {
        id: 'explore',
        targetId: 'explore-action',
        preferredSide: 'top',
        title: 'Explorar e Entrar em Batalha',
        body: 'Este é o botão principal de ação. Em campos e dungeons, ele inicia um encontro automático em tempo real; em cidades, leva você de volta aos campos.',
        tip: 'Se algum herói estiver sentado descansando, levante a equipe antes de partir para a luta.',
        icon: 'explore',
        padding: 6,
      },
      {
        id: 'mastery',
        targetId: 'map-panel',
        preferredSide: 'left',
        title: 'Dificuldades, Maestria e Recompensas',
        body: 'Cada campo possui 4 dificuldades (Fácil, Médio, Difícil e Insano) além dos desafios únicos Inferno. Limpar uma dificuldade libera a próxima e gera caixas de recompensa.',
        tip: 'Derrotar monstros também rende Pontos de Exploração globais para expandir sua aventura.',
        icon: 'mastery',
        padding: 6,
      },
      {
        id: 'bestiary',
        targetId: 'bestiary-or-npcs',
        preferredSide: 'left',
        title: isTown ? 'NPCs da Cidade' : 'Bestiário de Monstros',
        body: isTown
          ? 'Nas cidades seguras você fala com a Kafra (armazém, teleporte e cura), compra consumíveis e equipamentos nas lojas e refina itens no Ferreiro.'
          : 'Conforme derrota monstros do mapa, o bestiário revela nível, elemento, chance de aparição e drops. Clique em um monstro revelado para ver fraquezas elementais.',
        tip: isTown
          ? 'Salve seu ponto de retorno na Kafra para usar Asas de Borboleta quando precisar voltar rápido.'
          : 'Ao visitar cidades como Prontera, este painel mostra os NPCs de loja, Kafra e Ferreiro.',
        icon: 'bestiary',
        padding: 6,
      },
      {
        id: 'shop',
        targetId: 'exploration-shop',
        preferredSide: 'left',
        title: 'Loja de Exploração & Novos Mapas',
        body: 'Troque seus Pontos de Exploração para liberar novos slots na equipe (até 4 heróis simultâneos) e desbloquear campos vizinhos, cidades e entradas de dungeons.',
        tip: 'Desbloquear o 2º slot de equipe e a cidade de Prontera é uma ótima meta inicial.',
        icon: 'shop',
        padding: 6,
      },
      {
        id: 'hotbar',
        targetId: 'consumable-hotbar',
        preferredSide: 'right',
        title: 'Atalhos Rápidos de Consumíveis',
        body: 'Vincule poções de HP/SP, Asas de Mosca ou Borboleta nos 10 slots laterais clicando em um espaço vazio (ou botão direito para trocar).',
        tip: 'Pressione as teclas 1 a 0 do teclado para usar os itens configurados instantaneamente.',
        icon: 'hotbar',
        padding: 6,
      },
      {
        id: 'menus',
        targetId: 'footer-actions',
        preferredSide: 'top',
        title: 'Menus de Evolução e Combate',
        body: 'Gerencie sua equipe, distribua Atributos, aprenda Habilidades (e ajuste o modo tático), equipe armas/cartas e organize seu Inventário por aqui.',
        tip: 'Ao atingir Job Lv 10 como Novice, o botão Mudar Classe aparece no topo para escolher sua 1ª profissão.',
        icon: 'menus',
        padding: 6,
      },
      {
        id: 'replay',
        targetId: 'tutorial-trigger',
        preferredSide: 'top',
        title: 'Precisa Rever o Guia?',
        body: 'Você pode reabrir este tutorial interativo a qualquer momento clicando no botão Tutorial aqui no canto inferior direito.',
        tip: 'Tudo pronto — boa caçada em Rune-Midgarts!',
        icon: 'help',
        padding: 8,
      },
    ],
    [isTown]
  );

  const currentStep = steps[stepIdx] ?? steps[0];
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;

  // Reset to step 0 whenever tutorial opens
  useEffect(() => {
    if (open) {
      setStepIdx(0);
    }
  }, [open]);

  // Notify parent when target changes (e.g., to ensure collapsible panels are expanded)
  useEffect(() => {
    if (!open) return;
    onStepTargetChange?.(currentStep.targetId);
  }, [open, currentStep.targetId, onStepTargetChange]);

  // Measure target element & keep locked on scroll/resize
  const measureTarget = useCallback(() => {
    if (!open) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });

    if (!currentStep.targetId) {
      setTargetRect(null);
      return;
    }

    const el = document.querySelector<HTMLElement>(
      `[data-tutorial-id="${currentStep.targetId}"]`
    );
    if (!el) {
      setTargetRect(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setTargetRect(null);
      return;
    }

    const pad = currentStep.padding ?? 6;
    const top = Math.max(4, rect.top - pad);
    const left = Math.max(4, rect.left - pad);
    const right = Math.min(window.innerWidth - 4, rect.right + pad);
    const bottom = Math.min(window.innerHeight - 4, rect.bottom + pad);
    setTargetRect({
      top,
      left,
      right,
      bottom,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
    });
  }, [open, currentStep.targetId, currentStep.padding]);

  useEffect(() => {
    if (!open) return;

    if (currentStep.targetId) {
      const el = document.querySelector<HTMLElement>(
        `[data-tutorial-id="${currentStep.targetId}"]`
      );
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }

    measureTarget();
    const raf1 = window.requestAnimationFrame(measureTarget);
    const timer1 = window.setTimeout(measureTarget, 120);
    const timer2 = window.setTimeout(measureTarget, 320);

    const onScrollOrResize = () => measureTarget();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, stepIdx, currentStep.targetId, measureTarget]);

  // Measure tooltip card dimensions for exact clamping & caret alignment
  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.w - r.width) > 2 || Math.abs(prev.h - r.height) > 2
          ? { w: r.width, h: r.height }
          : prev
      );
    }
  }, [open, stepIdx, viewport.w, viewport.h]);

  const handleNext = useCallback(() => {
    if (isLast) {
      roAudio.playRewardClaim();
      onFinish();
    } else {
      roAudio.playUiClick();
      setStepIdx((i) => Math.min(steps.length - 1, i + 1));
    }
  }, [isLast, onFinish, steps.length]);

  const handlePrev = useCallback(() => {
    if (isFirst) return;
    roAudio.playUiClick();
    setStepIdx((i) => Math.max(0, i - 1));
  }, [isFirst]);

  const handleSkip = useCallback(() => {
    roAudio.playUiClose();
    onSkip();
  }, [onSkip]);

  // Keyboard shortcuts while tutorial is open
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleSkip, handleNext, handlePrev]);

  // Compute smart balloon coordinates + pointer caret direction
  const placement = useMemo(() => {
    const margin = 16;
    const gap = 16;
    const cardW = Math.min(372, viewport.w - margin * 2);
    const cardH = Math.max(190, cardSize.h);

    if (!targetRect || currentStep.preferredSide === 'center') {
      return {
        side: 'center' as PreferredSide,
        left: Math.round((viewport.w - cardW) / 2),
        top: Math.round((viewport.h - cardH) / 2),
        width: cardW,
        caretX: 0,
        caretY: 0,
      };
    }

    const spaceTop = targetRect.top - margin;
    const spaceBottom = viewport.h - targetRect.bottom - margin;
    const spaceLeft = targetRect.left - margin;
    const spaceRight = viewport.w - targetRect.right - margin;

    const fits: Record<Exclude<PreferredSide, 'center'>, boolean> = {
      top: spaceTop >= cardH + gap,
      bottom: spaceBottom >= cardH + gap,
      left: spaceLeft >= cardW + gap,
      right: spaceRight >= cardW + gap,
    };

    const orderByPreference: Record<
      Exclude<PreferredSide, 'center'>,
      Exclude<PreferredSide, 'center'>[]
    > = {
      bottom: ['bottom', 'top', 'right', 'left'],
      top: ['top', 'bottom', 'left', 'right'],
      left: ['left', 'right', 'top', 'bottom'],
      right: ['right', 'left', 'bottom', 'top'],
    };

    const pref = currentStep.preferredSide;
    const fallbackSides: Exclude<PreferredSide, 'center'>[] = ['bottom', 'top', 'left', 'right'];
    const spaces: Record<Exclude<PreferredSide, 'center'>, number> = {
      top: spaceTop,
      bottom: spaceBottom,
      left: spaceLeft,
      right: spaceRight,
    };
    let chosenSide: PreferredSide =
      orderByPreference[pref].find((side) => fits[side]) ??
      fallbackSides.sort((a, b) => spaces[b] - spaces[a])[0];

    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    let left = 0;
    let top = 0;

    if (chosenSide === 'bottom') {
      top = targetRect.bottom + gap;
      left = targetCenterX - cardW / 2;
    } else if (chosenSide === 'top') {
      top = targetRect.top - gap - cardH;
      left = targetCenterX - cardW / 2;
    } else if (chosenSide === 'right') {
      left = targetRect.right + gap;
      top = targetCenterY - cardH / 2;
    } else {
      left = targetRect.left - gap - cardW;
      top = targetCenterY - cardH / 2;
    }

    // Clamp cleanly inside viewport
    left = Math.max(margin, Math.min(viewport.w - cardW - margin, left));
    top = Math.max(margin, Math.min(viewport.h - cardH - margin, top));

    // If clamping forced major overlap with a giant element (like the world map on narrow screens), float neatly at top-right/center
    const overlapX = Math.max(
      0,
      Math.min(left + cardW, targetRect.right) - Math.max(left, targetRect.left)
    );
    const overlapY = Math.max(
      0,
      Math.min(top + cardH, targetRect.bottom) - Math.max(top, targetRect.top)
    );
    if (overlapX > 40 && overlapY > 40) {
      chosenSide = 'center';
      left = Math.max(margin, Math.min(viewport.w - cardW - margin, (viewport.w - cardW) / 2));
      top = Math.max(margin, Math.min(viewport.h - cardH - margin, (viewport.h - cardH) / 2));
    }

    const caretX = Math.max(24, Math.min(cardW - 24, targetCenterX - left));
    const caretY = Math.max(24, Math.min(cardH - 24, targetCenterY - top));

    return {
      side: chosenSide,
      left: Math.round(left),
      top: Math.round(top),
      width: cardW,
      caretX: Math.round(caretX),
      caretY: Math.round(caretY),
    };
  }, [targetRect, currentStep.preferredSide, viewport.w, viewport.h, cardSize.h]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tutorial: ${currentStep.title}`}
      className="fixed inset-0 z-[120] select-none"
    >
      {/* Dimmed Backdrop with Sharp Illuminated Spotlight Cutout */}
      <svg
        className="pointer-events-auto fixed inset-0 h-full w-full"
        width={viewport.w}
        height={viewport.h}
        aria-hidden="true"
      >
        <defs>
          <mask id="midgard-tutorial-spotlight-mask">
            <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx={10}
                ry={10}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={viewport.w}
          height={viewport.h}
          fill="rgba(7, 5, 4, 0.78)"
          mask="url(#midgard-tutorial-spotlight-mask)"
        />
      </svg>

      {/* Highlighted Target Focus Frame */}
      {targetRect && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${targetRect.left}px, ${targetRect.top}px, 0)`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
          }}
          className="pointer-events-none fixed top-0 left-0 rounded-[10px] border-2 border-[#f5d999] shadow-[0_0_0_2px_rgba(245,217,153,0.22),0_0_28px_rgba(245,217,153,0.45)] transition-[transform,width,height] duration-200 ease-out"
        />
      )}

      {/* Speech Balloon Callout Card */}
      <div
        ref={cardRef}
        style={{
          transform: `translate3d(${placement.left}px, ${placement.top}px, 0)`,
          width: `${placement.width}px`,
        }}
        className="pointer-events-auto fixed top-0 left-0 z-10 rounded-xl border-2 border-[#d4ae64] bg-gradient-to-b from-[#251d15] via-[#1c1510] to-[#140f0c] shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_28px_rgba(212,174,100,0.2)] transition-transform duration-200 ease-out"
      >
        {/* Directional Pointer Caret */}
        {placement.side === 'bottom' && (
          <div
            aria-hidden="true"
            style={{ left: `${placement.caretX - 8}px` }}
            className="absolute -top-[9px] h-4 w-4 rotate-45 border-t-2 border-l-2 border-[#d4ae64] bg-[#251d15]"
          />
        )}
        {placement.side === 'top' && (
          <div
            aria-hidden="true"
            style={{ left: `${placement.caretX - 8}px` }}
            className="absolute -bottom-[9px] h-4 w-4 rotate-45 border-r-2 border-b-2 border-[#d4ae64] bg-[#140f0c]"
          />
        )}
        {placement.side === 'right' && (
          <div
            aria-hidden="true"
            style={{ top: `${placement.caretY - 8}px` }}
            className="absolute -left-[9px] h-4 w-4 rotate-45 border-b-2 border-l-2 border-[#d4ae64] bg-[#1e1711]"
          />
        )}
        {placement.side === 'left' && (
          <div
            aria-hidden="true"
            style={{ top: `${placement.caretY - 8}px` }}
            className="absolute -right-[9px] h-4 w-4 rotate-45 border-t-2 border-r-2 border-[#d4ae64] bg-[#1e1711]"
          />
        )}

        {/* Header Strip */}
        <div className="flex items-center justify-between gap-2 border-b border-[#c8a15a]/30 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <StepIcon kind={currentStep.icon} />
            <span className="font-mono-num text-[11px] font-semibold text-[#cbb89a]">
              Guia Rápido · {stepIdx + 1}/{steps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            title="Pular tutorial (Esc)"
            className="flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-[#b9a78a] transition hover:bg-white/8 hover:text-[#fff4de] whitespace-nowrap cursor-pointer"
          >
            <span>Pular</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="px-4 py-3.5">
          <h3 className="font-display text-base font-bold tracking-wide text-[#fff4de] text-balance">
            {currentStep.title}
          </h3>
          <p className="mt-2 text-[13px] leading-relaxed text-[#e3d5bc]">
            {currentStep.body}
          </p>
          <div className="mt-3 rounded-md border border-[#c8a15a]/25 bg-[#120d0a]/85 px-3 py-2 text-[11.5px] leading-snug text-[#f0c774]">
            <strong className="font-bold text-[#fef08a]">Dica: </strong>
            {currentStep.tip}
          </div>
        </div>

        {/* Step Progress Bar + Action Controls */}
        <div className="border-t border-[#c8a15a]/25 px-4 py-3">
          {/* Interactive Step Dots */}
          <div className="mb-3 flex items-center justify-center gap-1.5">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Ir para o passo ${idx + 1}: ${s.title}`}
                onClick={() => {
                  roAudio.playUiClick();
                  setStepIdx(idx);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx
                    ? 'w-5 bg-[#f5d999]'
                    : idx < stepIdx
                      ? 'w-2 bg-[#c8a15a]/75 hover:bg-[#f0c774]'
                      : 'w-1.5 bg-[#463829] hover:bg-[#7c664c]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-md px-2.5 py-2 text-xs font-semibold text-[#a8967a] transition hover:bg-white/5 hover:text-[#f5e7cc] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pular tutorial
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="flex items-center gap-1 rounded-md border border-[#c8a15a]/45 bg-[#221a13] px-3 py-2 text-xs font-bold text-[#e6d5b8] transition hover:border-[#f0c774] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Voltar
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 rounded-md border border-[#fef08a] bg-gradient-to-b from-[#c48b2d] to-[#875816] px-4 py-2 text-xs font-extrabold text-[#fff9eb] shadow-[0_4px_14px_rgba(196,139,45,0.35)] transition hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLast ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Concluir
                  </>
                ) : isFirst ? (
                  <>
                    Começar Tour
                    <ChevronRight className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Próximo
                    <ChevronRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
