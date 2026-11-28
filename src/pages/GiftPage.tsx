import { memo, useEffect, useState } from 'react';
import './GiftPage.css';
import { audioUrl, coverUrl, downloadUrl, formatDate, formatTime } from '../lib/gift';
import { stanzasWithRefrain, type Stanza } from '../lib/lyrics';
import { shareGift } from '../lib/share';
import type { Gift } from '../lib/types';
import { useGiftAudio, type PlayState } from '../lib/useGiftAudio';
import { usePageColor } from '../lib/usePageColor';
import Sprig from './Sprig';

/** 종이 색. 휴대폰 상단 막대와 화면 끝 여백도 이 색으로 맞춘다. */
export const PAPER = '#fbf8f4';

const STATE_TEXT: Record<PlayState, string> = {
  idle: '눌러서 축하곡 듣기',
  loading: '불러오는 중',
  playing: '재생 중',
  paused: '일시 정지',
  ended: '다시 듣기',
  failed: '곡을 불러오지 못했어요. 다시 눌러 주세요',
};

/** 재생 중에 내리는 꽃잎 [가로 위치 %, 지연 s, 낙하 시간 s, 크기 px, 옆 흔들림 px, 회전 deg] */
const PETALS: [number, number, number, number, number, number][] = [
  [6, 0, 11, 14, 40, 220],
  [18, -6, 13, 10, -30, -180],
  [29, -2, 10, 16, 50, 260],
  [41, -9, 14, 11, -40, 200],
  [52, -4, 12, 13, 30, -240],
  [63, -11, 15, 9, -20, 160],
  [74, -1, 11, 15, 45, -200],
  [85, -7, 13, 12, -35, 240],
  [94, -3, 12, 10, 25, -160],
  [12, -12, 16, 12, 35, 180],
  [47, -14, 15, 14, -45, -220],
  [80, -13, 14, 11, 30, 200],
];

function Icon({ name }: { name: 'play' | 'pause' | 'download' | 'share' }) {
  const common = { viewBox: '0 0 24 24', 'aria-hidden': true } as const;
  switch (name) {
    case 'play':
      return (
        <svg {...common}>
          <path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.8l9.4-6.2a1 1 0 0 0 0-1.6l-9.4-6.2c-.7-.5-1.6 0-1.6.8z" fill="currentColor" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...common}>
          <rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor" />
          <rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" />
        </svg>
      );
    case 'share':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V4M8 7.5 12 4l4 3.5M6 11v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8" />
        </svg>
      );
  }
}

/** 제목에 이름이 이미 있으면("종은 & 아림, 결혼을 축하합니다") 이름을 뺀 축하 문구만 남긴다. */
function blessingOf(gift: Gift): string {
  const title = gift.title.trim();
  if (!gift.names || !title.startsWith(gift.names)) return title;
  return title.slice(gift.names.length).replace(/^[\s,·]+/, '') || title;
}

/** "2026년 12월 5일" → "2026년 12월 5일 토요일". 요일이 이미 있거나 날짜로 읽을 수 없으면 그대로 둔다. */
export function withWeekday(date: string): string {
  const match = /^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일$/.exec(date.trim());
  if (!match) return date;
  const day = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (day.getMonth() !== Number(match[2]) - 1) return date;
  return `${date.trim()} ${'일월화수목금토'[day.getDay()]}요일`;
}

/** "종은 & 아림" 의 & 만 필기체로 */
function Names({ names }: { names: string }) {
  const parts = names.split(/\s*&\s*/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) return <>{names}</>;
  return (
    <>
      {parts[0]}
      <span className="gp-amp" aria-hidden="true">&amp;</span>
      <span className="sr-only"> 그리고 </span>
      {parts[1]}
    </>
  );
}

/** 가사는 재생 위치가 바뀔 때마다 다시 그릴 필요가 없다. */
const Lyrics = memo(function Lyrics({ lines }: { lines: string[] }) {
  const stanzas: Stanza[] = stanzasWithRefrain(lines);
  if (stanzas.length === 0) return null;
  return (
    <section className="gp-lyrics" aria-labelledby="gp-lyrics-h">
      <h2 id="gp-lyrics-h" className="gp-script" lang="en">
        Lyrics
      </h2>
      {stanzas.map((stanza, index) => (
        <p key={index} className={stanza.refrain ? 'gp-refrain' : undefined}>
          {stanza.lines.map((line, lineIndex) => (
            <span key={lineIndex}>{line}</span>
          ))}
        </p>
      ))}
    </section>
  );
});

