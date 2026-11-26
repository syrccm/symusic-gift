import type { Theme } from '../lib/theme';

interface Props {
  message: string;
  theme: Theme;
}

export default function MessageCard({ message, theme }: Props) {
  return (
    <section className={`rounded-2xl border bg-slate-900/50 px-5 py-6 backdrop-blur ${theme.border}`}>
      <h2 className={`pb-3 text-center text-base font-medium ${theme.soft}`}>축하 메시지</h2>
      <p className="whitespace-pre-line break-keep text-center text-base leading-7 text-gray-100 [overflow-wrap:anywhere]">
        {message}
      </p>
    </section>
  );
}
