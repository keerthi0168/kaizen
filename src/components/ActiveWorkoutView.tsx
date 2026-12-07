import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  Disc,
  Dumbbell,
  Flame,
  Link2,
  MessageSquare,
  Minus,
  Plus,
  Search,
  Timer,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ActiveWorkout,
  AppSettings,
  ExerciseDefinition,
  LoggedExercise,
  LoggedSet,
  MuscleGroup,
  SplitType,
  WeightUnit,
  WorkoutTemplate,
} from '../types/workout';
import {
  StreakStats,
  calculateE1RM,
  formatWeight,
  generateWarmupSets,
  getGoalTargetConfig,
} from '../utils/calculations';
import { PWAInstallButton } from './PWAInstallButton';

interface ActiveWorkoutViewProps {
  activeWorkout: ActiveWorkout | null;
  templates: WorkoutTemplate[];
  exercises: ExerciseDefinition[];
  unit: WeightUnit;
  settings: AppSettings;
  streak: StreakStats;
  onStartFromTemplate: (template: WorkoutTemplate) => void;
  onStartEmptyWorkout: () => void;
  onUpdateWorkout: (updated: ActiveWorkout) => void;
  onFinishWorkout: () => void;
  onDiscardWorkout: () => void;
  onOpenQuickPlates: (weight: number) => void;
  onTriggerRestTimer: (seconds: number, exerciseName: string) => void;
  onSetLogged: (exercise: LoggedExercise, set: LoggedSet, supersetHint?: string) => void;
  onToggleUnit: (unit: WeightUnit) => void;
  onCreateCustomExercise: (ex: ExerciseDefinition) => void;
}

const RPE_OPTIONS = [6, 7, 7.5, 8, 8.5, 9, 9.5, 10];
const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Quads',
  'Hamstrings',
  'Shoulders',
  'Arms',
  'Core',
];
const REST_OVERRIDE_OPTIONS = [45, 60, 90, 120, 150, 180, 240];
const SUPERSET_GROUPS = ['A', 'B', 'C'];