const Petals = memo(function Petals() {
  return (
    <div className="gp-petals" aria-hidden="true">
      {PETALS.map(([left, delay, duration, size, sway, spin], index) => (
        <svg
          key={index}
          className="gp-petal"
          viewBox="0 0 12 14"
          style={
            {
              left: `${left}%`,
              width: size,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
              '--sway': `${sway}px`,
              '--spin': `${spin}deg`,
            } as React.CSSProperties
          }
        >
          <path d="M6 0.5C11 4 11.4 10.5 6 13.5C0.6 10.5 1 4 6 0.5Z" />
        </svg>
      ))}
    </div>
  );
});

export default function GiftPage({ gift }: { gift: Gift }) {
  const audio = useGiftAudio();
  const [toast, setToast] = useState('');
  const date = withWeekday(formatDate(gift.date));
  const blessing = blessingOf(gift);

  usePageColor(PAPER);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const share = async () => setToast(await shareGift(gift));

  return (
    <div className="gp" data-playing={audio.state === 'playing' || undefined}>
      <Petals />
      <div className="gp-paper">
        <header className="gp-cover">
          {gift.cover ? (
            <img className="gp-photo" src={coverUrl(gift.cover)} alt={`${gift.names} 사진`} />
          ) : (
            <Sprig className="gp-sprig" />
          )}
          <p className="gp-script gp-script-lg" lang="en" aria-hidden="true">
            Wedding Song
          </p>
          <h1 className="gp-names">
            <Names names={gift.names} />
          </h1>
          <span className="gp-rule" aria-hidden="true" />
          <p className="gp-date">{date}</p>
          {blessing && <p className="gp-blessing">{blessing}</p>}
        </header>

        <section className="gp-player" aria-labelledby="gp-song-h">
          <h2 id="gp-song-h" className="gp-song">
            {gift.song ?? '축하곡'}
          </h2>
          <button
            type="button"
            className="gp-play"
            onClick={audio.toggle}
            aria-label={audio.state === 'playing' ? '일시 정지' : '재생'}
          >
            {audio.state === 'loading' ? (
              <span className="gp-spin" aria-hidden="true" />
            ) : (
              <Icon name={audio.state === 'playing' ? 'pause' : 'play'} />
            )}
          </button>
          <p className={audio.state === 'failed' ? 'gp-state gp-state-err' : 'gp-state'} aria-live="polite">
            {STATE_TEXT[audio.state]}
          </p>
          <div className="gp-seek">
            <div className="gp-track">
              <div className="gp-fill" style={{ width: `${audio.progress * 100}%` }} />
              <input
                type="range"
                min={0}
                max={audio.duration > 0 ? audio.duration : 0}
                step={0.1}
                value={Math.min(audio.current, audio.duration)}
                disabled={audio.duration <= 0}
                onChange={(event) => audio.seek(Number(event.target.value))}
                aria-label="재생 위치"
                aria-valuetext={`${formatTime(audio.current)} / ${audio.duration > 0 ? formatTime(audio.duration) : '길이 확인 중'}`}
              />
            </div>
            <div className="gp-time">
              <span>{formatTime(audio.current)}</span>
              <span>{audio.duration > 0 ? formatTime(audio.duration) : '--:--'}</span>
            </div>
          </div>
          <audio src={audioUrl(gift.slug, gift.audio.mp3)} {...audio.audioProps} />
        </section>

        <Lyrics lines={gift.lyrics} />

        <nav className="gp-actions" aria-label="간직하기와 공유">
          <a className="gp-save" href={downloadUrl(gift.slug, gift.audio.mp3)} target="_blank" rel="noopener">
            <Icon name="download" />
            MP3 저장
          </a>
          <button type="button" className="gp-share" onClick={share}>
            <Icon name="share" />
            가족·친구에게 공유하기
          </button>
        </nav>

        <footer className="gp-from">
          <Sprig className="gp-sprig-sm" />
          <p className="gp-script" lang="en">
            with love
          </p>
          <p className="gp-sender">{gift.from}</p>
          <p className="gp-brand">SY Music</p>
        </footer>
      </div>

      <div aria-live="polite" className="gp-toast-wrap">
        {toast && <p className="gp-toast">{toast}</p>}
      </div>
    </div>
  );
}
