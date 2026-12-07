import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  Flame,
  Plus,
  RotateCcw,
  Scale,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import {
  AppSettings,
  BodyMeasurementEntry,
  ExerciseDefinition,
  MuscleGroup,
  WeightUnit,
  WorkoutSession,
} from '../types/workout';
import {
  StreakStats,
  calculateE1RM,
  convertWeight,
  detectPlateaus,
  extractPersonalRecords,
  formatSessionClock,
  formatWeight,
  getStartOfWeekISO,
} from '../utils/calculations';

interface HistoryViewProps {
  sessions: WorkoutSession[];
  exercises: ExerciseDefinition[];
  bodyMeasurements: BodyMeasurementEntry[];
  unit: WeightUnit;
  settings: AppSettings;
  streak: StreakStats;
  onExportCSV: () => void;
  onDeleteSession: (sessionId: string) => void;
  onAddBodyMeasurement: (entry: BodyMeasurementEntry) => void;
  onDeleteBodyMeasurement: (id: string) => void;
  onResetDemoData: () => void;
  onClearAllHistory: () => void;
}

const MUSCLE_COLORS: Record<MuscleGroup, string> = {
  Chest: '#f59e0b',
  Back: '#38bdf8',
  Quads: '#34d399',
  Hamstrings: '#fb7185',
  Shoulders: '#a78bfa',
  Arms: '#f97316',
  Core: '#94a3b8',
};

const MUSCLE_LIST: MuscleGroup[] = [
  'Chest',
  'Back',
  'Quads',
  'Hamstrings',
  'Shoulders',
  'Arms',
  'Core',
];