export function ActiveWorkoutView({
  activeWorkout,
  templates,
  exercises,
  unit,
  settings,
  streak,
  onStartFromTemplate,
  onStartEmptyWorkout,
  onUpdateWorkout,
  onFinishWorkout,
  onDiscardWorkout,
  onOpenQuickPlates,
  onTriggerRestTimer,
  onSetLogged,
  onToggleUnit,
  onCreateCustomExercise,
}: ActiveWorkoutViewProps) {
  const [splitFilter, setSplitFilter] = useState<'All' | SplitType>('All');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [rpePickerTarget, setRpePickerTarget] = useState<{
    exId: string;
    setId: string;
  } | null>(null);
  const [openNoteSetId, setOpenNoteSetId] = useState<string | null>(null);
  const [openRestOverrideExId, setOpenRestOverrideExId] = useState<string | null>(null);
  const [openSupersetExId, setOpenSupersetExId] = useState<string | null>(null);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [swapTargetEx, setSwapTargetEx] = useState<LoggedExercise | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState<MuscleGroup>('Chest');
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!activeWorkout) {
      setElapsedSeconds(0);
      return;
    }
    const startMs = new Date(activeWorkout.startedAt).getTime();
    const update = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [activeWorkout?.id, activeWorkout?.startedAt]);

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // --- NO ACTIVE WORKOUT: LAUNCHPAD ---
  if (!activeWorkout) {
    const filteredTemplates =
      splitFilter === 'All'
        ? templates
        : templates.filter((t) => t.splitType === splitFilter);

    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const todayIdx = 6;
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
      return {
        label: dayLabels[idx],
        active: streak.last7DaysActive[i] ?? false,
        isToday: i === todayIdx,
      };
    });

    const goalConfig = getGoalTargetConfig(settings.goalMode);
    const ringRadius = 34;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringPct = Math.min(1, streak.currentWeekSessions / Math.max(1, streak.weeklyGoal));
    const ringDashOffset = ringCircumference * (1 - ringPct);

    return (
      <div className="space-y-6">
        {/* Hero / Quick Action + Gradient Streak Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 relative overflow-hidden rounded-2xl border border-hairline bg-surface p-5 sm:p-6 flex flex-col justify-between">
            {/* Requested faint 改善 kanji watermark */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-2 -bottom-4 font-display text-[128px] sm:text-[156px] font-bold leading-none text-zinc-100 opacity-[0.045]"
            >
              改善
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-accent">
                  {goalConfig.label} Mode · {goalConfig.repRangeLabel}
                </span>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-canvas border border-hairline">
                  <button
                    type="button"
                    onClick={() => onToggleUnit('kg')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap ${
                      unit === 'kg'
                        ? 'bg-surface-raised text-zinc-50'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    KG
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleUnit('lb')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-mono-tabular font-semibold transition-colors whitespace-nowrap ${
                      unit === 'lb'
                        ? 'bg-surface-raised text-zinc-50'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    LB
                  </button>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50 mt-2 text-balance">
                Start Today&apos;s Session
              </h1>
              <p className="text-sm text-zinc-400 mt-1.5 max-w-xl leading-relaxed">
                Pick a template below with progressive overload weights, or launch an empty custom session.
              </p>
            </div>

            <div className="relative z-10 mt-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onStartEmptyWorkout}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-[0.99] text-on-accent font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Start Empty Workout
              </button>
              {templates[0] && (
                <button
                  type="button"
                  onClick={() => onStartFromTemplate(templates[0])}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-surface-raised hover:bg-hairline active:scale-[0.99] text-zinc-100 font-medium text-sm flex items-center justify-center gap-2 transition-transform whitespace-nowrap"
                >
                  <Dumbbell className="w-4 h-4 text-accent" />
                  Quick Start: {templates[0].name.split('—')[0].trim()}
                </button>
              )}
              <PWAInstallButton />
            </div>
          </div>

          {/* Gradient Streak Card with Weekly Ring */}
          <div className="lg:col-span-5 rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/15 via-surface to-accent-to/10 p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <Flame className="w-4 h-4 text-accent" />
                  <span>Weekly Consistency Streak</span>
                </div>
                <div className="font-display text-4xl font-bold text-zinc-50 mt-1 font-mono-tabular">
                  {streak.weeklyStreak}{' '}
                  <span className="text-xl font-sans font-semibold text-zinc-300">
                    {streak.weeklyStreak === 1 ? 'Week' : 'Weeks'}
                  </span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  Target: {streak.weeklyGoal} workouts / week
                </div>
              </div>

              {/* Weekly Goal Progress Ring */}
              <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <defs>
                    <linearGradient id="streakRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgb(var(--accent))" />
                      <stop offset="100%" stopColor="rgb(var(--accent-to))" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#streakRingGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-tabular text-base font-bold text-zinc-50 leading-none">
                    {streak.currentWeekSessions}/{streak.weeklyGoal}
                  </span>
                  <span className="text-[9px] text-zinc-400 mt-0.5">wk</span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-zinc-300 mb-2">
                <span>Last 7 Days</span>
                <span>
                  {streak.daysSinceLastWorkout === null
                    ? 'No workouts yet'
                    : streak.daysSinceLastWorkout === 0
                    ? 'Trained today'
                    : `${streak.daysSinceLastWorkout}d since last session`}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {weekDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={`h-11 rounded-xl flex flex-col items-center justify-center text-xs font-mono-tabular border ${
                      day.active
                        ? 'bg-gradient-to-b from-accent/25 to-accent-to/15 border-accent/60 text-accent font-bold'
                        : day.isToday
                        ? 'bg-canvas/80 border-zinc-600 text-zinc-200'
                        : 'bg-canvas/40 border-hairline text-zinc-500'
                    }`}
                  >
                    <span>{day.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Templates Launcher */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-bold text-zinc-100">
              Workout Templates
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-hairline overflow-x-auto">
              {(
                ['All', 'Push/Pull/Legs', 'Upper/Lower', 'Full Body', 'Custom'] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSplitFilter(tab)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    splitFilter === tab
                      ? 'bg-surface-raised text-zinc-50'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-surface/50 p-8 text-center">
              <p className="text-sm text-zinc-400">
                No templates in this category yet. Create one in the Templates tab or start an empty workout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((tpl) => {
                const totalSets = tpl.exercises.reduce((acc, e) => acc + e.targetSets, 0);
                return (
                  <div
                    key={tpl.id}
                    className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col justify-between hover:border-zinc-600 transition-colors"
                  >
                    <div>
                      <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <span>{tpl.splitType}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tpl.exercises.length} exercises</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{totalSets} sets</span>
                      </div>

                      <h3 className="text-lg font-semibold text-zinc-50 mt-1.5">
                        {tpl.name}
                      </h3>

                      <ul className="mt-3 space-y-1.5">
                        {tpl.exercises.slice(0, 4).map((tex) => {
                          const def = exercises.find((e) => e.id === tex.exerciseId);
                          return (
                            <li
                              key={tex.exerciseId}
                              className="flex items-center justify-between gap-2 text-xs text-zinc-300"
                            >
                              <span className="truncate">
                                {tex.supersetGroup ? `[SS ${tex.supersetGroup}] ` : ''}
                                {def?.name ?? tex.exerciseId}
                              </span>
                              <span className="font-mono-tabular text-zinc-400 shrink-0">
                                {tex.targetSets}×{tex.targetReps} · {formatWeight(tex.workingWeight)}{' '}
                                {unit}
                              </span>
                            </li>
                          );
                        })}
                        {tpl.exercises.length > 4 && (
                          <li className="text-xs text-zinc-500">
                            +{tpl.exercises.length - 4} more exercises
                          </li>
                        )}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartFromTemplate(tpl)}
                      className="mt-5 w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-surface-raised hover:bg-gradient-to-r hover:from-accent hover:to-accent-to hover:text-on-accent active:scale-[0.99] text-zinc-100 font-semibold text-sm flex items-center justify-between transition-all whitespace-nowrap"
                    >
                      <span>Start Workout</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // --- ACTIVE WORKOUT LOGGER ---
  const stepWeight = unit === 'kg' ? settings.weightIncrementKg : settings.weightIncrementLb;
  const totalCompletedSets = activeWorkout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed && !s.isWarmup).length,
    0
  );
  const totalPlannedSets = activeWorkout.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => !s.isWarmup).length,
    0
  );

  const renumberSets = (sets: LoggedSet[]): LoggedSet[] => {
    let workingNum = 0;
    let warmupNum = 0;
    return sets.map((s) => {
      if (s.isWarmup) {
        warmupNum += 1;
        return { ...s, setNumber: warmupNum };
      }
      workingNum += 1;
      return { ...s, setNumber: workingNum };
    });
  };

  const updateSet = (
    exId: string,
    setId: string,
    patch: Partial<LoggedSet>,
    autoStartRestOnComplete = false
  ) => {
    let triggeredRest: { seconds: number; name: string } | null = null;
    let completedInfo: { ex: LoggedExercise; set: LoggedSet; supersetHint?: string } | null =
      null;

    const exIndex = activeWorkout.exercises.findIndex((e) => e.id === exId);

    const nextExercises = activeWorkout.exercises.map((ex, idx) => {
      if (ex.id !== exId) return ex;
      const nextSets = ex.sets.map((s) => {
        if (s.id !== setId) return s;
        const updated = { ...s, ...patch };
        if (autoStartRestOnComplete && !s.completed && updated.completed) {
          updated.completedAt = new Date().toISOString();
          const nextEx = activeWorkout.exercises[idx + 1];
          const isSupersetPartnerNext =
            Boolean(ex.supersetGroup) &&
            Boolean(nextEx) &&
            nextEx.supersetGroup === ex.supersetGroup;

          if (isSupersetPartnerNext && !updated.isWarmup) {
            completedInfo = {
              ex: { ...ex, sets: ex.sets },
              set: updated,
              supersetHint: `Superset ${ex.supersetGroup} · Next: ${nextEx.exerciseName}`,
            };
          } else {
            triggeredRest = { seconds: ex.restSeconds, name: ex.exerciseName };
            completedInfo = { ex: { ...ex, sets: ex.sets }, set: updated };
          }
        }
        return updated;
      });
      return { ...ex, sets: nextSets };
    });

    onUpdateWorkout({ ...activeWorkout, exercises: nextExercises });

    if (exIndex >= 0 && completedInfo) {
      const info = completedInfo as {
        ex: LoggedExercise;
        set: LoggedSet;
        supersetHint?: string;
      };
      onSetLogged(info.ex, info.set, info.supersetHint);
    }

    if (triggeredRest) {
      const { seconds, name } = triggeredRest as { seconds: number; name: string };
      onTriggerRestTimer(seconds, name);
    }
  };

  const addSetToExercise = (exId: string) => {
    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      const workingSets = ex.sets.filter((s) => !s.isWarmup);
      const lastSet = workingSets[workingSets.length - 1];
      const newSet: LoggedSet = {
        id: `set_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        setNumber: workingSets.length + 1,
        weight: lastSet ? lastSet.weight : ex.prescribedWeight,
        reps: lastSet ? lastSet.reps : ex.targetReps,
        rpe: lastSet ? lastSet.rpe : 8,
        completed: false,
      };
      return { ...ex, sets: renumberSets([...ex.sets, newSet]) };
    });
    onUpdateWorkout({ ...activeWorkout, exercises: nextExercises });
  };

  const addWarmupSetsToExercise = (exId: string) => {
    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      const hasWarmups = ex.sets.some((s) => s.isWarmup);
      if (hasWarmups) {
        return {
          ...ex,
          sets: renumberSets(ex.sets.filter((s) => !s.isWarmup)),
        };
      }
      const workingBase =
        ex.sets.find((s) => !s.isWarmup)?.weight ?? ex.prescribedWeight;
      const warmups = generateWarmupSets(workingBase, unit);
      return {
        ...ex,
        sets: renumberSets([...warmups, ...ex.sets]),
      };
    });
    onUpdateWorkout({ ...activeWorkout, exercises: nextExercises });
  };

  const removeSetFromExercise = (exId: string, setId: string) => {
    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exId) return ex;
      if (ex.sets.length <= 1) return ex;
      return {
        ...ex,
        sets: renumberSets(ex.sets.filter((s) => s.id !== setId)),
      };
    });
    onUpdateWorkout({ ...activeWorkout, exercises: nextExercises });
  };

  const updateExerciseMeta = (exId: string, patch: Partial<LoggedExercise>) => {
    onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.id === exId ? { ...ex, ...patch } : ex
      ),
    });
  };

  const removeExercise = (exId: string) => {
    onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter((e) => e.id !== exId),
    });
  };

  const addExerciseToWorkout = (def: ExerciseDefinition) => {
    const goal = getGoalTargetConfig(settings.goalMode);
    const defaultW = unit === 'kg' ? 40 : 95;
    const newLoggedEx: LoggedExercise = {
      id: `ex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: def.id,
      exerciseName: def.name,
      muscleGroup: def.muscleGroup,
      targetSets: 3,
      targetReps: goal.defaultReps,
      restSeconds: settings.defaultRestSeconds,
      prescribedWeight: defaultW,
      sets: [1, 2, 3].map((n) => ({
        id: `set_${n}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        setNumber: n,
        weight: defaultW,
        reps: goal.defaultReps,
        rpe: 8,
        completed: false,
      })),
    };
    onUpdateWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, newLoggedEx],
    });
    setShowAddExerciseModal(false);
    setExerciseSearch('');
  };

  const handleSwapExercise = (def: ExerciseDefinition) => {
    if (!swapTargetEx) return;
    onUpdateWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.map((ex) =>
        ex.id === swapTargetEx.id
          ? {
              ...ex,
              exerciseId: def.id,
              exerciseName: def.name,
              muscleGroup: def.muscleGroup,
            }
          : ex
      ),
    });
    setSwapTargetEx(null);
    setExerciseSearch('');
  };

  const handleQuickCreateExercise = () => {
    const trimmed = newExName.trim();
    if (!trimmed) return;
    const customDef: ExerciseDefinition = {
      id: `custom_${Date.now()}`,
      name: trimmed,
      muscleGroup: newExMuscle,
      equipment: 'Barbell',
      defaultIncrementKg: settings.weightIncrementKg,
      defaultIncrementLb: settings.weightIncrementLb,
    };
    onCreateCustomExercise(customDef);
    if (swapTargetEx) {
      handleSwapExercise(customDef);
    } else {
      addExerciseToWorkout(customDef);
    }
    setNewExName('');
  };

  const isPickerModalOpen = showAddExerciseModal || swapTargetEx !== null;
  const filteredExerciseLibrary = exercises
    .filter(
      (e) =>
        e.name.toLowerCase().includes(exerciseSearch.toLowerCase()) ||
        e.muscleGroup.toLowerCase().includes(exerciseSearch.toLowerCase())
    )
    .sort((a, b) => {
      if (!swapTargetEx) return 0;
      const aMatch = a.muscleGroup === swapTargetEx.muscleGroup ? 0 : 1;
      const bMatch = b.muscleGroup === swapTargetEx.muscleGroup ? 0 : 1;
      return aMatch - bMatch;
    });

  return (
    <div className="space-y-5 pb-28">
      {/* Active Workout Header Card */}
      <div className="rounded-2xl border border-hairline bg-surface p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="text-accent font-medium">Active Session</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular flex items-center gap-1">
                <Timer className="w-3.5 h-3.5" />
                {formatElapsed(elapsedSeconds)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {totalCompletedSets}/{totalPlannedSets} working sets
              </span>
            </div>
            <input
              type="text"
              value={activeWorkout.templateName}
              onChange={(e) =>
                onUpdateWorkout({ ...activeWorkout, templateName: e.target.value })
              }
              aria-label="Workout Name"
              className="mt-1 w-full bg-transparent font-display text-2xl sm:text-3xl font-bold text-zinc-50 focus:outline-none focus:ring-2 focus:ring-accent/50 rounded-lg px-1 -mx-1"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmDiscard ? (
              <button
                type="button"
                onClick={() => setConfirmDiscard(true)}
                className="min-h-[44px] px-3.5 rounded-xl border border-hairline bg-canvas hover:bg-surface-raised text-xs font-medium text-zinc-300 whitespace-nowrap"
              >
                Discard
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onDiscardWorkout}
                  className="min-h-[44px] px-3.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300 whitespace-nowrap"
                >
                  Confirm Discard
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="min-h-[44px] px-2.5 rounded-xl bg-surface-raised text-xs text-zinc-300"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onFinishWorkout}
              className="min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-[0.98] text-on-accent font-semibold text-sm flex items-center gap-2 transition-all whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              Finish Workout
            </button>
          </div>
        </div>
      </div>

      {/* Exercise Cards */}
      {activeWorkout.exercises.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline bg-surface/40 p-8 text-center">
          <p className="text-sm text-zinc-400 mb-4">
            No exercises in this session yet. Add your first lift below.
          </p>
          <button
            type="button"
            onClick={() => setShowAddExerciseModal(true)}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent-to text-on-accent font-semibold text-sm inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Exercise
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeWorkout.exercises.map((ex) => {
            const bestSetE1RM = ex.sets.reduce((best, s) => {
              if (!s.completed || s.isWarmup) return best;
              return Math.max(best, calculateE1RM(s.weight, s.reps));
            }, 0);
            const hasWarmups = ex.sets.some((s) => s.isWarmup);
            const isRestOverrideOpen = openRestOverrideExId === ex.id;
            const isSupersetOpen = openSupersetExId === ex.id;

            return (
              <section
                key={ex.id}
                className={`rounded-2xl border overflow-hidden transition-colors ${
                  ex.supersetGroup
                    ? 'border-accent/45 bg-surface'
                    : 'border-hairline bg-surface'
                }`}
              >
                {/* Exercise Header */}
                <div className="px-4 py-3.5 border-b border-hairline/80 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {ex.supersetGroup && (
                          <span className="text-xs font-mono-tabular font-bold text-accent">
                            Superset {ex.supersetGroup}
                          </span>
                        )}
                        <h3 className="text-base sm:text-lg font-semibold text-zinc-50 truncate">
                          {ex.exerciseName}
                        </h3>
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{ex.muscleGroup}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          Target {ex.targetSets}×{ex.targetReps} @{' '}
                          {formatWeight(ex.prescribedWeight)} {unit}
                        </span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenRestOverrideExId(isRestOverrideOpen ? null : ex.id)
                          }
                          className="font-mono-tabular text-accent hover:underline"
                        >
                          {ex.restSeconds}s rest
                        </button>
                        {bestSetE1RM > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular text-accent">
                              Best E1RM {formatWeight(bestSetE1RM)} {unit}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenQuickPlates(
                            ex.sets.find((s) => !s.isWarmup)?.weight || ex.prescribedWeight
                          )
                        }
                        className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-surface-raised hover:bg-hairline text-zinc-200 flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap"
                        title="Open Plate Calculator"
                      >
                        <Disc className="w-4 h-4 text-accent" />
                        <span className="hidden sm:inline">Plates</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExercise(ex.id)}
                        className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised text-zinc-500 hover:text-rose-400 flex items-center justify-center"
                        aria-label={`Remove ${ex.exerciseName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Exercise Tool Row: Warm-up, Superset, Swap, Rest Override */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => addWarmupSetsToExercise(ex.id)}
                      className={`min-h-[38px] px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        hasWarmups
                          ? 'border-accent/50 bg-accent/15 text-accent'
                          : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {hasWarmups ? 'Remove Warm-ups' : 'Warm-up Sets'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSupersetExId(isSupersetOpen ? null : ex.id)
                      }
                      className={`min-h-[38px] px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        ex.supersetGroup
                          ? 'border-accent/50 bg-accent/15 text-accent'
                          : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      {ex.supersetGroup ? `Superset ${ex.supersetGroup}` : 'Superset'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSwapTargetEx(ex);
                        setExerciseSearch('');
                      }}
                      className="min-h-[38px] px-3 rounded-lg border border-hairline bg-canvas hover:border-zinc-600 text-xs font-medium text-zinc-300 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      Swap
                    </button>
                  </div>

                  {/* Per-Exercise Rest Timer Override Panel */}
                  {isRestOverrideOpen && (
                    <div className="pt-2 border-t border-hairline/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-zinc-400 mr-1">Rest Override:</span>
                      {REST_OVERRIDE_OPTIONS.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => {
                            updateExerciseMeta(ex.id, { restSeconds: sec });
                            setOpenRestOverrideExId(null);
                          }}
                          className={`min-h-[38px] px-2.5 rounded-lg border font-mono-tabular text-xs font-semibold ${
                            ex.restSeconds === sec
                              ? 'border-accent bg-accent/15 text-accent'
                              : 'border-hairline bg-canvas text-zinc-300'
                          }`}
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Superset Group Selector */}
                  {isSupersetOpen && (
                    <div className="pt-2 border-t border-hairline/70 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-zinc-400 mr-1">Superset Group:</span>
                      <button
                        type="button"
                        onClick={() => {
                          updateExerciseMeta(ex.id, { supersetGroup: undefined });
                          setOpenSupersetExId(null);
                        }}
                        className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold ${
                          !ex.supersetGroup
                            ? 'border-accent bg-accent/15 text-accent'
                            : 'border-hairline bg-canvas text-zinc-300'
                        }`}
                      >
                        None
                      </button>
                      {SUPERSET_GROUPS.map((grp) => (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => {
                            updateExerciseMeta(ex.id, { supersetGroup: grp });
                            setOpenSupersetExId(null);
                          }}
                          className={`min-h-[38px] px-3 rounded-lg border font-mono-tabular text-xs font-semibold ${
                            ex.supersetGroup === grp
                              ? 'border-accent bg-accent/15 text-accent'
                              : 'border-hairline bg-canvas text-zinc-300'
                          }`}
                        >
                          Group {grp}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sets List */}
                <div className="divide-y divide-hairline/60">
                  {ex.sets.map((set) => {
                    const hitTarget =
                      set.completed && !set.isWarmup && set.reps >= ex.targetReps;
                    const isPickerOpen =
                      rpePickerTarget?.exId === ex.id && rpePickerTarget?.setId === set.id;
                    const isNoteOpen = openNoteSetId === set.id;

                    return (
                      <div
                        key={set.id}
                        className={`px-3 sm:px-4 py-3 transition-colors ${
                          set.completed
                            ? set.isWarmup
                              ? 'bg-surface-raised/60'
                              : 'bg-accent/10'
                            : ''
                        }`}
                      >
                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                          {/* Set Index + Weight Stepper */}
                          <div className="flex items-center gap-2 flex-1 min-w-[184px]">
                            <button
                              type="button"
                              onClick={() => removeSetFromExercise(ex.id, set.id)}
                              title="Tap to remove set"
                              className={`min-h-[44px] min-w-[36px] rounded-lg border font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                                set.isWarmup
                                  ? 'bg-surface-raised border-zinc-700 text-zinc-300'
                                  : 'bg-canvas border-hairline text-zinc-400'
                              }`}
                            >
                              {set.isWarmup ? `W${set.setNumber}` : set.setNumber}
                            </button>

                            <div className="flex items-center rounded-xl bg-canvas border border-hairline p-0.5 flex-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateSet(ex.id, set.id, {
                                    weight: Math.max(0, set.weight - stepWeight),
                                  })
                                }
                                className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-surface-raised active:bg-hairline text-zinc-300"
                                aria-label="Decrease weight"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <div className="flex-1 text-center px-1">
                                <input
                                  type="number"
                                  step="0.5"
                                  value={set.weight}
                                  onChange={(e) =>
                                    updateSet(ex.id, set.id, {
                                      weight: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  aria-label={`Set ${set.setNumber} weight`}
                                  className="w-full bg-transparent text-center font-mono-tabular text-base font-bold text-zinc-50 focus:outline-none"
                                />
                                <div className="text-[10px] text-zinc-500 -mt-1">{unit}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSet(ex.id, set.id, {
                                    weight: set.weight + stepWeight,
                                  })
                                }
                                className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-surface-raised active:bg-hairline text-zinc-300"
                                aria-label="Increase weight"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Reps Stepper */}
                          <div className="flex items-center rounded-xl bg-canvas border border-hairline p-0.5 w-[132px] shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                updateSet(ex.id, set.id, {
                                  reps: Math.max(0, set.reps - 1),
                                })
                              }
                              className="min-h-[44px] min-w-[38px] flex items-center justify-center rounded-lg hover:bg-surface-raised active:bg-hairline text-zinc-300"
                              aria-label="Decrease reps"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <div className="flex-1 text-center">
                              <input
                                type="number"
                                value={set.reps}
                                onChange={(e) =>
                                  updateSet(ex.id, set.id, {
                                    reps: Math.max(0, parseInt(e.target.value, 10) || 0),
                                  })
                                }
                                aria-label={`Set ${set.setNumber} reps`}
                                className="w-full bg-transparent text-center font-mono-tabular text-base font-bold text-zinc-50 focus:outline-none"
                              />
                              <div className="text-[10px] text-zinc-500 -mt-1">reps</div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateSet(ex.id, set.id, {
                                  reps: set.reps + 1,
                                })
                              }
                              className="min-h-[44px] min-w-[38px] flex items-center justify-center rounded-lg hover:bg-surface-raised active:bg-hairline text-zinc-300"
                              aria-label="Increase reps"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Note + Optional RPE + Complete Checkmark */}
                          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenNoteSetId(isNoteOpen ? null : set.id)
                              }
                              aria-label="Toggle set note"
                              className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors ${
                                set.note || isNoteOpen
                                  ? 'border-accent/60 bg-accent/15 text-accent'
                                  : 'border-hairline bg-canvas text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>

                            {settings.showRpe && !set.isWarmup && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRpePickerTarget(
                                    isPickerOpen ? null : { exId: ex.id, setId: set.id }
                                  )
                                }
                                className={`min-h-[44px] min-w-[56px] px-2 rounded-xl border text-center transition-colors ${
                                  isPickerOpen
                                    ? 'bg-accent/15 border-accent text-accent'
                                    : 'bg-canvas border-hairline text-zinc-200 hover:border-zinc-600'
                                }`}
                                aria-label={`Set ${set.setNumber} RPE ${set.rpe}`}
                              >
                                <div className="font-mono-tabular text-sm font-bold leading-tight">
                                  {set.rpe}
                                </div>
                                <div className="text-[10px] text-zinc-500 leading-tight">
                                  RPE
                                </div>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                updateSet(
                                  ex.id,
                                  set.id,
                                  { completed: !set.completed },
                                  true
                                )
                              }
                              aria-label={
                                set.completed
                                  ? 'Mark set incomplete'
                                  : 'Complete set and start rest timer'
                              }
                              className={`min-h-[48px] min-w-[52px] rounded-xl flex items-center justify-center transition-all active:scale-95 ${
                                set.completed
                                  ? hitTarget
                                    ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent font-bold'
                                    : 'bg-surface-raised border border-accent text-accent font-bold'
                                  : 'bg-surface-raised hover:bg-hairline text-zinc-300 border border-hairline'
                              }`}
                            >
                              <Check className="w-5 h-5 stroke-[2.5]" />
                            </button>
                          </div>
                        </div>

                        {/* Inline Per-Set Note Input */}
                        {(isNoteOpen || set.note) && (
                          <div className="mt-2">
                            <input
                              type="text"
                              placeholder="Set note (e.g., paused reps, beltless, grip felt solid)..."
                              value={set.note ?? ''}
                              onChange={(e) =>
                                updateSet(ex.id, set.id, { note: e.target.value })
                              }
                              className="w-full min-h-[38px] px-3 rounded-lg bg-canvas border border-hairline text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
                            />
                          </div>
                        )}

                        {/* Inline Quick RPE Tap Strip */}
                        {settings.showRpe && isPickerOpen && (
                          <div className="mt-2.5 pt-2.5 border-t border-hairline/70">
                            <div className="text-xs text-zinc-400 mb-1.5">
                              Select RPE (Effort): 10 = Max Effort
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                              {RPE_OPTIONS.map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => {
                                    updateSet(ex.id, set.id, { rpe: val });
                                    setRpePickerTarget(null);
                                  }}
                                  className={`min-h-[44px] rounded-xl font-mono-tabular text-sm font-semibold border transition-colors ${
                                    set.rpe === val
                                      ? 'bg-gradient-to-r from-accent to-accent-to border-transparent text-on-accent'
                                      : 'bg-canvas border-hairline text-zinc-200 hover:border-zinc-600'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Set Footer */}
                <div className="p-3 border-t border-hairline/80 bg-canvas/30">
                  <button
                    type="button"
                    onClick={() => addSetToExercise(ex.id)}
                    className="w-full min-h-[44px] rounded-xl bg-surface-raised hover:bg-hairline text-xs font-semibold text-zinc-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Working Set
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Add Exercise Button */}
      <button
        type="button"
        onClick={() => setShowAddExerciseModal(true)}
        className="w-full min-h-[52px] rounded-2xl border border-dashed border-hairline hover:border-accent/60 bg-surface/40 hover:bg-surface text-sm font-semibold text-zinc-200 flex items-center justify-center gap-2 transition-colors"
      >
        <Plus className="w-4 h-4 text-accent" />
        Add Exercise to Session
      </button>

      {/* Add / Swap Exercise Modal */}
      {isPickerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={swapTargetEx ? 'Swap Exercise' : 'Add Exercise'}
        >
          <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface overflow-hidden">
            <div className="p-4 border-b border-hairline flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-zinc-50">
                  {swapTargetEx
                    ? `Swap ${swapTargetEx.exerciseName}`
                    : 'Add Exercise'}
                </h3>
                {swapTargetEx && (
                  <p className="text-xs text-zinc-400">
                    Showing {swapTargetEx.muscleGroup} alternatives first
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddExerciseModal(false);
                  setSwapTargetEx(null);
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-surface-raised text-zinc-400"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-hairline">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search exercise or muscle group..."
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-canvas border border-hairline text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-hairline/70">
              {filteredExerciseLibrary.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  onClick={() =>
                    swapTargetEx ? handleSwapExercise(def) : addExerciseToWorkout(def)
                  }
                  className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-raised/60 text-left transition-colors"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-100">{def.name}</div>
                    <div className="text-xs text-zinc-400">
                      {def.muscleGroup} · {def.equipment}
                      {swapTargetEx && def.muscleGroup === swapTargetEx.muscleGroup && (
                        <span className="text-accent"> · Same muscle group</span>
                      )}
                    </div>
                  </div>
                  {swapTargetEx ? (
                    <ArrowLeftRight className="w-4 h-4 text-accent shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-accent shrink-0" />
                  )}
                </button>
              ))}
            </div>

            <div className="p-4 border-t border-hairline bg-canvas/90 space-y-2.5 pb-safe">
              <div className="text-xs font-medium text-zinc-400">
                Or Create Custom Exercise
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Exercise name"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="flex-1 min-h-[44px] px-3 rounded-xl bg-surface border border-hairline text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
                />
                <select
                  value={newExMuscle}
                  onChange={(e) => setNewExMuscle(e.target.value as MuscleGroup)}
                  className="min-h-[44px] px-2.5 rounded-xl bg-surface border border-hairline text-xs text-zinc-200 focus:outline-none"
                >
                  {MUSCLE_GROUPS.map((mg) => (
                    <option key={mg} value={mg}>
                      {mg}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleQuickCreateExercise}
                  disabled={!newExName.trim()}
                  className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-accent to-accent-to disabled:opacity-40 text-on-accent text-xs font-semibold whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
