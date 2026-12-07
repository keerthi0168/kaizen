import { useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Trophy, X } from 'lucide-react';
import { ActiveWorkoutView } from './components/ActiveWorkoutView';
import { BottomNav } from './components/BottomNav';
import { ConfettiBurst } from './components/ConfettiBurst';
import { HistoryView } from './components/HistoryView';
import { PlateCalculatorView } from './components/PlateCalculatorView';
import { RestTimerBar } from './components/RestTimerBar';
import { SessionSummaryModal } from './components/SessionSummaryModal';
import { SettingsView } from './components/SettingsView';
import { TemplatesView } from './components/TemplatesView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TopBar } from './components/TopBar';
import {
  BACKGROUND_OPTIONS,
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATES,
  EXERCISE_LIBRARY,
  buildInitialBodyMeasurements,
  buildInitialSessions,
} from './data/presets';
import {
  ActiveWorkout,
  AppSettings,
  AppTab,
  BodyMeasurementEntry,
  ExerciseDefinition,
  GoalMode,
  LoggedExercise,
  LoggedSet,
  OverloadRecommendation,
  WeightUnit,
  WorkoutSession,
  WorkoutTemplate,
} from './types/workout';
import { playRestCompleteFeedback } from './utils/audio';
import {
  calculateE1RM,
  calculateStreak,
  convertWeight,
  evaluateProgressiveOverload,
  exportSessionsToCSV,
  extractPersonalRecords,
  getGoalTargetConfig,
} from './utils/calculations';

