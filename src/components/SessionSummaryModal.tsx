import { ArrowUpRight, CheckCircle2, Minus, TrendingDown, Trophy } from 'lucide-react';
import { OverloadRecommendation, WeightUnit } from '../types/workout';
import { formatWeight } from '../utils/calculations';

interface SessionSummaryModalProps {
  templateName: string;
  durationSeconds: number;
  totalVolume: number;
  completedSetsCount: number;
  unit: WeightUnit;
  deloadPercent: number;
  newPrExercises: string[];
  recommendations: OverloadRecommendation[];
  hasTemplateLink: boolean;
  onSaveWithOverload: () => void;
  onSaveOnly: () => void;
  onClose: () => void;
}

export function SessionSummaryModal({
  templateName,
  durationSeconds,
  totalVolume,
  completedSetsCount,
  unit,
  deloadPercent,
  newPrExercises,
  recommendations,
  hasTemplateLink,
  onSaveWithOverload,
  onSaveOnly,
  onClose,
}: SessionSummaryModalProps) {
  const mins = Math.max(1, Math.round(durationSeconds / 60));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-title"
    >
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface shadow-2xl overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-hairline">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-accent">Session Complete</p>
              <h2
                id="summary-title"
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 mt-0.5"
              >
                {templateName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-3 rounded-xl text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-surface-raised whitespace-nowrap"
            >
              Keep Editing
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-xl bg-canvas border border-hairline p-3">
              <div className="text-xs text-zinc-400">Duration</div>
              <div className="font-mono-tabular text-lg font-bold text-zinc-50 mt-0.5">
                {mins} min
              </div>
            </div>
            <div className="rounded-xl bg-canvas border border-hairline p-3">
              <div className="text-xs text-zinc-400">Sets Logged</div>
              <div className="font-mono-tabular text-lg font-bold text-zinc-50 mt-0.5">
                {completedSetsCount}
              </div>
            </div>
            <div className="rounded-xl bg-canvas border border-hairline p-3">
              <div className="text-xs text-zinc-400">Total Volume</div>
              <div className="font-mono-tabular text-lg font-bold text-zinc-50 mt-0.5">
                {Math.round(totalVolume).toLocaleString()} {unit}
              </div>
            </div>
          </div>

          {newPrExercises.length > 0 && (
            <div className="mt-3 rounded-xl border border-accent/40 bg-accent/15 px-3.5 py-2.5 flex items-center gap-2.5 text-sm text-zinc-100">
              <Trophy className="w-4 h-4 text-accent shrink-0" />
              <span>
                New Personal Record on{' '}
                <strong className="font-semibold text-accent">
                  {newPrExercises.join(', ')}
                </strong>
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Next Session Progressive Overload Targets
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Adds weight when all working sets meet target reps; deloads {deloadPercent}% after two consecutive missed sessions.
            </p>
          </div>

          <div className="divide-y divide-hairline rounded-xl border border-hairline bg-canvas/60">
            {recommendations.map((rec) => (
              <div key={rec.exerciseId} className="p-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-zinc-100 truncate">
                      {rec.exerciseName}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{rec.reason}</p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="flex items-center justify-end gap-1.5 font-mono-tabular text-sm font-bold">
                    {rec.action === 'increase' && (
                      <>
                        <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">
                          {formatWeight(rec.recommendedWeight)} {rec.unit}
                        </span>
                      </>
                    )}
                    {rec.action === 'hold' && (
                      <>
                        <Minus className="w-4 h-4 text-accent" />
                        <span className="text-accent">
                          {formatWeight(rec.recommendedWeight)} {rec.unit}
                        </span>
                      </>
                    )}
                    {rec.action === 'deload' && (
                      <>
                        <TrendingDown className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-400">
                          {formatWeight(rec.recommendedWeight)} {rec.unit}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 font-mono-tabular mt-0.5">
                    {rec.action === 'increase'
                      ? 'Add Weight'
                      : rec.action === 'deload'
                      ? `Deload -${deloadPercent}%`
                      : 'Hold Weight'}{' '}
                    · was {formatWeight(rec.previousWeight)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-hairline bg-canvas/80 flex flex-col sm:flex-row gap-2.5 pb-safe">
          {hasTemplateLink ? (
            <>
              <button
                type="button"
                onClick={onSaveWithOverload}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-[0.99] text-on-accent font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save &amp; Apply Next Weights
              </button>
              <button
                type="button"
                onClick={onSaveOnly}
                className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 rounded-xl bg-surface-raised hover:bg-hairline text-zinc-200 font-medium text-sm whitespace-nowrap"
              >
                Save Log Only
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSaveOnly}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-[0.99] text-on-accent font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Workout to History
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
