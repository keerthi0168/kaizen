import { useState } from 'react';
import {
  ChevronRight,
  Copy,
  Edit3,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  AppSettings,
  ExerciseDefinition,
  MuscleGroup,
  SplitType,
  TemplateExercise,
  WeightUnit,
  WorkoutTemplate,
} from '../types/workout';
import { formatWeight, getGoalTargetConfig } from '../utils/calculations';

interface TemplatesViewProps {
  templates: WorkoutTemplate[];
  exercises: ExerciseDefinition[];
  unit: WeightUnit;
  settings: AppSettings;
  onStartTemplate: (template: WorkoutTemplate) => void;
  onSaveTemplate: (template: WorkoutTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onCreateCustomExercise: (ex: ExerciseDefinition) => void;
}

const SPLIT_TYPES: SplitType[] = [
  'Push/Pull/Legs',
  'Upper/Lower',
  'Full Body',
  'Custom',
];

const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Quads',
  'Hamstrings',
  'Shoulders',
  'Arms',
  'Core',
];

export function TemplatesView({
  templates,
  exercises,
  unit,
  settings,
  onStartTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  onCreateCustomExercise,
}: TemplatesViewProps) {
  const [subTab, setSubTab] = useState<'templates' | 'library'>('templates');
  const [filterSplit, setFilterSplit] = useState<'All' | SplitType>('All');
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [exSearch, setExSearch] = useState('');
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryMuscleFilter, setLibraryMuscleFilter] = useState<'All' | MuscleGroup>('All');
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState<MuscleGroup>('Chest');
  const [newExEquipment, setNewExEquipment] =
    useState<ExerciseDefinition['equipment']>('Barbell');

  const filtered =
    filterSplit === 'All'
      ? templates
      : templates.filter((t) => t.splitType === filterSplit);

  const openNewTemplate = () => {
    setEditingTemplate({
      id: `tpl_custom_${Date.now()}`,
      name: 'New Custom Workout',
      splitType: 'Custom',
      exercises: [],
    });
  };

  const duplicateTemplate = (tpl: WorkoutTemplate) => {
    const copy: WorkoutTemplate = {
      ...tpl,
      id: `tpl_custom_${Date.now()}`,
      name: `${tpl.name} (Copy)`,
      splitType: 'Custom',
      exercises: tpl.exercises.map((e) => ({ ...e })),
    };
    onSaveTemplate(copy);
  };

  const addExerciseToDraft = (def: ExerciseDefinition) => {
    if (!editingTemplate) return;
    if (editingTemplate.exercises.some((e) => e.exerciseId === def.id)) {
      setShowExercisePicker(false);
      return;
    }
    const goal = getGoalTargetConfig(settings.goalMode);
    const newItem: TemplateExercise = {
      exerciseId: def.id,
      targetSets: 3,
      targetReps: goal.defaultReps,
      restSeconds: settings.defaultRestSeconds,
      workingWeight: unit === 'kg' ? 40 : 95,
      consecutiveFailures: 0,
    };
    setEditingTemplate({
      ...editingTemplate,
      exercises: [...editingTemplate.exercises, newItem],
    });
    setShowExercisePicker(false);
    setExSearch('');
  };

  const updateDraftExercise = (
    exerciseId: string,
    patch: Partial<TemplateExercise>
  ) => {
    if (!editingTemplate) return;
    setEditingTemplate({
      ...editingTemplate,
      exercises: editingTemplate.exercises.map((e) =>
        e.exerciseId === exerciseId ? { ...e, ...patch } : e
      ),
    });
  };

  const removeDraftExercise = (exerciseId: string) => {
    if (!editingTemplate) return;
    setEditingTemplate({
      ...editingTemplate,
      exercises: editingTemplate.exercises.filter((e) => e.exerciseId !== exerciseId),
    });
  };

  const handleSaveDraft = () => {
    if (!editingTemplate) return;
    const cleanedName = editingTemplate.name.trim() || 'Untitled Workout';
    onSaveTemplate({ ...editingTemplate, name: cleanedName });
    setEditingTemplate(null);
  };

  const handleCreateCustomEx = (attachToDraft: boolean) => {
    const trimmed = newExName.trim();
    if (!trimmed) return;
    const customDef: ExerciseDefinition = {
      id: `custom_${Date.now()}`,
      name: trimmed,
      muscleGroup: newExMuscle,
      equipment: newExEquipment,
      defaultIncrementKg: settings.weightIncrementKg,
      defaultIncrementLb: settings.weightIncrementLb,
    };
    onCreateCustomExercise(customDef);
    if (attachToDraft) {
      addExerciseToDraft(customDef);
    }
    setNewExName('');
  };

  const filteredExercises = exercises.filter(
    (e) =>
      e.name.toLowerCase().includes(exSearch.toLowerCase()) ||
      e.muscleGroup.toLowerCase().includes(exSearch.toLowerCase())
  );

  const filteredLibraryList = exercises.filter((e) => {
    const matchesMuscle =
      libraryMuscleFilter === 'All' || e.muscleGroup === libraryMuscleFilter;
    const matchesSearch =
      e.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      e.equipment.toLowerCase().includes(librarySearch.toLowerCase()) ||
      e.muscleGroup.toLowerCase().includes(librarySearch.toLowerCase());
    return matchesMuscle && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent">Programs &amp; Movements</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 mt-0.5">
            {subTab === 'templates' ? 'Workout Templates' : 'Exercise Library'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {subTab === 'templates'
              ? 'Built-in Push/Pull/Legs, Upper/Lower, and Full Body splits with adaptive working weights.'
              : 'Browse exercises by muscle group, search movements, and add custom lifts.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-hairline">
            <button
              type="button"
              onClick={() => setSubTab('templates')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'templates'
                  ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Templates
            </button>
            <button
              type="button"
              onClick={() => setSubTab('library')}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subTab === 'library'
                  ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              Exercise Library
            </button>
          </div>

          {subTab === 'templates' && (
            <button
              type="button"
              onClick={openNewTemplate}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent-to hover:opacity-90 active:scale-[0.99] text-on-accent font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              New Custom Template
            </button>
          )}
        </div>
      </div>

      {subTab === 'library' ? (
        <div className="space-y-4">
          {/* Search + Muscle Group Filter */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by exercise, equipment, or muscle..."
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-surface border border-hairline text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="lg:col-span-7 flex items-center gap-1.5 overflow-x-auto p-1 rounded-xl bg-surface border border-hairline">
              {(['All', ...MUSCLE_GROUPS] as const).map((mg) => (
                <button
                  key={mg}
                  type="button"
                  onClick={() => setLibraryMuscleFilter(mg)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    libraryMuscleFilter === mg
                      ? 'bg-surface-raised text-accent'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {mg}
                </button>
              ))}
            </div>
          </div>

          {/* Add Custom Exercise Bar */}
          <div className="rounded-2xl border border-hairline bg-surface p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
            <input
              type="text"
              placeholder="New custom exercise name..."
              value={newExName}
              onChange={(e) => setNewExName(e.target.value)}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-canvas border border-hairline text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-accent"
            />
            <select
              value={newExMuscle}
              onChange={(e) => setNewExMuscle(e.target.value as MuscleGroup)}
              className="min-h-[44px] px-3 rounded-xl bg-canvas border border-hairline text-xs text-zinc-200"
            >
              {MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={newExEquipment}
              onChange={(e) =>
                setNewExEquipment(e.target.value as ExerciseDefinition['equipment'])
              }
              className="min-h-[44px] px-3 rounded-xl bg-canvas border border-hairline text-xs text-zinc-200"
            >
              {(['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight'] as const).map(
                (eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                )
              )}
            </select>
            <button
              type="button"
              onClick={() => handleCreateCustomEx(false)}
              disabled={!newExName.trim()}
              className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-accent to-accent-to disabled:opacity-40 text-on-accent text-xs font-semibold whitespace-nowrap"
            >
              Add Exercise
            </button>
          </div>

          {/* Library Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredLibraryList.map((def) => (
              <div
                key={def.id}
                className="rounded-2xl border border-hairline bg-surface p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100 truncate">
                    {def.name}
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    {def.muscleGroup} · {def.equipment}
                  </div>
                </div>
                <span className="font-mono-tabular text-xs text-accent shrink-0">
                  +{unit === 'kg' ? def.defaultIncrementKg : def.defaultIncrementLb} {unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-surface border border-hairline overflow-x-auto w-full sm:w-fit">
            {(['All', ...SPLIT_TYPES] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterSplit(tab)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filterSplit === tab
                    ? 'bg-surface-raised text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <span>{tpl.splitType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tpl.exercises.length} exercises</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTemplate(JSON.parse(JSON.stringify(tpl)))}
                        className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-surface-raised text-zinc-400 hover:text-zinc-100 flex items-center justify-center"
                        aria-label={`Edit ${tpl.name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateTemplate(tpl)}
                        className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-surface-raised text-zinc-400 hover:text-zinc-100 flex items-center justify-center"
                        aria-label={`Duplicate ${tpl.name}`}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTemplate(tpl.id)}
                        className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-surface-raised text-zinc-500 hover:text-rose-400 flex items-center justify-center"
                        aria-label={`Delete ${tpl.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-lg font-semibold text-zinc-50 mt-1">{tpl.name}</h2>

                  <div className="mt-3 divide-y divide-hairline/70">
                    {tpl.exercises.map((tex) => {
                      const def = exercises.find((e) => e.id === tex.exerciseId);
                      return (
                        <div
                          key={tex.exerciseId}
                          className="py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="text-zinc-200 font-medium truncate">
                              {tex.supersetGroup && (
                                <span className="text-accent font-mono-tabular mr-1">
                                  [SS {tex.supersetGroup}]
                                </span>
                              )}
                              {def?.name ?? tex.exerciseId}
                            </div>
                            <div className="text-zinc-500">
                              {def?.muscleGroup ?? 'General'} · {tex.restSeconds}s rest
                              {tex.consecutiveFailures > 0 && (
                                <span className="text-accent">
                                  {' '}
                                  · {tex.consecutiveFailures} miss
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="font-mono-tabular text-zinc-300 shrink-0 text-right">
                            <div>
                              {tex.targetSets}×{tex.targetReps}
                            </div>
                            <div className="text-zinc-400">
                              {formatWeight(tex.workingWeight)} {unit}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartTemplate(tpl)}
                  className="mt-5 w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-surface-raised hover:bg-gradient-to-r hover:from-accent hover:to-accent-to hover:text-on-accent text-zinc-100 font-semibold text-sm flex items-center justify-between transition-all whitespace-nowrap"
                >
                  <span>Start This Workout</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Template Editor Modal */}
      {editingTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Template"
        >
          <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-hairline flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-zinc-50">
                Configure Template
              </h2>
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised text-zinc-400 flex items-center justify-center"
                aria-label="Close editor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={editingTemplate.name}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, name: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-canvas border border-hairline text-sm text-zinc-100 focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Split Category
                  </label>
                  <select
                    value={editingTemplate.splitType}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        splitType: e.target.value as SplitType,
                      })
                    }
                    className="w-full min-h-[44px] px-3 rounded-xl bg-canvas border border-hairline text-sm text-zinc-100 focus:outline-none focus:border-accent"
                  >
                    {SPLIT_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-zinc-200">
                    Exercises ({editingTemplate.exercises.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowExercisePicker(true)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-surface-raised hover:bg-hairline text-xs font-semibold text-accent flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Add Exercise
                  </button>
                </div>

                {editingTemplate.exercises.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-hairline p-6 text-center text-xs text-zinc-500">
                    No exercises added yet. Tap &ldquo;Add Exercise&rdquo; to build this workout.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {editingTemplate.exercises.map((tex) => {
                      const def = exercises.find((e) => e.id === tex.exerciseId);
                      return (
                        <div
                          key={tex.exerciseId}
                          className="rounded-xl border border-hairline bg-canvas/60 p-3.5 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="text-sm font-semibold text-zinc-100">
                                {def?.name ?? tex.exerciseId}
                              </div>
                              <div className="text-xs text-zinc-500">
                                {def?.muscleGroup ?? 'General'}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <select
                                value={tex.supersetGroup ?? ''}
                                onChange={(e) =>
                                  updateDraftExercise(tex.exerciseId, {
                                    supersetGroup: e.target.value || undefined,
                                  })
                                }
                                aria-label="Superset group"
                                className="min-h-[36px] px-2 rounded-lg bg-surface border border-hairline text-xs text-zinc-300"
                              >
                                <option value="">No Superset</option>
                                <option value="A">Superset A</option>
                                <option value="B">Superset B</option>
                                <option value="C">Superset C</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => removeDraftExercise(tex.exerciseId)}
                                className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-surface-raised text-zinc-500 hover:text-rose-400 flex items-center justify-center"
                                aria-label="Remove exercise"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Sets
                              </label>
                              <div className="flex items-center rounded-lg bg-surface border border-hairline">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraftExercise(tex.exerciseId, {
                                      targetSets: Math.max(1, tex.targetSets - 1),
                                    })
                                  }
                                  className="min-h-[40px] min-w-[34px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="flex-1 text-center font-mono-tabular text-sm font-semibold">
                                  {tex.targetSets}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraftExercise(tex.exerciseId, {
                                      targetSets: tex.targetSets + 1,
                                    })
                                  }
                                  className="min-h-[40px] min-w-[34px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Target Reps
                              </label>
                              <div className="flex items-center rounded-lg bg-surface border border-hairline">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraftExercise(tex.exerciseId, {
                                      targetReps: Math.max(1, tex.targetReps - 1),
                                    })
                                  }
                                  className="min-h-[40px] min-w-[34px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="flex-1 text-center font-mono-tabular text-sm font-semibold">
                                  {tex.targetReps}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateDraftExercise(tex.exerciseId, {
                                      targetReps: tex.targetReps + 1,
                                    })
                                  }
                                  className="min-h-[40px] min-w-[34px] flex items-center justify-center text-zinc-400 hover:text-zinc-100"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Weight ({unit})
                              </label>
                              <input
                                type="number"
                                step="1.25"
                                value={tex.workingWeight}
                                onChange={(e) =>
                                  updateDraftExercise(tex.exerciseId, {
                                    workingWeight: Math.max(0, Number(e.target.value) || 0),
                                  })
                                }
                                className="w-full min-h-[40px] px-2.5 rounded-lg bg-surface border border-hairline font-mono-tabular text-sm font-semibold text-zinc-100 text-center focus:outline-none focus:border-accent"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] text-zinc-400 mb-1">
                                Rest (sec)
                              </label>
                              <select
                                value={tex.restSeconds}
                                onChange={(e) =>
                                  updateDraftExercise(tex.exerciseId, {
                                    restSeconds: Number(e.target.value),
                                  })
                                }
                                className="w-full min-h-[40px] px-2 rounded-lg bg-surface border border-hairline font-mono-tabular text-sm text-zinc-100 focus:outline-none"
                              >
                                {[45, 60, 75, 90, 120, 150, 180, 240].map((sec) => (
                                  <option key={sec} value={sec}>
                                    {sec}s
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-hairline bg-canvas/90 flex gap-2.5 pb-safe">
              <button
                type="button"
                onClick={() => setEditingTemplate(null)}
                className="min-h-[48px] px-4 rounded-xl bg-surface-raised hover:bg-hairline text-sm font-medium text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-gradient-to-r from-accent to-accent-to text-on-accent text-sm font-semibold"
              >
                Save Template
              </button>
            </div>
          </div>

          {showExercisePicker && (
            <div
              className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-md max-h-[82vh] flex flex-col rounded-t-3xl sm:rounded-2xl border border-hairline bg-surface overflow-hidden">
                <div className="p-4 border-b border-hairline flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-zinc-50">
                    Select Exercise
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowExercisePicker(false)}
                    className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-surface-raised flex items-center justify-center text-zinc-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-3 border-b border-hairline">
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={exSearch}
                      onChange={(e) => setExSearch(e.target.value)}
                      className="w-full min-h-[44px] pl-9 pr-3 rounded-xl bg-canvas border border-hairline text-sm text-zinc-100 focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-hairline/60">
                  {filteredExercises.map((def) => (
                    <button
                      key={def.id}
                      type="button"
                      onClick={() => addExerciseToDraft(def)}
                      className="w-full min-h-[52px] px-4 py-2.5 flex items-center justify-between text-left hover:bg-surface-raised/60"
                    >
                      <div>
                        <div className="text-sm font-medium text-zinc-100">{def.name}</div>
                        <div className="text-xs text-zinc-400">
                          {def.muscleGroup} · {def.equipment}
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-accent" />
                    </button>
                  ))}
                </div>
                <div className="p-3 border-t border-hairline bg-canvas space-y-2">
                  <div className="text-xs text-zinc-400">Create Custom Exercise</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Exercise name"
                      value={newExName}
                      onChange={(e) => setNewExName(e.target.value)}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-surface border border-hairline text-sm text-zinc-100"
                    />
                    <select
                      value={newExMuscle}
                      onChange={(e) => setNewExMuscle(e.target.value as MuscleGroup)}
                      className="min-h-[42px] px-2 rounded-xl bg-surface border border-hairline text-xs text-zinc-200"
                    >
                      {MUSCLE_GROUPS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleCreateCustomEx(true)}
                      disabled={!newExName.trim()}
                      className="min-h-[42px] px-3.5 rounded-xl bg-gradient-to-r from-accent to-accent-to disabled:opacity-40 text-on-accent text-xs font-semibold"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
