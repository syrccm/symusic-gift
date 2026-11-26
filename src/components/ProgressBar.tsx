import { formatTime } from '../lib/gift';
import type { Theme } from '../lib/theme';

interface Props {
  current: number;
  duration: number;
  theme: Theme;
  onSeek: (seconds: number) => void;
}

/** 진행 바. 보이는 막대 위에 투명한 range 입력을 겹쳐 손가락으로 위치를 옮길 수 있게 한다. */
export default function ProgressBar({ current, duration, theme, onSeek }: Props) {
  const percent = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  return (
    <div>
      <div className="relative flex h-11 items-center">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${theme.accent}`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={duration > 0 ? duration : 0}
          step={0.1}
          value={Math.min(current, duration)}
          disabled={duration <= 0}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label="재생 위치"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
      <div className="flex justify-between text-sm tabular-nums text-white/70">
        <span>{formatTime(current)}</span>
        <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
      </div>
    </div>
  );
}
