// 관리자 화면에서 함께 쓰는 Tailwind 클래스 묶음

/** 버튼 공통: 키보드 초점 고리, 누름 반응, 비활성 */
const button =
  'inline-flex items-center justify-center whitespace-nowrap transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-200 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

export const ui = {
  // color-scheme: 날짜 고르기 같은 브라우저 기본 부품도 어두운 모습으로 나오게 한다.
  page: 'min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white [color-scheme:dark] selection:bg-purple-300 selection:text-slate-950',
  wrap: 'mx-auto w-full max-w-2xl space-y-5 px-4 pb-16 pt-8',
  card: 'space-y-4 rounded-2xl border border-purple-400/25 bg-slate-900/60 p-4 sm:p-5',
  label: 'block text-sm font-medium text-purple-200',
  hint: 'mt-1.5 break-keep text-sm leading-relaxed text-white/60',
  input:
    'mt-1.5 block w-full rounded-lg border border-purple-400/30 bg-slate-800/70 px-3 py-2.5 text-base text-white caret-purple-300 placeholder-white/45 transition-colors hover:border-purple-400/50 focus:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-purple-400/30',
  primary: `${button} min-h-[44px] rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-4 text-base font-semibold text-white hover:opacity-90`,
  secondary: `${button} min-h-[44px] rounded-lg border border-purple-400/40 bg-white/5 px-4 text-base text-white hover:bg-white/10`,
  small: `${button} min-h-[44px] rounded-lg border border-purple-400/40 bg-white/5 px-3.5 text-sm font-medium text-white hover:bg-white/10`,
  danger: `${button} min-h-[44px] rounded-lg border border-rose-400/50 bg-rose-500/10 px-3.5 text-sm font-medium text-rose-100 hover:bg-rose-500/20`,
  error: 'break-keep rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100',
  notice: 'break-keep rounded-lg border border-amber-300/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100',
  success: 'break-keep rounded-lg border border-emerald-300/40 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-100',
};
