import {
  AppSettings,
  ClockFormat,
  ExerciseDefinition,
  GoalMode,
  LoggedExercise,
  LoggedSet,
  MuscleGroup,
  OverloadRecommendation,
  PersonalRecord,
  PlateauAlert,
  TemplateExercise,
  WeekStartDay,
  WeightUnit,
  WorkoutSession,
} from '../types/workout';

export const KG_TO_LB = 2.2046226218;

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  if (from === to) return value;
  if (from === 'kg' && to === 'lb') {
    return roundToStep(value * KG_TO_LB, 2.5);
  }
  return roundToStep(value / KG_TO_LB, 1.25);
}

export function roundToStep(value: number, step: number): number {
  if (step <= 0) return Math.round(value * 10) / 10;
  return Math.round(value / step) * step;
}

export function formatWeight(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '');
}

export function formatSessionClock(iso: string, clockFormat: ClockFormat): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: clockFormat === '12h',
  });
}

export function getGoalTargetConfig(goalMode: GoalMode): {
  label: string;
  repRangeLabel: string;
  defaultReps: number;
  defaultRest: number;
} {
  if (goalMode === 'strength') {
    return {
      label: 'Strength',
      repRangeLabel: '3–6 reps',
      defaultReps: 5,
      defaultRest: 180,
    };
  }
  if (goalMode === 'endurance') {
    return {
      label: 'Endurance',
      repRangeLabel: '15+ reps',
      defaultReps: 15,
      defaultRest: 60,
    };
  }
  return {
    label: 'Hypertrophy',
    repRangeLabel: '8–12 reps',
    defaultReps: 10,
    defaultRest: 90,
  };
}

/**
 * Epley Estimated 1RM Formula
 */
export function calculateE1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

/**
 * Generates 3 ramped warm-up sets (45% × 8, 65% × 5, 80% × 3) below working weight.
 */
