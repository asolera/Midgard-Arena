interface GameLoadingScreenProps {
  progress: number;
  stageLabel: string;
  fadingOut: boolean;
}

export function GameLoadingScreen({
  progress,
  stageLabel,
  fadingOut,
}: GameLoadingScreenProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0d0a08] px-6 text-[#f5efe6] transition-opacity duration-300 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        {/* Classic Midgard Emblem */}
        <svg
          width="68"
          height="46"
          viewBox="0 0 68 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-3 drop-shadow-[0_4px_16px_rgba(212,176,107,0.3)]"
          aria-hidden="true"
        >
          <path
            d="M14 36L52 8M54 36L16 8"
            stroke="#e2e8f0"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M12 31L19 38M56 31L49 38"
            stroke="#d6b36a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M34 5L44 13L40 31L34 37L28 31L24 13L34 5Z"
            fill="#1e2430"
            stroke="#f5d07a"
            strokeWidth="2"
          />
          <path
            d="M34 11V29M28 18H40"
            stroke="#fde047"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        <h1 className="font-display text-2xl font-extrabold tracking-wide text-[#fef3c7] sm:text-3xl">
          Rune-Midgarts
        </h1>
        <p className="mt-1 text-xs text-[#b9a78a]">
          Preparando sprites, mapas e personagens
        </p>

        {/* Compositor-only progress bar */}
        <div className="mt-6 w-full">
          <div className="h-2 w-full overflow-hidden rounded-full border border-[#c8a15a]/40 bg-[#1c1611]">
            <div
              className="h-full w-full origin-left bg-gradient-to-r from-[#b4741f] via-[#e5b34c] to-[#fef08a] transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${clamped / 100})` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#cbb89a]">
            <span className="truncate pr-2">{stageLabel}</span>
            <span className="font-mono-num shrink-0 font-bold text-[#fde68a]">{clamped}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
