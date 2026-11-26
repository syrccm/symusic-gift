import { downloadUrl } from '../lib/gift';
import type { Theme } from '../lib/theme';
import type { Gift } from '../lib/types';

interface Props {
  gift: Gift;
  theme: Theme;
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />
    </svg>
  );
}

/** 새 탭으로 열리는 저장 버튼. 주소 뒤 ?dl=1 로 첨부 파일로 내려받힌다. */
export default function DownloadButtons({ gift, theme }: Props) {
  const items = [
    { label: 'MP3 저장', href: downloadUrl(gift.slug, gift.audio.mp3) },
    { label: 'WAV 저장', href: downloadUrl(gift.slug, gift.audio.wav) },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noopener"
          className={`flex min-h-[52px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border bg-white/10 px-3 text-base font-medium text-white transition-colors hover:bg-white/15 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 ${theme.border} ${theme.ring}`}
        >
          <DownloadIcon />
          {item.label}
        </a>
      ))}
    </div>
  );
}
