import { memo, useEffect, useState } from 'react';
import './GiftPage.css';
import { audioUrl, coverUrl, downloadUrl, formatDate, formatTime } from '../lib/gift';
import { getGiftTheme } from '../lib/giftThemes';
import { stanzasWithRefrain, type Stanza } from '../lib/lyrics';
import { shareGift } from '../lib/share';
import type { Gift } from '../lib/types';
import { useGiftAudio, type PlayState } from '../lib/useGiftAudio';
import { usePageColor } from '../lib/usePageColor';

const STATE_TEXT: Record<PlayState, string> = {
  idle: '눌러서 듣기',
  loading: '불러오는 중',
  playing: '재생 중',
  paused: '일시 정지',
  ended: '다시 듣기',
  failed: '곡을 불러오지 못했어요. 다시 눌러 주세요',
};

function initial(text: string): string {
  return Array.from(text.trim())[0] ?? '?';
}

function Icon({ name }: { name: 'play' | 'pause' | 'download' | 'share' | 'gift' }) {
  const common = { viewBox: '0 0 24 24', 'aria-hidden': true } as const;
  switch (name) {
    case 'play':
      return (
        <svg {...common}>
          <path d="M8 5.6v12.8c0 .8.9 1.3 1.6.8l10-6.4a1 1 0 0 0 0-1.6l-10-6.4C8.9 4.3 8 4.8 8 5.6z" fill="currentColor" />
        </svg>
      );
    case 'pause':
      return (
        <svg {...common}>
          <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
          <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
        </svg>
      );
    case 'download':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14" />
        </svg>
      );
    case 'share':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V4M8 7.5 12 4l4 3.5M6 11v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8" />
        </svg>
      );
    case 'gift':
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3.5" y="8" width="17" height="4" rx="1" />
          <path d="M5 12v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12M12 8v12.5M12 8C10.5 4.5 7 4.5 7 6.5S10 8 12 8zM12 8c1.5-3.5 5-3.5 5-1.5S14 8 12 8z" />
        </svg>
      );
  }
}

/** 가사는 재생 위치가 바뀔 때마다 다시 그릴 필요가 없다. */
const Lyrics = memo(function Lyrics({ lines }: { lines: string[] }) {
  const stanzas: Stanza[] = stanzasWithRefrain(lines);
  if (stanzas.length === 0) return null;
  return (
    <section className="gp-card gp-lyrics" aria-labelledby="gp-lyrics-h">
      <h2 id="gp-lyrics-h">가사</h2>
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

export default function GiftPage({ gift }: { gift: Gift }) {
  const audio = useGiftAudio();
  const [toast, setToast] = useState('');
  const theme = getGiftTheme(gift.theme);
  const [c1, c2, c3, c4] = theme.cover;
  const playing = audio.state === 'playing' || audio.state === 'loading';
  // 표지 위: 축하 문구 한 줄. 문구에 이름이 이미 있으면 아래 줄에는 날짜만 둔다.
  const dedication = gift.title || `${gift.names}에게 보내는 노래`;
  const date = formatDate(gift.date);
  const subline = dedication.includes(gift.names) ? date : `${gift.names} · ${date}`;

  usePageColor(theme.bg);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const share = async () => setToast(await shareGift(gift));

  return (
    <div className="gp" data-theme-key={theme.key} style={theme.vars as React.CSSProperties}>
      <header className="gp-bar">
        <span className="gp-brand">
          <i aria-hidden="true" />
          SY Music
        </span>
        <span className="gp-bar-tag">축하곡 선물</span>
      </header>

      <main className="gp-main">
        {/* 듣기: 표지와 간직하기·공유. 넓은 화면에서는 왼쪽에 붙어 있다. */}
        <div className="gp-player">
          <section
            className="gp-hero"
            data-playing={playing || undefined}
            style={{ '--c1': c1, '--c2': c2, '--c3': c3, '--c4': c4 } as React.CSSProperties}
            aria-label="축하곡"
          >
            {gift.cover ? (
              <img className="gp-hero-photo" src={coverUrl(gift.cover)} alt="" />
            ) : (
              <div className="gp-mesh" aria-hidden="true" />
            )}
            <p className="gp-hero-tag">{dedication}</p>
            <div className="gp-hero-bottom">
              <div className="gp-playrow">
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
              </div>
              <h1 className="gp-song">{gift.song ?? '축하곡'}</h1>
              <p className="gp-sub">{subline}</p>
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
            </div>
            <audio src={audioUrl(gift.slug, gift.audio.mp3)} {...audio.audioProps} />
          </section>

          <nav className="gp-actions" aria-label="간직하기와 공유">
            <a className="gp-save" href={downloadUrl(gift.slug, gift.audio.mp3)} target="_blank" rel="noopener">
              <Icon name="download" />
              MP3 저장
            </a>
            <button type="button" className="gp-share" onClick={share}>
              <Icon name="share" />
              공유하기
            </button>
          </nav>
        </div>

        {/* 읽기: 가사가 먼저, 보내는 사람·받는 사람은 끝맺음으로 */}
        <div className="gp-read">
          <Lyrics lines={gift.lyrics} />

          <section className="gp-card gp-people" aria-label="보내는 사람과 받는 사람">
            <div>
              <span className="gp-avatar gp-av-from">{initial(gift.from)}</span>
              <span className="gp-person">
                <strong>{gift.from.replace(/\s*드림$/, '')}</strong>
                <em>보내는 사람</em>
              </span>
            </div>
            <div>
              <span className="gp-avatar gp-av-to"><Icon name="gift" /></span>
              <span className="gp-person">
                <strong>{gift.names}</strong>
                <em>받는 사람</em>
              </span>
            </div>
          </section>

          <footer className="gp-foot">
            <p>세상에 하나뿐인 노래 선물</p>
            <p className="gp-foot-brand">SY Music</p>
          </footer>
        </div>
      </main>

      <div aria-live="polite" className="gp-toast-wrap">
        {toast && <p className="gp-toast">{toast}</p>}
      </div>
    </div>
  );
}
