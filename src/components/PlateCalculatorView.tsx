import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { WeightUnit } from '../types/workout';
import { calculatePlates, formatWeight } from '../utils/calculations';

interface PlateCalculatorViewProps {
  unit: WeightUnit;
  initialWeight?: number;
  onChangeUnit?: (unit: WeightUnit) => void;
  compact?: boolean;
}

export function PlateCalculatorView({
  unit,
  initialWeight,
  onChangeUnit,
  compact = false,
}: PlateCalculatorViewProps) {
  const defaultTarget = unit === 'kg' ? 100 : 225;
  const defaultBar = unit === 'kg' ? 20 : 45;

  const [targetWeight, setTargetWeight] = useState<number>(
    initialWeight && initialWeight > 0 ? initialWeight : defaultTarget
  );
  const [barWeight, setBarWeight] = useState<number>(defaultBar);

  useEffect(() => {
    if (initialWeight && initialWeight > 0) {
      setTargetWeight(initialWeight);
    }
  }, [initialWeight]);

  useEffect(() => {
    setBarWeight(unit === 'kg' ? 20 : 45);
    if (!initialWeight) {
      setTargetWeight(unit === 'kg' ? 100 : 225);
    }
  }, [unit, initialWeight]);

  const barOptions = unit === 'kg' ? [20, 15, 10] : [45, 35, 15];
  const quickDeltas = unit === 'kg' ? [-10, -5, -2.5, 2.5, 5, 10] : [-20, -10, -5, 5, 10, 20];

  const { perSide, achievableWeight, remainder } = calculatePlates(
    targetWeight,
    barWeight,
    unit
  );

  const sleevePlates = perSide.flatMap((p) =>
    Array.from({ length: p.count }, (_, idx) => ({
      key: `${p.weight}_${idx}`,
      weight: p.weight,
      color: p.color,
      heightPct: p.heightPct,
    }))
  );

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6 pb-20'}>
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-accent">Barbell Math</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 mt-0.5">
              Plate Calculator
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Instant symmetrical barbell loading per side with standard gym plates.
            </p>
          </div>

          {onChangeUnit && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-hairline w-fit">
              <button
                type="button"
                onClick={() => onChangeUnit('kg')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-mono-tabular font-semibold ${
                  unit === 'kg'
                    ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent'
                    : 'text-zinc-400'
                }`}
              >
                KG
              </button>
              <button
                type="button"
                onClick={() => onChangeUnit('lb')}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-mono-tabular font-semibold ${
                  unit === 'lb'
                    ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent'
                    : 'text-zinc-400'
                }`}
              >
                LB
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-5 space-y-5">
          <div>
            <label
              htmlFor="plate-target-weight"
              className="block text-xs font-medium text-zinc-400 mb-2"
            >
              Target Total Weight ({unit})
            </label>
            <div className="flex items-center rounded-xl bg-canvas border border-hairline p-1">
              <button
                type="button"
                onClick={() =>
                  setTargetWeight((w) => Math.max(barWeight, w - (unit === 'kg' ? 2.5 : 5)))
                }
                className="min-h-[48px] min-w-[48px] rounded-lg hover:bg-surface-raised flex items-center justify-center text-zinc-200"
                aria-label="Decrease target weight"
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                id="plate-target-weight"
                type="number"
                step="0.5"
                value={targetWeight}
                onChange={(e) => setTargetWeight(Math.max(0, Number(e.target.value) || 0))}
                className="flex-1 bg-transparent text-center font-mono-tabular text-3xl font-bold text-zinc-50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setTargetWeight((w) => w + (unit === 'kg' ? 2.5 : 5))}
                className="min-h-[48px] min-w-[48px] rounded-lg hover:bg-surface-raised flex items-center justify-center text-zinc-200"
                aria-label="Increase target weight"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {quickDeltas.map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => setTargetWeight((w) => Math.max(barWeight, w + delta))}
                className="min-h-[44px] rounded-xl bg-canvas hover:bg-surface-raised border border-hairline font-mono-tabular text-sm font-semibold text-zinc-200 active:scale-95 transition-transform"
              >
                {delta > 0 ? `+${delta}` : delta} {unit}
              </button>
            ))}
          </div>

          <div>
            <div className="text-xs font-medium text-zinc-400 mb-2">Barbell Weight</div>
            <div className="grid grid-cols-3 gap-2">
              {barOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBarWeight(opt)}
                  className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-semibold transition-colors ${
                    barWeight === opt
                      ? 'bg-gradient-to-r from-accent to-accent-to border-transparent text-on-accent'
                      : 'bg-canvas border-hairline text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  {opt} {unit} bar
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-5 flex flex-col justify-between space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <div className="text-xs text-zinc-400">Loaded Barbell</div>
              <div className="font-mono-tabular text-3xl font-bold text-zinc-50 mt-0.5">
                {formatWeight(achievableWeight)}{' '}
                <span className="text-lg text-zinc-400">{unit}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-400">Per Side</div>
              <div className="font-mono-tabular text-xl font-bold text-accent mt-0.5">
                {formatWeight(Math.max(0, (achievableWeight - barWeight) / 2))} {unit}
              </div>
            </div>
          </div>

          {Math.abs(remainder) > 0.01 && (
            <div className="rounded-xl border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs text-zinc-200">
              Closest standard plate load is{' '}
              <span className="font-mono-tabular font-semibold text-accent">
                {formatWeight(achievableWeight)} {unit}
              </span>{' '}
              ({remainder > 0 ? `${formatWeight(remainder)} ${unit} short` : 'exact'}).
            </div>
          )}

          <div className="py-6 px-2 rounded-xl bg-canvas border border-hairline flex items-center justify-center overflow-x-auto">
            <div className="flex items-center justify-center min-w-[280px] w-full max-w-md h-36">
              <div className="flex items-center justify-end flex-1 h-full pr-1">
                <div className="h-2.5 w-4 bg-zinc-600 rounded-l-sm" />
                <div className="flex flex-row-reverse items-center gap-0.5 h-full">
                  {sleevePlates.map((pl) => (
                    <div
                      key={`L_${pl.key}`}
                      style={{
                        height: `${pl.heightPct}%`,
                        backgroundColor: pl.color,
                      }}
                      className="w-3.5 sm:w-4 rounded-sm border border-black/40 flex items-center justify-center shadow-sm"
                      title={`${pl.weight} ${unit}`}
                    />
                  ))}
                </div>
                <div className="h-9 w-2 bg-zinc-400 rounded-sm ml-0.5" />
              </div>

              <div className="h-3 w-20 sm:w-28 bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 flex items-center justify-center shrink-0">
                <span className="font-mono-tabular text-[9px] font-bold text-zinc-950">
                  {barWeight}
                </span>
              </div>

              <div className="flex items-center justify-start flex-1 h-full pl-1">
                <div className="h-9 w-2 bg-zinc-400 rounded-sm mr-0.5" />
                <div className="flex items-center gap-0.5 h-full">
                  {sleevePlates.map((pl) => (
                    <div
                      key={`R_${pl.key}`}
                      style={{
                        height: `${pl.heightPct}%`,
                        backgroundColor: pl.color,
                      }}
                      className="w-3.5 sm:w-4 rounded-sm border border-black/40 flex items-center justify-center shadow-sm"
                      title={`${pl.weight} ${unit}`}
                    />
                  ))}
                </div>
                <div className="h-2.5 w-4 bg-zinc-600 rounded-r-sm" />
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-zinc-400 mb-2">Load Each Side</div>
            {perSide.length === 0 ? (
              <div className="text-sm text-zinc-500">
                Empty barbell ({barWeight} {unit})
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {perSide.map((p) => (
                  <div
                    key={p.weight}
                    className="rounded-xl bg-canvas border border-hairline px-3.5 py-2 flex items-center gap-2.5"
                  >
                    <span
                      className="w-3 h-5 rounded-sm border border-white/20 shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="font-mono-tabular text-sm font-bold text-zinc-100">
                      {p.count} × {formatWeight(p.weight)} {unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
