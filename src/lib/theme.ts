import type { ThemeKey } from './types';

export interface Theme {
  /** 페이지 배경 그라데이션 */
  page: string;
  /** 재생 버튼·진행 바 그라데이션 */
  accent: string;
  /** 제목 글자 그라데이션 */
  heading: string;
  /** 카드 테두리 */
  border: string;
  /** 보조 글자색 */
  soft: string;
  /** 포커스 링 */
  ring: string;
}

// Tailwind 가 클래스를 찾을 수 있도록 전체 이름을 그대로 적는다.
const THEMES: Record<ThemeKey, Theme> = {
  purple: {
    page: 'from-slate-900 via-purple-900 to-slate-900',
    accent: 'from-purple-500 to-pink-500',
    heading: 'from-purple-200 to-pink-200',
    border: 'border-purple-400/30',
    soft: 'text-purple-200',
    ring: 'focus-visible:ring-purple-300',
  },
  rose: {
    page: 'from-slate-900 via-rose-950 to-slate-900',
    accent: 'from-rose-500 to-orange-400',
    heading: 'from-rose-200 to-orange-100',
    border: 'border-rose-400/30',
    soft: 'text-rose-200',
    ring: 'focus-visible:ring-rose-300',
  },
  gold: {
    page: 'from-slate-900 via-amber-950 to-slate-900',
    accent: 'from-amber-600 to-orange-500',
    heading: 'from-amber-200 to-yellow-100',
    border: 'border-amber-400/30',
    soft: 'text-amber-200',
    ring: 'focus-visible:ring-amber-300',
  },
  blue: {
    page: 'from-slate-900 via-indigo-950 to-slate-900',
    accent: 'from-sky-500 to-indigo-500',
    heading: 'from-sky-200 to-indigo-200',
    border: 'border-sky-400/30',
    soft: 'text-sky-200',
    ring: 'focus-visible:ring-sky-300',
  },
  green: {
    page: 'from-slate-900 via-emerald-950 to-slate-900',
    accent: 'from-emerald-500 to-teal-500',
    heading: 'from-emerald-200 to-teal-200',
    border: 'border-emerald-400/30',
    soft: 'text-emerald-200',
    ring: 'focus-visible:ring-emerald-300',
  },
};

export function getTheme(key?: string): Theme {
  return THEMES[(key ?? 'purple') as ThemeKey] ?? THEMES.purple;
}