export function HistoryView({
  sessions,
  bodyMeasurements,
  unit,
  settings,
  streak,
  onExportCSV,
  onDeleteSession,
  onAddBodyMeasurement,
  onDeleteBodyMeasurement,
  onResetDemoData,
  onClearAllHistory,
}: HistoryViewProps) {
  const sortedSessions = useMemo(
    () =>
      [...sessions].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      ),
    [sessions]
  );

  const loggedExercises = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sortedSessions) {
      for (const ex of s.exercises) {
        if (ex.sets.some((st) => st.completed && !st.isWarmup && st.weight > 0)) {
          map.set(ex.exerciseId, ex.exerciseName);
        }
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [sortedSessions]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    loggedExercises[0]?.id ?? 'back_squat'
  );
  const activeExerciseId = loggedExercises.some((e) => e.id === selectedExerciseId)
    ? selectedExerciseId
    : loggedExercises[0]?.id ?? '';

  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const [volumeMetric, setVolumeMetric] = useState<'sets' | 'tonnage'>('sets');
  const [selectedMuscle, setSelectedMuscle] = useState<'All' | MuscleGroup>('All');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Body Weight Log Form State
  const [bwDate, setBwDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bwWeight, setBwWeight] = useState('');
  const [bwBodyFat, setBwBodyFat] = useState('');
  const [bwWaist, setBwWaist] = useState('');
  const [bwArms, setBwArms] = useState('');

  const personalRecords = useMemo(
    () => extractPersonalRecords(sessions, unit),
    [sessions, unit]
  );

  const plateaus = useMemo(() => detectPlateaus(sessions, unit), [sessions, unit]);

  const totalTonnage = useMemo(() => {
    let sum = 0;
    for (const s of sessions) {
      for (const ex of s.exercises) {
        for (const st of ex.sets) {
          if (!st.completed) continue;
          const w =
            s.unit === unit ? st.weight : convertWeight(st.weight, s.unit, unit);
          sum += w * st.reps;
        }
      }
    }
    return Math.round(sum);
  }, [sessions, unit]);

  // E1RM Series
  const e1rmSeries = useMemo(() => {
    if (!activeExerciseId) return [];
    const pts: {
      dateLabel: string;
      fullDate: string;
      e1rm: number;
      topSetLabel: string;
    }[] = [];

    const chronological = [...sessions].sort(
      (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );

    for (const s of chronological) {
      const ex = s.exercises.find((e) => e.exerciseId === activeExerciseId);
      if (!ex) continue;
      let bestE1RM = 0;
      let bestWeight = 0;
      let bestReps = 0;
      for (const st of ex.sets) {
        if (!st.completed || st.isWarmup || st.weight <= 0 || st.reps <= 0) continue;
        const w = s.unit === unit ? st.weight : convertWeight(st.weight, s.unit, unit);
        const val = calculateE1RM(w, st.reps);
        if (val > bestE1RM) {
          bestE1RM = val;
          bestWeight = w;
          bestReps = st.reps;
        }
      }
      if (bestE1RM > 0) {
        const d = new Date(s.completedAt);
        pts.push({
          dateLabel: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          fullDate: d.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          e1rm: bestE1RM,
          topSetLabel: `${formatWeight(bestWeight)} ${unit} × ${bestReps}`,
        });
      }
    }
    return pts;
  }, [sessions, activeExerciseId, unit]);

  // Weekly Volume per Muscle Group (respects weekStartDay)
  const weeklyVolumeData = useMemo(() => {
    const now = new Date();
    const currentWkStart = new Date(
      getStartOfWeekISO(now, settings.weekStartDay) + 'T00:00:00'
    );
    const weeks: {
      weekKey: string;
      label: string;
      byMuscle: Record<MuscleGroup, { sets: number; tonnage: number }>;
    }[] = [];

    for (let w = 5; w >= 0; w--) {
      const d = new Date(currentWkStart);
      d.setDate(d.getDate() - w * 7);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const byMuscle = {} as Record<MuscleGroup, { sets: number; tonnage: number }>;
      for (const mg of MUSCLE_LIST) {
        byMuscle[mg] = { sets: 0, tonnage: 0 };
      }
      weeks.push({ weekKey: key, label, byMuscle });
    }

    const weekMap = new Map(weeks.map((wk) => [wk.weekKey, wk]));

    for (const s of sessions) {
      const wkKey = getStartOfWeekISO(new Date(s.completedAt), settings.weekStartDay);
      const bucket = weekMap.get(wkKey);
      if (!bucket) continue;
      for (const ex of s.exercises) {
        const mg = ex.muscleGroup;
        if (!bucket.byMuscle[mg]) continue;
        for (const st of ex.sets) {
          if (!st.completed || st.isWarmup) continue;
          const w =
            s.unit === unit ? st.weight : convertWeight(st.weight, s.unit, unit);
          bucket.byMuscle[mg].sets += 1;
          bucket.byMuscle[mg].tonnage += w * st.reps;
        }
      }
    }

    return weeks;
  }, [sessions, unit, settings.weekStartDay]);

  const maxWeeklyBarValue = useMemo(() => {
    let max = 1;
    for (const wk of weeklyVolumeData) {
      let total = 0;
      for (const mg of MUSCLE_LIST) {
        if (selectedMuscle !== 'All' && mg !== selectedMuscle) continue;
        total += volumeMetric === 'sets' ? wk.byMuscle[mg].sets : wk.byMuscle[mg].tonnage;
      }
      if (total > max) max = total;
    }
    return max;
  }, [weeklyVolumeData, volumeMetric, selectedMuscle]);

  // Body weight chronological trend
  const sortedMeasurements = useMemo(
    () =>
      [...bodyMeasurements].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      ),
    [bodyMeasurements]
  );

  const normalizedBwPoints = useMemo(() => {
    return sortedMeasurements.map((m) => {
      const w = m.unit === unit ? m.weight : convertWeight(m.weight, m.unit, unit);
      return {
        ...m,
        displayWeight: Math.round(w * 10) / 10,
        label: new Date(m.date + 'T00:00:00').toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
        }),
      };
    });
  }, [sortedMeasurements, unit]);

  // SVG E1RM Chart geometry
  const chartW = 640;
  const chartH = 220;
  const padL = 48;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const e1rmMin =
    e1rmSeries.length > 0 ? Math.floor(Math.min(...e1rmSeries.map((p) => p.e1rm)) * 0.92) : 0;
  const e1rmMax =
    e1rmSeries.length > 0 ? Math.ceil(Math.max(...e1rmSeries.map((p) => p.e1rm)) * 1.05) : 100;
  const e1rmSpan = Math.max(5, e1rmMax - e1rmMin);

  const chartPoints = e1rmSeries.map((pt, idx) => {
    const x =
      e1rmSeries.length === 1
        ? (padL + (chartW - padR)) / 2
        : padL + (idx / (e1rmSeries.length - 1)) * (chartW - padL - padR);
    const y =
      padT + (1 - (pt.e1rm - e1rmMin) / e1rmSpan) * (chartH - padT - padB);
    return { ...pt, x, y };
  });

  const linePath = chartPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    chartPoints.length > 1
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${
          chartH - padB
        } L ${chartPoints[0].x.toFixed(1)} ${chartH - padB} Z`
      : '';

  const activePoint =
    hoveredPointIdx !== null && chartPoints[hoveredPointIdx]
      ? chartPoints[hoveredPointIdx]
      : chartPoints[chartPoints.length - 1] ?? null;

  const latestWeek = weeklyVolumeData[weeklyVolumeData.length - 1];

  // Body Weight SVG geometry
  const bwMin =
    normalizedBwPoints.length > 0
      ? Math.floor(Math.min(...normalizedBwPoints.map((p) => p.displayWeight)) - 1.5)
      : 60;
  const bwMax =
    normalizedBwPoints.length > 0
      ? Math.ceil(Math.max(...normalizedBwPoints.map((p) => p.displayWeight)) + 1.5)
      : 90;
  const bwSpan = Math.max(2, bwMax - bwMin);

  const bwCoords = normalizedBwPoints.map((pt, idx) => {
    const x =
      normalizedBwPoints.length === 1
        ? (padL + (chartW - padR)) / 2
        : padL + (idx / (normalizedBwPoints.length - 1)) * (chartW - padL - padR);
    const y =
      padT + (1 - (pt.displayWeight - bwMin) / bwSpan) * (chartH - padT - padB);
    return { ...pt, x, y };
  });

  const bwLinePath = bwCoords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(bwWeight);
    if (Number.isNaN(w) || w <= 0) return;

    onAddBodyMeasurement({
      id: `bw_${Date.now()}`,
      date: bwDate,
      weight: w,
      unit,
      bodyFatPct: bwBodyFat ? parseFloat(bwBodyFat) : undefined,
      waist: bwWaist ? parseFloat(bwWaist) : undefined,
      arms: bwArms ? parseFloat(bwArms) : undefined,
    });
    setBwWeight('');
    setBwBodyFat('');
    setBwWaist('');
    setBwArms('');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent">Performance Analytics</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 mt-0.5">
            Training History &amp; Body Metrics
          </h1>
        </div>

        <button
          type="button"
          onClick={onExportCSV}
          disabled={sessions.length === 0}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 disabled:opacity-40 text-on-accent font-semibold text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap w-fit"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/15 via-surface to-accent-to/10 p-4">
          <div className="flex items-center gap-1.5 text-xs text-zinc-300">
            <Flame className="w-3.5 h-3.5 text-accent" />
            <span>Weekly Streak</span>
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-zinc-50 mt-1">
            {streak.weeklyStreak} wk{streak.weeklyStreak === 1 ? '' : 's'}
          </div>
          <div className="text-xs text-zinc-400 mt-0.5">
            This week: {streak.currentWeekSessions}/{streak.weeklyGoal} sessions
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <div className="text-xs text-zinc-400">Sessions Logged</div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-zinc-50 mt-1">
            {streak.totalSessions}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">
            {streak.daysSinceLastWorkout === null
              ? 'No logs yet'
              : streak.daysSinceLastWorkout === 0
              ? 'Last trained today'
              : `${streak.daysSinceLastWorkout} days ago`}
          </div>
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <div className="text-xs text-zinc-400">Total Volume</div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-zinc-50 mt-1">
            {totalTonnage.toLocaleString()}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">{unit} lifted all-time</div>
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-4">
          <div className="text-xs text-zinc-400">Plateau Alerts</div>
          <div
            className={`font-mono-tabular text-2xl sm:text-3xl font-bold mt-1 ${
              plateaus.length > 0 ? 'text-accent' : 'text-emerald-400'
            }`}
          >
            {plateaus.length}
          </div>
          <div className="text-xs text-zinc-500 mt-0.5">
            {plateaus.length === 0 ? 'All lifts progressing' : 'No progress in 3+ wks'}
          </div>
        </div>
      </div>

      {/* 3-Week Plateau Alerts */}
      {plateaus.length > 0 && (
        <section className="rounded-2xl border border-accent/40 bg-accent/10 p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-semibold text-zinc-50">
                Plateau Alert — No Progress in 3+ Weeks
              </h2>
              <p className="text-xs text-zinc-300 mt-0.5">
                These lifts have not exceeded their peak estimated 1RM in at least 21 days.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {plateaus.map((pl) => (
              <div
                key={pl.exerciseId}
                className="rounded-xl border border-hairline bg-canvas/85 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-zinc-100">
                    {pl.exerciseName}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-accent">
                    {pl.daysSinceProgress}d stagnant
                  </span>
                </div>
                <div className="text-xs text-zinc-400 font-mono-tabular">
                  Peak E1RM: {formatWeight(pl.peakE1RM)} {pl.unit} · Latest:{' '}
                  {formatWeight(pl.recentBestE1RM)} {pl.unit}
                </div>
                <p className="text-xs text-zinc-300 pt-1">{pl.suggestion}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Estimated 1RM Chart */}
        <section className="lg:col-span-6 rounded-2xl border border-hairline bg-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <h2 className="text-base font-semibold text-zinc-100">
                  Estimated 1RM per Lift
                </h2>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">Epley 1RM progression across sessions</p>
            </div>

            <select
              value={activeExerciseId}
              onChange={(e) => {
                setSelectedExerciseId(e.target.value);
                setHoveredPointIdx(null);
              }}
              aria-label="Select exercise for 1RM chart"
              className="min-h-[42px] px-3 rounded-xl bg-canvas border border-hairline text-xs font-medium text-zinc-100 focus:outline-none focus:border-accent"
            >
              {loggedExercises.length === 0 ? (
                <option value="">No lifts logged</option>
              ) : (
                loggedExercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))
              )}
            </select>
          </div>

          {activePoint ? (
            <div className="flex items-baseline justify-between gap-4 rounded-xl bg-canvas/70 border border-hairline px-3.5 py-2.5">
              <div>
                <div className="text-[11px] text-zinc-400">{activePoint.fullDate}</div>
                <div className="font-mono-tabular text-xl font-bold text-zinc-50">
                  {formatWeight(activePoint.e1rm)} {unit}{' '}
                  <span className="text-xs font-normal text-zinc-400">Est. 1RM</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-zinc-400">Best Set</div>
                <div className="font-mono-tabular text-sm font-semibold text-accent">
                  {activePoint.topSetLabel}
                </div>
              </div>
            </div>
          ) : null}

          {chartPoints.length === 0 ? (
            <div className="h-52 flex items-center justify-center rounded-xl border border-dashed border-hairline text-xs text-zinc-500">
              Complete sets for this lift to view its estimated 1RM curve.
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 min-w-[320px]"
                role="img"
                aria-label="Estimated 1RM line chart"
              >
                <defs>
                  <linearGradient id="e1rmAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="e1rmLineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgb(var(--accent))" />
                    <stop offset="100%" stopColor="rgb(var(--accent-to))" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
                  const y = padT + t * (chartH - padT - padB);
                  const val = e1rmMax - t * e1rmSpan;
                  return (
                    <g key={idx}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="#27272a"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-zinc-500 text-[10px] font-mono"
                      >
                        {Math.round(val)}
                      </text>
                    </g>
                  );
                })}

                {areaPath && <path d={areaPath} fill="url(#e1rmAreaGrad)" />}
                {chartPoints.length > 1 && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="url(#e1rmLineGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {chartPoints.map((pt, idx) => {
                  const isActive =
                    hoveredPointIdx === idx ||
                    (hoveredPointIdx === null && idx === chartPoints.length - 1);
                  return (
                    <g
                      key={idx}
                      onMouseEnter={() => setHoveredPointIdx(idx)}
                      onClick={() => setHoveredPointIdx(idx)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 4}
                        fill={isActive ? 'rgb(var(--accent))' : 'rgb(var(--canvas))'}
                        stroke="rgb(var(--accent))"
                        strokeWidth="2.5"
                      />
                      {(chartPoints.length <= 7 ||
                        idx === 0 ||
                        idx === chartPoints.length - 1 ||
                        idx % 2 === 0) && (
                        <text
                          x={pt.x}
                          y={chartH - 10}
                          textAnchor="middle"
                          className="fill-zinc-500 text-[10px] font-mono"
                        >
                          {pt.dateLabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </section>

        {/* Weekly Volume per Muscle Group */}
        <section className="lg:col-span-6 rounded-2xl border border-hairline bg-surface p-5 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Weekly Volume per Muscle Group
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Last 6 weeks ({settings.weekStartDay === 'mon' ? 'Mon–Sun' : 'Sun–Sat'})
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-canvas border border-hairline w-fit">
              <button
                type="button"
                onClick={() => setVolumeMetric('sets')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium ${
                  volumeMetric === 'sets' ? 'bg-surface-raised text-zinc-50' : 'text-zinc-400'
                }`}
              >
                Sets
              </button>
              <button
                type="button"
                onClick={() => setVolumeMetric('tonnage')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium ${
                  volumeMetric === 'tonnage' ? 'bg-surface-raised text-zinc-50' : 'text-zinc-400'
                }`}
              >
                Volume ({unit})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['All', ...MUSCLE_LIST] as const).map((mg) => (
              <button
                key={mg}
                type="button"
                onClick={() => setSelectedMuscle(mg)}
                className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                  selectedMuscle === mg
                    ? 'bg-surface-raised border-accent/60 text-accent'
                    : 'bg-canvas/60 border-hairline text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mg}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-6 gap-2.5 h-44 items-end pt-4 px-1">
            {weeklyVolumeData.map((wk) => {
              const segments = MUSCLE_LIST.filter(
                (mg) => selectedMuscle === 'All' || mg === selectedMuscle
              ).map((mg) => ({
                mg,
                val:
                  volumeMetric === 'sets'
                    ? wk.byMuscle[mg].sets
                    : wk.byMuscle[mg].tonnage,
              }));
              const total = segments.reduce((a, b) => a + b.val, 0);
              const heightPct = Math.max(2, (total / maxWeeklyBarValue) * 100);

              return (
                <div
                  key={wk.weekKey}
                  className="h-full flex flex-col items-center justify-end gap-1.5"
                >
                  <span className="font-mono-tabular text-[10px] text-zinc-400">
                    {volumeMetric === 'sets'
                      ? total
                      : total >= 1000
                      ? `${(total / 1000).toFixed(1)}k`
                      : Math.round(total)}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg overflow-hidden flex flex-col-reverse bg-canvas border border-hairline"
                    style={{ height: `${total === 0 ? 4 : heightPct}%` }}
                  >
                    {segments.map((seg) => {
                      if (seg.val <= 0 || total <= 0) return null;
                      const segPct = (seg.val / total) * 100;
                      return (
                        <div
                          key={seg.mg}
                          style={{
                            height: `${segPct}%`,
                            backgroundColor: MUSCLE_COLORS[seg.mg],
                          }}
                          title={`${seg.mg}: ${Math.round(seg.val)}`}
                        />
                      );
                    })}
                  </div>
                  <span className="font-mono-tabular text-[10px] text-zinc-500 whitespace-nowrap">
                    {wk.label}
                  </span>
                </div>
              );
            })}
          </div>

          {latestWeek && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-hairline">
              {MUSCLE_LIST.map((mg) => {
                const val =
                  volumeMetric === 'sets'
                    ? latestWeek.byMuscle[mg].sets
                    : Math.round(latestWeek.byMuscle[mg].tonnage);
                return (
                  <div key={mg} className="flex items-center justify-between text-xs px-1">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: MUSCLE_COLORS[mg] }}
                      />
                      {mg}
                    </span>
                    <span className="font-mono-tabular font-semibold text-zinc-100">
                      {val}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Body Weight & Measurements Log with Trend Line */}
      <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-accent" />
              <h2 className="text-base font-semibold text-zinc-100">
                Body Weight &amp; Measurements Log
              </h2>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Track bodyweight, body fat %, waist, and arm measurements over time.
            </p>
          </div>
          {normalizedBwPoints.length > 0 && (
            <div className="font-mono-tabular text-sm text-zinc-200">
              Latest:{' '}
              <span className="font-bold text-accent">
                {normalizedBwPoints[normalizedBwPoints.length - 1].displayWeight} {unit}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Trend Line Chart */}
          <div className="lg:col-span-7">
            {bwCoords.length === 0 ? (
              <div className="h-48 rounded-xl border border-dashed border-hairline flex items-center justify-center text-xs text-zinc-500">
                Log your first weigh-in on the right to see your trend line.
              </div>
            ) : (
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-52 min-w-[300px]"
                role="img"
                aria-label="Body weight trend line chart"
              >
                {[0, 0.5, 1].map((t, idx) => {
                  const y = padT + t * (chartH - padT - padB);
                  const val = bwMax - t * bwSpan;
                  return (
                    <g key={idx}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="#27272a"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-zinc-500 text-[10px] font-mono"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                {bwCoords.length > 1 && (
                  <path
                    d={bwLinePath}
                    fill="none"
                    stroke="rgb(var(--accent))"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {bwCoords.map((pt, idx) => (
                  <g key={pt.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="rgb(var(--canvas))"
                      stroke="rgb(var(--accent))"
                      strokeWidth="2.5"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      className="fill-zinc-300 text-[10px] font-mono"
                    >
                      {pt.displayWeight}
                    </text>
                    {(bwCoords.length <= 6 || idx === 0 || idx === bwCoords.length - 1) && (
                      <text
                        x={pt.x}
                        y={chartH - 10}
                        textAnchor="middle"
                        className="fill-zinc-500 text-[10px] font-mono"
                      >
                        {pt.label}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
            )}
          </div>

          {/* Log Form + Entries */}
          <div className="lg:col-span-5 space-y-4">
            <form
              onSubmit={handleSaveMeasurement}
              className="rounded-xl border border-hairline bg-canvas/60 p-3.5 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Date</label>
                  <input
                    type="date"
                    value={bwDate}
                    onChange={(e) => setBwDate(e.target.value)}
                    className="w-full min-h-[42px] px-2.5 rounded-lg bg-surface border border-hairline text-xs font-mono-tabular text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    Weight ({unit}) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder={unit === 'kg' ? '77.5' : '170.5'}
                    value={bwWeight}
                    onChange={(e) => setBwWeight(e.target.value)}
                    className="w-full min-h-[42px] px-2.5 rounded-lg bg-surface border border-hairline text-xs font-mono-tabular text-zinc-100 focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  step="0.1"
                  placeholder="BF %"
                  value={bwBodyFat}
                  onChange={(e) => setBwBodyFat(e.target.value)}
                  className="min-h-[40px] px-2.5 rounded-lg bg-surface border border-hairline text-xs font-mono-tabular text-zinc-100"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder="Waist cm"
                  value={bwWaist}
                  onChange={(e) => setBwWaist(e.target.value)}
                  className="min-h-[40px] px-2.5 rounded-lg bg-surface border border-hairline text-xs font-mono-tabular text-zinc-100"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder="Arms cm"
                  value={bwArms}
                  onChange={(e) => setBwArms(e.target.value)}
                  className="min-h-[40px] px-2.5 rounded-lg bg-surface border border-hairline text-xs font-mono-tabular text-zinc-100"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-accent to-accent-to text-on-accent text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Log Measurement
              </button>
            </form>

            <div className="max-h-40 overflow-y-auto divide-y divide-hairline/70 rounded-xl border border-hairline bg-canvas/40">
              {[...normalizedBwPoints].reverse().map((m) => (
                <div
                  key={m.id}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono-tabular font-semibold text-zinc-100">
                      {m.displayWeight} {unit}
                    </span>
                    <span className="text-zinc-500 ml-2 font-mono-tabular">{m.date}</span>
                    {(m.bodyFatPct || m.waist || m.arms) && (
                      <div className="text-[11px] text-zinc-400 font-mono-tabular">
                        {m.bodyFatPct ? `BF ${m.bodyFatPct}%` : ''}
                        {m.waist ? ` · Waist ${m.waist}` : ''}
                        {m.arms ? ` · Arms ${m.arms}` : ''}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteBodyMeasurement(m.id)}
                    className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-surface-raised text-zinc-500 hover:text-rose-400 flex items-center justify-center"
                    aria-label="Delete measurement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Personal Records List */}
      <section className="rounded-2xl border border-hairline bg-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-accent" />
            <h2 className="text-base font-semibold text-zinc-100">
              Personal Records (PRs)
            </h2>
          </div>
          <span className="text-xs text-zinc-400 font-mono-tabular">
            {personalRecords.length} lifts
          </span>
        </div>

        {personalRecords.length === 0 ? (
          <div className="p-6 text-center text-sm text-zinc-500">
            Log workouts to automatically build your all-time PR board.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-hairline text-[11px] text-zinc-400">
                  <th className="py-3 px-5 font-medium">Exercise</th>
                  <th className="py-3 px-4 font-medium">Heaviest Set</th>
                  <th className="py-3 px-4 font-medium">Peak Est. 1RM</th>
                  <th className="py-3 px-5 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline/70 text-sm">
                {personalRecords.map((pr) => (
                  <tr key={pr.exerciseId} className="hover:bg-surface-raised/30">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-zinc-100">{pr.exerciseName}</div>
                      <div className="text-xs text-zinc-500">{pr.muscleGroup}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-zinc-200 whitespace-nowrap">
                      {formatWeight(pr.bestWeight)} {pr.unit} × {pr.bestWeightReps}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular font-bold text-accent whitespace-nowrap">
                      {formatWeight(pr.bestE1RM)} {pr.unit}
                    </td>
                    <td className="py-3.5 px-5 font-mono-tabular text-xs text-zinc-400 text-right whitespace-nowrap">
                      {new Date(pr.achievedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Sessions Log */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-zinc-100">
            Completed Sessions
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetDemoData}
              className="min-h-[40px] px-3 rounded-xl bg-surface border border-hairline hover:bg-surface-raised text-xs text-zinc-300 flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Sample Data
            </button>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] px-3 rounded-xl bg-surface border border-hairline hover:border-rose-500/40 text-xs text-zinc-400 hover:text-rose-400 whitespace-nowrap"
              >
                Clear All
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300 whitespace-nowrap"
                >
                  Confirm Wipe
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-2.5 rounded-xl bg-surface-raised text-xs text-zinc-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {sortedSessions.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface/50 p-8 text-center text-sm text-zinc-400">
            No completed sessions yet. Start a workout in the Train tab!
          </div>
        ) : (
          <div className="space-y-2.5">
            {sortedSessions.map((session) => {
              const isOpen = expandedSessionId === session.id;
              const sessionVolume = session.exercises.reduce(
                (acc, ex) =>
                  acc +
                  ex.sets.reduce(
                    (sAcc, st) => (st.completed ? sAcc + st.weight * st.reps : sAcc),
                    0
                  ),
                0
              );
              const setsCount = session.exercises.reduce(
                (acc, ex) => acc + ex.sets.filter((st) => st.completed && !st.isWarmup).length,
                0
              );

              return (
                <div
                  key={session.id}
                  className="rounded-2xl border border-hairline bg-surface overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setExpandedSessionId(isOpen ? null : session.id)}
                      className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 min-h-[44px]"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm sm:text-base text-zinc-100 truncate">
                          {session.templateName}
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5 flex flex-wrap items-center gap-1.5 font-mono-tabular">
                          <span>
                            {new Date(session.completedAt).toLocaleDateString(undefined, {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}{' '}
                            {formatSessionClock(session.completedAt, settings.clockFormat)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{Math.round(session.durationSeconds / 60)} min</span>
                          <span aria-hidden="true">·</span>
                          <span>{setsCount} sets</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {Math.round(sessionVolume).toLocaleString()} {session.unit}
                          </span>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised text-zinc-500 hover:text-rose-400 flex items-center justify-center shrink-0"
                      aria-label="Delete session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 border-t border-hairline space-y-3">
                      {session.exercises.map((ex) => (
                        <div key={ex.id} className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-200">
                            {ex.supersetGroup && (
                              <span className="text-accent font-mono-tabular mr-1">
                                [SS {ex.supersetGroup}]
                              </span>
                            )}
                            {ex.exerciseName}{' '}
                            <span className="font-normal text-zinc-500">
                              · {ex.muscleGroup}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {ex.sets
                              .filter((st) => st.completed)
                              .map((st) => (
                                <div
                                  key={st.id}
                                  className="rounded-lg bg-canvas border border-hairline px-2.5 py-1 text-xs font-mono-tabular text-zinc-300"
                                >
                                  {st.isWarmup ? 'W ' : ''}
                                  {formatWeight(st.weight)} {session.unit} × {st.reps}{' '}
                                  {!st.isWarmup && settings.showRpe && (
                                    <span className="text-zinc-500">@RPE {st.rpe}</span>
                                  )}
                                  {st.note && (
                                    <span className="text-accent ml-1.5 font-sans">
                                      ({st.note})
                                    </span>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
