// 관리자 화면에서 함께 쓰는 Tailwind 클래스 묶음
export const ui = {
  page: 'min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white',
  wrap: 'mx-auto w-full max-w-2xl space-y-5 px-4 pb-16 pt-8',
  card: 'space-y-4 rounded-2xl border border-purple-400/25 bg-slate-900/60 p-4 sm:p-5',
  label: 'block text-sm font-medium text-purple-200',
  hint: 'mt-1 break-keep text-sm text-white/55',
  input:
    'mt-1 block w-full rounded-lg border border-purple-400/30 bg-slate-800/70 px-3 py-2.5 text-base text-white placeholder-white/30 focus:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400/40 disabled:opacity-60',
  primary:
    'inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 px-4 text-base font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50',
  secondary:
    'inline-flex min-h-[44px] items-center justify-center rounded-lg border border-purple-400/40 bg-white/5 px-4 text-base text-white transition-colors hover:bg-white/10 disabled:opacity-50',
  small:
    'inline-flex min-h-[36px] items-center justify-center rounded-md border border-purple-400/40 bg-white/5 px-3 text-sm text-white transition-colors hover:bg-white/10 disabled:opacity-50',
  danger:
    'inline-flex min-h-[36px] items-center justify-center rounded-md border border-rose-400/50 bg-rose-500/10 px-3 text-sm text-rose-100 transition-colors hover:bg-rose-500/20 disabled:opacity-50',
  error: 'break-keep rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100',
  notice: 'break-keep rounded-lg border border-amber-300/40 bg-amber-400/10 px-3 py-2 text-sm text-amber-100',
};
