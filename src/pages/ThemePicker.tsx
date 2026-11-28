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

/** 페이지 색 9종을 견본으로 보여 주는 선택판 */
export default function ThemePicker({ label, value, onChange, followDefault, disabled }: Props) {
  const tone = (selected: boolean) =>
    `rounded-lg border p-2 text-left transition-colors disabled:opacity-50 ${
      selected ? 'border-white bg-white/15 ring-2 ring-white/70' : 'border-purple-400/30 bg-slate-800/60 hover:bg-slate-800'
    }`;
  const box = (selected: boolean) => `flex min-h-[64px] flex-col items-start justify-between ${tone(selected)}`;

  return (
    <fieldset>
      <legend className="block text-sm font-medium text-purple-200">{label}</legend>
      <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={label}>
        {followDefault && (
          <button
            type="button"
            role="radio"
            aria-checked={value === ''}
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