export function generateWarmupSets(
  workingWeight: number,
  unit: WeightUnit
): LoggedSet[] {
  const step = unit === 'kg' ? 2.5 : 5;
  const bar = unit === 'kg' ? 20 : 45;
  const stages = [
    { pct: 0.45, reps: 8 },
    { pct: 0.65, reps: 5 },
    { pct: 0.8, reps: 3 },
  ];

  return stages.map((st, idx) => {
    const raw = workingWeight * st.pct;
    const weight =
      workingWeight <= bar
        ? Math.max(step, roundToStep(raw, step))
        : Math.max(bar, roundToStep(raw, step));
    return {
      id: `warmup_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
      setNumber: idx + 1,
      weight: Math.min(weight, workingWeight),
      reps: st.reps,
      rpe: 5,
      completed: false,
      isWarmup: true,
      note: `Warm-up ${Math.round(st.pct * 100)}%`,
    };
  });
}

/**
 * Progressive Overload Engine using user Settings (increment size, deload %, goal mode)
 * Excludes warm-up sets from working set target evaluation.
 */
export function evaluateProgressiveOverload(
  logged: LoggedExercise,
  templateEx: TemplateExercise | undefined,
  exerciseDef: ExerciseDefinition | undefined,
  unit: WeightUnit,
  settings: AppSettings
): OverloadRecommendation {
  const workingCompleted = logged.sets.filter(
    (s) => s.completed && !s.isWarmup && s.reps > 0
  );
  const targetSets = Math.max(1, logged.targetSets);
  const targetReps = Math.max(1, logged.targetReps);

  const setsHit = workingCompleted.filter((s) => s.reps >= targetReps).length;
  const allTargetRepsHit =
    workingCompleted.length >= targetSets &&
    workingCompleted.slice(0, targetSets).every((s) => s.reps >= targetReps);

  const baseWeight =
    workingCompleted.length > 0
      ? Math.max(...workingCompleted.map((s) => s.weight))
      : logged.prescribedWeight;

  const increment =
    unit === 'kg'
      ? settings.weightIncrementKg || (exerciseDef?.defaultIncrementKg ?? 2.5)
      : settings.weightIncrementLb || (exerciseDef?.defaultIncrementLb ?? 5);

  const deloadRatio = 1 - Math.max(5, Math.min(30, settings.deloadPercent)) / 100;
  const prevFailures = templateEx?.consecutiveFailures ?? 0;

  if (allTargetRepsHit) {
    const step = unit === 'kg' ? 1.25 : 2.5;
    const nextWeight = roundToStep(baseWeight + increment, step);
    return {
      exerciseId: logged.exerciseId,
      exerciseName: logged.exerciseName,
      previousWeight: baseWeight,
      recommendedWeight: nextWeight,
      unit,
      action: 'increase',
      reason: `All ${targetSets} working sets hit (${setsHit}/${targetSets} sets ≥ ${targetReps} reps). Add ${formatWeight(increment)} ${unit}.`,
      setsHit,
      setsTarget: targetSets,
      consecutiveFailuresAfter: 0,
    };
  }

  const nextFailures = prevFailures + 1;
  if (nextFailures >= 2) {
    const rawDeload = baseWeight * deloadRatio;
    const step = unit === 'kg' ? 2.5 : 5;
    const deloadWeight = Math.max(step, roundToStep(rawDeload, step));
    return {
      exerciseId: logged.exerciseId,
      exerciseName: logged.exerciseName,
      previousWeight: baseWeight,
      recommendedWeight: deloadWeight,
      unit,
      action: 'deload',
      reason: `Two consecutive missed sessions (${setsHit}/${targetSets} sets hit ${targetReps} reps). Deload -${settings.deloadPercent}% to rebuild momentum.`,
      setsHit,
      setsTarget: targetSets,
      consecutiveFailuresAfter: 0,
    };
  }

  return {
    exerciseId: logged.exerciseId,
    exerciseName: logged.exerciseName,
    previousWeight: baseWeight,
    recommendedWeight: baseWeight,
    unit,
    action: 'hold',
    reason: `Target reps missed on 1st session (${setsHit}/${targetSets} sets ≥ ${targetReps} reps). Hold ${formatWeight(baseWeight)} ${unit} next session.`,
    setsHit,
    setsTarget: targetSets,
    consecutiveFailuresAfter: nextFailures,
  };
}

export function getStartOfWeekISO(date: Date, weekStartDay: WeekStartDay = 'mon'): string {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff =
    weekStartDay === 'sun'
      ? -day
      : day === 0
      ? -6
      : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

export interface StreakStats {
  weeklyStreak: number;
  currentWeekSessions: number;
  weeklyGoal: number;
  totalSessions: number;
  daysSinceLastWorkout: number | null;
  last7DaysActive: boolean[];
}

export function calculateStreak(
  sessions: WorkoutSession[],
  weeklyGoal = 3,
  weekStartDay: WeekStartDay = 'mon'
): StreakStats {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const last7DaysActive: boolean[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dayStart = new Date(todayStart);
    dayStart.setDate(todayStart.getDate() - offset);
    const dayStr = dayStart.toISOString().slice(0, 10);
    const hasSession = sessions.some(
      (s) => new Date(s.completedAt).toISOString().slice(0, 10) === dayStr
    );
    last7DaysActive.push(hasSession);
  }

  if (sessions.length === 0) {
    return {
      weeklyStreak: 0,
      currentWeekSessions: 0,
      weeklyGoal,
      totalSessions: 0,
      daysSinceLastWorkout: null,
      last7DaysActive,
    };
  }

  const weekCounts = new Map<string, number>();
  let latestTime = 0;

  for (const s of sessions) {
    const d = new Date(s.completedAt);
    if (d.getTime() > latestTime) latestTime = d.getTime();
    const wk = getStartOfWeekISO(d, weekStartDay);
    weekCounts.set(wk, (weekCounts.get(wk) ?? 0) + 1);
  }

  const currentWeekKey = getStartOfWeekISO(now, weekStartDay);
  const currentWeekSessions = weekCounts.get(currentWeekKey) ?? 0;

  let streak = currentWeekSessions >= weeklyGoal ? 1 : 0;
  const cursor = new Date(currentWeekKey + 'T00:00:00');

  for (let i = 0; i < 104; i++) {
    cursor.setDate(cursor.getDate() - 7);
    const wkKey = cursor.toISOString().slice(0, 10);
    const count = weekCounts.get(wkKey) ?? 0;
    if (count >= weeklyGoal) {
      streak += 1;
    } else {
      break;
    }
  }

  const diffDays = Math.floor(
    (todayStart.getTime() - new Date(latestTime).setHours(0, 0, 0, 0)) / 86400000
  );

  return {
    weeklyStreak: streak,
    currentWeekSessions,
    weeklyGoal,
    totalSessions: sessions.length,
    daysSinceLastWorkout: Math.max(0, diffDays),
    last7DaysActive,
  };
}

export function extractPersonalRecords(
  sessions: WorkoutSession[],
  targetUnit: WeightUnit
): PersonalRecord[] {
  const map = new Map<string, PersonalRecord>();

  for (const session of sessions) {
    for (const ex of session.exercises) {
      for (const set of ex.sets) {
        if (!set.completed || set.isWarmup || set.weight <= 0 || set.reps <= 0) continue;
        const normalizedWeight =
          session.unit === targetUnit
            ? set.weight
            : convertWeight(set.weight, session.unit, targetUnit);
        const e1rm = calculateE1RM(normalizedWeight, set.reps);

        const existing = map.get(ex.exerciseId);
        if (!existing) {
          map.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            muscleGroup: ex.muscleGroup,
            bestWeight: normalizedWeight,
            bestWeightReps: set.reps,
            bestE1RM: e1rm,
            bestE1RMWeight: normalizedWeight,
            bestE1RMReps: set.reps,
            unit: targetUnit,
            achievedAt: session.completedAt,
          });
        } else {
          if (
            normalizedWeight > existing.bestWeight ||
            (normalizedWeight === existing.bestWeight && set.reps > existing.bestWeightReps)
          ) {
            existing.bestWeight = normalizedWeight;
            existing.bestWeightReps = set.reps;
          }
          if (e1rm > existing.bestE1RM) {
            existing.bestE1RM = e1rm;
            existing.bestE1RMWeight = normalizedWeight;
            existing.bestE1RMReps = set.reps;
            existing.achievedAt = session.completedAt;
          }
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.bestE1RM - a.bestE1RM);
}

/**
 * Detect lifts with no E1RM progress for >= 21 days (3 weeks).
 */
export function detectPlateaus(
  sessions: WorkoutSession[],
  targetUnit: WeightUnit
): PlateauAlert[] {
  const now = Date.now();
  const THREE_WEEKS_MS = 21 * 86400000;

  interface Point {
    time: number;
    dateStr: string;
    e1rm: number;
  }

  const byExercise = new Map<
    string,
    { name: string; muscleGroup: MuscleGroup; points: Point[] }
  >();

  for (const session of sessions) {
    const time = new Date(session.completedAt).getTime();
    for (const ex of session.exercises) {
      let sessionBestE1RM = 0;
      for (const s of ex.sets) {
        if (!s.completed || s.isWarmup || s.weight <= 0 || s.reps <= 0) continue;
        const w =
          session.unit === targetUnit
            ? s.weight
            : convertWeight(s.weight, session.unit, targetUnit);
        const e1rm = calculateE1RM(w, s.reps);
        if (e1rm > sessionBestE1RM) sessionBestE1RM = e1rm;
      }
      if (sessionBestE1RM <= 0) continue;

      const entry = byExercise.get(ex.exerciseId) ?? {
        name: ex.exerciseName,
        muscleGroup: ex.muscleGroup,
        points: [],
      };
      entry.points.push({ time, dateStr: session.completedAt, e1rm: sessionBestE1RM });
      byExercise.set(ex.exerciseId, entry);
    }
  }

  const alerts: PlateauAlert[] = [];

  for (const [exerciseId, data] of byExercise.entries()) {
    if (data.points.length < 2) continue;
    data.points.sort((a, b) => a.time - b.time);

    const oldest = data.points[0];
    const latest = data.points[data.points.length - 1];

    if (now - latest.time > 35 * 86400000) continue;
    if (latest.time - oldest.time < THREE_WEEKS_MS) continue;

    let peak = data.points[0];
    for (const pt of data.points) {
      if (pt.e1rm > peak.e1rm) {
        peak = pt;
      }
    }

    const daysSincePeak = Math.floor((now - peak.time) / 86400000);
    const cutoff = now - THREE_WEEKS_MS;
    const preWindowPoints = data.points.filter((p) => p.time <= cutoff);
    const inWindowPoints = data.points.filter((p) => p.time > cutoff);

    if (preWindowPoints.length > 0 && inWindowPoints.length > 0) {
      const preBest = Math.max(...preWindowPoints.map((p) => p.e1rm));
      const inWindowBest = Math.max(...inWindowPoints.map((p) => p.e1rm));
      if (inWindowBest <= preBest && daysSincePeak >= 21) {
        alerts.push({
          exerciseId,
          exerciseName: data.name,
          muscleGroup: data.muscleGroup,
          daysSinceProgress: daysSincePeak,
          peakE1RM: peak.e1rm,
          recentBestE1RM: latest.e1rm,
          unit: targetUnit,
          lastTrainedAt: latest.dateStr,
          suggestion:
            'Run a deload week, switch rep target, or drop increment size in Settings.',
        });
      }
    }
  }

  return alerts.sort((a, b) => b.daysSinceProgress - a.daysSinceProgress);
}

export interface PlateItem {
  weight: number;
  count: number;
  color: string;
  heightPct: number;
}

export function calculatePlates(
  targetWeight: number,
  barWeight: number,
  unit: WeightUnit
): {
  perSide: PlateItem[];
  achievableWeight: number;
  remainder: number;
} {
  const specs: { weight: number; color: string; heightPct: number }[] =
    unit === 'kg'
      ? [
          { weight: 25, color: '#ef4444', heightPct: 100 },
          { weight: 20, color: '#3b82f6', heightPct: 96 },
          { weight: 15, color: '#eab308', heightPct: 88 },
          { weight: 10, color: '#22c55e', heightPct: 76 },
          { weight: 5, color: '#f4f4f5', heightPct: 64 },
          { weight: 2.5, color: '#a1a1aa', heightPct: 54 },
          { weight: 1.25, color: '#52525b', heightPct: 46 },
        ]
      : [
          { weight: 45, color: '#3b82f6', heightPct: 100 },
          { weight: 35, color: '#eab308', heightPct: 92 },
          { weight: 25, color: '#22c55e', heightPct: 82 },
          { weight: 10, color: '#f4f4f5', heightPct: 66 },
          { weight: 5, color: '#a1a1aa', heightPct: 54 },
          { weight: 2.5, color: '#52525b', heightPct: 46 },
        ];

  if (targetWeight <= barWeight) {
    return {
      perSide: [],
      achievableWeight: barWeight,
      remainder: 0,
    };
  }

  let remainingPerSide = (targetWeight - barWeight) / 2;
  const perSide: PlateItem[] = [];
  let loadedPerSide = 0;

  for (const spec of specs) {
    const count = Math.floor((remainingPerSide + 0.0001) / spec.weight);
    if (count > 0) {
      perSide.push({
        weight: spec.weight,
        count,
        color: spec.color,
        heightPct: spec.heightPct,
      });
      loadedPerSide += count * spec.weight;
      remainingPerSide -= count * spec.weight;
    }
  }

  const achievableWeight = Math.round((barWeight + loadedPerSide * 2) * 100) / 100;
  const remainder = Math.round((targetWeight - achievableWeight) * 100) / 100;

  return {
    perSide,
    achievableWeight,
    remainder,
  };
}

export function exportSessionsToCSV(sessions: WorkoutSession[]): void {
  const headers = [
    'Date',
    'Workout',
    'Duration_Min',
    'Exercise',
    'Muscle_Group',
    'Superset',
    'Set',
    'Type',
    'Weight',
    'Unit',
    'Reps',
    'RPE',
    'Est_1RM',
    'Volume',
    'Target_Reps',
    'Target_Met',
    'Note',
  ];

  const rows: string[] = [headers.join(',')];

  const escape = (val: string | number | boolean) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  for (const session of sessions) {
    const dateStr = new Date(session.completedAt).toISOString().slice(0, 10);
    const durationMin = Math.round(session.durationSeconds / 60);

    for (const ex of session.exercises) {
      for (const set of ex.sets) {
        if (!set.completed) continue;
        const e1rm = calculateE1RM(set.weight, set.reps);
        const volume = Math.round(set.weight * set.reps * 10) / 10;
        const targetMet = set.isWarmup ? 'Warmup' : set.reps >= ex.targetReps ? 'Yes' : 'No';

        rows.push(
          [
            escape(dateStr),
            escape(session.templateName),
            escape(durationMin),
            escape(ex.exerciseName),
            escape(ex.muscleGroup),
            escape(ex.supersetGroup ?? ''),
            escape(set.setNumber),
            escape(set.isWarmup ? 'Warmup' : 'Working'),
            escape(set.weight),
            escape(session.unit),
            escape(set.reps),
            escape(set.rpe),
            escape(e1rm),
            escape(volume),
            escape(ex.targetReps),
            escape(targetMet),
            escape(set.note ?? ''),
          ].join(',')
        );
      }
    }
  }

  const csvContent = rows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `kaizen-workouts-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
