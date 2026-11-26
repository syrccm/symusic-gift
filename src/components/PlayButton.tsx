import type { Theme } from '../lib/theme';

export type PlayState = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed';

const LABELS: Record<PlayState, string> = {
  idle: '축하곡 듣기',
  loading: '불러오는 중…',
  playing: '잠시 멈춤',
  paused: '이어 듣기',
  ended: '다시 듣기',
  failed: '다시 시도하기',
};

function Icon({ state }: { state: PlayState }) {
  if (state === 'loading') {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 animate-spin" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (state === 'playing') {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <rect x="6" y="5" width="4" height="14" rx="1.2" />
        <rect x="14" y="5" width="4" height="14" rx="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 translate-x-0.5" fill="currentColor" aria-hidden="true">
      <path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.6-6.4a1 1 0 0 0 0-1.8L9.5 4.7A1 1 0 0 0 8 5.6z" />
    </svg>
  );
}

interface Props {
  state: PlayState;
  theme: Theme;
  onClick: () => void;
}

/** 엄지로 누르기 쉬운 큰 재생 버튼 */
export default function PlayButton({ state, theme, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[76px] w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r px-6 py-4 text-xl font-semibold text-white shadow-lg shadow-black/30 transition-transform duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 ${theme.accent} ${theme.ring}`}
    >
      <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/20">
        <Icon state={state} />
      </span>
      <span className="break-keep">{LABELS[state]}</span>
    </button>
  );
}
