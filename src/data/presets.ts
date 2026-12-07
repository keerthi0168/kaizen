import {
  AppSettings,
  BackgroundStyle,
  BodyMeasurementEntry,
  ExerciseDefinition,
  LoggedExercise,
  ThemeId,
  WorkoutSession,
  WorkoutTemplate,
} from '../types/workout';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'amber',
  background: 'zinc',
  defaultRestSeconds: 90,
  weightIncrementKg: 2.5,
  weightIncrementLb: 5,
  deloadPercent: 10,
  showRpe: true,
  goalMode: 'hypertrophy',
  weeklyTarget: 3,
  chimeSound: 'bell',
  vibrateOnTimerEnd: true,
  weekStartDay: 'mon',
  clockFormat: '24h',
};

export interface ThemeOption {
  id: ThemeId;
  name: string;
  vibe: string;
  fromHex: string;
  toHex: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'amber',
    name: 'Kaizen Amber',
    vibe: 'Warm, classic',
    fromHex: '#FBBF24',
    toHex: '#F59E0B',
  },
  {
    id: 'volt',
    name: 'Neon Volt',
    vibe: 'Electric lime on black',
    fromHex: '#A3FF12',
    toHex: '#22C55E',
  },
  {
    id: 'violet',
    name: 'Cyber Violet',
    vibe: 'Purple to magenta gradient',
    fromHex: '#8B5CF6',
    toHex: '#D946EF',
  },
  {
    id: 'ocean',
    name: 'Ocean Pulse',
    vibe: 'Cyan to blue, cool and clean',
    fromHex: '#22D3EE',
    toHex: '#3B82F6',
  },
  {
    id: 'crimson',
    name: 'Crimson Dojo',
    vibe: 'Red, martial-arts intensity',
    fromHex: '#F43F5E',
    toHex: '#E11D48',
  },
  {
    id: 'sunset',
    name: 'Sunset Burn',
    vibe: 'Orange to pink gradient',
    fromHex: '#FB923C',
    toHex: '#EC4899',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    vibe: 'Emerald to teal',
    fromHex: '#34D399',
    toHex: '#2DD4BF',
  },
];

export const BACKGROUND_OPTIONS: {
  id: BackgroundStyle;
  name: string;
  hex: string;
}[] = [
  { id: 'oled', name: 'OLED Black', hex: '#000000' },
  { id: 'zinc', name: 'Zinc', hex: '#09090B' },
  { id: 'navy', name: 'Midnight Navy', hex: '#0B1020' },
  { id: 'plum', name: 'Deep Plum', hex: '#120A1F' },
];

