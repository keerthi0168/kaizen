import { Pause, Play, RotateCcw, X } from 'lucide-react';

interface RestTimerBarProps {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  exerciseName: string;
  onToggleRun: () => void;
  onAdjust: (delta: number) => void;
  onSkip: () => void;
}

export function RestTimerBar({
  remainingSeconds,
  totalSeconds,
  isRunning,
  exerciseName,
  onToggleRun,
  onAdjust,
  onSkip,
}: RestTimerBarProps) {
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(100, (remainingSeconds / totalSeconds) * 100)) : 0;
  const isDone = remainingSeconds === 0;

  return (
    <div
      className="fixed bottom-16 lg:bottom-4 left-0 right-0 z-40 px-3 lg:left-auto lg:right-6 lg:w-[420px] lg:px-0"
      role="region"
      aria-label="Rest timer"
    >
      <div className="relative overflow-hidden rounded-2xl border border-hairline bg-surface/95 backdrop-blur-md shadow-2xl">
        <div className="h-1 w-full bg-canvas">
          <div
            className={`h-full transition-all duration-300 ${
              isDone ? 'bg-emerald-400' : 'bg-gradient-to-r from-accent to-accent-to'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className={`font-mono-tabular text-xl font-bold tracking-tight ${
                  isDone ? 'text-emerald-400' : 'text-zinc-50'
                }`}
              >
                {isDone ? '00:00' : formatted}
              </span>
              <span className="text-xs font-medium text-zinc-400 truncate">
                {isDone ? 'Rest Complete' : exerciseName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onAdjust(-15)}
              className="min-h-[44px] min-w-[44px] px-2 rounded-xl bg-surface-raised hover:bg-hairline active:scale-95 text-xs font-mono-tabular font-semibold text-zinc-200 transition-transform whitespace-nowrap"
              aria-label="Subtract 15 seconds"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => onAdjust(15)}
              className="min-h-[44px] min-w-[44px] px-2 rounded-xl bg-surface-raised hover:bg-hairline active:scale-95 text-xs font-mono-tabular font-semibold text-zinc-200 transition-transform whitespace-nowrap"
              aria-label="Add 15 seconds"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={onToggleRun}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-95 text-on-accent transition-transform"
              aria-label={isDone ? 'Restart timer' : isRunning ? 'Pause timer' : 'Resume timer'}
            >
              {isDone ? (
                <RotateCcw className="w-4 h-4" />
              ) : isRunning ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-surface-raised/80 hover:bg-hairline active:scale-95 text-zinc-400 hover:text-zinc-100 transition-transform"
              aria-label="Dismiss rest timer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
