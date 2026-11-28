// 관리자 화면에서 함께 쓰는 Tailwind 클래스 묶음

/** 버튼 공통: 키보드 초점 고리, 누름 반응, 비활성 */
const button =
  'inline-flex items-center justify-center whitespace-nowrap transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

export const ui = {
  // 선물 페이지와 같은 종이 위의 차분한 업무 화면. 주 버튼은 먹색, 장미색은 초점·강조에만.
  page: 'min-h-screen bg-desk font-sans text-ink [color-scheme:light] selection:bg-band selection:text-accent-deep',
  wrap: 'mx-auto w-full max-w-2xl space-y-5 px-4 pb-16 pt-8',
  card: 'space-y-4 rounded-xl border border-line bg-paper p-4 sm:p-5',
  label: 'block text-sm font-medium text-ink',
  hint: 'mt-1.5 break-keep text-sm leading-relaxed text-soft',
  input:
    'mt-1.5 block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base text-ink caret-accent placeholder-soft transition-colors hover:border-gold focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:bg-paper disabled:opacity-70 disabled:hover:border-line',
  primary: `${button} min-h-[44px] rounded-lg bg-ink px-4 text-base font-semibold text-paper hover:bg-[#2a2321]`,
  secondary: `${button} min-h-[44px] rounded-lg border border-line bg-paper px-4 text-base text-ink hover:border-gold hover:bg-band`,
  small: `${button} min-h-[44px] rounded-lg border border-line bg-paper px-3.5 text-sm font-medium text-ink hover:border-gold hover:bg-band`,
  danger: `${button} min-h-[44px] rounded-lg border border-danger-line bg-paper px-3.5 text-sm font-medium text-danger hover:bg-danger-bg`,
  error: 'break-keep rounded-lg border border-danger-line bg-danger-bg px-3 py-2 text-sm text-danger',
  notice: 'break-keep rounded-lg border border-warn-line bg-warn-bg px-3 py-2 text-sm text-warn',
  success: 'break-keep rounded-lg border border-ok-line bg-ok-bg px-3 py-2 text-sm text-ok',
};
