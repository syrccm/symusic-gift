import { useRef, type KeyboardEvent } from 'react';
import { getGiftTheme, GIFT_THEMES, type GiftTheme } from '../lib/giftThemes';
import type { ThemeKey } from '../lib/types';

interface Props {
  label: string;
  /** '' 는 '기본 스타일 따르기' */
  value: ThemeKey | '';
  onChange: (value: ThemeKey | '') => void;
  /** 주면 맨 앞에 '기본 스타일 따르기' 칸을 둔다 */
  followDefault?: ThemeKey;
  disabled?: boolean;
}

function Swatch({ theme }: { theme: GiftTheme }) {
  return (
    <span className="flex w-full items-center gap-1.5">
      <span className="h-5 w-5 flex-none rounded-full ring-1 ring-white/40" style={{ background: theme.bg }} />
      <span
        className="h-5 flex-1 rounded"
        style={{ background: `linear-gradient(120deg, ${theme.cover[0]}, ${theme.cover[1]} 45%, ${theme.cover[2]})` }}
      />
    </span>
  );
}

/** 3칸 격자에서 방향키로 옮겨 갈 다음 칸. '기본 스타일 따르기'(가로 한 줄)가 있으면 0번이다. */
function nextIndex(key: string, index: number, count: number, hasFollow: boolean): number | null {
  const first = hasFollow ? 1 : 0;
  switch (key) {
    case 'ArrowRight':
      return (index + 1) % count;
    case 'ArrowLeft':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    case 'ArrowDown':
      if (hasFollow && index === 0) return first;
      return index + 3 < count ? index + 3 : null;
    case 'ArrowUp':
      if (hasFollow && index === 0) return null;
      if (index - 3 >= first) return index - 3;
      return hasFollow ? 0 : null;
    default:
      return null;
  }
}

/** 페이지 색 9종을 견본으로 보여 주는 선택판. 탭으로 들어와 방향키로 고른다. */
export default function ThemePicker({ label, value, onChange, followDefault, disabled }: Props) {
  const group = useRef<HTMLDivElement>(null);
  const options: (ThemeKey | '')[] = [...(followDefault ? ([''] as const) : []), ...GIFT_THEMES.map((item) => item.key)];
  // 고른 칸이 없으면(있을 수 없는 값) 첫 칸으로 탭이 들어오게 한다.
  const tabStop = options.includes(value) ? value : options[0];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const radios = Array.from(group.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? []);
    const index = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    const next = nextIndex(event.key, index, radios.length, Boolean(followDefault));
    if (next === null) return;
    event.preventDefault();
    radios[next].focus();
    onChange(options[next]);
  };

  const tone = (selected: boolean) =>
    `rounded-lg border p-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-200 disabled:cursor-not-allowed disabled:opacity-50 ${
      selected ? 'border-white bg-white/15 ring-2 ring-white/70' : 'border-purple-400/30 bg-slate-800/60 hover:bg-slate-800'
    }`;
  const box = (selected: boolean) => `flex min-h-[64px] flex-col items-start justify-between ${tone(selected)}`;

  return (
    <fieldset>
      <legend className="block text-sm font-medium text-purple-200">{label}</legend>
      <div ref={group} className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
        {followDefault && (
          <button
            type="button"
            role="radio"
            aria-checked={value === ''}
            tabIndex={tabStop === '' ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange('')}
            className={`col-span-3 flex min-h-[52px] items-center gap-3 ${tone(value === '')}`}
          >
            <span className="w-24 flex-none">
              <Swatch theme={getGiftTheme(followDefault)} />
            </span>
            <span className="text-sm font-medium text-white">
              기본 스타일 따르기
              <span className="ml-1 text-xs text-purple-200">지금은 {getGiftTheme(followDefault).label}</span>
            </span>
          </button>
        )}
        {GIFT_THEMES.map((item) => {
          const selected = value === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={tabStop === item.key ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(item.key)}
              className={box(selected)}
            >
              <Swatch theme={item} />
              <span className="mt-1.5 text-sm font-medium text-white">{item.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