const STORAGE_KEYS = {
  INITIALIZED: 'kaizen_v1_initialized',
  BW_INITIALIZED: 'kaizen_v2_bw_initialized',
  UNIT: 'kaizen_v1_unit',
  SETTINGS: 'kaizen_v2_settings',
  EXERCISES: 'kaizen_v1_exercises',
  TEMPLATES: 'kaizen_v1_templates',
  SESSIONS: 'kaizen_v1_sessions',
  BODY_MEASUREMENTS: 'kaizen_v2_body_measurements',
  ACTIVE_WORKOUT: 'kaizen_v1_active_workout',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('train');

  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {}),
  }));

  const [unit, setUnit] = useState<WeightUnit>(() =>
    readStorage<WeightUnit>(STORAGE_KEYS.UNIT, 'kg')
  );

  const [exercises, setExercises] = useState<ExerciseDefinition[]>(() =>
    readStorage<ExerciseDefinition[]>(STORAGE_KEYS.EXERCISES, EXERCISE_LIBRARY)
  );

  const [templates, setTemplates] = useState<WorkoutTemplate[]>(() =>
    readStorage<WorkoutTemplate[]>(STORAGE_KEYS.TEMPLATES, DEFAULT_TEMPLATES)
  );

  const [sessions, setSessions] = useState<WorkoutSession[]>(() => {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      const seed = buildInitialSessions();
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(seed));
      return seed;
    }
    return readStorage<WorkoutSession[]>(STORAGE_KEYS.SESSIONS, []);
  });

  const [bodyMeasurements, setBodyMeasurements] = useState<BodyMeasurementEntry[]>(() => {
    const bwInit = localStorage.getItem(STORAGE_KEYS.BW_INITIALIZED);
    if (!bwInit) {
      const seed = buildInitialBodyMeasurements();
      localStorage.setItem(STORAGE_KEYS.BW_INITIALIZED, '1');
      localStorage.setItem(STORAGE_KEYS.BODY_MEASUREMENTS, JSON.stringify(seed));
      return seed;
    }
    return readStorage<BodyMeasurementEntry[]>(STORAGE_KEYS.BODY_MEASUREMENTS, []);
  });

  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(() =>
    readStorage<ActiveWorkout | null>(STORAGE_KEYS.ACTIVE_WORKOUT, null)
  );

  const [restTimer, setRestTimer] = useState<{
    visible: boolean;
    remaining: number;
    total: number;
    running: boolean;
    exerciseName: string;
  }>({
    visible: false,
    remaining: 90,
    total: 90,
    running: false,
    exerciseName: '',
  });

  const [quickPlateWeight, setQuickPlateWeight] = useState<number | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);

  const [ganbareToast, setGanbareToast] = useState<{
    id: number;
    title: string;
    subtitle?: string;
    isPr: boolean;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [pendingSummary, setPendingSummary] = useState<{
    session: WorkoutSession;
    recommendations: OverloadRecommendation[];
    newPrExercises: string[];
  } | null>(null);

  // Sync theme & background CSS variables to <html>
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.bg = settings.background;
    const bgHex =
      BACKGROUND_OPTIONS.find((b) => b.id === settings.background)?.hex ?? '#09090b';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', bgHex);
    }
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.UNIT, JSON.stringify(unit));
  }, [unit]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(exercises));
  }, [exercises]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.BODY_MEASUREMENTS,
      JSON.stringify(bodyMeasurements)
    );
  }, [bodyMeasurements]);

  useEffect(() => {
    if (activeWorkout) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(activeWorkout));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
    }
  }, [activeWorkout]);

  // Rest Timer Tick
  useEffect(() => {
    if (!restTimer.visible || !restTimer.running) return;
    if (restTimer.remaining <= 0) return;

    const id = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.running || prev.remaining <= 0) return prev;
        const next = prev.remaining - 1;
        if (next === 0) {
          playRestCompleteFeedback(settings.chimeSound, settings.vibrateOnTimerEnd);
          return { ...prev, remaining: 0, running: false };
        }
        return { ...prev, remaining: next };
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [
    restTimer.visible,
    restTimer.running,
    restTimer.remaining,
    settings.chimeSound,
    settings.vibrateOnTimerEnd,
  ]);

  const streak = useMemo(
    () => calculateStreak(sessions, settings.weeklyTarget, settings.weekStartDay),
    [sessions, settings.weeklyTarget, settings.weekStartDay]
  );

  const showToast = (title: string, subtitle?: string, isPr = false) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setGanbareToast({ id: Date.now(), title, subtitle, isPr });
    toastTimerRef.current = window.setTimeout(() => {
      setGanbareToast(null);
    }, 2200);
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleUnit = (nextUnit: WeightUnit) => {
    if (nextUnit === unit) return;
    setTemplates((prev) =>
      prev.map((tpl) => ({
        ...tpl,
        exercises: tpl.exercises.map((tex) => ({
          ...tex,
          workingWeight: convertWeight(tex.workingWeight, unit, nextUnit),
        })),
      }))
    );
    setUnit(nextUnit);
  };

  const handleApplyGoalToTemplates = (goalMode: GoalMode) => {
    const cfg = getGoalTargetConfig(goalMode);
    setTemplates((prev) =>
      prev.map((tpl) => ({
        ...tpl,
        exercises: tpl.exercises.map((tex) => ({
          ...tex,
          targetReps: cfg.defaultReps,
          restSeconds: cfg.defaultRest,
        })),
      }))
    );
  };

  const handleStartFromTemplate = (tpl: WorkoutTemplate) => {
    const nowIso = new Date().toISOString();
    const workout: ActiveWorkout = {
      id: `wk_${Date.now()}`,
      templateId: tpl.id,
      templateName: tpl.name,
      startedAt: nowIso,
      unit,
      exercises: tpl.exercises.map((tex) => {
        const def = exercises.find((e) => e.id === tex.exerciseId);
        return {
          id: `lex_${tex.exerciseId}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          exerciseId: tex.exerciseId,
          exerciseName: def?.name ?? tex.exerciseId,
          muscleGroup: def?.muscleGroup ?? 'Chest',
          targetSets: tex.targetSets,
          targetReps: tex.targetReps,
          restSeconds: tex.restSeconds || settings.defaultRestSeconds,
          prescribedWeight: tex.workingWeight,
          supersetGroup: tex.supersetGroup,
          sets: Array.from({ length: tex.targetSets }, (_, i) => ({
            id: `set_${i}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            setNumber: i + 1,
            weight: tex.workingWeight,
            reps: tex.targetReps,
            rpe: 8,
            completed: false,
          })),
        };
      }),
    };
    setActiveWorkout(workout);
    setActiveTab('train');
  };

  const handleStartEmptyWorkout = () => {
    const workout: ActiveWorkout = {
      id: `wk_${Date.now()}`,
      templateName: 'Custom Session',
      startedAt: new Date().toISOString(),
      unit,
      exercises: [],
    };
    setActiveWorkout(workout);
    setActiveTab('train');
  };

  const handleTriggerRestTimer = (seconds: number, exerciseName: string) => {
    setRestTimer({
      visible: true,
      remaining: seconds,
      total: seconds,
      running: true,
      exerciseName,
    });
  };

  const handleSetLogged = (
    exercise: LoggedExercise,
    set: LoggedSet,
    supersetHint?: string
  ) => {
    if (set.isWarmup) {
      showToast('Warm-up logged!', `${exercise.exerciseName} · ${set.weight} ${unit}`);
      return;
    }

    const existingPRs = extractPersonalRecords(sessions, unit);
    const prevBest =
      existingPRs.find((p) => p.exerciseId === exercise.exerciseId)?.bestE1RM ?? 0;
    const setE1RM = calculateE1RM(set.weight, set.reps);

    if (prevBest > 0 && setE1RM > prevBest) {
      setConfettiKey((k) => k + 1);
      showToast(
        'Ganbare! New PR!',
        `${exercise.exerciseName} · Est. 1RM ${setE1RM} ${unit}`,
        true
      );
    } else {
      showToast(
        'Ganbare!',
        supersetHint ?? `${exercise.exerciseName} · ${set.weight} ${unit} × ${set.reps}`
      );
    }
  };

  const handleFinishWorkout = () => {
    if (!activeWorkout) return;
    const completedAt = new Date().toISOString();
    const durationSeconds = Math.max(
      60,
      Math.floor((Date.now() - new Date(activeWorkout.startedAt).getTime()) / 1000)
    );

    const session: WorkoutSession = {
      id: `sess_${Date.now()}`,
      templateId: activeWorkout.templateId,
      templateName: activeWorkout.templateName.trim() || 'Workout Session',
      startedAt: activeWorkout.startedAt,
      completedAt,
      durationSeconds,
      unit: activeWorkout.unit,
      exercises: activeWorkout.exercises,
    };

    const linkedTemplate = templates.find((t) => t.id === activeWorkout.templateId);
    const recommendations: OverloadRecommendation[] = activeWorkout.exercises.map((lex) => {
      const tex = linkedTemplate?.exercises.find((e) => e.exerciseId === lex.exerciseId);
      const def = exercises.find((e) => e.id === lex.exerciseId);
      return evaluateProgressiveOverload(lex, tex, def, activeWorkout.unit, settings);
    });

    const existingPRs = extractPersonalRecords(sessions, activeWorkout.unit);
    const prMap = new Map(existingPRs.map((p) => [p.exerciseId, p.bestE1RM]));
    const newPrExercises: string[] = [];

    for (const lex of activeWorkout.exercises) {
      const prevBest = prMap.get(lex.exerciseId) ?? 0;
      const todayBest = lex.sets.reduce((best, st) => {
        if (!st.completed || st.isWarmup || st.weight <= 0 || st.reps <= 0) return best;
        return Math.max(best, calculateE1RM(st.weight, st.reps));
      }, 0);
      if (todayBest > prevBest && todayBest > 0) {
        newPrExercises.push(lex.exerciseName);
      }
    }

    if (newPrExercises.length > 0) {
      setConfettiKey((k) => k + 1);
    }

    setPendingSummary({
      session,
      recommendations,
      newPrExercises,
    });
  };

  const handleCommitSession = (applyOverloadToTemplate: boolean) => {
    if (!pendingSummary) return;
    const { session, recommendations } = pendingSummary;

    setSessions((prev) => [...prev, session]);

    if (applyOverloadToTemplate && session.templateId) {
      setTemplates((prev) =>
        prev.map((tpl) => {
          if (tpl.id !== session.templateId) return tpl;
          return {
            ...tpl,
            lastPerformedAt: session.completedAt,
            exercises: tpl.exercises.map((tex) => {
              const rec = recommendations.find((r) => r.exerciseId === tex.exerciseId);
              if (!rec) return tex;
              return {
                ...tex,
                workingWeight: rec.recommendedWeight,
                consecutiveFailures: rec.consecutiveFailuresAfter,
              };
            }),
          };
        })
      );
    }

    setActiveWorkout(null);
    setPendingSummary(null);
    setRestTimer((prev) => ({ ...prev, visible: false, running: false }));
    setActiveTab('history');
  };

  const handleSaveTemplate = (tpl: WorkoutTemplate) => {
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === tpl.id);
      if (exists) {
        return prev.map((t) => (t.id === tpl.id ? tpl : t));
      }
      return [tpl, ...prev];
    });
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCreateCustomExercise = (ex: ExerciseDefinition) => {
    setExercises((prev) => [...prev, ex]);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddBodyMeasurement = (entry: BodyMeasurementEntry) => {
    setBodyMeasurements((prev) => [...prev, entry]);
  };

  const handleDeleteBodyMeasurement = (id: string) => {
    setBodyMeasurements((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetDemoData = () => {
    setSessions(buildInitialSessions());
    setBodyMeasurements(buildInitialBodyMeasurements());
    setTemplates(DEFAULT_TEMPLATES);
    setExercises(EXERCISE_LIBRARY);
    setUnit('kg');
  };

  const handleClearAllHistory = () => {
    setSessions([]);
  };

  return (
    <div className="min-h-screen bg-canvas text-zinc-100 flex flex-col transition-colors duration-200">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Ganbare! Set-Logged Toast */}
      {ganbareToast && (
        <div
          key={ganbareToast.id}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[65] pointer-events-none px-4 w-full max-w-sm"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl bg-gradient-to-r from-accent to-accent-to text-on-accent px-4 py-2.5 shadow-2xl flex items-center gap-3">
            {ganbareToast.isPr ? (
              <Trophy className="w-5 h-5 shrink-0" />
            ) : (
              <Flame className="w-5 h-5 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="font-display text-lg font-bold leading-tight">
                {ganbareToast.title}
              </div>
              {ganbareToast.subtitle && (
                <div className="text-xs font-medium opacity-90 truncate">
                  {ganbareToast.subtitle}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <TopBar
        activeTab={activeTab}
        hasActiveWorkout={Boolean(activeWorkout)}
        onSelectTab={setActiveTab}
        onExportCSV={() => exportSessionsToCSV(sessions)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-20 lg:pb-10">
        {activeTab === 'train' && (
          <ActiveWorkoutView
            activeWorkout={activeWorkout}
            templates={templates}
            exercises={exercises}
            unit={unit}
            settings={settings}
            streak={streak}
            onStartFromTemplate={handleStartFromTemplate}
            onStartEmptyWorkout={handleStartEmptyWorkout}
            onUpdateWorkout={setActiveWorkout}
            onFinishWorkout={handleFinishWorkout}
            onDiscardWorkout={() => {
              setActiveWorkout(null);
              setRestTimer((prev) => ({ ...prev, visible: false, running: false }));
            }}
            onOpenQuickPlates={(w) => setQuickPlateWeight(w)}
            onTriggerRestTimer={handleTriggerRestTimer}
            onSetLogged={handleSetLogged}
            onToggleUnit={handleToggleUnit}
            onCreateCustomExercise={handleCreateCustomExercise}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            templates={templates}
            exercises={exercises}
            unit={unit}
            settings={settings}
            onStartTemplate={handleStartFromTemplate}
            onSaveTemplate={handleSaveTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onCreateCustomExercise={handleCreateCustomExercise}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            sessions={sessions}
            exercises={exercises}
            bodyMeasurements={bodyMeasurements}
            unit={unit}
            settings={settings}
            streak={streak}
            onExportCSV={() => exportSessionsToCSV(sessions)}
            onDeleteSession={handleDeleteSession}
            onAddBodyMeasurement={handleAddBodyMeasurement}
            onDeleteBodyMeasurement={handleDeleteBodyMeasurement}
            onResetDemoData={handleResetDemoData}
            onClearAllHistory={handleClearAllHistory}
          />
        )}

        {activeTab === 'plates' && (
          <PlateCalculatorView unit={unit} onChangeUnit={handleToggleUnit} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            unit={unit}
            onUpdateSettings={handleUpdateSettings}
            onChangeUnit={handleToggleUnit}
            onApplyGoalToTemplates={handleApplyGoalToTemplates}
            onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
          />
        )}
      </main>

      {restTimer.visible && (
        <RestTimerBar
          remainingSeconds={restTimer.remaining}
          totalSeconds={restTimer.total}
          isRunning={restTimer.running}
          exerciseName={restTimer.exerciseName}
          onToggleRun={() =>
            setRestTimer((prev) =>
              prev.remaining === 0
                ? { ...prev, remaining: prev.total, running: true }
                : { ...prev, running: !prev.running }
            )
          }
          onAdjust={(delta) =>
            setRestTimer((prev) => ({
              ...prev,
              remaining: Math.max(0, prev.remaining + delta),
              total: Math.max(prev.total, prev.remaining + delta),
            }))
          }
          onSkip={() =>
            setRestTimer((prev) => ({ ...prev, visible: false, running: false }))
          }
        />
      )}

      {quickPlateWeight !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Plate Calculator"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface p-4 sm:p-5 pb-safe">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl font-bold text-zinc-50">
                Plate Calculator
              </h2>
              <button
                type="button"
                onClick={() => setQuickPlateWeight(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised flex items-center justify-center text-zinc-400"
                aria-label="Close plate calculator"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <PlateCalculatorView
              unit={unit}
              initialWeight={quickPlateWeight}
              compact
            />
          </div>
        </div>
      )}

      {pendingSummary && (
        <SessionSummaryModal
          templateName={pendingSummary.session.templateName}
          durationSeconds={pendingSummary.session.durationSeconds}
          totalVolume={pendingSummary.session.exercises.reduce(
            (acc, ex) =>
              acc +
              ex.sets.reduce(
                (sAcc, st) => (st.completed ? sAcc + st.weight * st.reps : sAcc),
                0
              ),
            0
          )}
          completedSetsCount={pendingSummary.session.exercises.reduce(
            (acc, ex) =>
              acc + ex.sets.filter((st) => st.completed && !st.isWarmup).length,
            0
          )}
          unit={pendingSummary.session.unit}
          deloadPercent={settings.deloadPercent}
          newPrExercises={pendingSummary.newPrExercises}
          recommendations={pendingSummary.recommendations}
          hasTemplateLink={Boolean(pendingSummary.session.templateId)}
          onSaveWithOverload={() => handleCommitSession(true)}
          onSaveOnly={() => handleCommitSession(false)}
          onClose={() => setPendingSummary(null)}
        />
      )}

      <OfflineIndicator />

      <BottomNav
        activeTab={activeTab}
        hasActiveWorkout={Boolean(activeWorkout)}
        onSelectTab={setActiveTab}
      />
    </div>
  );
}