export const EXERCISE_LIBRARY: ExerciseDefinition[] = [
  {
    id: 'bench_press',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'incline_db_press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'cable_flye',
    name: 'Cable Chest Flye',
    muscleGroup: 'Chest',
    equipment: 'Cable',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'overhead_press',
    name: 'Barbell Overhead Press',
    muscleGroup: 'Shoulders',
    equipment: 'Barbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'lateral_raise',
    name: 'Dumbbell Lateral Raise',
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'face_pull',
    name: 'Cable Face Pull',
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'back_squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'Quads',
    equipment: 'Barbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'leg_press',
    name: '45° Leg Press',
    muscleGroup: 'Quads',
    equipment: 'Machine',
    defaultIncrementKg: 5,
    defaultIncrementLb: 10,
  },
  {
    id: 'bulgarian_split_squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'Quads',
    equipment: 'Dumbbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'leg_extension',
    name: 'Leg Extension',
    muscleGroup: 'Quads',
    equipment: 'Machine',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'romanian_deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'Hamstrings',
    equipment: 'Barbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'deadlift',
    name: 'Conventional Deadlift',
    muscleGroup: 'Hamstrings',
    equipment: 'Barbell',
    defaultIncrementKg: 5,
    defaultIncrementLb: 10,
  },
  {
    id: 'leg_curl',
    name: 'Seated Leg Curl',
    muscleGroup: 'Hamstrings',
    equipment: 'Machine',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'barbell_row',
    name: 'Barbell Bent-Over Row',
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'lat_pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'seated_cable_row',
    name: 'Seated Cable Row',
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'weighted_pullup',
    name: 'Weighted Pull-Up',
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'triceps_pushdown',
    name: 'Cable Triceps Pushdown',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
  {
    id: 'overhead_triceps_ext',
    name: 'Overhead Cable Triceps Ext',
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'barbell_curl',
    name: 'EZ-Bar / Barbell Curl',
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'hammer_curl',
    name: 'Dumbbell Hammer Curl',
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'hanging_leg_raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultIncrementKg: 1.25,
    defaultIncrementLb: 2.5,
  },
  {
    id: 'cable_crunch',
    name: 'Kneeling Cable Crunch',
    muscleGroup: 'Core',
    equipment: 'Cable',
    defaultIncrementKg: 2.5,
    defaultIncrementLb: 5,
  },
];

export const DEFAULT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tpl_ppl_push',
    name: 'Push — Chest, Shoulders & Triceps',
    splitType: 'Push/Pull/Legs',
    exercises: [
      {
        exerciseId: 'bench_press',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 150,
        workingWeight: 82.5,
        consecutiveFailures: 1,
      },
      {
        exerciseId: 'overhead_press',
        targetSets: 3,
        targetReps: 6,
        restSeconds: 120,
        workingWeight: 52.5,
        consecutiveFailures: 1,
      },
      {
        exerciseId: 'incline_db_press',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 30,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'lateral_raise',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
        workingWeight: 12.5,
        consecutiveFailures: 0,
        supersetGroup: 'A',
      },
      {
        exerciseId: 'triceps_pushdown',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
        workingWeight: 27.5,
        consecutiveFailures: 0,
        supersetGroup: 'A',
      },
    ],
  },
  {
    id: 'tpl_ppl_pull',
    name: 'Pull — Back, Rear Delts & Biceps',
    splitType: 'Push/Pull/Legs',
    exercises: [
      {
        exerciseId: 'barbell_row',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 120,
        workingWeight: 80,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'lat_pulldown',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 67.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'seated_cable_row',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 62.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'face_pull',
        targetSets: 3,
        targetReps: 15,
        restSeconds: 60,
        workingWeight: 22.5,
        consecutiveFailures: 0,
        supersetGroup: 'A',
      },
      {
        exerciseId: 'barbell_curl',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 60,
        workingWeight: 32.5,
        consecutiveFailures: 0,
        supersetGroup: 'A',
      },
    ],
  },
  {
    id: 'tpl_ppl_legs',
    name: 'Legs — Quads, Hamstrings & Core',
    splitType: 'Push/Pull/Legs',
    exercises: [
      {
        exerciseId: 'back_squat',
        targetSets: 3,
        targetReps: 5,
        restSeconds: 180,
        workingWeight: 120,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'romanian_deadlift',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 150,
        workingWeight: 102.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'leg_press',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 180,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'leg_curl',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 75,
        workingWeight: 52.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'cable_crunch',
        targetSets: 3,
        targetReps: 15,
        restSeconds: 60,
        workingWeight: 35,
        consecutiveFailures: 0,
      },
    ],
  },
  {
    id: 'tpl_ul_upper',
    name: 'Upper Body Strength',
    splitType: 'Upper/Lower',
    exercises: [
      {
        exerciseId: 'bench_press',
        targetSets: 4,
        targetReps: 6,
        restSeconds: 150,
        workingWeight: 85,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'barbell_row',
        targetSets: 4,
        targetReps: 8,
        restSeconds: 120,
        workingWeight: 80,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'overhead_press',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 120,
        workingWeight: 50,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'lat_pulldown',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 67.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'hammer_curl',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
        workingWeight: 15,
        consecutiveFailures: 0,
      },
    ],
  },
  {
    id: 'tpl_ul_lower',
    name: 'Lower Body Power',
    splitType: 'Upper/Lower',
    exercises: [
      {
        exerciseId: 'back_squat',
        targetSets: 4,
        targetReps: 5,
        restSeconds: 180,
        workingWeight: 120,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'romanian_deadlift',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 150,
        workingWeight: 102.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'bulgarian_split_squat',
        targetSets: 3,
        targetReps: 10,
        restSeconds: 90,
        workingWeight: 22.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'leg_extension',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
        workingWeight: 60,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'cable_crunch',
        targetSets: 3,
        targetReps: 15,
        restSeconds: 60,
        workingWeight: 35,
        consecutiveFailures: 0,
      },
    ],
  },
  {
    id: 'tpl_full_body',
    name: 'Full Body Foundation',
    splitType: 'Full Body',
    exercises: [
      {
        exerciseId: 'back_squat',
        targetSets: 3,
        targetReps: 5,
        restSeconds: 180,
        workingWeight: 120,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'bench_press',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 150,
        workingWeight: 82.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'barbell_row',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 120,
        workingWeight: 80,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'romanian_deadlift',
        targetSets: 3,
        targetReps: 8,
        restSeconds: 120,
        workingWeight: 102.5,
        consecutiveFailures: 0,
      },
      {
        exerciseId: 'lateral_raise',
        targetSets: 3,
        targetReps: 12,
        restSeconds: 60,
        workingWeight: 12.5,
        consecutiveFailures: 0,
      },
    ],
  },
];

