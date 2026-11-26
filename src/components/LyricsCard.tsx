import { toStanzas } from '../lib/gift';
import type { Theme } from '../lib/theme';

interface Props {
  lyrics: string[];
  /** 곡 제목. 있으면 머리글에 "♪ 제목" 으로 보여 준다 */
  song?: string;
  theme: Theme;
}

/** 가사 전체를 페이지에 그대로 펼쳐 보여 주는 카드 */
export default function LyricsCard({ lyrics, song, theme }: Props) {
  const stanzas = toStanzas(lyrics);
  if (stanzas.length === 0) return null;

  return (
    <section className={`rounded-2xl border bg-slate-900/50 p-3 backdrop-blur ${theme.border}`}>
      <h2
        className={`flex items-center gap-2 break-keep px-1 pb-2 text-base font-medium [overflow-wrap:anywhere] ${theme.soft}`}
      >
        {song ? (
          `♪ ${song}`
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M9 4v10.3a3.5 3.5 0 1 0 2 3.2V8.6l7-1.6v5.3a3.5 3.5 0 1 0 2 3.2V3z" />
            </svg>
            가사
          </>
        )}
      </h2>
      <div
        data-lyrics
        className="space-y-5 break-keep rounded-xl bg-slate-700/30 px-3 py-5 text-center text-base leading-7 text-gray-100 [overflow-wrap:anywhere]"
      >
        {stanzas.map((lines, stanzaIndex) => (
          <p key={stanzaIndex}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex} className="block">
                {line}
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
