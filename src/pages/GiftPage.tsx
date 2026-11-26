import { useRef, useState } from 'react';
import DownloadButtons from '../components/DownloadButtons';
import LyricsCard from '../components/LyricsCard';
import MessageCard from '../components/MessageCard';
import PlayButton, { type PlayState } from '../components/PlayButton';
import ProgressBar from '../components/ProgressBar';
import ShareButton from '../components/ShareButton';
import { audioUrl, coverUrl, formatDate } from '../lib/gift';
import { getTheme } from '../lib/theme';
import type { Gift } from '../lib/types';

export default function GiftPage({ gift }: { gift: Gift }) {
  const theme = getTheme(gift.theme);
  const audioRef = useRef<HTMLAudioElement>(null);

  // 모바일은 자동재생이 되지 않으므로, 버튼을 누른 뒤에 진행 바와 가사를 펼친다.
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }
    setStarted(true);
    setFailed(false);
    setEnded(false);
    if (audio.error) audio.load();
    // 누른 순간 바로 play() 를 불러야 iPhone Safari·인앱 브라우저에서 재생이 허용된다.
    audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setFailed(true);
      setWaiting(false);
    });
  };

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setCurrent(seconds);
  };

  const syncDuration = () => {
    const value = audioRef.current?.duration ?? 0;
    setDuration(Number.isFinite(value) && value > 0 ? value : 0);
  };

  let state: PlayState = 'idle';
  if (failed) state = 'failed';
  else if (playing) state = waiting ? 'loading' : 'playing';
  else if (ended) state = 'ended';
  else if (started) state = waiting ? 'loading' : 'paused';

  return (
    <div className={`min-h-screen bg-gradient-to-br text-white ${theme.page}`}>
      <main className="mx-auto w-full max-w-md space-y-7 px-5 pb-12 pt-12">
        <header className="space-y-3 text-center">
          {gift.cover && (
            <img
              src={coverUrl(gift.cover)}
              alt=""
              className="mx-auto mb-6 h-40 w-40 rounded-3xl object-cover shadow-lg shadow-black/40"
            />
          )}
          <p className={`break-keep text-lg ${theme.soft}`}>{gift.title}</p>
          <h1
            className={`break-keep bg-gradient-to-r bg-clip-text pb-1 text-4xl font-bold leading-tight text-transparent [overflow-wrap:anywhere] ${theme.heading}`}
          >
            {gift.names}
          </h1>
          <p className="text-base text-white/70">{formatDate(gift.date)}</p>
        </header>

        <section className="space-y-3">
          <PlayButton state={state} theme={theme} onClick={toggle} />
          {failed && (
            <p role="alert" className="break-keep text-center text-base text-rose-200">
              곡을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.
            </p>
          )}
          {started && (
            <ProgressBar current={current} duration={duration} theme={theme} onSeek={seek} />
          )}
          <audio
            ref={audioRef}
            src={audioUrl(gift.slug, gift.audio.mp3)}
            preload="metadata"
            playsInline
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
            }}
            onWaiting={() => setWaiting(true)}
            onPlaying={() => setWaiting(false)}
            onCanPlay={() => setWaiting(false)}
            onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
            onLoadedMetadata={syncDuration}
            onDurationChange={syncDuration}
            onError={() => {
              // 재생을 누르기 전의 오류는 화면에 드러내지 않고, 눌렀을 때 다시 시도한다.
              setPlaying(false);
              setWaiting(false);
              if (started) setFailed(true);
            }}
          />
        </section>

        {started && <LyricsCard lyrics={gift.lyrics} song={gift.song} theme={theme} />}

        <MessageCard message={gift.message} theme={theme} />

        <DownloadButtons gift={gift} theme={theme} />

        <ShareButton gift={gift} theme={theme} />

        <footer className="pt-2 text-center text-sm text-white/60">from {gift.from}</footer>
      </main>
    </div>
  );
}