function makeExerciseLog(
  exId: string,
  targetSets: number,
  targetReps: number,
  restSeconds: number,
  setsData: { weight: number; reps: number; rpe: number }[]
): LoggedExercise {
  const def = EXERCISE_LIBRARY.find((e) => e.id === exId)!;
  return {
    id: `log_${exId}_${Math.random().toString(36).slice(2, 8)}`,
    exerciseId: def.id,
    exerciseName: def.name,
    muscleGroup: def.muscleGroup,
    targetSets,
    targetReps,
    restSeconds,
    prescribedWeight: setsData[0]?.weight ?? 20,
    sets: setsData.map((s, idx) => ({
      id: `set_${idx}_${Math.random().toString(36).slice(2, 7)}`,
      setNumber: idx + 1,
      weight: s.weight,
      reps: s.reps,
      rpe: s.rpe,
      completed: true,
    })),
  };
}

export function buildInitialSessions(): WorkoutSession[] {
  const daysAgo = (days: number, hour = 18): string => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
  };

  const makeSession = (
    id: string,
    templateId: string,
    templateName: string,
    daysBack: number,
    durationMin: number,
    exercises: LoggedExercise[]
  ): WorkoutSession => {
    const completedAt = daysAgo(daysBack);
    const startedAt = new Date(
      new Date(completedAt).getTime() - durationMin * 60000
    ).toISOString();
    return {
      id,
      templateId,
      templateName,
      startedAt,
      completedAt,
      durationSeconds: durationMin * 60,
      unit: 'kg',
      exercises,
    };
  };

  return [
    makeSession('s_01', 'tpl_ppl_push', 'Push — Chest, Shoulders & Triceps', 26, 54, [
      makeExerciseLog('bench_press', 3, 8, 150, [
        { weight: 85, reps: 8, rpe: 8.5 },
        { weight: 85, reps: 8, rpe: 9 },
        { weight: 85, reps: 8, rpe: 9.5 },
      ]),
      makeExerciseLog('overhead_press', 3, 6, 120, [
        { weight: 47.5, reps: 6, rpe: 8 },
        { weight: 47.5, reps: 6, rpe: 8.5 },
        { weight: 47.5, reps: 6, rpe: 8.5 },
      ]),
      makeExerciseLog('triceps_pushdown', 3, 12, 60, [
        { weight: 25, reps: 12, rpe: 8 },
        { weight: 25, reps: 12, rpe: 8.5 },
        { weight: 25, reps: 12, rpe: 9 },
      ]),
    ]),
    makeSession('s_02', 'tpl_ppl_pull', 'Pull — Back, Rear Delts & Biceps', 24, 52, [
      makeExerciseLog('barbell_row', 3, 8, 120, [
        { weight: 72.5, reps: 8, rpe: 8 },
        { weight: 72.5, reps: 8, rpe: 8 },
        { weight: 72.5, reps: 8, rpe: 8.5 },
      ]),
      makeExerciseLog('lat_pulldown', 3, 10, 90, [
        { weight: 62.5, reps: 10, rpe: 8 },
        { weight: 62.5, reps: 10, rpe: 8.5 },
        { weight: 62.5, reps: 10, rpe: 8.5 },
      ]),
      makeExerciseLog('barbell_curl', 3, 10, 60, [
        { weight: 30, reps: 10, rpe: 8 },
        { weight: 30, reps: 10, rpe: 8.5 },
        { weight: 30, reps: 10, rpe: 9 },
      ]),
    ]),
    makeSession('s_03', 'tpl_ppl_legs', 'Legs — Quads, Hamstrings & Core', 22, 61, [
      makeExerciseLog('back_squat', 3, 5, 180, [
        { weight: 110, reps: 5, rpe: 7.5 },
        { weight: 110, reps: 5, rpe: 8 },
        { weight: 110, reps: 5, rpe: 8 },
      ]),
      makeExerciseLog('romanian_deadlift', 3, 8, 150, [
        { weight: 95, reps: 8, rpe: 7.5 },
        { weight: 95, reps: 8, rpe: 8 },
        { weight: 95, reps: 8, rpe: 8 },
      ]),
      makeExerciseLog('cable_crunch', 3, 15, 60, [
        { weight: 32.5, reps: 15, rpe: 8 },
        { weight: 32.5, reps: 15, rpe: 8.5 },
        { weight: 32.5, reps: 15, rpe: 8.5 },
      ]),
    ]),
    makeSession('s_04', 'tpl_ppl_push', 'Push — Chest, Shoulders & Triceps', 19, 55, [
      makeExerciseLog('bench_press', 3, 8, 150, [
        { weight: 85, reps: 8, rpe: 9 },
        { weight: 85, reps: 7, rpe: 9.5 },
        { weight: 85, reps: 6, rpe: 10 },
      ]),
      makeExerciseLog('overhead_press', 3, 6, 120, [
        { weight: 50, reps: 6, rpe: 8 },
        { weight: 50, reps: 6, rpe: 8.5 },
        { weight: 50, reps: 6, rpe: 9 },
      ]),
      makeExerciseLog('lateral_raise', 3, 12, 60, [
        { weight: 12.5, reps: 12, rpe: 8 },
        { weight: 12.5, reps: 12, rpe: 8.5 },
        { weight: 12.5, reps: 12, rpe: 9 },
      ]),
    ]),
    makeSession('s_05', 'tpl_ppl_pull', 'Pull — Back, Rear Delts & Biceps', 17, 50, [
      makeExerciseLog('barbell_row', 3, 8, 120, [
        { weight: 75, reps: 8, rpe: 8 },
        { weight: 75, reps: 8, rpe: 8.5 },
        { weight: 75, reps: 8, rpe: 8.5 },
      ]),
      makeExerciseLog('seated_cable_row', 3, 10, 90, [
        { weight: 60, reps: 10, rpe: 8 },
        { weight: 60, reps: 10, rpe: 8.5 },
        { weight: 60, reps: 10, rpe: 9 },
      ]),
    ]),
    makeSession('s_06', 'tpl_ppl_legs', 'Legs — Quads, Hamstrings & Core', 15, 58, [
      makeExerciseLog('back_squat', 3, 5, 180, [
        { weight: 112.5, reps: 5, rpe: 8 },
        { weight: 112.5, reps: 5, rpe: 8 },
        { weight: 112.5, reps: 5, rpe: 8.5 },
      ]),
      makeExerciseLog('romanian_deadlift', 3, 8, 150, [
        { weight: 97.5, reps: 8, rpe: 8 },
        { weight: 97.5, reps: 8, rpe: 8 },
        { weight: 97.5, reps: 8, rpe: 8.5 },
      ]),
      makeExerciseLog('leg_press', 3, 10, 90, [
        { weight: 170, reps: 10, rpe: 8 },
        { weight: 170, reps: 10, rpe: 8.5 },
        { weight: 170, reps: 10, rpe: 8.5 },
      ]),
    ]),
    makeSession('s_07', 'tpl_ppl_push', 'Push — Chest, Shoulders & Triceps', 12, 56, [
      makeExerciseLog('bench_press', 3, 8, 150, [
        { weight: 82.5, reps: 8, rpe: 8.5 },
        { weight: 82.5, reps: 8, rpe: 9 },
        { weight: 82.5, reps: 7, rpe: 9.5 },
      ]),
      makeExerciseLog('overhead_press', 3, 6, 120, [
        { weight: 52.5, reps: 6, rpe: 8.5 },
        { weight: 52.5, reps: 6, rpe: 9 },
        { weight: 52.5, reps: 5, rpe: 9.5 },
      ]),
      makeExerciseLog('incline_db_press', 3, 10, 90, [
        { weight: 30, reps: 10, rpe: 8 },
        { weight: 30, reps: 10, rpe: 8.5 },
        { weight: 30, reps: 10, rpe: 9 },
      ]),
    ]),
    makeSession('s_08', 'tpl_ppl_pull', 'Pull — Back, Rear Delts & Biceps', 10, 54, [
      makeExerciseLog('barbell_row', 3, 8, 120, [
        { weight: 77.5, reps: 8, rpe: 8 },
        { weight: 77.5, reps: 8, rpe: 8.5 },
        { weight: 77.5, reps: 8, rpe: 9 },
      ]),
      makeExerciseLog('lat_pulldown', 3, 10, 90, [
        { weight: 65, reps: 10, rpe: 8 },
        { weight: 65, reps: 10, rpe: 8.5 },
        { weight: 65, reps: 10, rpe: 8.5 },
      ]),
      makeExerciseLog('barbell_curl', 3, 10, 60, [
        { weight: 32.5, reps: 10, rpe: 8.5 },
        { weight: 32.5, reps: 10, rpe: 9 },
        { weight: 32.5, reps: 10, rpe: 9 },
      ]),
    ]),
    makeSession('s_09', 'tpl_ppl_legs', 'Legs — Quads, Hamstrings & Core', 8, 62, [
      makeExerciseLog('back_squat', 3, 5, 180, [
        { weight: 115, reps: 5, rpe: 8 },
        { weight: 115, reps: 5, rpe: 8.5 },
        { weight: 115, reps: 5, rpe: 8.5 },
      ]),
      makeExerciseLog('romanian_deadlift', 3, 8, 150, [
        { weight: 100, reps: 8, rpe: 8 },
        { weight: 100, reps: 8, rpe: 8.5 },
        { weight: 100, reps: 8, rpe: 8.5 },
      ]),
      makeExerciseLog('leg_curl', 3, 12, 75, [
        { weight: 50, reps: 12, rpe: 8 },
        { weight: 50, reps: 12, rpe: 8.5 },
        { weight: 50, reps: 12, rpe: 9 },
      ]),
    ]),
    makeSession('s_10', 'tpl_ppl_push', 'Push — Chest, Shoulders & Triceps', 5, 55, [
      makeExerciseLog('bench_press', 3, 8, 150, [
        { weight: 82.5, reps: 8, rpe: 8.5 },
        { weight: 82.5, reps: 8, rpe: 9 },
        { weight: 82.5, reps: 7, rpe: 9.5 },
      ]),
      makeExerciseLog('overhead_press', 3, 6, 120, [
        { weight: 52.5, reps: 6, rpe: 8.5 },
        { weight: 52.5, reps: 6, rpe: 9 },
        { weight: 52.5, reps: 5, rpe: 9.5 },
      ]),
      makeExerciseLog('triceps_pushdown', 3, 12, 60, [
        { weight: 27.5, reps: 12, rpe: 8 },
        { weight: 27.5, reps: 12, rpe: 8.5 },
        { weight: 27.5, reps: 12, rpe: 9 },
      ]),
    ]),
    makeSession('s_11', 'tpl_ppl_pull', 'Pull — Back, Rear Delts & Biceps', 3, 53, [
      makeExerciseLog('barbell_row', 3, 8, 120, [
        { weight: 80, reps: 8, rpe: 8.5 },
        { weight: 80, reps: 8, rpe: 8.5 },
        { weight: 80, reps: 8, rpe: 9 },
      ]),
      makeExerciseLog('lat_pulldown', 3, 10, 90, [
        { weight: 67.5, reps: 10, rpe: 8 },
        { weight: 67.5, reps: 10, rpe: 8.5 },
        { weight: 67.5, reps: 10, rpe: 9 },
      ]),
      makeExerciseLog('face_pull', 3, 15, 60, [
        { weight: 22.5, reps: 15, rpe: 8 },
        { weight: 22.5, reps: 15, rpe: 8 },
        { weight: 22.5, reps: 15, rpe: 8.5 },
      ]),
    ]),
    makeSession('s_12', 'tpl_ppl_legs', 'Legs — Quads, Hamstrings & Core', 1, 60, [
      makeExerciseLog('back_squat', 3, 5, 180, [
        { weight: 117.5, reps: 5, rpe: 8 },
        { weight: 117.5, reps: 5, rpe: 8.5 },
        { weight: 117.5, reps: 5, rpe: 8.5 },
      ]),
      makeExerciseLog('romanian_deadlift', 3, 8, 150, [
        { weight: 102.5, reps: 8, rpe: 8 },
        { weight: 102.5, reps: 8, rpe: 8.5 },
        { weight: 102.5, reps: 8, rpe: 9 },
      ]),
      makeExerciseLog('leg_press', 3, 10, 90, [
        { weight: 180, reps: 10, rpe: 8 },
        { weight: 180, reps: 10, rpe: 8.5 },
        { weight: 180, reps: 10, rpe: 9 },
      ]),
      makeExerciseLog('cable_crunch', 3, 15, 60, [
        { weight: 35, reps: 15, rpe: 8 },
        { weight: 35, reps: 15, rpe: 8.5 },
        { weight: 35, reps: 15, rpe: 8.5 },
      ]),
    ]),
  ];
}

export function buildInitialBodyMeasurements(): BodyMeasurementEntry[] {
  const daysAgoDate = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      id: 'bw_1',
      date: daysAgoDate(28),
      weight: 78.4,
      unit: 'kg',
      bodyFatPct: 15.2,
      waist: 81,
      arms: 37.5,
    },
    {
      id: 'bw_2',
      date: daysAgoDate(21),
      weight: 78.0,
      unit: 'kg',
      bodyFatPct: 14.9,
      waist: 80.5,
      arms: 37.6,
    },
    {
      id: 'bw_3',
      date: daysAgoDate(14),
      weight: 77.7,
      unit: 'kg',
      bodyFatPct: 14.6,
      waist: 80.2,
      arms: 37.8,
    },
    {
      id: 'bw_4',
      date: daysAgoDate(7),
      weight: 77.9,
      unit: 'kg',
      bodyFatPct: 14.5,
      waist: 80.0,
      arms: 38.0,
    },
    {
      id: 'bw_5',
      date: daysAgoDate(1),
      weight: 77.5,
      unit: 'kg',
      bodyFatPct: 14.3,
      waist: 79.8,
      arms: 38.1,
    },
  ];
}
