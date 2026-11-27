import { useRef, useState } from 'react';

export type PlayState = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed';

/**
 * 선물 음원 재생 상태. 화면(디자인)과 분리해 두어 어떤 모양의 페이지에서도 같은 동작을 쓴다.
 * 모바일은 자동재생이 되지 않으므로 사용자가 누른 순간 play() 를 부른다.
 */
export function useGiftAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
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

  /** <audio> 에 그대로 펼쳐 넣는 속성 */
  const audioProps = {
    ref: audioRef,
    preload: 'metadata' as const,
    playsInline: true,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => {
      setPlaying(false);
      setEnded(true);
    },
    onWaiting: () => setWaiting(true),
    onPlaying: () => setWaiting(false),
    onCanPlay: () => setWaiting(false),
    onTimeUpdate: (event: React.SyntheticEvent<HTMLAudioElement>) =>
      setCurrent(event.currentTarget.currentTime),
    onLoadedMetadata: syncDuration,
    onDurationChange: syncDuration,
    onError: () => {
      // 재생을 누르기 전의 오류는 화면에 드러내지 않고, 눌렀을 때 다시 시도한다.
      setPlaying(false);
      setWaiting(false);
      if (started) setFailed(true);
    },
  };

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;

  return { state, started, current, duration, progress, toggle, seek, audioProps };
}
