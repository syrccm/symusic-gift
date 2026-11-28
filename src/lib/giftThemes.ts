import { DEFAULT_THEME, isThemeKey, THEME_LABELS, THEMES, type ThemeKey } from '../../shared/gift';

export interface GiftTheme {
  key: ThemeKey;
  label: string;
  /** 관리자 화면의 짧은 설명 */
  note: string;
  /** 바탕색 (브라우저 상단 색, 견본에도 사용) */
  bg: string;
  /** 페이지 색 변수 */
  vars: Record<string, string>;
  /** 표지 그림의 네 가지 색 */
  cover: [string, string, string, string];
}

/** "#2f4a52" → "rgb(47 74 82 / 0.88)" (반투명 상단 막대용) */
function translucent(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${alpha})`;
}

/** WCAG 상대 휘도 */
function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const AVATAR_DARK = '#161616';

/** 아바타 색 위에 올릴 글자색: 흰색으로 4.5:1 이 안 되면 어두운 색을 쓴다. */
function inkOn(hex: string): string {
  return 1.05 / (luminance(hex) + 0.05) >= 4.5 ? '#ffffff' : AVATAR_DARK;
}

function theme(
  key: ThemeKey,
  note: string,
  p: {
    bg: string;
    card: string;
    ink: string;
    soft: string;
    line: string;
    btn: string;
    btnInk: string;
    av1: string;
    av2: string;
    cover: [string, string, string, string];
  },
): GiftTheme {
  return {
    key,
    label: THEME_LABELS[key],
    note,
    bg: p.bg,
    cover: p.cover,
    vars: {
      '--bg': p.bg,
      '--card': p.card,
      '--ink': p.ink,
      '--soft': p.soft,
      '--line': p.line,
      '--bar': translucent(p.bg, 0.88),
      '--btn': p.btn,
      '--btn-ink': p.btnInk,
      '--av1': p.av1,
      '--av2': p.av2,
      '--av1-ink': inkOn(p.av1),
      '--av2-ink': inkOn(p.av2),
    },
  };
}

const LIST: GiftTheme[] = [
  theme('ocean', '약간 어두운 짙은 청록 · 기본', {
    bg: '#2f4a52', card: '#3c5a63', ink: '#f0f6f5', soft: '#bcd0cf', line: '#4a6971',
    btn: '#f0f6f5', btnInk: '#20363c', av1: '#8fd3c4', av2: '#f3a983',
    cover: ['#8fe0cf', '#5f8fd6', '#f7c98f', '#e99ab8'],
  }),
  theme('mocha', '중간 밝기 베이지 브라운', {
    bg: '#d8cdbf', card: '#ebe4da', ink: '#2b221b', soft: '#5c5044', line: '#cbbfae',
    btn: '#3b2c22', btnInk: '#f6efe6', av1: '#7a5a43', av2: '#c0714f',
    cover: ['#e8a07a', '#b98e6e', '#f1c98a', '#c79fb0'],
  }),
  theme('sage', '중간 밝기 올리브 그린', {
    bg: '#c9d3c4', card: '#e2e8dd', ink: '#1f2b22', soft: '#4a584d', line: '#b9c5b3',
    btn: '#2f4a3a', btnInk: '#f1f5ee', av1: '#3d6b52', av2: '#c97b5a',
    cover: ['#9fcfaa', '#e9c99a', '#9fbfd6', '#f0a98f'],
  }),
  theme('mist', '중간 밝기 안개 하늘색', {
    bg: '#c6cfdb', card: '#e1e6ee', ink: '#1b2433', soft: '#48546b', line: '#b4bfcf',
    btn: '#25344d', btnInk: '#eef2f8', av1: '#3c5f9e', av2: '#d07a6a',
    cover: ['#8fb2f0', '#f1b9a8', '#b9a6ec', '#9fd8d1'],
  }),
  theme('slate', '약간 어두운 짙은 회색', {
    bg: '#3b3f47', card: '#4a4f59', ink: '#f3f1ec', soft: '#c3c1bb', line: '#575c67',
    btn: '#f3f1ec', btnInk: '#2b2e34', av1: '#7ea0ff', av2: '#ff8f6b',
    cover: ['#f29bb0', '#7f95e8', '#f5c37c', '#a98fe0'],
  }),
  theme('wine', '약간 어두운 와인빛', {
    bg: '#5b3239', card: '#6c3f47', ink: '#fbf0ea', soft: '#dcc3bd', line: '#7a4b53',
    btn: '#f6dcc9', btnInk: '#3d1f25', av1: '#e8a08f', av2: '#f1c27d',
    cover: ['#ff9fb1', '#c86b7c', '#ffd08f', '#b98ad6'],
  }),
  theme('warm', '가장 밝은 회백색', {
    bg: '#f1efea', card: '#ffffff', ink: '#161616', soft: '#6d6a64', line: '#e4e1da',
    btn: '#161616', btnInk: '#ffffff', av1: '#2563eb', av2: '#ff5a36',
    cover: ['#ff9b7f', '#8cb4ff', '#ffd26a', '#c69cff'],
  }),
  theme('rose', '밝은 연분홍', {
    bg: '#f6ecea', card: '#fffaf9', ink: '#2e1c20', soft: '#755f5e', line: '#ead9d6',
    btn: '#7a2e3f', btnInk: '#ffffff', av1: '#7a2e3f', av2: '#d9846f',
    cover: ['#f7a8b8', '#f2c6a8', '#e8d3f0', '#ffd9c2'],
  }),
  theme('night', '가장 어두운 검정', {
    bg: '#111113', card: '#1c1c1f', ink: '#f3f2ef', soft: '#a3a19c', line: '#2a2a2e',
    btn: '#f3f2ef', btnInk: '#111113', av1: '#5b8cff', av2: '#ff7a59',
    cover: ['#ff6f91', '#4d5bd6', '#ffb35c', '#8f5bd6'],
  }),
];

const BY_KEY = new Map(LIST.map((item) => [item.key, item]));

/** THEMES 순서 그대로의 목록 (관리자 화면 선택지) */
export const GIFT_THEMES: GiftTheme[] = THEMES.map((key) => BY_KEY.get(key)!);

export function getGiftTheme(key: unknown): GiftTheme {
  return BY_KEY.get(isThemeKey(key) ? key : DEFAULT_THEME)!;
}
