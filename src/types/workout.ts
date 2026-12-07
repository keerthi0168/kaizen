export type WeightUnit = 'kg' | 'lb';

export type ThemeId =
  | 'amber'
  | 'volt'
  | 'violet'
  | 'ocean'
  | 'crimson'
  | 'sunset'
  | 'aurora';

export type BackgroundStyle = 'oled' | 'zinc' | 'navy' | 'plum';

export type GoalMode = 'strength' | 'hypertrophy' | 'endurance';

export type ChimeSound = 'bell' | 'beep' | 'gong';

export type WeekStartDay = 'mon' | 'sun';

export type ClockFormat = '12h' | '24h';

export interface AppSettings {
  theme: ThemeId;
  background: BackgroundStyle;
  defaultRestSeconds: number;
  weightIncrementKg: number;
  weightIncrementLb: number;
  deloadPercent: number;
  showRpe: boolean;
  goalMode: GoalMode;
  weeklyTarget: number;
  chimeSound: ChimeSound;
  vibrateOnTimerEnd: boolean;
  weekStartDay: WeekStartDay;
  clockFormat: ClockFormat;
}

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Quads'
  | 'Hamstrings'
  | 'Shoulders'
  | 'Arms'
  | 'Core';

export type SplitType =
  | 'Push/Pull/Legs'
  | 'Upper/Lower'
  | 'Full Body'
  | 'Custom';

export interface ExerciseDefinition {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: 'Barbell' | 'Dumbbell' | 'Machine' | 'Cable' | 'Bodyweight';
  defaultIncrementKg: number;
  defaultIncrementLb: number;
}

export interface TemplateExercise {
  exerciseId: string;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  workingWeight: number;
  consecutiveFailures: number;
  supersetGroup?: string;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  splitType: SplitType;
  exercises: TemplateExercise[];
  lastPerformedAt?: string;
}

export interface LoggedSet {
  id: string;
  setNumber: number;
  weight: number;
  reps: number;
  rpe: number;
  completed: boolean;
  completedAt?: string;
  isWarmup?: boolean;
  note?: string;
}

export interface LoggedExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  targetSets: number;
  targetReps: number;
  restSeconds: number;
  prescribedWeight: number;
  supersetGroup?: string;
  sets: LoggedSet[];
}

export interface ActiveWorkout {
  id: string;
  templateId?: string;
  templateName: string;
  startedAt: string;
  unit: WeightUnit;
  exercises: LoggedExercise[];
}

export interface WorkoutSession {
  id: string;
  templateId?: string;
  templateName: string;
  startedAt: string;
  completedAt: string;
  durationSeconds: number;
  unit: WeightUnit;
  exercises: LoggedExercise[];
}

export interface BodyMeasurementEntry {
  id: string;
  date: string;
  weight: number;
  unit: WeightUnit;
  bodyFatPct?: number;
  chest?: number;
  waist?: number;
  arms?: number;
  thighs?: number;
  note?: string;
}

export interface OverloadRecommendation {
  exerciseId: string;
  exerciseName: string;
  previousWeight: number;
  recommendedWeight: number;
  unit: WeightUnit;
  action: 'increase' | 'hold' | 'deload';
  reason: string;
  setsHit: number;
  setsTarget: number;
  consecutiveFailuresAfter: number;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  bestWeight: number;
  bestWeightReps: number;
  bestE1RM: number;
  bestE1RMWeight: number;
  bestE1RMReps: number;
  unit: WeightUnit;
  achievedAt: string;
}

export interface PlateauAlert {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  daysSinceProgress: number;
  peakE1RM: number;
  recentBestE1RM: number;
  unit: WeightUnit;
  lastTrainedAt: string;
  suggestion: string;
}

export type AppTab = 'train' | 'templates' | 'history' | 'plates' | 'settings';
